import React, { useState, useEffect, useRef } from "react";
import { StudentProfile, UserInventory, ActiveBooster, SubjectProgress, ChapterNote, FocusState, TestRecord } from "../types";
import { 
  STORE_CATALOG, 
  BOUNTY_QUESTS, 
  SPIN_REWARDS, 
  StoreItem, 
  BountyQuest, 
  SpinReward 
} from "../lib/storeData";
import { getActiveFestivalTheme, FESTIVALS } from "../lib/festivalUtils";
import { playSound } from "../lib/audio";
import { awardXP } from "../lib/xp";
import {
  ShoppingBag,
  Zap,
  Sparkles,
  ShieldAlert,
  BrainCircuit,
  FileCode2,
  Flame,
  Crown,
  Swords,
  FlaskConical,
  Dna,
  Moon,
  Trophy,
  Palette,
  CheckCircle2,
  Package,
  Clock,
  RotateCw,
  Gift,
  Coins,
  ChevronRight,
  Award,
  Timer,
  Layers,
  Sparkle,
  Check,
  Play,
  Lock,
  MessageCircle,
  ExternalLink,
  ArrowUpRight,
  HeartHandshake,
  Terminal,
  Sun
} from "lucide-react";

interface StoreViewProps {
  profile: StudentProfile | null;
  onUpdateProfile: (updates: Partial<StudentProfile>) => void;
  chapterNotes?: Record<string, ChapterNote>;
  focusState?: FocusState;
  testHistory?: TestRecord[];
  onNavigateToNotes?: () => void;
  onNavigateToPractice?: () => void;
  initialTab?: "catalog" | "inventory";
}

