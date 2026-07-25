import React, { useState } from "react";
import { Subject } from "../types";
import { BookOpen, Sparkles, Trophy, CheckCircle2, AlertTriangle, Eye, EyeOff, Save, FileText, Star, ArrowRight } from "lucide-react";

interface SubjectiveViewProps {
  subjects: Subject[];
  chapterMap: Record<string, string[]>;
  onSaveFormula: (subjectId: string, formulaText: string) => void;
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
  subjects,
  chapterMap,
  onSaveFormula,
}) => {
  const [selectedSub, setSelectedSub] = useState(subjects[0]?.id || "physics");
  const [selectedCh, setSelectedCh] = useState(chapterMap[selectedSub]?.[0] || "");
  const [isLoading, setIsLoading] = useState(false);
  const [isGrading, setIsGrading] = useState(false);
  
  const [activeQuestion, setActiveQuestion] = useState<SubjectiveQuestion | null>(null);
  const [studentAnswer, setStudentAnswer] = useState("");
  const [showGuidelines, setShowGuidelines] = useState(false);
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);
  const [savedToVault, setSavedToVault] = useState(false);

  const handleSubjectChange = (subId: string) => {
    setSelectedSub(subId);
    const chapters = chapterMap[subId] || [];
    setSelectedCh(chapters[0] || "");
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
          classLevel: "12",
          board: "CBSE",
          subject: subName,
          chapter: selectedCh,
        }),
      });

      if (!response.ok) throw new Error("Failed to generate question.");
      const data = await response.json();
      setActiveQuestion(data);
    } catch (err) {
      console.error(err);
      alert("Failed to load subjective question. Please try again!");
    } finally {
      setIsLoading(false);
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
          chapter: selectedCh,
        }),
      });

      if (!response.ok) throw new Error("Failed to evaluate answer.");
      const data = await response.json();
      setEvaluation(data);
    } catch (err) {
      console.error(err);
      alert("Failed to evaluate answer. Please try again!");
    } finally {
      setIsGrading(false);
    }
  };

  const handleSaveModelFormula = (text: string) => {
    onSaveFormula(selectedSub, text);
    setSavedToVault(true);
  };

  const currentChapters = chapterMap[selectedSub] || [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* Left side: Selector controls and subjective question paper stage */}
      <div className="lg:col-span-7 space-y-6">
        
        {/* Setup Card */}
        <div className="rounded-3xl border border-emerald-border/40 bg-emerald-deep/60 p-6 shadow-premium backdrop-blur-md space-y-4">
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

          <button
            onClick={handleGenerateQuestion}
            disabled={isLoading || isGrading || !selectedCh}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-neon text-sm font-black text-emerald-950 shadow-neon hover:-translate-y-0.5 active:translate-y-0 transition-transform disabled:opacity-40 cursor-pointer"
          >
            <Sparkles className="h-5 w-5" />
            {isLoading ? "Curating descriptive question..." : "Generate Subjective Question"}
          </button>
        </div>

        {/* Loading Spinner */}
        {isLoading && (
          <div className="rounded-3xl border border-emerald-border/30 bg-white/5 p-12 text-center flex flex-col items-center justify-center space-y-4">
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
          <form onSubmit={handleEvaluateAnswer} className="rounded-3xl border border-emerald-border/40 bg-[#0c1c18] p-6 shadow-premium space-y-5">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/15 px-2.5 py-0.5 text-xs font-black text-blue-400 uppercase tracking-wider">
                {activeQuestion.marks} Marks Subjective Challenge
              </span>
              <span className="text-xs text-[#91ab9d] font-bold">
                Chapter: {selectedCh}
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
            </div>

            <button
              type="submit"
              disabled={isGrading || !studentAnswer.trim()}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-neon text-sm font-black text-emerald-950 shadow-neon hover:-translate-y-0.5 active:translate-y-0 transition-transform disabled:opacity-40 cursor-pointer"
            >
              <Trophy className="h-5 w-5 animate-bounce" />
              {isGrading ? "Grading draft with Board Criteria..." : "Submit Answer for Board Grading"}
            </button>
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
            <p className="text-sm font-bold text-white">Strict Board Examiner reviewing response...</p>
            <p className="text-xs text-[#91ab9d]">
              Evaluating keyword density, definition alignment, technical formulation correctness, and clarity of expressions.
            </p>
          </div>
        )}

        {/* AI Evaluator Result Sheet */}
        {evaluation && activeQuestion && (
          <div className="rounded-3xl border border-emerald-border/40 bg-emerald-deep/60 p-6 shadow-premium backdrop-blur-md space-y-5 animate-[pop_0.24s_ease_both]">
            
            <div className="border-b border-white/5 pb-3 text-center space-y-1">
              <span className="text-[10px] font-black uppercase text-[#91ab9d] tracking-widest block">Rigorous Evaluator Marksheet</span>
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
                <p className="text-xs text-emerald-neon font-bold flex items-center gap-1">
                  <CheckCircle2 className="h-4 w-4" /> Perfect alignment! No key terms were missed.
                </p>
              )}
            </div>

            {/* Strengths and Tips */}
            <div className="space-y-3 text-xs md:text-sm leading-relaxed border-t border-white/5 pt-3">
              <div className="bg-emerald-neon/5 p-3 rounded-xl border border-emerald-neon/10">
                <span className="text-[10px] uppercase font-extrabold text-emerald-neon tracking-wider block mb-1">Response Strengths</span>
                <p className="text-[#91ab9d]">{evaluation.strengths}</p>
              </div>

              <div className="bg-yellow-500/5 p-3 rounded-xl border border-yellow-500/10">
                <span className="text-[10px] uppercase font-extrabold text-yellow-400 tracking-wider block mb-1">Improvement Tips for Full Marks</span>
                <p className="text-[#91ab9d]">{evaluation.improvementFeedback}</p>
              </div>
            </div>

            {/* Flawless Model Answer */}
            <div className="border-t border-white/5 pt-3 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-black uppercase text-emerald-neon">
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
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-emerald-border/30 bg-emerald-neon/5 px-3 text-[11px] font-black uppercase text-emerald-neon hover:bg-emerald-neon/10 transition-colors"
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
          <div className="rounded-3xl border border-emerald-border/20 bg-emerald-deep/40 p-6 space-y-4 text-xs md:text-sm text-[#91ab9d] leading-relaxed">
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
  );
};
