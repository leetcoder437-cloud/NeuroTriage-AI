export interface PatientData {
  age: number;
  sex: "M" | "F";
  complaints: string[]; // "dizziness", "nausea", "speech_impairment", "numbness", "headache", "other"
  onset: string; // "<1h", "1-3h", "3-6h", ">6h", "unknown"
  bp_systolic: number;
  pulse: number;
  spo2: number;
  glucose: number | null; // null means "not measured"
  // Sepsis / qSOFA fields:
  respiratory_rate: number; // ЧДД, 10–40/мин
  altered_mental_status: boolean; // Изменение сознания (true/false)
  suspected_infection_reasons: string[]; // "fever", "cough", "urinary", "wound", "other"
  protocol: "stroke" | "sepsis";
}

export interface FastData {
  face_asymmetry: boolean | null;
  arm_weakness: boolean | null;
  speech_slurred: boolean | null;
}

export interface DynamicAnswers {
  sudden_onset: boolean | null;
  gait_disturbance: boolean | null;
  diplopia: boolean | null;
  dysarthria: boolean | null;
  dysphagia: boolean | null;
  vomiting: boolean | null;
  worst_headache: boolean | null;
  afib_history: boolean | null;
  hypertension_or_diabetes: boolean | null;
}

export interface CaseResult {
  score: number;
  category: string; // "high", "medium", "low", "high_classic"
  reasons: string[];
  recommendation_text: string;
  explanation_title?: string;
  explanation_bullets?: string[];
}

export interface CaseHistoryItem {
  id: string;
  timestamp: string;
  patient: PatientData;
  fast: FastData;
  dynamic_answers: DynamicAnswers;
  result: CaseResult;
}

export interface ChatMessage {
  id: string;
  sender: "user" | "assistant";
  text: string;
  timestamp: string;
}

export interface QuestionPoolItem {
  id: number;
  key: keyof DynamicAnswers;
  text: string;
  subtext: string;
}

export const QUESTIONS_POOL: QuestionPoolItem[] = [
  {
    id: 0,
    key: "sudden_onset",
    text: "Симптомы возникли внезапно?",
    subtext: "Внезапное развитие за секунды-минуты, а не плавное нарастание."
  },
  {
    id: 1,
    key: "gait_disturbance",
    text: "Есть нарушение походки или координации?",
    subtext: "Пошатывание при ходьбе, неспособность стоять без опоры."
  },
  {
    id: 2,
    key: "diplopia",
    text: "Есть двоение в глазах?",
    subtext: "Раздваивание предметов при взгляде прямо или в стороны."
  },
  {
    id: 3,
    key: "dysarthria",
    text: "Есть ли легкая смазанность речи (дизартрия)?",
    subtext: "Слегка невнятная речь, отличающаяся от классической афазии."
  },
  {
    id: 4,
    key: "dysphagia",
    text: "Есть нарушение глотания?",
    subtext: "Поперхивание при глотании слюны, воды или пищи."
  },
  {
    id: 5,
    key: "vomiting",
    text: "Есть ли рвота, не связанная с пищей?",
    subtext: "Внезапная рвота без предшествующей тошноты от еды."
  },
  {
    id: 6,
    key: "worst_headache",
    text: "Головная боль необычно сильная?",
    subtext: "Описывается как 'громоподобная' или худшая в жизни."
  },
  {
    id: 7,
    key: "afib_history",
    text: "Есть мерцательная аритмия в анамнезе?",
    subtext: "Фибрилляция предсердий в анамнезе, повышающая риск тромбоэмболии."
  },
  {
    id: 8,
    key: "hypertension_or_diabetes",
    text: "Есть гипертония или сахарный диабет?",
    subtext: "Хронические сердечно-сосудистые факторы риска."
  }
];
