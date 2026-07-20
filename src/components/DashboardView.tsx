import React from "react";
import { StudentProfile, Subject, SubjectProgress, StudyTask } from "../types";
import { Award, Zap, BookOpen, Layers, ArrowRight, CheckCircle2, AlertCircle, HelpCircle, Flame } from "lucide-react";
import { motion } from "motion/react";

interface DashboardViewProps {
  profile: StudentProfile;
  subjects: Subject[];
  progress: Record<string, SubjectProgress>;
  tasks: StudyTask[];
  onTaskStatusChange: (index: number, status: "Done" | "Partial" | "Missed" | "Pending") => void;
  streak: number;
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
  tasks,
  onTaskStatusChange,
  streak,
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
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl border border-emerald-border/40 bg-gradient-to-br from-emerald-950/80 to-emerald-900/40 p-6 md:p-8 shadow-premium"
      >
        <div className="absolute -right-10 -bottom-10 select-none text-[150px] font-black text-white/5 font-display pointer-events-none">
          PW
        </div>
        <div className="relative z-10 max-w-2xl space-y-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-neon/15 px-3 py-1 text-xs font-black text-emerald-neon uppercase tracking-wider">
            ⚡ Study Command Center Active
          </span>
          <h1 className="text-3xl md:text-5xl font-black tracking-tight font-display text-white">
            Ready to Practice, <span className="text-emerald-neon">{profile.name}</span>?
          </h1>
          <p className="text-sm md:text-base text-[#91ab9d] leading-relaxed">
            PW is optimized for board exams and competitive test prep. Mark your chapters, log your mistakes, and use our on-demand AI mock generator to review weak spots.
          </p>
        </div>
      </motion.div>

