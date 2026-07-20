import React from "react";
import { Subject, SubjectProgress } from "../types";
import { BookOpen, CheckCircle, RefreshCw, Layers } from "lucide-react";

interface ChaptersViewProps {
  subjects: Subject[];
  selectedSubjectId: string;
  onChangeSubject: (subjectId: string) => void;
  progress: Record<string, SubjectProgress>;
  chaptersState: Record<string, Record<string, boolean>>;
  onToggleChapter: (subjectId: string, chapterName: string) => void;
  onResetSubjectProgress: (subjectId: string) => void;
  chapterMap: Record<string, string[]>;
}

export const ChaptersView: React.FC<ChaptersViewProps> = ({
  subjects,
  selectedSubjectId,
  onChangeSubject,
  progress,
  chaptersState,
  onToggleChapter,
  onResetSubjectProgress,
  chapterMap,
}) => {
  const currentSub = subjects.find((s) => s.id === selectedSubjectId) || subjects[0];
  const chaptersList = chapterMap[currentSub.id] || [];
  const subProg = progress[currentSub.id] || { chaptersDone: 0, totalChapters: currentSub.totalChapters, score: 0 };
  const currentChaptersDone = chaptersState[currentSub.id] || {};

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* Left column: Choose Subject */}
      <div className="lg:col-span-4 space-y-4">
        <div className="rounded-3xl border border-emerald-border/40 bg-emerald-deep/60 p-6 shadow-premium backdrop-blur-md space-y-4">
          <div>
            <h3 className="text-xl font-bold font-display text-white">Choose Subject</h3>
            <p className="text-xs text-[#91ab9d]">Select a syllabus category to track</p>
          </div>

          <div className="space-y-2">
            {subjects.map((sub) => {
              const p = progress[sub.id] || { chaptersDone: 0, totalChapters: sub.totalChapters, score: 0 };
              const percent = sub.totalChapters ? Math.round((p.chaptersDone / sub.totalChapters) * 100) : 0;
              const isActive = sub.id === selectedSubjectId;

              return (
                <button
                  key={sub.id}
                  onClick={() => onChangeSubject(sub.id)}
                  className={`w-full rounded-2xl border p-4 text-left transition-all flex items-center gap-4 cursor-pointer ${
                    isActive
                      ? "border-emerald-neon bg-emerald-neon/10 shadow-sm"
                      : "border-emerald-border/20 bg-white/5 hover:bg-white/10"
                  }`}
                >
                  <div className={`h-11 w-11 rounded-xl flex items-center justify-center font-black font-display text-base ${
                    isActive ? "bg-emerald-neon text-emerald-950" : "bg-emerald-neon/15 text-emerald-neon"
                  }`}>
                    {sub.code}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white truncate text-sm">
                        {sub.name}
                      </span>
                      <span className="text-xs font-extrabold text-emerald-neon">
                        {percent}%
                      </span>
                    </div>
                    <div className="text-xs text-[#91ab9d] mt-1">
                      {p.chaptersDone}/{sub.totalChapters} Chapters Completed
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right column: Track Subject Chapters */}
      <div className="lg:col-span-8 space-y-6">
        <div className="rounded-3xl border border-emerald-border/40 bg-emerald-deep/60 p-6 shadow-premium backdrop-blur-md space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/5 pb-4">
            <div>
              <span className="text-xs font-black uppercase text-emerald-neon tracking-widest">
                Syllabus Tracker
              </span>
              <h3 className="text-2xl font-black font-display text-white mt-0.5">
                {currentSub.name}
              </h3>
              <p className="text-xs text-[#91ab9d]">
                Double check topics as you finish concepts and practice worksheets
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => onResetSubjectProgress(currentSub.id)}
                title="Reset Subject Progress"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-border/20 bg-white/5 text-[#91ab9d] hover:bg-red-500/10 hover:text-red-400 transition-colors"
              >
                <RefreshCw className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Chapters checklist list */}
          <div className="space-y-3">
            {chaptersList.map((chapter, i) => {
              const isChecked = !!currentChaptersDone[chapter];

              return (
                <label
                  key={chapter}
                  className={`group rounded-2xl border p-4 flex items-center justify-between gap-4 transition-all cursor-pointer ${
                    isChecked
                      ? "border-emerald-neon/30 bg-emerald-neon/5"
                      : "border-emerald-border/10 bg-white/5 hover:bg-white/10"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => onToggleChapter(currentSub.id, chapter)}
                      className="h-5 w-5 rounded border-emerald-border/40 bg-white/5 accent-emerald-neon text-emerald-950 focus:ring-0 cursor-pointer"
                    />
                    <div>
                      <span className={`font-bold text-sm md:text-base block ${
                        isChecked ? "text-emerald-neon line-through opacity-80" : "text-white"
                      }`}>
                        {chapter}
                      </span>
                      <span className="text-xs text-[#91ab9d]/80 block mt-0.5">
                        Chapter {i + 1} · Concept drill, formulas & pyqs practice
                      </span>
                    </div>
                  </div>

                  <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-black uppercase tracking-wider ${
                    isChecked
                      ? "bg-emerald-neon/15 text-emerald-neon"
                      : "bg-white/5 text-[#91ab9d]"
                  }`}>
                    <BookOpen className="h-3 w-3" />
                    {isChecked ? "Completed" : "In Progress"}
                  </span>
                </label>
              );
            })}

            {chaptersList.length === 0 && (
              <div className="text-center py-8">
                <p className="text-sm text-[#91ab9d]">No chapters defined for this subject.</p>
              </div>
            )}
          </div>
        </div>
      </div>

    </div>
  );
};
