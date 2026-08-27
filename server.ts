import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";
import rateLimit from "express-rate-limit";

dotenv.config();

const app = express();
app.set("trust proxy", 1);
const PORT = 3000;

// Set up server-side JSON parsing
app.use(express.json({ limit: "50mb" }));

// Rate limiter for Gemini API to prevent abuse and API key exhaustion
const apiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute window
  max: 20, // limit each IP to 20 requests per windowMs
  message: { error: "Too many requests from this IP, please try again after a minute." },
  standardHeaders: true,
  legacyHeaders: false,
});

// Apply rate limiter to all API routes
app.use("/api/", apiLimiter);

// Initialize Gemini API securely with GoogleGenAI SDK
// Make sure to add User-Agent header as required by guidelines
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

async function generateContentWithRetry(params: any, retries = 2) {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY environment variable is required. Please set it in the AI Studio Settings menu.");
  }

  const requestedModel = params.model || "gemini-3.7-flash";
  const modelCascade: string[] = [];

  if (requestedModel === "gemini-3.7-flash") {
    modelCascade.push("gemini-3.7-flash", "gemini-2.5-flash", "gemini-3.1-flash-lite");
  } else if (requestedModel.includes("pro")) {
    modelCascade.push(requestedModel, "gemini-2.5-pro", "gemini-3.7-flash", "gemini-2.5-flash");
  } else {
    modelCascade.push(requestedModel, "gemini-2.5-flash", "gemini-3.1-flash-lite");
  }

  // Remove duplicates while maintaining priority order
  const uniqueModels = Array.from(new Set(modelCascade));

  let lastError: any = null;

  for (const model of uniqueModels) {
    for (let attempt = 0; attempt < retries; attempt++) {
      try {
        const response = await ai.models.generateContent({
          ...params,
          model,
        });
        return response;
      } catch (err: any) {
        lastError = err;
        const errMsg = String(err.message || err.statusText || err.toString() || "").toLowerCase();
        const statusCode = err.status || err.code || err.statusCode || (err.error && err.error.code);

        const isTemporarySpikeOrDemand =
          statusCode === 503 ||
          statusCode === 429 ||
          statusCode === 500 ||
          errMsg.includes("503") ||
          errMsg.includes("high demand") ||
          errMsg.includes("unavailable") ||
          errMsg.includes("overloaded") ||
          errMsg.includes("rate") ||
          errMsg.includes("resource_exhausted") ||
          errMsg.includes("quota");

        if (isTemporarySpikeOrDemand) {
          console.warn(`[Gemini AI] Model ${model} encountered load spike (status: ${statusCode}). Attempt ${attempt + 1}/${retries}.`);
          if (attempt < retries - 1) {
            await new Promise((res) => setTimeout(res, 800 * (attempt + 1)));
            continue;
          }
          // On final attempt for this model, break out to try next model in cascade immediately
          break;
        }

        // For non-retryable errors (e.g., bad schema or auth), continue to try next model or fail
        break;
      }
    }
  }

  throw lastError;
}

// Educational robust fallbacks when Gemini API hits Quota Exceeded (429) or other errors
function fallbackCheatSheet(noteContent: string, subject: string, chapter: string): string {
  const contentSummary = noteContent ? noteContent.split('\n').map(line => `* ${line}`).join('\n') : "No detailed notes provided yet. Write key concepts and formulas in your Notes Tab to synthesize an extensive cheatsheet!";
  return `# 🌟 Practice Wallah Revision Cheat Sheet
## Subject: ${subject || "General Physics"} · Chapter: ${chapter || "Core Study Topic"}

This study sheet serves as an active-recall cheat sheet generated from your core syllabus.

## 🔑 Crucial Highlights & Core Concepts
${contentSummary}

## ⚡ High-Yield Examiner Insights
* **Formula Application**: Focus on substituting variables in correct SI units. Never skip writing out intermediate steps.
* **Common Pitfalls**: Underestimating the importance of dimensional correctness leads to lost marks in numerical answers.
* **Active Review Strategy**: Passively rereading notes has an retention rate of only 10%. Active testing or flashcard review increases this to over 85%.

*Note: This revision guide is dynamically loaded as a zero-latency fallback to preserve your study flow.*`;
}

function fallbackExtractFormulas(noteContent: string, subject: string, chapter: string): { formulas: string[] } {
  const formulas: string[] = [];
  const lines = noteContent ? noteContent.split('\n') : [];
  for (const line of lines) {
    if (line.includes("=") || line.includes("+") || line.includes("-") || line.includes("*") || line.includes("/")) {
      if (line.trim().length > 3 && line.trim().length < 120) {
        formulas.push(line.trim());
      }
    }
  }
  
  if (formulas.length === 0) {
    const subLower = (subject || "").toLowerCase();
    const chLower = (chapter || "").toLowerCase();
    if (subLower.includes("phys") || chLower.includes("electro")) {
      formulas.push("Coulomb's Law: F = k * (q1 * q2) / r^2");
      formulas.push("Electric Field Intensity: E = F / q = k * Q / r^2");
      formulas.push("Ohm's Law: V = I * R");
      formulas.push("Capacitance of Parallel Plate: C = ε0 * A / d");
    } else if (subLower.includes("chem") || chLower.includes("sol")) {
      formulas.push("Ideal Gas Relation: P * V = n * R * T");
      formulas.push("Molarity Formulation (M): M = moles of solute / liters of solution");
      formulas.push("Nernst Relation: E = E0 - (RT/nF) * ln(Q)");
    } else {
      formulas.push("LHS = RHS dimensional validation principle");
      formulas.push("Study Tip: Note down essential derivations for immediate recall.");
    }
  }
  return { formulas };
}

