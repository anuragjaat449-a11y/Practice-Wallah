import React, { useState, useEffect } from "react";

function useSessionState<T>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [state, setState] = useState<T>(() => {
    try {
      const item = sessionStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      return initialValue;
    }
  });

  useEffect(() => {
    sessionStorage.setItem(key, JSON.stringify(state));
  }, [key, state]);

  return [state, setState];
}
import { Subject, TestRecord, AIQuestion, CustomMockMistake, ErrorLogItem, StudentProfile } from "../types";
import { playSound } from "../lib/audio";
import { awardXP, awardHagguCoins } from "../lib/xp";
import { checkMockTestAccess, AI_FEATURE_COSTS } from "../lib/coinEconomy";
import { Zap, Timer, Coins } from "lucide-react";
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
  BookMarked,
  Maximize2,
  Minimize2
} from "lucide-react";

interface PracticeViewProps {
  profile: StudentProfile | null;
  subjects: Subject[];
  chapterMap: Record<string, string[]>;
  testHistory: TestRecord[];
  onAddTestRecord: (record: Omit<TestRecord, "id">) => void;
  onClearHistory: () => void;
  customMockMistakes: CustomMockMistake[];
  onAddCustomMockMistake: (mistake: Omit<CustomMockMistake, "id" | "timestamp">) => void;
  onClearCustomMockMistakes: () => void;
  onAddError: (error: Omit<ErrorLogItem, "id">) => void;
  onTestCompleted?: () => void;
  onUpdateProfile?: (profile: StudentProfile) => void;
}

