import React from "react";
import { DailyTargets } from "../types";
import { CheckCircle2, Target, Trophy, Info } from "lucide-react";

interface DailyTargetsViewProps {
  targets: DailyTargets;
  onUpdateTargets: (newTargets: DailyTargets) => void;
  onClaimXP: (type: "mockTests" | "descriptiveTests") => void;
}

export const DailyTargetsView: React.FC<DailyTargetsViewProps> = ({ targets, onUpdateTargets, onClaimXP }) => {
  const [mockTarget, setMockTarget] = React.useState(targets.mockTests.target);
  const [descTarget, setDescTarget] = React.useState(targets.descriptiveTests.target);

  const handleSave = () => {
    onUpdateTargets({
      ...targets,
      mockTests: { ...targets.mockTests, target: mockTarget },
      descriptiveTests: { ...targets.descriptiveTests, target: descTarget }
    });
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Set Targets */}
        <div className="rounded-3xl border border-white/20 bg-slate-900/60 p-6 shadow-float backdrop-blur-md space-y-4">
          <div>
            <h3 className="text-xl font-bold font-display text-white">Plan Today's Targets</h3>
            <p className="text-xs text-[#91ab9d]">Set your goals for today to earn XP.</p>
          </div>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-[#91ab9d] uppercase">AI Mock Tests Target</label>
              <input
                type="number"
                min="0"
                value={mockTarget}
                onChange={(e) => setMockTarget(Number(e.target.value))}
                className="h-11 w-full rounded-xl border border-white/10 bg-white/5 px-3 text-sm text-white focus:border-emerald-neon focus:outline-none"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-[#91ab9d] uppercase">Descriptive Tests Target</label>
              <input
                type="number"
                min="0"
                value={descTarget}
                onChange={(e) => setDescTarget(Number(e.target.value))}
                className="h-11 w-full rounded-xl border border-white/10 bg-white/5 px-3 text-sm text-white focus:border-emerald-neon focus:outline-none"
              />
            </div>
            <button
              onClick={handleSave}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-500 text-sm font-black text-blue-950 shadow-neon hover:-translate-y-0.5 active:translate-y-0 transition-transform cursor-pointer"
            >
              <Target className="h-5 w-5" />
              Save Today's Goals
            </button>
          </div>
        </div>

        {/* Progress & Claims */}
        <div className="rounded-3xl border border-white/20 bg-slate-900/60 p-6 shadow-float backdrop-blur-md space-y-4">
          <div>
            <h3 className="text-xl font-bold font-display text-white">Today's Progress</h3>
            <p className="text-xs text-[#91ab9d]">Complete targets to claim bonus XP!</p>
          </div>

          <div className="space-y-4">
            {/* Mock Tests Progress */}
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-bold text-white">AI Mock Tests</span>
                <span className="text-xs font-black text-blue-400">
                  {targets.mockTests.completed} / {targets.mockTests.target}
                </span>
              </div>
              <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-blue-500 transition-all" 
                  style={{ width: `${Math.min(100, targets.mockTests.target > 0 ? (targets.mockTests.completed / targets.mockTests.target) * 100 : 0)}%` }} 
                />
              </div>
              {targets.mockTests.target > 0 && targets.mockTests.completed >= targets.mockTests.target && !targets.mockTests.claimed && (
                <button
                  onClick={() => onClaimXP("mockTests")}
                  className="flex h-8 w-full items-center justify-center gap-1.5 rounded-lg bg-green-500 text-xs font-black text-green-950 shadow-neon animate-pulse"
                >
                  <Trophy className="h-4 w-4" /> Claim 200 XP
                </button>
              )}
              {targets.mockTests.claimed && (
                <div className="flex items-center justify-center gap-1 text-xs font-bold text-green-400">
                  <CheckCircle2 className="h-4 w-4" /> XP Claimed
                </div>
              )}
            </div>

            {/* Descriptive Tests Progress */}
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-bold text-white">Descriptive Tests</span>
                <span className="text-xs font-black text-blue-400">
                  {targets.descriptiveTests.completed} / {targets.descriptiveTests.target}
                </span>
              </div>
              <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-blue-500 transition-all" 
                  style={{ width: `${Math.min(100, targets.descriptiveTests.target > 0 ? (targets.descriptiveTests.completed / targets.descriptiveTests.target) * 100 : 0)}%` }} 
                />
              </div>
              {targets.descriptiveTests.target > 0 && targets.descriptiveTests.completed >= targets.descriptiveTests.target && !targets.descriptiveTests.claimed && (
                <button
                  onClick={() => onClaimXP("descriptiveTests")}
                  className="flex h-8 w-full items-center justify-center gap-1.5 rounded-lg bg-green-500 text-xs font-black text-green-950 shadow-neon animate-pulse"
                >
                  <Trophy className="h-4 w-4" /> Claim 300 XP
                </button>
              )}
              {targets.descriptiveTests.claimed && (
                <div className="flex items-center justify-center gap-1 text-xs font-bold text-green-400">
                  <CheckCircle2 className="h-4 w-4" /> XP Claimed
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      
      <div className="rounded-2xl bg-amber-500/10 border border-amber-500/20 p-4 flex gap-3 text-sm text-amber-200/80">
        <Info className="h-5 w-5 shrink-0 text-amber-400" />
        <p>Complete Mock AI tests and Descriptive Room tests to increment your progress automatically. Hitting your daily goal unlocks bonus XP to help you level up faster!</p>
      </div>
    </div>
  );
};
