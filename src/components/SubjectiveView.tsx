import React, { useState } from "react";
import { Subject, StudentProfile } from "../types";
import { BookOpen, Sparkles, Trophy, CheckCircle2, AlertTriangle, Eye, EyeOff, Save, FileText, Star, ArrowRight, Maximize2, Minimize2 } from "lucide-react";
import { playSound } from "../lib/audio";
import { awardXP } from "../lib/xp";

interface SubjectiveViewProps {
  profile: StudentProfile | null;
  subjects: Subject[];
  chapterMap: Record<string, string[]>;
  onSaveFormula: (subjectId: string, formulaText: string) => void;
  onTestCompleted?: () => void;
}

interface SubjectiveQuestion {
  question: string;
  marks: number;
  keyExpectedKeywords: string[];
  idealGuidelines: string;
}

interface EvaluationResult {
  score: number;
  missedKeywords: string[];
  strengths: string;
  improvementFeedback: string;
  modelAnswer: string;
}

export const SubjectiveView: React.FC<SubjectiveViewProps> = ({
  profile,
  subjects,
  chapterMap,
  onSaveFormula,
  onTestCompleted,
}) => {
  const [selectedSub, setSelectedSub] = useState(subjects[0]?.id || "physics");
  const [selectedChapters, setSelectedChapters] = useState<string[]>([chapterMap[selectedSub]?.[0] || ""]);
  const [isLoading, setIsLoading] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isCooldown, setIsCooldown] = useState(false);
  const triggerCooldown = () => {
    setIsCooldown(true);
    setTimeout(() => setIsCooldown(false), 5000);
  };
  const [isGrading, setIsGrading] = useState(false);
  
  const [activeQuestion, setActiveQuestion] = useState<SubjectiveQuestion | null>(null);
  const [studentAnswer, setStudentAnswer] = useState("");
  const [showGuidelines, setShowGuidelines] = useState(false);
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);
  const [savedToVault, setSavedToVault] = useState(false);

  
  const handleToggleChapter = (ch: string) => {
    setSelectedChapters(prev => prev.includes(ch) ? prev.filter(c => c !== ch) : [...prev, ch]);
  };

  
  const getWordCountStatus = (text: string, marks: number) => {
    const words = text.trim().split(/\s+/).filter(w => w.length > 0).length;
    let min = 0;
    let max = 200;
    
    if (marks <= 2) { min = 20; max = 50; }
    else if (marks === 3) { min = 50; max = 80; }
    else if (marks >= 4) { min = 100; max = 150; }
    
    if (words === 0) return { words, status: "empty", min, max };
    if (words < min) return { words, status: "short", min, max };
    if (words > max) return { words, status: "long", min, max };
    return { words, status: "good", min, max };
  };

  const handleSubjectChange = (subId: string) => {
    setSelectedSub(subId);
    const chapters = chapterMap[subId] || [];
    setSelectedChapters(chapters[0] ? [chapters[0]] : []);
    setActiveQuestion(null);
    setStudentAnswer("");
    setEvaluation(null);
    setSavedToVault(false);
  };

  const handleGenerateQuestion = async () => {
    setIsLoading(true);
    setActiveQuestion(null);
    setStudentAnswer("");
    setEvaluation(null);
    setSavedToVault(false);
    setShowGuidelines(false);

    const subName = subjects.find((s) => s.id === selectedSub)?.name || "Science";

    try {
      const response = await fetch("/api/gemini/subjective-question", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          classLevel: profile?.classLevel || "12",
          board: profile?.board || "CBSE",
          subject: subName,
          chapter: selectedChapters.join(", "),
        }),
      });

      if (!response.ok) throw new Error("Failed to generate question.");
      const data = await response.json();
      setActiveQuestion(data);
    } catch (err) {
      console.error(err);
      console.log("Failed to load subjective question. Please try again!");
    } finally {
      setIsLoading(false);
      triggerCooldown();
    }
  };

  const handleEvaluateAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeQuestion || !studentAnswer.trim() || isGrading) return;

    setIsGrading(true);
    setEvaluation(null);
    setSavedToVault(false);

    const subName = subjects.find((s) => s.id === selectedSub)?.name || "Science";

    try {
      const response = await fetch("/api/gemini/evaluate-answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: activeQuestion.question,
          studentAnswer: studentAnswer.trim(),
          marks: activeQuestion.marks,
          subject: subName,
          chapter: selectedChapters.join(", "),
        }),
      });

      if (!response.ok) throw new Error("Failed to evaluate answer.");
      const data = await response.json();
      setEvaluation(data);
      if (data.score > 0) {
        awardXP(data.score * 10);
        playSound(data.score === activeQuestion.marks ? "correct" : "tick");
      } else {
        playSound("wrong");
      }
      onTestCompleted?.();
    } catch (err) {
      console.error(err);
      console.log("Failed to evaluate answer. Please try again!");
    } finally {
      setIsGrading(false);
      triggerCooldown();
    }
  };

  const handleSaveModelFormula = (text: string) => {
    onSaveFormula(selectedSub, text);
    setSavedToVault(true);
  };

  const currentChapters = chapterMap[selectedSub] || [];

  return (
    <div className={isFullscreen ? "fixed inset-0 z-[100] bg-slate-950 p-6 md:p-12 overflow-y-auto" : "contents"}>
      {isFullscreen && (
        <div className="flex justify-start mb-6 max-w-[1400px] mx-auto">
          <button
            onClick={() => setIsFullscreen(false)}
            className="inline-flex h-10 px-4 items-center justify-center rounded-xl bg-white/5 text-white/70 hover:bg-white/10 hover:text-white transition-colors border border-white/10 font-bold text-xs cursor-pointer gap-2"
          >
            <Minimize2 className="h-4 w-4" /> Exit Fullscreen
          </button>
        </div>
      )}
      <div className={`grid grid-cols-1 lg:grid-cols-12 gap-6 ${isFullscreen ? "max-w-[1400px] mx-auto w-full" : ""}`}>
        
        {/* Left side: Selector controls and subjective question paper stage */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Setup Card */}
          <div className="rounded-3xl border border-white/20 bg-slate-900/60 p-6 shadow-float backdrop-blur-md space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/15 px-3 py-1 text-xs font-black text-blue-400 uppercase tracking-wider">
                  📝 Subjective Answer Practice
                </span>
                <h3 className="text-2xl font-black font-display text-white mt-1">
                  Descriptive Writing Room
                </h3>
                <p className="text-xs text-[#91ab9d]">
                  Write subjective 3/5 mark answers. Gemini will critique keyword alignment and grade your draft against strict Board criteria!
                </p>
              </div>
              {!isFullscreen && (
                <button
                  onClick={() => setIsFullscreen(true)}
                  className="shrink-0 inline-flex h-9 px-3 items-center justify-center rounded-xl bg-white/5 text-white/70 hover:bg-white/10 hover:text-white transition-colors border border-white/10 font-bold text-xs cursor-pointer gap-2"
                >
                  <Maximize2 className="h-4 w-4" /> Full Screen
                </button>
              )}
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
              <label className="text-xs font-bold text-[#91ab9d] uppercase">Target Chapters</label>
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

          <button
            onClick={handleGenerateQuestion}
            disabled={isLoading || isGrading || isCooldown || selectedChapters.length === 0}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-500 text-sm font-black text-blue-950 shadow-neon hover:-translate-y-0.5 active:translate-y-0 transition-transform disabled:opacity-40 cursor-pointer active:scale-95 transition-transform"
          >
            <Sparkles className="h-5 w-5" />
            {isLoading ? "Curating descriptive question..." : isCooldown ? "Cooldown (5s)..." : "Generate Subjective Question"}
          </button>
        </div>

        {/* Loading Spinner */}
        {isLoading && (
          <div className="rounded-3xl border border-white/10/30 bg-white/5 p-12 text-center flex flex-col items-center justify-center space-y-4">
            <div className="animate-spin h-10 w-10 border-2 border-emerald-neon border-t-transparent rounded-full" />
            <div className="space-y-1 max-w-sm">
              <p className="text-base font-bold text-white">Gemini Board Evaluator is formulating a challenge...</p>
              <p className="text-xs text-[#91ab9d]">
                Subjective answers require clear definition, mathematical representation, and critical keywords.
              </p>
            </div>
          </div>
        )}

        {/* Active Question Desk */}
        {activeQuestion && (
          <form onSubmit={handleEvaluateAnswer} className="rounded-3xl border border-white/20 bg-[#0c1c18] p-6 shadow-float space-y-5">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/15 px-2.5 py-0.5 text-xs font-black text-blue-400 uppercase tracking-wider">
                {activeQuestion.marks} Marks Subjective Challenge
              </span>
              <span className="text-xs text-[#91ab9d] font-bold">
                Chapters: {selectedChapters.join(", ")}
              </span>
            </div>

            <div className="space-y-2">
              <span className="text-[#91ab9d] text-[10px] uppercase font-extrabold tracking-widest block">Question Statement</span>
              <h4 className="text-lg md:text-xl font-bold font-display text-white leading-relaxed">
                {activeQuestion.question}
              </h4>
            </div>

            {/* Helper Hints Collapsible */}
            <div className="rounded-xl border border-white/5 bg-white/5 overflow-hidden">
              <button
                type="button"
                onClick={() => setShowGuidelines(!showGuidelines)}
                className="w-full flex items-center justify-between p-3 text-xs font-black text-blue-400 uppercase tracking-wider hover:bg-white/5 transition-colors"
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
                    <strong className="block text-[10px] uppercase font-extrabold text-blue-400 tracking-wider mb-1">Key keywords expected:</strong>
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
              <div className="relative rounded-2xl border border-white/10 overflow-hidden bg-[#faf8f5] text-blue-950 p-6 shadow-inner">
                {/* Visual Ruled paper margins */}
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
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs text-slate-500 italic">
                  {studentAnswer.trim().split(/\s+/).filter(w => w.length > 0).length} words
                </span>
                {activeQuestion && studentAnswer && (
                  (() => {
                    const ws = getWordCountStatus(studentAnswer, activeQuestion.marks);
                    if (ws.status === 'short') {
                      return <span className="text-[10px] font-bold text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-full">Too Short (min {ws.min})</span>;
                    }
                    if (ws.status === 'long') {
                      return <span className="text-[10px] font-bold text-red-500 bg-red-500/10 px-2 py-0.5 rounded-full">Too Long (max {ws.max})</span>;
                    }
                    if (ws.status === 'good') {
                      return <span className="text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full">Perfect Length</span>;
                    }
                    return null;
                  })()
                )}
              </div>
            </div>
            <button
              type="submit"
              disabled={isGrading || isCooldown || !studentAnswer.trim()}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-500 text-sm font-black text-blue-950 shadow-neon hover:-translate-y-0.5 active:translate-y-0 transition-transform disabled:opacity-40 cursor-pointer active:scale-95 transition-transform"
            >
              <Trophy className="h-5 w-5 animate-bounce" />
              {isGrading ? "Grading draft with Board Criteria..." : isCooldown ? "Cooldown (5s)..." : "Submit Answer for Board Grading"}
            </button>
          </form>
        )}

        {/* Placeholder */}
        {!activeQuestion && !isLoading && (
          <div className="rounded-3xl border border-dashed border-white/10 p-16 text-center space-y-3">
            <BookOpen className="h-10 w-10 text-blue-400/60 mx-auto" />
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
          <div className="rounded-3xl border border-white/10/30 bg-white/5 p-12 text-center flex flex-col items-center justify-center space-y-4">
            <div className="animate-spin h-8 w-8 border-2 border-emerald-neon border-t-transparent rounded-full" />
            <p className="text-sm font-bold text-white">Strict Board Examiner reviewing response...</p>
            <p className="text-xs text-[#91ab9d]">
              Evaluating keyword density, definition alignment, technical formulation correctness, and clarity of expressions.
            </p>
          </div>
        )}

        {/* AI Evaluator Result Sheet */}
        {evaluation && activeQuestion && (
          <div className="rounded-3xl border border-white/20 bg-slate-900/60 p-6 shadow-float backdrop-blur-md space-y-5 animate-[pop_0.24s_ease_both]">
            
            <div className="border-b border-white/5 pb-3 text-center space-y-1">
              <span className="text-[10px] font-black uppercase text-[#91ab9d] tracking-widest block">Rigorous Evaluator Marksheet</span>
              <h3 className="text-xl font-bold font-display text-white">Marks Awarded</h3>
              
              <div className="inline-flex items-baseline gap-1 bg-white/5 px-4 py-2 rounded-2xl border border-white/10 mt-1">
                <span className="text-3xl font-black text-blue-400 font-display">{evaluation.score}</span>
                <span className="text-xs text-[#91ab9d]">/ {activeQuestion.marks}</span>
              </div>
            </div>

            {/* Score progress indicator */}
            <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-500 rounded-full"
                style={{ width: `${(evaluation.score / activeQuestion.marks) * 100}%` }}
              />
            </div>

            {/* Missed keywords pill indicators */}
            <div className="space-y-2">
              <p className="text-[10px] uppercase font-black tracking-widest text-[#91ab9d] flex items-center gap-1">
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
                <p className="text-xs text-blue-400 font-bold flex items-center gap-1">
                  <CheckCircle2 className="h-4 w-4" /> Perfect alignment! No key terms were missed.
                </p>
              )}
            </div>

            {/* Strengths and Tips */}
            <div className="space-y-3 text-xs md:text-sm leading-relaxed border-t border-white/5 pt-3">
              <div className="bg-blue-500/5 p-3 rounded-xl border border-emerald-neon/10">
                <span className="text-[10px] uppercase font-extrabold text-blue-400 tracking-wider block mb-1">Response Strengths</span>
                <p className="text-[#91ab9d]">{evaluation.strengths}</p>
              </div>

              <div className="bg-yellow-500/5 p-3 rounded-xl border border-yellow-500/10">
                <span className="text-[10px] uppercase font-extrabold text-yellow-400 tracking-wider block mb-1">Improvement Tips for Full Marks</span>
                <p className="text-[#91ab9d]">{evaluation.improvementFeedback}</p>
              </div>
            </div>

            {/* Flawless Model Answer */}
            <div className="border-t border-white/5 pt-3 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-black uppercase text-blue-400">
                <Star className="h-4 w-4" /> Topper's Model Answer
              </div>
              <div className="rounded-xl border border-white/5 bg-black/40 p-4 font-sans text-xs md:text-sm text-white space-y-2 max-h-[220px] overflow-auto leading-relaxed whitespace-pre-wrap select-text">
                {evaluation.modelAnswer}
              </div>
              
              {/* Copy model answer equations to vault */}
              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => handleSaveModelFormula(`Key concept: ${activeQuestion.question.slice(0, 40)}...`)}
                  disabled={savedToVault}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/10/30 bg-blue-500/5 px-3 text-[11px] font-black uppercase text-blue-400 hover:bg-blue-600/10 transition-colors"
                >
                  <Save className="h-3.5 w-3.5" />
                  {savedToVault ? "Saved in Formula Vault" : "Log question details in Vault"}
                </button>
              </div>
            </div>

          </div>
        )}

        {/* Prompt tips card if no evaluation is active */}
        {!evaluation && !isGrading && (
          <div className="rounded-3xl border border-white/10 bg-slate-900/40 p-6 space-y-4 text-xs md:text-sm text-[#91ab9d] leading-relaxed">
            <h4 className="text-white font-bold text-sm">Subjective Scoring Secrets:</h4>
            <ul className="list-disc pl-4 space-y-2">
              <li><strong>Keyword alignment:</strong> Board paper evaluators scan answers quickly looking for precise technical jargon or key phrases. Failing to include these words will reduce your score, even if your explanation is long!</li>
              <li><strong>Mathematical derivations:</strong> Always clearly state variables, write down core equations, and explicitly specify SI units.</li>
              <li><strong>Visual Diagrams:</strong> Many 5-mark questions require a sketch. Make sure to reference diagrams (e.g., "as shown in fig...") to support descriptions.</li>
            </ul>
          </div>
        )}
      </div>
      </div>
    </div>
  );
};
