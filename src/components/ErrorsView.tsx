import React, { useState } from "react";
import { Subject, ErrorLogItem, Flashcard } from "../types";
import { AlertTriangle, Sparkles, CheckCircle2, ShieldAlert, Plus, Trash2, Check, Copy } from "lucide-react";

interface ErrorsViewProps {
  subjects: Subject[];
  errors: ErrorLogItem[];
  onAddError: (item: Omit<ErrorLogItem, "id" | "status">) => void;
  onUpdateErrorStatus: (id: string, status: "Open" | "Fixed") => void;
  onDeleteError: (id: string) => void;
  onSaveFormula: (subjectId: string, formulaText: string) => void;
  onSaveFlashcard: (card: Omit<Flashcard, "id">) => void;
}

export const ErrorsView: React.FC<ErrorsViewProps> = ({
  subjects,
  errors,
  onAddError,
  onUpdateErrorStatus,
  onDeleteError,
  onSaveFormula,
  onSaveFlashcard,
}) => {
  const [subject, setSubject] = useState(subjects[0]?.id || "physics");
  const [chapter, setChapter] = useState("");
  const [mistake, setMistake] = useState("");
  const [fix, setFix] = useState("");

  // Track analyzer loading state by mistake item ID
  const [analyzingId, setAnalyzingId] = useState<string | null>(null);
  // Temporary storage of active AI analysis results (so users can interact)
  const [aiAnalysisResults, setAiAnalysisResults] = useState<Record<string, ErrorLogItem["aiAnalysis"]>>({});

  const handleAddError = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chapter.trim() || !mistake.trim() || !fix.trim()) return;
    onAddError({
      subject,
      chapter: chapter.trim(),
      mistake: mistake.trim(),
      fix: fix.trim()
    });
    setChapter("");
    setMistake("");
    setFix("");
  };

  // Connects with server-side /api/gemini/explain-mistake to explain and suggest cards
  const handleAnalyzeMistake = async (item: ErrorLogItem) => {
    setAnalyzingId(item.id);

    try {
      const response = await fetch("/api/gemini/explain-mistake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mistake: item.mistake,
          correctFix: item.fix,
          subject: subjects.find((s) => s.id === item.subject)?.name || "Science",
          chapter: item.chapter,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to get response from AI Tutor.");
      }

      const data = await response.json();
      setAiAnalysisResults((prev) => ({
        ...prev,
        [item.id]: {
          explanation: data.explanation,
          memoryHack: data.memoryHack,
          suggestedVaultFormula: data.suggestedVaultFormula,
          suggestedFlashcard: data.suggestedFlashcard,
        },
      }));
    } catch (err: any) {
      console.error(err);
      alert("AI Analysis failed. Please try again later!");
    } finally {
      setAnalyzingId(null);
    }
  };

  const [savedVaults, setSavedVaults] = useState<Record<string, boolean>>({});
  const [savedFlashes, setSavedFlashes] = useState<Record<string, boolean>>({});

  const handleSaveToVault = (itemId: string, subjectId: string, formulaText: string) => {
    onSaveFormula(subjectId, formulaText);
    setSavedVaults((prev) => ({ ...prev, [itemId]: true }));
  };

  const handleSaveToFlash = (itemId: string, subjectId: string, front: string, back: string) => {
    onSaveFlashcard({
      subject: subjectId,
      front,
      back,
      known: 0,
    });
    setSavedFlashes((prev) => ({ ...prev, [itemId]: true }));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* Left side: Log mistakes */}
      <div className="lg:col-span-5 space-y-6">
        <div className="rounded-3xl border border-emerald-border/40 bg-emerald-deep/60 p-6 shadow-premium backdrop-blur-md space-y-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500/15 px-3 py-1 text-xs font-black text-red-400 uppercase tracking-wider">
              🛑 Error Logging Method
            </span>
            <h3 className="text-xl font-bold font-display text-white mt-1">Add to Error Log</h3>
            <p className="text-xs text-[#91ab9d]">
              Convert quiz mistakes or test errors into valuable lessons
            </p>
          </div>

          <form onSubmit={handleAddError} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-[#91ab9d] uppercase">Subject</label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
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
              <label className="text-xs font-bold text-[#91ab9d] uppercase">Chapter / Topic</label>
              <input
                type="text"
                placeholder="e.g. Current Electricity (vd drift velocity)"
                value={chapter}
                onChange={(e) => setChapter(e.target.value)}
                className="h-11 w-full rounded-xl border border-emerald-border/20 bg-[#07120f] px-3 text-sm text-white focus:border-emerald-neon focus:outline-none placeholder-white/30"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-[#91ab9d] uppercase">Mistake description</label>
              <textarea
                placeholder="What exactly went wrong? State your incorrect steps."
                value={mistake}
                onChange={(e) => setMistake(e.target.value)}
                rows={2}
                className="w-full rounded-xl border border-emerald-border/20 bg-[#07120f] p-3 text-sm text-white focus:border-emerald-neon focus:outline-none placeholder-white/30 resize-none"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-[#91ab9d] uppercase">Correct method / Key Fix</label>
              <textarea
                placeholder="Write the correct formula, equation, or board-exam keyword."
                value={fix}
                onChange={(e) => setFix(e.target.value)}
                rows={2}
                className="w-full rounded-xl border border-emerald-border/20 bg-[#07120f] p-3 text-sm text-white focus:border-emerald-neon focus:outline-none placeholder-white/30 resize-none"
                required
              />
            </div>

            <button
              type="submit"
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-neon text-sm font-black text-emerald-950 shadow-neon hover:-translate-y-0.5 active:translate-y-0 transition-transform cursor-pointer"
            >
              <Plus className="h-5 w-5" />
              Save to Error Log
            </button>
          </form>
        </div>
      </div>

      {/* Right side: Mistake Log listing */}
      <div className="lg:col-span-7 space-y-6">
        <div className="rounded-3xl border border-emerald-border/40 bg-emerald-deep/60 p-6 shadow-premium backdrop-blur-md space-y-4">
          <div>
            <h3 className="text-xl font-bold font-display text-white">Logged Mistakes</h3>
            <p className="text-xs text-[#91ab9d]">
              Review unresolved open errors. Trigger AI analysis for study helpers.
            </p>
          </div>

          <div className="space-y-4 max-h-[580px] overflow-auto">
            {errors.map((item) => {
              const subObj = subjects.find((s) => s.id === item.subject);
              const isActiveAnalysis = analyzingId === item.id;
              const aiData = aiAnalysisResults[item.id] || item.aiAnalysis;

              const statusColor = item.status === "Fixed"
                ? "border-emerald-neon/20 bg-emerald-neon/5"
                : "border-red-500/20 bg-red-500/5";

              return (
                <div
                  key={item.id}
                  className={`rounded-2xl border p-4 space-y-4 transition-all ${statusColor}`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex gap-3">
                      <div className="h-10 w-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center font-black text-xs shrink-0 text-[#91ab9d]">
                        {subObj?.code || "!"}
                      </div>
                      <div>
                        <span className="text-xs font-black uppercase text-[#91ab9d] tracking-wider block">
                          {subObj?.name} · {item.chapter}
                        </span>
                        <h4 className="font-bold text-white text-base leading-snug mt-0.5">
                          {item.mistake}
                        </h4>
                        <p className="text-xs text-emerald-neon font-semibold mt-1">
                          Fix: {item.fix}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => onDeleteError(item.id)}
                      className="text-[#91ab9d] hover:text-red-400 p-1 rounded-lg"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Status switches & AI Action */}
                  <div className="pt-2 border-t border-white/5 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-1 bg-white/5 p-0.5 rounded-xl border border-white/10">
                      {(["Open", "Fixed"] as const).map((status) => (
                        <button
                          key={status}
                          onClick={() => onUpdateErrorStatus(item.id, status)}
                          className={`rounded-lg px-3 py-1 text-xs font-bold transition-all ${
                            item.status === status
                              ? "bg-emerald-neon text-emerald-950 font-black shadow-sm"
                              : "text-white/60 hover:text-white"
                          }`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>

                    {/* Trigger server side Gemini review of specific mistake */}
                    <button
                      onClick={() => handleAnalyzeMistake(item)}
                      disabled={isActiveAnalysis}
                      className="inline-flex h-8 items-center gap-1.5 rounded-xl bg-emerald-neon/15 px-3 py-1 text-xs font-black text-emerald-neon border border-emerald-neon/30 hover:bg-emerald-neon/25 transition-colors cursor-pointer"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      {isActiveAnalysis ? "Analyzing with AI..." : "Analyze with AI"}
                    </button>
                  </div>

                  {/* Display detailed AI Mistake analysis results */}
                  {aiData && (
                    <div className="rounded-xl border border-emerald-border/20 bg-emerald-deep p-4 space-y-3 text-xs md:text-sm shadow-sm animate-[pop_0.24s_ease_both]">
                      <div className="flex items-center gap-1.5 text-xs font-black uppercase text-emerald-neon">
                        <Sparkles className="h-4 w-4" /> Gemini Tutor Analysis
                      </div>

                      <div className="space-y-1.5 leading-relaxed text-[#91ab9d]">
                        <p><strong>Core Concept:</strong> {aiData.explanation}</p>
                        <p className="text-yellow-400 bg-yellow-500/5 p-2 rounded-lg border border-yellow-500/20">
                          <strong>Memory Hack:</strong> {aiData.memoryHack}
                        </p>
                      </div>

                      {/* AI suggestions actions */}
                      <div className="pt-3 border-t border-white/5 grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <button
                          onClick={() => handleSaveToVault(item.id, item.subject, aiData.suggestedVaultFormula)}
                          disabled={savedVaults[item.id]}
                          className="flex h-8 items-center justify-center gap-1.5 rounded-lg border border-emerald-border/30 bg-emerald-neon/5 text-[11px] font-black uppercase text-emerald-neon hover:bg-emerald-neon/10 transition-colors"
                        >
                          {savedVaults[item.id] ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                          {savedVaults[item.id] ? "Saved in Vault" : "Save suggested Formula"}
                        </button>

                        <button
                          onClick={() => handleSaveToFlash(item.id, item.subject, aiData.suggestedFlashcard.front, aiData.suggestedFlashcard.back)}
                          disabled={savedFlashes[item.id]}
                          className="flex h-8 items-center justify-center gap-1.5 rounded-lg border border-blue-500/30 bg-blue-500/5 text-[11px] font-black uppercase text-blue-400 hover:bg-blue-500/10 transition-colors"
                        >
                          {savedFlashes[item.id] ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                          {savedFlashes[item.id] ? "Saved to Deck" : "Save suggested Flashcard"}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {errors.length === 0 && (
              <div className="text-center py-16 border border-dashed border-emerald-border/10 rounded-2xl">
                <AlertTriangle className="h-10 w-10 text-emerald-neon/50 mx-auto mb-2" />
                <p className="text-sm text-white font-bold">Error Log is Clean</p>
                <p className="text-xs text-[#91ab9d] max-w-xs mx-auto mt-1">
                  Brilliant study habits! No mistakes logged yet. Add weak items using the form to analyze later.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

    </div>
  );
};
