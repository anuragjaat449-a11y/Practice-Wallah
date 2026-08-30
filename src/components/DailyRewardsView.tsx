import React, { useState } from "react";
import { StudentProfile, UserInventory, ChapterNote, FocusState, TestRecord } from "../types";
import { BOUNTY_QUESTS, SPIN_REWARDS, BountyQuest, SpinReward } from "../lib/storeData";
import { playSound } from "../lib/audio";
import { awardXP } from "../lib/xp";
import {
  Sparkles,
  CheckCircle2,
  Clock,
  Gift,
  Coins,
  Award,
  MessageCircle,
  ExternalLink
} from "lucide-react";

interface DailyRewardsViewProps {
  profile: StudentProfile | null;
  onUpdateProfile: (updates: Partial<StudentProfile>) => void;
  chapterNotes?: Record<string, ChapterNote>;
  focusState?: FocusState;
  testHistory?: TestRecord[];
}

export const DailyRewardsView: React.FC<DailyRewardsViewProps> = ({
  profile,
  onUpdateProfile,
  chapterNotes = {},
  focusState,
  testHistory = [],
}) => {
  const [isSpinning, setIsSpinning] = useState(false);
  const [spinResult, setSpinResult] = useState<SpinReward | null>(null);
  const [spinRotation, setSpinRotation] = useState(0);

  const coins = profile?.hagguCoins || 0;
  const inventory: UserInventory = profile?.inventory || {
    items: { lifeline_50_50: 3 },
    unlockedTitles: ["Aspirant"],
    unlockedThemes: ["dark"],
    activeBoosters: [],
    completedBounties: {},
  };

  const todayDateStr = new Date().toISOString().split("T")[0];
  const canSpinToday = inventory.lastDailySpinDate !== todayDateStr;

  const handleSpinWheel = () => {
    if (!canSpinToday || isSpinning) return;

    setIsSpinning(true);
    setSpinResult(null);

    const randomIndex = Math.floor(Math.random() * SPIN_REWARDS.length);
    const selectedReward = SPIN_REWARDS[randomIndex];

    const segmentAngle = 360 / SPIN_REWARDS.length;
    const targetAngle = 360 - (randomIndex * segmentAngle + segmentAngle / 2);
    const fullSpins = 360 * 5;
    const newRotation = spinRotation + fullSpins + (targetAngle - (spinRotation % 360));

    setSpinRotation(newRotation);
    playSound("tick");

    setTimeout(() => {
      setIsSpinning(false);
      setSpinResult(selectedReward);
      playSound("levelUp");

      const profileUpdates: Partial<StudentProfile> = {};

      if (selectedReward.type === "coins") {
        profileUpdates.hagguCoins = coins + (selectedReward.amount || 0);
      } else if (selectedReward.type === "booster") {
        const existingBoosters = inventory.activeBoosters || [];
        const newBooster = {
          id: selectedReward.id,
          name: selectedReward.label,
          multiplier: 2,
          expiresAt: Date.now() + 2 * 60 * 60 * 1000,
        };
        profileUpdates.inventory = {
          ...inventory,
          activeBoosters: [...existingBoosters, newBooster],
          lastDailySpinDate: todayDateStr,
        };
      } else if (selectedReward.type === "powerup") {
        const items = inventory.items || {};
        const itemId = selectedReward.itemId || "lifeline_50_50";
        profileUpdates.inventory = {
          ...inventory,
          items: {
            ...items,
            [itemId]: (items[itemId] || 0) + (selectedReward.amount || 1),
          },
          lastDailySpinDate: todayDateStr,
        };
      }

      if (!profileUpdates.inventory) {
        profileUpdates.inventory = {
          ...inventory,
          lastDailySpinDate: todayDateStr,
        };
      }

      onUpdateProfile(profileUpdates);
    }, 4000);
  };

  const getBountyProgress = (bounty: BountyQuest) => {
    switch (bounty.type) {
      case "focus_minutes": {
        const totalMinutes = Math.floor((focusState?.total || 0) / 60);
        return { current: totalMinutes, max: 30, isComplete: totalMinutes >= 30 };
      }
      case "test_score": {
        // Strict: Test must have >= 70% score
        const highScoringTests = testHistory.filter((t) => t.score >= 70);
        return { current: highScoringTests.length > 0 ? 1 : 0, max: 1, isComplete: highScoringTests.length > 0 };
      }
      case "subjective_test": {
        const subCount = profile?.aiUsageStats?.descriptiveRoomCount || 0;
        return { current: Math.min(subCount, 1), max: 1, isComplete: subCount >= 1 };
      }
      case "spaced_revision": {
        const revisedChapters = Object.values(chapterNotes).filter((n) => (n.revisionCount || 0) >= 1);
        return { current: Math.min(revisedChapters.length, 2), max: 2, isComplete: revisedChapters.length >= 2 };
      }
      case "flashcards_reviewed": {
        const highScoringTests = testHistory.filter((t) => t.score >= 60);
        const cardCount = highScoringTests.length * 5;
        return { current: Math.min(cardCount, 10), max: 10, isComplete: cardCount >= 10 };
      }
      case "error_review": {
        const hasReviewed = (testHistory.length >= 2) || ((profile?.aiUsageStats?.mockTestsCount || 0) >= 2);
        return { current: hasReviewed ? 1 : 0, max: 1, isComplete: hasReviewed };
      }
      case "chapter_mastery": {
        const completedCount = Object.values(chapterNotes).filter((n) => (n.noteContent && n.noteContent.trim().length > 30) || (n.revisionCount || 0) >= 1).length;
        return { current: Math.min(completedCount, 1), max: 1, isComplete: completedCount >= 1 };
      }
      default:
        return { current: 0, max: 1, isComplete: false };
    }
  };

  const handleClaimBounty = (bounty: BountyQuest) => {
    const isAlreadyClaimed = inventory.completedBounties?.[bounty.id] === todayDateStr;
    if (isAlreadyClaimed) return;

    playSound("levelUp");
    awardXP(bounty.rewardXP);

    onUpdateProfile({
      hagguCoins: coins + bounty.rewardCoins,
      inventory: {
        ...inventory,
        completedBounties: {
          ...(inventory.completedBounties || {}),
          [bounty.id]: todayDateStr,
        },
      },
    });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Top Banner Overview */}
      <div className="rounded-3xl border border-amber-500/30 bg-gradient-to-r from-amber-950/40 via-slate-900/80 to-slate-950 p-6 shadow-2xl backdrop-blur-md flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0">
            <Gift className="h-8 w-8 animate-bounce" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30">
                VIP Daily Rewards Hub
              </span>
              <span className="text-xs text-slate-400 font-mono">Resets Every 24 Hours</span>
            </div>
            <h2 className="text-2xl font-black font-display text-white mt-1">
              Daily Fortune Spin & Academic Bounties
            </h2>
            <p className="text-xs text-slate-400 mt-0.5 max-w-xl leading-relaxed">
              Spin the daily fortune wheel every 24 hours and complete daily study bounties to earn 🐵 Coins, XP boosts, and 50-50 lifelines!
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0">
          <a
            href="https://whatsapp.com/channel/0029Vb97XTt4SpkBoZMhro3m"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2.5 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/30 text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-[0_0_15px_rgba(16,185,129,0.2)]"
          >
            <MessageCircle className="h-4 w-4 text-emerald-400" />
            <span>Get Secret Redeem Codes</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>

          <div className="px-4 py-2.5 rounded-2xl bg-black/40 border border-amber-500/30 text-center">
            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Daily Spin Status</div>
            <div className="text-xs font-black font-mono mt-0.5">
              {canSpinToday ? (
                <span className="text-emerald-400 flex items-center gap-1">
                  <Sparkles className="h-3.5 w-3.5" /> FREE SPIN READY
                </span>
              ) : (
                <span className="text-slate-500 flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" /> CLAIMED TODAY
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Grid Layout: Left (Spin Wheel), Right (Daily Bounties) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: Interactive Spin Wheel */}
        <div className="lg:col-span-5 rounded-3xl border border-amber-500/20 bg-slate-900/60 p-6 backdrop-blur-md flex flex-col items-center justify-between min-h-[500px] text-center shadow-xl relative overflow-hidden">
          <div className="space-y-1 z-10">
            <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30 inline-flex items-center gap-1">
              <Sparkles className="h-3 w-3 text-amber-400" />
              Daily Lucky Wheel
            </span>
            <h3 className="text-xl font-black text-white font-display">
              Spin to Win Prizes!
            </h3>
            <p className="text-xs text-slate-400">
              1 Free Spin granted every 24 hours.
            </p>
          </div>

          {/* Wheel Container */}
          <div className="relative my-6 flex items-center justify-center">
            {/* Pointer Arrow */}
            <div className="absolute -top-4 z-20 w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-t-[20px] border-t-amber-400 drop-shadow-[0_0_12px_rgba(245,158,11,1)]" />

            {/* Rotating Wheel */}
            <div
              className="h-64 w-64 md:h-72 md:w-72 rounded-full border-4 border-amber-400/50 p-2 relative shadow-[0_0_50px_rgba(245,158,11,0.25)] transition-transform duration-[4000ms]"
              style={{
                transform: `rotate(${spinRotation}deg)`,
                transitionTimingFunction: "cubic-bezier(0.15, 0.9, 0.2, 1)",
              }}
            >
              <div className="h-full w-full rounded-full overflow-hidden relative bg-slate-950 border border-white/20">
                {SPIN_REWARDS.map((r, i) => {
                  const angle = (360 / SPIN_REWARDS.length) * i;
                  return (
                    <div
                      key={r.id}
                      className="absolute top-0 left-1/2 -translate-x-1/2 w-28 h-1/2 origin-bottom flex flex-col items-center pt-3 text-center"
                      style={{
                        transform: `rotate(${angle}deg)`,
                      }}
                    >
                      <span className="text-[11px] font-black text-white tracking-wider uppercase font-mono drop-shadow">
                        {r.label}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Center Hub */}
              <div className="absolute inset-0 m-auto h-14 w-14 rounded-full bg-slate-900 border-2 border-amber-400 flex items-center justify-center shadow-lg z-10">
                <Sparkles className={`h-6 w-6 text-amber-400 ${isSpinning ? 'animate-spin' : ''}`} />
              </div>
            </div>
          </div>

          {/* Action Button */}
          <div className="w-full z-10 space-y-3">
            {canSpinToday ? (
              <button
                onClick={handleSpinWheel}
                disabled={isSpinning}
                className={`w-full py-3.5 rounded-2xl text-sm font-black transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  isSpinning
                    ? "bg-slate-800 text-slate-500 cursor-wait"
                    : "bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 hover:from-amber-400 hover:to-yellow-400 shadow-[0_0_25px_rgba(245,158,11,0.4)] hover:scale-[1.02] active:scale-95"
                }`}
              >
                <Gift className="h-5 w-5" />
                {isSpinning ? "Spinning Wheel..." : "SPIN FOR FREE REWARD!"}
              </button>
            ) : (
              <div className="w-full py-3 rounded-xl bg-white/5 border border-white/10 text-slate-400 text-xs font-mono font-bold flex items-center justify-center gap-2">
                <Clock className="h-4 w-4 text-slate-500" />
                Spin claimed today! Next spin ready tomorrow.
              </div>
            )}

            {/* Spin Result Notification */}
            {spinResult && (
              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-amber-500/20 via-yellow-500/20 to-amber-500/20 border border-amber-500/50 text-white animate-in zoom-in-95">
                <div className="text-[10px] font-bold text-amber-300 uppercase tracking-wider">
                  🎉 Winner Announcement!
                </div>
                <div className="text-lg font-black text-amber-400 font-display">
                  {spinResult.label}
                </div>
                <p className="text-[11px] text-slate-300 mt-0.5">
                  Prize automatically added to your profile!
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Daily Bounties Board */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-900/60 border border-white/10 backdrop-blur-md">
            <div className="flex items-center gap-2">
              <Coins className="h-5 w-5 text-amber-400" />
              <div>
                <h3 className="text-base font-black text-white">Daily Academic Bounties</h3>
                <p className="text-xs text-slate-400">Complete tasks to earn 🐵 coins & XP every day</p>
              </div>
            </div>
            <span className="text-[11px] font-mono text-amber-400 bg-amber-500/10 px-3 py-1 rounded-xl border border-amber-500/20">
              {BOUNTY_QUESTS.filter(b => inventory.completedBounties?.[b.id] === todayDateStr).length} / {BOUNTY_QUESTS.length} Claimed
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {BOUNTY_QUESTS.map((bounty) => {
              const progress = getBountyProgress(bounty);
              const isClaimedToday = inventory.completedBounties?.[bounty.id] === todayDateStr;

              return (
                <div
                  key={bounty.id}
                  className="rounded-2xl border border-white/10 bg-slate-900/50 p-5 flex flex-col justify-between backdrop-blur-md hover:border-amber-500/30 transition-colors"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <h4 className="font-bold text-white text-sm flex items-center gap-2">
                        <Award className="h-4 w-4 text-amber-400" />
                        {bounty.title}
                      </h4>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-300 text-xs font-mono font-black border border-amber-500/20">
                          +{bounty.rewardCoins} 🐵
                        </span>
                        <span className="px-2.5 py-1 rounded-lg bg-blue-500/10 text-blue-300 text-xs font-mono font-black border border-blue-500/20">
                          +{bounty.rewardXP} XP
                        </span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-400 leading-relaxed mb-4">
                      {bounty.description}
                    </p>

                    {/* Progress Bar */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[11px] font-mono text-slate-400">
                        <span>Quest Progress</span>
                        <span>{progress.current} / {progress.max}</span>
                      </div>
                      <div className="h-2.5 w-full bg-white/5 rounded-full overflow-hidden border border-white/10">
                        <div
                          className="h-full bg-gradient-to-r from-amber-500 to-yellow-400 transition-all duration-500"
                          style={{
                            width: `${Math.min(100, Math.round((progress.current / progress.max) * 100))}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-white/5 flex items-center justify-end">
                    {isClaimedToday ? (
                      <span className="px-3.5 py-1.5 rounded-xl bg-white/5 border border-white/10 text-slate-500 text-xs font-bold flex items-center gap-1.5">
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                        Reward Claimed Today
                      </span>
                    ) : (
                      <button
                        onClick={() => handleClaimBounty(bounty)}
                        disabled={!progress.isComplete}
                        className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
                          progress.isComplete
                            ? "bg-amber-500 text-slate-950 hover:bg-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.3)] animate-pulse"
                            : "bg-white/5 border border-white/10 text-slate-500 cursor-not-allowed"
                        }`}
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        {progress.isComplete ? "Claim Bounty Reward" : "In Progress"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
};