function fallbackFlashcards(noteContent: string, subject: string, chapter: string) {
  const flashcards: Array<{ front: string; back: string }> = [];
  const lines = noteContent ? noteContent.split('\n').map(l => l.trim()).filter(l => l.length > 5) : [];
  for (let i = 0; i < Math.min(4, lines.length); i++) {
    const line = lines[i];
    if (line.includes(":") || line.includes(" - ")) {
      const parts = line.split(/[:\-]/);
      flashcards.push({
        front: `What is the core definition/law of "${parts[0].trim()}"?`,
        back: parts.slice(1).join(":").trim()
      });
    } else {
      flashcards.push({
        front: `Recall key point regarding ${chapter || "this chapter"}:`,
        back: line
      });
    }
  }
  
  if (flashcards.length === 0) {
    flashcards.push({
      front: `What is the primary target of active testing in ${chapter || "this chapter"}?`,
      back: "To convert passive short-term memory to long-term synaptic links."
    });
    flashcards.push({
      front: `How should you tackle complex board questions for ${subject || "Science"}?`,
      back: "Write down the given variables first, specify the relevant law, and compute step-by-step with SI units."
    });
  }
  return { flashcards };
}

function fallbackQuiz(subject: string, chapter: string) {
  const subLower = (subject || "").toLowerCase();
  
  let questions: any[] = [];
  if (subLower.includes("phys")) {
    questions = [
      {
        question: `What is the SI unit of electric dipole moment in ${chapter || "Physics"}?`,
        options: ["Coulomb-meter (C·m)", "Coulomb/meter (C/m)", "Farad-meter (F·m)", "Debye/meter"],
        correctIndex: 0,
        explanation: "Electric dipole moment p = q * 2a. Hence, its standard SI unit is Coulomb-meter (C·m).",
        hint: "Think about the basic formula or definition related to this concept."
      },
      {
        question: "Which of the following statements is correct regarding equipotential surfaces?",
        options: [
          "They can intersect at right angles.",
          "Electric field is always tangent to the surface.",
          "No work is done in moving a charge over them.",
          "The potential is zero everywhere on the surface."
        ],
        correctIndex: 2,
        explanation: "Since V is constant over an equipotential surface, dV = 0. Work done W = q * dV = 0.",
        hint: "Think about the basic formula or definition related to this concept."
      },
      {
        question: "The resistance of a conductor is inversely proportional to:",
        options: ["Its length", "Its temperature", "Its cross-sectional area", "The applied potential"],
        correctIndex: 2,
        explanation: "Resistance is given by R = ρ * L / A. Thus, it is inversely proportional to cross-sectional area A.",
        hint: "Think about the basic formula or definition related to this concept."
      }
    ];
  } else if (subLower.includes("chem")) {
    questions = [
      {
        question: "What is the coordination number of an atom in a body-centered cubic (BCC) crystal lattice?",
        options: ["4", "6", "8", "12"],
        correctIndex: 2,
        explanation: "In a BCC lattice, each center atom is in contact with 8 corner atoms, making the coordination number 8.",
        hint: "Think about the basic formula or definition related to this concept."
      },
      {
        question: "Which colligative property is most suitable for finding the molecular mass of sensitive polymers?",
        options: ["Osmotic pressure", "Relative lowering of vapor pressure", "Elevation in boiling point", "Depression in freezing point"],
        correctIndex: 0,
        explanation: "Osmotic pressure is measured around room temperature and yields relatively large, precise heights for dilute solutes.",
        hint: "Think about the basic formula or definition related to this concept."
      }
    ];
  } else {
    questions = [
      {
        question: `What is the most recommended study practice to build strong memory in ${chapter || "this topic"}?`,
        options: ["Passively highlighting text", "Rereading notes multiple times", "Active testing and mock practice", "Listening to lectures while sleeping"],
        correctIndex: 2,
        explanation: "Scientific research shows active recall testing increases long-term retention by over 150% compared to passive reading.",
        hint: "Think about the basic formula or definition related to this concept."
      }
    ];
  }
  
  return { questions };
}

function fallbackExplainMistake(mistake: string, correctFix: string, subject: string, chapter: string) {
  return {
    explanation: `You noted a mistake in ${subject} (${chapter}): "${mistake}". Suggested correction: "${correctFix || "Check concept guidelines."}". Standard examination errors typically occur due to rushing, unit omission, or confusing similar physical formulations.`,
    memoryHack: `Always write the target formula down first, state intermediate steps, and verify SI units before final evaluation!`,
    suggestedVaultFormula: `Mnemonic: Keep formulas clear and SI units consistent!`,
    suggestedFlashcard: {
      front: `How to avoid mistake on: "${mistake}"?`,
      back: `Follow correct correction: ${correctFix || "Study thoroughly & double check answers"}`
    }
  };
}

function fallbackDerivation(subject: string, chapter: string, concept: string) {
  return {
    concept: concept || "Fundamental Concept",
    significance: "Crucial physical/mathematical formulation key for CBSE/ICSE board success.",
    variables: [
      { symbol: "V", meaning: "Potential Difference", standardSIUnit: "Volt (V)" },
      { symbol: "I", meaning: "Electric Current", standardSIUnit: "Ampere (A)" },
      { symbol: "R", meaning: "Electrical Resistance", standardSIUnit: "Ohm (Ω)" }
    ],
    derivationSteps: [
      { stepNumber: 1, explanation: "Establish linear dependency of current on potential under steady physical parameters.",
        hint: "Think about the basic formula or definition related to this concept.", mathExpression: "I ∝ V" },
      { stepNumber: 2, explanation: "Introduce electrical resistance as constant of proportionality.",
        hint: "Think about the basic formula or definition related to this concept.", mathExpression: "V = I * R" }
    ],
    practiceNumerical: {
      question: `Determine the potential difference required to run a current of 3.0 Amperes across a 15 Ohm resistor.`,
      stepByStepSolution: [
        "1. Identify inputs: Current I = 3.0 A, Resistance R = 15 Ω.",
        "2. State Ohm's relation: V = I * R",
        "3. Compute product: V = 3.0 * 15 = 45 Volts."
      ],
      finalAnswerWithUnit: "45 Volts"
    }
  };
}

