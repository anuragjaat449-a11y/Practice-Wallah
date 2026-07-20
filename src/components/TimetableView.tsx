import React, { useState } from "react";
import { Subject, StudyTask } from "../types";
import { PlusCircle, Calendar, ShieldCheck, Flame } from "lucide-react";

interface TimetableViewProps {
  subjects: Subject[];
  tasks: StudyTask[];
  onAddTask: (task: StudyTask) => void;
  onTaskStatusChange: (index: number, status: "Done" | "Partial" | "Missed" | "Pending") => void;
}

export const TimetableView: React.FC<TimetableViewProps> = ({
  subjects,
  tasks,
  onAddTask,
  onTaskStatusChange,
}) => {
  const [subject, setSubject] = useState(subjects[0]?.id || "focus");
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddTask({
      subject,
      title: title.trim(),
      time: time.trim() || "Flexible hour",
      status: "Pending"
    });
    setTitle("");
    setTime("");
  };

  const weeklyRhythms = [
    { day: "Monday", focus: "Rest", desc: "No active practice. Focus on regular school/classes." },
    { day: "Tuesday", focus: "Rest", desc: "No active practice. Focus on regular school/classes." },
    { day: "Wednesday", focus: "Rest", desc: "No active practice. Focus on regular school/classes." },
    { day: "Thursday", focus: "Rest", desc: "No active practice. Focus on regular school/classes." },
    { day: "Friday", focus: "Rest", desc: "No active practice. Focus on regular school/classes." },
    { day: "Saturday", focus: "Intense Practice Day", desc: "Primary day! Solve 10 PYQs (Previous Year Questions) per chapter, clear error logs, and attempt mock tests." },
    { day: "Sunday", focus: "Rest / Overflow", desc: "Review any remaining errors from Saturday's practice if necessary." }
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left column: Add customized study block */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-3xl border border-emerald-border/40 bg-emerald-deep/60 p-6 shadow-premium backdrop-blur-md space-y-4">
            <div>
              <h3 className="text-xl font-bold font-display text-white">Add Study Block</h3>
              <p className="text-xs text-[#91ab9d]">Inject a customized block for today</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-[#91ab9d] uppercase">Subject Group</label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="h-11 w-full rounded-xl border border-emerald-border/20 bg-white/5 px-3 text-sm text-white focus:border-emerald-neon focus:outline-none"
                >
                  {subjects.map((sub) => (
                    <option key={sub.id} value={sub.id} className="bg-[#0b1b17] text-white">
                      {sub.name}
                    </option>
                  ))}
                  <option value="focus" className="bg-[#0b1b17] text-white">Focus Session (No-Subject)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[#91ab9d] uppercase">Block Agenda</label>
                <input
                  type="text"
                  placeholder="e.g. NCERT Exemplar back exercises, Derivation check"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="h-11 w-full rounded-xl border border-emerald-border/20 bg-white/5 px-3 text-sm text-white focus:border-emerald-neon focus:outline-none placeholder-white/30"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[#91ab9d] uppercase">Time Slot / Duration</label>
                <input
                  type="text"
                  placeholder="e.g. 05:00 PM - 07:00 PM, 2 Hours"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="h-11 w-full rounded-xl border border-emerald-border/20 bg-white/5 px-3 text-sm text-white focus:border-emerald-neon focus:outline-none placeholder-white/30"
                />
              </div>

              <button
                type="submit"
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-neon text-sm font-black text-emerald-950 shadow-neon hover:-translate-y-0.5 active:translate-y-0 transition-transform cursor-pointer"
              >
                <PlusCircle className="h-5 w-5" />
                Add Daily Block
              </button>
            </form>
          </div>
        </div>

        {/* Right column: Today's detailed tasks */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-3xl border border-emerald-border/40 bg-emerald-deep/60 p-6 shadow-premium backdrop-blur-md space-y-4">
            <div>
              <h3 className="text-xl font-bold font-display text-white">Today's Agenda</h3>
              <p className="text-xs text-[#91ab9d]">Mark done as soon as you finish to lock in streaks</p>
            </div>

            <div className="space-y-4">
              {tasks.map((task, i) => {
                const subjectObj = subjects.find((s) => s.id === task.subject);
                const badgeCode = subjectObj ? subjectObj.code : "FT";
                const badgeName = subjectObj ? subjectObj.name : "Focus Block";

                const statusColor = {
                  Done: "border-emerald-neon/30 bg-emerald-neon/5 text-emerald-neon",
                  Partial: "border-yellow-500/30 bg-yellow-500/5 text-yellow-400",
                  Missed: "border-red-500/30 bg-red-500/5 text-red-400",
                  Pending: "border-white/10 bg-white/5 text-white/70"
                }[task.status];

                return (
                  <div
                    key={i}
                    className={`rounded-2xl border p-4 space-y-3 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all ${statusColor}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="h-12 w-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center font-black font-display text-lg">
                        {badgeCode}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-[#91ab9d] uppercase">
                          {badgeName} · {task.time}
                        </p>
                        <h4 className="font-bold text-white text-base mt-0.5">
                          {task.title}
                        </h4>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 md:self-center">
                      {(["Done", "Partial", "Missed"] as const).map((status) => (
                        <button
                          key={status}
                          onClick={() => onTaskStatusChange(i, task.status === status ? "Pending" : status)}
                          className={`rounded-xl px-3 py-1.5 text-xs font-black transition-all border ${
                            task.status === status
                              ? "bg-emerald-neon text-emerald-950 border-emerald-neon shadow-sm"
                              : "bg-white/5 text-white/70 hover:bg-white/10 border-white/10"
                          }`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}

              {tasks.length === 0 && (
                <div className="text-center py-8 border border-dashed border-emerald-border/20 rounded-2xl">
                  <p className="text-sm text-[#91ab9d]">No study blocks created for today yet.</p>
                </div>
              )}
            </div>
          </div>
        </div>

      </div>

      {/* Weekly roadmap / schedule template */}
      <div className="rounded-3xl border border-emerald-border/40 bg-emerald-deep/60 p-6 shadow-premium backdrop-blur-md">
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="h-6 w-6 text-emerald-neon" />
          <div>
            <h3 className="text-xl font-bold font-display text-white">Recommended Weekly Plan</h3>
            <p className="text-xs text-[#91ab9d]">Academic planning schedule designed for board students</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-7 gap-3">
          {weeklyRhythms.map((r) => (
            <div
              key={r.day}
              className="rounded-2xl border border-emerald-border/10 bg-white/5 p-4 space-y-2 flex flex-col justify-between"
            >
              <div>
                <span className="inline-flex items-center rounded-full bg-emerald-neon/15 px-2 py-0.5 text-[10px] font-black text-emerald-neon uppercase tracking-wider">
                  {r.day}
                </span>
                <h4 className="font-bold text-white text-sm mt-2">{r.focus}</h4>
                <p className="text-xs text-[#91ab9d] leading-relaxed mt-1">{r.desc}</p>
              </div>
              <div className="flex items-center gap-1 text-[10px] font-black uppercase text-emerald-neon/85 pt-2 border-t border-white/5 mt-2">
                <ShieldCheck className="h-3 w-3" /> Recommended
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
