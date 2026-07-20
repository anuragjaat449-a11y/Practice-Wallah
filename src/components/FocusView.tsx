import React from "react";
import { FocusState } from "../types";
import { Play, Pause, RotateCcw, Flame, Award, Clock } from "lucide-react";

interface FocusViewProps {
  focus: FocusState;
  onToggleTimer: () => void;
  onResetTimer: () => void;
  onSelectPreset: (seconds: number) => void;
  isActive: boolean;
}

export const FocusView: React.FC<FocusViewProps> = ({
  focus,
  onToggleTimer,
  onResetTimer,
  onSelectPreset,
  isActive,
}) => {
  const percent = focus.total ? Math.min(100, Math.round(((focus.total - focus.left) / focus.total) * 100)) : 0;

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60).toString().padStart(2, "0");
    const s = (sec % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* Left side: Beautiful Focus Circle interface */}
      <div className="lg:col-span-7 space-y-6">
        <div className="rounded-3xl border border-emerald-border/40 bg-emerald-deep/60 p-6 shadow-premium backdrop-blur-md text-center space-y-6">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-neon/15 px-3 py-1 text-xs font-black text-emerald-neon uppercase tracking-wider">
              ⏲️ Active Recall Focus Block
            </span>
            <h3 className="text-2xl font-black font-display text-white mt-1">
              Command Focus Timer
            </h3>
            <p className="text-xs text-[#91ab9d]">
              Block out distractions, put your phone aside, and build deep focus rounds.
            </p>
          </div>

          {/* Interactive CSS progress ring */}
          <div className="relative mx-auto flex h-[280px] w-[280px] items-center justify-center rounded-full bg-emerald-deep shadow-premium border border-white/5">
            {/* SVG Ring Background */}
            <svg className="absolute inset-0 h-full w-full -rotate-90">
              <circle
                cx="140"
                cy="140"
                r="120"
                fill="none"
                stroke="rgba(236,255,245,0.05)"
                strokeWidth="8"
              />
              <circle
                cx="140"
                cy="140"
                r="120"
                fill="none"
                stroke="#25d366"
                strokeWidth="10"
                strokeDasharray="753.98" // 2 * Math.PI * r
                strokeDashoffset={753.98 - (753.98 * percent) / 100}
                className="transition-all duration-1000 ease-linear"
                strokeLinecap="round"
              />
            </svg>

            <div className="relative z-10 space-y-1">
              <p className="text-xs font-black uppercase tracking-widest text-[#91ab9d]">
                {focus.mode} Mode
              </p>
              <h2 className="text-6xl font-black font-display tracking-tight text-white">
                {formatTime(focus.left)}
              </h2>
              <p className="text-xs text-emerald-neon/80 font-bold">
                {percent}% Completed
              </p>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap items-center justify-center gap-2 max-w-sm mx-auto">
            <button
              onClick={onToggleTimer}
              className={`flex-1 h-12 rounded-xl flex items-center justify-center gap-2 font-black text-sm transition-transform cursor-pointer ${
                isActive
                  ? "bg-amber-500 text-amber-950 shadow-sm hover:scale-[1.02]"
                  : "bg-emerald-neon text-emerald-950 shadow-neon hover:scale-[1.02]"
              }`}
            >
              {isActive ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {isActive ? "Pause Block" : "Start Focus"}
            </button>
            <button
              onClick={onResetTimer}
              className="h-12 w-12 rounded-xl border border-emerald-border/20 bg-white/5 flex items-center justify-center text-white hover:bg-white/10 hover:border-emerald-neon/30 transition-all cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>

          {/* Presets row */}
          <div className="pt-4 border-t border-white/5 space-y-2">
            <p className="text-xs font-bold text-[#91ab9d] uppercase">Focus Intervals</p>
            <div className="flex justify-center gap-2">
              {[
                { label: "25 Min", sec: 1500 },
                { label: "50 Min", sec: 3000 },
                { label: "10 Min", sec: 600 },
                { label: "5 Min Break", sec: 300 }
              ].map((p) => (
                <button
                  key={p.label}
                  disabled={isActive}
                  onClick={() => onSelectPreset(p.sec)}
                  className={`rounded-xl px-3 h-9 text-xs font-bold transition-all border disabled:opacity-50 ${
                    focus.total === p.sec
                      ? "bg-emerald-neon/15 text-emerald-neon border-emerald-neon/30"
                      : "bg-white/5 text-[#91ab9d] border-white/5 hover:bg-white/10"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Right side: Session analytics & Tips */}
      <div className="lg:col-span-5 space-y-6">
        <div className="rounded-3xl border border-emerald-border/40 bg-emerald-deep/60 p-6 shadow-premium backdrop-blur-md space-y-4">
          <div>
            <h3 className="text-xl font-bold font-display text-white">Focus Progress</h3>
            <p className="text-xs text-[#91ab9d]">Syllabus-prep logged stats</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-emerald-border/15 bg-white/5 p-4 text-center space-y-1">
              <Award className="h-6 w-6 text-emerald-neon mx-auto mb-1" />
              <p className="text-2xl font-black font-display text-white">{focus.sessions}</p>
              <p className="text-[11px] text-[#91ab9d] uppercase font-extrabold tracking-wider">Completed Sessions</p>
            </div>
            <div className="rounded-2xl border border-emerald-border/15 bg-white/5 p-4 text-center space-y-1">
              <Clock className="h-6 w-6 text-blue-400 mx-auto mb-1" />
              <p className="text-2xl font-black font-display text-white">
                {Math.round((focus.sessions * focus.total) / 60)}
              </p>
              <p className="text-[11px] text-[#91ab9d] uppercase font-extrabold tracking-wider">Minutes Logged</p>
            </div>
          </div>

          {/* Premium study tip box */}
          <div className="rounded-2xl border border-emerald-neon/10 bg-emerald-neon/5 p-4 flex gap-3">
            <Flame className="h-5 w-5 text-emerald-neon shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="font-bold text-white text-sm">Pomodoro recall rule</h4>
              <p className="text-xs text-[#91ab9d] leading-relaxed">
                For every 25 minutes of deep topic study, take 5 minutes to recall formulas on a blank paper. Log the formulas you forgot directly in the <strong>Formula Vault</strong> or create customized <strong>Flashcards</strong>!
              </p>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};