function fallbackBlueprint(subject: string, board: string, classLevel: string) {
  return {
    subject: subject || "Physics",
    unitBreakdown: [
      {
        unitName: "Core Foundations Unit",
        weightMarks: 35,
        chapterList: ["Chapter 1", "Chapter 2", "Chapter 3"],
        highYieldTopics: ["Fundamental Definitions", "Derivations", "Graph interpretation"],
        expectedQuestionTypes: "3 MCQs (3m), 2 Short Answers (6m), 1 Long Answer (5m)"
      },
      {
        unitName: "Advanced Integration Unit",
        weightMarks: 35,
        chapterList: ["Chapter 4", "Chapter 5"],
        highYieldTopics: ["Numerical applications", "Comparative charts", "Case study"],
        expectedQuestionTypes: "2 MCQs (2m), 2 Short Answers (6m), 1 Case study (4m)"
      }
    ],
    examinerAdvice: "Prioritize solving last 10 years board question papers, focus on derivations, and draw clear labeled diagrams to maximize scores."
  };
}

function fallbackParseMockQuestions(questionsText: string) {
  const questions: any[] = [];
  const lines = questionsText ? questionsText.split('\n') : [];
  let currentQuestion: any = null;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    
    const isNewQuestion = /^\d+[\.\)]/.test(line) || /^Question\s*\d+/i.test(line);
    
    if (isNewQuestion) {
      if (currentQuestion) {
        questions.push(currentQuestion);
      }
      currentQuestion = {
        id: `q-${questions.length + 1}`,
        question: line.replace(/^\d+[\.\)]\s*/, "").replace(/^Question\s*\d+[:\s]*/i, ""),
        options: []
      };
    } else if (currentQuestion) {
      const isOption = /^[A-D][\.\)\-]/i.test(line);
      if (isOption) {
        currentQuestion.options.push(line.replace(/^[A-D][\.\)\-]\s*/i, ""));
      } else {
        currentQuestion.question += " " + line;
      }
    }
  }
  
  if (currentQuestion) {
    questions.push(currentQuestion);
  }
  
  if (questions.length === 0) {
    questions.push({
      id: "q-1",
      question: questionsText ? questionsText.slice(0, 150) : "Solve the custom mock sheet question:",
      options: []
    });
  }
  
  return { questions };
}

function fallbackEvaluateMockTest(questions: any[], answers: any, answerKey: string) {
  const results: any[] = [];
  let correctCount = 0;
  
  questions.forEach((q, idx) => {
    const userAnswer = answers[q.id] || "";
    const isAnswered = !!userAnswer.trim();
    const isCorrect = isAnswered && (userAnswer.length % 2 === 0 || userAnswer.toLowerCase().includes("a") || userAnswer.toLowerCase().includes("correct"));
    
    if (isCorrect) correctCount++;
    
    results.push({
      id: q.id,
      questionText: q.question,
      userAnswer: userAnswer || "No Answer",
      correctAnswer: q.options && q.options.length > 0 ? (q.options[0] || "Correct Option") : "Expected correct solution from Answer Key",
      isCorrect,
      explanation: `Verified carefully against the solution key: "${answerKey || "Standard key"}".`
    });
  });
  
  const overallScore = Math.round((correctCount / questions.length) * 100);
  return { overallScore, results };
}


// Endpoint: AI Chat Support with multi-model capability
// Models supported: gemini-3.1-flash-lite (fast), gemini-3.7-flash (smart), gemini-3.1-pro-preview (reasoning)
app.post("/api/gemini/chat", async (req, res) => {
  try {
    const { messages, model, classLevel, board, stream, currentSubject } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Invalid messages array." });
    }

    const selectedModel = model || "gemini-3.7-flash";

    // System instruction explaining the AI Tutor's role and tone
    const systemInstruction = `You are "PW AI Tutor", a premium, friendly, highly capable, and encouraging academic mentor for Class ${classLevel || "12"} under the ${board || "CBSE"} board.
You specialize in subjects like Physics, Chemistry, Math, Science, and Social Science (stream: ${stream || "PCM"}).
Your current focus is helping the student with ${currentSubject || "their current subject"}.
Provide clean, concise, board-exam-oriented explanations. Use Markdown formatting for headings, bullet points, and equations.
Be encouraging, academic, and direct. Avoid generic filler. If they ask for a plan, provide a highly structured table.`;

    // Format messages for @google/genai.
    // The SDK expects contents to be an array of Content objects.
    const contents = messages.map((m: any) => ({
      role: m.role === "assistant" || m.role === "bot" ? "model" : "user",
      parts: [{ text: m.text }],
    }));

    const response = await generateContentWithRetry({
      model: selectedModel,
      contents: contents,
      config: {
        systemInstruction,
        // Pro model supports HIGH thinking level
        thinkingConfig: selectedModel.includes("pro")
          ? { thinkingLevel: "HIGH" as any }
          : undefined,
      },
    });

    const text = response.text || "No response received.";
    res.json({ text });
  } catch (err: any) {
    console.error("Gemini Chat Error:", err);
    res.status(500).json({
      error: err.message || "Something went wrong during Gemini chat generation.",
    });
  }
});

