import React, { useState, useEffect } from "react";
import { PatientData, FastData, DynamicAnswers, CaseResult, CaseHistoryItem } from "./types";
import StartScreen from "./components/StartScreen";
import ProtocolSelectScreen from "./components/ProtocolSelectScreen";
import SepsisGateScreen from "./components/SepsisGateScreen";
import QuickInputScreen from "./components/QuickInputScreen";
import FastTestScreen from "./components/FastTestScreen";
import DynamicSurveyScreen from "./components/DynamicSurveyScreen";
import AnalysisScreen from "./components/AnalysisScreen";
import ResultScreen from "./components/ResultScreen";
import AIChatDrawer from "./components/AIChatDrawer";
import { Activity, Bot, Sparkles } from "lucide-react";

type ScreenState = "start" | "protocol_select" | "sepsis_gate" | "quick_input" | "fast_test" | "dynamic_survey" | "analysis" | "result";

export default function App() {
  // Navigation & workflow states
  const [currentScreen, setCurrentScreen] = useState<ScreenState>("start");
  const [history, setHistory] = useState<CaseHistoryItem[]>([]);
  const [isChatOpen, setIsChatOpen] = useState(false);
  
  // Patient and test progress states
  const [patient, setPatient] = useState<PatientData>({
    age: 55,
    sex: "M",
    complaints: ["dizziness"],
    onset: "<1h",
    bp_systolic: 130,
    pulse: 80,
    spo2: 97,
    glucose: null,
    respiratory_rate: 16,
    altered_mental_status: false,
    suspected_infection_reasons: [],
    protocol: "stroke"
  });

  const [fast, setFast] = useState<FastData>({
    face_asymmetry: null,
    arm_weakness: null,
    speech_slurred: null
  });

  const [dynamicAnswers, setDynamicAnswers] = useState<DynamicAnswers>({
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

  const [result, setResult] = useState<CaseResult | null>(null);

  // Load session case history from localStorage if available
  useEffect(() => {
    try {
      const stored = localStorage.getItem("neurotriage_history_v1");
      if (stored) {
        setHistory(JSON.parse(stored));
      }
    } catch (err) {
      console.error("Error reading from localStorage:", err);
    }
  }, []);

  // Save case history helper
  const saveToHistory = (item: CaseHistoryItem) => {
    const updatedHistory = [item, ...history];
    setHistory(updatedHistory);
    try {
      localStorage.setItem("neurotriage_history_v1", JSON.stringify(updatedHistory));
    } catch (err) {
      console.error("Error writing to localStorage:", err);
    }
  };

  // Flow handlers
  const handleStart = () => {
    // Reset inputs for a new clean run
    setPatient({
      age: 55,
      sex: "M",
      complaints: ["dizziness"],
      onset: "<1h",
      bp_systolic: 130,
      pulse: 80,
      spo2: 97,
      glucose: null,
      respiratory_rate: 16,
      altered_mental_status: false,
      suspected_infection_reasons: [],
      protocol: "stroke"
    });
    setFast({
      face_asymmetry: null,
      arm_weakness: null,
      speech_slurred: null
    });
    setDynamicAnswers({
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
    setResult(null);
    setCurrentScreen("protocol_select");
  };

  const handleSelectProtocol = (selectedProtocol: "stroke" | "sepsis") => {
    setPatient(prev => ({
      ...prev,
      protocol: selectedProtocol
    }));
    if (selectedProtocol === "sepsis") {
      setCurrentScreen("sepsis_gate");
    } else {
      setCurrentScreen("quick_input");
    }
  };

  const handleSepsisGateSubmit = (reasons: string[]) => {
    setPatient(prev => ({
      ...prev,
      suspected_infection_reasons: reasons
    }));
    setCurrentScreen("quick_input");
  };

  const handleQuickInputSubmit = async (data: PatientData) => {
    setPatient(data);
    if (data.protocol === "sepsis") {
      setResult(null);
      setCurrentScreen("analysis");
      await triggerResultCalculations(data, {
        face_asymmetry: null,
        arm_weakness: null,
        speech_slurred: null
      }, {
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
    } else {
      setCurrentScreen("fast_test");
    }
  };

  const handleFastTestSubmit = async (fastData: FastData) => {
    setFast(fastData);

    const isFastPositive = !!(fastData.face_asymmetry || fastData.arm_weakness || fastData.speech_slurred);
    
    if (isFastPositive) {
      // Skips dynamic survey, directly calculates score and gets AI explanation
      setResult(null);
      setCurrentScreen("analysis");
      await triggerResultCalculations(patient, fastData, {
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
    } else {
      // Normal path: move to atypical dynamic question pool
      setCurrentScreen("dynamic_survey");
    }
  };

  const handleDynamicSurveyFinish = async (surveyAnswers: DynamicAnswers) => {
    setDynamicAnswers(surveyAnswers);
    setResult(null);
    setCurrentScreen("analysis");
    await triggerResultCalculations(patient, fast, surveyAnswers);
  };

  // Helper to fetch score and call Gemini explain endpoint
  const triggerResultCalculations = async (p: PatientData, f: FastData, d: DynamicAnswers) => {
    try {
      // 1. Get deterministic score
      const scoreRes = await fetch("/api/score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ patient: p, fast: f, dynamic_answers: d })
      });
      
      if (!scoreRes.ok) throw new Error("Ошибка при расчете клинического балла.");
      const scoreData: CaseResult = await scoreRes.json();

      // 2. Request Gemini Explanation for clinical reasoning
      const explainRes = await fetch("/api/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          score: scoreData.score,
          category: scoreData.category,
          reasons: scoreData.reasons
        })
      });

      let finalResultObj: CaseResult = { ...scoreData };
      if (explainRes.ok) {
        const explainData = await explainRes.json();
        finalResultObj.explanation_title = explainData.title;
        finalResultObj.explanation_bullets = explainData.bullets;
      }

      setResult(finalResultObj);

      // Save to temporary session history
      const historyItem: CaseHistoryItem = {
        id: Math.random().toString(36).substring(2, 9),
        timestamp: new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
        patient: p,
        fast: f,
        dynamic_answers: d,
        result: finalResultObj
      };
      saveToHistory(historyItem);

    } catch (err: any) {
      console.error(err);
      // Fallback result in case of error
      const fallback: CaseResult = {
        score: f.face_asymmetry || f.arm_weakness || f.speech_slurred ? 16 : 1,
        category: f.face_asymmetry || f.arm_weakness || f.speech_slurred ? "high_classic" : "low",
        reasons: ["Временный офлайн-режим расчета"],
        recommendation_text: "Проведите очную оценку. При подозрении госпитализируйте."
      };
      setResult(fallback);
    }
  };

  // Demo selection handler (instantly runs a full preset case)
  const handleSelectDemo = async (demoId: number) => {
    let demoPatient: PatientData;
    let demoFast: FastData;
    let demoDynamic: DynamicAnswers;

    if (demoId === 1) {
      // Demo 1: Atypical stroke ( dizz + nausea + gait, sudden onset, age 60, FAST- )
      demoPatient = {
        age: 60,
        sex: "M",
        complaints: ["dizziness", "nausea"],
        onset: "<1h",
        bp_systolic: 150,
        pulse: 88,
        spo2: 96,
        glucose: null,
        respiratory_rate: 16,
        altered_mental_status: false,
        suspected_infection_reasons: [],
        protocol: "stroke"
      };
      demoFast = {
        face_asymmetry: false,
        arm_weakness: false,
        speech_slurred: false
      };
      demoDynamic = {
        sudden_onset: true,
        gait_disturbance: true,
        diplopia: false,
        dysarthria: false,
        dysphagia: false,
        vomiting: false,
        worst_headache: false,
        afib_history: false,
        hypertension_or_diabetes: false
      };
    } else if (demoId === 2) {
      // Demo 2: Contrast ( young patient, gradual, no gait, age 24, FAST- )
      demoPatient = {
        age: 24,
        sex: "F",
        complaints: ["dizziness"],
        onset: "3-6h",
        bp_systolic: 115,
        pulse: 72,
        spo2: 99,
        glucose: 4.8,
        respiratory_rate: 14,
        altered_mental_status: false,
        suspected_infection_reasons: [],
        protocol: "stroke"
      };
      demoFast = {
        face_asymmetry: false,
        arm_weakness: false,
        speech_slurred: false
      };
      demoDynamic = {
        sudden_onset: false,
        gait_disturbance: false,
        diplopia: false,
        dysarthria: false,
        dysphagia: false,
        vomiting: false,
        worst_headache: false,
        afib_history: false,
        hypertension_or_diabetes: false
      };
    } else if (demoId === 3) {
      // Demo 3: Classic FAST+ stroke ( age 68, FAST+ )
      demoPatient = {
        age: 68,
        sex: "M",
        complaints: ["speech_impairment", "weakness"],
        onset: "<1h",
        bp_systolic: 175,
        pulse: 90,
        spo2: 95,
        glucose: 6.2,
        respiratory_rate: 18,
        altered_mental_status: false,
        suspected_infection_reasons: [],
        protocol: "stroke"
      };
      demoFast = {
        face_asymmetry: true,
        arm_weakness: true,
        speech_slurred: false
      };
      demoDynamic = {
        sudden_onset: null,
        gait_disturbance: null,
        diplopia: null,
        dysarthria: null,
        dysphagia: null,
        vomiting: null,
        worst_headache: null,
        afib_history: null,
        hypertension_or_diabetes: null
      };
    } else {
      // Demo 4: High risk Sepsis (qSOFA) (age 72, RR=24, alterations, suspected infection, low BP)
      demoPatient = {
        age: 72,
        sex: "M",
        complaints: ["other"],
        onset: "<1h",
        bp_systolic: 95,
        pulse: 105,
        spo2: 93,
        glucose: 6.8,
        respiratory_rate: 24,
        altered_mental_status: true,
        suspected_infection_reasons: ["fever", "cough"],
        protocol: "sepsis"
      };
      demoFast = {
        face_asymmetry: false,
        arm_weakness: false,
        speech_slurred: false
      };
      demoDynamic = {
        sudden_onset: null,
        gait_disturbance: null,
        diplopia: null,
        dysarthria: null,
        dysphagia: null,
        vomiting: null,
        worst_headache: null,
        afib_history: null,
        hypertension_or_diabetes: null
      };
    }

    setPatient(demoPatient);
    setFast(demoFast);
    setDynamicAnswers(demoDynamic);
    setResult(null);
    setCurrentScreen("analysis");
    await triggerResultCalculations(demoPatient, demoFast, demoDynamic);
  };

  // Viewing a past completed case report
  const handleViewPastResult = (caseItem: CaseHistoryItem) => {
    setPatient(caseItem.patient);
    setFast(caseItem.fast);
    setDynamicAnswers(caseItem.dynamic_answers);
    setResult(caseItem.result);
    setCurrentScreen("result");
  };

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 flex flex-col font-sans select-none antialiased">
      
      {/* Upper subtle decorative strip - Clean Minimalism style */}
      <div className="bg-zinc-950 text-zinc-200 border-b border-zinc-900 py-3 px-6 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-5 h-5 bg-white text-zinc-950 rounded flex items-center justify-center font-black text-[10px]">NT</div>
          <span className="text-xs tracking-tight font-medium">
            NEUROTRIAGE <span className="text-zinc-400">/ Clinical Support Engine</span>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
          <span className="text-[10px] text-zinc-400 font-mono font-medium tracking-wider">
            SESSION_READY
          </span>
        </div>
      </div>

      {/* Main Container screen rendering with animations */}
      <div className="flex-1 flex flex-col justify-between">
        {currentScreen === "start" && (
          <StartScreen
            onStart={handleStart}
            history={history}
            onSelectDemo={handleSelectDemo}
            onViewPastResult={handleViewPastResult}
          />
        )}

        {currentScreen === "protocol_select" && (
          <ProtocolSelectScreen
            onBack={() => setCurrentScreen("start")}
            onSelect={handleSelectProtocol}
          />
        )}

        {currentScreen === "sepsis_gate" && (
          <SepsisGateScreen
            onBack={() => setCurrentScreen("protocol_select")}
            onSubmit={handleSepsisGateSubmit}
            initialReasons={patient.suspected_infection_reasons}
          />
        )}

        {currentScreen === "quick_input" && (
          <QuickInputScreen
            onBack={() => {
              if (patient.protocol === "sepsis") {
                setCurrentScreen("sepsis_gate");
              } else {
                setCurrentScreen("protocol_select");
              }
            }}
            onSubmit={handleQuickInputSubmit}
            initialData={patient}
          />
        )}

        {currentScreen === "fast_test" && (
          <FastTestScreen
            onBack={() => setCurrentScreen("quick_input")}
            onSubmit={handleFastTestSubmit}
            initialData={fast}
          />
        )}

        {currentScreen === "dynamic_survey" && (
          <DynamicSurveyScreen
            patient={patient}
            fast={fast}
            onBack={() => setCurrentScreen("fast_test")}
            onFinishSurvey={handleDynamicSurveyFinish}
          />
        )}

        {currentScreen === "analysis" && (
          <AnalysisScreen
            score={result ? result.score : (fast.face_asymmetry || fast.arm_weakness || fast.speech_slurred ? 16 : null)}
            reasonsCount={result ? (Array.isArray(result.explanation_bullets) ? result.explanation_bullets.length : Array.isArray(result.reasons) ? result.reasons.length : 0) : 3}
            isReady={result !== null}
            onFinished={() => setCurrentScreen("result")}
          />
        )}

        {currentScreen === "result" && result && (
          <ResultScreen
            patient={patient}
            result={result}
            onReset={() => setCurrentScreen("start")}
          />
        )}
      </div>

      {/* Floating AI Companion Button */}
      <div className="fixed bottom-6 right-6 z-30">
        <button
          id="btn-open-ai-chat"
          onClick={() => setIsChatOpen(true)}
          className="flex items-center gap-2 px-4.5 py-3.5 bg-zinc-950 text-white rounded-full shadow-2xl hover:bg-zinc-800 active:bg-black transition-all duration-300 transform hover:scale-105 border border-zinc-800 group cursor-pointer"
        >
          <div className="relative">
            <Bot className="w-5 h-5 text-emerald-400 group-hover:rotate-12 transition-transform duration-300" />
            <span className="absolute -top-1 -right-1 flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
          </div>
          <span className="text-xs font-semibold tracking-tight">ИИ Ассистент</span>
        </button>
      </div>

      {/* Slide-out AI Clinical Companion Chat */}
      <AIChatDrawer
        patient={patient}
        fast={fast}
        dynamicAnswers={dynamicAnswers}
        result={result}
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
      />

    </div>
  );
}
