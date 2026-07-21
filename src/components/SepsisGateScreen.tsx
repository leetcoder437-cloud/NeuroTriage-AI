import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowLeft, ArrowRight, ShieldAlert, Check, HelpCircle, Thermometer } from "lucide-react";

interface SepsisGateScreenProps {
  onBack: () => void;
  onSubmit: (selectedReasons: string[]) => void;
  initialReasons?: string[];
}

interface InfectionReason {
  key: string;
  label: string;
  sub: string;
}

const INFECTION_REASONS: InfectionReason[] = [
  { key: "fever", label: "Лихорадка / озноб", sub: "Высокая температура, озноб, проливной пот" },
  { key: "cough", label: "Кашель с мокротой", sub: "Влажный кашель, одышка, хрипы в легких" },
  { key: "urinary", label: "Боли при мочеиспускании", sub: "Частое болезненное мочеиспускание, боли в пояснице" },
  { key: "wound", label: "Рана / признаки нагноения", sub: "Покраснение, припухлость, гнойное отделяемое" },
  { key: "other", label: "Другой очаг инфекции", sub: "Острый перитонит, менингеальные знаки, отит и др." }
];

export default function SepsisGateScreen({ onBack, onSubmit, initialReasons = [] }: SepsisGateScreenProps) {
  const [selected, setSelected] = useState<string[]>(initialReasons);

  const toggleReason = (key: string) => {
    if (selected.includes(key)) {
      setSelected(selected.filter((item) => item !== key));
    } else {
      setSelected([...selected, key]);
    }
  };

  const hasSelection = selected.length > 0;

  const handleNext = () => {
    onSubmit(selected);
  };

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
          <h2 className="text-lg font-medium text-zinc-900 tracking-tight">Скрининг сепсиса</h2>
          <p className="text-zinc-400 text-xs">Подозрение на инфекцию</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="space-y-5 my-6 flex-1 flex flex-col justify-center">
        
        <div className="text-center max-w-xs mx-auto mb-2">
          <div className="inline-flex p-3 bg-zinc-100 text-zinc-800 rounded-xl border border-zinc-200 mb-2">
            <Thermometer className="w-6 h-6 animate-pulse" />
          </div>
          <h3 className="text-sm font-bold text-zinc-800">Шаг 1: Верификация инфекции</h3>
          <p className="text-xs text-zinc-500 mt-1 leading-normal">
            Протокол qSOFA применяется исключительно при подозрении на наличие инфекционного процесса. Отметьте очаги:
          </p>
        </div>

        {/* List of checkboxes */}
        <div className="space-y-2.5">
          {INFECTION_REASONS.map((item) => {
            const isChecked = selected.includes(item.key);
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => toggleReason(item.key)}
                className={`w-full text-left p-3.5 rounded-xl border transition-all cursor-pointer flex items-start gap-3.5 ${
                  isChecked
                    ? "bg-zinc-900 text-white border-zinc-950 shadow-sm"
                    : "bg-white text-zinc-800 border-zinc-200 hover:bg-zinc-50"
                }`}
              >
                <div className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center border transition-colors ${
                  isChecked ? "bg-white text-zinc-900 border-white" : "border-zinc-300"
                }`}>
                  {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </div>
                <div>
                  <div className="text-xs font-bold leading-none">{item.label}</div>
                  <div className={`text-[10px] mt-1 leading-normal ${isChecked ? "text-zinc-300" : "text-zinc-400"}`}>
                    {item.sub}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Warning if nothing selected */}
        <div className="min-h-[4.5rem]">
          <AnimatePresence mode="wait">
            {!hasSelection ? (
              <motion.div
                key="empty-warning"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="w-full bg-zinc-100 border border-zinc-200 rounded-xl p-3.5 flex gap-3 items-start"
              >
                <ShieldAlert className="w-5 h-5 text-zinc-700 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-zinc-800">Протокол qSOFA неприменим</h4>
                  <p className="text-[11px] text-zinc-500 mt-0.5 leading-relaxed">
                    Для активации скрининга требуется указать хотя бы один признак инфекции. Если признаков нет — вернитесь назад и выберите неврологический скрининг.
                  </p>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="active-ok"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="w-full bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 flex gap-3 items-center"
              >
                <div className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse shrink-0"></div>
                <p className="text-xs text-emerald-800 font-medium">
                  Критерий применимости пройден. Готов к вводу показателей qSOFA.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>

      {/* Action Footer */}
      <div>
        <motion.button
          disabled={!hasSelection}
          onClick={handleNext}
          whileTap={hasSelection ? { scale: 0.98 } : {}}
          className={`w-full h-15 font-medium rounded-xl flex items-center justify-center gap-2 transition-colors border ${
            hasSelection
              ? "bg-zinc-900 text-white hover:bg-zinc-800 border-zinc-950 cursor-pointer shadow-sm"
              : "bg-zinc-100 text-zinc-400 border-zinc-200 cursor-not-allowed"
          }`}
        >
          Продолжить скрининг
          <ArrowRight className="w-5 h-5" />
        </motion.button>
      </div>

    </div>
  );
}