export const PracticeView: React.FC<PracticeViewProps> = ({
  profile,
  subjects,
  chapterMap,
  testHistory,
  onAddTestRecord,
  onClearHistory,
  customMockMistakes,
  onAddCustomMockMistake,
  onClearCustomMockMistakes,
  onAddError,
  onTestCompleted,
  onUpdateProfile,
}) => {
  const [activeTab, setActiveTab] = useSessionState<"ai_generated" | "custom_mock">("pv_activeTab", "ai_generated");
  
  // Subject & Chapter Selection (Shared)
  const [selectedSub, setSelectedSub] = useSessionState("pv_selectedSub", subjects[0]?.id || "physics");
  const [selectedChapters, setSelectedChapters] = useSessionState<string[]>("pv_selectedChapters", [chapterMap[selectedSub]?.[0] || ""]);
  const [questionCount, setQuestionCount] = useSessionState<number>("pv_questionCount", 10);
  const [isLoading, setIsLoading] = useState(false);
  const [isCooldown, setIsCooldown] = useState(false);
  const triggerCooldown = () => {
    setIsCooldown(true);
    setTimeout(() => setIsCooldown(false), 5000);
  };
  const [rapidFireMode, setRapidFireMode] = useState(false);
  const [timeLeft, setTimeLeft] = useState(10);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [timeSpent, setTimeSpent] = useState<number[]>([]);
  const timerRef = React.useRef<NodeJS.Timeout | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isFetchingMore, setIsFetchingMore] = useState(false);

  // --- TAB 1: AI Generated Quiz State ---
  const [questions, setQuestions] = useSessionState<AIQuestion[]>("pv_questions", []);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useSessionState("pv_currentQuestionIndex", 0);

  // --- TAB 2: Custom Mock State ---
  const [pastedQuestions, setPastedQuestions] = useSessionState("pv_pastedQuestions", "");
  const [parsedQuestions, setParsedQuestions] = useSessionState<Array<{ id: string; question: string; options: string[] }>>("pv_parsedQuestions", []);
  const [userAnswers, setUserAnswers] = useSessionState<Record<string, string>>("pv_userAnswers", {}); // Mapping question.id -> answer value (string or option text)
  const [pastedAnswerKey, setPastedAnswerKey] = useSessionState("pv_pastedAnswerKey", "");
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evaluationResult, setEvaluationResult] = useSessionState<{
    overallScore: number;
    results: Array<{
      id: string;
      questionText: string;
      userAnswer: string;
      correctAnswer: string;
      isCorrect: boolean;
      explanation: string;
    }>;
  } | null>("pv_evaluationResult", null);

  const handleToggleChapter = (ch: string) => {
    setSelectedChapters(prev => 
      prev.includes(ch) ? prev.filter(c => c !== ch) : [...prev, ch]
    );
  };
  
  const handleSubjectChange = (subId: string) => {
    setSelectedSub(subId);
    const chapters = chapterMap[subId] || [];
    setSelectedChapters(chapters[0] ? [chapters[0]] : []);
  };

  // Call server to generate on-demand custom boards-level MCQs
  const handleGenerateQuestion = async () => {
    // Check free usage limits and coin balance
    const access = checkMockTestAccess(profile);
    if (!access.allowed) {
      setFeedback(access.message || "Insufficient 🐵 Coins for AI Mock Test.");
      playSound("wrong");
      return;
    }

    setIsLoading(true);
    setIsFetchingMore(false);
    setQuestions([]);
    setCurrentQuestionIndex(0);
    setFeedback(null);

    // Apply coin deduction & update usage stats
    if (profile && onUpdateProfile) {
      const currentUsed = profile.aiUsageStats?.mockTestsCount || 0;
      const newCoins = !access.isFree
        ? Math.max(0, (profile.hagguCoins || 0) - access.cost)
        : (profile.hagguCoins || 0);

      onUpdateProfile({
        ...profile,
        hagguCoins: newCoins,
        aiUsageStats: {
          ...profile.aiUsageStats,
          mockTestsCount: currentUsed + 1,
        },
      });
    }

    const subName = subjects.find((s) => s.id === selectedSub)?.name || "Science";
    
    // Get last 50 questions to avoid repeating them
    const previousQuestions = testHistory
      .filter((t) => t.subject === selectedSub && (selectedChapters.includes(t.chapter || "") || selectedChapters.length === 0) && t.questionText)
      .map((t) => t.questionText)
      .slice(-50);

    const initialBatchCount = Math.min(3, questionCount);

    try {
      // First API Call: Fetch initial 3 questions for fast display (~1-2s wait time)
      const response = await fetch("/api/gemini/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          classLevel: profile?.classLevel || "12",
          board: profile?.board || "CBSE",
          subject: subName,
          chapter: selectedChapters.join(", "),
          previousQuestions,
          count: initialBatchCount,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to contact server-side AI.");
      }

      const data = await response.json();
      if (data.questions && data.questions.length > 0) {
        const initialQuestions = data.questions.map((q: any) => ({
          question: q.question,
          options: q.options,
          correctIndex: q.correctIndex,
          explanation: q.explanation,
          subject: selectedSub,
          chapter: selectedChapters.join(", "),
        }));

        setQuestions(initialQuestions);
        setIsLoading(false); // User can immediately begin solving Question 1!

        // If user requested more than 3 questions, fetch remaining in background
        if (questionCount > initialBatchCount) {
          setIsFetchingMore(true);
          const updatedPrevious = [
            ...previousQuestions,
            ...initialQuestions.map((q: any) => q.question)
          ];

          fetch("/api/gemini/quiz", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              classLevel: profile?.classLevel || "12",
              board: profile?.board || "CBSE",
              subject: subName,
              chapter: selectedChapters.join(", "),
              previousQuestions: updatedPrevious,
              count: questionCount - initialBatchCount,
            }),
          })
            .then((res) => res.json())
            .then((moreData) => {
              if (moreData.questions && moreData.questions.length > 0) {
                const moreQuestions = moreData.questions.map((q: any) => ({
                  question: q.question,
                  options: q.options,
                  correctIndex: q.correctIndex,
                  explanation: q.explanation,
                  subject: selectedSub,
                  chapter: selectedChapters.join(", "),
                }));
                setQuestions((prev) => [...prev, ...moreQuestions]);
              }
            })
            .catch((e) => console.error("Error fetching remaining questions in background:", e))
            .finally(() => setIsFetchingMore(false));
        }
      } else {
        throw new Error("No questions returned.");
      }
    } catch (err: any) {
      console.error(err);
      setFeedback("Failed to load questions from Gemini. Please try again!");
      setIsLoading(false);
    } finally {
      triggerCooldown();
    }
  };

  
  const handleSelectOption = (idx: number, isTimeout: boolean = false) => {
    const currentQuestion = questions[currentQuestionIndex];
    if (!currentQuestion || currentQuestion.answeredIndex !== undefined) return;

    if (timerRef.current) clearInterval(timerRef.current);

    const isCorrect = !isTimeout && idx === currentQuestion.correctIndex;
    
    if (isCorrect) {
      playSound("correct");
      const xpEarned = rapidFireMode ? 40 : 20;
      awardXP(xpEarned); 
      awardHagguCoins(3); // +3 Haggu Coins on every right MCQ
    } else {
      playSound("wrong");
    }

    const newQuestions = [...questions];
    newQuestions[currentQuestionIndex] = {
      ...currentQuestion,
      answeredIndex: isTimeout ? -1 : idx,
    };
    setQuestions(newQuestions);

    const allAnswered = newQuestions.every(q => q.answeredIndex !== undefined);
    if (allAnswered) {
      onTestCompleted?.();
      const allCorrect = newQuestions.every(q => q.answeredIndex === q.correctIndex);
      if (allCorrect) {
        awardHagguCoins(50); // +50 Haggu Coins for perfect score (all answers correct)
        playSound("levelUp");
      }
    }

    onAddTestRecord({
      date: new Date().toISOString().slice(0, 10),
      score: isCorrect ? (currentQuestion.usedHint ? 50 : 100) : 0,
      subject: currentQuestion.subject,
      chapter: currentQuestion.chapter,
      questionText: currentQuestion.question,
    });

    if (!isCorrect) {
      onAddCustomMockMistake({
        question: currentQuestion.question,
        options: currentQuestion.options,
        correctIndex: currentQuestion.correctIndex,
        userAnswerIndex: isTimeout ? -1 : idx,
        explanation: currentQuestion.explanation,
        subjectId: selectedSub,
        chapterName: selectedChapters.join(", "),
      });

      onAddError({
        subject: selectedSub,        chapter: selectedChapters.join(", "),
        mistake: `Mock Test Mistake

Question: ${currentQuestion.question}
Your Answer: ${isTimeout ? "Timeout" : currentQuestion.options[idx]}
Correct Answer: ${currentQuestion.options[currentQuestion.correctIndex]}`,
        fix: currentQuestion.explanation,
        status: "Open"
      });
    }

    setTimeout(() => {
      setCurrentQuestionIndex((prev) => {
        if (prev < questions.length - 1) {
          setTimeLeft(10);
          return prev + 1;
        }
        return prev;
      });
    }, 2500);
  };

  React.useEffect(() => {
    const currentQuestion = questions[currentQuestionIndex];
    if (rapidFireMode && currentQuestion && currentQuestion.answeredIndex === undefined) {
      setTimeLeft(10);
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev > 1) {
            playSound("tick");
            return prev - 1;
          }
          return 0;
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [currentQuestionIndex, rapidFireMode, questions]);

  React.useEffect(() => {
    if (rapidFireMode && timeLeft === 0) {
      const currentQuestion = questions[currentQuestionIndex];
      if (currentQuestion && currentQuestion.answeredIndex === undefined) {
        handleSelectOption(-1, true);
      }
    }
  }, [timeLeft, rapidFireMode, currentQuestionIndex, questions]);


  // --- Custom Mock Test Handlers ---
  const handleParseCustomQuestions = async () => {
    if (!pastedQuestions.trim()) {
      setFeedback("Please insert some question paper text first!");
      return;
    }
    setIsLoading(true);
    setFeedback(null);
    setParsedQuestions([]);
    setUserAnswers({});
    setEvaluationResult(null);

    try {
      const response = await fetch("/api/gemini/parse-mock-questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionsText: pastedQuestions, board: profile?.board }),
      });

      if (!response.ok) {
        throw new Error("Failed to parse questions.");
      }

      const data = await response.json();
      if (data.questions && data.questions.length > 0) {
        setParsedQuestions(data.questions);
      } else {
        throw new Error("No questions were extracted. Check your paste format.");
      }
    } catch (err: any) {
      console.error(err);
      setFeedback(err.message || "Failed to parse questions text. Try again!");
    } finally {
      setIsLoading(false);
      triggerCooldown();
    }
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

  const handleEvaluateCustomMockTest = async () => {
    if (!pastedAnswerKey.trim()) {
      setFeedback("Please insert an Answer Key at the end so we can evaluate your test!");
      return;
    }

    setIsEvaluating(true);
    setFeedback(null);

    try {
      const response = await fetch("/api/gemini/evaluate-mock-test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questions: parsedQuestions,
          answers: userAnswers,
          answerKey: pastedAnswerKey,
          board: profile?.board,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to evaluate mock test.");
      }

      const data = await response.json();
      setEvaluationResult(data);

      awardXP(data.overallScore * parsedQuestions.length); // e.g. up to 1000 XP
      onTestCompleted?.();

      const correctCount = data.results.filter((r: any) => r.isCorrect).length;
      if (correctCount > 0) {
        awardHagguCoins(correctCount * 3); // 3 Haggu Coins per correct answer
      }

      if (data.overallScore === 100) {
        awardHagguCoins(50); // 50 Haggu Coins for perfect score (all answers correct)
        playSound("levelUp");
      }

      // Log to Test History
      onAddTestRecord({
        date: new Date().toISOString().slice(0, 10),
        score: data.overallScore,
        subject: selectedSub,
        chapter: selectedChapters.length > 0 ? selectedChapters.join(", ") : "Custom Mock Paper",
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
            chapterName: selectedChapters.length > 0 ? selectedChapters.join(", ") : "Custom Mock Paper",
          });

          onAddError({
            subject: selectedSub,
            chapter: selectedChapters.length > 0 ? selectedChapters.join(", ") : "Custom Mock Paper",
            mistake: `Custom Mock Mistake\n\nQuestion: ${res.questionText}\nYour Answer: ${res.userAnswer}\nCorrect Answer: ${res.correctAnswer}`,
            fix: res.explanation,
            status: "Open"
          });
        }
      });
    } catch (err: any) {
      console.error(err);
      setFeedback(err.message || "Failed to check mock test carefully. Please retry!");
    } finally {
      setIsEvaluating(false);
      triggerCooldown();
    }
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
  const mockAccess = checkMockTestAccess(profile);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* Left side: Main workspace */}
      <div className="lg:col-span-8 space-y-6">
        
        {/* Navigation Tabs */}
        <div className="flex rounded-2xl bg-slate-900/40 border border-white/10 p-1">
          <button
            onClick={() => {
              setActiveTab("ai_generated");
              setFeedback(null);
            }}
            className={`flex-1 py-2.5 text-xs font-black rounded-xl uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === "ai_generated"
                ? "bg-blue-500 text-blue-950 shadow-neon font-extrabold"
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
                ? "bg-blue-500 text-blue-950 shadow-neon font-extrabold"
                : "text-[#91ab9d] hover:text-white"
            }`}
          >
            <FileText className="h-4 w-4" />
            Custom Paste Mock Test
          </button>
        </div>

        {/* --- TAB 1: AI GENERATED MCQS --- */}
        {activeTab === "ai_generated" && (
          <div className="space-y-6">
            <div className="rounded-3xl border border-white/20 bg-slate-900/60 p-6 shadow-float backdrop-blur-md space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-600/10 px-3 py-1 text-xs font-black text-blue-400 uppercase tracking-wider">
                    ✨ Adaptive AI Mock Generator
                  </span>
                  <h3 className="text-2xl font-black font-display text-white mt-1">
                    Test Prep Practice Room
                  </h3>
                  <p className="text-xs text-[#91ab9d]">
                    Target any specific chapter! Gemini will instantly create high-quality board-level MCQs.
                  </p>
                </div>

                {/* AI Mock Test Pricing & Free Limit Status Badge */}
                <div className={`shrink-0 px-3 py-1.5 rounded-2xl border flex items-center gap-2 ${
                  mockAccess.isFree
                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                    : "bg-amber-500/10 border-amber-500/30 text-amber-300"
                }`}>
                  <Coins className="w-4 h-4 text-amber-400 shrink-0" />
                  <div className="text-[11px] leading-tight">
                    <span className="font-black block">
                      {mockAccess.isFree
                        ? `🎁 ${mockAccess.freeUsesRemaining}/5 Free Uses Left`
                        : "💎 Cost: 50 🐵 Coins"}
                    </span>
                    <span className="text-[10px] opacity-75">
                      Coins: {profile?.hagguCoins || 0}
                    </span>
                  </div>
                </div>
              </div>

              {feedback && (
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-2.5 text-xs text-amber-200">
                  <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p>{feedback}</p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#91ab9d] uppercase">Target Subject</label>
                  <select
                    value={selectedSub}
                    onChange={(e) => handleSubjectChange(e.target.value)}
                    className="h-11 w-full rounded-xl border border-white/10 bg-[#07120f] px-3 text-sm text-white focus:border-emerald-neon focus:outline-none"
                  >
                    {subjects.map((sub) => (
                      <option key={sub.id} value={sub.id}>
                        {sub.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#91ab9d] uppercase">Target Chapters / Topics</label>
                  <div className="h-32 overflow-y-auto rounded-xl border border-white/10 bg-[#07120f] p-2 space-y-1 custom-scrollbar">
                    {currentChapters.map((ch) => (
                      <label key={ch} className="flex items-center gap-2 text-sm text-white hover:bg-white/5 p-1 rounded cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedChapters.includes(ch)}
                          onChange={() => handleToggleChapter(ch)}
                          className="w-4 h-4 rounded border-white/20 bg-black/50 text-blue-500 focus:ring-blue-500/50"
                        />
                        <span className="truncate">{ch}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 mb-4">
                  <button 
                    onClick={() => setRapidFireMode(!rapidFireMode)}
                    className={`inline-flex h-9 items-center gap-2 rounded-xl px-4 text-xs font-bold border transition-colors ${rapidFireMode ? 'bg-amber-500/20 border-amber-500/50 text-amber-400' : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10'}`}
                  >
                    <Zap className="w-4 h-4" /> Rapid Fire (10s, 2x XP)
                  </button>
                </div>
                <button
                  onClick={handleGenerateQuestion}
                disabled={isLoading || isCooldown || selectedChapters.length === 0}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-500 text-sm font-black text-blue-950 shadow-neon hover:-translate-y-0.5 active:translate-y-0 transition-transform disabled:opacity-40 disabled:pointer-events-none cursor-pointer active:scale-95 transition-transform"
              >
                <Sparkles className="h-5 w-5" />
                {isLoading ? "Generating with Gemini..." : isCooldown ? "Cooldown (5s)..." : "Generate Custom Board MCQs"}
              </button>
            </div>

            {/* Display loading screen */}
            {isLoading && (
              <div className="rounded-3xl border border-white/10/30 bg-white/5 p-12 text-center flex flex-col items-center justify-center space-y-4">
                <div className="relative flex h-14 w-14 items-center justify-center">
                  <div className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-500 opacity-75"></div>
                  <div className="relative inline-flex rounded-full h-10 w-10 bg-blue-500/30 border border-emerald-neon flex items-center justify-center">
                    <Sparkles className="h-5 w-5 text-blue-400" />
                  </div>
                </div>
                <div className="space-y-1.5 max-w-sm">
                  <p className="text-base font-bold text-white">Gemini is creating a custom question...</p>
                  <p className="text-xs text-[#91ab9d] leading-relaxed">
                    "Active testing is 150% more efficient for recall compared to rereading notes passively."
                  </p>
                </div>
              </div>
            )}

            {/* Display active question card */}
            {currentQuestion && (
              <div className={isFullscreen ? "fixed inset-0 z-[100] bg-slate-950 p-6 md:p-12 overflow-y-auto flex flex-col space-y-6" : "space-y-6"}>
                <div className={`flex items-center gap-2 justify-center flex-wrap px-4 ${isFullscreen ? "max-w-4xl mx-auto w-full" : ""}`}>
                  <button
                    onClick={() => setIsFullscreen(!isFullscreen)}
                    className="mr-auto inline-flex h-10 px-4 items-center justify-center rounded-xl bg-white/5 text-white/70 hover:bg-white/10 hover:text-white transition-colors border border-white/10 font-bold text-xs cursor-pointer gap-2"
                    title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
                  >
                    {isFullscreen ? <><Minimize2 className="h-4 w-4" /> Exit Fullscreen</> : <><Maximize2 className="h-4 w-4" /> Full Screen</>}
                  </button>
                  
                  {questions.map((q, idx) => {
                    const isAnswered = q.answeredIndex !== undefined;
                    const isCorrect = q.answeredIndex === q.correctIndex;
                    let statusColor = "bg-white/10 text-white/50 border-white/5 hover:bg-white/20";
                    
                    if (isAnswered) {
                       if (isCorrect) {
                         statusColor = "bg-blue-600/20 text-blue-400 border-blue-500/30";
                       } else {
                         statusColor = "bg-red-500/20 text-red-400 border-red-500/30";
                       }
                    } else if (idx === currentQuestionIndex) {
                       statusColor = "bg-white/20 text-white border-blue-400 ring-2 ring-blue-500/50 ring-offset-1 ring-offset-slate-900";
                    }
              
                    return (
                      <button 
                        key={idx} 
                        onClick={() => setCurrentQuestionIndex(idx)} 
                        className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-xs font-bold border transition-all cursor-pointer ${statusColor}`}
                      >
                        {isAnswered ? (isCorrect ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />) : idx + 1}
                      </button>
                    );
                  })}
                  <div className="ml-auto w-[124px] hidden md:block"></div> {/* Spacer for symmetry */}
                </div>

                <div className={`rounded-3xl border border-white/20 bg-[#0c1c18] p-6 shadow-float space-y-5 animate-in fade-in zoom-in-95 ${isFullscreen ? "max-w-4xl mx-auto w-full flex-1" : ""}`}>
                  <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <span className="inline-flex items-center gap-1 rounded-full bg-blue-600/10 px-2.5 py-0.5 text-xs font-black text-blue-400 uppercase tracking-wider">
                    {subjects.find((s) => s.id === currentQuestion.subject)?.name} · Topic Quiz
                  </span>
                  <span className="text-xs text-[#91ab9d] font-bold">
                    Question {currentQuestionIndex + 1} of {questions.length}
                  </span>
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

                    let optStyle = "border-white/5 bg-white/5 hover:bg-white/10 text-white";
                    let icon = null;

                    if (hasAnswered) {
                      if (isCorrectOption) {
                        optStyle = "border-emerald-neon bg-blue-600/10 text-blue-400 font-black";
                        icon = <CheckCircle2 className="h-5 w-5 text-blue-400" />;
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
                          <strong className="mr-1.5 font-display text-blue-400">{String.fromCharCode(65 + idx)}.</strong>
                          {option}
                        </span>
                        {icon}
                      </button>
                    );
                  })}
                </div>

                {/* Explanations section */}
                {currentQuestion.answeredIndex !== undefined && (
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-black uppercase text-blue-400">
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
                            className="inline-flex h-8 items-center gap-1 rounded-xl bg-blue-600/10 px-3 text-xs font-extrabold text-blue-400 border border-emerald-neon/20 hover:bg-blue-500/25 transition-colors"
                          >
                            Next Question
                          </button>
                        ) : (
                          <div className="flex gap-2">
                            <button
                              onClick={() => { setQuestions([]); setCurrentQuestionIndex(0); setFeedback(null); }}
                              className="inline-flex h-8 items-center gap-1 rounded-xl bg-red-600/10 px-3 text-xs font-extrabold text-red-400 border border-red-500/20 hover:bg-red-500/25 transition-colors"
                            >
                              Clear Quiz
                            </button>
                            <button
                              onClick={handleGenerateQuestion}
                              className="inline-flex h-8 items-center gap-1 rounded-xl bg-blue-600/10 px-3 text-xs font-extrabold text-blue-400 border border-emerald-neon/20 hover:bg-blue-500/25 transition-colors active:scale-95 transition-transform"
                            >
                              <RefreshCw className="h-3 w-3 animate-spin" /> Generate New Set
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
              </div>
            )}

            {!currentQuestion && !isLoading && (
              <div className="rounded-3xl border border-dashed border-white/10 p-16 text-center space-y-3">
                <BookOpen className="h-10 w-10 text-blue-400/60 mx-auto" />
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
              <div className="rounded-3xl border border-white/20 bg-slate-900/60 p-6 shadow-float backdrop-blur-md space-y-4 animate-in fade-in">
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
                      className="h-11 w-full rounded-xl border border-white/10 bg-[#07120f] px-3 text-sm text-white focus:border-emerald-neon focus:outline-none"
                    >
                      {subjects.map((sub) => (
                        <option key={sub.id} value={sub.id}>
                          {sub.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#91ab9d] uppercase">Target Chapters / Topics</label>
                    <div className="h-32 overflow-y-auto rounded-xl border border-white/10 bg-[#07120f] p-2 space-y-1 custom-scrollbar">
                      {currentChapters.map((ch) => (
                        <label key={ch} className="flex items-center gap-2 text-sm text-white hover:bg-white/5 p-1 rounded cursor-pointer">
                          <input
                            type="checkbox"
                            checked={selectedChapters.includes(ch)}
                            onChange={() => handleToggleChapter(ch)}
                            className="w-4 h-4 rounded border-white/20 bg-black/50 text-blue-500 focus:ring-blue-500/50"
                          />
                          <span className="truncate">{ch}</span>
                        </label>
                      ))}
                    </div>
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
                      className="text-[10px] text-blue-400 hover:underline flex items-center gap-1"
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
                    className="w-full h-44 rounded-2xl border border-white/10 bg-[#07120f] p-4 text-sm text-white focus:border-emerald-neon focus:outline-none font-sans resize-y"
                  />
                </div>

                <button
                  onClick={handleParseCustomQuestions}
                  disabled={isLoading || isCooldown || !pastedQuestions.trim()}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-amber-400 text-sm font-black text-amber-950 shadow-md hover:-translate-y-0.5 active:translate-y-0 transition-transform disabled:opacity-40 disabled:pointer-events-none cursor-pointer active:scale-95 transition-transform"
                >
                  <Sparkles className="h-5 w-5" />
                  {isLoading ? "AI Formatting Paper..." : isCooldown ? "Cooldown (5s)..." : "Format Questions & Start Test"}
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
              <div className="rounded-3xl border border-white/20 bg-[#0c1c18] p-6 shadow-float space-y-6 animate-in zoom-in-95">
                <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/15 px-2.5 py-0.5 text-xs font-black text-amber-400 uppercase tracking-wider">
                      📝 Custom Active Workbook
                    </span>
                    <h4 className="text-lg font-bold text-white mt-1">Answer Your Questions</h4>
                  </div>
                  <button
                    onClick={handleResetCustomMock}
                    className="text-xs text-[#91ab9d] hover:text-red-400 active:scale-95 transition-transform"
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
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-blue-600/10 text-xs font-black text-blue-400 border border-emerald-neon/20">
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
                                      ? "border-emerald-neon bg-blue-600/10 text-blue-400 font-black"
                                      : "border-white/5 bg-white/5 hover:bg-white/10 text-white/80"
                                  }`}
                                >
                                  <span>
                                    <strong className="mr-1.5 text-blue-400">{String.fromCharCode(65 + optIdx)}.</strong>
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
                              className="w-full h-20 rounded-xl border border-white/10 bg-[#07120f] p-3 text-xs md:text-sm text-white focus:border-emerald-neon focus:outline-none font-sans resize-y"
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
                    className="w-full h-28 rounded-2xl border border-white/10 bg-[#07120f] p-4 text-xs md:text-sm text-white focus:border-emerald-neon focus:outline-none font-sans"
                  />
                </div>

                <button
                  onClick={handleEvaluateCustomMockTest}
                  disabled={isEvaluating || isCooldown || !pastedAnswerKey.trim()}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-500 text-sm font-black text-blue-950 shadow-neon hover:-translate-y-0.5 active:translate-y-0 transition-transform disabled:opacity-40 disabled:pointer-events-none cursor-pointer active:scale-95 transition-transform"
                >
                  {isEvaluating ? (
                    <>
                      <RefreshCw className="h-5 w-5 animate-spin" />
                      Carefully Checking Mock Test...
                    </>
                  ) : isCooldown ? (
                    "Cooldown (5s)..."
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
              <div className="rounded-3xl border border-white/20 bg-[#0c1c18] p-6 shadow-float space-y-6 animate-in zoom-in-95">
                <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-blue-600/10 px-2.5 py-0.5 text-xs font-black text-blue-400 uppercase tracking-wider">
                      📈 Accurate Grading Report
                    </span>
                    <h4 className="text-lg font-bold text-white mt-1">Careful Check Completed</h4>
                  </div>
                  <button
                    onClick={handleResetCustomMock}
                    className="inline-flex h-8 items-center gap-1 rounded-xl bg-white/5 px-3 text-xs font-extrabold text-white border border-white/10 hover:bg-white/10 active:scale-95 transition-transform"
                  >
                    Start New Mock
                  </button>
                </div>

                {/* Score Card */}
                <div className="rounded-2xl bg-blue-600/10 border border-emerald-neon/20 p-5 flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-xs text-[#91ab9d] uppercase font-black tracking-wider">Total Evaluated Score</p>
                    <h3 className="text-4xl font-black font-display text-white">
                      {evaluationResult.overallScore}%
                    </h3>
                  </div>
                  <div className="text-right space-y-1">
                    <p className="text-xs text-[#91ab9d] uppercase">Result Status</p>
                    <span className={`inline-flex items-center justify-center rounded-lg px-2.5 py-1 text-xs font-black uppercase ${
                      evaluationResult.overallScore >= 70 ? "bg-blue-600/20 text-blue-400" : "bg-red-500/20 text-red-400"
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
                            res.isCorrect ? "bg-blue-600/10 text-blue-400" : "bg-red-500/15 text-red-400"
                          }`}>
                            {res.isCorrect ? "Correct" : "Incorrect"}
                          </span>
                        </div>

                        <p className="text-sm font-bold text-white leading-relaxed">{res.questionText}</p>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                          <div className="p-3 rounded-xl bg-white/5 text-xs space-y-1">
                            <span className="text-[#91ab9d]/80 uppercase block font-black text-[9px]">Your Answer</span>
                            <span className={res.isCorrect ? "text-blue-400 font-bold" : "text-red-400 font-bold"}>
                              {res.userAnswer || "No Response"}
                            </span>
                          </div>
                          <div className="p-3 rounded-xl bg-white/5 text-xs space-y-1">
                            <span className="text-[#91ab9d]/80 uppercase block font-black text-[9px]">Correct Solution Key</span>
                            <span className="text-blue-400 font-bold">{res.correctAnswer}</span>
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
              <div className="rounded-3xl border border-dashed border-white/10 p-16 text-center space-y-3">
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
          <div className="rounded-3xl border border-red-500/30 bg-red-950/10 p-6 space-y-4 shadow-float animate-in fade-in zoom-in-95">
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
                className="text-xs text-red-400 hover:text-red-300 font-extrabold flex items-center gap-1 border border-red-500/20 bg-red-500/5 px-2.5 py-1 rounded-xl transition-colors cursor-pointer active:scale-95 transition-transform"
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
                            <span className="font-bold text-blue-400">{String.fromCharCode(65 + oIdx)}.</span>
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
        <div className="rounded-3xl border border-white/20 bg-slate-900/60 p-6 shadow-float backdrop-blur-md space-y-4">
          <div className="flex items-center justify-between border-b border-white/5 pb-2">
            <div>
              <h3 className="text-xl font-bold font-display text-white">Recent Checks</h3>
              <p className="text-xs text-[#91ab9d]">Saved exam-prep analytics</p>
            </div>
            {testHistory.length > 0 && (
              <button
                onClick={onClearHistory}
                className="text-xs text-[#91ab9d] hover:text-red-400 font-extrabold cursor-pointer active:scale-95 transition-transform"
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
                  className="rounded-2xl border border-white/5 bg-white/5 p-3 flex items-center gap-3 justify-between"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className={`h-8 w-8 rounded-lg flex items-center justify-center font-black text-xs ${
                      isPassed ? "bg-blue-600/10 text-blue-400" : "bg-red-500/10 text-red-400"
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
                    isPassed ? "bg-blue-600/10 text-blue-400" : "bg-red-500/15 text-red-400"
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