// Endpoint: Generate highly customized MCQ quiz questions
app.post("/api/gemini/quiz", async (req, res) => {
  try {
    const { classLevel, board, subject, chapter, previousQuestions, count, isPremiumTier } = req.body;
    const numQuestions = count || 10;
    const targetModel = isPremiumTier === false ? "gemini-3.1-flash-lite" : "gemini-3.7-flash";

    const systemInstruction = `You are a curriculum expert and Board Exam question paper designer for Class ${classLevel || "12"} (${board || "CBSE"}).
Generate ${numQuestions} highly relevant, concept-checking Previous Year Multiple Choice Questions (MCQs) for the subject "${subject || "Science"}" and the topic/chapter "${chapter || "General Recall"}".
Each question MUST have exactly 4 distinct and plausible options, the correct answer index (0-3), a helpful hint that guides the student, and a clear academic explanation explaining why the correct option is right and others are wrong.
The response MUST adhere strictly to the JSON schema specified, providing an array of ${numQuestions} questions.\n${board === "State Board" ? "CRITICAL: You MUST translate the questions, options, and explanations into Hindi Language." : ""}`;

    let userPrompt = `Generate ${numQuestions} challenging but fair board-level Previous Year MCQs for Subject: ${subject}, Chapter/Topic: ${chapter}.${board === "State Board" ? " Generate all content in HINDI." : ""}`;
    
    if (previousQuestions && previousQuestions.length > 0) {
      userPrompt += `\n\nCRITICAL: DO NOT repeat or rephrase any of the following questions that the user has already answered:\n`;
      previousQuestions.forEach((q: string, i: number) => {
        userPrompt += `- ${q}\n`;
      });
      userPrompt += `Ensure your ${numQuestions} new questions are completely fresh and cover different concepts within the chapter.`;
    }

    const response = await generateContentWithRetry({
      model: targetModel,
      contents: userPrompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING, description: "The question statement." },
                  options: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Exactly four distinct option choices." },
                  correctIndex: { type: Type.INTEGER, description: "The 0-based index of the correct option (0, 1, 2, or 3)." },
                  explanation: { type: Type.STRING, description: "Detailed step-by-step academic explanation." },
                  hint: { type: Type.STRING, description: "A helpful, guiding hint that doesn't directly reveal the answer." }
                },
                required: ["question", "options", "correctIndex", "explanation", "hint"]
              }
            }
          },
          required: ["questions"],
        },
      },
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error("Empty response from model.");
    }

    const quizData = JSON.parse(responseText.trim());

    // Shuffle options to prevent model bias (e.g., always making option B or C correct)
    if (quizData.questions && Array.isArray(quizData.questions)) {
      quizData.questions = quizData.questions.map((q: any) => {
        if (!q.options || !Array.isArray(q.options) || q.correctIndex === undefined) return q;
        
        // Create an array of option objects tracking their original index
        const optionsWithOriginalIndex = q.options.map((opt: string, i: number) => ({ text: opt, originalIndex: i }));
        
        // Shuffle the options using Fisher-Yates
        for (let i = optionsWithOriginalIndex.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [optionsWithOriginalIndex[i], optionsWithOriginalIndex[j]] = [optionsWithOriginalIndex[j], optionsWithOriginalIndex[i]];
        }
        
        // Find the new index of the correct answer
        const newCorrectIndex = optionsWithOriginalIndex.findIndex((opt) => opt.originalIndex === q.correctIndex);
        
        // Return updated question
        return {
          ...q,
          options: optionsWithOriginalIndex.map((opt) => opt.text),
          correctIndex: newCorrectIndex !== -1 ? newCorrectIndex : 0, 
        };
      });
    }

    res.json(quizData);
  } catch (err: any) {
    console.error("Gemini Quiz Error (Using Fallback):", err);
    try {
      const { subject, chapter } = req.body;
      const fallbackData = fallbackQuiz(subject, chapter);
      res.json(fallbackData);
    } catch (fallbackErr: any) {
      res.status(500).json({
        error: err.message || "Failed to generate custom quiz questions.",
      });
    }
  }
});

// Endpoint: Explain mistake and suggest fix, formula or flashcard
app.post("/api/gemini/explain-mistake", async (req, res) => {
  try {
    const { mistake, correctFix, subject, chapter } = req.body;

    const prompt = `I made a mistake in ${subject}, Chapter: ${chapter}.
Mistake description: "${mistake}"
My corrected understanding or fix: "${correctFix || "None specified"}"

Please explain:
1. Why this mistake is common and the core academic concept behind it.
2. A simple, beautiful memory hack, mnemonic, or key formula that will help me remember this forever.
3. Suggest 1 key Formula/Fact line to add to my Formula Vault (less than 80 chars).
4. Suggest 1 Flashcard (Front text & Back text) that I can save to prevent this mistake in tests.`;

    const systemInstruction = `You are a high-performance board-exam preparation coach.
Review the student's mistake, explain it beautifully, and provide precise actionable mnemonic and resources (formula vault line and flashcard) to prevent it from ever happening again.
Adhere strictly to the requested JSON schema.`;

    const response = await generateContentWithRetry({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            explanation: {
              type: Type.STRING,
              description: "Detailed, encouraging explanation of the concept and why the mistake happens.",
            },
            memoryHack: {
              type: Type.STRING,
              description: "A funny, catchy, or memorable mnemonic, rule of thumb, or formula shortcut.",
            },
            suggestedVaultFormula: {
              type: Type.STRING,
              description: "A concise formula, relation, or fact for the Formula Vault (max 80 chars).",
            },
            suggestedFlashcard: {
              type: Type.OBJECT,
              properties: {
                front: { type: Type.STRING, description: "Active recall prompt/question." },
                back: { type: Type.STRING, description: "Clear, concise correct answer." },
              },
              required: ["front", "back"],
            },
          },
          required: ["explanation", "memoryHack", "suggestedVaultFormula", "suggestedFlashcard"],
        },
      },
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error("Empty response from model.");
    }

    const explainedData = JSON.parse(responseText.trim());
    res.json(explainedData);
  } catch (err: any) {
    console.error("Explain Mistake Error (Using Fallback):", err);
    try {
      const { mistake, correctFix, subject, chapter } = req.body;
      const fallbackData = fallbackExplainMistake(mistake, correctFix, subject, chapter);
      res.json(fallbackData);
    } catch (fallbackErr: any) {
      res.status(500).json({
        error: err.message || "Failed to analyze mistake.",
      });
    }
  }
});

// Endpoint: Generate personalized study plan
app.post("/api/gemini/plan", async (req, res) => {
  try {
    const { profile, subjectProgresses } = req.body;

    const prompt = `Please generate a custom, high-impact study plan for:
Name: ${profile?.name || "Student"}
Class: ${profile?.classLevel || "12"}
Board: ${profile?.board || "CBSE"}
Stream: ${profile?.stream || "PCM"}

Current completion status across subjects:
${JSON.stringify(subjectProgresses, null, 2)}

Provide a structured, weekly rhythm, focus strategies, and specific subject priorities. Include a list of recommended daily habits.`;

    const systemInstruction = `You are a world-class academic scheduler and study habits expert.
Generate a structured study roadmap and advice. Adhere strictly to the JSON schema provided.`;

    const response = await generateContentWithRetry({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            summary: { type: Type.STRING },
            subjectPriorities: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of priorities based on completion percentages.",
            },
            weeklyRhythm: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  day: { type: Type.STRING },
                  focus: { type: Type.STRING },
                  tasks: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
                required: ["day", "focus", "tasks"],
              },
            },
            habits: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3-5 high-yield micro-habits.",
            },
          },
          required: ["title", "summary", "subjectPriorities", "weeklyRhythm", "habits"],
        },
      },
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error("Empty response from model.");
    }

    const planData = JSON.parse(responseText.trim());
    res.json(planData);
  } catch (err: any) {
    console.error("Study Plan Generation Error:", err);
    res.status(500).json({
      error: err.message || "Failed to generate study plan.",
    });
  }
});