export const StoreView: React.FC<StoreViewProps> = ({
  profile,
  onUpdateProfile,
  chapterNotes = {},
  focusState,
  testHistory = [],
  onNavigateToNotes,
  onNavigateToPractice,
  initialTab = "catalog",
}) => {
  const [activeTab, setActiveTab] = useState<"catalog" | "inventory">(initialTab === "inventory" ? "inventory" : "catalog");
  const [selectedCategory, setSelectedCategory] = useState<"all" | "powerup" | "booster" | "theme">("all");
  const [purchaseSuccessItem, setPurchaseSuccessItem] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(Date.now());

  // Update timer every second for active boosters
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const coins = profile?.hagguCoins || 0;
  const inventory: UserInventory = profile?.inventory || {
    items: {
      lifeline_50_50: 3, // starter gift
    },
    unlockedTitles: ["Aspirant"],
    unlockedThemes: ["dark"],
    activeBoosters: [],
    completedBounties: {},
  };

  const equippedTheme = profile?.theme || "dark";
  const activeFestival = getActiveFestivalTheme();
  const festivalInfo = activeFestival ? FESTIVALS[activeFestival] : null;

  // Filter active boosters that haven't expired
  const activeBoosters = (inventory.activeBoosters || []).filter(
    (b) => b.expiresAt > currentTime
  );

  // Check if daily spin is available today
  const todayDateStr = new Date().toISOString().split("T")[0];
  const canSpinToday = inventory.lastDailySpinDate !== todayDateStr;

  // Icon map for store items
  const renderItemIcon = (iconName: string, className: string = "h-5 w-5") => {
    switch (iconName) {
      case "Zap":
        return <Zap className={className} />;
      case "ShieldAlert":
        return <ShieldAlert className={className} />;
      case "BrainCircuit":
        return <BrainCircuit className={className} />;
      case "FileCode2":
        return <FileCode2 className={className} />;
      case "Flame":
        return <Flame className={className} />;
      case "Sparkles":
        return <Sparkles className={className} />;
      case "Crown":
        return <Crown className={className} />;
      case "Trophy":
        return <Trophy className={className} />;
      case "Palette":
        return <Palette className={className} />;
      case "HeartHandshake":
        return <HeartHandshake className={className} />;
      case "Terminal":
        return <Terminal className={className} />;
      case "Sun":
        return <Sun className={className} />;
      default:
        return <ShoppingBag className={className} />;
    }
  };

  // Handle purchasing an item
  const handlePurchase = (item: StoreItem) => {
    if (coins < item.price) {
      playSound("wrong");
      return;
    }

    const updatedCoins = coins - item.price;
    const updatedInventory: UserInventory = {
      ...inventory,
      items: { ...inventory.items },
      unlockedThemes: [...(inventory.unlockedThemes || [])],
      activeBoosters: [...(inventory.activeBoosters || [])],
    };

    let updatedProfileUpdates: Partial<StudentProfile> = {
      hagguCoins: updatedCoins,
    };

    if (item.category === "powerup") {
      const currentCount = updatedInventory.items[item.id] || 0;
      const addQty = item.packQuantity || 1;
      updatedInventory.items[item.id] = currentCount + addQty;
    } else if (item.category === "booster") {
      const durationMs = (item.durationHours || 2) * 3600 * 1000;
      const existingBoosterIdx = updatedInventory.activeBoosters?.findIndex(
        (b) => b.id === (item.effectKey || item.id)
      );

      if (existingBoosterIdx !== undefined && existingBoosterIdx >= 0 && updatedInventory.activeBoosters) {
        const existing = updatedInventory.activeBoosters[existingBoosterIdx];
        const baseTime = Math.max(Date.now(), existing.expiresAt);
        updatedInventory.activeBoosters[existingBoosterIdx] = {
          ...existing,
          expiresAt: baseTime + durationMs,
        };
      } else {
        const newBooster: ActiveBooster = {
          id: item.effectKey || item.id,
          name: item.name,
          multiplier: item.multiplier || 2,
          expiresAt: Date.now() + durationMs,
        };
        updatedInventory.activeBoosters = [
          ...(updatedInventory.activeBoosters || []).filter((b) => b.expiresAt > Date.now()),
          newBooster,
        ];
      }
    } else if (item.category === "theme") {
      const themeKey = (item.effectKey || "dark") as any;
      if (!updatedInventory.unlockedThemes.includes(themeKey)) {
        updatedInventory.unlockedThemes.push(themeKey);
      }
      updatedInventory.equippedTheme = themeKey;
      updatedProfileUpdates.theme = themeKey;
    }

    updatedProfileUpdates.inventory = updatedInventory;
    onUpdateProfile(updatedProfileUpdates);

    playSound("levelUp");
    setPurchaseSuccessItem(item.name);
    setTimeout(() => setPurchaseSuccessItem(null), 3000);
  };

  // Equip theme
  const handleEquipTheme = (theme: any) => {
    const updatedInventory: UserInventory = {
      ...inventory,
      equippedTheme: theme,
    };
    onUpdateProfile({
      theme,
      inventory: updatedInventory,
    });
    playSound("correct");
  };

  // Format time remaining for active boosters
  const formatTimeLeft = (expiresAt: number) => {
    const diff = Math.max(0, Math.floor((expiresAt - currentTime) / 1000));
    const hours = Math.floor(diff / 3600);
    const mins = Math.floor((diff % 3600) / 60);
    const secs = diff % 60;
    if (hours > 0) return `${hours}h ${mins}m ${secs}s`;
    return `${mins}m ${secs}s`;
  };

  const filteredCatalog = STORE_CATALOG.filter((item) => {
    if (selectedCategory === "all") return true;
    return item.category === selectedCategory;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Top Banner & Economy Overview */}
      <div className="relative overflow-hidden rounded-3xl border border-amber-500/20 bg-gradient-to-br from-slate-900/90 via-[#071318] to-slate-950 p-6 md:p-8 shadow-2xl backdrop-blur-md">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <ShoppingBag className="h-64 w-64 text-amber-400" />
        </div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                <Sparkles className="h-3 w-3 text-amber-400" />
                Aspirant Game Economy
              </span>
            </div>
            <h1 className="text-3xl md:text-4xl font-black font-display text-white tracking-tight flex items-center gap-3">
              🐵 Store
            </h1>
            <p className="text-slate-400 text-sm max-w-xl leading-relaxed">
              Power up your study sessions with 50-50 Lifelines, 2x XP Turbo Boosters, custom visual skins, and active powerups. Earn 🐵 coins from mock tests and daily bounties!
            </p>
          </div>

          {/* Stats Bar */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-black/40 border border-amber-500/30 shadow-[0_0_20px_rgba(245,158,11,0.15)]">
              <div className="h-10 w-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center">
                <Sparkles className="h-6 w-6 text-amber-400 animate-bounce" />
              </div>
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Your Balance</div>
                <div className="text-2xl font-black text-amber-300 font-mono flex items-center gap-1.5">
                  {coins} <span className="text-xs font-semibold text-amber-500/80">Coins</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-black/40 border border-blue-500/30 shadow-[0_0_20px_rgba(59,130,246,0.15)]">
              <div className="h-10 w-10 rounded-xl bg-blue-500/20 border border-blue-500/40 flex items-center justify-center">
                <Trophy className="h-6 w-6 text-blue-400" />
              </div>
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total XP / Level</div>
                <div className="text-2xl font-black text-blue-300 font-mono">
                  {profile?.xp || 0} <span className="text-xs font-semibold text-blue-400">Lvl {profile?.level || 1}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Active Boosters Live Indicator Bar */}
        {activeBoosters.length > 0 && (
          <div className="mt-6 pt-5 border-t border-white/10 flex flex-wrap items-center gap-3">
            <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
              <Flame className="h-4 w-4 text-orange-400 animate-pulse" /> Active Boosters:
            </span>
            {activeBoosters.map((booster) => (
              <div
                key={booster.id}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-orange-500/10 border border-orange-500/30 text-orange-300 text-xs font-mono font-bold animate-pulse"
              >
                <Flame className="h-3.5 w-3.5 text-orange-400" />
                <span>{booster.name}</span>
                <span className="px-1.5 py-0.5 rounded bg-black/40 text-[10px] text-orange-200 border border-orange-500/20">
                  {formatTimeLeft(booster.expiresAt)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Success Notification Alert */}
      {purchaseSuccessItem && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/40 text-emerald-300 text-sm font-bold flex items-center justify-between shadow-lg animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-emerald-400" />
            <span>Successfully unlocked <strong>{purchaseSuccessItem}</strong>!</span>
          </div>
          <span className="text-xs text-emerald-400/80 font-mono">Inventory updated</span>
        </div>
      )}

      {/* Main Tabs Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div className="flex items-center gap-2 bg-slate-900/60 p-1 rounded-2xl border border-white/10 backdrop-blur-md">
          <button
            onClick={() => setActiveTab("catalog")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer ${
              activeTab === "catalog"
                ? "bg-amber-500 text-slate-950 shadow-[0_0_15px_rgba(245,158,11,0.3)]"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <ShoppingBag className="h-4 w-4" />
            🐵 Store Catalog
          </button>
          <button
            onClick={() => setActiveTab("inventory")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer relative ${
              activeTab === "inventory"
                ? "bg-amber-500 text-slate-950 shadow-[0_0_15px_rgba(245,158,11,0.3)]"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Package className="h-4 w-4" />
            My Inventory
            {Object.values(inventory.items).reduce((a, b) => a + b, 0) > 0 && (
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
            )}
          </button>
        </div>

        {activeTab === "catalog" && (
          <div className="flex items-center gap-1.5 bg-slate-900/40 p-1 rounded-xl border border-white/5 text-xs font-semibold overflow-x-auto">
            {(["all", "powerup", "booster", "theme"] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg capitalize transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-white/10 text-white font-bold"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {cat === "all" ? "All Items" : cat === "powerup" ? "Power-Ups" : cat === "booster" ? "Boosters" : "Themes"}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* TAB 1: CATALOG */}
      {activeTab === "catalog" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCatalog.map((item) => {
            const isOwnedTheme = item.category === "theme" && inventory.unlockedThemes.includes((item.effectKey || "dark") as any);
            const currentOwnedCount = inventory.items[item.id] || 0;
            const canAfford = coins >= item.price;

            return (
              <div
                key={item.id}
                className="group relative flex flex-col justify-between rounded-3xl border border-white/10 bg-slate-900/50 p-5 shadow-lg backdrop-blur-md transition-all hover:border-amber-500/40 hover:bg-slate-900/80 hover:shadow-2xl"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="h-12 w-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 group-hover:scale-110 transition-transform">
                      {renderItemIcon(item.icon, "h-6 w-6")}
                    </div>
                    {item.badge && (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-white/5 border border-white/10 text-slate-300">
                        {item.badge}
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-black text-white group-hover:text-amber-300 transition-colors">
                    {item.name}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                    {item.description}
                  </p>

                  {/* Quantity owned tag if consumable */}
                  {item.category === "powerup" && currentOwnedCount > 0 && (
                    <div className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono font-bold">
                      <Check className="h-3.5 w-3.5" />
                      In Inventory: {currentOwnedCount}
                    </div>
                  )}
                </div>

                <div className="mt-5 pt-4 border-t border-white/5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5 text-amber-300 font-mono font-black text-lg">
                    <Sparkles className="h-4 w-4 text-amber-400" />
                    <span>{item.price}</span>
                    <span className="text-xs font-normal text-slate-400">Coins</span>
                  </div>

                  {isOwnedTheme ? (
                    <button
                      disabled
                      className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-slate-400 text-xs font-bold flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      Owned
                    </button>
                  ) : (
                    <button
                      onClick={() => handlePurchase(item)}
                      disabled={!canAfford}
                      className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
                        canAfford
                          ? "bg-amber-500 text-slate-950 hover:bg-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.25)] hover:scale-105 active:scale-95"
                          : "bg-white/5 border border-white/10 text-slate-500 cursor-not-allowed"
                      }`}
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      {canAfford ? "Unlock" : "Need Coins"}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: INVENTORY & EQUIPPABLES */}
      {activeTab === "inventory" && (
        <div className="space-y-8">
          {/* Section: Usable Power-Ups */}
          <div className="space-y-4">
            <h3 className="text-lg font-black text-white flex items-center gap-2">
              <Package className="h-5 w-5 text-amber-400" />
              Consumable Power-Ups
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* 50-50 Lifeline */}
              <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-5 backdrop-blur-md flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="h-10 w-10 rounded-xl bg-blue-500/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
                      <Zap className="h-5 w-5" />
                    </div>
                    <span className="text-xl font-black font-mono text-white">
                      {inventory.items["lifeline_50_50"] || 0}
                      <span className="text-xs text-slate-400 font-normal"> left</span>
                    </span>
                  </div>
                  <h4 className="font-bold text-white text-sm">50-50 Lifeline Passes</h4>
                  <p className="text-xs text-slate-400 mt-1">
                    Automatically available in Practice MCQs and Mock Tests to eliminate 2 wrong options.
                  </p>
                </div>
                {onNavigateToPractice && (
                  <button
                    onClick={onNavigateToPractice}
                    className="mt-4 w-full py-2 rounded-xl bg-blue-600/20 border border-blue-500/30 text-blue-300 text-xs font-bold hover:bg-blue-600/30 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    Open Practice Drills <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Streak Freeze */}
              <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-5 backdrop-blur-md flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="h-10 w-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                      <ShieldAlert className="h-5 w-5" />
                    </div>
                    <span className="text-xl font-black font-mono text-white">
                      {inventory.items["streak_freeze"] || 0}
                      <span className="text-xs text-slate-400 font-normal"> active</span>
                    </span>
                  </div>
                  <h4 className="font-bold text-white text-sm">Streak Freeze Shield</h4>
                  <p className="text-xs text-slate-400 mt-1">
                    Auto-protects your daily study streak and spaced revision schedules from resetting.
                  </p>
                </div>
                <div className="mt-4 text-[11px] font-mono text-emerald-400/80 bg-emerald-500/10 p-2 rounded-lg border border-emerald-500/20 text-center">
                  {(inventory.items["streak_freeze"] || 0) > 0 ? "🛡️ Active & Protecting" : "No shields available"}
                </div>
              </div>

              {/* Weakness Diagnostic */}
              <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-5 backdrop-blur-md flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="h-10 w-10 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
                      <BrainCircuit className="h-5 w-5" />
                    </div>
                    <span className="text-xl font-black font-mono text-white">
                      {inventory.items["weakness_diagnostic"] || 0}
                      <span className="text-xs text-slate-400 font-normal"> passes</span>
                    </span>
                  </div>
                  <h4 className="font-bold text-white text-sm">AI Weakness Remedial Pass</h4>
                  <p className="text-xs text-slate-400 mt-1">
                    Generates AI diagnostics on your error logs with customized practice questions.
                  </p>
                </div>
                {onNavigateToNotes && (
                  <button
                    onClick={onNavigateToNotes}
                    className="mt-4 w-full py-2 rounded-xl bg-purple-600/20 border border-purple-500/30 text-purple-300 text-xs font-bold hover:bg-purple-600/30 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    Open Notes Vault <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Section: Equip Theme Skins */}
          <div className="space-y-4 pt-4 border-t border-white/10">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-white flex items-center gap-2">
                <Palette className="h-5 w-5 text-purple-400" />
                Unlocked Visual Themes
              </h3>
              {festivalInfo && (
                <span className="text-xs text-amber-300 font-bold bg-amber-500/10 px-3 py-1 rounded-lg border border-amber-500/20">
                  {festivalInfo.icon} {festivalInfo.name} Auto-Activated
                </span>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {[
                { id: "dark", name: "Obsidian Slate (Default)", color: "bg-slate-900 border-slate-700", icon: "🌙" },
                { id: "anime", name: "🌸 Anime Shonen (Sakura & Ki)", color: "bg-[#25072e] border-pink-500/60 shadow-[0_0_10px_rgba(236,72,153,0.4)]", icon: "🌸" },
                { id: "diwali", name: "🪔 Shubh Deepawali (Sparks & Diyas)", color: "bg-[#2b1202] border-amber-400/70 shadow-[0_0_10px_rgba(245,158,11,0.5)]", icon: "🪔" },
                { id: "rakshabandhan", name: "🧵 Sacred Raksha Bandhan (Royal Silk)", color: "bg-[#2b040e] border-rose-500/60 shadow-[0_0_10px_rgba(225,29,72,0.4)]", icon: "🧵" },
                { id: "matrix", name: "⚡ Deep Matrix Laser Terminal", color: "bg-[#04200d] border-emerald-500/60 shadow-[0_0_10px_rgba(34,197,94,0.4)]", icon: "⚡" },
                { id: "synthwave", name: "🌆 Neon Synthwave 80s Outrun", color: "bg-[#210c3d] border-cyan-400/60 shadow-[0_0_10px_rgba(6,182,212,0.4)]", icon: "🌆" },
                { id: "hologram", name: "💎 Quantum Hologram Glass", color: "bg-[#081b40] border-sky-400/60 shadow-[0_0_10px_rgba(56,189,248,0.4)]", icon: "💎" },
              ].map((themeOpt) => {
                const isUnlocked = inventory.unlockedThemes.includes(themeOpt.id as any) || themeOpt.id === "dark" || themeOpt.id === activeFestival;
                const isEquipped = equippedTheme === themeOpt.id;

                return (
                  <div
                    key={themeOpt.id}
                    className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${
                      isEquipped
                        ? "bg-purple-500/10 border-purple-500/40 shadow-[0_0_15px_rgba(168,85,247,0.15)]"
                        : "bg-slate-900/40 border-white/10"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`h-8 w-8 rounded-lg border flex items-center justify-center ${themeOpt.color}`}>
                        <span className="text-sm">{themeOpt.icon}</span>
                      </div>
                      <div>
                        <div className="text-sm font-bold text-white">{themeOpt.name}</div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          {isEquipped ? "Active Theme" : isUnlocked ? "Available" : "Locked in Store"}
                          {themeOpt.id === activeFestival && " (Active Festival)"}
                        </div>
                      </div>
                    </div>

                    {isUnlocked ? (
                      isEquipped ? (
                        <span className="px-2 py-1 rounded-lg bg-purple-500/20 text-purple-300 text-[10px] font-black uppercase">
                          Active
                        </span>
                      ) : (
                        <button
                          onClick={() => handleEquipTheme(themeOpt.id)}
                          className="px-3 py-1.5 rounded-lg bg-white/10 text-white text-xs font-bold hover:bg-white/20 transition-colors cursor-pointer"
                        >
                          Apply
                        </button>
                      )
                    ) : (
                      <span className="flex items-center gap-1 text-slate-500 text-xs">
                        <Lock className="h-3.5 w-3.5" /> Locked
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
