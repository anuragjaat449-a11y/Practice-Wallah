import { useState, useEffect, useRef } from "react";
import {
  StudentProfile,
  Subject,
  SubjectProgress,
  TestRecord,
  Flashcard,
  ErrorLogItem,
  ChatMessage,
  FocusState,
  ChapterNote,
  CustomMockMistake,
} from "./types";
import {
  DEFAULT_SUBJECT_SETS,
  CHAPTER_MAP,
  INITIAL_FORMULAS,
  INITIAL_FLASHCARDS,
  INITIAL_ERRORS,
  INITIAL_DAILY_TARGETS,
  INITIAL_TESTS,
} from "./utils/initialData";

import { DashboardView } from "./components/DashboardView";
import { DailyTargetsView } from "./components/DailyTargetsView";
import { ChaptersView } from "./components/ChaptersView";
import { PracticeView } from "./components/PracticeView";
import { ErrorsView } from "./components/ErrorsView";
import { MultiplayerView } from "./components/MultiplayerView";
import { AnalyticsView } from "./components/AnalyticsView";
import { SettingsView } from "./components/SettingsView";
import { StoreView } from "./components/StoreView";
import { DailyRewardsView } from "./components/DailyRewardsView";
import { SubjectiveView } from "./components/SubjectiveView";
import { NotesView } from "./components/NotesView";
import { ResultsView } from "./components/ResultsView";
import { ExtremeThemeFX } from "./components/ExtremeThemeFX";
import { resolveEffectiveTheme, getActiveFestivalTheme } from "./lib/festivalUtils";
import { computeSpacedRevisionStats } from "./lib/spacedRevision";
import { auth, db, doc, getDoc, setDoc, signOut } from "./lib/firebase";
import { onAuthStateChanged, User } from "firebase/auth";
import { playSound } from "./lib/audio";

import { Flame, Award, BookOpen, Layers, Menu, X, Settings, ArrowRight, Sparkles, Coins } from "lucide-react";

const STORAGE_KEY = "practice_wallah_pw_v1";

export default function App() {
  // --- Persistent States ---
  const isCloudDataLoaded = useRef(false);
  const [profile, setProfile] = useState<StudentProfile | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.profile || null;
      }
    } catch (e) {
      console.error(e);
    }
    return null;
  });

  const [page, setPage] = useState<string>("dashboard");

  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved).selectedSubjectId || "physics";
      }
    } catch {}
    return "physics";
  });

  const [progress, setProgress] = useState<Record<string, SubjectProgress>>({});
  const [chaptersState, setChaptersState] = useState<Record<string, Record<string, boolean>>>({});
  const [dailyTargets, setDailyTargets] = useState<import('./types').DailyTargets>({
    mockTests: { target: 0, completed: 0, claimed: false },
    descriptiveTests: { target: 0, completed: 0, claimed: false },
    date: new Date().toISOString().split('T')[0]
  });
  const [testHistory, setTestHistory] = useState<TestRecord[]>([]);
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [errors, setErrors] = useState<ErrorLogItem[]>([]);
  const [formulas, setFormulas] = useState<Record<string, string[]>>({});
  const [chats, setChats] = useState<ChatMessage[]>([]);

  const [focus, setFocus] = useState<FocusState>({
    total: 1500,
    left: 1500,
    sessions: 0,
    mode: "Focus",
  });
  const [chapterNotes, setChapterNotes] = useState<Record<string, ChapterNote>>({});
  const [customMockMistakes, setCustomMockMistakes] = useState<CustomMockMistake[]>([]);
  const [user, setUser] = useState<User | null>(null);

  // Loading states
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Draft states for onboarding
  const [draftName, setDraftName] = useState("");
  const [draftClass, setDraftClass] = useState("12");
  const [draftBoard, setDraftBoard] = useState("CBSE");
  const [draftStream, setDraftStream] = useState("PCM");

  // Helper function to safely apply state blocks with prefilled defaults
  