      {/* Grid of 4 Core Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            title: "Day Streak",
            value: streak,
            subtitle: "Keep doing blocks!",
            icon: <Flame className="h-6 w-6 text-orange-400" />,
            badge: "Focused",
            color: "border-orange-500/20 bg-orange-500/5 text-orange-400"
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
            icon: <Zap className="h-6 w-6 text-emerald-neon" />,
            badge: "Mastery",
            color: "border-emerald-neon/20 bg-emerald-neon/5 text-emerald-neon"
          }
        ].map((stat, i) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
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
          </motion.div>
        ))}
      </div>

      {/* Main Grid: Left (Syllabus Ring + Subject list), Right (Tasks + AI Quick Launchers) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Subject Completion Linear Grid */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-3xl border border-emerald-border/40 bg-emerald-deep/60 p-6 shadow-premium backdrop-blur-md space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <div>
                <h3 className="text-xl font-bold font-display text-white">Syllabus Progress</h3>
                <p className="text-xs text-[#91ab9d]">Subject-wise coverage tracking</p>
              </div>
              <button
                onClick={() => onNavigate("chapters")}
                className="group flex items-center gap-1.5 text-xs font-black text-emerald-neon hover:underline"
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
                    className="group rounded-2xl border border-emerald-border/20 bg-white/5 p-4 hover:bg-white/10 hover:border-emerald-neon/30 transition-all duration-200 cursor-pointer flex items-center gap-4"
                  >
                    <div className="h-12 w-12 rounded-xl bg-emerald-neon/10 border border-emerald-neon/20 flex items-center justify-center font-black font-display text-emerald-neon text-lg shadow-sm">
                      {sub.code}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-white truncate text-sm md:text-base group-hover:text-emerald-neon transition-colors">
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
          <div className="rounded-3xl border border-emerald-border/40 bg-emerald-deep/60 p-6 shadow-premium backdrop-blur-md space-y-4">
            <div>
              <h3 className="text-xl font-bold font-display text-white">PW Premium Tools</h3>
              <p className="text-xs text-[#91ab9d]">Explore offline capabilities & AI features</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { id: "practice", title: "AI Quiz", desc: "Generate Mocks", color: "from-blue-500/10 to-emerald-900/10 border-blue-500/20 text-blue-400" },
                { id: "focus", title: "Focus Timer", desc: "Pomodoro Block", color: "from-orange-500/10 to-emerald-900/10 border-orange-500/20 text-orange-400" },
                { id: "notes", title: "Notes Vault", desc: "Keep Study Sync", color: "from-yellow-500/10 to-emerald-900/10 border-yellow-500/20 text-yellow-400" },
                { id: "errors", title: "Error Log", desc: "Deep Analysis", color: "from-red-500/10 to-emerald-900/10 border-red-500/20 text-red-400" },
                { id: "blueprint", title: "Blueprint", desc: "Syllabus Weight", color: "from-purple-500/10 to-emerald-900/10 border-purple-500/20 text-purple-400" },
                { id: "tutor", title: "AI doubt box", desc: "Ask Academic AI", color: "from-pink-500/10 to-emerald-900/10 border-pink-500/20 text-pink-400" }
              ].map((tool) => (
                <button
                  key={tool.id}
                  onClick={() => onNavigate(tool.id)}
                  className={`rounded-2xl border bg-gradient-to-br p-3 text-left hover:scale-[1.02] transition-transform duration-200 cursor-pointer ${tool.color}`}
                >
                  <p className="font-bold text-white text-sm truncate">{tool.title}</p>
                  <p className="text-[11px] text-[#91ab9d] mt-1">{tool.desc}</p>
                  <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase text-emerald-neon mt-2 tracking-widest">
                    Launch →
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* Bottom Full-Width item: Today's Plan */}
      <div className="rounded-3xl border border-emerald-border/40 bg-emerald-deep/60 p-6 shadow-premium backdrop-blur-md space-y-4">
        <div className="flex items-center justify-between border-b border-white/5 pb-3">
          <div>
            <h3 className="text-xl font-bold font-display text-white">Today's Study Schedule</h3>
            <p className="text-xs text-[#91ab9d]">Mark daily blocks to power up your Day Streak</p>
          </div>
          <button
            onClick={() => onNavigate("timetable")}
            className="group flex items-center gap-1.5 text-xs font-black text-emerald-neon hover:underline"
          >
            Full Timetable
            <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {tasks.map((task, i) => {
            const subjectObj = subjects.find((s) => s.id === task.subject);
            const badgeCode = subjectObj ? subjectObj.code : "FT";
            const badgeName = subjectObj ? subjectObj.name : "Focus";

            const statusColors = {
              Done: "border-emerald-neon/30 bg-emerald-neon/5 text-emerald-neon",
              Partial: "border-yellow-500/30 bg-yellow-500/5 text-yellow-400",
              Missed: "border-red-500/30 bg-red-500/5 text-red-400",
              Pending: "border-white/10 bg-white/5 text-white/70"
            };

            return (
              <div
                key={i}
                className={`rounded-2xl border p-4 space-y-3 flex flex-col justify-between ${statusColors[task.status]}`}
              >
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 shrink-0 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center font-black text-xs">
                    {badgeCode}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold uppercase text-[#91ab9d]">
                      {badgeName} · {task.time}
                    </p>
                    <h4 className="font-bold text-white text-sm leading-tight mt-0.5 line-clamp-2">
                      {task.title}
                    </h4>
                  </div>
                </div>

                <div className="pt-2 border-t border-white/5 space-y-1.5">
                  <p className="text-[10px] uppercase font-black tracking-widest text-[#91ab9d]/70 mb-1">
                    Mark status:
                  </p>
                  <div className="grid grid-cols-3 gap-1">
                    {(["Done", "Partial", "Missed"] as const).map((status) => (
                      <button
                        key={status}
                        onClick={() => onTaskStatusChange(i, task.status === status ? "Pending" : status)}
                        className={`rounded-lg py-1 px-1.5 text-xs font-extrabold transition-all border ${
                          task.status === status
                            ? "bg-emerald-neon text-emerald-950 border-emerald-neon shadow-sm"
                            : "bg-white/5 text-white/60 hover:bg-white/10 border-white/5"
                        }`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
