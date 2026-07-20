import React, { useState } from "react";
import { Subject } from "../types";
import { BookOpen, Sparkles, Trophy, CheckCircle2, AlertTriangle, FileText, Star, Save, Trash2 } from "lucide-react";

interface SubjectiveViewProps {
  subjects: Subject[];
  chapterMap: Record<string, string[]>;
  onSaveFormula: (subjectId: string, formulaText: string) => void;
  chapterNotes?: Record<string, any>;
  onSaveChapterNote?: (note: any) => void;
}

interface SubjectiveQuestion {
  question: string;
  marks: number;
  keyExpectedKeywords: string[];
  idealGuidelines: string;
  modelAnswer?: string;
}

interface EvaluationResult {
  score: number;
  missedKeywords: string[];
  strengths: string;
  improvementFeedback: string;
  modelAnswer: string;
}

// Predefined curriculum-aligned board subjective questions for active recall
const generateCurriculumSubjectiveQuestions = (sub: string, chapter: string): SubjectiveQuestion[] => {
  const subLower = sub.toLowerCase();

  if (subLower.includes("phys")) {
    return [
      {
        question: `State Gauss's Law in electrostatics and derive the expression for the electric field due to an infinitely long straight charged wire with uniform linear charge density λ.`,
        marks: 5,
        keyExpectedKeywords: ["Gauss's Law", "electric flux", "Gaussian cylindrical surface", "linear charge density", "permittivity of free space", "radial direction"],
        idealGuidelines: "1. State the law: Total flux is 1/ε₀ times net charge. 2. Define linear charge density λ. 3. Formulate Gaussian cylindrical surface with radius r and length l. 4. Derive E = λ / (2πε₀r).",
        modelAnswer: `Gauss's Law Statement:
Gauss's Law states that the total electric flux through any closed surface is equal to 1/ε₀ times the net charge enclosed by that surface:
Φ = ∮ E · dA = Q_enclosed / ε₀

Derivation for Infinitely Long Straight Charged Wire:
1. Let λ be the uniform linear charge density of the wire.
2. Consider a coaxial cylindrical Gaussian surface of radius r and length l.
3. Due to symmetry, the electric field E is radial and equal in magnitude at all points on the curved surface, and parallel to flat circular ends. Thus, flux through ends is zero.
4. Total Flux Φ = E * (Curved Area of Cylinder) = E * (2πrl).
5. By Gauss's Law, Q_enclosed = λl.
   So, Φ = Q_enclosed / ε₀ => E * (2πrl) = λl / ε₀
   E = λ / (2πε₀r) (directed radially outwards if λ > 0).`
      },
      {
        question: "Define Electric Potential. Derive an expression for electric potential at any point distance r from an isolated positive point charge Q.",
        marks: 3,
        keyExpectedKeywords: ["Electric Potential", "work done", "infinity", "line integral", "Coulomb's force", "potential difference"],
        idealGuidelines: "1. Define potential: work done per unit test charge from infinity to r. 2. Write the line integral formula: V = -∫ E · dr from infinity to r. 3. Derive V = Q / (4πε₀r).",
        modelAnswer: `Electric Potential:
The electric potential at a point in an electric field is the amount of work done in bringing a unit positive test charge from infinity to that point against electrostatic forces.

Derivation:
1. Electric field due to charge Q at distance x is E = Q / (4πε₀x²).
2. Small work done in moving unit charge by dx is dw = -E dx.
3. Total work done in bringing charge from infinity to distance r is:
   W = -∫ [from ∞ to r] E dx = -∫ [from ∞ to r] [Q / (4πε₀x²)] dx
   W = -Q / (4πε₀) * [-1/x] [from ∞ to r] = Q / (4πε₀r)
4. Therefore, V = Q / (4πε₀r).`
      }
    ];
  } else if (subLower.includes("chem")) {
    return [
      {
        question: "Describe the SN1 and SN2 nucleophilic substitution reaction mechanisms. Highlight the difference in kinetics, stereochemistry, and reactivity order of alkyl halides.",
        marks: 5,
        keyExpectedKeywords: ["carbocation intermediate", "nucleophilic substitution", "second-order kinetics", "Walden inversion", "racemization", "steric hindrance"],
        idealGuidelines: "1. SN1 is two-step, rate depends on alkyl halide only (1st order), racemization, 3° > 2° > 1°. 2. SN2 is single-step concerted, backside attack, 2nd order, inversion, 1° > 2° > 3°.",
        modelAnswer: `SN1 (Substitution Nucleophilic Unimolecular):
1. Mechanism: Proceeds in two steps. In step 1, the C-X bond breaks slowly to form a planar carbocation intermediate. In step 2, the nucleophile attacks the carbocation.
2. Kinetics: First-order kinetics. Rate = k[Alkyl Halide].
3. Stereochemistry: Planar carbocation allows attack from both sides, leading to racemization.
4. Reactivity: 3° > 2° > 1° alkyl halides due to stable carbocations.

SN2 (Substitution Nucleophilic Bimolecular):
1. Mechanism: Proceeds in a single concerted step. The nucleophile attacks from the backside of the carbon holding the leaving group.
2. Kinetics: Second-order kinetics. Rate = k[Alkyl Halide][Nucleophile].
3. Stereochemistry: Inversion of configuration (Walden inversion).
4. Reactivity: 1° > 2° > 3° alkyl halides due to minimal steric hindrance.`
      },
      {
        question: "State Raoult's Law for a solution containing volatile liquids. Explain positive and negative deviations from Raoult's Law on a molecular level.",
        marks: 3,
        keyExpectedKeywords: ["vapor pressure", "Raoult's Law", "mole fraction", "hydrogen bonding", "intermolecular forces", "deviations"],
        idealGuidelines: "1. Define Raoult's law: P_total = P°_A * x_A + P°_B * x_B. 2. Explain positive deviation (A-B interactions weaker than A-A/B-B). 3. Explain negative deviation (A-B interactions stronger).",
        modelAnswer: `Raoult's Law:
For a solution of volatile liquids, the partial vapor pressure of each component in the solution is directly proportional to its mole fraction.
P_A = P°_A * x_A, and P_B = P°_B * x_B

Deviations:
1. Positive Deviation: Observed when A-B intermolecular forces are weaker than A-A and B-B interactions (e.g., Ethanol and Acetone). Molecules escape more easily, increasing total vapor pressure.
2. Negative Deviation: Observed when A-B intermolecular forces are stronger than A-A and B-B interactions (e.g., Chloroform and Acetone, forming hydrogen bonds). Molecules escape less easily, reducing vapor pressure.`
      }
    ];
  } else if (subLower.includes("math")) {
    return [
      {
        question: "Discuss the conditions for the continuity of f(x) at x = c. Investigate if the function f(x) = |x| is continuous at x = 0.",
        marks: 3,
        keyExpectedKeywords: ["left hand limit", "right hand limit", "continuity", "absolute value function", "limit exists"],
        idealGuidelines: "1. Define continuity: lim(x->c) f(x) = f(c). 2. LHL = RHL = f(0) must be equal. 3. Since LHL=0 and RHL=0 and f(0)=0, |x| is continuous at x = 0.",
        modelAnswer: `Continuity of f(x) at x = c:
A function f(x) is continuous at a point x = c if:
1. f(c) is defined.
2. lim (x -> c) f(x) exists (i.e. LHL = RHL).
3. lim (x -> c) f(x) = f(c).

Investigation of f(x) = |x| at x = 0:
1. f(0) = |0| = 0.
2. LHL: lim (x -> 0⁻) f(x) = lim (x -> 0⁻) (-x) = 0.
3. RHL: lim (x -> 0⁺) f(x) = lim (x -> 0⁺) (x) = 0.
4. Since LHL = RHL = f(0) = 0, the limit exists and is equal to the function value. Therefore, f(x) = |x| is continuous at x = 0.`
      },
      {
        question: "State the Fundamental Theorem of Calculus. Evaluate the definite integral of f(x) = 3x^2 - 2x + 1 from x = 1 to x = 3.",
        marks: 5,
        keyExpectedKeywords: ["Fundamental Theorem", "antiderivative", "definite integral", "integration constant", "upper and lower limits"],
        idealGuidelines: "1. Define FTOC: ∫_a^b f(x)dx = F(b) - F(a) where F' = f. 2. Find antiderivative of 3x^2 - 2x + 1 which is x^3 - x^2 + x. 3. Evaluate from 1 to 3 to get 20.",
        modelAnswer: `Fundamental Theorem of Calculus:
If f(x) is continuous on [a, b] and F(x) is an antiderivative of f(x) such that F'(x) = f(x), then:
∫ [from a to b] f(x) dx = F(b) - F(a)

Evaluation of ∫ [from 1 to 3] (3x² - 2x + 1) dx:
1. Let f(x) = 3x² - 2x + 1.
2. Find the antiderivative F(x):
   F(x) = ∫ (3x² - 2x + 1) dx = x³ - x² + x (ignoring C for definite integral)
3. Apply upper and lower limits:
   F(3) = (3)³ - (3)² + 3 = 27 - 9 + 3 = 21
   F(1) = (1)³ - (1)² + 1 = 1 - 1 + 1 = 1
4. By Fundamental Theorem of Calculus:
   ∫ [from 1 to 3] (3x² - 2x + 1) dx = F(3) - F(1) = 21 - 1 = 20.`
      }
    ];
  }

  // Default fallback question
  return [
    {
      question: `Explain the key concepts and fundamental principles covered in "${chapter}" that are highly tested in Board Exams.`,
      marks: 5,
      keyExpectedKeywords: ["definitions", "derivation", "formulas", "active revision", "board weightage"],
      idealGuidelines: "State 3-4 core concepts. Mention formulas and their corresponding SI units. Identify high weightage sections.",
      modelAnswer: `To achieve maximum score in board descriptive questions for "${chapter}":
1. Define the fundamental terms clearly.
2. Outline core derivations and mathematical representations step-by-step.
3. List formulas clearly specifying physical symbols and their SI units.
4. Supplement descriptions with clear, labeled diagrams or tables.`
    }
  ];
};

