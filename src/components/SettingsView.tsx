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
  AlertTriangle 
} from "lucide-react";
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
      name: name.trim() || "Student",
      classLevel,
      board,
      stream: Number(classLevel) >= 11 ? stream : "General",
      soundEnabled,
      theme,
    });
    console.log("Study profile saved successfully.");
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
                {["6", "7", "8", "9", "10", "11", "12"].map((c) => (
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

          
          <div className="space-y-1">
            <label className="text-xs font-bold text-[#91ab9d] uppercase">App Theme</label>
            <div className="flex gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="theme"
                  value="dark"
                  checked={theme === 'dark'}
                  onChange={() => setTheme('dark')}
                  className="text-blue-400"
                />
                <span className="text-sm font-bold text-white">Dark Mode</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="theme"
                  value="light"
                  checked={theme === 'light'}
                  onChange={() => setTheme('light')}
                  className="text-blue-400"
                />
                <span className="text-sm font-bold text-white">Light Mode (Classic)</span>
              </label>
            </div>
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
