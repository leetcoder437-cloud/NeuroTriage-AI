import React from "react";
import { motion } from "motion/react";
import { Stethoscope, Activity, ShieldAlert, History, Play, AlertCircle, FileText } from "lucide-react";
import { CaseHistoryItem } from "../types";

interface StartScreenProps {
  onStart: () => void;
  history: CaseHistoryItem[];
  onSelectDemo: (demoId: number) => void;
  onViewPastResult: (caseItem: CaseHistoryItem) => void;
}

export default function StartScreen({ onStart, history, onSelectDemo, onViewPastResult }: StartScreenProps) {
  return (
    <div className="flex flex-col flex-1 max-w-md mx-auto w-full justify-between py-6 px-4 min-h-[calc(100vh-2rem)] select-none">
      
      {/* Top Brand / Header */}
      <div className="text-center mt-6">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.4 }}
          className="inline-flex items-center justify-center p-3.5 bg-zinc-900 text-white rounded-xl shadow-md border border-zinc-950 mb-4"
        >
          <Stethoscope className="w-8 h-8" />
        </motion.div>
        
        <motion.h1 
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1, duration: 0.4 }}
          className="text-3xl font-light tracking-tight text-zinc-900 font-sans"
        >
          NeuroTriage <span className="text-zinc-500 font-normal">AI</span>
        </motion.h1>
        
        <motion.p 
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.4 }}
          className="text-zinc-500 text-sm font-normal mt-2 px-6 leading-relaxed"
        >
          Интеллектуальная оценка рисков атипичного инсульта (PCS-SCORE) и сепсиса (qSOFA) у постели больного
        </motion.p>
      </div>

      {/* Main Action Button */}
      <div className="my-8 flex flex-col items-center w-full">
        <motion.button
          id="btn-start-assessment"
          onClick={onStart}
          whileTap={{ scale: 0.97 }}
          initial={{ y: 15, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.4 }}
          className="w-full h-16 bg-zinc-900 hover:bg-zinc-800 text-white font-medium text-base rounded-xl shadow-sm flex items-center justify-center gap-3 cursor-pointer transition-all border border-zinc-950"
        >
          <Play className="w-5 h-5 fill-white" />
          Начать оценку пациента
        </motion.button>
        
        <span className="text-zinc-400 text-xs mt-3.5 flex items-center gap-1.5 font-mono uppercase tracking-wider font-semibold">
          <Activity className="w-3.5 h-3.5 text-zinc-900" />
          ВВОД ЗА 60 СЕКУНД · БЕЗ КЛАВИАТУРЫ
        </span>
      </div>

      {/* Demo Scenarios Section */}
      <div className="bg-zinc-100/75 rounded-2xl p-5 border border-zinc-200/60 mb-6">
        <h3 className="text-zinc-800 text-xs font-bold uppercase tracking-wider mb-3.5 flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-zinc-900" />
          Быстрый демо-запуск (для жюри)
        </h3>
        
        <div className="space-y-2.5">
          {/* Demo 1 */}
          <button
            id="btn-demo-atypical"
            onClick={() => onSelectDemo(1)}
            className="w-full text-left p-3.5 rounded-xl bg-white border border-zinc-200 hover:bg-zinc-50 active:bg-zinc-100 transition-colors flex justify-between items-center group cursor-pointer"
          >
            <div>
              <div className="text-zinc-950 text-sm font-semibold flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-red-500"></span>
                1. Атипичный инсульт (Демо)
              </div>
              <div className="text-zinc-500 text-xs mt-1">
                58 лет, головокружение, тошнота, внезапно, FAST (-)
              </div>
            </div>
            <div className="px-2 py-0.5 text-[10px] font-bold uppercase bg-red-100 text-red-700 border border-red-200 rounded">
              ВЫСОКИЙ
            </div>
          </button>

          {/* Demo 2 */}
          <button
            id="btn-demo-low-risk"
            onClick={() => onSelectDemo(2)}
            className="w-full text-left p-3.5 rounded-xl bg-white border border-zinc-200 hover:bg-zinc-50 active:bg-zinc-100 transition-colors flex justify-between items-center group cursor-pointer"
          >
            <div>
              <div className="text-zinc-950 text-sm font-semibold flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                2. Низкий риск (Контрастный)
              </div>
              <div className="text-zinc-500 text-xs mt-1">
                24 года, постепенное головокружение, походка в норме
              </div>
            </div>
            <div className="px-2 py-0.5 text-[10px] font-bold uppercase bg-emerald-100 text-emerald-700 border border-emerald-200 rounded">
              НИЗКИЙ
            </div>
          </button>

          {/* Demo 3 */}
          <button
            id="btn-demo-classic"
            onClick={() => onSelectDemo(3)}
            className="w-full text-left p-3.5 rounded-xl bg-white border border-zinc-200 hover:bg-zinc-50 active:bg-zinc-100 transition-colors flex justify-between items-center group cursor-pointer"
          >
            <div>
              <div className="text-zinc-950 text-sm font-semibold flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-red-500"></span>
                3. Классический инсульт
              </div>
              <div className="text-zinc-500 text-xs mt-1">
                68 лет, выраженная асимметрия лица и слабость
              </div>
            </div>
            <div className="px-2 py-0.5 text-[10px] font-bold uppercase bg-amber-100 text-amber-800 border border-amber-200 rounded">
              FAST (+)
            </div>
          </button>

          {/* Demo 4 */}
          <button
            id="btn-demo-sepsis"
            onClick={() => onSelectDemo(4)}
            className="w-full text-left p-3.5 rounded-xl bg-white border border-zinc-200 hover:bg-zinc-50 active:bg-zinc-100 transition-colors flex justify-between items-center group cursor-pointer"
          >
            <div>
              <div className="text-zinc-950 text-sm font-semibold flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-red-600"></span>
                4. Подозрение на сепсис (qSOFA)
              </div>
              <div className="text-zinc-500 text-xs mt-1">
                72 года, ЧДД 24, сопор, АД 95/60, признаки инфекции
              </div>
            </div>
            <div className="px-2 py-0.5 text-[10px] font-bold uppercase bg-red-100 text-red-700 border border-red-200 rounded">
              ВЫСОКИЙ
            </div>
          </button>
        </div>
      </div>

      {/* Case History Section */}
      <div className="flex-1 flex flex-col justify-end">
        {history.length > 0 ? (
          <div className="mt-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-zinc-500 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                <History className="w-3.5 h-3.5 text-zinc-400" />
                Кейсы за смену ({history.length})
              </span>
            </div>
            
            <div className="max-h-40 overflow-y-auto space-y-2 pr-1">
              {history.map((item) => (
                <div
                  key={item.id}
                  id={`history-item-${item.id}`}
                  onClick={() => onViewPastResult(item)}
                  className="w-full p-3 rounded-xl bg-white border border-zinc-250 flex justify-between items-center cursor-pointer hover:bg-zinc-50 hover:border-zinc-300 transition-all shadow-sm"
                >
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-zinc-400" />
                    <div>
                      <div className="text-zinc-800 text-xs font-semibold">
                        Пациент, {item.patient.age} л. ({item.patient.sex})
                      </div>
                      <div className="text-[10px] text-zinc-400 font-mono mt-0.5">
                        {item.timestamp}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-zinc-600 font-mono font-medium">
                      {item.result.score} б.
                    </span>
                    <span 
                      className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${
                        item.result.category.startsWith("high")
                          ? "bg-red-50 text-red-700 border border-red-100"
                          : item.result.category === "medium"
                          ? "bg-amber-50 text-amber-700 border border-amber-100"
                          : "bg-emerald-50 text-emerald-700 border border-emerald-100"
                      }`}
                    >
                      {item.result.category.startsWith("high")
                        ? "Высокий"
                        : item.result.category === "medium"
                        ? "Средний"
                        : "Низкий"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center text-zinc-400 text-xs py-4 font-mono">
            Очередь вызовов пуста. Готов к приему данных.
          </div>
        )}
      </div>

      {/* Disclaimer on bottom */}
      <div className="text-center mt-6">
        <span className="text-[10px] text-zinc-400 font-normal tracking-wide">
          NeuroTriage AI v1.0.0 · Хакатон «eHealth» · НЕ ДЛЯ ДИАГНОСТИКИ
        </span>
      </div>

    </div>
  );
}