const getSubjectSetKey = (classLevel: string, stream: string) => {
  const level = Number(classLevel);
  if (level === 9) return "class9";
  if (level === 10) return "class10";
  const st = stream === "PCM" ? "PCM" : "General";
  if (level === 11) return `class11_${st}`;
  if (level === 12) return `class12_${st}`;
  return "class12_PCM";
};

  const applyStateBlock = (saved: any, currentProfile: StudentProfile) => {
    const subjectKey = getSubjectSetKey(currentProfile.classLevel, currentProfile.stream);
    const subjectsList = DEFAULT_SUBJECT_SETS[subjectKey] || [];

    const initialProgress: Record<string, SubjectProgress> = {};
    const initialChapters: Record<string, Record<string, boolean>> = {};
    const initialFormulas: Record<string, string[]> = {};

    subjectsList.forEach((s) => {
      initialProgress[s.id] = saved.progress?.[s.id] || {
        chaptersDone: 0,
        totalChapters: s.totalChapters,
        score: 0,
      };

      initialChapters[s.id] = saved.chaptersState?.[s.id] || {};
      const chList = CHAPTER_MAP[s.id] || [];
      chList.forEach((ch) => {
        if (initialChapters[s.id][ch] === undefined) {
          initialChapters[s.id][ch] = false;
        }
      });

      initialFormulas[s.id] = saved.formulas?.[s.id] || INITIAL_FORMULAS[s.id] || [];
    });

    setProgress(initialProgress);
    setChaptersState(initialChapters);
    setFormulas(initialFormulas);
    
    // Check if daily targets need a reset for a new day
    let loadedTargets = saved.dailyTargets || INITIAL_DAILY_TARGETS;
    const today = new Date().toISOString().split('T')[0];
    if (loadedTargets.date !== today) {
      loadedTargets = { ...INITIAL_DAILY_TARGETS, date: today };
    }
    setDailyTargets(loadedTargets);
    
    setTestHistory(saved.testHistory || INITIAL_TESTS);
    setFlashcards(saved.flashcards || INITIAL_FLASHCARDS);
    setErrors(saved.errors || INITIAL_ERRORS);

    setFocus(
      saved.focus || {
        total: 1500,
        left: 1500,
        sessions: 0,
        mode: "Focus",
      }
    );
    setChats(
      saved.chats || [
        {
          id: "m1",
          role: "bot",
          text: `Hello! I'm your PW AI Tutor. Ask me any doubt about your subjects, or attach your Keep Notes in Study Notes Vault to study interactively!`,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]
    );
    setChapterNotes(saved.chapterNotes || {});
    setCustomMockMistakes(saved.customMockMistakes || []);
  };

  // Listen to Firebase Auth and load cloud data or local data
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (usr) => {
      isCloudDataLoaded.current = false;
      setUser(usr);
      if (usr) {
        try {
          const userDocRef = doc(db, "users", usr.uid);
          const snap = await getDoc(userDocRef);
          if (snap.exists()) {
            const data = snap.data();
            if (data.profile) {
              setProfile(data.profile);
              applyStateBlock(data, data.profile);
            } else if (profile) {
              applyStateBlock({}, profile);
            }
          } else {
            // First time sign up: push whatever local state we have to Firestore
            const savedStr = localStorage.getItem(STORAGE_KEY);
            const saved = savedStr ? JSON.parse(savedStr) : {};
            if (profile) {
              applyStateBlock(saved, profile);
              await setDoc(userDocRef, {
                profile,
                progress: saved.progress || {},
                chaptersState: saved.chaptersState || {},
                dailyTargets: saved.dailyTargets || INITIAL_DAILY_TARGETS,
                testHistory: saved.testHistory || [],
                flashcards: saved.flashcards || [],
                errors: saved.errors || [],
                formulas: saved.formulas || {},
                chats: saved.chats || [],

                focus: saved.focus || {},
                chapterNotes: saved.chapterNotes || {},
                customMockMistakes: saved.customMockMistakes || [],
              });
            }
          }
          isCloudDataLoaded.current = true;
        } catch (e) {
          console.error("Firestore loading error:", e);
        }
      } else {
        // Fallback to local storage if user is offline or not authenticated
        try {
          const savedStr = localStorage.getItem(STORAGE_KEY);
          if (savedStr) {
            const saved = JSON.parse(savedStr);
            if (saved.profile) {
              applyStateBlock(saved, saved.profile);
            }
          }
        } catch (e) {
          console.error("LocalStorage load error:", e);
        }
      }
    });
    return unsubscribe;
  }, []);

  // Sync to LocalStorage and Cloud Firestore whenever states alter
  useEffect(() => {
    if (!profile) return;
    try {
      const nextState = {
        profile,
        page,
        selectedSubjectId,
        progress,
        chaptersState,
        dailyTargets,
        testHistory,
        flashcards,
        errors,
        formulas,
        chats,

        focus,
        chapterNotes,
        customMockMistakes,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));

      if (user && isCloudDataLoaded.current) {
        const userDocRef = doc(db, "users", user.uid);
        setDoc(userDocRef, nextState, { merge: true }).catch((err) => {
          console.error("Firestore sync error:", err);
        });
      }
    } catch (e) {
      console.error(e);
    }
  }, [
    profile,
    page,
    selectedSubjectId,
    progress,
    chaptersState,
    dailyTargets,
    testHistory,
    flashcards,
    errors,
    formulas,
    chats,
    focus,
    chapterNotes,
    customMockMistakes,
    user,
  ]);

  // Countdown timer clock interval
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  useEffect(() => {
    const handleAwardXP = (e: Event) => {
      const customEvent = e as CustomEvent;
      const amount = customEvent.detail.amount;
      setProfile((prev) => {
        if (!prev) return prev;
        const oldXp = prev.xp || 0;
        const newXp = oldXp + amount;
        const oldLevel = prev.level || 1;
        const newLevel = Math.floor(newXp / 500) + 1;
        
        if (newLevel > oldLevel && (prev.soundEnabled ?? true)) {
          playSound("levelUp");
        }

        return { ...prev, xp: newXp, level: newLevel };
      });
    };

    const handleAwardHagguCoins = (e: Event) => {
      const customEvent = e as CustomEvent;
      const amount = customEvent.detail.amount;
      setProfile((prev) => {
        if (!prev) return prev;
        return { ...prev, hagguCoins: (prev.hagguCoins || 0) + amount };
      });
    };

    window.addEventListener('awardXP', handleAwardXP);
    window.addEventListener('awardHagguCoins', handleAwardHagguCoins);
    return () => {
      window.removeEventListener('awardXP', handleAwardXP);
      window.removeEventListener('awardHagguCoins', handleAwardHagguCoins);
    };
  }, []);

  const soundEnabledRef = useRef(profile?.soundEnabled ?? true);

  useEffect(() => {
    soundEnabledRef.current = profile?.soundEnabled ?? true;
  }, [profile?.soundEnabled]);

  useEffect(() => {
    if (isTimerRunning) {
      timerIntervalRef.current = setInterval(() => {
        setFocus((prev) => {
          if (prev.left <= 1) {
            // Timer expired, add session log & reset
            setIsTimerRunning(false);
            if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
            
            if (soundEnabledRef.current && "Notification" in window) {
              if (Notification.permission === "granted") {
                new Notification("Focus Session Complete", { body: `Great work! Completed focus session: ${prev.mode}!`, silent: false });
              }
            }
            console.log(`Great work! Completed focus session: ${prev.mode}!`);
            
            if (prev.mode === "Focus") {
              const minutes = Math.floor(prev.total / 60);
              window.dispatchEvent(new CustomEvent('awardXP', { detail: { amount: minutes * 20 } })); // 20 XP per minute
            }
            
            return {
              ...prev,
              left: prev.total,
              sessions: prev.sessions + 1,
              mode: prev.mode === "Focus" ? "Break" : "Focus",
            };
          }
          return {
            ...prev,
            left: prev.left - 1,
          };
        });
      }, 1000);
    } else {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    }

    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    };
  }, [isTimerRunning]);

  // --- Handlers for sub-components state bindings ---

  const handleUpdateDailyTargets = (newTargets: import('./types').DailyTargets) => {
    setDailyTargets(newTargets);
  };

  const handleClaimXP = (type: "mockTests" | "descriptiveTests") => {
    setDailyTargets((prev) => ({
      ...prev,
      [type]: { ...prev[type], claimed: true }
    }));
    window.dispatchEvent(new CustomEvent('awardXP', { detail: { amount: type === "mockTests" ? 200 : 300 } }));
  };

  const handleTestCompleted = (type: "mockTests" | "descriptiveTests") => {
    setDailyTargets((prev) => ({
      ...prev,
      [type]: { ...prev[type], completed: prev[type].completed + 1 }
    }));
  };

  const handleToggleChapter = (subId: string, chapterName: string) => {
    setChaptersState((prev) => {
      const currentSubChapters = { ...prev[subId] };
      const nextVal = !currentSubChapters[chapterName];
      currentSubChapters[chapterName] = nextVal;

      // Automatically recalculate completed chapters count for this subject
      const totalDone = Object.values(currentSubChapters).filter(Boolean).length;
      setProgress((prevProg) => ({
        ...prevProg,
        [subId]: {
          ...prevProg[subId],
          chaptersDone: totalDone,
        },
      }));

      return {
        ...prev,
        [subId]: currentSubChapters,
      };
    });
  };

  const handleResetSubjectProgress = (subId: string) => {
    

    setChaptersState((prev) => {
      const cleared = { ...prev[subId] };
      Object.keys(cleared).forEach((k) => (cleared[k] = false));
      return {
        ...prev,
        [subId]: cleared,
      };
    });

    setProgress((prev) => {
      const p = prev[subId];
      if (!p) return prev;
      return {
        ...prev,
        [subId]: {
          ...p,
          chaptersDone: 0,
          score: 0,
        },
      };
    });
  };

  const handleAddTestRecord = (record: Omit<TestRecord, "id">) => {
    const id = `t-${Date.now()}`;
    const newRecord: TestRecord = { id, ...record };
    setTestHistory((prev) => [...prev, newRecord]);

    // Update subject best test score
    setProgress((prevProg) => {
      const p = prevProg[record.subject];
      if (!p) return prevProg;
      return {
        ...prevProg,
        [record.subject]: {
          ...p,
          score: Math.max(p.score, record.score),
        },
      };
    });
  };

  const handleClearTestHistory = () => {
    {
      setTestHistory([]);
    }
  };

  const handleAddFlashcard = (card: Omit<Flashcard, "id">) => {
    const id = `f-${Date.now()}`;
    setFlashcards((prev) => [...prev, { id, ...card }]);
  };

  const handleDeleteFlashcard = (id: string) => {
    setFlashcards((prev) => prev.filter((c) => c.id !== id));
  };

  const handleAddErrorLog = (item: Omit<ErrorLogItem, "id" | "status">) => {
    const id = `e-${Date.now()}`;
    setErrors((prev) => [...prev, { id, ...item, status: "Open" }]);
  };

  const handleUpdateErrorStatus = (id: string, status: ErrorLogItem["status"]) => {
    setErrors((prev) =>
      prev.map((e) => (e.id === id ? { ...e, status } : e))
    );
  };

  const handleDeleteError = (id: string) => {
    setErrors((prev) => prev.filter((e) => e.id !== id));
  };

  const handleAddCustomMockMistake = (mistake: Omit<CustomMockMistake, "id" | "timestamp">) => {
    const id = `cmm-${Date.now()}`;
    const timestamp = new Date().toISOString();
    setCustomMockMistakes((prev) => [...prev, { id, timestamp, ...mistake }]);
  };

  const handleClearCustomMockMistakes = () => {
    setCustomMockMistakes([]);
  };

  const handleAddFormula = (subId: string, formulaText: string) => {
    setFormulas((prev) => {
      const currentList = prev[subId] || [];
      if (currentList.includes(formulaText)) return prev;
      return {
        ...prev,
        [subId]: [...currentList, formulaText],
      };
    });
  };

  // Chat with Gemini over Express API (costs 25 Haggu Coins)
  const handleSendMessage = async (text: string, modelName: string) => {
    const tutorCost = 25;
    if ((profile?.hagguCoins || 0) < tutorCost) {
      const timestamp = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      const userMsg: ChatMessage = { id: `m-u-${Date.now()}`, role: "user", text, timestamp };
      const botMsg: ChatMessage = {
        id: `m-b-${Date.now()}`,
        role: "bot",
        text: `🔒 Insufficient 🐵 Coins! Asking PW AI Tutor costs ${tutorCost} 🐵 Coins.\n\n💡 Tip: Redeem codes in Settings or complete Daily Rewards to earn coins!`,
        timestamp,
      };
      setChats((prev) => [...prev, userMsg, botMsg]);
      return;
    }

    // Deduct coins for AI Tutor query
    if (profile) {
      handleUpdateProfile({
        ...profile,
        hagguCoins: Math.max(0, (profile.hagguCoins || 0) - tutorCost),
      });
    }

    const timestamp = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const userMsg: ChatMessage = { id: `m-u-${Date.now()}`, role: "user", text, timestamp };

    setChats((prev) => [...prev, userMsg]);
    setIsChatLoading(true);

    try {
      const response = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...chats, userMsg],
          model: modelName,
          classLevel: profile?.classLevel,
          board: profile?.board,
          stream: profile?.stream,
          currentSubject: selectedSubjectId,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to secure answer from server AI.");
      }

      const data = await response.json();
      const botMsg: ChatMessage = {
        id: `m-b-${Date.now()}`,
        role: "bot",
        text: data.text,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setChats((prev) => [...prev, botMsg]);
    } catch (err: any) {
      console.error(err);
      setChats((prev) => [
        ...prev,
        {
          id: `m-e-${Date.now()}`,
          role: "bot",
          text: "My server API key seems to be offline or misconfigured. Let me check the connection, please ask again shortly!",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } finally {
      setIsChatLoading(false);
    }
  };

  // Trigger paid model flow popup UI if they use high thinking
  const handleTriggerPaidModelFlow = () => {
    // Calling show_aistudio_ui triggers AI Studio terms screen
    // Since we're doing this on server, we can notify the user
    console.log("Paid model reasoning requested.");
  };

  const handleSaveChapterNote = (note: ChapterNote) => {
    setChapterNotes((prev) => ({
      ...prev,
      [`${note.subjectId}_${note.chapterName}`]: note,
    }));
  };

  const handleUpdateProfile = (updates: Partial<StudentProfile>) => {
    setProfile(prev => prev ? { ...prev, ...updates } : null);
  };

  const handleResetApp = async () => {
    {
      localStorage.removeItem(STORAGE_KEY);

      if (user) {
        try {
          const userDocRef = doc(db, "users", user.uid);
          await setDoc(userDocRef, {
            profile: null,
            progress: {},
            chaptersState: {},
            dailyTargets: INITIAL_DAILY_TARGETS,
            testHistory: [],
            flashcards: [],
            errors: [],
            formulas: {},
            chats: [],

            focus: {
              total: 1500,
              left: 1500,
              sessions: 0,
              mode: "Focus",
            },
            chapterNotes: {},
            customMockMistakes: []
          });
          await signOut(auth);
        } catch (e) {
          console.error("Error resetting Firestore data", e);
        }
      }

      
      setProfile(null);
      setProgress({});
      setChaptersState({});
      setDailyTargets(INITIAL_DAILY_TARGETS);
      setTestHistory([]);
      setErrors([]);
      setFormulas({});
      setChats([]);
      setFocus({ total: 1500, left: 1500, sessions: 0, mode: "Focus" });
      setChapterNotes({});
      setPage("dashboard");

    }
  };

  // Onboarding Submit handler
  const handleOnboardingSubmit = (e: any) => {
    e.preventDefault();
    const isSenior = Number(draftClass) >= 11;
    const finalStream = isSenior ? draftStream : "General";

    const newProfile: StudentProfile = {
      name: draftName.trim() || "Student",
      classLevel: draftClass,
      board: draftBoard,
      stream: finalStream,
      xp: 0,
      level: 1,
      hagguCoins: 0,
    };

    setProfile(newProfile);
    const subjKey = getSubjectSetKey(draftClass, finalStream);
    const initialSubjects = DEFAULT_SUBJECT_SETS[subjKey] || [];
    setSelectedSubjectId(initialSubjects[0]?.id || "math");
    setPage("dashboard");
  };

  const subjectKey = getSubjectSetKey(profile?.classLevel || "12", profile?.stream || "PCM");
  const activeSubjects = DEFAULT_SUBJECT_SETS[subjectKey] || [];

  // General counting stats
  const totalChaptersCount = activeSubjects.reduce((acc, s) => acc + s.totalChapters, 0);
  const totalChaptersDone = activeSubjects.reduce(
    (acc, s) => acc + (progress[s.id]?.chaptersDone || 0),
    0
  );
  const avgTestScore = testHistory.length
    ? Math.round(testHistory.reduce((acc, t) => acc + t.score, 0) / testHistory.length)
    : 0;

  // Sidebar navigations
  const sidebarItems = [
    { id: "dashboard", label: "Dashboard", code: "DB" },
    { id: "daily_rewards", label: "Daily Rewards", code: "RW" },
    { id: "timetable", label: "Timetable", code: "TT" },
    { id: "chapters", label: "Chapters", code: "CH" },
    { id: "practice", label: "Mock Test", code: "MT" },
    { id: "subjective", label: "Descriptive Room", code: "DR" },
    { id: "notes", label: "Study Notes Vault", code: "NV" },
    { id: "results", label: "Results Store", code: "RS" },
    { id: "errors", label: "Error Log", code: "EL" },
    { id: "analytics", label: "Analytics", code: "AN" },
    { id: "multiplayer", label: "Multiplayer Room", code: "MP" },
    { id: "store", label: "🐵 Store", code: "MS" },
    { id: "settings", label: "Settings", code: "ST" },
  ];

  // Render Onboarding Screen if profile is missing
  if (!profile) {
    return (
      <div className="min-h-screen py-10 px-4 flex flex-col items-center justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 max-w-6xl w-full gap-8 items-center">
          
          {/* Welcome Banner */}
          <div className="lg:col-span-7 space-y-6 text-left pr-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-600/10 px-3 py-1 text-xs font-black text-blue-400 uppercase tracking-wider">
              🎓 Boards Exam Preparations
            </span>
            <h1 className="text-5xl md:text-7xl font-black font-display tracking-tight text-white leading-none">
              PRACTICE <span className="text-blue-400">WALLAH</span>
            </h1>
            <p className="text-base md:text-lg text-[#91ab9d] leading-relaxed max-w-xl">
              The premier, offline-first study command center. Build personalized checklists, practice real-time MCQs generated by Gemini, record mistakes in your Error Log, and study with an on-demand AI Tutor. No credentials or login required.
            </p>
            <div className="grid grid-cols-3 gap-4 pt-4 max-w-md">
              <div className="rounded-xl border border-white/10/10 bg-white/5 p-3 text-center">
                <span className="block text-2xl font-bold font-display text-blue-400">0</span>
                <span className="text-[10px] uppercase font-black tracking-wider text-[#91ab9d]/80">PIN screens</span>
              </div>
              <div className="rounded-xl border border-white/10/10 bg-white/5 p-3 text-center">
                <span className="block text-2xl font-bold font-display text-blue-400">12</span>
                <span className="text-[10px] uppercase font-black tracking-wider text-[#91ab9d]/80">study tools</span>
              </div>
              <div className="rounded-xl border border-white/10/10 bg-white/5 p-3 text-center">
                <span className="block text-2xl font-bold font-display text-blue-400">100%</span>
                <span className="text-[10px] uppercase font-black tracking-wider text-[#91ab9d]/80">local secure</span>
              </div>
            </div>
          </div>

          {/* Setup Form */}
          <form
            onSubmit={handleOnboardingSubmit}
            className="lg:col-span-5 rounded-3xl border border-white/10/40 bg-slate-900/80 p-6 md:p-8 shadow-premium backdrop-blur-md space-y-5"
          >
            <div>
              <h2 className="text-2xl font-black font-display text-white">Configure Study Space</h2>
              <p className="text-xs text-[#91ab9d] mt-1">This configures subjects on your device</p>
            </div>

            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-black text-[#91ab9d] uppercase">Student Name (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Anurag"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  className="h-11 w-full rounded-xl border border-white/10/20 bg-white/5 px-3 text-sm text-white focus:border-emerald-neon focus:outline-none placeholder-white/20"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-black text-[#91ab9d] uppercase block">Grade / Class Level</label>
                <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
                  {["9", "10", "11", "12"].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setDraftClass(c)}
                      className={`h-9 rounded-xl font-bold text-xs border transition-all ${
                        draftClass === c
                          ? "bg-blue-500 text-emerald-950 border-emerald-neon font-black"
                          : "bg-white/5 text-white border-white/10/10 hover:bg-white/10"
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-black text-[#91ab9d] uppercase">Education Board</label>
                <select
                  value={draftBoard}
                  onChange={(e) => setDraftBoard(e.target.value)}
                  className="h-11 w-full rounded-xl border border-white/10/20 bg-[#07120f] px-3 text-sm text-white focus:border-emerald-neon focus:outline-none"
                >
                  <option value="CBSE">CBSE (Central Board)</option>
                  <option value="ICSE">ICSE / CISCE Board</option>
                  <option value="State Board">State Secondary Board</option>
                </select>
              </div>

              {Number(draftClass) >= 11 && (
                <div className="space-y-1">
                  <label className="text-xs font-black text-[#91ab9d] uppercase">Academic Stream</label>
                  <select
                    value={draftStream}
                    onChange={(e) => setDraftStream(e.target.value)}
                    className="h-11 w-full rounded-xl border border-white/10/20 bg-[#07120f] px-3 text-sm text-white focus:border-emerald-neon focus:outline-none"
                  >
                    <option value="PCM">PCM (Physics, Chemistry, Maths)</option>
                    <option value="General">General stream (All other streams)</option>
                  </select>
                </div>
              )}

              <button
                type="submit"
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-500 text-sm font-black text-emerald-950 shadow-neon hover:-translate-y-0.5 active:translate-y-0 transition-transform cursor-pointer active:scale-95 transition-transform"
              >
                Launch Study Command Center
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </form>

        </div>
      </div>
    );
  }

  // Determine dynamic background theme classes & extreme atmospheres (with automatic festival overrides)
  const activeTheme = resolveEffectiveTheme(profile?.theme);
  const activeFestivalInfo = getActiveFestivalTheme();
  const themeClass =
    activeTheme === "anime"
      ? "theme-anime bg-[#14051a] text-pink-100 selection:bg-pink-500 selection:text-white"
      : activeTheme === "diwali"
      ? "theme-diwali bg-[#160800] text-amber-100 selection:bg-amber-500 selection:text-black"
      : activeTheme === "rakshabandhan"
      ? "theme-rakshabandhan bg-[#180208] text-rose-100 selection:bg-rose-500 selection:text-white"
      : activeTheme === "matrix"
      ? "theme-matrix bg-[#010c05] text-emerald-300 font-mono selection:bg-emerald-500 selection:text-black"
      : activeTheme === "synthwave"
      ? "theme-synthwave bg-[#0f051d] text-cyan-100 selection:bg-cyan-500 selection:text-black"
      : activeTheme === "hologram"
      ? "theme-hologram bg-[#040918] text-sky-100 selection:bg-sky-500 selection:text-black"
      : activeTheme === "light"
      ? "theme-light bg-slate-100 text-slate-900"
      : "bg-[#0b1120] text-slate-100";

  return (
    <div className={`min-h-screen transition-colors duration-500 relative ${themeClass}`}>
      {/* Dynamic atmospheric particles and visual overlay engine */}
      <ExtremeThemeFX theme={activeTheme} />
      
      {/* Mobile Top Header */}
      <header className="lg:hidden h-16 border-b border-white/5 bg-[#0f172a]/90 backdrop-blur-md px-4 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-blue-500 text-white font-black text-xs flex items-center justify-center">
            {activeTheme === "anime" ? "🌸" : activeTheme === "diwali" ? "🪔" : activeTheme === "rakshabandhan" ? "🧵" : activeTheme === "matrix" ? ">_" : activeTheme === "synthwave" ? "🌆" : activeTheme === "hologram" ? "💎" : "PW"}
          </div>
          <span className="font-black font-display text-white text-sm tracking-tight">
            {activeTheme === "anime"
              ? "SHONEN WALLAH"
              : activeTheme === "diwali"
              ? "DEEPAWALI VIDYA"
              : activeTheme === "rakshabandhan"
              ? "RAKSHA ABHYAS"
              : activeTheme === "matrix"
              ? "SYS://PRACTICE"
              : activeTheme === "synthwave"
              ? "OUTRUN ACADEMY"
              : activeTheme === "hologram"
              ? "QUANTUM NEXUS"
              : "PRACTICE WALLAH"}
          </span>
        </div>
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="p-2 rounded-xl border border-white/5 bg-white/5 text-white active:scale-95 transition-transform"
        >
          {isSidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
      <div className="max-w-[1600px] mx-auto p-2 sm:p-4 flex gap-4 lg:gap-6 min-h-[calc(100vh-64px)] lg:min-h-screen relative">
        
        {/* Navigation Sidebar (Desktop & Mobile drawer) */}
        <aside
          className={`fixed lg:sticky top-0 lg:top-4 inset-y-0 left-0 z-50 w-[280px] lg:w-72 shrink-0 border-r lg:border border-white/5 bg-[#0f172a]/95 lg:bg-[#0f172a]/80 lg:rounded-[30px] p-5 shadow-float lg:backdrop-blur-xl flex flex-col justify-between overflow-y-auto overflow-x-hidden h-screen lg:h-[calc(100vh-32px)] transition-transform duration-300 ${
            isSidebarOpen
              ? "translate-x-0"
              : "-translate-x-full lg:translate-x-0"
          }`}
        >
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <div className="flex items-center gap-3 group cursor-default">
                {/* Theme-Adaptive Animated App Emblem */}
                <div
                  className={`h-12 w-12 rounded-xl text-white font-black text-lg flex items-center justify-center relative overflow-hidden transition-all duration-500 ${
                    activeTheme === "anime"
                      ? "bg-gradient-to-br from-pink-500 via-purple-600 to-cyan-400 shadow-[0_0_25px_rgba(236,72,153,0.6)] ring-1 ring-pink-300"
                      : activeTheme === "diwali"
                      ? "bg-gradient-to-br from-amber-400 via-amber-600 to-red-600 shadow-[0_0_25px_rgba(245,158,11,0.7)] ring-1 ring-amber-300"
                      : activeTheme === "rakshabandhan"
                      ? "bg-gradient-to-br from-rose-600 via-red-700 to-amber-500 shadow-[0_0_25px_rgba(225,29,72,0.6)] ring-1 ring-rose-300"
                      : activeTheme === "matrix"
                      ? "bg-emerald-950 border border-emerald-400 text-emerald-400 shadow-[0_0_25px_rgba(34,197,94,0.7)] font-mono"
                      : activeTheme === "synthwave"
                      ? "bg-gradient-to-br from-pink-500 via-purple-700 to-cyan-400 shadow-[0_0_25px_rgba(6,182,212,0.6)] ring-1 ring-cyan-300"
                      : activeTheme === "hologram"
                      ? "bg-gradient-to-br from-sky-400 via-indigo-600 to-purple-500 shadow-[0_0_25px_rgba(56,189,248,0.7)] ring-1 ring-sky-300"
                      : "bg-gradient-to-br from-blue-500 to-indigo-600 shadow-[0_0_20px_rgba(59,130,246,0.3)]"
                  }`}
                >
                  <span className="relative z-10 text-base">
                    {activeTheme === "anime" ? "🌸" : activeTheme === "diwali" ? "🪔" : activeTheme === "rakshabandhan" ? "🧵" : activeTheme === "matrix" ? ">_" : activeTheme === "synthwave" ? "🌆" : activeTheme === "hologram" ? "💎" : "PW"}
                  </span>
                </div>
                <div>
                  <h2 className="font-black font-display text-white text-base leading-none tracking-wide flex items-center gap-2">
                    {activeTheme === "anime"
                      ? "SHONEN WALLAH"
                      : activeTheme === "diwali"
                      ? "DEEPAWALI VIDYA"
                      : activeTheme === "rakshabandhan"
                      ? "RAKSHA ABHYAS"
                      : activeTheme === "matrix"
                      ? "SYS://PRACTICE_CORE"
                      : activeTheme === "synthwave"
                      ? "OUTRUN ACADEMY"
                      : activeTheme === "hologram"
                      ? "QUANTUM NEXUS"
                      : "PRACTICE WALLAH"}
                    <Sparkles className="w-3 h-3 text-amber-400 animate-pulse" />
                  </h2>
                  <span className="text-[10px] text-blue-400/80 font-semibold mt-1 block uppercase tracking-widest">
                    {activeTheme === "anime"
                      ? "🌸 Limitless Power"
                      : activeTheme === "diwali"
                      ? "🪔 Jyoti & Knowledge"
                      : activeTheme === "rakshabandhan"
                      ? "🧵 Sacred Dedication"
                      : activeTheme === "matrix"
                      ? "0x7F // LEVEL_MAX"
                      : activeTheme === "synthwave"
                      ? "🕹️ 1984 High Score"
                      : activeTheme === "hologram"
                      ? "Prismatic Excellence"
                      : "Grind For Success"}
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-white/5 bg-black/40 p-3.5 space-y-2">
              <div>
                <h4 className="font-bold text-white text-sm">{profile.name}</h4>
                <p className="text-xs text-blue-100/50 leading-snug">
                  Class {profile.classLevel} · {profile.board} · {profile.stream}
                </p>
              </div>
              <div className="flex items-center gap-2 pt-2 border-t border-white/10">
                <div className="flex-1 bg-white/10 rounded-full h-1.5 overflow-hidden">
                  <div 
                    className="bg-blue-500 h-full rounded-full transition-all" 
                    style={{ width: `${((profile.xp || 0) % 500) / 5}%` }}
                  />
                </div>
                <div className="flex items-center gap-1 text-[10px] font-bold text-blue-400">
                  <span className="px-1.5 py-0.5 rounded bg-blue-500/20 border border-blue-500/30">
                    LVL {profile.level || 1}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1 text-[10px] font-bold text-amber-400">
                <span className="px-1.5 py-1 rounded bg-amber-500/10 border border-amber-500/20 flex items-center gap-1 w-full justify-between shadow-[0_0_8px_rgba(251,191,36,0.15)]">
                  <span className="flex items-center gap-1.5"><Coins className="h-3 w-3" /> 🐵 Coins</span>
                  <span className="text-amber-300 font-black">{profile.hagguCoins || 0}</span>
                </span>
              </div>
            </div>

            <nav className="space-y-1">
              {(() => {
                const notesStats = computeSpacedRevisionStats(chapterNotes, CHAPTER_MAP);
                const dueCount = notesStats.dueTodayCount + notesStats.overdueCount;
                return sidebarItems.map((item) => {
                  const isActive = page === item.id;
                  const isNotes = item.id === "notes";
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setPage(item.id);
                        setIsSidebarOpen(false);
                      }}
                      className={`w-full h-11 rounded-xl flex items-center justify-between px-3 text-sm font-bold transition-all cursor-pointer ${
                        isActive
                          ? "bg-blue-600/10 text-blue-400 border border-blue-500/30 shadow-[inset_0_0_20px_rgba(59,130,246,0.1)]"
                          : "text-slate-400 hover:text-slate-200 border border-transparent"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span className={`text-[10px] font-black w-6 text-center rounded p-0.5 border font-mono transition-colors ${isActive ? "bg-blue-500/20 border-blue-500/30 text-blue-400" : "bg-white/5 border-white/10 text-slate-500"}`}>
                          {item.code}
                        </span>
                        {item.label}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {isNotes && dueCount > 0 && (
                          <span className="text-[10px] font-black px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse">
                            {dueCount} due
                          </span>
                        )}
                        {isActive && (
                          <span className="h-2 w-2 rounded-full bg-blue-500 animate-pulse shadow-[0_0_10px_rgba(59,130,246,1)]" />
                        )}
                      </div>
                    </button>
                  );
                });
              })()}
            </nav>
          </div>

          <div className="pt-4 border-t border-white/5 text-center flex flex-col gap-2">
            <a 
              href="https://www.instagram.com/anurag_singh.indoliya?igsh=MWFjcmJoYzZmN3Iwbw==" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-xs text-blue-400 hover:text-blue-300 font-medium flex items-center justify-center gap-1.5 transition-colors"
            >
              <span>Developed by</span>
              <span className="font-bold underline decoration-blue-500/30 underline-offset-2">anurag_singh.indoliya</span>
            </a>
            <span className="text-[10px] text-[#91ab9d]/60 font-mono block">
              Practice Wallah v1.2 · Local Storage Engine
            </span>
          </div>
        </aside>

        {/* Primary Workspace Viewport */}
        <main className="flex-1 min-w-0 flex flex-col gap-4 lg:gap-6">
          
          {/* Top header stats summaries */}
          <header className="hidden lg:flex items-center justify-between border border-white/5 bg-[#0f172a]/80 px-6 py-4 rounded-[30px] shadow-float backdrop-blur-xl relative overflow-hidden">
            <div>
              <h2 className="text-2xl font-black font-display text-white tracking-tight">
                {sidebarItems.find((s) => s.id === page)?.label} Room
              </h2>
              <p className="text-xs text-[#91ab9d]">
                Boards test-prep commands for Class {profile.classLevel} · Offline-first
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setPage("store")}
                className="h-10 px-4 rounded-xl border border-amber-500/30 bg-amber-500/10 text-xs font-black text-amber-300 hover:bg-amber-500/20 transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Coins className="h-4 w-4 text-amber-400" /> 🐵 Store
              </button>
              <button
                onClick={() => setPage("practice")}
                className="h-10 px-4 rounded-xl bg-blue-500 text-emerald-950 font-black text-xs shadow-neon hover:-translate-y-0.5 active:translate-y-0 transition-transform cursor-pointer"
              >
                Launch Mock quiz
              </button>
            </div>
          </header>

          {/* Core Views Routing Switcher */}
          <section className="flex-1 min-h-0">
            {
              {
                dashboard: (
                  <DashboardView
                    profile={profile}
                    subjects={activeSubjects}
                    progress={progress}
                    dailyTargets={dailyTargets}
                    hagguCoins={profile.hagguCoins || 0}
                    testCount={testHistory.length}
                    averageScore={avgTestScore}
                    totalChaptersDone={totalChaptersDone}
                    totalChaptersCount={totalChaptersCount}
                    onNavigate={setPage}
                    onChangeSubject={setSelectedSubjectId}
                  />
                ),
                timetable: (
                  <DailyTargetsView
                    targets={dailyTargets}
                    onUpdateTargets={handleUpdateDailyTargets}
                    onClaimXP={handleClaimXP}
                  />
                ),
                chapters: (
                  <ChaptersView
                    subjects={activeSubjects}
                    selectedSubjectId={selectedSubjectId}
                    onChangeSubject={setSelectedSubjectId}
                    progress={progress}
                    chaptersState={chaptersState}
                    onToggleChapter={handleToggleChapter}
                    onResetSubjectProgress={handleResetSubjectProgress}
                    chapterMap={CHAPTER_MAP}
                  />
                ),
                practice: (
                  <PracticeView
                    profile={profile}
                    subjects={activeSubjects}
                    chapterMap={CHAPTER_MAP}
                    testHistory={testHistory}
                    onAddTestRecord={handleAddTestRecord}
                    onClearHistory={handleClearTestHistory}
                    customMockMistakes={customMockMistakes}
                    onAddCustomMockMistake={handleAddCustomMockMistake}
                    onClearCustomMockMistakes={handleClearCustomMockMistakes}
                    onAddError={handleAddErrorLog}
                    onTestCompleted={() => handleTestCompleted('mockTests')}
                    onUpdateProfile={handleUpdateProfile}
                  />
                ),
                subjective: (
                  <SubjectiveView
                    profile={profile}
                    subjects={activeSubjects}
                    chapterMap={CHAPTER_MAP}
                    onSaveFormula={handleAddFormula}
                    onTestCompleted={() => handleTestCompleted('descriptiveTests')}
                    onUpdateProfile={handleUpdateProfile}
                  />
                ),
                notes: (
                  <NotesView
                    subjects={activeSubjects}
                    chapterMap={CHAPTER_MAP}
                    chapterNotes={chapterNotes}
                    onSaveChapterNote={handleSaveChapterNote}
                    profile={profile}
                    onUpdateProfile={handleUpdateProfile}
                  />
                ),
                results: (
                  <ResultsView
                    profile={profile}
                    subjects={activeSubjects}
                    testHistory={testHistory}
                    onClearHistory={handleClearTestHistory}
                  />
                ),
                errors: (
                  <ErrorsView
                    subjects={activeSubjects}
                    errors={errors}
                    onAddError={handleAddErrorLog}
                    onUpdateErrorStatus={handleUpdateErrorStatus}
                    onDeleteError={handleDeleteError}
                    onSaveFormula={handleAddFormula}
                    onSaveFlashcard={handleAddFlashcard}
                  />
                ),
                multiplayer: (
                  <MultiplayerView
                    profile={profile}
                    subjects={activeSubjects}
                    chapterMap={CHAPTER_MAP}
                    onUpdateProfile={handleUpdateProfile}
                  />
                ),
                daily_rewards: (
                  <DailyRewardsView
                    profile={profile}
                    onUpdateProfile={handleUpdateProfile}
                    chapterNotes={chapterNotes}
                    focusState={focus}
                    testHistory={testHistory}
                  />
                ),
                store: (
                  <StoreView
                    profile={profile}
                    onUpdateProfile={handleUpdateProfile}
                    chapterNotes={chapterNotes}
                    focusState={focus}
                    testHistory={testHistory}
                    onNavigateToNotes={() => setPage("notes")}
                    onNavigateToPractice={() => setPage("practice")}
                  />
                ),

                analytics: (
                  <AnalyticsView
                    subjects={activeSubjects}
                    progress={progress}
                    testHistory={testHistory}
                  />
                ),
                settings: (
                  <SettingsView
                    profile={profile}
                    onUpdateProfile={setProfile}
                    onResetApp={handleResetApp}
                    onRunFirstSetup={() => {
                      setProfile(null);
                    }}
                  />
                ),
              }[page] || <div />
            }
          </section>
        
        </main>
      </div>

      {/* Persistent mini stats bar on mobile bottom */}
      <footer className="lg:hidden fixed bottom-0 inset-x-0 h-10 border-t border-white/10/20 bg-slate-900/95 backdrop-blur-md flex items-center justify-around px-4 z-30">
        <span className="text-[10px] font-black uppercase text-[#91ab9d]">
          Syllabus: {totalChaptersDone}/{totalChaptersCount} Ch Done
        </span>
        <span className="text-[10px] font-black uppercase text-amber-400">
          Coins: {profile.hagguCoins || 0}
        </span>
      </footer>
    </div>
  );
}
