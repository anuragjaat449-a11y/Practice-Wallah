import React, { useState } from "react";
import { StudentProfile } from "../types";
import { ShoppingBag, Zap, Skull, Crown, FileText, Lock, Sparkles, CheckCircle2 } from "lucide-react";
import { db } from "../lib/firebase";
import { doc, updateDoc } from "firebase/firestore";
import { playSound } from "../lib/audio";

interface StoreViewProps {
  profile: StudentProfile | null;
  onUpdateProfile: (updates: Partial<StudentProfile>) => void;
}

interface StoreItem {
  id: string;
  name: string;
  description: string;
  cost: number;
  icon: React.ReactNode;
  color: string;
  category: string;
}

export const StoreView: React.FC<StoreViewProps> = ({ profile, onUpdateProfile }) => {
  const [purchasing, setPurchasing] = useState<string | null>(null);
  
  const coins = profile?.hagguCoins || 0;

  // New, highly engaging features for students
  const storeItems: StoreItem[] = [
    {
      id: "double_xp",
      name: "Double XP Token",
      description: "Earn 2x XP from all tests and multiplayer matches for the next 24 hours. Grind the leaderboard!",
      cost: 2,
      icon: <Zap className="h-6 w-6" />,
      color: "text-amber-400",
      category: "Boosts"
    },
    {
      id: "savage_tutor",
      name: "Savage AI Mode",
      description: "Unlocks a hilariously strict, roasting AI tutor persona that roasts you when you make silly mistakes.",
      cost: 3,
      icon: <Skull className="h-6 w-6" />,
      color: "text-rose-400",
      category: "AI Upgrades"
    },
    {
      id: "elite_title",
      name: "Multiplayer Titles",
      description: "Unlock rare name tags like 'Physics God' or 'Topper' to flex on opponents in multiplayer rooms.",
      cost: 5,
      icon: <Crown className="h-6 w-6" />,
      color: "text-purple-400",
      category: "Cosmetics"
    },
    {
      id: "magic_cheat_sheet",
      name: "Magic Cheat Sheet",
      description: "The AI generates a perfectly compressed, high-yield 1-page summary PDF of any chapter for last-minute revision.",
      cost: 10,
      icon: <FileText className="h-6 w-6" />,
      color: "text-blue-400",
      category: "Superpowers"
    }
  ];

  const handlePurchase = async (item: StoreItem) => {
    if (!profile || coins < item.cost) return;
    
    setPurchasing(item.id);
    
    // Simulate network delay for effect
    setTimeout(async () => {
      try {
        const newCoins = coins - item.cost;
        
        // If they have a Firebase doc, we update it there too
        // But for now we just rely on local state update which will sync
        onUpdateProfile({ hagguCoins: newCoins });
        
        playSound("levelUp");
        
        // In a real implementation, we would add the item to an "inventory" array in the profile
        alert(`Successfully purchased ${item.name}! This feature would now be unlocked.`);
      } catch (e) {
        console.error(e);
      } finally {
        setPurchasing(null);
      }
    }, 800);
  };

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

      {/* Store Items Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {storeItems.map((item) => {
          const canAfford = coins >= item.cost;
          const isPurchasing = purchasing === item.id;
          
          return (
            <div key={item.id} className="rounded-2xl border border-white/10 bg-[#07120f] p-5 flex flex-col hover:border-white/20 transition-colors">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`h-12 w-12 rounded-xl bg-slate-800 flex items-center justify-center border border-white/5 ${item.color}`}>
                    {item.icon}
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-[#91ab9d] uppercase tracking-wider">{item.category}</span>
                    <h3 className="text-white font-bold text-lg leading-tight">{item.name}</h3>
                  </div>
                </div>
                <div className="flex items-center gap-1 bg-amber-400/10 px-2.5 py-1 rounded-lg border border-amber-400/20">
                  <Sparkles className="h-3 w-3 text-amber-400" />
                  <span className="text-amber-400 font-black text-sm">{item.cost}</span>
                </div>
              </div>
              
              <p className="text-[#91ab9d] text-sm flex-grow mb-6 leading-relaxed">
                {item.description}
              </p>
              
              <button
                onClick={() => handlePurchase(item)}
                disabled={!canAfford || isPurchasing}
                className={`h-11 w-full rounded-xl font-black text-sm flex items-center justify-center gap-2 transition-transform ${
                  !canAfford 
                    ? "bg-white/5 text-white/40 cursor-not-allowed border border-white/5" 
                    : "bg-amber-400 text-amber-950 shadow-neon hover:-translate-y-0.5 active:scale-95"
                }`}
              >
                {isPurchasing ? (
                  <span className="animate-pulse">Processing...</span>
                ) : !canAfford ? (
                  <>
                    <Lock className="h-4 w-4" /> Need {item.cost - coins} more {item.cost - coins === 1 ? 'coin' : 'coins'}
                  </>
                ) : (
                  <>
                    Unlock Feature
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
