import React, { useState } from "react";
import { motion } from "motion/react";
import { ArrowRight, User, Gauge, HeartPulse, Percent, Droplet, ArrowLeft, Clock, Wind, Activity } from "lucide-react";
import { PatientData } from "../types";

interface QuickInputScreenProps {
  onBack: () => void;
  onSubmit: (data: PatientData) => void;
  initialData?: PatientData;
}

export default function QuickInputScreen({ onBack, onSubmit, initialData }: QuickInputScreenProps) {
  // State initialization
  const [age, setAge] = useState<number>(initialData?.age ?? 55);
  const [sex, setSex] = useState<"M" | "F">(initialData?.sex ?? "M");
  const [complaints, setComplaints] = useState<string[]>(initialData?.complaints ?? ["dizziness"]);
  const [onset, setOnset] = useState<string>(initialData?.onset ?? "<1h");
  const [bpSystolic, setBpSystolic] = useState<number>(initialData?.bp_systolic ?? 130);
  const [pulse, setPulse] = useState<number>(initialData?.pulse ?? 80);
  const [spo2, setSpo2] = useState<number>(initialData?.spo2 ?? 97);
  const [glucose, setGlucose] = useState<number | null>(initialData?.glucose ?? null);
  const [isGlucoseMeasured, setIsGlucoseMeasured] = useState<boolean>(initialData?.glucose !== null);
  
  // Sepsis qSOFA specific / neutral metrics
  const [respiratoryRate, setRespiratoryRate] = useState<number>(initialData?.respiratory_rate ?? 16);
  const [alteredMentalStatus, setAlteredMentalStatus] = useState<boolean>(initialData?.altered_mental_status ?? false);

  const toggleComplaint = (val: string) => {
    if (complaints.includes(val)) {
      setComplaints(complaints.filter((c) => c !== val));
    } else {
      setComplaints([...complaints, val]);
    }
  };

  const handleNext = () => {
    onSubmit({
      age,
      sex,
      complaints,
      onset,
      bp_systolic: bpSystolic,
      pulse,
      spo2,
      glucose: isGlucoseMeasured ? (glucose ?? 5.5) : null,
      respiratory_rate: respiratoryRate,
      altered_mental_status: alteredMentalStatus,
      suspected_infection_reasons: initialData?.suspected_infection_reasons ?? [],
      protocol: initialData?.protocol ?? "stroke"
    });
  };

  // Static complaints lists
  const COMPLAINTS_LIST = [
    { key: "dizziness", label: "Головокружение" },
    { key: "weakness", label: "Слабость" },
    { key: "speech_impairment", label: "Нарушение речи" },
    { key: "numbness", label: "Онемение" },
    { key: "headache", label: "Головная боль" },
    { key: "other", label: "Другое" }
  ];

  const ONSET_LIST = [
    { key: "<1h", label: "<1 часа" },
    { key: "1-3h", label: "1-3 часа" },
    { key: "3-6h", label: "3-6 часов" },
    { key: ">6h", label: ">6 часов" },
    { key: "unknown", label: "Не знаю" }
  ];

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
          <h2 className="text-lg font-medium text-zinc-900 tracking-tight">Быстрый ввод данных</h2>
          <p className="text-zinc-400 text-xs">Анкета и витальные показатели</p>
        </div>
      </div>

      {/* Form Fields container */}
      <div className="space-y-5 my-4 overflow-y-auto max-h-[calc(100vh-13rem)] pr-1">
        
        {/* Sex and Age Row */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white p-4 rounded-xl border border-zinc-200 shadow-sm">
            <label className="text-zinc-400 text-[10px] font-bold uppercase tracking-wider block mb-2.5 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-zinc-700" />
              Пол
            </label>
            <div className="grid grid-cols-2 gap-2 h-11">
              <button
                type="button"
                onClick={() => setSex("M")}
                className={`rounded-lg font-bold text-xs transition-all cursor-pointer border ${
                  sex === "M"
                    ? "bg-zinc-900 text-white border-zinc-950"
                    : "bg-zinc-100 text-zinc-500 border-transparent hover:text-zinc-700"
                }`}
              >
                Муж (М)
              </button>
              <button
                type="button"
                onClick={() => setSex("F")}
                className={`rounded-lg font-bold text-xs transition-all cursor-pointer border ${
                  sex === "F"
                    ? "bg-zinc-900 text-white border-zinc-950"
                    : "bg-zinc-100 text-zinc-500 border-transparent hover:text-zinc-700"
                }`}
              >
                Жен (Ж)
              </button>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-zinc-200 shadow-sm">
            <div className="flex justify-between items-center mb-1">
              <label className="text-zinc-400 text-[10px] font-bold uppercase tracking-wider block">Возраст</label>
              <span className="text-zinc-900 font-mono text-base font-bold">{age} <span className="text-xs text-zinc-400 font-normal">лет</span></span>
            </div>
            <div className="flex items-center h-11">
              <input
                type="range"
                min="18"
                max="100"
                value={age}
                onChange={(e) => setAge(parseInt(e.target.value))}
                className="w-full accent-zinc-900 h-1.5 bg-zinc-200 rounded-lg appearance-none cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Complaints Multiselect */}
        <div className="bg-white p-4 rounded-xl border border-zinc-200 shadow-sm">
          <label className="text-zinc-400 text-[10px] font-bold uppercase block mb-3 tracking-wider">
            Основные жалобы (мультивыбор)
          </label>
          <div className="grid grid-cols-2 gap-2">
            {COMPLAINTS_LIST.map((c) => {
              const active = complaints.includes(c.key);
              return (
                <button
                  key={c.key}
                  type="button"
                  onClick={() => toggleComplaint(c.key)}
                  className={`py-3 px-3 rounded-xl font-semibold text-xs text-left transition-all cursor-pointer border flex justify-between items-center ${
                    active
                      ? "bg-zinc-100 text-zinc-900 border-zinc-900"
                      : "bg-zinc-50 text-zinc-500 border-zinc-150 hover:text-zinc-800 hover:bg-zinc-100"
                  }`}
                >
                  <span>{c.label}</span>
                  {active && <span className="w-2 h-2 rounded-full bg-zinc-900"></span>}
                </button>
              );
            })}
          </div>
        </div>

        {/* Onset Time */}
        <div className="bg-white p-4 rounded-xl border border-zinc-200 shadow-sm">
          <label className="text-zinc-400 text-[10px] font-bold uppercase block mb-3 tracking-wider flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-zinc-700" />
            Время начала симптомов
          </label>
          <div className="flex flex-wrap gap-2">
            {ONSET_LIST.map((o) => {
              const active = onset === o.key;
              return (
                <button
                  key={o.key}
                  type="button"
                  onClick={() => setOnset(o.key)}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer border ${
                    active
                      ? "bg-zinc-900 text-white border-zinc-950"
                      : "bg-zinc-50 text-zinc-500 border-zinc-150 hover:text-zinc-800 hover:bg-zinc-100"
                  }`}
                >
                  {o.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Vitals: BP & Pulse Row */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white p-4 rounded-xl border border-zinc-200 shadow-sm">
            <div className="flex justify-between items-center mb-1">
              <label className="text-zinc-400 text-[10px] font-bold uppercase block flex items-center gap-1.5">
                <Gauge className="w-3.5 h-3.5 text-zinc-700" />
                АД систол.
              </label>
              <span className="text-zinc-900 font-mono text-sm font-bold">{bpSystolic} <span className="text-[10px] text-zinc-400 font-sans font-normal">мм</span></span>
            </div>
            <div className="flex items-center h-10">
              <input
                type="range"
                min="80"
                max="220"
                value={bpSystolic}
                onChange={(e) => setBpSystolic(parseInt(e.target.value))}
                className="w-full accent-zinc-900 h-1.5 bg-zinc-200 rounded-lg appearance-none cursor-pointer"
              />
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-zinc-200 shadow-sm">
            <div className="flex justify-between items-center mb-1">
              <label className="text-zinc-400 text-[10px] font-bold uppercase block flex items-center gap-1.5">
                <HeartPulse className="w-3.5 h-3.5 text-zinc-700" />
                Пульс
              </label>
              <span className="text-zinc-900 font-mono text-sm font-bold">{pulse} <span className="text-[10px] text-zinc-400 font-sans font-normal">уд/м</span></span>
            </div>
            <div className="flex items-center h-10">
              <input
                type="range"
                min="40"
                max="160"
                value={pulse}
                onChange={(e) => setPulse(parseInt(e.target.value))}
                className="w-full accent-zinc-900 h-1.5 bg-zinc-200 rounded-lg appearance-none cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* SpO2 and Glucose Row */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white p-4 rounded-xl border border-zinc-200 shadow-sm">
            <div className="flex justify-between items-center mb-1">
              <label className="text-zinc-400 text-[10px] font-bold uppercase block flex items-center gap-1.5">
                <Percent className="w-3.5 h-3.5 text-zinc-700" />
                SpO₂
              </label>
              <span className="text-zinc-900 font-mono text-sm font-bold">{spo2}%</span>
            </div>
            <div className="flex items-center h-10">
              <input
                type="range"
                min="80"
                max="100"
                value={spo2}
                onChange={(e) => setSpo2(parseInt(e.target.value))}
                className="w-full accent-zinc-900 h-1.5 bg-zinc-200 rounded-lg appearance-none cursor-pointer"
              />
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-zinc-200 shadow-sm relative">
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-zinc-400 text-[10px] font-bold uppercase block flex items-center gap-1.5">
                <Droplet className="w-3.5 h-3.5 text-zinc-700" />
                Глюкоза
              </label>
              {isGlucoseMeasured ? (
                <span className="text-zinc-900 font-mono text-sm font-bold">{(glucose ?? 5.5).toFixed(1)} <span className="text-[9px] text-zinc-400 font-sans font-normal">ммоль</span></span>
              ) : (
                <span className="text-zinc-400 text-[10px] font-bold uppercase">Пропуск</span>
              )}
            </div>
            
            <div className="flex items-center h-8 gap-2 mb-2">
              <input
                type="range"
                min="2.0"
                max="25.0"
                step="0.1"
                disabled={!isGlucoseMeasured}
                value={glucose ?? 5.5}
                onChange={(e) => setGlucose(parseFloat(e.target.value))}
                className={`w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-zinc-900 ${isGlucoseMeasured ? 'bg-zinc-200' : 'bg-zinc-100'}`}
              />
            </div>
            
            {/* Toggle Measured Check */}
            <button
              type="button"
              onClick={() => setIsGlucoseMeasured(!isGlucoseMeasured)}
              className={`w-full py-1 text-[9px] font-bold uppercase tracking-wider rounded transition-colors cursor-pointer border ${
                isGlucoseMeasured
                  ? "bg-zinc-50 text-zinc-400 border-zinc-200 hover:bg-zinc-100"
                  : "bg-zinc-900 text-white border-zinc-950"
              }`}
            >
              {isGlucoseMeasured ? "Отменить измерение" : "Измерить глюкозу"}
            </button>
          </div>
        </div>

        {/* ЧДД and Altered Mental Status Row (neutral indicators/sepsis metrics) */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white p-4 rounded-xl border border-zinc-200 shadow-sm">
            <div className="flex justify-between items-center mb-1">
              <label className="text-zinc-400 text-[10px] font-bold uppercase block flex items-center gap-1.5">
                <Wind className="w-3.5 h-3.5 text-zinc-700" />
                ЧДД (дыхание)
              </label>
              <span className="text-zinc-900 font-mono text-sm font-bold">{respiratoryRate} <span className="text-[10px] text-zinc-400 font-sans font-normal">/мин</span></span>
            </div>
            <div className="flex items-center h-10">
              <input
                type="range"
                min="10"
                max="40"
                value={respiratoryRate}
                onChange={(e) => setRespiratoryRate(parseInt(e.target.value))}
                className="w-full accent-zinc-900 h-1.5 bg-zinc-200 rounded-lg appearance-none cursor-pointer"
              />
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-zinc-200 shadow-sm">
            <label className="text-zinc-400 text-[10px] font-bold uppercase block mb-2 px-1 tracking-wider flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-zinc-700" />
              Сознание
            </label>
            <div className="grid grid-cols-2 gap-2 h-11">
              <button
                type="button"
                onClick={() => setAlteredMentalStatus(false)}
                className={`rounded-lg font-bold text-[10px] transition-all cursor-pointer border ${
                  !alteredMentalStatus
                    ? "bg-zinc-900 text-white border-zinc-950"
                    : "bg-zinc-100 text-zinc-500 border-transparent hover:text-zinc-700"
                }`}
              >
                Ясное
              </button>
              <button
                type="button"
                onClick={() => setAlteredMentalStatus(true)}
                className={`rounded-lg font-bold text-[10px] transition-all cursor-pointer border ${
                  alteredMentalStatus
                    ? "bg-red-50 text-red-600 border-red-300"
                    : "bg-zinc-100 text-zinc-500 border-transparent hover:text-zinc-700"
                }`}
              >
                Изменено
              </button>
            </div>
          </div>
        </div>

      </div>

      {/* Footer Submission button */}
      <div className="mt-4">
        <motion.button
          id="btn-goto-fast"
          onClick={handleNext}
          whileTap={{ scale: 0.98 }}
          className="w-full h-15 bg-zinc-900 hover:bg-zinc-800 text-white font-medium rounded-xl shadow-sm flex items-center justify-center gap-2 cursor-pointer transition-colors border border-zinc-950"
        >
          {initialData?.protocol === "sepsis" ? "Запустить qSOFA-анализ" : "Пройти FAST-тест"}
          <ArrowRight className="w-5 h-5" />
        </motion.button>
      </div>

    </div>
  );
}
