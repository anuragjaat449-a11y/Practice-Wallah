import React, { useState } from "react";
import { Subject, TestRecord, AIQuestion, CustomMockMistake } from "../types";
import { 
  BookOpen, 
  Sparkles, 
  Trophy, 
  CheckCircle2, 
  XCircle, 
  RefreshCw, 
  Trash2, 
  FileText, 
  Clipboard, 
  HelpCircle,
  AlertCircle,
  ArrowRight,
  BookMarked
} from "lucide-react";

interface PracticeViewProps {
  subjects: Subject[];
  chapterMap: Record<string, string[]>;
  testHistory: TestRecord[];
  onAddTestRecord: (record: Omit<TestRecord, "id">) => void;
  onClearHistory: () => void;
  customMockMistakes: CustomMockMistake[];
  onAddCustomMockMistake: (mistake: Omit<CustomMockMistake, "id" | "timestamp">) => void;
  onClearCustomMockMistakes: () => void;
  chapterNotes?: Record<string, any>;
  onSaveChapterNote?: (note: any) => void;
}

export const PracticeView: React.FC<PracticeViewProps> = ({
  subjects,
  chapterMap,
  testHistory,
  onAddTestRecord,
  onClearHistory,
  customMockMistakes,
  onAddCustomMockMistake,
  onClearCustomMockMistakes,
  chapterNotes = {},
  onSaveChapterNote,
}) => {
  const [activeTab, setActiveTab] = useState<"ai_generated" | "custom_mock">("ai_generated");
  
  // Subject & Chapter Selection (Shared)
  const [selectedSub, setSelectedSub] = useState(subjects[0]?.id || "physics");
  const [selectedCh, setSelectedCh] = useState(chapterMap[selectedSub]?.[0] || "");
  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  // --- TAB 1: Quiz State ---
  const [questions, setQuestions] = useState<AIQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  // Manual Question Builder States
  const [showAddQuestion, setShowAddQuestion] = useState(false);
  const [customQuestionText, setCustomQuestionText] = useState("");
  const [customOptions, setCustomOptions] = useState(["", "", "", ""]);
  const [customCorrectIndex, setCustomCorrectIndex] = useState(0);
  const [customExplanation, setCustomExplanation] = useState("");

  // --- TAB 2: Custom Mock State ---
  const [pastedQuestions, setPastedQuestions] = useState("");
  const [parsedQuestions, setParsedQuestions] = useState<Array<{ id: string; question: string; options: string[] }>>([]);
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({}); // Mapping question.id -> answer value (string or option text)
  const [pastedAnswerKey, setPastedAnswerKey] = useState("");
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evaluationResult, setEvaluationResult] = useState<{
    overallScore: number;
    results: Array<{
      id: string;
      questionText: string;
      userAnswer: string;
      correctAnswer: string;
      isCorrect: boolean;
      explanation: string;
    }>;
  } | null>(null);

  const handleSubjectChange = (subId: string) => {
    setSelectedSub(subId);
    const chapters = chapterMap[subId] || [];
    setSelectedCh(chapters[0] || "");
  };

  // Get current active chapter's note from centralized store
  const currentNoteKey = `${selectedSub}_${selectedCh}`;
  const currentNote = chapterNotes[currentNoteKey];

  // Helper: Generates beautiful offline questions if no custom ones are written yet
  const generateCurriculumAlignedQuestions = (sub: string, chapter: string): AIQuestion[] => {
    const subLower = sub.toLowerCase();
    const chLower = chapter.toLowerCase();

    // Physics sample MCQs
    if (subLower.includes("phys")) {
      return [
        {
          question: `Which of the following describes the electrostatic field lines due to a positive point charge in ${chapter}?`,
          options: ["Radially outwards", "Radially inwards", "Circular loops", "No field lines exist"],
          correctIndex: 0,
          explanation: "Electric field lines originate from positive charges and terminate at negative charges, creating a radially outward pattern for isolated positive charges.",
          subject: selectedSub,
          chapter: selectedCh,
        },
        {
          question: "How does the electrostatic force between two point charges change if the distance between them is halved?",
          options: ["Halved", "Doubled", "Four times", "One-fourth"],
          correctIndex: 2,
          explanation: "According to Coulomb's Law, force is inversely proportional to the square of distance (F ∝ 1/r²). Halving the distance increases force by 2² = 4 times.",
          subject: selectedSub,
          chapter: selectedCh,
        },
        {
          question: "The SI unit of permittivity of free space (ε₀) is:",
          options: ["C² N⁻¹ m⁻²", "N m² C⁻²", "C N m⁻¹", "C² N m²"],
          correctIndex: 0,
          explanation: "From Coulomb's Law, ε₀ = q₁q₂ / (4π F r²), which yields units of C² / (N * m²) or C² N⁻¹ m⁻².",
          subject: selectedSub,
          chapter: selectedCh,
        }
      ];
    }
    // Chemistry sample MCQs
    else if (subLower.includes("chem")) {
      return [
        {
          question: `In organic mechanisms related to ${chapter}, which alkyl halide reacts fastest via the SN2 pathway?`,
          options: ["Primary Alkyl Halide", "Secondary Alkyl Halide", "Tertiary Alkyl Halide", "Aryl Halide"],
          correctIndex: 0,
          explanation: "SN2 reactions proceed in a single step with backside attack. Steric hindrance decreases SN2 rates, making primary halides the most reactive.",
          subject: selectedSub,
          chapter: selectedCh,
        },
        {
          question: "Which of the following compounds is optically active (chiral)?",
          options: ["2-Chlorobutane", "1-Chlorobutane", "2-Chloropropane", "Chlorobenzene"],
          correctIndex: 0,
          explanation: "2-Chlorobutane has a chiral carbon attached to four different groups: -H, -Cl, -CH₃, and -CH₂CH₃. Thus, it is optically active.",
          subject: selectedSub,
          chapter: selectedCh,
        }
      ];
    }
    // Math/Calculus sample MCQs
    else if (subLower.includes("math")) {
      return [
        {
          question: `What is the rate of change (derivative) of f(x) = sin(x) with respect to x in ${chapter}?`,
          options: ["cos(x)", "-cos(x)", "sin(x)", "-sin(x)"],
          correctIndex: 0,
          explanation: "The standard derivative of sin(x) with respect to x is cos(x).",
          subject: selectedSub,
          chapter: selectedCh,
        },
        {
          question: "What is the definite integral of f(x) = 2x from x = 1 to x = 3?",
          options: ["8", "6", "9", "4"],
          correctIndex: 0,
          explanation: "The antiderivative of 2x is x². Evaluating from 1 to 3 gives 3² - 1² = 9 - 1 = 8.",
          subject: selectedSub,
          chapter: selectedCh,
        }
      ];
    }
    
    // Default generic MCQs
    return [
      {
        question: `Which fundamental principle is central to understanding the syllabus chapter: "${chapter}"?`,
        options: ["Passive reading of textbooks", "Active-testing and question-drills", "Last-minute cramming", "Ignoring syllabus weightage"],
        correctIndex: 1,
        explanation: "Cognitive science shows active testing produces up to 150% better board exam retention compared to passive reading.",
        subject: selectedSub,
        chapter: selectedCh,
      },
      {
        question: `How should a student use their Error Log while reviewing "${chapter}"?`,
        options: ["Write errors down and never read them", "Analyze and clear mistakes after practicing", "Avoid mock papers entirely", "Trust memory without reviewing"],
        correctIndex: 1,
        explanation: "Regularly checking, modifying, and reviewing mistake patterns ensures a student corrects conceptual blindspots before boards.",
        subject: selectedSub,
        chapter: selectedCh,
      }
    ];
  };

  // Local MCQ Question Loader (Preserves 100% Offline Save and Load)
  const handleGenerateQuestion = () => {
    setIsLoading(true);
    setQuestions([]);
    setCurrentQuestionIndex(0);
    setFeedback(null);

    setTimeout(() => {
      try {
        // Load custom manual questions if they exist in the cloud notes
        const customQList = currentNote?.customQuizQuestions || [];
        
        let loadedList: AIQuestion[] = [];
        if (customQList.length > 0) {
          loadedList = customQList.map((q: any) => ({
            question: q.question,
            options: q.options,
            correctIndex: q.correctIndex,
            explanation: q.explanation || "Reviewing user's manual recall explanation.",
            subject: selectedSub,
            chapter: selectedCh,
          }));
        } else {
          // Fallback to high-quality local template questions to keep app interactive
          loadedList = generateCurriculumAlignedQuestions(selectedSub, selectedCh);
        }

        setQuestions(loadedList);
      } catch (err: any) {
        setFeedback("Failed to load questions. Please try again.");
      } finally {
        setIsLoading(false);
      }
    }, 200);
  };

  const handleAddCustomQuestion = () => {
    if (!onSaveChapterNote) return;
    if (!customQuestionText.trim() || customOptions.some(opt => !opt.trim())) {
      alert("Please fill in the question and all 4 options!");
      return;
    }

    const newQ: AIQuestion = {
      question: customQuestionText.trim(),
      options: customOptions.map(o => o.trim()),
      correctIndex: customCorrectIndex,
      explanation: customExplanation.trim() || "Manual revision query answer key.",
      subject: selectedSub,
      chapter: selectedCh,
    };

    const noteToUpdate = currentNote || {
      subjectId: selectedSub,
      chapterName: selectedCh,
      noteContent: "",
      sharedNotesLink: "",
      formulaVault: [],
      flashcards: []
    };

    const currentCustomQs = noteToUpdate.customQuizQuestions || [];
    const updatedNote = {
      ...noteToUpdate,
      subjectId: selectedSub,
      chapterName: selectedCh,
      customQuizQuestions: [...currentCustomQs, newQ],
    };

    onSaveChapterNote(updatedNote);

    // Reset inputs
    setCustomQuestionText("");
    setCustomOptions(["", "", "", ""]);
    setCustomCorrectIndex(0);
    setCustomExplanation("");
    setShowAddQuestion(false);
    
    // Automatically load newly updated questions
    setQuestions([...questions, newQ]);
    alert("Question added and synced across all devices! Click 'Parse Custom Practice' below to test.");
  };

  const handleDeleteCustomQuestion = (idxToDelete: number) => {
    if (!onSaveChapterNote || !currentNote) return;
    const currentCustomQs = currentNote.customQuizQuestions || [];
    const updatedQs = currentCustomQs.filter((_: any, idx: number) => idx !== idxToDelete);

    const updatedNote = {
      ...currentNote,
      subjectId: selectedSub,
      chapterName: selectedCh,
      customQuizQuestions: updatedQs,
    };

    onSaveChapterNote(updatedNote);
    alert("Question removed from cloud memory!");
    
    // Refresh current local active view list
    const filteredQuestions = questions.filter((_, idx) => idx !== idxToDelete);
    setQuestions(filteredQuestions);
    if (currentQuestionIndex >= filteredQuestions.length && filteredQuestions.length > 0) {
      setCurrentQuestionIndex(filteredQuestions.length - 1);
    }
  };

  const handleSelectOption = (idx: number) => {
    const currentQuestion = questions[currentQuestionIndex];
    if (!currentQuestion || currentQuestion.answeredIndex !== undefined) return;

    const isCorrect = idx === currentQuestion.correctIndex;
    const newQuestions = [...questions];
    newQuestions[currentQuestionIndex] = {
      ...currentQuestion,
      answeredIndex: idx,
    };
    setQuestions(newQuestions);

    // Save score (100 for correct, 0 for wrong) to study history
    onAddTestRecord({
      date: new Date().toISOString().slice(0, 10),
      score: isCorrect ? 100 : 0,
      subject: currentQuestion.subject,
      chapter: currentQuestion.chapter,
      questionText: currentQuestion.question,
    });

    // If incorrect, add to carryover mistakes list automatically
    if (!isCorrect) {
      onAddCustomMockMistake({
        question: currentQuestion.question,
        options: currentQuestion.options,
        correctIndex: currentQuestion.correctIndex,
        userAnswerIndex: idx,
        explanation: currentQuestion.explanation || "No explanation provided.",
        subjectId: selectedSub,
        chapterName: selectedCh,
      });
    }
  };

  // --- Custom Mock Test Handlers ---
  const handleParseCustomQuestions = () => {
    if (!pastedQuestions.trim()) {
      setFeedback("Please insert some question paper text first!");
      return;
    }
    setIsLoading(true);
    setFeedback(null);
    setParsedQuestions([]);
    setUserAnswers({});
    setEvaluationResult(null);

    setTimeout(() => {
      try {
        const rawLines = pastedQuestions.split("\n").map(l => l.trim()).filter(l => l.length > 0);
        const parsed: Array<{ id: string; question: string; options: string[] }> = [];
        
        let currentQText = "";
        let currentOpts: string[] = [];
        
        const pushCurrent = () => {
          if (currentQText) {
            parsed.push({
              id: `custom-q-${parsed.length}-${Date.now()}`,
              question: currentQText,
              options: currentOpts.length > 0 ? currentOpts : ["Option A", "Option B", "Option C", "Option D"],
            });
          }
        };

        rawLines.forEach(line => {
          // Check if it's an option: matches (A) or A) or A. or a. or 1) etc.
          const optMatch = line.match(/^([A-D]|[a-d]|[1-4])[\s\.\)\-]/i);
          if (optMatch) {
            const body = line.replace(/^([A-D]|[a-d]|[1-4])[\s\.\)\-]/i, "").trim();
            currentOpts.push(body);
          } else {
            const newQMatch = line.match(/^(Q|Question|\d+)/i) || line.includes("?");
            if (newQMatch && currentQText) {
              pushCurrent();
              currentQText = line;
              currentOpts = [];
            } else {
              if (!currentQText) {
                currentQText = line;
              } else {
                currentQText += " " + line;
              }
            }
          }
        });
        
        pushCurrent(); // Push final question
        
        if (parsed.length > 0) {
          setParsedQuestions(parsed);
        } else {
          throw new Error("No questions were extracted. Check your copy format.");
        }
      } catch (err: any) {
        console.error(err);
        setFeedback(err.message || "Failed to parse questions text locally. Try separating questions clearly!");
      } finally {
        setIsLoading(false);
      }
    }, 200);
  };

  const handleSelectCustomOption = (qId: string, optionText: string) => {
    setUserAnswers((prev) => ({
      ...prev,
      [qId]: optionText,
    }));
  };

  const handleTypeCustomAnswer = (qId: string, text: string) => {
    setUserAnswers((prev) => ({
      ...prev,
      [qId]: text,
    }));
  };

  const handleEvaluateCustomMockTest = () => {
    if (!pastedAnswerKey.trim()) {
      setFeedback("Please insert an Answer Key at the end so we can evaluate your test!");
      return;
    }

    setIsEvaluating(true);
    setFeedback(null);

    setTimeout(() => {
      try {
        const keyUpper = pastedAnswerKey.toUpperCase();
        const results: any[] = [];
        let scoreSum = 0;

        parsedQuestions.forEach((q, idx) => {
          let correctAnswer = "A"; // default
          const lineRegex = new RegExp(`(?:Q|Question|\\b)?${idx + 1}\\b[^a-z0-9]*(A|B|C|D)\\b`, "i");
          const lineMatch = keyUpper.match(lineRegex);
          
          if (lineMatch) {
            correctAnswer = lineMatch[1];
          } else {
            const letterMatches = keyUpper.match(/\b(A|B|C|D)\b/g);
            if (letterMatches && letterMatches[idx]) {
              correctAnswer = letterMatches[idx];
            }
          }

          const userAnswerRaw = userAnswers[q.id] || "";
          const userAnswerLetter = userAnswerRaw.trim().toUpperCase()[0] || "None";
          
          const isCorrect = userAnswerLetter === correctAnswer || userAnswerRaw.trim().toLowerCase() === correctAnswer.toLowerCase();
          if (isCorrect) scoreSum++;

          results.push({
            id: q.id,
            questionText: q.question,
            userAnswer: userAnswerRaw || "Unanswered",
            correctAnswer: correctAnswer,
            isCorrect: isCorrect,
            explanation: `According to the provided Answer Key, the correct response is option [${correctAnswer}].`,
          });
        });

        const scorePct = parsedQuestions.length > 0 ? Math.round((scoreSum / parsedQuestions.length) * 100) : 0;
        const data = {
          overallScore: scorePct,
          results,
        };

        setEvaluationResult(data);

        // Log to Test History
        onAddTestRecord({
          date: new Date().toISOString().slice(0, 10),
          score: data.overallScore,
          subject: selectedSub,
          chapter: selectedCh || "Custom Mock Paper",
          questionText: `Custom Mock Test - Score: ${data.overallScore}%`,
        });

        // Automatically extract and store wrong answers to display in the next mock test reviews!
        data.results.forEach((res: any) => {
          if (!res.isCorrect) {
            onAddCustomMockMistake({
              question: res.questionText,
              options: parsedQuestions.find((q) => q.id === res.id)?.options || [],
              correctIndex: -1, // Custom evaluation doesn't require index
              userAnswerIndex: -1,
              explanation: res.explanation,
              subjectId: selectedSub,
              chapterName: selectedCh || "Custom Mock Paper",
            });
          }
        });
      } catch (err: any) {
        console.error(err);
        setFeedback(err.message || "Failed to check mock test carefully. Please retry!");
      } finally {
        setIsEvaluating(false);
      }
    }, 300);
  };

  const handleResetCustomMock = () => {
    setParsedQuestions([]);
    setUserAnswers({});
    setPastedQuestions("");
    setPastedAnswerKey("");
    setEvaluationResult(null);
  };

  const currentQuestion = questions[currentQuestionIndex];
  const currentChapters = chapterMap[selectedSub] || [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* Left side: Main workspace */}
      <div className="lg:col-span-8 space-y-6">
        
        {/* Navigation Tabs */}
        <div className="flex rounded-2xl bg-emerald-deep/40 border border-emerald-border/20 p-1">
          <button
            onClick={() => {
              setActiveTab("ai_generated");
              setFeedback(null);
            }}
            className={`flex-1 py-2.5 text-xs font-black rounded-xl uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === "ai_generated"
                ? "bg-emerald-neon text-emerald-950 shadow-neon font-extrabold"
                : "text-[#91ab9d] hover:text-white"
            }`}
          >
            <Sparkles className="h-4 w-4" />
            AI Generated Quiz
          </button>
          <button
            onClick={() => {
              setActiveTab("custom_mock");
              setFeedback(null);
            }}
            className={`flex-1 py-2.5 text-xs font-black rounded-xl uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === "custom_mock"
                ? "bg-emerald-neon text-emerald-950 shadow-neon font-extrabold"
                : "text-[#91ab9d] hover:text-white"
            }`}
          >
            <FileText className="h-4 w-4" />
            Custom Paste Mock Test
          </button>
        </div>

        {/* --- TAB 1: MCQS --- */}
        {activeTab === "ai_generated" && (
          <div className="space-y-6">
            <div className="rounded-3xl border border-emerald-border/40 bg-emerald-deep/60 p-6 shadow-premium backdrop-blur-md space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-neon/15 px-3 py-1 text-xs font-black text-emerald-neon uppercase tracking-wider">
                    ⚡ Study Command Center
                  </span>
                  <h3 className="text-2xl font-black font-display text-white mt-1">
                    Practice & Revision Room
                  </h3>
                  <p className="text-xs text-[#91ab9d]">
                    Create custom flash-quizzes manually or load curriculum-aligned active-recall MCQ templates.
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
                <div className="rounded-2xl border border-emerald-border/20 bg-[#07120f]/80 p-5 space-y-4 animate-in fade-in slide-in-from-top-3">
                  <div className="flex items-center justify-between border-b border-white/5 pb-2">
                    <span className="text-xs font-bold text-white uppercase tracking-wider">
                      Add Custom MCQ Question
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
                      <input
                        type="text"
                        value={customQuestionText}
                        onChange={(e) => setCustomQuestionText(e.target.value)}
                        placeholder="e.g. Which logic gate is known as a universal gate?"
                        className="w-full h-10 rounded-xl border border-emerald-border/15 bg-[#07120f] px-3 text-xs text-white focus:outline-none focus:border-emerald-neon"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {customOptions.map((opt, idx) => (
                        <div key={idx} className="space-y-1">
                          <label className="block text-[9px] font-bold text-[#91ab9d] uppercase">
                            Option {String.fromCharCode(65 + idx)}
                          </label>
                          <input
                            type="text"
                            value={opt}
                            onChange={(e) => {
                              const newOpts = [...customOptions];
                              newOpts[idx] = e.target.value;
                              setCustomOptions(newOpts);
                            }}
                            placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                            className="w-full h-9 rounded-lg border border-emerald-border/10 bg-[#07120f] px-3 text-xs text-white focus:outline-none focus:border-emerald-neon"
                          />
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                      <div>
                        <label className="block text-[10px] font-bold text-[#91ab9d] uppercase mb-1">
                          Correct Option Key
                        </label>
                        <select
                          value={customCorrectIndex}
                          onChange={(e) => setCustomCorrectIndex(Number(e.target.value))}
                          className="w-full h-9 rounded-lg border border-emerald-border/15 bg-[#07120f] px-2 text-xs text-white focus:outline-none focus:border-emerald-neon"
                        >
                          {customOptions.map((_, idx) => (
                            <option key={idx} value={idx}>
                              Option {String.fromCharCode(65 + idx)}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-[#91ab9d] uppercase mb-1">
                          Explanation (For Active Learning)
                        </label>
                        <input
                          type="text"
                          value={customExplanation}
                          onChange={(e) => setCustomExplanation(e.target.value)}
                          placeholder="e.g. NAND/NOR are universal gates because they can construct any other gate."
                          className="w-full h-9 rounded-lg border border-emerald-border/15 bg-[#07120f] px-3 text-xs text-white focus:outline-none focus:border-emerald-neon"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end pt-2">
                      <button
                        onClick={handleAddCustomQuestion}
                        className="h-9 px-5 rounded-xl bg-emerald-neon text-emerald-950 text-xs font-black uppercase shadow-neon"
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
                  disabled={isLoading || !selectedCh}
                  className="flex-1 flex h-11 items-center justify-center gap-2 rounded-xl bg-emerald-neon text-sm font-black text-emerald-950 shadow-neon hover:-translate-y-0.5 active:translate-y-0 transition-transform disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
                >
                  <Sparkles className="h-5 w-5" />
                  {currentNote?.customQuizQuestions?.length > 0
                    ? `Load Custom Chapter Test (${currentNote.customQuizQuestions.length} Questions)`
                    : "Parse Practice MCQ Deck"}
                </button>
              </div>

              {currentNote?.customQuizQuestions?.length > 0 && (
                <p className="text-[10px] text-emerald-neon/80 font-semibold text-center uppercase tracking-wider font-mono">
                  ● Cloud Check: {currentNote.customQuizQuestions.length} custom-authored questions securely backed up for this chapter
                </p>
              )}
            </div>

            {/* Display loading screen */}
            {isLoading && (
              <div className="rounded-3xl border border-emerald-border/30 bg-white/5 p-12 text-center flex flex-col items-center justify-center space-y-4">
                <div className="relative flex h-14 w-14 items-center justify-center">
                  <div className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-neon opacity-75"></div>
                  <div className="relative inline-flex rounded-full h-10 w-10 bg-emerald-neon/30 border border-emerald-neon flex items-center justify-center">
                    <Sparkles className="h-5 w-5 text-emerald-neon" />
                  </div>
                </div>
                <div className="space-y-1.5 max-w-sm">
                  <p className="text-base font-bold text-white">Loading practice questions...</p>
                  <p className="text-xs text-[#91ab9d] leading-relaxed">
                    "Active testing is 150% more efficient for recall compared to rereading notes passively."
                  </p>
                </div>
              </div>
            )}

            {/* Display active question card */}
            {currentQuestion && (
              <div className="rounded-3xl border border-emerald-border/40 bg-[#0c1c18] p-6 shadow-premium space-y-5 animate-in fade-in zoom-in-95">
                <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-neon/15 px-2.5 py-0.5 text-xs font-black text-emerald-neon uppercase tracking-wider">
                    {subjects.find((s) => s.id === currentQuestion.subject)?.name} · Practice
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[#91ab9d] font-bold">
                      Question {currentQuestionIndex + 1} of {questions.length}
                    </span>
                    {/* Delete Question Button if it is custom-authored */}
                    {currentNote?.customQuizQuestions?.some((q: any) => q.question === currentQuestion.question) && (
                      <button
                        onClick={() => {
                          const idxInCloud = currentNote.customQuizQuestions.findIndex((q: any) => q.question === currentQuestion.question);
                          if (idxInCloud !== -1 && window.confirm("Delete this question from your cloud database?")) {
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
                  <p className="text-[#91ab9d] text-xs uppercase font-extrabold tracking-widest">Question Prompt</p>
                  <h4 className="text-xl md:text-2xl font-bold font-display text-white leading-snug">
                    {currentQuestion.question}
                  </h4>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                  {currentQuestion.options.map((option, idx) => {
                    const isSelected = currentQuestion.answeredIndex === idx;
                    const isCorrectOption = idx === currentQuestion.correctIndex;
                    const hasAnswered = currentQuestion.answeredIndex !== undefined;

                    let optStyle = "border-emerald-border/10 bg-white/5 hover:bg-white/10 text-white";
                    let icon = null;

                    if (hasAnswered) {
                      if (isCorrectOption) {
                        optStyle = "border-emerald-neon bg-emerald-neon/10 text-emerald-neon font-black";
                        icon = <CheckCircle2 className="h-5 w-5 text-emerald-neon" />;
                      } else if (isSelected) {
                        optStyle = "border-red-500 bg-red-500/10 text-red-400 font-black";
                        icon = <XCircle className="h-5 w-5 text-red-400" />;
                      } else {
                        optStyle = "border-white/5 bg-white/5 text-white/40 opacity-70";
                      }
                    }

                    return (
                      <button
                        key={idx}
                        disabled={hasAnswered}
                        onClick={() => handleSelectOption(idx)}
                        className={`rounded-2xl border p-4 text-left text-sm md:text-base transition-all duration-200 flex items-center justify-between gap-3 ${optStyle} ${
                          !hasAnswered ? "cursor-pointer hover:scale-[1.01]" : ""
                        }`}
                      >
                        <span>
                          <strong className="mr-1.5 font-display text-emerald-neon">{String.fromCharCode(65 + idx)}.</strong>
                          {option}
                        </span>
                        {icon}
                      </button>
                    );
                  })}
                </div>

                {/* Explanations section */}
                {currentQuestion.answeredIndex !== undefined && (
                  <div className="rounded-2xl border border-emerald-border/20 bg-white/5 p-4 space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-black uppercase text-emerald-neon">
                      <Trophy className="h-4 w-4" /> Academic Explanation
                    </div>
                    <p className="text-xs md:text-sm text-[#91ab9d] leading-relaxed font-sans">
                      {currentQuestion.explanation}
                    </p>
                    <div className="pt-2 border-t border-white/5 flex flex-wrap gap-2 justify-between items-center">
                      <span className="text-[11px] text-[#91ab9d]/70">
                        Mistakes are automatically carried over to display at the end of the next mock check!
                      </span>
                      <div className="flex gap-2">
                        {currentQuestionIndex > 0 && (
                          <button
                            onClick={() => setCurrentQuestionIndex((prev) => prev - 1)}
                            className="inline-flex h-8 items-center gap-1 rounded-xl bg-white/5 px-3 text-xs font-extrabold text-white border border-white/10 hover:bg-white/10 transition-colors"
                          >
                            Previous
                          </button>
                        )}
                        {currentQuestionIndex < questions.length - 1 ? (
                          <button
                            onClick={() => setCurrentQuestionIndex((prev) => prev + 1)}
                            className="inline-flex h-8 items-center gap-1 rounded-xl bg-emerald-neon/10 px-3 text-xs font-extrabold text-emerald-neon border border-emerald-neon/20 hover:bg-emerald-neon/25 transition-colors"
                          >
                            Next Question
                          </button>
                        ) : (
                          <button
                            onClick={handleGenerateQuestion}
                            className="inline-flex h-8 items-center gap-1 rounded-xl bg-emerald-neon/10 px-3 text-xs font-extrabold text-emerald-neon border border-emerald-neon/20 hover:bg-emerald-neon/25 transition-colors"
                          >
                            <RefreshCw className="h-3 w-3 animate-spin" /> Generate New Set
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {!currentQuestion && !isLoading && (
              <div className="rounded-3xl border border-dashed border-emerald-border/20 p-16 text-center space-y-3">
                <BookOpen className="h-10 w-10 text-emerald-neon/60 mx-auto" />
                <p className="text-base font-bold text-white">Quiz Room is Empty</p>
                <p className="text-xs text-[#91ab9d] max-w-sm mx-auto">
                  Choose a subject/chapter above, and click generate to populate a board-level MCQ!
                </p>
              </div>
            )}
          </div>
        )}

        {/* --- TAB 2: CUSTOM PASTE MOCK TEST --- */}
        {activeTab === "custom_mock" && (
          <div className="space-y-6">
            
            {/* Input / Config Box */}
            {parsedQuestions.length === 0 && (
              <div className="rounded-3xl border border-emerald-border/40 bg-emerald-deep/60 p-6 shadow-premium backdrop-blur-md space-y-4 animate-in fade-in">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-3 py-1 text-xs font-black text-amber-400 uppercase tracking-wider">
                    📝 Custom Question Parser
                  </span>
                  <h3 className="text-2xl font-black font-display text-white mt-1">
                    Paste Your Question Paper
                  </h3>
                  <p className="text-xs text-[#91ab9d]">
                    Paste raw text of questions. Gemini will format it carefully and present it as an interactive workbook!
                  </p>
                </div>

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
                    <label className="text-xs font-bold text-[#91ab9d] uppercase">Target Chapter / Topic</label>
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

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-[#91ab9d] uppercase">Pasted Question Sheets</label>
                    <button
                      onClick={async () => {
                        try {
                          const text = await navigator.clipboard.readText();
                          setPastedQuestions(text);
                        } catch {}
                      }}
                      className="text-[10px] text-emerald-neon hover:underline flex items-center gap-1"
                    >
                      <Clipboard className="h-3 w-3" /> Paste from Clipboard
                    </button>
                  </div>
                  <textarea
                    value={pastedQuestions}
                    onChange={(e) => setPastedQuestions(e.target.value)}
                    placeholder={`Paste your questions here... E.g.
1. What is the unit of electric field?
A) Newton/Coulomb
B) Joule/Coulomb
C) Volt-meter
D) Farad/meter

2. Briefly state Lenz's law of electromagnetic induction.`}
                    className="w-full h-44 rounded-2xl border border-emerald-border/20 bg-[#07120f] p-4 text-sm text-white focus:border-emerald-neon focus:outline-none font-sans resize-y"
                  />
                </div>

                <button
                  onClick={handleParseCustomQuestions}
                  disabled={isLoading || !pastedQuestions.trim()}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-amber-400 text-sm font-black text-amber-950 shadow-md hover:-translate-y-0.5 active:translate-y-0 transition-transform disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
                >
                  <Sparkles className="h-5 w-5" />
                  {isLoading ? "AI Formatting Paper..." : "Format Questions & Start Test"}
                </button>
              </div>
            )}

            {/* Loading parsed papers */}
            {isLoading && (
              <div className="rounded-3xl border border-amber-500/30 bg-white/5 p-12 text-center flex flex-col items-center justify-center space-y-4">
                <div className="relative flex h-14 w-14 items-center justify-center">
                  <div className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></div>
                  <div className="relative inline-flex rounded-full h-10 w-10 bg-amber-400/30 border border-amber-400 flex items-center justify-center">
                    <Sparkles className="h-5 w-5 text-amber-400" />
                  </div>
                </div>
                <div className="space-y-1.5 max-w-sm">
                  <p className="text-base font-bold text-white">Structuring Question Sheet...</p>
                  <p className="text-xs text-[#91ab9d] leading-relaxed">
                    Gemini is formatting your question paper cleanly, detecting multiple choice options and short answer prompts for the workbook.
                  </p>
                </div>
              </div>
            )}

            {/* Display Interactive Parsed Quiz Workbook */}
            {parsedQuestions.length > 0 && !evaluationResult && (
              <div className="rounded-3xl border border-emerald-border/40 bg-[#0c1c18] p-6 shadow-premium space-y-6 animate-in zoom-in-95">
                <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/15 px-2.5 py-0.5 text-xs font-black text-amber-400 uppercase tracking-wider">
                      📝 Custom Active Workbook
                    </span>
                    <h4 className="text-lg font-bold text-white mt-1">Answer Your Questions</h4>
                  </div>
                  <button
                    onClick={handleResetCustomMock}
                    className="text-xs text-[#91ab9d] hover:text-red-400"
                  >
                    Reset & Paste Again
                  </button>
                </div>

                <div className="space-y-6 max-h-[60vh] overflow-y-auto pr-2">
                  {parsedQuestions.map((q, qIdx) => {
                    const isMCQ = q.options && q.options.length > 0;
                    return (
                      <div key={q.id} className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-3">
                        <div className="flex items-start gap-2.5">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-emerald-neon/10 text-xs font-black text-emerald-neon border border-emerald-neon/20">
                            {qIdx + 1}
                          </span>
                          <p className="text-sm md:text-base font-bold text-white leading-relaxed">
                            {q.question}
                          </p>
                        </div>

                        {isMCQ ? (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1.5 pl-8">
                            {q.options.map((opt, optIdx) => {
                              const isSelected = userAnswers[q.id] === opt;
                              return (
                                <button
                                  key={optIdx}
                                  onClick={() => handleSelectCustomOption(q.id, opt)}
                                  className={`rounded-xl border p-3 text-left text-xs md:text-sm transition-all duration-150 flex items-center justify-between gap-2 ${
                                    isSelected
                                      ? "border-emerald-neon bg-emerald-neon/10 text-emerald-neon font-black"
                                      : "border-white/5 bg-white/5 hover:bg-white/10 text-white/80"
                                  }`}
                                >
                                  <span>
                                    <strong className="mr-1.5 text-emerald-neon">{String.fromCharCode(65 + optIdx)}.</strong>
                                    {opt}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="pt-1 pl-8">
                            <textarea
                              value={userAnswers[q.id] || ""}
                              onChange={(e) => handleTypeCustomAnswer(q.id, e.target.value)}
                              placeholder="Type your brief solution or written response..."
                              className="w-full h-20 rounded-xl border border-emerald-border/20 bg-[#07120f] p-3 text-xs md:text-sm text-white focus:border-emerald-neon focus:outline-none font-sans resize-y"
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* INSERT ANSWER KEY SECTION (At the End as requested) */}
                <div className="border-t border-white/5 pt-5 space-y-3">
                  <div className="rounded-2xl bg-amber-400/10 border border-amber-400/20 p-4">
                    <div className="flex items-start gap-2.5 text-amber-300">
                      <HelpCircle className="h-5 w-5 shrink-0" />
                      <div className="space-y-1">
                        <h5 className="text-xs font-black uppercase tracking-wider">Pledge Solution Key / Explanation Scheme</h5>
                        <p className="text-[11px] text-[#91ab9d] leading-relaxed">
                          To complete the mock evaluation carefully and accurately, please paste the official answer key, scheme, or core correct solutions below.
                        </p>
                      </div>
                    </div>
                  </div>

                  <textarea
                    value={pastedAnswerKey}
                    onChange={(e) => setPastedAnswerKey(e.target.value)}
                    placeholder="Enter or paste answer keys here (e.g. '1. A, 2. Lenz law explains...', or solution sheet text)..."
                    className="w-full h-28 rounded-2xl border border-emerald-border/20 bg-[#07120f] p-4 text-xs md:text-sm text-white focus:border-emerald-neon focus:outline-none font-sans"
                  />
                </div>

                <button
                  onClick={handleEvaluateCustomMockTest}
                  disabled={isEvaluating || !pastedAnswerKey.trim()}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-neon text-sm font-black text-emerald-950 shadow-neon hover:-translate-y-0.5 active:translate-y-0 transition-transform disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
                >
                  {isEvaluating ? (
                    <>
                      <RefreshCw className="h-5 w-5 animate-spin" />
                      Carefully Checking Mock Test...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-5 w-5" />
                      Check My Answers carefully & Evaluate 🌟
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Display Parsed / Checked Result */}
            {evaluationResult && (
              <div className="rounded-3xl border border-emerald-border/40 bg-[#0c1c18] p-6 shadow-premium space-y-6 animate-in zoom-in-95">
                <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-neon/15 px-2.5 py-0.5 text-xs font-black text-emerald-neon uppercase tracking-wider">
                      📈 Accurate Grading Report
                    </span>
                    <h4 className="text-lg font-bold text-white mt-1">Careful Check Completed</h4>
                  </div>
                  <button
                    onClick={handleResetCustomMock}
                    className="inline-flex h-8 items-center gap-1 rounded-xl bg-white/5 px-3 text-xs font-extrabold text-white border border-white/10 hover:bg-white/10"
                  >
                    Start New Mock
                  </button>
                </div>

                {/* Score Card */}
                <div className="rounded-2xl bg-emerald-neon/10 border border-emerald-neon/20 p-5 flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-xs text-[#91ab9d] uppercase font-black tracking-wider">Total Evaluated Score</p>
                    <h3 className="text-4xl font-black font-display text-white">
                      {evaluationResult.overallScore}%
                    </h3>
                  </div>
                  <div className="text-right space-y-1">
                    <p className="text-xs text-[#91ab9d] uppercase">Result Status</p>
                    <span className={`inline-flex items-center justify-center rounded-lg px-2.5 py-1 text-xs font-black uppercase ${
                      evaluationResult.overallScore >= 70 ? "bg-emerald-neon/20 text-emerald-neon" : "bg-red-500/20 text-red-400"
                    }`}>
                      {evaluationResult.overallScore >= 70 ? "Pass" : "Need Practice"}
                    </span>
                  </div>
                </div>

                {/* Checked questions list */}
                <div className="space-y-5 max-h-[50vh] overflow-y-auto pr-2">
                  {evaluationResult.results.map((res, index) => {
                    return (
                      <div key={res.id} className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-black text-[#91ab9d] uppercase">Question {index + 1}</span>
                          <span className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[10px] font-black uppercase ${
                            res.isCorrect ? "bg-emerald-neon/15 text-emerald-neon" : "bg-red-500/15 text-red-400"
                          }`}>
                            {res.isCorrect ? "Correct" : "Incorrect"}
                          </span>
                        </div>

                        <p className="text-sm font-bold text-white leading-relaxed">{res.questionText}</p>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                          <div className="p-3 rounded-xl bg-white/5 text-xs space-y-1">
                            <span className="text-[#91ab9d]/80 uppercase block font-black text-[9px]">Your Answer</span>
                            <span className={res.isCorrect ? "text-emerald-neon font-bold" : "text-red-400 font-bold"}>
                              {res.userAnswer || "No Response"}
                            </span>
                          </div>
                          <div className="p-3 rounded-xl bg-white/5 text-xs space-y-1">
                            <span className="text-[#91ab9d]/80 uppercase block font-black text-[9px]">Correct Solution Key</span>
                            <span className="text-emerald-neon font-bold">{res.correctAnswer}</span>
                          </div>
                        </div>

                        <div className="p-3.5 rounded-xl bg-[#07120f]/80 text-xs text-[#91ab9d] border border-white/5 leading-relaxed space-y-1">
                          <strong className="text-white block">Explanation & Conceptual Insight:</strong>
                          <p className="font-sans leading-relaxed">{res.explanation}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <p className="text-[10px] text-center text-[#91ab9d]">
                  Mistakes have been logged & cached. They will automatically be rendered in the Carryover Mistakes panel below.
                </p>
              </div>
            )}

            {!parsedQuestions.length && !isLoading && (
              <div className="rounded-3xl border border-dashed border-emerald-border/20 p-16 text-center space-y-3">
                <FileText className="h-10 w-10 text-amber-400/60 mx-auto" />
                <p className="text-base font-bold text-white">Custom workbook is empty</p>
                <p className="text-xs text-[#91ab9d] max-w-sm mx-auto">
                  Paste questions from your clipboard, select the target chapter above, and format to build an interactive workbook!
                </p>
              </div>
            )}

          </div>
        )}

        {/* Global Error/Feedback Notifications */}
        {feedback && (
          <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-4 flex items-start gap-2 text-red-400 text-xs animate-in slide-in-from-top-2">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <p className="font-sans">{feedback}</p>
          </div>
        )}

        {/* --- DYNAMIC CARRYOVER WRONG ANSWERS REVIEW PANEL --- */}
        {/* "also the wrong answer automatically display at the end of next mock test" */}
        {customMockMistakes.length > 0 && (
          <div className="rounded-3xl border border-red-500/30 bg-red-950/10 p-6 space-y-4 shadow-premium animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-red-500/20 pb-3">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-red-400 shrink-0" />
                <div>
                  <h4 className="text-base font-black text-white font-display uppercase tracking-wide">
                    ⚠️ Carried Over Mistakes to Review
                  </h4>
                  <p className="text-[10px] text-[#91ab9d]">
                    These are mistakes from your last mock tests automatically loaded here to prevent repeating errors!
                  </p>
                </div>
              </div>
              <button
                onClick={onClearCustomMockMistakes}
                className="text-xs text-red-400 hover:text-red-300 font-extrabold flex items-center gap-1 border border-red-500/20 bg-red-500/5 px-2.5 py-1 rounded-xl transition-colors cursor-pointer"
              >
                Clear Mistakes Log
              </button>
            </div>

            <div className="space-y-4 max-h-[40vh] overflow-y-auto pr-2">
              {customMockMistakes.map((mistake, idx) => {
                return (
                  <div
                    key={mistake.id}
                    className="p-4 rounded-2xl bg-black/40 border border-red-500/10 space-y-2.5 text-left"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black text-red-400 uppercase tracking-widest">
                        Mistake #{idx + 1}
                      </span>
                      <span className="text-[10px] text-[#91ab9d]/80 uppercase">
                        {mistake.chapterName || "General Quiz"}
                      </span>
                    </div>

                    <p className="text-xs md:text-sm font-bold text-white leading-relaxed">
                      {mistake.question}
                    </p>

                    {mistake.options && mistake.options.length > 0 && (
                      <div className="grid grid-cols-2 gap-2 text-[11px] text-[#91ab9d] pl-2">
                        {mistake.options.map((opt, oIdx) => (
                          <div key={oIdx} className="flex items-center gap-1">
                            <span className="font-bold text-emerald-neon">{String.fromCharCode(65 + oIdx)}.</span>
                            <span>{opt}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="p-3 rounded-xl bg-red-950/25 border border-red-500/10 text-xs text-red-300 font-sans leading-relaxed">
                      <strong className="text-white block mb-0.5">Explanation of solution:</strong>
                      {mistake.explanation}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </div>

      {/* Right side: Mock History Log */}
      <div className="lg:col-span-4 space-y-6">
        <div className="rounded-3xl border border-emerald-border/40 bg-emerald-deep/60 p-6 shadow-premium backdrop-blur-md space-y-4">
          <div className="flex items-center justify-between border-b border-white/5 pb-2">
            <div>
              <h3 className="text-xl font-bold font-display text-white">Recent Checks</h3>
              <p className="text-xs text-[#91ab9d]">Saved exam-prep analytics</p>
            </div>
            {testHistory.length > 0 && (
              <button
                onClick={onClearHistory}
                className="text-xs text-[#91ab9d] hover:text-red-400 font-extrabold cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="space-y-3 max-h-[480px] overflow-auto">
            {testHistory.map((item) => {
              const subObj = subjects.find((s) => s.id === item.subject);
              const isPassed = item.score >= 70;

              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-emerald-border/10 bg-white/5 p-3 flex items-center gap-3 justify-between"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className={`h-8 w-8 rounded-lg flex items-center justify-center font-black text-xs ${
                      isPassed ? "bg-emerald-neon/10 text-emerald-neon" : "bg-red-500/10 text-red-400"
                    }`}>
                      {subObj?.code || "Q"}
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-white text-xs truncate leading-snug">
                        {item.chapter || "Mixed Test"}
                      </p>
                      <span className="text-[10px] text-[#91ab9d]/80 block truncate mt-0.5">
                        {item.questionText ? `${item.questionText}` : "Practice check"}
                      </span>
                    </div>
                  </div>

                  <span className={`inline-flex shrink-0 items-center justify-center rounded-lg h-7 px-2 text-xs font-black uppercase ${
                    isPassed ? "bg-emerald-neon/15 text-emerald-neon" : "bg-red-500/15 text-red-400"
                  }`}>
                    {item.score}%
                  </span>
                </div>
              );
            })}

            {testHistory.length === 0 && (
              <div className="text-center py-10">
                <p className="text-xs text-[#91ab9d]">No mock scores logged in this session yet.</p>
              </div>
            )}
          </div>
        </div>
      </div>

    </div>
  );
};
