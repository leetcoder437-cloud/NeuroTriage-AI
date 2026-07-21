import React from "react";
import { motion } from "motion/react";
import { ArrowLeft, BrainCircuit, Activity, ShieldAlert, ThermometerIcon } from "lucide-react";

interface ProtocolSelectScreenProps {
  onBack: () => void;
  onSelect: (protocol: "stroke" | "sepsis") => void;
}

export default function ProtocolSelectScreen({ onBack, onSelect }: ProtocolSelectScreenProps) {
  return (
    <div className="flex flex-col flex-1 max-w-md mx-auto w-full justify-between py-6 px-4 min-h-[calc(100vh-2rem)] select-none">
      
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-zinc-200 pb-4">
        <button 
          onClick={onBack}
          className="p-2 text-zinc-500 hover:text-zinc-900 bg-white hover:bg-zinc-100 rounded-xl border border-zinc-200 cursor-pointer transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-lg font-medium text-zinc-900 tracking-tight">Выбор протокола</h2>
          <p className="text-zinc-400 text-xs">Выберите клинический сценарий скрининга</p>
        </div>
      </div>

      {/* Protocol Options */}
      <div className="space-y-4 my-8 flex-1 flex flex-col justify-center">
        
        {/* Stroke / Neuro option */}
        <motion.button
          id="btn-select-stroke"
          onClick={() => onSelect("stroke")}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.98 }}
          className="w-full text-left p-5 rounded-2xl bg-white border border-zinc-200 shadow-sm hover:border-zinc-400 hover:shadow transition-all group cursor-pointer flex flex-col gap-3"
        >
          <div className="flex items-center justify-between w-full">
            <div className="p-3 bg-zinc-100 text-zinc-900 rounded-xl border border-zinc-200 group-hover:bg-zinc-900 group-hover:text-white transition-colors">
              <BrainCircuit className="w-6 h-6" />
            </div>
            <span className="text-[10px] bg-zinc-100 text-zinc-700 font-bold uppercase tracking-wider px-2 py-0.5 rounded border border-zinc-200">
              FAST & PCS-SCORE
            </span>
          </div>
          <div>
            <h3 className="text-zinc-900 text-base font-bold tracking-tight">
              Неврологический скрининг
            </h3>
            <p className="text-zinc-500 text-xs mt-1.5 leading-relaxed">
              Подозрение на острый инсульт, включая атипичные проявления (головокружение, двоение в глазах, потеря координации).
            </p>
          </div>
        </motion.button>

        {/* Sepsis option */}
        <motion.button
          id="btn-select-sepsis"
          onClick={() => onSelect("sepsis")}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.98 }}
          className="w-full text-left p-5 rounded-2xl bg-white border border-zinc-200 shadow-sm hover:border-zinc-400 hover:shadow transition-all group cursor-pointer flex flex-col gap-3"
        >
          <div className="flex items-center justify-between w-full">
            <div className="p-3 bg-zinc-100 text-zinc-900 rounded-xl border border-zinc-200 group-hover:bg-zinc-900 group-hover:text-white transition-colors">
              <ThermometerIcon className="w-6 h-6" />
            </div>
            <span className="text-[10px] bg-zinc-100 text-zinc-700 font-bold uppercase tracking-wider px-2 py-0.5 rounded border border-zinc-200">
              qSOFA / SEPSIS-3
            </span>
          </div>
          <div>
            <h3 className="text-zinc-900 text-base font-bold tracking-tight">
              Скрининг сепсиса
            </h3>
            <p className="text-zinc-500 text-xs mt-1.5 leading-relaxed">
              Подозрение на системный инфекционный процесс, септический синдром по критериям qSOFA у постели больного.
            </p>
          </div>
        </motion.button>

      </div>

      {/* Helper Note */}
      <div className="bg-zinc-50 p-4 rounded-xl border border-zinc-200 flex gap-3 items-start">
        <Activity className="w-4 h-4 text-zinc-600 shrink-0 mt-0.5" />
        <p className="text-zinc-500 text-[11px] leading-normal">
          Каждый протокол опирается на детерминированные шкалы с доказанной клинической эффективностью и верифицирован медицинским сообществом.
        </p>
      </div>

    </div>
  );
}
