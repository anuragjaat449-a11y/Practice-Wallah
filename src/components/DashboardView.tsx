import React from "react";
import { StudentProfile, Subject, SubjectProgress } from "../types";
import { Award, Zap, BookOpen, Layers, ArrowRight, CheckCircle2, AlertCircle, HelpCircle, Flame, Coins } from "lucide-react";

interface DashboardViewProps {
  profile: StudentProfile;
  subjects: Subject[];
  progress: Record<string, SubjectProgress>;
  dailyTargets: import('../types').DailyTargets;
  hagguCoins: number;
  testCount: number;
  averageScore: number;
  totalChaptersDone: number;
  totalChaptersCount: number;
  onNavigate: (page: string) => void;
  onChangeSubject: (subjectId: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  profile,
  subjects,
  progress,
  dailyTargets,
  hagguCoins,
  testCount,
  averageScore,
  totalChaptersDone,
  totalChaptersCount,
  onNavigate,
  onChangeSubject,
}) => {
  const overallSyllabusPercent = totalChaptersCount
    ? Math.round((totalChaptersDone / totalChaptersCount) * 100)
    : 0;

  return (
    <div className="space-y-6">
      {/* Dynamic welcome banner */}
      <div className="relative overflow-hidden rounded-3xl border border-white/20 bg-gradient-to-br from-blue-950/80 to-emerald-900/40 p-6 md:p-8 shadow-float"
      >
        <div className="absolute -right-10 -bottom-10 select-none text-[150px] font-black text-white/5 font-display pointer-events-none">
          PW
        </div>
        <div className="relative z-10 max-w-2xl space-y-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-600/10 px-3 py-1 text-xs font-black text-blue-400 uppercase tracking-wider">
            ⚡ Study Command Center Active
          </span>
          <h1 className="text-3xl md:text-5xl font-black tracking-tight font-display text-white">
            Ready to Practice, <span className="text-blue-400">{profile.name}</span>?
          </h1>
          <p className="text-sm md:text-base text-[#91ab9d] leading-relaxed">
            PW is optimized for board exams and competitive test prep. Mark your chapters, log your mistakes, and use our on-demand AI mock generator to review weak spots.
          </p>
        </div>
      </div>

      {/* Grid of 4 Core Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            title: "🐵 Coins",
            value: hagguCoins,
            subtitle: "100% Mock AI Checks",
            icon: <Coins className="h-6 w-6 text-amber-400" />,
            badge: "Rare",
            color: "border-amber-500/20 bg-amber-500/5 text-amber-400"
          },
          {
            title: "Tests Logged",
            value: testCount,
            subtitle: "On-demand mock checks",
            icon: <Award className="h-6 w-6 text-blue-400" />,
            badge: "Practice",
            color: "border-blue-500/20 bg-blue-500/5 text-blue-400"
          },
          {
            title: "Syllabus Done",
            value: `${overallSyllabusPercent}%`,
            subtitle: `${totalChaptersDone}/${totalChaptersCount} Chapters`,
            icon: <BookOpen className="h-6 w-6 text-yellow-400" />,
            badge: "Syllabus",
            color: "border-yellow-500/20 bg-yellow-500/5 text-yellow-400"
          },
          {
            title: "Average Score",
            value: `${averageScore}%`,
            subtitle: "Across all subjects",
            icon: <Zap className="h-6 w-6 text-blue-400" />,
            badge: "Mastery",
            color: "border-emerald-neon/20 bg-blue-500/5 text-blue-400"
          }
        ].map((stat, i) => (
          <div
            key={stat.title}
            className={`rounded-2xl border p-4 flex flex-col justify-between min-h-[140px] shadow-sm ${stat.color}`}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#91ab9d]">
                  {stat.title}
                </p>
                <p className="text-3xl font-black font-display tracking-tight mt-1 text-white">
                  {stat.value}
                </p>
              </div>
              <div className="p-2 rounded-xl bg-white/5 border border-white/10 shadow-sm">
                {stat.icon}
              </div>
            </div>
            <div className="flex items-center justify-between text-xs mt-2 border-t border-white/5 pt-2">
              <span className="text-[#91ab9d]/80 font-medium">{stat.subtitle}</span>
              <span className="font-extrabold uppercase text-[10px] tracking-widest">{stat.badge}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Main Grid: Left (Syllabus Ring + Subject list), Right (Tasks + AI Quick Launchers) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Subject Completion Linear Grid */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-3xl border border-white/20 bg-slate-900/60 p-6 shadow-float backdrop-blur-md space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <div>
                <h3 className="text-xl font-bold font-display text-white">Syllabus Progress</h3>
                <p className="text-xs text-[#91ab9d]">Subject-wise coverage tracking</p>
              </div>
              <button
                onClick={() => onNavigate("chapters")}
                className="group flex items-center gap-1.5 text-xs font-black text-blue-400 hover:underline"
              >
                Track Chapters
                <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
              </button>
            </div>

            <div className="space-y-4">
              {subjects.map((sub) => {
                const prog = progress[sub.id] || { chaptersDone: 0, totalChapters: sub.totalChapters, score: 0 };
                const percent = sub.totalChapters ? Math.round((prog.chaptersDone / sub.totalChapters) * 100) : 0;
                return (
                  <div
                    key={sub.id}
                    onClick={() => {
                      onChangeSubject(sub.id);
                      onNavigate("chapters");
                    }}
                    className="group rounded-2xl border border-white/10 bg-white/5 p-4 hover:bg-white/10 hover:border-blue-500/30 transition-all duration-200 cursor-pointer flex items-center gap-4"
                  >
                    <div className="h-12 w-12 rounded-xl bg-blue-600/10 border border-emerald-neon/20 flex items-center justify-center font-black font-display text-blue-400 text-lg shadow-sm">
                      {sub.code}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-white truncate text-sm md:text-base group-hover:text-blue-400 transition-colors">
                          {sub.name}
                        </span>
                        <span className="text-xs text-[#91ab9d] font-bold">
                          {prog.chaptersDone}/{sub.totalChapters} Ch. · {percent}%
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-emerald-neon to-emerald-400 transition-all duration-500"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                      <span className="text-[11px] text-[#91ab9d]/80 block mt-1">
                        {prog.chaptersDone} of {sub.totalChapters} chapters completed
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Side: Quick Features list (Bento items) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-3xl border border-white/20 bg-slate-900/60 p-6 shadow-float backdrop-blur-md space-y-4">
            <div>
              <h3 className="text-xl font-bold font-display text-white">PW Premium Tools</h3>
              <p className="text-xs text-[#91ab9d]">Explore offline capabilities & AI features</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { id: "practice", title: "AI Quiz", desc: "Generate Mocks", color: "from-blue-500/10 to-emerald-900/10 border-blue-500/20 text-blue-400" },
                { id: "store", title: "🐵 Store", desc: "Skins & Powerups", color: "from-amber-500/10 to-emerald-900/10 border-amber-500/20 text-amber-400" },
                { id: "notes", title: "Notes Vault", desc: "Keep Study Sync", color: "from-yellow-500/10 to-emerald-900/10 border-yellow-500/20 text-yellow-400" },
                { id: "errors", title: "Error Log", desc: "Deep Analysis", color: "from-red-500/10 to-emerald-900/10 border-red-500/20 text-red-400" },
                { id: "blueprint", title: "Blueprint", desc: "Syllabus Weight", color: "from-purple-500/10 to-emerald-900/10 border-purple-500/20 text-purple-400" },
                { id: "daily_rewards", title: "Daily Rewards", desc: "Wheel & Bounties", color: "from-emerald-500/10 to-emerald-900/10 border-emerald-500/20 text-emerald-400" }
              ].map((tool) => (
                <button
                  key={tool.id}
                  onClick={() => onNavigate(tool.id)}
                  className={`rounded-2xl border bg-gradient-to-br p-3 text-left hover:scale-[1.02] transition-transform duration-200 cursor-pointer ${tool.color}`}
                >
                  <p className="font-bold text-white text-sm truncate">{tool.title}</p>
                  <p className="text-[11px] text-[#91ab9d] mt-1">{tool.desc}</p>
                  <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase text-blue-400 mt-2 tracking-widest">
                    Launch →
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* Bottom Full-Width item: Today's Plan */}
      <div className="rounded-3xl border border-white/20 bg-slate-900/60 p-6 shadow-float backdrop-blur-md space-y-4">
        <div className="flex items-center justify-between border-b border-white/5 pb-3">
          <div>
            <h3 className="text-xl font-bold font-display text-white">Today's Daily Targets</h3>
            <p className="text-xs text-[#91ab9d]">Complete your mock and descriptive targets to gain XP</p>
          </div>
          <button
            onClick={() => onNavigate("timetable")}
            className="group flex items-center gap-1.5 text-xs font-black text-blue-400 hover:underline cursor-pointer"
          >
            Manage Targets
            <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Mock Tests Summary */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 flex flex-col justify-center">
             <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-bold text-white">AI Mock Tests</span>
                <span className="text-xs font-black text-blue-400">
                  {dailyTargets.mockTests.completed} / {dailyTargets.mockTests.target}
                </span>
              </div>
              <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-blue-500 transition-all" 
                  style={{ width: `${Math.min(100, dailyTargets.mockTests.target > 0 ? (dailyTargets.mockTests.completed / dailyTargets.mockTests.target) * 100 : 0)}%` }} 
                />
              </div>
          </div>
          {/* Descriptive Tests Summary */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 flex flex-col justify-center">
             <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-bold text-white">Descriptive Room</span>
                <span className="text-xs font-black text-blue-400">
                  {dailyTargets.descriptiveTests.completed} / {dailyTargets.descriptiveTests.target}
                </span>
              </div>
              <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-blue-500 transition-all" 
                  style={{ width: `${Math.min(100, dailyTargets.descriptiveTests.target > 0 ? (dailyTargets.descriptiveTests.completed / dailyTargets.descriptiveTests.target) * 100 : 0)}%` }} 
                />
              </div>
          </div>
        </div>
      </div>
    </div>
  );
};
