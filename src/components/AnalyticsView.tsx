import React from "react";
import { Subject, SubjectProgress, TestRecord } from "../types";
import { TrendingUp, BarChart2, Award, BookOpen } from "lucide-react";

interface AnalyticsViewProps {
  subjects: Subject[];
  progress: Record<string, SubjectProgress>;
  testHistory: TestRecord[];
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  subjects,
  progress,
  testHistory,
}) => {
  const completedChapters = subjects.reduce(
    (acc, s) => acc + (progress[s.id]?.chaptersDone || 0),
    0
  );
  const totalChapters = subjects.reduce((acc, s) => acc + s.totalChapters, 0);
  const overallChaptersPercent = totalChapters ? Math.round((completedChapters / totalChapters) * 100) : 0;

  const scorePassed = testHistory.filter((t) => t.score === 100).length;
  const scoreTotal = testHistory.length;
  const scorePercent = scoreTotal ? Math.round((scorePassed / scoreTotal) * 100) : 0;

  return (
    <div className="space-y-6">
      
      {/* 3 Core analytic cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-emerald-border/20 bg-emerald-deep/40 p-5 space-y-2">
          <div className="flex justify-between items-center">
            <p className="text-xs font-bold text-[#91ab9d] uppercase">Syllabus Completion</p>
            <BookOpen className="h-5 w-5 text-emerald-neon" />
          </div>
          <h3 className="text-3xl font-black font-display text-white">{overallChaptersPercent}%</h3>
          <p className="text-xs text-[#91ab9d]">{completedChapters} of {totalChapters} chapters ticked off</p>
          <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden mt-1">
            <div className="h-full bg-emerald-neon rounded-full" style={{ width: `${overallChaptersPercent}%` }} />
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-border/20 bg-emerald-deep/40 p-5 space-y-2">
          <div className="flex justify-between items-center">
            <p className="text-xs font-bold text-[#91ab9d] uppercase">Mock quiz accuracy</p>
            <Award className="h-5 w-5 text-yellow-400" />
          </div>
          <h3 className="text-3xl font-black font-display text-white">{scorePercent}%</h3>
          <p className="text-xs text-[#91ab9d]">{scorePassed} correct responses out of {scoreTotal} mocks</p>
          <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden mt-1">
            <div className="h-full bg-yellow-400 rounded-full" style={{ width: `${scorePercent}%` }} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left side: Custom SVG horizontal bar chart */}
        <div className="lg:col-span-7 rounded-3xl border border-emerald-border/40 bg-emerald-deep/60 p-6 shadow-premium backdrop-blur-md space-y-4">
          <div>
            <h3 className="text-xl font-bold font-display text-white">Completion Chart</h3>
            <p className="text-xs text-[#91ab9d]">Visual comparative breakdown of completion percentages</p>
          </div>

          <div className="space-y-4 pt-2">
            {subjects.map((sub) => {
              const p = progress[sub.id] || { chaptersDone: 0, totalChapters: sub.totalChapters, score: 0 };
              const chPercent = sub.totalChapters ? Math.round((p.chaptersDone / sub.totalChapters) * 100) : 0;

              return (
                <div key={sub.id} className="space-y-1.5 border-b border-white/5 pb-4 last:border-0 last:pb-0">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-white font-display text-sm">{sub.name}</span>
                    <span className="text-[#91ab9d]">
                      {chPercent}% Complete
                    </span>
                  </div>

                  <div className="space-y-1">
                    {/* Chapter progress bar */}
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] uppercase font-black tracking-widest text-[#91ab9d]/70 w-12 text-right">Syllabus</span>
                      <div className="h-2 flex-1 bg-white/5 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-neon rounded-full" style={{ width: `${chPercent}%` }} />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right side: Mock quiz metrics */}
        <div className="lg:col-span-5 rounded-3xl border border-emerald-border/40 bg-emerald-deep/60 p-6 shadow-premium backdrop-blur-md space-y-4">
          <div className="flex items-center gap-2 border-b border-white/5 pb-3">
            <BarChart2 className="h-5 w-5 text-emerald-neon" />
            <div>
              <h3 className="text-xl font-bold font-display text-white">Mock test stats</h3>
              <p className="text-xs text-[#91ab9d]">Syllabus-wise mock score records</p>
            </div>
          </div>

          <div className="space-y-4">
            {subjects.map((sub) => {
              const subHistory = testHistory.filter((t) => t.subject === sub.id);
              const passes = subHistory.filter((t) => t.score === 100).length;
              const total = subHistory.length;
              const accuracy = total ? Math.round((passes / total) * 100) : 0;

              return (
                <div key={sub.id} className="flex items-center justify-between gap-4 p-3 rounded-2xl border border-emerald-border/10 bg-white/5">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-lg bg-emerald-neon/10 border border-emerald-neon/20 flex items-center justify-center font-black text-emerald-neon text-xs">
                      {sub.code}
                    </div>
                    <div>
                      <p className="font-bold text-white text-sm">{sub.name}</p>
                      <p className="text-xs text-[#91ab9d]">{total} Mocks attempted</p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="inline-flex items-center rounded-lg bg-emerald-neon/10 border border-emerald-neon/20 h-7 px-2.5 text-xs font-black text-emerald-neon">
                      {accuracy}% Accuracy
                    </span>
                  </div>
                </div>
              );
            })}

            {testHistory.length === 0 && (
              <div className="text-center py-8 text-[#91ab9d] text-xs">
                No mock scores registered yet. Head to the <strong>Mock Test</strong> tab to start!
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
