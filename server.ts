import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const QUESTIONS_POOL = [
  { id: 0, key: "sudden_onset", text: "Симптомы возникли внезапно (секунды-минуты), а не постепенно?" },
  { id: 1, key: "gait_disturbance", text: "Есть нарушение походки / не может стоять без опоры?" },
  { id: 2, key: "diplopia", text: "Есть двоение в глазах?" },
  { id: 3, key: "dysarthria", text: "Есть ли смазанность речи (дизартрия), даже лёгкая, вне рамок классического FAST?" },
  { id: 4, key: "dysphagia", text: "Есть нарушение глотания?" },
  { id: 5, key: "vomiting", text: "Есть рвота, не связанная с приёмом пищи?" },
  { id: 6, key: "worst_headache", text: "Головная боль описывается как 'самая сильная в жизни' или необычная?" },
  { id: 7, key: "afib_history", text: "Известна мерцательная аритмия в анамнезе?" },
  { id: 8, key: "hypertension_or_diabetes", text: "Известна гипертония или диабет в анамнезе?" }
];

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize Gemini client lazily
  const apiKey = process.env.GEMINI_API_KEY;
  let ai: GoogleGenAI | null = null;
  if (apiKey) {
    ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }

  function calculateScore(body: any) {
    const { patient = {}, fast = {}, dynamic_answers = {} } = body;
    const protocol = patient.protocol || "stroke";

    if (protocol === "sepsis") {
      const reasons: string[] = [];
      let score = 0;

      // Sepsis qSOFA criteria
      const hasInfectionSuspected = patient.suspected_infection_reasons && patient.suspected_infection_reasons.length > 0;
      if (!hasInfectionSuspected) {
        return {
          score: 0,
          category: "low",
          reasons: ["qSOFA неприменим без подозрения на инфекцию — рассмотрите другой протокол"],
          recommendation_text: "Экстренная транспортировка по qSOFA не показана. Укажите очаг инфекции."
        };
      }

      // 1. Respiratory Rate (ЧДД) >= 22
      const rr = parseInt(patient.respiratory_rate, 10);
      if (!isNaN(rr) && rr >= 22) {
        score += 1;
        reasons.push(`Частота дыхания (ЧДД) ≥ 22/мин (${rr}/мин) (+1)`);
      }

      // 2. Altered mental status
      if (patient.altered_mental_status === true) {
        score += 1;
        reasons.push("Изменение уровня сознания (+1)");
      }

      // 3. Systolic blood pressure <= 100
      const sbp = parseInt(patient.bp_systolic, 10);
      if (!isNaN(sbp) && sbp <= 100) {
        score += 1;
        reasons.push(`Систолическое АД ≤ 100 мм рт.ст. (${sbp} мм) (+1)`);
      }

      let category = "low";
      let recommendation_text = "";
      if (score >= 2) {
        category = "high";
        recommendation_text = "Подозрение на сепсис с риском неблагоприятного исхода. Рекомендуется экстренная транспортировка в стационар согласно действующему протоколу.";
      } else if (score === 1) {
        category = "medium";
        recommendation_text = "Рекомендуется повторная оценка через 30-60 минут и очная консультация врача в ближайшее время.";
      } else {
        category = "low";
        recommendation_text = "Экстренная транспортировка по qSOFA не показана. При сохранении клинической настороженности — динамическое наблюдение.";
      }

      return {
        score,
        category,
        reasons,
        recommendation_text
      };
    }

    // Default Stroke PCS-SCORE Protocol
    // FAST Gate (Step A)
    const face_asymmetry = !!fast.face_asymmetry;
    const arm_weakness = !!fast.arm_weakness;
    const speech_slurred = !!fast.speech_slurred;

    if (face_asymmetry || arm_weakness || speech_slurred) {
      const reasons: string[] = [];
      if (face_asymmetry) reasons.push("Асимметрия лица (FAST+)");
      if (arm_weakness) reasons.push("Слабость в руке (FAST+)");
      if (speech_slurred) reasons.push("Нарушение речи (FAST+)");
      return {
        score: 16,
        category: "high_classic",
        reasons,
        recommendation_text: "Не оставлять пациента дома. Рекомендуется срочная транспортировка в инсультный центр согласно действующему клиническому протоколу."
      };
    }

    // Step B: Point calculation
    let score = 0;
    const reasons: string[] = [];

    // 1. Sudden onset
    if (dynamic_answers.sudden_onset === true || patient.onset === "<1h") {
      score += 2;
      reasons.push("Внезапное начало симптомов (<1 часа) (+2)");
    }
    // 2. Gait disturbance
    if (dynamic_answers.gait_disturbance === true) {
      score += 2;
      reasons.push("Нарушение походки / не может стоять без опоры (+2)");
    }
    // 3. Diplopia
    if (dynamic_answers.diplopia === true) {
      score += 2;
      reasons.push("Двоение в глазах (+2)");
    }
    // 4. Dysarthria
    if (dynamic_answers.dysarthria === true) {
      score += 2;
      reasons.push("Дизартрия / смазанность речи (+2)");
    }
    // 5. Dysphagia
    if (dynamic_answers.dysphagia === true) {
      score += 1;
      reasons.push("Нарушение глотания (+1)");
    }
    // 6. Vomiting
    if (dynamic_answers.vomiting === true) {
      score += 1;
      reasons.push("Рвота без видимой причины (+1)");
    }
    // 7. Worst headache
    if (dynamic_answers.worst_headache === true) {
      score += 2;
      reasons.push("Головная боль 'худшая в жизни' / необычная (+2)");
    }
    // 8. Atrial fibrillation history
    if (dynamic_answers.afib_history === true) {
      score += 1;
      reasons.push("Мерцательная аритмия в анамнезе (+1)");
    }
    // 9. Age >= 60
    const ageVal = parseInt(patient.age, 10);
    if (!isNaN(ageVal) && ageVal >= 60) {
      score += 1;
      reasons.push(`Возраст пациента >= 60 лет (${ageVal} лет) (+1)`);
    }
    // 10. Hypertension or diabetes
    if (dynamic_answers.hypertension_or_diabetes === true) {
      score += 1;
      reasons.push("Гипертония или диабет в анамнезе (+1)");
    }
    // 11. Dizziness as primary complaint
    const complaints = patient.complaints || [];
    if (complaints.includes("dizziness")) {
      score += 1;
      reasons.push("Головокружение как основная жалоба (+1)");
    }

    // Step C: Categorization
    let category = "low";
    let recommendation_text = "";
    if (score >= 6) {
      category = "high";
      recommendation_text = "Не оставлять пациента дома. Рекомендуется срочная транспортировка в инсультный центр согласно действующему клиническому протоколу.";
    } else if (score >= 3) {
      category = "medium";
      recommendation_text = "Рекомендуется очная оценка врачом в течение ближайших часов. Траспортировка в порядке срочности, не экстренной эвакуации.";
    } else {
      category = "low";
      recommendation_text = "Экстренная транспортировка не показана по представленным данным. Рекомендуется плановая консультация и наблюдение за динамикой.";
    }

    return {
      score,
      category,
      reasons,
      recommendation_text
    };
  }

  // API 1: Calculate Score
  app.post("/api/score", (req, res) => {
    try {
      const result = calculateScore(req.body);
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // API 2: Get next question
  app.post("/api/next-question", async (req, res) => {
    try {
      if (!ai) {
        // Fallback if no API key is configured yet
        // Pick first unanswered question
        const { dynamic_answers = {} } = req.body;
        const unanswered = QUESTIONS_POOL.find(q => dynamic_answers[q.key] === undefined || dynamic_answers[q.key] === null);
        if (unanswered) {
          return res.json({ next_question_id: unanswered.id, stop: false });
        } else {
          return res.json({ next_question_id: null, stop: true });
        }
      }

      const { patient = {}, fast = {}, dynamic_answers = {} } = req.body;

      // Check current score / answers to help with decision
      const scoreResult = calculateScore(req.body);
      
      // We can check how many questions are already answered
      const answeredKeys = Object.keys(dynamic_answers).filter(k => dynamic_answers[k] !== null && dynamic_answers[k] !== undefined);
      
      // Prepare prompt content
      const answeredList = answeredKeys.map(k => {
        const q = QUESTIONS_POOL.find(qp => qp.key === k);
        const ans = dynamic_answers[k] === true ? "Да" : "Нет";
        return q ? `- ${q.text} (Ответ: ${ans})` : "";
      }).filter(Boolean).join("\n");

      const remainingPool = QUESTIONS_POOL.filter(q => dynamic_answers[q.key] === undefined || dynamic_answers[q.key] === null);

      if (remainingPool.length === 0) {
        return res.json({ next_question_id: null, stop: true });
      }

      const remainingList = remainingPool.map(q => `- Индекс ${q.id}: ${q.text}`).join("\n");

      const systemInstruction = `Ты — модуль выбора следующего клинического вопроса для скрининга атипичного инсульта у фельдшера. Тебе дан список уже отвеченных вопросов с ответами и фиксированный пул доступных вопросов.
Твоя задача — вернуть ТОЛЬКО ОДНО:
1) индекс следующего вопроса из пула, который даёт наибольшую диагностическую ценность с учётом уже известных ответов, ИЛИ
2) сигнал "STOP" (stop: true, next_question_id: null), если уже собрано достаточно данных для уверенной категоризации (обычно после 4-6 ответов, или раньше, если уже есть 2+ сильных красных флага, таких как нарушение походки/равновесия, двоение в глазах).
Ты НЕ придумываешь новые вопросы. Ты НЕ ставишь диагноз. Ответ строго в формате JSON.`;

      const userPrompt = `Клинический контекст пациента:
- Возраст: ${patient.age || "не указан"}
- Пол: ${patient.sex || "не указан"}
- Основные жалобы: ${(patient.complaints || []).join(", ")}
- Систолическое АД: ${patient.bp_systolic || "не указано"}
- Текущие сработавшие баллы: ${scoreResult.score}

УЖЕ ОТВЕЧЕННЫЕ ВОПРОСЫ (не предлагай их снова!):
${answeredList || "Нет отвеченных вопросов"}

ДОСТУПНЫЕ ВОПРОСЫ ДЛЯ ВЫБОРА:
${remainingList}

Пожалуйста, выбери следующий вопрос по индексу, наиболее ценный клинически в данной ситуации, или прими решение остановиться (stop: true), если диагноз риска ясен.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: userPrompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              next_question_id: {
                type: Type.INTEGER,
                description: "Индекс следующего вопроса от 0 до 8 из доступного пула, или null если stop = true"
              },
              stop: {
                type: Type.BOOLEAN,
                description: "Должно быть true, если опрос завершен, иначе false"
              }
            },
            required: ["next_question_id", "stop"]
          }
        }
      });

      const responseText = response.text || "{}";
      const parsed = JSON.parse(responseText.trim());
      res.json(parsed);

    } catch (err: any) {
      console.error("Error in next-question API:", err);
      // Fallback on error: find first unanswered question
      try {
        const { dynamic_answers = {} } = req.body;
        const unanswered = QUESTIONS_POOL.find(q => dynamic_answers[q.key] === undefined || dynamic_answers[q.key] === null);
        if (unanswered) {
          res.json({ next_question_id: unanswered.id, stop: false });
        } else {
          res.json({ next_question_id: null, stop: true });
        }
      } catch (innerErr: any) {
        res.status(500).json({ error: err.message });
      }
    }
  });

  // API 3: Get explanation
  app.post("/api/explain", async (req, res) => {
    try {
      const { score, category, reasons = [] } = req.body;

      if (!ai) {
        // Fallback explanation if Gemini is not initialized
        return res.json({
          title: `Оценка риска по шкале: ${score} баллов.`,
          bullets: reasons.map((r: string) => `Выявлен фактор: ${r}`)
        });
      }

      const systemInstruction = `Ты формулируешь понятное фельдшеру объяснение результата скрининга. Тебе дан итоговый балл, категория риска и список сработавших признаков (уже посчитанных детерминированным алгоритмом — ты их не пересчитываешь и не оспариваешь). 
Твоя задача — переформулировать список признаков в 3-5 коротких, понятных буллетов на русском языке и написать заголовок на 1 предложение. 
ЗАПРЕЩЕНО: 
- ставить диагноз ("у пациента инсульт") 
- добавлять признаки, которых нет во входных данных 
- менять категорию риска или баллы
Разрешено только: перефразировать входные данные более человеческим языком. 
Ответ строго в формате JSON: {"title": "...", "bullets": ["...", "..."]}`;

      const userPrompt = `Итоговые данные скрининга:
- Баллы: ${score}
- Категория риска: ${category}
- Сработавшие клинические признаки:
${reasons.map((r: string) => `- ${r}`).join("\n")}

Пожалуйста, сгенерируй клиническое резюме и буллеты.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: userPrompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: {
                type: Type.STRING,
                description: "Заголовок, обобщающий клиническую картину"
              },
              bullets: {
                type: Type.ARRAY,
                items: {
                  type: Type.STRING
                },
                description: "3-5 буллетов, человеческим языком поясняющих сработавшие признаки"
              }
            },
            required: ["title", "bullets"]
          }
        }
      });

      const responseText = response.text || "{}";
      const parsed = JSON.parse(responseText.trim());
      res.json(parsed);

    } catch (err: any) {
      console.error("Error in explain API:", err);
      const { reasons = [], score = 0 } = req.body;
      res.json({
        title: `Скрининг завершен. Набрано ${score} баллов.`,
        bullets: reasons.map((r: string) => `Выявлено: ${r}`)
      });
    }
  });

  // Serve static assets or mount Vite
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