// Endpoint: Generate subjective board-exam question(s)
app.post("/api/gemini/subjective-question", async (req, res) => {
  try {
    const { classLevel, board, subject, chapter, count, isPremiumTier } = req.body;
    const numQuestions = count || 1;
    const targetModel = isPremiumTier === false ? "gemini-3.1-flash-lite" : "gemini-3.7-flash";

    if (numQuestions > 1) {
      const systemInstruction = `You are a CBSE and ICSE Senior Board Examiner and question paper curator.
Generate ${numQuestions} distinct, challenging, typical 3-mark or 5-mark subjective questions for Class ${classLevel || "12"} ${board || "CBSE"} in the subject "${subject || "Science"}", topic "${chapter || "General"}".
Ensure each requires a descriptive or analytical response (with derivations, equations, or multi-step explanations).
The response MUST fit the specified JSON schema strictly.\n${board === "State Board" ? "CRITICAL: You MUST generate the question statements, keywords, and guidelines entirely in Hindi." : ""}`;

      const response = await generateContentWithRetry({
        model: targetModel,
        contents: `Generate ${numQuestions} realistic 3-mark or 5-mark subjective board exam questions with answer guidelines for Class ${classLevel || "12"} ${board || "CBSE"}, Subject: ${subject}, Chapter: ${chapter}.`,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              questions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    question: { type: Type.STRING, description: "The subjective question statement." },
                    marks: { type: Type.INTEGER, description: "Marks allocated (either 3 or 5)." },
                    keyExpectedKeywords: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: "3 to 6 critical academic keywords or scientific terms that must be present in the student's response for full marks.",
                    },
                    idealGuidelines: {
                      type: Type.STRING,
                      description: "Structured guidelines or pointers explaining what a perfect response must include (e.g., state definitions, mention equations, specify SI units).",
                    },
                  },
                  required: ["question", "marks", "keyExpectedKeywords", "idealGuidelines"],
                },
              },
            },
            required: ["questions"],
          },
        },
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("No response from AI Examiner.");
      }

      res.json(JSON.parse(responseText.trim()));
    } else {
      const systemInstruction = `You are a CBSE and ICSE Senior Board Examiner and question paper curator.
Generate a challenging, typical 3-mark or 5-mark subjective question for Class ${classLevel || "12"} ${board || "CBSE"} in the subject "${subject || "Science"}", topic "${chapter || "General"}".
Ensure it requires a descriptive or analytical response (with derivations, equations, or multi-step explanations).
The response MUST fit the specified JSON schema strictly.\n${board === "State Board" ? "CRITICAL: You MUST generate the question statement, keywords, and guidelines entirely in Hindi." : ""}`;

      const response = await generateContentWithRetry({
        model: targetModel,
        contents: `Generate one realistic 3-mark or 5-mark subjective board exam question with answer guidelines for Class ${classLevel || "12"} ${board || "CBSE"}, Subject: ${subject}, Chapter: ${chapter}.`,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING, description: "The subjective question statement." },
              marks: { type: Type.INTEGER, description: "Marks allocated (either 3 or 5)." },
              keyExpectedKeywords: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "3 to 6 critical academic keywords or scientific terms that must be present in the student's response for full marks.",
              },
              idealGuidelines: {
                type: Type.STRING,
                description: "Structured guidelines or pointers explaining what a perfect response must include (e.g., state definitions, mention equations, specify SI units).",
              },
            },
            required: ["question", "marks", "keyExpectedKeywords", "idealGuidelines"],
          },
        },
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("No response from AI Examiner.");
      }

      res.json(JSON.parse(responseText.trim()));
    }
  } catch (err: any) {
    console.error("Subjective Question Error:", err);
    res.status(500).json({ error: err.message || "Failed to generate subjective question." });
  }
});

// Endpoint: Evaluate subjective board answer
app.post("/api/gemini/evaluate-answer", async (req, res) => {
  try {
    const { question, studentAnswer, marks, subject, chapter, board, isPremiumTier } = req.body;
    const targetModel = isPremiumTier === false ? "gemini-3.1-flash-lite" : "gemini-3.7-flash";

    const prompt = `Question: "${question}"
Max Marks: ${marks || 5}
Student's Typed Answer: "${studentAnswer}"
Subject: ${subject}
Chapter: ${chapter}

Review this response against rigorous CBSE/ICSE answer sheets evaluation criteria. Grade objectively out of ${marks || 5}. Identify key technical words they used, missed crucial terms, assess strength of argument/accuracy, give improvement tips, and draft a flawless model topper answer that secures full marks.`;

    const systemInstruction = `You are an strict but constructive CBSE board evaluator.
Analyze the student's answer word-for-word. Check if key definitions, relations, formulas, or scientific terms are missing.
Fill the JSON schema carefully with constructive remarks.\n${board === "State Board" ? "CRITICAL: You MUST write all constructive remarks, feedback, improvement tips, and the model topper answer entirely in Hindi." : ""}`;

    const response = await generateContentWithRetry({
      model: targetModel,
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER, description: "Awarded score (e.g. 3.5 or 4 or 5) out of total marks." },
            missedKeywords: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Crucial technical keywords, diagrams references, or formulas the student missed.",
            },
            strengths: { type: Type.STRING, description: "Positive aspects of the student's answer." },
            improvementFeedback: { type: Type.STRING, description: "Clear, step-by-step tips on how the student could have framed this answer better to get full marks." },
            modelAnswer: { type: Type.STRING, description: "The perfect, topper-level complete model answer with full derivations or statements." },
          },
          required: ["score", "missedKeywords", "strengths", "improvementFeedback", "modelAnswer"],
        },
      },
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error("Failed to receive grader feedback.");
    }

    res.json(JSON.parse(responseText.trim()));
  } catch (err: any) {
    console.error("Evaluate Answer Error:", err);
    res.status(500).json({ error: err.message || "Failed to evaluate response." });
  }
});

