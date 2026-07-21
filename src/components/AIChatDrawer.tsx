import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Bot, MessageSquare, X, Send, Mic, MicOff, Sparkles, 
  Trash2, AlertCircle, RefreshCw, ChevronRight, HelpCircle
} from "lucide-react";
import { PatientData, ChatMessage, FastData, DynamicAnswers, CaseResult } from "../types";

interface AIChatDrawerProps {
  patient: PatientData;
  fast: FastData;
  dynamicAnswers: DynamicAnswers;
  result: CaseResult | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function AIChatDrawer({ patient, fast, dynamicAnswers, result, isOpen, onClose }: AIChatDrawerProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [sttError, setSttError] = useState<string | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechObj = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechObj) {
      const rec = new SpeechObj();
      rec.continuous = false; // Capture single phrases
      rec.interimResults = false;
      rec.lang = "ru-RU"; // Russian transcription

      rec.onstart = () => {
        setIsListening(true);
        setSttError(null);
      };

      rec.onresult = (event: any) => {
        const resultText = event.results[0][0].transcript;
        if (resultText) {
          setInputText(prev => {
            const trimmed = prev.trim();
            return trimmed ? `${trimmed} ${resultText}` : resultText;
          });
        }
      };

      rec.onerror = (event: any) => {
        console.error("Speech recognition error", event.error);
        if (event.error === "not-allowed") {
          setSttError("Доступ к микрофону заблокирован");
        } else if (event.error === "no-speech") {
          setSttError("Речь не распознана");
        } else {
          setSttError(`Ошибка STT: ${event.error}`);
        }
        setIsListening(false);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
    }
  }, []);

  // Welcome message when chat starts or is cleared
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          id: "welcome",
          sender: "assistant",
          text: "Здравствуйте! Я ваш ИИ-консультант NeuroTriage. Я могу помочь вам оценить клиническую картину, объяснить критерии шкал PCS-SCORE или qSOFA, а также подсказать тактику ведения пациента. \n\nВы можете писать текстом или использовать голосовой ввод с помощью иконки микрофона 🎙️.",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }
  }, [messages.length]);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSendMessage = async (textToSend?: string) => {
    const messageText = textToSend || inputText;
    if (!messageText.trim() || isLoading) return;

    // Add user message
    const userMsg: ChatMessage = {
      id: Math.random().toString(36).substring(7),
      sender: "user",
      text: messageText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInputText("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages,
          patient,
          fast,
          dynamic_answers: dynamicAnswers,
          result
        })
      });

      if (!response.ok) {
        throw new Error("Не удалось получить ответ сервера");
      }

      const data = await response.json();
      
      const assistantMsg: ChatMessage = {
        id: Math.random().toString(36).substring(7),
        sender: "assistant",
        text: data.text || "Извините, не удалось сгенерировать ответ.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, assistantMsg]);
    } catch (err: any) {
      console.error(err);
      setMessages(prev => [
        ...prev,
        {
          id: Math.random().toString(36).substring(7),
          sender: "assistant",
          text: `⚠️ Ошибка соединения: ${err.message || "Не удалось связаться с ИИ. Проверьте подключение к сети."}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleListening = () => {
    if (!recognitionRef.current) {
      setSttError("Голосовой ввод не поддерживается в этом браузере.");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      try {
        recognitionRef.current.start();
      } catch (e) {
        console.error("Failed to start recognition", e);
      }
    }
  };

  const handleClearHistory = () => {
    if (confirm("Очистить историю переписки с ассистентом?")) {
      setMessages([]);
    }
  };

  const handleSuggestionClick = (prompt: string) => {
    handleSendMessage(prompt);
  };

  const suggestions = [
    { label: "Оценить текущего пациента", prompt: "Проанализируй состояние моего текущего пациента на основе заполненных данных. Какие риски?" },
    { label: "Критерии сепсиса qSOFA", prompt: "Расскажи подробно про критерии шкалы qSOFA и тактику ведения пациента при подозрении на сепсис." },
    { label: "Шкала атипичного инсульта PCS-SCORE", prompt: "Как работает шкала PCS-SCORE для атипичного (заднециркуляторного) инсульта? Какие там баллы?" },
    { label: "Что делать при ЧДД ≥ 22?", prompt: "У моего пациента ЧДД 24 в минуту и есть подозрение на пневмонию. Каковы мои тактические действия на скорой?" }
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black z-40 cursor-pointer"
          />

          {/* Drawer Panel */}
          <motion.div
            id="ai-chat-drawer"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-zinc-50 shadow-2xl z-50 flex flex-col border-l border-zinc-200"
          >
            {/* Header */}
            <div className="p-4 bg-zinc-950 text-white flex justify-between items-center shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400 border border-emerald-500/30">
                  <Bot className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm tracking-tight flex items-center gap-1">
                    Клинический ИИ-помощник
                    <Sparkles className="w-3.5 h-3.5 text-emerald-400 fill-emerald-400" />
                  </h3>
                  <p className="text-[10px] text-zinc-400 font-mono">NEUROTRIAGE COPILOT</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                {messages.length > 1 && (
                  <button
                    id="btn-clear-chat"
                    onClick={handleClearHistory}
                    className="p-1.5 rounded-lg hover:bg-zinc-800 text-zinc-400 hover:text-red-400 transition-colors cursor-pointer"
                    title="Очистить чат"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
                <button
                  id="btn-close-chat"
                  onClick={onClose}
                  className="p-1.5 rounded-lg hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.sender === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 shadow-sm border text-sm leading-relaxed whitespace-pre-wrap ${
                      m.sender === "user"
                        ? "bg-zinc-900 border-zinc-900 text-white rounded-br-none"
                        : "bg-white border-zinc-200 text-zinc-800 rounded-bl-none"
                    }`}
                  >
                    {m.sender === "assistant" && m.id !== "welcome" && (
                      <div className="text-[10px] font-bold text-emerald-600 mb-1 flex items-center gap-1 font-sans">
                        <Bot className="w-3 h-3" />
                        Ассистент
                      </div>
                    )}
                    <div>{m.text}</div>
                    <div className={`text-[9px] mt-1 text-right ${m.sender === "user" ? "text-zinc-400" : "text-zinc-400"}`}>
                      {m.timestamp}
                    </div>
                  </div>
                </div>
              ))}

              {/* Typing indicator */}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-white border border-zinc-200 rounded-2xl rounded-bl-none px-4 py-3 shadow-sm flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: "0ms" }}></span>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: "150ms" }}></span>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: "300ms" }}></span>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Suggestions & Status Panel */}
            <div className="px-4 py-2 bg-zinc-100 border-t border-zinc-200 shrink-0">
              {/* STT Status or instructions */}
              {isListening ? (
                <div className="text-[11px] text-red-600 font-semibold animate-pulse flex items-center gap-1 py-1">
                  <span className="w-2 h-2 rounded-full bg-red-600 animate-ping"></span>
                  Запись голоса (русс.). Говорите... Нажмите микрофон еще раз, чтобы остановить.
                </div>
              ) : sttError ? (
                <div className="text-[11px] text-amber-600 flex items-center gap-1 py-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {sttError}
                </div>
              ) : messages.length <= 1 ? (
                <div className="text-zinc-500 text-[11px] flex items-center gap-1 py-1">
                  <HelpCircle className="w-3.5 h-3.5" />
                  Выберите быстрый вопрос или наговорите голосом:
                </div>
              ) : null}

              {/* Scrollable Suggestions Chips */}
              {messages.length <= 2 && (
                <div className="flex gap-1.5 overflow-x-auto pb-1 mt-1 no-scrollbar -mx-2 px-2">
                  {suggestions.map((s, idx) => (
                    <button
                      key={idx}
                      id={`suggest-btn-${idx}`}
                      onClick={() => handleSuggestionClick(s.prompt)}
                      className="shrink-0 text-[11px] text-zinc-700 bg-white hover:bg-zinc-50 border border-zinc-200 rounded-full px-3 py-1 cursor-pointer transition-colors shadow-sm font-medium flex items-center gap-1"
                    >
                      <ChevronRight className="w-3 h-3 text-zinc-400" />
                      {s.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Input Bar */}
            <div className="p-3 bg-white border-t border-zinc-200 shrink-0">
              <div className="flex items-center gap-2">
                {/* Voice Input (Speech to Text) Button */}
                <button
                  id="btn-voice-input"
                  onClick={toggleListening}
                  className={`p-3 rounded-xl border transition-all duration-300 relative cursor-pointer ${
                    isListening 
                      ? "bg-red-50 border-red-300 text-red-600 shadow-lg shadow-red-500/10 scale-105" 
                      : "bg-zinc-100 hover:bg-zinc-200 border-zinc-200 text-zinc-700"
                  }`}
                  title={isListening ? "Остановить запись" : "Голосовой ввод"}
                >
                  {isListening ? (
                    <MicOff className="w-5 h-5 animate-pulse" />
                  ) : (
                    <Mic className="w-5 h-5" />
                  )}
                  {isListening && (
                    <span className="absolute -top-1 -right-1 flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                    </span>
                  )}
                </button>

                {/* Text input */}
                <input
                  id="chat-input-text"
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                  placeholder={isListening ? "Идет распознавание..." : "Задайте вопрос ассистенту..."}
                  className="flex-1 bg-zinc-100 border border-zinc-200 text-sm rounded-xl px-4 py-3 text-zinc-800 placeholder-zinc-400 focus:outline-none focus:border-zinc-400 focus:bg-white transition-colors"
                  disabled={isListening}
                />

                {/* Send Button */}
                <button
                  id="btn-send-chat"
                  onClick={() => handleSendMessage()}
                  disabled={!inputText.trim() || isLoading}
                  className="p-3 rounded-xl bg-zinc-950 text-white hover:bg-zinc-800 active:bg-black transition-colors disabled:opacity-40 disabled:hover:bg-zinc-950 cursor-pointer flex items-center justify-center"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
