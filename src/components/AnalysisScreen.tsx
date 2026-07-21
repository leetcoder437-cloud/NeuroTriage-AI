import React, { useEffect } from "react";
import { motion } from "motion/react";
import { Activity, Cpu } from "lucide-react";

interface AnalysisScreenProps {
  score: number | null;
  reasonsCount: number;
  isReady: boolean;
  onFinished: () => void;
}

export default function AnalysisScreen({ score, reasonsCount, isReady, onFinished }: AnalysisScreenProps) {
  const [isTimerDone, setIsTimerDone] = React.useState(false);

  useEffect(() => {
    // Artificial wait of 1.8 seconds to allow the thinking animation to settle and feel authentic
    const timer = setTimeout(() => {
      setIsTimerDone(true);
    }, 1800);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (isTimerDone && isReady) {
      onFinished();
    }
  }, [isTimerDone, isReady, onFinished]);

  return (
    <div className="flex flex-col flex-1 max-w-md mx-auto w-full justify-center items-center py-12 px-6 min-h-[calc(100vh-1rem)] select-none">
      
      {/* Outer pulsing ring */}
      <div className="relative flex items-center justify-center w-32 h-32 mb-8">
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.6, 0.3]
          }}
          transition={{
            repeat: Infinity,
            duration: 1.8,
            ease: "easeInOut"
          }}
          className="absolute inset-0 rounded-full bg-zinc-100 border border-zinc-200"
        />
        
        <motion.div
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.5, 0.8, 0.5]
          }}
          transition={{
            repeat: Infinity,
            duration: 1.2,
            ease: "easeInOut"
          }}
          className="absolute w-24 h-24 rounded-full bg-zinc-50 border border-zinc-200"
        />

        {/* Central brain activity icon */}
        <motion.div 
          animate={{ 
            rotate: 360 
          }}
          transition={{ 
            repeat: Infinity, 
            duration: 8, 
            ease: "linear" 
          }}
          className="relative flex items-center justify-center w-16 h-16 bg-zinc-900 border border-zinc-950 text-white rounded-xl shadow-md"
        >
          <Cpu className="w-7 h-7 text-zinc-150" />
        </motion.div>
      </div>

      {/* Thinking message text */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-3 max-w-[280px]"
      >
        <h3 className="text-zinc-900 text-lg font-medium tracking-tight">
          Анализ факторов риска...
        </h3>
        
        <p className="text-zinc-400 text-xs leading-normal">
          Интеллектуальная система поддержки решений проводит верификацию клинических признаков заднего круга.
        </p>

        {/* Dynamic miniature stats */}
        <div className="pt-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-zinc-100 text-zinc-500 rounded-full border border-zinc-200 font-mono text-[9px] font-bold">
            <Activity className="w-3 h-3 text-zinc-800" />
            <span>БАЛЛЫ: {score !== null ? score : "РАСЧЁТ..."}</span>
            <span className="text-zinc-300">|</span>
            <span>КРИТЕРИИ: {reasonsCount}</span>
          </div>
        </div>
      </motion.div>

    </div>
  );
}