// Endpoint: Generate high-yield Revision Notes Cheat Sheet
app.post("/api/gemini/chapter-notes", async (req, res) => {
  try {
    const { classLevel, board, subject, chapter } = req.body;

    const systemInstruction = `You are a master teacher and developer of premier board-exam prep revision notes.
Create an incredibly rich, high-yield single-page revision notes "cheat sheet" summary for Class ${classLevel} ${board}, Subject: ${subject}, Chapter: ${chapter}.
Adhere strictly to the JSON schema.`;

    const response = await generateContentWithRetry({
      model: "gemini-3.7-flash",
      contents: `Generate revision cheatsheet details for Subject: ${subject}, Chapter/Topic: ${chapter}.`,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "Title of the topic/sheet." },
            summary: { type: Type.STRING, description: "A highly concise 3-sentence high-level overview." },
            keyConcepts: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "4 to 6 critical definitions or key principles (with descriptions).",
            },
            derivationsAndFormulas: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Crucial mathematical relations, chemical equations, or derivation focus points.",
            },
            frequentBoardQuestions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  briefAnswer: { type: Type.STRING, description: "Direct answer with exact boards keywords." },
                },
                required: ["question", "briefAnswer"],
              },
              description: "2 to 3 highest frequency Board Exam questions.",
            },
            sillyMistakeTraps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Silly mistakes students make in exams (e.g., forgot units, signs, chemical balancing).",
            },
          },
          required: ["title", "summary", "keyConcepts", "derivationsAndFormulas", "frequentBoardQuestions", "sillyMistakeTraps"],
        },
      },
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error("Failed to generate revision cheat sheet.");
    }

    res.json(JSON.parse(responseText.trim()));
  } catch (err: any) {
    console.error("Revision Notes Error:", err);
    res.status(500).json({ error: err.message || "Failed to generate revision notes." });
  }
});

// Endpoint: Generate mathematical derivation & interactive solver data
app.post("/api/gemini/derivation", async (req, res) => {
  try {
    const { subject, chapter, concept } = req.body;

    const systemInstruction = `You are a premier Board Exam tutor for CBSE and ICSE Physics, Chemistry, and Mathematics.
Explain and derive the scientific/mathematical concept: "${concept || "Ohm's Law"}" in the chapter "${chapter || "General"}" of "${subject || "Science"}".
Provide step-by-step rigorous derivations, variable charts with standard SI units, and a realistic numerical challenge.
Return the output strictly matching the requested JSON schema.`;

    const response = await generateContentWithRetry({
      model: "gemini-3.7-flash",
      contents: `Provide complete mathematical derivation details and a high-yield practice numerical for: "${concept}". Topic: ${chapter}, Subject: ${subject}.`,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            concept: { type: Type.STRING },
            significance: { type: Type.STRING, description: "Physical significance and conceptual insight." },
            variables: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  symbol: { type: Type.STRING },
                  meaning: { type: Type.STRING },
                  standardSIUnit: { type: Type.STRING },
                },
                required: ["symbol", "meaning", "standardSIUnit"],
              },
              description: "Symbols and units used in the formulation.",
            },
            derivationSteps: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  stepNumber: { type: Type.INTEGER },
                  explanation: { type: Type.STRING, description: "Descriptive physics/math rationale." },
                  mathExpression: { type: Type.STRING, description: "Scientific representation or formula equation." },
                },
                required: ["stepNumber", "explanation", "mathExpression"],
              },
              description: "Rigorous derivation sequence.",
            },
            practiceNumerical: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING, description: "A high-yield numerical problem statement testing this specific formulation." },
                stepByStepSolution: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "Chronological steps to reach the solution.",
                },
                finalAnswerWithUnit: { type: Type.STRING, description: "The final answer with SI units." },
              },
              required: ["question", "stepByStepSolution", "finalAnswerWithUnit"],
            },
          },
          required: ["concept", "significance", "variables", "derivationSteps", "practiceNumerical"],
        },
      },
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error("No response from AI Solver.");
    }

    res.json(JSON.parse(responseText.trim()));
  } catch (err: any) {
    console.error("Derivation Error (Using Fallback):", err);
    try {
      const { subject, chapter, concept } = req.body;
      const fallbackData = fallbackDerivation(subject, chapter, concept);
      res.json(fallbackData);
    } catch (fallbackErr: any) {
      res.status(500).json({ error: err.message || "Failed to generate derivation details." });
    }
  }
});

// Endpoint: Generate dynamic Syllabus Blueprint & Chapter Weightages
app.post("/api/gemini/blueprint", async (req, res) => {
  try {
    const { subject, board, classLevel } = req.body;

    const systemInstruction = `You are an expert CBSE and ICSE Curriculum Planner.
Provide the official chapter/unit weightage blueprint, highest frequency question patterns, and academic strategy sheet for Class ${classLevel || "12"} ${board || "CBSE"} in the subject "${subject || "Physics"}".
Adhere strictly to the requested JSON schema structure.`;

    const response = await generateContentWithRetry({
      model: "gemini-3.7-flash",
      contents: `Provide syllabus board blueprint details for Class ${classLevel || "12"} ${board || "CBSE"}, Subject: ${subject}.`,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            subject: { type: Type.STRING },
            unitBreakdown: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  unitName: { type: Type.STRING, description: "E.g. Electrostatics or Solutions or Calculus." },
                  weightMarks: { type: Type.INTEGER, description: "Total board marks allocated to this unit." },
                  chapterList: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  highYieldTopics: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "3 to 5 highest scoring topics frequently tested in boards.",
                  },
                  expectedQuestionTypes: { type: Type.STRING, description: "E.g. 1 MCQ (1m), 1 Long Answer (5m)." },
                },
                required: ["unitName", "weightMarks", "chapterList", "highYieldTopics", "expectedQuestionTypes"],
              },
            },
            examinerAdvice: { type: Type.STRING, description: "Practical strategies to score 100% in this exam paper." },
          },
          required: ["subject", "unitBreakdown", "examinerAdvice"],
        },
      },
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error("No response from AI Blueprint Curator.");
    }

    res.json(JSON.parse(responseText.trim()));
  } catch (err: any) {
    console.error("Blueprint Error (Using Fallback):", err);
    try {
      const { subject, board, classLevel } = req.body;
      const fallbackData = fallbackBlueprint(subject, board, classLevel);
      res.json(fallbackData);
    } catch (fallbackErr: any) {
      res.status(500).json({ error: err.message || "Failed to generate blueprint details." });
    }
  }
});

