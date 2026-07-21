import React from "react";
import { motion } from "motion/react";
import { ShieldAlert, AlertTriangle, CheckCircle2, RefreshCw, FileText, Activity, AlertCircle, PhoneCall } from "lucide-react";
import { PatientData, CaseResult } from "../types";

interface ResultScreenProps {
  patient: PatientData;
  result: CaseResult;
  onReset: () => void;
}

export default function ResultScreen({ patient, result, onReset }: ResultScreenProps) {
  const isHighRisk = result.category.startsWith("high");
  const isMediumRisk = result.category === "medium";
  const isLowRisk = result.category === "low";

  // Category visual mapping
  let categoryLabel = "Низкий риск";
  let badgeColorClass = "bg-emerald-600 text-white";
  let icon = <CheckCircle2 className="w-7 h-7 text-emerald-600" />;
  let borderHighlight = "border-emerald-200 bg-emerald-50/40";

  const isSepsis = patient.protocol === "sepsis";

  if (isHighRisk) {
    if (isSepsis) {
      categoryLabel = "Высокий риск сепсиса";
    } else {
      categoryLabel = result.category === "high_classic" ? "Классический инсульт" : "Высокий риск инсульта";
    }
    badgeColorClass = "bg-red-600 text-white";
    icon = <ShieldAlert className="w-7 h-7 text-red-600" />;
    borderHighlight = "border-red-200 bg-red-50/40";
  } else if (isMediumRisk) {
    categoryLabel = isSepsis ? "Средний риск сепсиса" : "Средний риск";
    badgeColorClass = "bg-amber-500 text-white";
    icon = <AlertTriangle className="w-7 h-7 text-amber-600" />;
    borderHighlight = "border-amber-200 bg-amber-50/40";
  } else {
    if (isSepsis) {
      categoryLabel = "Низкий риск сепсиса";
    }
  }

  return (
    <div className="flex flex-col flex-1 max-w-md mx-auto w-full justify-between py-4 px-4 min-h-[calc(100vh-1rem)] select-none">
      
      {/* Header */}
      <div className="border-b border-zinc-200 pb-3 text-center">
        <h2 className="text-xs font-bold text-zinc-400 uppercase tracking-widest font-mono">
          Протокол скрининга
        </h2>
        <p className="text-zinc-500 text-xs mt-0.5">NeuroTriage AI · Итоговый отчет</p>
      </div>

      <div className="space-y-4 my-4 overflow-y-auto max-h-[calc(100vh-12rem)] pr-1">
        
        {/* Risk Badge Container */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3 }}
          className={`rounded-xl p-5 border text-center relative overflow-hidden ${borderHighlight}`}
        >
          {/* Top category pill */}
          <div className="flex justify-center mb-3.5">
            <span className={`inline-flex items-center gap-2 px-4 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-sm ${badgeColorClass}`}>
              {categoryLabel}
            </span>
          </div>

          <div className="flex justify-center mb-2.5">
            {icon}
          </div>

          {/* AI title in simple words */}
          <h3 className="text-zinc-900 text-base font-medium px-2 leading-snug tracking-tight">
            {result.explanation_title || (
              isSepsis ? (
                isHighRisk 
                  ? "Подозрение на сепсис с риском неблагоприятного исхода. Необходима экстренная госпитализация."
                  : isMediumRisk
                  ? "Средний риск по шкале qSOFA. Требуется динамическое наблюдение и оценка в стационаре."
                  : "Низкий риск по шкале qSOFA. Требуется стандартный контроль параметров и поиск очага."
              ) : (
                isHighRisk 
                  ? "Высокая вероятность острого нарушения мозгового кровообращения."
                  : isMediumRisk
                  ? "Подозрение на вестибулярную патологию, требуется уточнение."
                  : "Низкий риск инсульта. Клинические признаки указывают на периферическую причину."
              )
            )}
          </h3>

          <div className="mt-3 inline-block text-[10px] text-zinc-500 font-mono font-bold bg-white px-2.5 py-1 rounded border border-zinc-200 shadow-sm">
            {isSepsis 
              ? `Оценка по qSOFA: ${result.score} б. из 3`
              : `Оценка по правилам: ${result.score} ${result.score === 16 && isHighRisk ? "б. (FAST+)" : "б. из 16"}`
            }
          </div>
        </motion.div>

        {/* Patient quick recap */}
        {isSepsis ? (
          <div className="bg-zinc-100 rounded-xl p-3 border border-zinc-200 grid grid-cols-4 gap-1.5 text-center text-xs font-mono">
            <div className="bg-white p-1 rounded-lg border border-zinc-200">
              <span className="text-zinc-400 text-[8px] block uppercase font-sans font-bold tracking-wider">Пациент</span>
              <span className="text-zinc-800 font-bold text-[11px]">{patient.age}л, {patient.sex}</span>
            </div>
            <div className="bg-white p-1 rounded-lg border border-zinc-200">
              <span className="text-zinc-400 text-[8px] block uppercase font-sans font-bold tracking-wider">Давление</span>
              <span className="text-zinc-800 font-bold text-[11px]">{patient.bp_systolic} мм</span>
            </div>
            <div className="bg-white p-1 rounded-lg border border-zinc-200">
              <span className="text-zinc-400 text-[8px] block uppercase font-sans font-bold tracking-wider">ЧДД</span>
              <span className={`font-bold text-[11px] ${patient.respiratory_rate >= 22 ? 'text-red-600' : 'text-zinc-800'}`}>{patient.respiratory_rate}/м</span>
            </div>
            <div className="bg-white p-1 rounded-lg border border-zinc-200">
              <span className="text-zinc-400 text-[8px] block uppercase font-sans font-bold tracking-wider">Сознание</span>
              <span className={`font-bold text-[10px] ${patient.altered_mental_status ? 'text-red-600' : 'text-zinc-800'}`}>{patient.altered_mental_status ? 'Изменено' : 'Ясное'}</span>
            </div>
          </div>
        ) : (
          <div className="bg-zinc-100 rounded-xl p-3 border border-zinc-200 grid grid-cols-3 gap-2 text-center text-xs font-mono">
            <div className="bg-white p-1.5 rounded-lg border border-zinc-200">
              <span className="text-zinc-400 text-[8px] block uppercase font-sans font-bold tracking-wider">Пациент</span>
              <span className="text-zinc-800 font-bold">{patient.age} л, {patient.sex}</span>
            </div>
            <div className="bg-white p-1.5 rounded-lg border border-zinc-200">
              <span className="text-zinc-400 text-[8px] block uppercase font-sans font-bold tracking-wider">Давление</span>
              <span className="text-zinc-800 font-bold">{patient.bp_systolic} мм</span>
            </div>
            <div className="bg-white p-1.5 rounded-lg border border-zinc-200">
              <span className="text-zinc-400 text-[8px] block uppercase font-sans font-bold tracking-wider">Сатурация</span>
              <span className={`font-bold ${patient.spo2 < 94 ? 'text-red-600' : 'text-zinc-800'}`}>{patient.spo2}%</span>
            </div>
          </div>
        )}

        {/* Reasons block ("Основания") */}
        <div className="bg-white rounded-xl p-4 border border-zinc-200 shadow-sm">
          <h4 className="text-zinc-400 text-[10px] font-bold uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-zinc-700" />
            Выявленные маркеры (объективно)
          </h4>
          
          <ul className="space-y-2">
            {(Array.isArray(result.explanation_bullets) ? result.explanation_bullets : Array.isArray(result.reasons) ? result.reasons : []).map((reason, index) => (
              <li 
                key={index}
                className="text-zinc-700 text-xs flex items-start gap-2 bg-zinc-50 p-2.5 rounded-lg border border-zinc-150"
              >
                <span className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${isHighRisk ? 'bg-red-500' : isMediumRisk ? 'bg-amber-500' : 'bg-emerald-500'}`}></span>
                <span className="leading-normal font-medium">{reason}</span>
              </li>
            ))}
            {(!Array.isArray(result.explanation_bullets) && (!Array.isArray(result.reasons) || result.reasons.length === 0)) && (
              <li className="text-zinc-400 text-xs italic">Нет подтвержденных факторов риска.</li>
            )}
          </ul>
        </div>

        {/* Protocol recommendation text */}
        <div className={`rounded-xl p-4 border ${
          isHighRisk 
            ? "bg-red-50 border-red-200 text-red-900"
            : isMediumRisk
            ? "bg-amber-50 border-amber-200 text-amber-900"
            : "bg-emerald-50 border-emerald-200 text-emerald-900"
        }`}>
          <h4 className="text-[10px] font-bold uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 animate-pulse" />
            Клиническая рекомендация
          </h4>
          
          <p className="text-xs font-semibold leading-relaxed">
            {result.recommendation_text}
          </p>

          {isHighRisk && (
            <div className="mt-3 pt-3 border-t border-red-200 flex items-center gap-2 text-[10px] text-red-600 font-bold uppercase tracking-wider">
              <PhoneCall className="w-4 h-4 text-red-600 animate-bounce" />
              <span>Экстренный вызов ОНМК-бригады!</span>
            </div>
          )}
        </div>

      </div>

      {/* Disclaimer on bottom */}
      <div className="bg-zinc-50 p-3.5 rounded-xl border border-zinc-200 flex gap-2.5 items-start mb-4">
        <AlertCircle className="w-3.5 h-3.5 text-zinc-400 shrink-0 mt-0.5" />
        <p className="text-zinc-500 text-[10px] leading-normal font-medium italic">
          Система поддержки принятия решений. Не является диагнозом. Финальное решение принимает медицинский работник.
        </p>
      </div>

      {/* Reset/New Case Button */}
      <div>
        <motion.button
          id="btn-new-case"
          onClick={onReset}
          whileTap={{ scale: 0.98 }}
          className="w-full h-15 bg-zinc-900 hover:bg-zinc-800 text-white font-medium rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-colors border border-zinc-950 shadow-sm"
        >
          <RefreshCw className="w-5 h-5" />
          Новый пациент
        </motion.button>
      </div>

    </div>
  );
}
