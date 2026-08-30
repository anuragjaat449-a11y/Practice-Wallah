import React from "react";
import { DailyTargets } from "../types";
import { CheckCircle2, Target, Trophy, Info, ShieldAlert, Zap, Flame, Lock } from "lucide-react";
import { playSound } from "../lib/audio";
import { awardHagguCoins } from "../lib/xp";

interface DailyTargetsViewProps {
  targets: DailyTargets;
  onUpdateTargets: (newTargets: DailyTargets) => void;
  onClaimXP: (type: "mockTests" | "descriptiveTests") => void;
}

export const DailyTargetsView: React.FC<DailyTargetsViewProps> = ({ targets, onUpdateTargets, onClaimXP }) => {
  const MIN_MOCK_TARGET = 3;
  const MIN_DESC_TARGET = 2;

  const [mockTarget, setMockTarget] = React.useState(Math.max(MIN_MOCK_TARGET, targets.mockTests.target || MIN_MOCK_TARGET));
  const [descTarget, setDescTarget] = React.useState(Math.max(MIN_DESC_TARGET, targets.descriptiveTests.target || MIN_DESC_TARGET));
  const [savedMessage, setSavedMessage] = React.useState<string | null>(null);

  const handleSave = () => {
    const finalMock = Math.max(MIN_MOCK_TARGET, Math.max(mockTarget, targets.mockTests.completed));
    const finalDesc = Math.max(MIN_DESC_TARGET, Math.max(descTarget, targets.descriptiveTests.completed));

    onUpdateTargets({
      ...targets,
      mockTests: { ...targets.mockTests, target: finalMock },
      descriptiveTests: { ...targets.descriptiveTests, target: finalDesc }
    });

    playSound("levelUp");
    setSavedMessage("🎯 Strict Daily Goals Locked & Enforced! Complete all drills before midnight.");
    setTimeout(() => setSavedMessage(null), 4000);
  };

  const handleClaim = (type: "mockTests" | "descriptiveTests") => {
    onClaimXP(type);
    awardHagguCoins(type === "mockTests" ? 25 : 35);
    playSound("levelUp");
  };

  return (
    <div className="space-y-6">
      {/* Strict Discipline Banner */}
      <div className="rounded-3xl border border-red-500/30 bg-gradient-to-r from-red-950/40 via-slate-900/80 to-slate-950 p-6 shadow-float backdrop-blur-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="h-12 w-12 rounded-2xl bg-red-500/20 border border-red-500/40 flex items-center justify-center text-red-400 shrink-0">
            <Flame className="h-7 w-7 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-red-500/20 text-red-300 border border-red-500/40">
                🔒 Strict Academic Protocol Active
              </span>
              <span className="text-xs text-amber-300/90 font-mono font-bold">Midnight Reset: 23:59 IST</span>
            </div>
            <h3 className="text-lg md:text-xl font-black font-display text-white mt-1">
              Zero Slacking Daily Commitment
            </h3>
            <p className="text-xs text-slate-300">
              Minimum daily threshold: 3 AI Mock Tests & 2 Descriptive Tests. Incomplete targets put your daily streak at risk!
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-white/5 border border-white/10 text-xs font-bold text-slate-300 shrink-0">
          <ShieldAlert className="w-4 h-4 text-amber-400" />
          <span>Streak Shields protect missed days</span>
        </div>
      </div>

      {savedMessage && (
        <div className="p-3.5 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 flex items-center gap-2.5 text-xs font-bold text-emerald-300 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          {savedMessage}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Set Targets */}
        <div className="rounded-3xl border border-white/20 bg-slate-900/60 p-6 shadow-float backdrop-blur-md space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold font-display text-white">Strict Target Planner</h3>
              <p className="text-xs text-[#91ab9d]">Set or scale up today's minimum quota.</p>
            </div>
            <Lock className="w-5 h-5 text-blue-400" />
          </div>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#91ab9d] uppercase">AI Mock Tests Target (Min: 3)</label>
                <span className="text-[11px] text-amber-300 font-mono font-bold">Recommended: 3–5</span>
              </div>
              <input
                type="number"
                min={MIN_MOCK_TARGET}
                max="20"
                value={mockTarget}
                onChange={(e) => setMockTarget(Math.max(MIN_MOCK_TARGET, Number(e.target.value)))}
                className="h-11 w-full rounded-xl border border-white/10 bg-white/5 px-3 text-sm text-white focus:border-emerald-neon focus:outline-none"
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#91ab9d] uppercase">Descriptive Tests Target (Min: 2)</label>
                <span className="text-[11px] text-amber-300 font-mono font-bold">Recommended: 2–4</span>
              </div>
              <input
                type="number"
                min={MIN_DESC_TARGET}
                max="15"
                value={descTarget}
                onChange={(e) => setDescTarget(Math.max(MIN_DESC_TARGET, Number(e.target.value)))}
                className="h-11 w-full rounded-xl border border-white/10 bg-white/5 px-3 text-sm text-white focus:border-emerald-neon focus:outline-none"
              />
            </div>

            <div className="p-3 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-xs text-blue-200 space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-blue-300">
                <Zap className="w-3.5 h-3.5" /> Strict Target Rules
              </div>
              <p className="text-[11px] text-blue-200/80">
                Targets cannot be set below the minimum strict quota (3 Mock / 2 Descriptive).
              </p>
            </div>

            <button
              onClick={handleSave}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-500 text-sm font-black text-blue-950 shadow-neon hover:-translate-y-0.5 active:translate-y-0 transition-transform cursor-pointer"
            >
              <Target className="h-5 w-5" />
              Lock Today's Strict Goals
            </button>
          </div>
        </div>

        {/* Progress & Claims */}
        <div className="rounded-3xl border border-white/20 bg-slate-900/60 p-6 shadow-float backdrop-blur-md space-y-4">
          <div>
            <h3 className="text-xl font-bold font-display text-white">Strict Daily Execution</h3>
            <p className="text-xs text-[#91ab9d]">Complete targets to claim bonus XP and 🐵 Coins!</p>
          </div>

          <div className="space-y-4">
            {/* Mock Tests Progress */}
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-3">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-white">AI Mock Tests</span>
                  {targets.mockTests.completed >= Math.max(MIN_MOCK_TARGET, targets.mockTests.target) && (
                    <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full font-bold">
                      Goal Met
                    </span>
                  )}
                </div>
                <span className="text-xs font-black text-blue-400 font-mono">
                  {targets.mockTests.completed} / {Math.max(MIN_MOCK_TARGET, targets.mockTests.target)}
                </span>
              </div>
              <div className="h-2.5 w-full bg-white/10 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all ${targets.mockTests.completed >= Math.max(MIN_MOCK_TARGET, targets.mockTests.target) ? "bg-emerald-400" : "bg-blue-500"}`} 
                  style={{ width: `${Math.min(100, Math.max(MIN_MOCK_TARGET, targets.mockTests.target) > 0 ? (targets.mockTests.completed / Math.max(MIN_MOCK_TARGET, targets.mockTests.target)) * 100 : 0)}%` }} 
                />
              </div>
              {targets.mockTests.completed >= Math.max(MIN_MOCK_TARGET, targets.mockTests.target) && !targets.mockTests.claimed && (
                <button
                  onClick={() => handleClaim("mockTests")}
                  className="flex h-9 w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-400 text-xs font-black text-emerald-950 shadow-neon hover:bg-emerald-300 animate-pulse cursor-pointer"
                >
                  <Trophy className="h-4 w-4" /> Claim +250 XP & +25 🐵 Coins
                </button>
              )}
              {targets.mockTests.claimed && (
                <div className="flex items-center justify-center gap-1 text-xs font-bold text-emerald-400 py-1">
                  <CheckCircle2 className="h-4 w-4" /> Goal Completed & XP + Coins Claimed!
                </div>
              )}
            </div>

            {/* Descriptive Tests Progress */}
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-3">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-white">Descriptive Room Tests</span>
                  {targets.descriptiveTests.completed >= Math.max(MIN_DESC_TARGET, targets.descriptiveTests.target) && (
                    <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full font-bold">
                      Goal Met
                    </span>
                  )}
                </div>
                <span className="text-xs font-black text-blue-400 font-mono">
                  {targets.descriptiveTests.completed} / {Math.max(MIN_DESC_TARGET, targets.descriptiveTests.target)}
                </span>
              </div>
              <div className="h-2.5 w-full bg-white/10 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all ${targets.descriptiveTests.completed >= Math.max(MIN_DESC_TARGET, targets.descriptiveTests.target) ? "bg-emerald-400" : "bg-blue-500"}`} 
                  style={{ width: `${Math.min(100, Math.max(MIN_DESC_TARGET, targets.descriptiveTests.target) > 0 ? (targets.descriptiveTests.completed / Math.max(MIN_DESC_TARGET, targets.descriptiveTests.target)) * 100 : 0)}%` }} 
                />
              </div>
              {targets.descriptiveTests.completed >= Math.max(MIN_DESC_TARGET, targets.descriptiveTests.target) && !targets.descriptiveTests.claimed && (
                <button
                  onClick={() => handleClaim("descriptiveTests")}
                  className="flex h-9 w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-400 text-xs font-black text-emerald-950 shadow-neon hover:bg-emerald-300 animate-pulse cursor-pointer"
                >
                  <Trophy className="h-4 w-4" /> Claim +350 XP & +35 🐵 Coins
                </button>
              )}
              {targets.descriptiveTests.claimed && (
                <div className="flex items-center justify-center gap-1 text-xs font-bold text-emerald-400 py-1">
                  <CheckCircle2 className="h-4 w-4" /> Goal Completed & XP + Coins Claimed!
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      
      <div className="rounded-2xl bg-amber-500/10 border border-amber-500/20 p-4 flex gap-3 text-sm text-amber-200/90">
        <Info className="h-5 w-5 shrink-0 text-amber-400 mt-0.5" />
        <p className="text-xs leading-relaxed">
          <strong>Strict Discipline Notice:</strong> Incomplete daily targets will forfeit bonus XP & 🐵 Coins. Ensure you solve full Mock Tests and evaluate Descriptive Room answers before midnight to maintain maximum daily academic velocity.
        </p>
      </div>
    </div>
  );
};