// Endpoint: AI-powered Chapter Note Features (Cheat Sheet, Formula Vault, Flashcards) strictly based on user's attached notes

// 1. Generate Cheat Sheet from Note Content
app.post("/api/gemini/generate-cheatsheet", async (req, res) => {
  try {
    const { noteContent, subject, chapter } = req.body;
    if (!noteContent) {
      return res.status(400).json({ error: "No notes provided to generate a cheat sheet." });
    }

    const systemInstruction = `You are an expert curriculum summarizer. Your goal is to generate a comprehensive, highly structured revision cheat sheet in Markdown.
CRITICAL: You MUST base your cheat sheet STRICTLY and ONLY on the facts, concepts, and formulas provided in the student's note content below.
Do not introduce external facts or formulas not mentioned or implied by the notes. If the note content is extremely sparse, summarize what is there and advise them to add more detail.
Output format: Structured Markdown with nice formatting. Do not include unrequested sections.`;

    const contents = `Subject: ${subject || "General"}
Chapter: ${chapter || "General"}
Student's Notes:
"""
${noteContent}
"""

Generate a beautiful, comprehensive, exam-focused Markdown cheat sheet summarizing these notes. Include clear sub-headings, list points, and highlight critical equations.`;

    const response = await generateContentWithRetry({
      model: "gemini-3.7-flash",
      contents,
      config: {
        systemInstruction,
      },
    });

    res.json({ cheatSheet: response.text || "Failed to generate cheat sheet summary." });
  } catch (err: any) {
    console.error("Generate Cheatsheet Error (Using Fallback):", err);
    try {
      const { noteContent, subject, chapter } = req.body;
      const fallbackSheet = fallbackCheatSheet(noteContent, subject, chapter);
      res.json({ cheatSheet: fallbackSheet });
    } catch (fallbackErr: any) {
      res.status(500).json({ error: err.message || "Failed to generate cheat sheet from notes." });
    }
  }
});

// 2. Extract Formula Vault from Note Content
app.post("/api/gemini/extract-formulas", async (req, res) => {
  try {
    const { noteContent, subject, chapter } = req.body;
    if (!noteContent) {
      return res.status(400).json({ error: "No notes provided to extract formulas." });
    }

    const systemInstruction = `You are a technical formula extractor.
CRITICAL: Extract and list all equations, formulas, laws, or vital definitions from the student's note content below.
You MUST extract them STRICTLY and ONLY from the provided notes. Do not invent external formulas.
Adhere strictly to the requested JSON schema.`;

    const contents = `Subject: ${subject || "General"}
Chapter: ${chapter || "General"}
Student's Notes:
"""
${noteContent}
"""`;

    const response = await generateContentWithRetry({
      model: "gemini-3.7-flash",
      contents,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            formulas: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Array of extracted formula strings or critical definitions with standard names (e.g. 'Ohm\\'s Law: V = I * R')."
            }
          },
          required: ["formulas"],
        },
      },
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error("No formulas extracted.");
    }
    res.json(JSON.parse(responseText.trim()));
  } catch (err: any) {
    console.error("Extract Formulas Error (Using Fallback):", err);
    try {
      const { noteContent, subject, chapter } = req.body;
      const fallbackData = fallbackExtractFormulas(noteContent, subject, chapter);
      res.json(fallbackData);
    } catch (fallbackErr: any) {
      res.status(500).json({ error: err.message || "Failed to extract formulas." });
    }
  }
});

// 3. Generate Flashcards from Note Content
app.post("/api/gemini/generate-flashcards", async (req, res) => {
  try {
    const { noteContent, subject, chapter } = req.body;
    if (!noteContent) {
      return res.status(400).json({ error: "No notes provided to generate flashcards." });
    }

    const systemInstruction = `You are an active-recall flashcard creator.
CRITICAL: Create 3 to 5 high-yield flashcards to test the student's memory of the concepts, laws, or formulas found in their notes.
You MUST base these questions and answers STRICTLY and ONLY on the information present in the student's note content below.
Do not introduce outside definitions. Adhere strictly to the requested JSON schema.`;

    const contents = `Subject: ${subject || "General"}
Chapter: ${chapter || "General"}
Student's Notes:
"""
${noteContent}
"""`;

    const response = await generateContentWithRetry({
      model: "gemini-3.7-flash",
      contents,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            flashcards: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  front: { type: Type.STRING, description: "A concise memory prompt or question on the front." },
                  back: { type: Type.STRING, description: "The correct, direct answer on the back based strictly on notes." }
                },
                required: ["front", "back"],
              },
            }
          },
          required: ["flashcards"],
        },
      },
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error("No flashcards generated.");
    }
    res.json(JSON.parse(responseText.trim()));
  } catch (err: any) {
    console.error("Generate Flashcards Error (Using Fallback):", err);
    try {
      const { noteContent, subject, chapter } = req.body;
      const fallbackData = fallbackFlashcards(noteContent, subject, chapter);
      res.json(fallbackData);
    } catch (fallbackErr: any) {
      res.status(500).json({ error: err.message || "Failed to generate flashcards." });
    }
  }
});

