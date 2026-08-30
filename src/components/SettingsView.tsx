import React, { useState, useEffect } from "react";
import { StudentProfile } from "../types";
import { 
  Settings, 
  Save, 
  Database, 
  RotateCcw, 
  ShieldCheck, 
  Lock, 
  Mail, 
  UserPlus, 
  LogOut, 
  RefreshCw, 
  AlertTriangle,
  Gift,
  Sparkles,
  CheckCircle2,
  KeyRound,
  Coins,
  MessageCircle,
  Instagram,
  ExternalLink,
  Award
} from "lucide-react";
import { playSound } from "../lib/audio";
import { 
  auth, 
  googleProvider, 
  signInWithPopup, 
  signOut,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword
} from "../lib/firebase";
import { onAuthStateChanged, User } from "firebase/auth";

interface SettingsViewProps {
  profile: StudentProfile;
  onUpdateProfile: (profile: StudentProfile) => void;
  onResetApp: () => void;
  onRunFirstSetup: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  profile,
  onUpdateProfile,
  onResetApp,
  onRunFirstSetup,
}) => {
  const [name, setName] = useState(profile.name);
  const [classLevel, setClassLevel] = useState(profile.classLevel);
  const [board, setBoard] = useState(profile.board);
  const [stream, setStream] = useState(profile.stream);
  const [soundEnabled, setSoundEnabled] = useState(profile.soundEnabled ?? true);
  const [theme, setTheme] = useState(profile.theme || "dark");

  // Redeem Code States
  const [redeemCode, setRedeemCode] = useState("");
  const [redeemStatus, setRedeemStatus] = useState<{
    type: "success" | "error" | "info" | null;
    message: string;
  }>({ type: null, message: "" });
  const [isSubmittingCode, setIsSubmittingCode] = useState(false);

  // Auth States
  const [user, setUser] = useState<User | null>(null);
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (usr) => {
      setUser(usr);
    });
    return unsubscribe;
  }, []);

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      ...profile,
      name: name.trim() || "Student",
      classLevel,
      board,
      stream: Number(classLevel) >= 11 ? stream : "General",
      soundEnabled,
      theme,
    });
    console.log("Study profile saved successfully.");
  };

  const [instagramClaimStatus, setInstagramClaimStatus] = useState<string | null>(null);

  const handleRedeemCodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = redeemCode.trim();
    if (!cleanCode) return;

    setIsSubmittingCode(true);
    setRedeemStatus({ type: null, message: "" });

    const normalized = cleanCode.toLowerCase();
    const redeemedList = profile.inventory?.redeemedCodes || [];

    if (redeemedList.includes(normalized)) {
      playSound("wrong");
      setRedeemStatus({
        type: "error",
        message: "You have already redeemed this promo code on your account!",
      });
      setIsSubmittingCode(false);
      return;
    }

    let grantedCoins = 0;
    let codeLabel = "";

    if (normalized === "democurrency") {
      grantedCoins = 99999;
      codeLabel = "+99,999 🐵 Coins";
    } else if (normalized === "welcomebonus100") {
      grantedCoins = 100;
      codeLabel = "+100 🐵 Coins (Welcome Bonus)";
    } else if (
      normalized === "janmashtami108" ||
      normalized === "krishna108" ||
      normalized === "radhekrishna108" ||
      normalized === "makhan108"
    ) {
      grantedCoins = 108;
      codeLabel = "+108 🐵 Coins (Shri Krishna Janmashtami Special Prasad Bonus)";
    } else {
      playSound("wrong");
      setRedeemStatus({
        type: "error",
        message: "Invalid promo code! Join our official Practice Wallah WhatsApp channel to get valid secret codes.",
      });
      setIsSubmittingCode(false);
      return;
    }

    const currentCoins = profile.hagguCoins || 0;
    const updatedInventory = {
      ...(profile.inventory || { items: {}, unlockedTitles: [], unlockedThemes: [] }),
      redeemedCodes: [...redeemedList, normalized],
    };

    onUpdateProfile({
      ...profile,
      hagguCoins: currentCoins + grantedCoins,
      inventory: updatedInventory,
    });

    window.dispatchEvent(new CustomEvent("earn-haggu-coins", { detail: { amount: grantedCoins } }));

    playSound("levelUp");
    setRedeemStatus({
      type: "success",
      message: `🎉 Success! Redeem code applied! Credited ${codeLabel} to your balance!`,
    });
    setRedeemCode("");
    setIsSubmittingCode(false);
  };

  const handleClaimInstagramGift = () => {
    const isAlreadyClaimed = profile.inventory?.instagramGiftClaimed || profile.inventory?.unlockedTitles?.includes("Supporter");
    if (isAlreadyClaimed) {
      setInstagramClaimStatus("You have already claimed your Instagram Supporter free gift!");
      return;
    }

    const currentCoins = profile.hagguCoins || 0;
    const currentTitles = profile.inventory?.unlockedTitles || [];
    const updatedTitles = currentTitles.includes("Supporter") ? currentTitles : [...currentTitles, "Supporter"];

    const updatedInventory = {
      ...(profile.inventory || { items: {}, unlockedTitles: [], unlockedThemes: [] }),
      unlockedTitles: updatedTitles,
      equippedTitle: profile.inventory?.equippedTitle || "Supporter",
      instagramGiftClaimed: true,
    };

    onUpdateProfile({
      ...profile,
      hagguCoins: currentCoins + 250,
      equippedTitle: "Supporter",
      inventory: updatedInventory,
    });

    playSound("levelUp");
    setInstagramClaimStatus("🎉 Instagram Supporter Free Gift Claimed! +250 🐵 Coins & 'Supporter' Title unlocked!");
  };

  // Firebase Email/Password Auth
  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authEmail || !authPassword) {
      setAuthError("Please fill out both email and password.");
      return;
    }
    setAuthLoading(true);
    setAuthError(null);
    try {
      if (authMode === "signin") {
        await signInWithEmailAndPassword(auth, authEmail, authPassword);
        console.log("Welcome back! Synced successfully.");
      } else {
        await createUserWithEmailAndPassword(auth, authEmail, authPassword);
        console.log("Account created! All your study statistics are now synced to the cloud.");
      }
      setAuthEmail("");
      setAuthPassword("");
    } catch (err: any) {
      console.error(err);
      setAuthError(err.message || "Authentication failed. Please verify credentials.");
    } finally {
      setAuthLoading(false);
    }
  };

  // Firebase Google Sign In
  const handleGoogleSignIn = async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
      console.log("Authenticated with Google! All study notes and checklists are synced to the cloud.");
    } catch (err: any) {
      console.error(err);
      setAuthError(err.message || "Google Sign-In failed.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    {
      await signOut(auth);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      
      {/* Customize study profile */}
      <form onSubmit={handleProfileSubmit} className="rounded-3xl border border-white/20 bg-slate-900/60 p-6 shadow-float backdrop-blur-md space-y-4">
        <div className="flex items-center gap-2 border-b border-white/5 pb-2">
          <Settings className="h-5 w-5 text-blue-400 animate-spin" style={{ animationDuration: "12s" }} />
          <div>
            <h3 className="text-xl font-bold font-display text-white">Study Profile</h3>
            <p className="text-xs text-[#91ab9d]">Adjust syllabus category and preferences</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-[#91ab9d] uppercase">Student Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-11 w-full rounded-xl border border-white/10 bg-[#07120f] px-3 text-sm text-white focus:border-emerald-neon focus:outline-none"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-[#91ab9d] uppercase">Class / Grade</label>
              <select
                value={classLevel}
                onChange={(e) => setClassLevel(e.target.value)}
                className="h-11 w-full rounded-xl border border-white/10 bg-[#07120f] px-3 text-sm text-white focus:border-emerald-neon focus:outline-none"
              >
                {["9", "10", "11", "12"].map((c) => (
                  <option key={c} value={c}>
                    Class {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-[#91ab9d] uppercase">Education Board</label>
              <select
                value={board}
                onChange={(e) => setBoard(e.target.value)}
                className="h-11 w-full rounded-xl border border-white/10 bg-[#07120f] px-3 text-sm text-white focus:border-emerald-neon focus:outline-none"
              >
                {["CBSE", "ICSE", "State Board"].map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {Number(classLevel) >= 11 && (
            <div className="space-y-1">
              <label className="text-xs font-bold text-[#91ab9d] uppercase">Academic Stream</label>
              <select
                value={stream}
                onChange={(e) => setStream(e.target.value)}
                className="h-11 w-full rounded-xl border border-white/10 bg-[#07120f] px-3 text-sm text-white focus:border-emerald-neon focus:outline-none"
              >
                <option value="PCM">PCM (Physics, Chemistry, Math)</option>
                <option value="General">General stream</option>
              </select>
            </div>
          )}

          
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-[#91ab9d] uppercase">Active App Theme & Visual Engine</label>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {[
                { id: "dark", name: "Classic Dark", icon: "🌙" },
                { id: "anime", name: "🌸 Anime Shonen", icon: "🌸" },
                { id: "matrix", name: "⚡ Matrix Laser", icon: "⚡" },
                { id: "synthwave", name: "🌆 80s Synthwave", icon: "🌆" },
                { id: "hologram", name: "💎 Prism Hologram", icon: "💎" },
                { id: "light", name: "☀️ Classic Light", icon: "☀️" },
              ].map((t) => {
                const isUnlocked =
                  t.id === "dark" ||
                  t.id === "light" ||
                  (profile.inventory?.unlockedThemes || []).includes(t.id);
                const isSelected = theme === t.id;

                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      if (isUnlocked) {
                        setTheme(t.id as any);
                      }
                    }}
                    className={`p-2.5 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                      isSelected
                        ? "border-blue-400 bg-blue-500/20 text-white shadow-[0_0_15px_rgba(59,130,246,0.3)] ring-1 ring-blue-400"
                        : isUnlocked
                        ? "border-white/10 bg-[#07120f]/80 text-slate-300 hover:border-white/20 hover:text-white"
                        : "border-white/5 bg-black/40 text-slate-500 opacity-60 cursor-not-allowed"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="text-sm">{t.icon}</span>
                      <span className="text-xs font-bold truncate">{t.name}</span>
                    </div>
                    {isSelected ? (
                      <span className="h-2 w-2 rounded-full bg-blue-400 shrink-0 shadow-[0_0_6px_#60a5fa]" />
                    ) : !isUnlocked ? (
                      <span className="text-[10px] text-amber-400/80 font-mono font-bold shrink-0">Store</span>
                    ) : null}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-400">
              Unlock exclusive themes in the <strong className="text-amber-400">🐵 Store</strong>. You can switch to any unlocked theme anytime!
            </p>
          </div>
          <div className="flex items-center gap-3 pt-2">
            <input
              type="checkbox"
              id="soundToggle"
              checked={soundEnabled}
              onChange={(e) => setSoundEnabled(e.target.checked)}
              className="h-4 w-4 rounded border-white/20 bg-[#07120f] text-blue-400 focus:ring-emerald-neon cursor-pointer"
            />
            <label htmlFor="soundToggle" className="text-sm font-bold text-white cursor-pointer select-none">
              Enable Focus Timer Sound Effects
            </label>
          </div>

          <button
            type="submit"
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-500 text-sm font-black text-blue-950 shadow-neon hover:-translate-y-0.5 active:translate-y-0 transition-transform cursor-pointer active:scale-95 transition-transform"
          >
            <Save className="h-5 w-5" />
            Save Study Profile
          </button>
        </div>
      </form>

      {/* REDEEM SECRET CODE / VOUCHER BLOCK */}
      <div className="rounded-3xl border border-amber-500/30 bg-gradient-to-br from-slate-900/80 via-[#10141f] to-slate-950 p-6 shadow-2xl backdrop-blur-md space-y-5 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-6 opacity-5 pointer-events-none">
          <Gift className="h-36 w-36 text-amber-400" />
        </div>

        <div className="flex items-center justify-between border-b border-white/5 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <Gift className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-xl font-bold font-display text-white flex items-center gap-2">
                Redeem Voucher Code
              </h3>
              <p className="text-xs text-slate-400">Enter secret creator codes to get instant bonus 🐵 Coins</p>
            </div>
          </div>

          <div className="flex items-center gap-1 px-3 py-1 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs font-mono font-bold">
            <Coins className="h-3.5 w-3.5 text-amber-400" />
            <span>Balance: {profile.hagguCoins || 0}</span>
          </div>
        </div>

        {/* Practice Wallah WhatsApp Community Banner */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-950/60 via-slate-900 to-emerald-950/40 border border-emerald-500/30 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
              <MessageCircle className="h-6 w-6" />
            </div>
            <div>
              <div className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                Official Practice Wallah Channel
              </div>
              <p className="text-xs text-slate-300">
                Join our WhatsApp channel to receive new secret redeem codes!
              </p>
            </div>
          </div>
          <a
            href="https://whatsapp.com/channel/0029Vb97XTt4SpkBoZMhro3m"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 text-xs font-black uppercase tracking-wider flex items-center gap-1.5 hover:bg-emerald-400 transition-all shadow-[0_0_15px_rgba(16,185,129,0.3)] shrink-0"
          >
            <span>Join WhatsApp Channel</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <form onSubmit={handleRedeemCodeSubmit} className="space-y-3 relative z-10">
          <div className="space-y-1">
            <label className="text-xs font-bold text-amber-300/90 uppercase tracking-wider flex items-center gap-1.5">
              <KeyRound className="h-3.5 w-3.5" /> Promo / Secret Code
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={redeemCode}
                  onChange={(e) => setRedeemCode(e.target.value)}
                  placeholder="Enter secret promo code here..."
                  className="h-11 w-full rounded-xl border border-amber-500/30 bg-[#070e17] px-3 text-sm text-white font-mono placeholder-slate-500 focus:border-amber-400 focus:outline-none shadow-inner"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={isSubmittingCode || !redeemCode.trim()}
                className="h-11 px-6 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-[0_0_20px_rgba(245,158,11,0.3)] hover:from-amber-400 hover:to-yellow-400 active:scale-95 transition-all disabled:opacity-50 cursor-pointer shrink-0"
              >
                <Sparkles className="h-4 w-4" />
                Redeem Code
              </button>
            </div>
          </div>

          {redeemStatus.type === "success" && (
            <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
              <span>{redeemStatus.message}</span>
            </div>
          )}

          {redeemStatus.type === "error" && (
            <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs font-bold flex items-center gap-2 animate-in fade-in">
              <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0" />
              <span>{redeemStatus.message}</span>
            </div>
          )}

          {redeemStatus.type === "info" && (
            <div className="p-3.5 rounded-xl bg-blue-500/15 border border-blue-500/40 text-blue-300 text-xs font-bold flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 className="h-4 w-4 text-blue-400 shrink-0" />
              <span>{redeemStatus.message}</span>
            </div>
          )}
        </form>
      </div>

      {/* INSTAGRAM SUPPORTER FREE GIFT BLOCK */}
      <div className="rounded-3xl border border-pink-500/30 bg-gradient-to-br from-slate-900/80 via-[#1a0a1a] to-slate-950 p-6 shadow-2xl backdrop-blur-md space-y-4 relative overflow-hidden">
        <div className="flex items-center justify-between border-b border-white/5 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-pink-500/20 border border-pink-500/40 flex items-center justify-center text-pink-400">
              <Instagram className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-xl font-bold font-display text-white flex items-center gap-2">
                Instagram Follow Free Gift
              </h3>
              <p className="text-xs text-slate-400">Follow developer on Instagram for a free supporter reward pack</p>
            </div>
          </div>

          <span className="px-2.5 py-1 rounded-xl bg-pink-500/10 border border-pink-500/30 text-pink-300 text-xs font-mono font-bold">
            +250 Coins & Badge
          </span>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-black/40 border border-white/10">
          <div className="space-y-1">
            <div className="text-sm font-bold text-white flex items-center gap-2">
              <Award className="h-4 w-4 text-amber-400" />
              Free Supporter Badge + 250 🐵 Coins
            </div>
            <p className="text-xs text-slate-400">
              Click to visit @anurag_singh.indoliya on Instagram and claim your free gift reward.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {profile.inventory?.instagramGiftClaimed || profile.inventory?.unlockedTitles?.includes("Supporter") ? (
              <a
                href="https://www.instagram.com/anurag_singh.indoliya?igsh=MWFjcmJoYzZmN3Iwbw=="
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold hover:bg-emerald-500/30 flex items-center gap-1.5 transition-all"
              >
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                <Instagram className="h-4 w-4 text-pink-400" />
                <span>Followed & Gift Unlocked</span>
              </a>
            ) : (
              <a
                href="https://www.instagram.com/anurag_singh.indoliya?igsh=MWFjcmJoYzZmN3Iwbw=="
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleClaimInstagramGift}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-pink-500 to-purple-500 text-white text-xs font-black uppercase tracking-wider flex items-center gap-2 hover:from-pink-400 hover:to-purple-400 shadow-[0_0_15px_rgba(236,72,153,0.3)] cursor-pointer transition-transform active:scale-95"
              >
                <Instagram className="h-4 w-4" />
                <Sparkles className="h-4 w-4 text-yellow-300 animate-pulse" />
                <span>Follow IG & Claim Free Gift</span>
              </a>
            )}
          </div>
        </div>

        {instagramClaimStatus && (
          <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>{instagramClaimStatus}</span>
          </div>
        )}
      </div>

      {/* CLOUD STORAGE & FIREBASE AUTH BLOCK */}
      <div className="rounded-3xl border border-white/20 bg-slate-900/60 p-6 shadow-float backdrop-blur-md space-y-4">
        <div className="flex items-center gap-2 border-b border-white/5 pb-2">
          <Database className="h-5 w-5 text-blue-400" />
          <div>
            <h3 className="text-xl font-bold font-display text-white">Firebase Cloud Storage</h3>
            <p className="text-xs text-[#91ab9d]">Durable multi-device database backup</p>
          </div>
        </div>

        {user ? (
          /* LOGGED IN VIEW */
          <div className="space-y-4">
            <div className="rounded-2xl border border-emerald-neon/20 bg-blue-500/5 p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-6 w-6 text-blue-400 shrink-0 animate-pulse" />
                <div>
                  <span className="text-xs text-[#91ab9d] block">Cloud Backup Sync Active</span>
                  <strong className="text-sm text-white font-mono break-all">{user.email}</strong>
                </div>
              </div>

              <button
                onClick={handleSignOut}
                className="h-9 px-3 rounded-lg bg-rose-500/10 text-rose-300 text-xs font-black uppercase border border-rose-500/20 hover:bg-rose-500/25 transition-colors cursor-pointer active:scale-95 transition-transform"
              >
                <LogOut className="h-4 w-4 inline mr-1" /> Sign Out
              </button>
            </div>

            <p className="text-[11px] text-[#91ab9d] text-center leading-relaxed">
              All your checklist progress, test histories, syllabus blueprints, chapter notes, and AI-generated study aids are automatically saved securely under your account.
            </p>
          </div>
        ) : (
          /* NOT LOGGED IN FORM */
          <div className="space-y-4">
            <p className="text-xs text-[#91ab9d] leading-relaxed">
              Create a free Practice Wallah account to synchronize your progress and study notes to Firestore cloud storage. Access your data from any device, anytime!
            </p>

            <form onSubmit={handleEmailAuth} className="space-y-3 pt-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#91ab9d] uppercase">Email Address</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-[#91ab9d]/40">
                      <Mail className="h-4 w-4" />
                    </span>
                    <input
                      type="email"
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      placeholder="you@domain.com"
                      className="h-10 w-full rounded-xl border border-white/10 bg-[#07120f] pl-10 pr-3 text-xs text-white focus:border-emerald-neon focus:outline-none placeholder-white/20"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#91ab9d] uppercase">Account Password</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-[#91ab9d]/40">
                      <Lock className="h-4 w-4" />
                    </span>
                    <input
                      type="password"
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      placeholder="Min 6 characters..."
                      className="h-10 w-full rounded-xl border border-white/10 bg-[#07120f] pl-10 pr-3 text-xs text-white focus:border-emerald-neon focus:outline-none placeholder-white/20"
                      required
                    />
                  </div>
                </div>
              </div>

              {authError && (
                <p className="text-xs text-rose-400 font-bold text-center mt-1 bg-rose-500/5 p-2 rounded-lg border border-rose-500/10">
                  {authError}
                </p>
              )}

              <div className="flex flex-col sm:flex-row gap-2 pt-2">
                <button
                  type="submit"
                  disabled={authLoading}
                  className="flex-1 h-10 rounded-xl bg-blue-500 text-[#040d0a] text-xs font-black uppercase shadow-neon flex items-center justify-center gap-1.5 disabled:opacity-40 cursor-pointer active:scale-95 transition-transform"
                >
                  {authLoading ? (
                    <RefreshCw className="h-4 w-4 animate-spin" />
                  ) : authMode === "signin" ? (
                    "Sign In to Account"
                  ) : (
                    "Create Cloud Account"
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={authLoading}
                  className="h-10 px-4 rounded-xl border border-[#91ab9d]/30 hover:border-[#91ab9d]/60 bg-white/5 text-white text-xs font-black uppercase flex items-center justify-center gap-1.5 disabled:opacity-40 cursor-pointer active:scale-95 transition-transform"
                >
                  Sign In with Google
                </button>
              </div>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => setAuthMode(authMode === "signin" ? "signup" : "signin")}
                  className="text-xs text-blue-400 hover:underline font-bold"
                >
                  {authMode === "signin" 
                    ? "Don't have an account? Sign up now" 
                    : "Already have an account? Sign in instead"
                  }
                </button>
              </div>
            </form>
          </div>
        )}

        {/* DANGER ZONE: Reset app button */}
        <div className="pt-4 border-t border-white/5 space-y-3">
          <h4 className="text-xs font-black text-rose-400 uppercase tracking-wider flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0" /> Danger Zone
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              onClick={onResetApp}
              className="h-10 rounded-xl border border-red-500/20 bg-red-500/5 text-xs font-black uppercase text-red-400 hover:bg-red-500/10 transition-colors flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-transform"
            >
              <RotateCcw className="h-4 w-4" /> Reset All Progress
            </button>
            <button
              onClick={onRunFirstSetup}
              className="h-10 rounded-xl border border-white/10 bg-white/5 text-xs font-black uppercase text-[#91ab9d] hover:bg-white/10 transition-colors cursor-pointer active:scale-95 transition-transform"
            >
              Re-run Onboarding setup
            </button>
          </div>
        </div>
      </div>

    </div>
  );
};
