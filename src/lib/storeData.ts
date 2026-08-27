export interface StoreItem {
  id: string;
  name: string;
  category: "powerup" | "booster" | "theme";
  price: number;
  description: string;
  icon: string;
  badge?: string;
  durationHours?: number; // for boosters
  multiplier?: number;
  effectKey?: string;
  packQuantity?: number;
}

export interface BountyQuest {
  id: string;
  title: string;
  description: string;
  rewardCoins: number;
  rewardXP: number;
  icon: string;
  targetCount: number;
  type: "focus_minutes" | "test_score" | "flashcards_reviewed" | "spaced_revision" | "subjective_test" | "error_review" | "chapter_mastery";
}

export const STORE_CATALOG: StoreItem[] = [
  // Power-Ups
  {
    id: "lifeline_50_50",
    name: "50-50 Lifeline (3-Pack)",
    category: "powerup",
    price: 45,
    description: "Eliminates 2 incorrect options on tough MCQ questions during Practice Drills and Mock Tests.",
    icon: "Zap",
    badge: "3-Pack",
    packQuantity: 3,
    effectKey: "lifeline_50_50",
  },
  {
    id: "streak_freeze",
    name: "Streak Freeze Shield",
    category: "powerup",
    price: 80,
    description: "Protects your daily study streak and spaced revision schedules if you miss an intense study day.",
    icon: "ShieldAlert",
    badge: "Passive",
    packQuantity: 1,
    effectKey: "streak_freeze",
  },
  {
    id: "weakness_diagnostic",
    name: "AI Weakness Diagnostic Token",
    category: "powerup",
    price: 120,
    description: "Unlocks an in-depth AI audit of your mistake logs with customized 10-question remedial test generation.",
    icon: "BrainCircuit",
    badge: "AI Powered",
    packQuantity: 1,
    effectKey: "weakness_diagnostic",
  },
  {
    id: "formula_extractor_pass",
    name: "Formula Sheet Synthesizer Pass",
    category: "powerup",
    price: 90,
    description: "Extracts all mathematical equations, SI constants, and active recall flashcards from uploaded PDF notes.",
    icon: "FileCode2",
    badge: "AI Tool",
    packQuantity: 1,
    effectKey: "formula_extractor_pass",
  },

  // Boosters
  {
    id: "booster_xp_2x_2h",
    name: "2x XP Turbo Booster (2 Hours)",
    category: "booster",
    price: 100,
    description: "Doubles all XP gains across Mock Tests, Flashcards, and Focus Sessions for 2 hours of study time.",
    icon: "Flame",
    badge: "2x XP",
    durationHours: 2,
    multiplier: 2,
    effectKey: "xp_turbo_2x",
  },
  {
    id: "booster_coin_turbo_4h",
    name: "🐵 Coin Magnet (4 Hours)",
    category: "booster",
    price: 140,
    description: "Earn +50% bonus 🐵 Coins from daily target completions and 100% mock scores for 4 hours.",
    icon: "Sparkles",
    badge: "+50% Coins",
    durationHours: 4,
    multiplier: 1.5,
    effectKey: "coin_magnet",
  },

  // Themes & UI Overhauls
  {
    id: "theme_anime",
    name: "🌸 Anime Shonen Aura (Sakura & Ki Burst)",
    category: "theme",
    price: 350,
    description: "Ultra Anime Aesthetic! Floating sakura blossom petals, glowing electric magenta & cyan Super Saiyan aura energy, speedline HUD cards, and comic action fonts.",
    icon: "Sparkles",
    badge: "Extreme Anime FX",
    effectKey: "anime",
  },
  {
    id: "theme_matrix",
    name: "⚡ Deep Matrix Terminal (Digital Rain & Green Laser HUD)",
    category: "theme",
    price: 300,
    description: "Full cybernetic operator look: Falling green code stream background, glowing phosphor laser borders, CRT scanline glow, and neon green matrix typography.",
    icon: "Terminal",
    badge: "Matrix FX",
    effectKey: "matrix",
  },
  {
    id: "theme_synthwave",
    name: "🌆 Neon Synthwave 80s (Outrun Sunset & Laser Grid)",
    category: "theme",
    price: 320,
    description: "Retro-futuristic outrun grid with magenta-cyan horizon glow, chrome metallic gradients, and synth sunset radiance.",
    icon: "Sun",
    badge: "Retro Wave FX",
    effectKey: "synthwave",
  },
  {
    id: "theme_hologram",
    name: "💎 Quantum Hologram (Prismatic Glass & Iridescent Glow)",
    category: "theme",
    price: 380,
    description: "Futuristic iridescent glassmorphism, rainbow chromatic aberration edges, cosmic blue crystal shine, and dynamic prism light flares.",
    icon: "Zap",
    badge: "Holographic FX",
    effectKey: "hologram",
  },
];

