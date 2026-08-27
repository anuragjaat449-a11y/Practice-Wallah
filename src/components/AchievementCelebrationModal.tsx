import React, { useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, Trophy, Coins, Zap, Flame, Award, X } from "lucide-react";
import confetti from "canvas-confetti";

interface AchievementModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle: string;
  rewardCoins?: number;
  rewardXp?: number;
  theme?: string;
}

export const AchievementCelebrationModal: React.FC<AchievementModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  rewardCoins = 0,
  rewardXp = 0,
  theme = "dark",
}) => {
  useEffect(() => {
    if (isOpen) {
      // Trigger festive theme-specific confetti cannons
      const count = 200;
      const defaults = {
        origin: { y: 0.7 },
        zIndex: 9999,
      };

      const colors =
        theme === "anime"
          ? ["#ec4899", "#a855f7", "#38bdf8", "#fb7185"]
          : theme === "diwali"
          ? ["#fbbf24", "#f59e0b", "#ef4444", "#ffffff"]
          : theme === "rakshabandhan"
          ? ["#e11d48", "#f59e0b", "#fb7185", "#ffd700"]
          : theme === "matrix"
          ? ["#22c55e", "#4ade80", "#86efac", "#15803d"]
          : theme === "synthwave"
          ? ["#f43f5e", "#06b6d4", "#a855f7", "#fbbf24"]
          : ["#3b82f6", "#60a5fa", "#93c5fd", "#fbbf24"];

      confetti({
        ...defaults,
        particleCount: count * 0.5,
        spread: 80,
        colors,
      });

      setTimeout(() => {
        confetti({
          ...defaults,
          particleCount: count * 0.5,
          spread: 120,
          colors,
        });
      }, 250);
    }
  }, [isOpen, theme]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl">
      <motion.div
        initial={{ scale: 0.8, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.8, opacity: 0, y: 20 }}
        className={`relative w-full max-w-md p-6 rounded-3xl border text-center shadow-2xl overflow-hidden ${
          theme === "anime"
            ? "bg-slate-950/90 border-pink-500 shadow-[0_0_50px_rgba(236,72,153,0.5)]"
            : theme === "diwali"
            ? "bg-[#250f02]/95 border-amber-400 shadow-[0_0_50px_rgba(245,158,11,0.6)]"
            : theme === "rakshabandhan"
            ? "bg-[#2a040e]/95 border-rose-500 shadow-[0_0_50px_rgba(225,29,72,0.6)]"
            : theme === "matrix"
            ? "bg-black/95 border-emerald-400 font-mono shadow-[0_0_50px_rgba(34,197,94,0.6)]"
            : theme === "synthwave"
            ? "bg-[#18092e]/95 border-cyan-400 shadow-[0_0_50px_rgba(6,182,212,0.6)]"
            : "bg-slate-900/95 border-blue-500 shadow-[0_0_40px_rgba(59,130,246,0.4)]"
        }`}
      >
        {/* Glow ambient background circle */}
        <div
          className={`absolute -top-24 left-1/2 -translate-x-1/2 w-48 h-48 rounded-full blur-3xl opacity-60 pointer-events-none ${
            theme === "anime"
              ? "bg-pink-500"
              : theme === "diwali"
              ? "bg-amber-500"
              : theme === "rakshabandhan"
              ? "bg-rose-500"
              : theme === "matrix"
              ? "bg-emerald-500"
              : "bg-blue-500"
          }`}
        />

        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Big Icon Emblem */}
        <div className="relative mb-4 flex justify-center">
          <motion.div
            initial={{ rotate: -15, scale: 0 }}
            animate={{ rotate: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 15 }}
            className={`w-20 h-20 rounded-2xl flex items-center justify-center text-white shadow-xl ${
              theme === "anime"
                ? "bg-gradient-to-br from-pink-500 to-purple-600 shadow-[0_0_30px_rgba(236,72,153,0.8)] ring-2 ring-pink-300"
                : theme === "diwali"
                ? "bg-gradient-to-br from-amber-400 to-red-600 shadow-[0_0_30px_rgba(245,158,11,0.9)] ring-2 ring-amber-300"
                : theme === "rakshabandhan"
                ? "bg-gradient-to-br from-rose-600 to-amber-500 shadow-[0_0_30px_rgba(225,29,72,0.8)] ring-2 ring-rose-300"
                : theme === "matrix"
                ? "bg-emerald-950 border-2 border-emerald-400 shadow-[0_0_30px_rgba(34,197,94,0.8)] text-emerald-400"
                : "bg-gradient-to-br from-blue-500 to-indigo-600 shadow-[0_0_25px_rgba(59,130,246,0.6)]"
            }`}
          >
            {theme === "anime" ? (
              <Zap className="w-10 h-10 animate-bounce" />
            ) : theme === "diwali" ? (
              <Flame className="w-10 h-10 animate-bounce" />
            ) : (
              <Trophy className="w-10 h-10 animate-bounce" />
            )}
          </motion.div>
        </div>

        {/* Celebration Title & Description */}
        <h3 className="text-2xl font-black text-white tracking-wide uppercase mb-2">
          {title}
        </h3>
        <p className="text-sm text-slate-300 mb-6 leading-relaxed">
          {subtitle}
        </p>

        {/* Reward Chips */}
        <div className="flex items-center justify-center gap-3 mb-6">
          {rewardCoins > 0 && (
            <div className="px-4 py-2 rounded-2xl bg-amber-500/20 border border-amber-400/50 flex items-center gap-2 text-amber-300 font-bold shadow-[0_0_15px_rgba(245,158,11,0.25)]">
              <Coins className="w-5 h-5 text-amber-400" />
              <span>+{rewardCoins.toLocaleString()} 🐵 Coins</span>
            </div>
          )}
          {rewardXp > 0 && (
            <div className="px-4 py-2 rounded-2xl bg-blue-500/20 border border-blue-400/50 flex items-center gap-2 text-blue-300 font-bold shadow-[0_0_15px_rgba(59,130,246,0.25)]">
              <Award className="w-5 h-5 text-blue-400" />
              <span>+{rewardXp} XP</span>
            </div>
          )}
        </div>

        <button
          onClick={onClose}
          className="w-full py-3.5 px-6 rounded-2xl font-black text-sm uppercase tracking-wider bg-blue-500 text-white shadow-xl cursor-pointer"
        >
          CLAIM & CONTINUE ✨
        </button>
      </motion.div>
    </div>
  );
};
