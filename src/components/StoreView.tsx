import React, { useState } from "react";
import { StudentProfile } from "../types";
import { ShoppingBag, Zap, Skull, Crown, FileText, Lock, Sparkles, CheckCircle2 } from "lucide-react";

interface StoreViewProps {
  profile: StudentProfile | null;
  onUpdateProfile: (updates: Partial<StudentProfile>) => void;
}

export const StoreView: React.FC<StoreViewProps> = ({ profile, onUpdateProfile }) => {
  const coins = profile?.hagguCoins || 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-3xl border border-white/20 bg-slate-900/60 p-6 shadow-float backdrop-blur-md relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-20 pointer-events-none">
          <ShoppingBag className="h-32 w-32 text-amber-400" />
        </div>
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl font-black font-display text-white flex items-center gap-2">
              <ShoppingBag className="h-6 w-6 text-amber-400" />
              Haggu Coin Store
            </h2>
            <p className="text-[#91ab9d] text-sm mt-2 max-w-md leading-relaxed">
              Spend your hard-earned rare Haggu Coins on premium perks, boosts, and elite AI features. 
            </p>
          </div>
          
          <div className="flex flex-col items-center justify-center p-4 rounded-2xl bg-[#07120f] border border-amber-400/20 shadow-neon min-w-[140px]">
            <span className="text-[10px] font-bold text-[#91ab9d] uppercase tracking-wider mb-1">Your Balance</span>
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-amber-400" />
              <span className="text-3xl font-black text-white">{coins}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Coming Soon Banner */}
      <div className="flex flex-col items-center justify-center p-16 border border-dashed border-white/10 rounded-3xl bg-slate-900/20 text-center">
        <div className="h-16 w-16 bg-amber-400/10 rounded-full flex items-center justify-center mb-4 border border-amber-400/20">
          <Sparkles className="h-8 w-8 text-amber-400" />
        </div>
        <h3 className="text-2xl font-black text-white font-display mb-2">Coming Soon!</h3>
        <p className="text-[#91ab9d] max-w-sm text-sm leading-relaxed">
          The Haggu Coin store is currently being restocked with amazing new features and rewards. Keep collecting coins and check back soon!
        </p>
      </div>
    </div>
  );
};