export const BOUNTY_QUESTS: BountyQuest[] = [
  {
    id: "bounty_mock_drill",
    title: "Mock Test Scholar",
    description: "Complete 1 full MCQ practice drill in the Mock Test room.",
    rewardCoins: 25,
    rewardXP: 120,
    icon: "Award",
    targetCount: 1,
    type: "test_score",
  },
  {
    id: "bounty_subjective_room",
    title: "Descriptive Room Scholar",
    description: "Answer and evaluate a descriptive question in the Descriptive Room.",
    rewardCoins: 30,
    rewardXP: 150,
    icon: "FileCode2",
    targetCount: 1,
    type: "subjective_test",
  },
  {
    id: "bounty_revision_due",
    title: "Spaced Retention Routine",
    description: "Review and rate 2 chapters in the Notes Spaced Revision engine.",
    rewardCoins: 20,
    rewardXP: 120,
    icon: "RotateCw",
    targetCount: 2,
    type: "spaced_revision",
  },
  {
    id: "bounty_flashcards",
    title: "Active Recall Master",
    description: "Review 10 flashcards in your active deck.",
    rewardCoins: 15,
    rewardXP: 90,
    icon: "Layers",
    targetCount: 10,
    type: "flashcards_reviewed",
  },
  {
    id: "bounty_error_review",
    title: "Mistake Vault Doctor",
    description: "Audit and solve questions in your Error Log vault.",
    rewardCoins: 20,
    rewardXP: 100,
    icon: "AlertTriangle",
    targetCount: 1,
    type: "error_review",
  },
  {
    id: "bounty_chapter_mastery",
    title: "Syllabus Mastery Sprint",
    description: "Read or review notes for 1 complete subject chapter.",
    rewardCoins: 25,
    rewardXP: 110,
    icon: "BookOpen",
    targetCount: 1,
    type: "chapter_mastery",
  },
];

export interface SpinReward {
  id: string;
  label: string;
  type: "coins" | "powerup" | "booster" | "xp";
  amount?: number;
  itemId?: string;
  color: string;
  iconName: string;
  probabilityWeight: number;
}

export const SPIN_REWARDS: SpinReward[] = [
  { id: "spin_coins_30", label: "30 Coins", type: "coins", amount: 30, color: "from-amber-500 to-yellow-600", iconName: "Sparkles", probabilityWeight: 30 },
  { id: "spin_lifeline_1", label: "50-50 Lifeline", type: "powerup", itemId: "lifeline_50_50", amount: 1, color: "from-blue-500 to-indigo-600", iconName: "Zap", probabilityWeight: 25 },
  { id: "spin_xp_100", label: "+100 Bonus XP", type: "xp", amount: 100, color: "from-emerald-500 to-teal-600", iconName: "Trophy", probabilityWeight: 20 },
  { id: "spin_coins_60", label: "60 Coins", type: "coins", amount: 60, color: "from-amber-400 to-orange-500", iconName: "Sparkles", probabilityWeight: 15 },
  { id: "spin_xp_turbo", label: "2x XP (1h)", type: "booster", itemId: "booster_xp_2x_2h", amount: 1, color: "from-purple-500 to-pink-600", iconName: "Flame", probabilityWeight: 8 },
  { id: "spin_jackpot_150", label: "JACKPOT 150 🪙", type: "coins", amount: 150, color: "from-yellow-400 via-amber-500 to-red-500", iconName: "Crown", probabilityWeight: 4 },
];
