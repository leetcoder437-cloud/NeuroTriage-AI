import React, { useState } from "react";
import { motion } from "motion/react";
import { ArrowLeft, ArrowRight, Smile, Hand, MessageSquare, AlertTriangle, ShieldCheck } from "lucide-react";
import { FastData } from "../types";

interface FastTestScreenProps {
  onBack: () => void;
  onSubmit: (data: FastData) => void;
  initialData?: FastData;
}

export default function FastTestScreen({ onBack, onSubmit, initialData }: FastTestScreenProps) {
  const [face, setFace] = useState<boolean | null>(initialData?.face_asymmetry ?? null);
  const [arm, setArm] = useState<boolean | null>(initialData?.arm_weakness ?? null);
  const [speech, setSpeech] = useState<boolean | null>(initialData?.speech_slurred ?? null);

  const handleNext = () => {
    onSubmit({
      face_asymmetry: face ?? false,
      arm_weakness: arm ?? false,
      speech_slurred: speech ?? false
    });
  };

  const isComplete = face !== null && arm !== null && speech !== null;
  const anyPositive = face === true || arm === true || speech === true;

  return (
    <div className="flex flex-col flex-1 max-w-md mx-auto w-full justify-between py-4 px-4 min-h-[calc(100vh-1rem)] select-none">
      
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-zinc-200 pb-3">
        <button 
          onClick={onBack}
          className="p-2 text-zinc-500 hover:text-zinc-900 bg-white hover:bg-zinc-100 rounded-xl border border-zinc-200 cursor-pointer transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-lg font-medium text-zinc-900 tracking-tight">Классический FAST-тест</h2>
          <p className="text-zinc-400 text-xs">Золотой стандарт первичного скрининга</p>
        </div>
      </div>

      {/* FAST cards */}
      <div className="space-y-4 my-6">
        
        {/* Face asymmetry */}
        <div className="bg-white p-4 rounded-xl border border-zinc-200 shadow-sm">
          <div className="flex items-start gap-3.5 mb-3">
            <div className="p-2.5 bg-zinc-100 text-zinc-700 rounded-lg border border-zinc-200">
              <Smile className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-zinc-800">[F] Асимметрия лица</h3>
              <p className="text-zinc-400 text-xs mt-0.5">Опущен один угол рта при улыбке или оскале?</p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-3 h-14">
            <button
              id="btn-fast-face-no"
              onClick={() => setFace(false)}
              className={`rounded-lg font-bold text-xs transition-all border cursor-pointer flex items-center justify-center gap-2 ${
                face === false
                  ? "bg-zinc-100 text-zinc-800 border-zinc-400"
                  : "bg-zinc-50 text-zinc-400 border-transparent hover:text-zinc-600"
              }`}
            >
              <ShieldCheck className={`w-4 h-4 ${face === false ? 'text-emerald-600' : ''}`} />
              Нет асимметрии
            </button>
            
            <button
              id="btn-fast-face-yes"
              onClick={() => setFace(true)}
              className={`rounded-lg font-bold text-xs transition-all border cursor-pointer flex items-center justify-center gap-2 ${
                face === true
                  ? "bg-red-50 text-red-600 border-red-300 shadow-sm"
                  : "bg-zinc-50 text-zinc-400 border-transparent hover:text-zinc-600"
              }`}
            >
              <AlertTriangle className={`w-4 h-4 ${face === true ? 'text-red-500' : ''}`} />
              Есть асимметрия
            </button>
          </div>
        </div>

        {/* Arm weakness */}
        <div className="bg-white p-4 rounded-xl border border-zinc-200 shadow-sm">
          <div className="flex items-start gap-3.5 mb-3">
            <div className="p-2.5 bg-zinc-100 text-zinc-700 rounded-lg border border-zinc-200">
              <Hand className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-zinc-800">[A] Слабость в руке</h3>
              <p className="text-zinc-400 text-xs mt-0.5">Не может удержать обе руки перед собой 10 секунд?</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 h-14">
            <button
              id="btn-fast-arm-no"
              onClick={() => setArm(false)}
              className={`rounded-lg font-bold text-xs transition-all border cursor-pointer flex items-center justify-center gap-2 ${
                arm === false
                  ? "bg-zinc-100 text-zinc-800 border-zinc-400"
                  : "bg-zinc-50 text-zinc-400 border-transparent hover:text-zinc-600"
              }`}
            >
              <ShieldCheck className={`w-4 h-4 ${arm === false ? 'text-emerald-600' : ''}`} />
              Сила в норме
            </button>

            <button
              id="btn-fast-arm-yes"
              onClick={() => setArm(true)}
              className={`rounded-lg font-bold text-xs transition-all border cursor-pointer flex items-center justify-center gap-2 ${
                arm === true
                  ? "bg-red-50 text-red-600 border-red-300 shadow-sm"
                  : "bg-zinc-50 text-zinc-400 border-transparent hover:text-zinc-600"
              }`}
            >
              <AlertTriangle className={`w-4 h-4 ${arm === true ? 'text-red-500' : ''}`} />
              Есть слабость
            </button>
          </div>
        </div>

        {/* Speech slurred */}
        <div className="bg-white p-4 rounded-xl border border-zinc-200 shadow-sm">
          <div className="flex items-start gap-3.5 mb-3">
            <div className="p-2.5 bg-zinc-100 text-zinc-700 rounded-lg border border-zinc-200">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-zinc-800">[S] Нарушение речи</h3>
              <p className="text-zinc-400 text-xs mt-0.5">Речь смазанная, невнятная или не понимает слова?</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 h-14">
            <button
              id="btn-fast-speech-no"
              onClick={() => setSpeech(false)}
              className={`rounded-lg font-bold text-xs transition-all border cursor-pointer flex items-center justify-center gap-2 ${
                speech === false
                  ? "bg-zinc-100 text-zinc-800 border-zinc-400"
                  : "bg-zinc-50 text-zinc-400 border-transparent hover:text-zinc-600"
              }`}
            >
              <ShieldCheck className={`w-4 h-4 ${speech === false ? 'text-emerald-600' : ''}`} />
              Речь без изменений
            </button>

            <button
              id="btn-fast-speech-yes"
              onClick={() => setSpeech(true)}
              className={`rounded-lg font-bold text-xs transition-all border cursor-pointer flex items-center justify-center gap-2 ${
                speech === true
                  ? "bg-red-50 text-red-600 border-red-300 shadow-sm"
                  : "bg-zinc-50 text-zinc-400 border-transparent hover:text-zinc-600"
              }`}
            >
              <AlertTriangle className={`w-4 h-4 ${speech === true ? 'text-red-500' : ''}`} />
              Есть нарушение
            </button>
          </div>
        </div>

      </div>

      {/* Warning if Positive or Info if Negative */}
      <div className="min-h-[3rem] flex items-center justify-center">
        {anyPositive && (
          <div className="w-full bg-red-50 text-red-700 rounded-xl p-3 border border-red-200 text-xs font-semibold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-500 shrink-0" />
            FAST положительный! Будет произведен немедленный переход на высокий риск классического инсульта.
          </div>
        )}
        {!anyPositive && isComplete && (
          <div className="w-full bg-zinc-100 text-zinc-700 rounded-xl p-3 border border-zinc-200 text-xs font-semibold flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-zinc-900 shrink-0" />
            FAST отрицательный. Требуется углубленный заднециркуляторный скрининг.
          </div>
        )}
      </div>

      {/* Submit Button */}
      <div className="mt-4">
        <motion.button
          id="btn-submit-fast"
          disabled={!isComplete}
          onClick={handleNext}
          whileTap={isComplete ? { scale: 0.98 } : {}}
          className={`w-full h-15 font-medium rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer ${
            isComplete
              ? anyPositive 
                ? "bg-red-600 text-white hover:bg-red-700 shadow-sm"
                : "bg-zinc-900 text-white hover:bg-zinc-850"
              : "bg-zinc-100 text-zinc-400 cursor-not-allowed border border-zinc-200"
          }`}
        >
          {anyPositive ? "Экстренный результат (FAST+)" : "Продолжить опрос"}
          <ArrowRight className="w-5 h-5" />
        </motion.button>
      </div>

    </div>
  );
}