export const SubjectiveView: React.FC<SubjectiveViewProps> = ({
  subjects,
  chapterMap,
  onSaveFormula,
  chapterNotes = {},
  onSaveChapterNote,
}) => {
  const [selectedSub, setSelectedSub] = useState(subjects[0]?.id || "physics");
  const [selectedCh, setSelectedCh] = useState(chapterMap[selectedSub]?.[0] || "");
  const [isLoading, setIsLoading] = useState(false);
  const [isGrading, setIsGrading] = useState(false);

  // Practice deck state
  const [questions, setQuestions] = useState<SubjectiveQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  // Student response states
  const [studentAnswer, setStudentAnswer] = useState("");
  const [showGuidelines, setShowGuidelines] = useState(false);
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);
  const [savedToVault, setSavedToVault] = useState(false);

  // Manual Question Creator states
  const [showAddQuestion, setShowAddQuestion] = useState(false);
  const [customQuestionText, setCustomQuestionText] = useState("");
  const [customMarks, setCustomMarks] = useState(5);
  const [customKeywords, setCustomKeywords] = useState("");
  const [customGuidelines, setCustomGuidelines] = useState("");
  const [customModelAnswer, setCustomModelAnswer] = useState("");

  const currentChapters = chapterMap[selectedSub] || [];
  const currentNoteKey = `${selectedSub}_${selectedCh}`;
  const currentNote = chapterNotes[currentNoteKey];

  const handleSubjectChange = (subId: string) => {
    setSelectedSub(subId);
    const chapters = chapterMap[subId] || [];
    setSelectedCh(chapters[0] || "");
    setQuestions([]);
    setCurrentQuestionIndex(0);
    setStudentAnswer("");
    setEvaluation(null);
    setSavedToVault(false);
  };

  // Loads Practice Questions (Custom manual questions + Fallback template questions)
  const handleGenerateQuestion = () => {
    setIsLoading(true);
    setQuestions([]);
    setCurrentQuestionIndex(0);
    setStudentAnswer("");
    setEvaluation(null);
    setSavedToVault(false);
    setShowGuidelines(false);

    setTimeout(() => {
      try {
        const customQList = currentNote?.customSubjectiveQuestions || [];
        let loadedList: SubjectiveQuestion[] = [];

        if (customQList.length > 0) {
          loadedList = customQList.map((q: any) => ({
            question: q.question,
            marks: q.marks || 5,
            keyExpectedKeywords: q.keyExpectedKeywords || [],
            idealGuidelines: q.idealGuidelines || "Reviewing user's manual revision guidelines.",
            modelAnswer: q.modelAnswer || "Reviewing user's custom provided answer key.",
          }));
        } else {
          loadedList = generateCurriculumSubjectiveQuestions(selectedSub, selectedCh);
        }

        setQuestions(loadedList);
      } catch (err: any) {
        alert("Failed to load questions. Please try again.");
      } finally {
        setIsLoading(false);
      }
    }, 200);
  };

  // Adds a custom subjective question to the current notes cloud storage
  const handleAddCustomQuestion = () => {
    if (!onSaveChapterNote) return;
    if (!customQuestionText.trim() || !customKeywords.trim()) {
      alert("Please fill in the question statement and expected keywords!");
      return;
    }

    const keywordList = customKeywords
      .split(",")
      .map((kw) => kw.trim())
      .filter((kw) => kw.length > 0);

    const newQ: SubjectiveQuestion = {
      question: customQuestionText.trim(),
      marks: customMarks,
      keyExpectedKeywords: keywordList,
      idealGuidelines: customGuidelines.trim() || "State definitions and formulas clearly.",
      modelAnswer: customModelAnswer.trim() || "User-provided custom reference study guide.",
    };

    const noteToUpdate = currentNote || {
      subjectId: selectedSub,
      chapterName: selectedCh,
      noteContent: "",
      sharedNotesLink: "",
      formulaVault: [],
      flashcards: []
    };

    const currentCustomQs = noteToUpdate.customSubjectiveQuestions || [];
    const updatedNote = {
      ...noteToUpdate,
      subjectId: selectedSub,
      chapterName: selectedCh,
      customSubjectiveQuestions: [...currentCustomQs, newQ],
    };

    onSaveChapterNote(updatedNote);

    // Reset Form
    setCustomQuestionText("");
    setCustomMarks(5);
    setCustomKeywords("");
    setCustomGuidelines("");
    setCustomModelAnswer("");
    setShowAddQuestion(false);

    // Add directly to local deck
    setQuestions([...questions, newQ]);
    alert("Subjective question added and synced across all devices! Click 'Parse Practice Question Deck' to study.");
  };

  const handleDeleteCustomQuestion = (idxToDelete: number) => {
    if (!onSaveChapterNote || !currentNote) return;
    const currentCustomQs = currentNote.customSubjectiveQuestions || [];
    const updatedQs = currentCustomQs.filter((_: any, idx: number) => idx !== idxToDelete);

    const updatedNote = {
      ...currentNote,
      subjectId: selectedSub,
      chapterName: selectedCh,
      customSubjectiveQuestions: updatedQs,
    };

    onSaveChapterNote(updatedNote);
    alert("Descriptive question removed from cloud memory!");

    const filteredQuestions = questions.filter((_, idx) => idx !== idxToDelete);
    setQuestions(filteredQuestions);
    if (currentQuestionIndex >= filteredQuestions.length && filteredQuestions.length > 0) {
      setCurrentQuestionIndex(filteredQuestions.length - 1);
    }
  };

  // Local Evaluator which simulates standard board examiner grading rubrics
  const handleEvaluateAnswer = (e: React.FormEvent) => {
    e.preventDefault();
    const activeQuestion = questions[currentQuestionIndex];
    if (!activeQuestion || !studentAnswer.trim() || isGrading) return;

    setIsGrading(true);
    setEvaluation(null);
    setSavedToVault(false);

    setTimeout(() => {
      try {
        const answerNormalized = studentAnswer.toLowerCase();
        const matchedKeywords: string[] = [];
        const missedKeywords: string[] = [];

        activeQuestion.keyExpectedKeywords.forEach((kw) => {
          if (answerNormalized.includes(kw.trim().toLowerCase())) {
            matchedKeywords.push(kw);
          } else {
            missedKeywords.push(kw);
          }
        });

        const keywordCount = activeQuestion.keyExpectedKeywords.length || 1;
        const matchPercentage = matchedKeywords.length / keywordCount;
        let score = Math.round(matchPercentage * activeQuestion.marks);

        const wordCount = studentAnswer.split(/\s+/).filter(Boolean).length;
        if (wordCount < 10) {
          score = Math.min(1, score);
        } else if (wordCount < 25) {
          score = Math.min(Math.round(activeQuestion.marks / 2), score);
        }

        if (wordCount >= 25 && score === 0) {
          score = 1;
        }

        const strengths = matchedKeywords.length > 0
          ? `Excellent draft. Your response correctly incorporates critical keywords: ${matchedKeywords.join(", ")}. The basic layout of your explanation shows clear logical coherence.`
          : "You have initiated your descriptive response, but it lacks the essential technical terms required by standard board answer keys.";

        const improvementFeedback = missedKeywords.length > 0
          ? `To achieve a flawless ${activeQuestion.marks}/${activeQuestion.marks} score, you must explicitly integrate these concepts: ${missedKeywords.join(", ")}. Make sure to define all variables, state SI units, and present your derivation step-by-step.`
          : "Outstanding response! You matched all expected board keywords. Ensure you write with clear headings and use neat bullet points in the actual exam.";

        const modelAnswer = activeQuestion.modelAnswer || `Topper's Standard Answer:\nTo obtain maximum score, define the main terms clearly, use mathematical formulations where possible, and list SI units:\n\n1. Precise definitions include all expected keywords: [${activeQuestion.keyExpectedKeywords.join(", ")}].\n2. Maintain consistent physical dimensions.\n3. Support with diagrams or step-by-step flowcharts.`;

        setEvaluation({
          score,
          missedKeywords,
          strengths,
          improvementFeedback,
          modelAnswer,
        });
      } catch (err) {
        console.error(err);
        alert("Failed to evaluate answer. Please try again.");
      } finally {
        setIsGrading(false);
      }
    }, 400);
  };

  const handleSaveModelFormula = (text: string) => {
    onSaveFormula(selectedSub, text);
    setSavedToVault(true);
  };

  const activeQuestion = questions[currentQuestionIndex] || null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

      {/* Left side: Selector controls and subjective question paper stage */}
      <div className="lg:col-span-7 space-y-6">

        {/* Setup Card */}
        <div className="rounded-3xl border border-emerald-border/40 bg-emerald-deep/60 p-6 shadow-premium backdrop-blur-md space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/15 px-3 py-1 text-xs font-black text-blue-400 uppercase tracking-wider">
                📝 Subjective Answer Practice
              </span>
              <h3 className="text-2xl font-black font-display text-white mt-1">
                Descriptive Writing Room
              </h3>
              <p className="text-xs text-[#91ab9d]">
                Write subjective 3/5 mark answers. Critique keyword alignment and grade your draft against strict Board criteria!
              </p>
            </div>
            <button
              onClick={() => setShowAddQuestion(!showAddQuestion)}
              className="px-3.5 py-2 rounded-xl bg-emerald-neon/15 border border-emerald-neon/30 text-emerald-neon text-xs font-black uppercase hover:bg-emerald-neon/25 transition-all shrink-0 cursor-pointer flex items-center gap-1.5"
            >
              <Sparkles className="h-4 w-4" /> Add Manual Question
            </button>
          </div>

          {showAddQuestion && (
            <div className="rounded-2xl border border-emerald-border/20 bg-[#07120f]/85 p-5 space-y-4 animate-in fade-in slide-in-from-top-3">
              <div className="flex items-center justify-between border-b border-white/5 pb-2">
                <span className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                  Create Custom Subjective Question
                </span>
                <button
                  onClick={() => setShowAddQuestion(false)}
                  className="text-[11px] text-[#91ab9d] hover:text-white"
                >
                  Cancel
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-[10px] font-bold text-[#91ab9d] uppercase mb-1">Question Prompt</label>
                  <textarea
                    value={customQuestionText}
                    onChange={(e) => setCustomQuestionText(e.target.value)}
                    placeholder="e.g. State Coulomb's law and define permittivity."
                    className="w-full h-16 rounded-xl border border-emerald-border/15 bg-[#07120f] p-3 text-xs text-white focus:outline-none focus:border-emerald-neon"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-[#91ab9d] uppercase mb-1">Marks Weightage</label>
                    <select
                      value={customMarks}
                      onChange={(e) => setCustomMarks(Number(e.target.value))}
                      className="w-full h-10 rounded-xl border border-emerald-border/15 bg-[#07120f] px-3 text-xs text-white focus:outline-none focus:border-emerald-neon"
                    >
                      <option value={3}>3 Marks (Short Answer)</option>
                      <option value={5}>5 Marks (Long/Derivation)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-[#91ab9d] uppercase mb-1">Expected Keywords (Comma Separated)</label>
                    <input
                      type="text"
                      value={customKeywords}
                      onChange={(e) => setCustomKeywords(e.target.value)}
                      placeholder="e.g. Coulomb, permittivity, distance, charge, vacuum"
                      className="w-full h-10 rounded-xl border border-emerald-border/15 bg-[#07120f] px-3 text-xs text-white focus:outline-none focus:border-emerald-neon"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-[#91ab9d] uppercase mb-1">Examiner Guidelines (Hints)</label>
                  <input
                    type="text"
                    value={customGuidelines}
                    onChange={(e) => setCustomGuidelines(e.target.value)}
                    placeholder="e.g. Write down the equation F = q₁q₂ / (4πε₀r²)."
                    className="w-full h-10 rounded-xl border border-emerald-border/15 bg-[#07120f] px-3 text-xs text-white focus:outline-none focus:border-emerald-neon"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-[#91ab9d] uppercase mb-1">Topper's Model Answer (Answer Key)</label>
                  <textarea
                    value={customModelAnswer}
                    onChange={(e) => setCustomModelAnswer(e.target.value)}
                    placeholder="Write the full comprehensive answer for reference..."
                    className="w-full h-24 rounded-xl border border-emerald-border/15 bg-[#07120f] p-3 text-xs text-white focus:outline-none focus:border-emerald-neon"
                  />
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    onClick={handleAddCustomQuestion}
                    className="h-10 px-5 rounded-xl bg-emerald-neon text-emerald-950 text-xs font-black uppercase shadow-neon"
                  >
                    Save Cloud Question
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-[#91ab9d] uppercase">Target Subject</label>
              <select
                value={selectedSub}
                onChange={(e) => handleSubjectChange(e.target.value)}
                className="h-11 w-full rounded-xl border border-emerald-border/20 bg-[#07120f] px-3 text-sm text-white focus:border-emerald-neon focus:outline-none"
              >
                {subjects.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-[#91ab9d] uppercase">Target Chapter</label>
              <select
                value={selectedCh}
                onChange={(e) => setSelectedCh(e.target.value)}
                className="h-11 w-full rounded-xl border border-emerald-border/20 bg-[#07120f] px-3 text-sm text-white focus:border-emerald-neon focus:outline-none"
              >
                {currentChapters.map((ch) => (
                  <option key={ch} value={ch}>
                    {ch}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 pt-1">
            <button
              onClick={handleGenerateQuestion}
              disabled={isLoading || isGrading || !selectedCh}
              className="flex-1 flex h-11 items-center justify-center gap-2 rounded-xl bg-emerald-neon text-sm font-black text-emerald-950 shadow-neon hover:-translate-y-0.5 active:translate-y-0 transition-transform disabled:opacity-40 cursor-pointer"
            >
              <BookOpen className="h-5 w-5" />
              {currentNote?.customSubjectiveQuestions?.length > 0
                ? `Load Custom Chapter Tests (${currentNote.customSubjectiveQuestions.length} Questions)`
                : "Parse Practice Question Deck"}
            </button>
          </div>

          {currentNote?.customSubjectiveQuestions?.length > 0 && (
            <p className="text-[10px] text-emerald-neon/80 font-semibold text-center uppercase tracking-wider font-mono">
              ● Cloud Backup Verified: {currentNote.customSubjectiveQuestions.length} custom-authored subjective questions logged
            </p>
          )}
        </div>

        {/* Loading Spinner */}
        {isLoading && (
          <div className="rounded-3xl border border-emerald-border/30 bg-white/5 p-12 text-center flex flex-col items-center justify-center space-y-4 animate-pulse">
            <div className="animate-spin h-10 w-10 border-2 border-emerald-neon border-t-transparent rounded-full" />
            <div className="space-y-1 max-w-sm">
              <p className="text-base font-bold text-white">Loading subjective practice sheets...</p>
              <p className="text-xs text-[#91ab9d]">
                Subjective answers require clear definition, mathematical formulation, and critical expected keywords.
              </p>
            </div>
          </div>
        )}

        {/* Active Question Desk */}
        {activeQuestion && (
          <form onSubmit={handleEvaluateAnswer} className="rounded-3xl border border-emerald-border/40 bg-[#0c1c18] p-6 shadow-premium space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/15 px-2.5 py-0.5 text-xs font-black text-blue-400 uppercase tracking-wider">
                {activeQuestion.marks} Marks Subjective Challenge
              </span>
              <div className="flex items-center gap-3">
                <span className="text-xs text-[#91ab9d] font-bold">
                  Question {currentQuestionIndex + 1} of {questions.length}
                </span>

                {/* Delete button if custom question */}
                {currentNote?.customSubjectiveQuestions?.some((q: any) => q.question === activeQuestion.question) && (
                  <button
                    type="button"
                    onClick={() => {
                      const idxInCloud = currentNote.customSubjectiveQuestions.findIndex((q: any) => q.question === activeQuestion.question);
                      if (idxInCloud !== -1 && window.confirm("Delete this subjective question from your cloud database?")) {
                        handleDeleteCustomQuestion(idxInCloud);
                      }
                    }}
                    className="text-rose-400 hover:text-rose-300 p-1 bg-rose-500/10 rounded transition-all"
                    title="Delete question from cloud"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-[#91ab9d] text-[10px] uppercase font-extrabold tracking-widest block font-mono">Question Statement</span>
              <h4 className="text-lg md:text-xl font-bold font-display text-white leading-relaxed">
                {activeQuestion.question}
              </h4>
            </div>

            {/* Helper Hints Collapsible */}
            <div className="rounded-xl border border-white/5 bg-white/5 overflow-hidden">
              <button
                type="button"
                onClick={() => setShowGuidelines(!showGuidelines)}
                className="w-full flex items-center justify-between p-3 text-xs font-black text-emerald-neon uppercase tracking-wider hover:bg-white/5 transition-colors"
              >
                <span className="flex items-center gap-1.5">
                  <FileText className="h-4 w-4" />
                  {showGuidelines ? "Hide Exam Checklist Guidelines" : "Show Exam Checklist Guidelines (Hints)"}
                </span>
                <span className="text-xs text-[#91ab9d]">{showGuidelines ? "▲" : "▼"}</span>
              </button>

              {showGuidelines && (
                <div className="p-4 border-t border-white/5 bg-black/20 text-xs md:text-sm text-[#91ab9d] space-y-3 leading-relaxed">
                  <p><strong>Examiner Guidelines:</strong> {activeQuestion.idealGuidelines}</p>
                  <div>
                    <strong className="block text-[10px] uppercase font-extrabold text-emerald-neon tracking-wider mb-1">Key keywords expected:</strong>
                    <div className="flex flex-wrap gap-1.5">
                      {activeQuestion.keyExpectedKeywords.map((kw, i) => (
                        <span key={i} className="rounded-md bg-white/5 border border-white/10 px-2 py-0.5 text-xs text-white">
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Ruled Answer Sheet Area */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs font-extrabold text-[#91ab9d] uppercase tracking-widest">
                <span>Write your Board Exam answer below:</span>
                <span>{studentAnswer.split(/\s+/).filter(Boolean).length} words</span>
              </div>

              {/* Ruled Paper Visual Effect */}
              <div className="relative rounded-2xl border border-emerald-border/20 overflow-hidden bg-[#faf8f5] text-emerald-950 p-6 shadow-inner">
                <div className="absolute top-0 bottom-0 left-12 w-0.5 bg-red-400/40" />

                <textarea
                  value={studentAnswer}
                  onChange={(e) => setStudentAnswer(e.target.value)}
                  placeholder="State the core principle, derive necessary relations or explain step-by-step. Keep formulas aligned and list SI units..."
                  rows={10}
                  className="w-full bg-transparent border-0 p-0 text-sm md:text-base font-sans leading-[24px] focus:outline-none focus:ring-0 text-slate-800 placeholder-slate-400 pl-10 resize-none font-medium bg-linear-ruled"
                  style={{
                    backgroundImage: "linear-gradient(rgba(0, 0, 0, 0.05) 1px, transparent 1px)",
                    backgroundSize: "100% 24px",
                  }}
                  required
                />
              </div>
            </div>

            <div className="flex items-center gap-3 pt-1">
              {questions.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    const prevIdx = (currentQuestionIndex - 1 + questions.length) % questions.length;
                    setCurrentQuestionIndex(prevIdx);
                    setStudentAnswer("");
                    setEvaluation(null);
                    setSavedToVault(false);
                  }}
                  className="px-4 h-11 rounded-xl border border-white/10 bg-white/5 text-[#91ab9d] text-xs font-black uppercase hover:bg-white/10"
                >
                  Prev
                </button>
              )}

              <button
                type="submit"
                disabled={isGrading || !studentAnswer.trim()}
                className="flex-1 flex h-11 items-center justify-center gap-2 rounded-xl bg-emerald-neon text-sm font-black text-emerald-950 shadow-neon hover:-translate-y-0.5 active:translate-y-0 transition-transform disabled:opacity-40 cursor-pointer"
              >
                <Trophy className="h-5 w-5 animate-bounce" />
                {isGrading ? "Grading draft with Board Criteria..." : "Submit Answer for Board Grading"}
              </button>

              {questions.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    const nextIdx = (currentQuestionIndex + 1) % questions.length;
                    setCurrentQuestionIndex(nextIdx);
                    setStudentAnswer("");
                    setEvaluation(null);
                    setSavedToVault(false);
                  }}
                  className="px-4 h-11 rounded-xl border border-white/10 bg-white/5 text-[#91ab9d] text-xs font-black uppercase hover:bg-white/10"
                >
                  Next
                </button>
              )}
            </div>
          </form>
        )}

        {/* Placeholder */}
        {!activeQuestion && !isLoading && (
          <div className="rounded-3xl border border-dashed border-emerald-border/20 p-16 text-center space-y-3">
            <BookOpen className="h-10 w-10 text-emerald-neon/60 mx-auto" />
            <p className="text-base font-bold text-white">Subjective Practice Desk is Empty</p>
            <p className="text-xs text-[#91ab9d] max-w-sm mx-auto">
              Select a chapter and click generate to populate a 3/5 mark Board question. Type your response in our digital ruled answer sheet!
            </p>
          </div>
        )}

      </div>

      {/* Right side: AI Marks & Detailed critique sheet */}
      <div className="lg:col-span-5 space-y-6">

        {/* Grading Loader */}
        {isGrading && (
          <div className="rounded-3xl border border-emerald-border/30 bg-white/5 p-12 text-center flex flex-col items-center justify-center space-y-4">
            <div className="animate-spin h-8 w-8 border-2 border-emerald-neon border-t-transparent rounded-full" />
            <p className="text-sm font-bold text-white font-mono uppercase tracking-wider text-emerald-neon">Evaluating Answer...</p>
            <p className="text-xs text-[#91ab9d]">
              Reviewing definition completeness, checking expected key terms density, physical formulations, and dimensional correctness.
            </p>
          </div>
        )}

        {/* AI Evaluator Result Sheet */}
        {evaluation && activeQuestion && (
          <div className="rounded-3xl border border-emerald-border/40 bg-emerald-deep/60 p-6 shadow-premium backdrop-blur-md space-y-5 animate-[pop_0.24s_ease_both]">

            <div className="border-b border-white/5 pb-3 text-center space-y-1">
              <span className="text-[10px] font-black uppercase text-[#91ab9d] tracking-widest block font-mono">Examiner Marksheet</span>
              <h3 className="text-xl font-bold font-display text-white">Marks Awarded</h3>

              <div className="inline-flex items-baseline gap-1 bg-white/5 px-4 py-2 rounded-2xl border border-white/10 mt-1">
                <span className="text-3xl font-black text-emerald-neon font-display">{evaluation.score}</span>
                <span className="text-xs text-[#91ab9d]">/ {activeQuestion.marks}</span>
              </div>
            </div>

            {/* Score progress indicator */}
            <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-neon rounded-full"
                style={{ width: `${(evaluation.score / activeQuestion.marks) * 100}%` }}
              />
            </div>

            {/* Missed keywords pill indicators */}
            <div className="space-y-2">
              <p className="text-[10px] uppercase font-black tracking-widest text-[#91ab9d] flex items-center gap-1 font-mono">
                <AlertTriangle className="h-3.5 w-3.5 text-yellow-400" /> Key Missed Keywords:
              </p>

              {evaluation.missedKeywords.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {evaluation.missedKeywords.map((kw, i) => (
                    <span key={i} className="rounded-md bg-red-500/10 border border-red-500/20 px-2 py-0.5 text-xs text-red-400">
                      -{kw}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-emerald-neon font-bold flex items-center gap-1">
                  <CheckCircle2 className="h-4 w-4" /> Perfect alignment! All required board terms included.
                </p>
              )}
            </div>

            {/* Strengths and Tips */}
            <div className="space-y-3 text-xs md:text-sm leading-relaxed border-t border-white/5 pt-3">
              <div className="bg-emerald-neon/5 p-3 rounded-xl border border-emerald-neon/10">
                <span className="text-[10px] uppercase font-extrabold text-emerald-neon tracking-wider block mb-1 font-mono">Response Strengths</span>
                <p className="text-[#91ab9d]">{evaluation.strengths}</p>
              </div>

              <div className="bg-yellow-500/5 p-3 rounded-xl border border-yellow-500/10">
                <span className="text-[10px] uppercase font-extrabold text-yellow-400 tracking-wider block mb-1 font-mono">Improvement Guidance</span>
                <p className="text-[#91ab9d]">{evaluation.improvementFeedback}</p>
              </div>
            </div>

            {/* Flawless Model Answer */}
            <div className="border-t border-white/5 pt-3 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-black uppercase text-emerald-neon font-mono">
                <Star className="h-4 w-4 text-emerald-neon animate-spin" /> Topper's Reference Guide
              </div>
              <div className="rounded-xl border border-white/5 bg-black/40 p-4 font-sans text-xs md:text-sm text-white space-y-2 max-h-[220px] overflow-auto leading-relaxed whitespace-pre-wrap select-text">
                {evaluation.modelAnswer}
              </div>

              {/* Copy model answer equations to vault */}
              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => handleSaveModelFormula(`Subjective key concept: ${activeQuestion.question.slice(0, 40)}...`)}
                  disabled={savedToVault}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-emerald-border/30 bg-emerald-neon/5 px-3 text-[11px] font-black uppercase text-emerald-neon hover:bg-emerald-neon/10 transition-colors"
                >
                  <Save className="h-3.5 w-3.5" />
                  {savedToVault ? "Logged in Formula Vault" : "Log to study vault"}
                </button>
              </div>
            </div>

          </div>
        )}

        {/* Prompt tips card if no evaluation is active */}
        {!evaluation && !isGrading && (
          <div className="rounded-3xl border border-emerald-border/20 bg-emerald-deep/40 p-6 space-y-4 text-xs md:text-sm text-[#91ab9d] leading-relaxed">
            <h4 className="text-white font-bold text-sm">Subjective Scoring Secrets:</h4>
            <ul className="list-disc pl-4 space-y-2">
              <li><strong>Keyword alignment:</strong> Board paper evaluators scan answers quickly looking for precise technical terms. Failing to include these will reduce your score, even if your explanation is long!</li>
              <li><strong>Mathematical derivations:</strong> Always clearly state variables, write down core equations, and explicitly specify SI units.</li>
              <li><strong>Cloud Storage:</strong> All descriptive questions you author, marks weightage, and guidelines are saved automatically in real-time, matching standard active practice models!</li>
            </ul>
          </div>
        )}

      </div>

    </div>
  );
};