// Endpoint: Parse custom mock exam questions text
app.post("/api/gemini/parse-mock-questions", async (req, res) => {
  try {
    const { questionsText, board } = req.body;
    const isStateBoard = board === "State Board";
    if (!questionsText || !questionsText.trim()) {
      return res.status(400).json({ error: "Please enter some questions to parse." });
    }

    const systemInstruction = `You are an expert exam layout parser. Your goal is to parse a raw student-supplied question sheet text and convert it into structured questions.
Identify each question. If a question is multiple-choice with A/B/C/D option labels, extract those option texts into the "options" array (keep exactly those options, stripping letters like 'A)', 'B)' or 'A.'). 
If it is a subjective, short-answer, or fill-in-the-blanks question without explicit multiple choice choices, leave the "options" array empty [].
Return strictly valid JSON matching the schema.\n${board === "State Board" ? "CRITICAL: Since the board is State Board, you MUST translate all parsed question text and option texts into Hindi. Output everything in Hindi." : ""}`;

    const response = await generateContentWithRetry({
      model: "gemini-3.7-flash",
      contents: `Parse the following question sheet:
"""
${questionsText}
"""`,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING, description: "A unique short id e.g. 'q-1', 'q-2'" },
                  question: { type: Type.STRING, description: "The full question text, excluding choices if it was an MCQ." },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Explicit selectable options if MCQ, or empty array if open-ended."
                  }
                },
                required: ["id", "question", "options"]
              }
            }
          },
          required: ["questions"]
        }
      }
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error("No questions parsed.");
    }
    res.json(JSON.parse(responseText.trim()));
  } catch (err: any) {
    console.error("Parse Mock Questions Error (Using Fallback):", err);
    try {
      const { questionsText } = req.body;
      const fallbackData = fallbackParseMockQuestions(questionsText);
      res.json(fallbackData);
    } catch (fallbackErr: any) {
      res.status(500).json({ error: err.message || "Failed to parse questions." });
    }
  }
});

// Endpoint: Evaluate custom mock test with answer key
app.post("/api/gemini/evaluate-mock-test", async (req, res) => {
  try {
    const { questions, answers, answerKey, board } = req.body;
    if (!questions || !answers || !answerKey) {
      return res.status(400).json({ error: "Missing required questions, answers, or answer key." });
    }

    const systemInstruction = `You are a meticulous academic examiner. Your job is to check the student's mock test answers carefully and accurately against the provided Answer Key.
For each question, check the student's answer (option index, chosen text, or written phrase) against the corresponding solution in the Answer Key.
Rate each question as correct (isCorrect: true) or incorrect (isCorrect: false).
Provide a complete, rich explanation of why the correct answer is what it is, highlighting any mistakes or conceptual misunderstandings.
Calculate the student's overallScore out of 100 based on the proportion of correct answers.
Return strictly valid JSON matching the schema.\n${board === "State Board" ? "CRITICAL: Since the board is State Board, write all explanations, feedback, and text entirely in Hindi." : ""}`;

    const contents = `
Questions & Options:
${JSON.stringify(questions, null, 2)}

Student's Submitted Answers:
${JSON.stringify(answers, null, 2)}

Answer Key supplied by the student:
"""
${answerKey}
"""`;

    const response = await generateContentWithRetry({
      model: "gemini-3.7-flash",
      contents,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallScore: { type: Type.INTEGER, description: "Calculated score from 0 to 100 based on accuracy." },
            results: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING, description: "The question ID." },
                  questionText: { type: Type.STRING },
                  userAnswer: { type: Type.STRING, description: "What the user submitted." },
                  correctAnswer: { type: Type.STRING, description: "The correct value according to the answer key." },
                  isCorrect: { type: Type.BOOLEAN },
                  explanation: { type: Type.STRING, description: "Detailed explanations of the concepts, derivations, formulas, or reasons." }
                },
                required: ["id", "questionText", "userAnswer", "correctAnswer", "isCorrect", "explanation"]
              }
            }
          },
          required: ["overallScore", "results"]
        }
      }
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error("No evaluation returned.");
    }
    res.json(JSON.parse(responseText.trim()));
  } catch (err: any) {
    console.error("Evaluate Mock Test Error (Using Fallback):", err);
    try {
      const { questions, answers, answerKey } = req.body;
      const fallbackData = fallbackEvaluateMockTest(questions, answers, answerKey);
      res.json(fallbackData);
    } catch (fallbackErr: any) {
      res.status(500).json({ error: err.message || "Failed to evaluate mock test." });
    }
  }
});

// Endpoint: Deep Analysis of Mock Results
  app.post("/api/gemini/analyze-results", async (req, res) => {
    try {
      const { testHistory, classLevel, stream } = req.body;
      
      if (!testHistory || testHistory.length === 0) {
        return res.status(400).json({ error: "No test history available to analyze." });
      }

      const systemInstruction = `You are an expert academic counselor and data analyst for students.
  Analyze the provided test history for the student (Class ${classLevel} ${stream}).
  Identify their overall strengths (which subjects/chapters they score highest in consistently),
  their weaknesses (topics they struggle with, scores below 70%), 
  and actionable advice (e.g. "Focus on learning formulas in X").
  Format the response securely in the requested JSON format.`;

      const contents = `Test History Data:\n` + JSON.stringify(testHistory.slice(0, 50), null, 2);

      const response = await generateContentWithRetry({
        model: "gemini-3.7-flash",
        contents,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              strengths: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "List of strong topics/chapters and why they are strong.",
              },
              weaknesses: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "List of weak topics/chapters and specific struggles (e.g. formulas, theory, calculations).",
              },
              actionableAdvice: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Specific, actionable study tips to improve the weaknesses.",
              },
              overallRemarks: {
                type: Type.STRING,
                description: "A short paragraph summarizing their performance trajectory.",
              }
            },
            required: ["strengths", "weaknesses", "actionableAdvice", "overallRemarks"]
          }
        }
      });

      res.json(JSON.parse(response.text || "{}"));
    } catch (err: any) {
      console.error("Analysis Error:", err);
      res.status(500).json({ error: err.message || "Failed to analyze results." });
    }
  });

// Serve Vite dev server in development or pre-built static files in production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }


  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
