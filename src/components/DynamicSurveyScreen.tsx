import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowLeft, Check, X, CircleDot, Activity, AlertCircle, RefreshCw } from "lucide-react";
import { DynamicAnswers, PatientData, FastData, QUESTIONS_POOL, QuestionPoolItem } from "../types";

interface DynamicSurveyScreenProps {
  patient: PatientData;
  fast: FastData;
  onBack: () => void;
  onFinishSurvey: (answers: DynamicAnswers) => void;
}

export default function DynamicSurveyScreen({ patient, fast, onBack, onFinishSurvey }: DynamicSurveyScreenProps) {
  // State to hold answers
  const [answers, setAnswers] = useState<DynamicAnswers>({
    sudden_onset: null,
    gait_disturbance: null,
    diplopia: null,
    dysarthria: null,
    dysphagia: null,
    vomiting: null,
    worst_headache: null,
    afib_history: null,
    hypertension_or_diabetes: null
  });

  // Track the sequence of asked questions to support Back navigation
  const [history, setHistory] = useState<number[]>([]);
  const [currentQuestionId, setCurrentQuestionId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSubmittingAnswer, setIsSubmittingAnswer] = useState<boolean>(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // Fetch the next question from backend
  const fetchNextQuestion = async (updatedAnswers: DynamicAnswers, currentHistory: number[]) => {
    setIsLoading(true);
    setApiError(null);
    try {
      const response = await fetch("/api/next-question", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patient,
          fast,
          dynamic_answers: updatedAnswers
        })
      });
      
      if (!response.ok) {
        throw new Error("Не удалось получить следующий вопрос от сервера.");
      }

      const data = await response.json();
      
      if (data.stop || data.next_question_id === null) {
        // Stop called, proceed to results
        onFinishSurvey(updatedAnswers);
      } else {
        setCurrentQuestionId(data.next_question_id);
      }
    } catch (err: any) {
      console.error(err);
      // Fallback: pick first unanswered question
      const unanswered = QUESTIONS_POOL.find((q) => updatedAnswers[q.key] === null);
      if (unanswered) {
        setCurrentQuestionId(unanswered.id);
      } else {
        onFinishSurvey(updatedAnswers);
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Initial fetch when entering screen
  useEffect(() => {
    fetchNextQuestion(answers, []);
  }, []);

  // Handle choice
  const handleChoice = async (val: boolean | null) => {
    if (currentQuestionId === null) return;
    
    const currentQ = QUESTIONS_POOL.find((q) => q.id === currentQuestionId);
    if (!currentQ) return;

    // Update answers
    const newAnswers = { ...answers, [currentQ.key]: val };
    setAnswers(newAnswers);

    // Append current question to history list
    const newHistory = [...history, currentQuestionId];
    setHistory(newHistory);

    setIsSubmittingAnswer(true);
    await fetchNextQuestion(newAnswers, newHistory);
    setIsSubmittingAnswer(false);
  };

  // Handle backing up a question
  const handlePrevQuestion = () => {
    if (history.length === 0) {
      onBack();
      return;
    }

    const prevHistory = [...history];
    const lastQuestionId = prevHistory.pop()!;
    setHistory(prevHistory);

    const lastQ = QUESTIONS_POOL.find((q) => q.id === lastQuestionId);
    if (lastQ) {
      // Revert answer of the last asked question
      const revertedAnswers = { ...answers, [lastQ.key]: null };
      setAnswers(revertedAnswers);
      setCurrentQuestionId(lastQuestionId);
    }
  };

  const currentQ = currentQuestionId !== null ? QUESTIONS_POOL.find((q) => q.id === currentQuestionId) : null;
  
  // Calculate answered count to show progress
  const answeredCount = Object.values(answers).filter(v => v !== null).length;

  return (
    <div className="flex flex-col flex-1 max-w-md mx-auto w-full justify-between py-4 px-4 min-h-[calc(100vh-1rem)] select-none">
      
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-zinc-200 pb-3">
        <button 
          onClick={handlePrevQuestion}
          className="p-2 text-zinc-500 hover:text-zinc-900 bg-white hover:bg-zinc-100 rounded-xl border border-zinc-200 cursor-pointer transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-lg font-medium text-zinc-900 tracking-tight">Интеллектуальный скрининг</h2>
          <p className="text-zinc-400 text-xs">Динамический опрос задней циркуляции</p>
        </div>
      </div>

      {/* Progress Bar (Dynamic) */}
      <div className="mt-4">
        <div className="flex justify-between text-[10px] text-zinc-400 font-mono mb-1.5 font-bold uppercase tracking-wider">
          <span>Оценка факторов</span>
          <span>заполнено {answeredCount} / 8</span>
        </div>
        <div className="h-1.5 w-full bg-zinc-200 rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-zinc-900 rounded-full"
            animate={{ width: `${Math.min(100, (answeredCount / 8) * 100)}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      {/* Dynamic Question Container */}
      <div className="my-auto py-8">
        <AnimatePresence mode="wait">
          {isLoading ? (
            <motion.div 
              key="loading-question"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-12 text-center"
            >
              <RefreshCw className="w-8 h-8 text-zinc-900 animate-spin mb-4" />
              <span className="text-zinc-400 text-[10px] font-bold tracking-wider uppercase">
                Поиск оптимального вопроса...
              </span>
            </motion.div>
          ) : currentQ ? (
            <motion.div
              key={currentQ.id}
              initial={{ x: 15, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -15, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="space-y-6"
            >
              {/* Question text card */}
              <div className="bg-white p-6 rounded-xl border border-zinc-200 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 p-3 text-[9px] text-zinc-300 font-mono font-bold uppercase select-none">
                  Красный Флаг #{currentQ.id + 1}
                </div>
                
                <div className="inline-flex items-center gap-1.5 bg-zinc-100 text-zinc-800 border border-zinc-200 text-[10px] font-bold uppercase px-2.5 py-1 rounded mb-4 tracking-wider">
                  <Activity className="w-3.5 h-3.5" />
                  Клинический скрининг
                </div>
                
                <h3 className="text-zinc-900 text-lg font-medium tracking-tight leading-snug">
                  {currentQ.text}
                </h3>
                
                <p className="text-zinc-500 text-sm mt-3 leading-relaxed">
                  {currentQ.subtext}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2.5">
                {/* YES */}
                <button
                  id="btn-choice-yes"
                  onClick={() => handleChoice(true)}
                  disabled={isSubmittingAnswer}
                  className="w-full h-16 bg-white hover:bg-zinc-50 active:bg-zinc-100 text-red-600 font-bold text-sm rounded-xl border border-zinc-200 cursor-pointer transition-colors flex items-center justify-between px-5 shadow-sm"
                >
                  <span className="flex items-center gap-3">
                    <Check className="w-5 h-5 text-red-500" />
                    Да, подтверждено
                  </span>
                  <span className="text-[9px] bg-red-50 border border-red-200 px-2 py-0.5 rounded text-red-600 font-bold font-mono tracking-wider">
                    КРАСНЫЙ ФЛАГ
                  </span>
                </button>

                {/* NO */}
                <button
                  id="btn-choice-no"
                  onClick={() => handleChoice(false)}
                  disabled={isSubmittingAnswer}
                  className="w-full h-16 bg-white hover:bg-zinc-50 active:bg-zinc-100 text-zinc-800 font-semibold text-sm rounded-xl border border-zinc-200 cursor-pointer transition-colors flex items-center justify-between px-5 shadow-sm"
                >
                  <span className="flex items-center gap-3">
                    <X className="w-5 h-5 text-emerald-600" />
                    Нет, отсутствует
                  </span>
                  <span className="text-[9px] bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded text-emerald-700 font-bold font-mono tracking-wider">
                    НОРМА
                  </span>
                </button>

                {/* NOT CHECKED */}
                <button
                  id="btn-choice-untested"
                  onClick={() => handleChoice(null)}
                  disabled={isSubmittingAnswer}
                  className="w-full h-16 bg-zinc-50/50 text-zinc-500 font-medium text-xs rounded-xl hover:text-zinc-700 hover:bg-zinc-100/50 cursor-pointer transition-colors flex items-center gap-3 px-5 border border-dashed border-zinc-200"
                >
                  <CircleDot className="w-5 h-5 text-zinc-400" />
                  Не проверялось / Неизвестно
                </button>
              </div>
            </motion.div>
          ) : (
            <div className="text-center py-12">
              <AlertCircle className="w-8 h-8 text-zinc-500 mx-auto mb-2" />
              <span className="text-zinc-400 text-sm">Скрининг завершен, рассчитываем результаты...</span>
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Helper Context Banner */}
      <div className="bg-zinc-50 p-4 rounded-xl border border-zinc-200 flex gap-3 items-start mt-4">
        <AlertCircle className="w-4 h-4 text-zinc-600 shrink-0 mt-0.5" />
        <p className="text-zinc-500 text-[11px] leading-normal">
          Для минимизации времени фельдшера система завершит опрос досрочно, как только накопится достаточное количество данных.
        </p>
      </div>

    </div>
  );
}
