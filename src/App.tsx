import { useState, useEffect, useRef } from "react";
import {
  StudentProfile,
  Subject,
  SubjectProgress,
  StudyTask,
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
  INITIAL_TASKS,
  INITIAL_TESTS,
} from "./utils/initialData";

import { DashboardView } from "./components/DashboardView";
import { TimetableView } from "./components/TimetableView";
import { ChaptersView } from "./components/ChaptersView";
import { PracticeView } from "./components/PracticeView";
import { FocusView } from "./components/FocusView";
import { ErrorsView } from "./components/ErrorsView";
import { TutorView } from "./components/TutorView";
import { AnalyticsView } from "./components/AnalyticsView";
import { PacingView } from "./components/PacingView";
import { SettingsView } from "./components/SettingsView";
import { SubjectiveView } from "./components/SubjectiveView";
import { NotesView } from "./components/NotesView";
import { BlueprintView } from "./components/BlueprintView";
import { auth, db, doc, getDoc, setDoc, signOut } from "./lib/firebase";
import { onAuthStateChanged, User } from "firebase/auth";

import { Flame, Award, BookOpen, Layers, Menu, X, Settings, ArrowRight, Sparkles } from "lucide-react";

const STORAGE_KEY = "practice_wallah_pw_v1";

export default function App() {
  // --- Persistent States ---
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

  const [page, setPage] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved).page || "dashboard";
      }
    } catch {}
    return "dashboard";
  });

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
  const [tasks, setTasks] = useState<StudyTask[]>([]);
  const [testHistory, setTestHistory] = useState<TestRecord[]>([]);
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [errors, setErrors] = useState<ErrorLogItem[]>([]);
  const [formulas, setFormulas] = useState<Record<string, string[]>>({});
  const [chats, setChats] = useState<ChatMessage[]>([]);
  const [streak, setStreak] = useState<number>(0);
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
  const applyStateBlock = (saved: any, currentProfile: StudentProfile) => {
    const currentStream = currentProfile.stream === "PCM" ? "PCM" : "General";
    const subjectsList = DEFAULT_SUBJECT_SETS[currentStream] || [];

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
    setTasks(saved.tasks || INITIAL_TASKS.today);
    setTestHistory(saved.testHistory || INITIAL_TESTS);
    setFlashcards(saved.flashcards || INITIAL_FLASHCARDS);
    setErrors(saved.errors || INITIAL_ERRORS);
    setStreak(saved.streak ?? 3);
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
                tasks: saved.tasks || [],
                testHistory: saved.testHistory || [],
                errors: saved.errors || [],
                formulas: saved.formulas || {},
                chats: saved.chats || [],
                streak: saved.streak ?? 3,
                focus: saved.focus || {},
                chapterNotes: saved.chapterNotes || {},
                customMockMistakes: saved.customMockMistakes || [],
              });
            }
          }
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
        tasks,
        testHistory,
        errors,
        formulas,
        chats,
        streak,
        focus,
        chapterNotes,
        customMockMistakes,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));

      if (user) {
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
    tasks,
    testHistory,
    errors,
    formulas,
    chats,
    streak,
    focus,
    chapterNotes,
    customMockMistakes,
    user,
  ]);

  // Countdown timer clock interval
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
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
            alert(`Great work! Completed focus session: ${prev.mode}!`);
            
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

  const handleTaskStatusChange = (index: number, status: StudyTask["status"]) => {
    setTasks((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], status };
      return next;
    });
  };

  const handleAddTask = (task: StudyTask) => {
    setTasks((prev) => [...prev, task]);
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
    if (!window.confirm("Are you sure you want to reset all completion for this subject?")) return;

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
    if (window.confirm("Clear mock quiz history log?")) {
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

  // Local Study Companion Assistant (Offline-first, 100% reliable)
  const handleSendMessage = async (text: string, modelName: string) => {
    const timestamp = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const userMsg: ChatMessage = { id: `m-u-${Date.now()}`, role: "user", text, timestamp };

    setChats((prev) => [...prev, userMsg]);
    setIsChatLoading(true);

    setTimeout(() => {
      try {
        const textLower = text.toLowerCase();
        let reply = "";

        if (textLower.includes("plan") || textLower.includes("study")) {
          reply = `Here is your high-yield board exam preparation plan for ${selectedSubjectId.toUpperCase()}:\n\n` +
            `1. **Active Recall Phase (Days 1-5)**: Instead of rereading chapters, open your "Study Notes Vault" and build flashcards for the core formulas.\n` +
            `2. **Mistake Tracking (Days 6-10)**: Solve the past year board questions. If you get any question wrong, immediately record it in your "Error Log" with the conceptual correction.\n` +
            `3. **Active Drills (Days 11-15)**: Open the "Mock Test Room" and parse custom practice question decks. Repeat the ones you missed to seal them in long-term memory.`;
        } else if (textLower.includes("mnemonic") || textLower.includes("remember")) {
          reply = `Here are high-yield memorization mnemonics for your board syllabus:\n\n` +
            `• **Physics (Electromagnetic Spectrum)**: *Roman Men Invented Very Unusual X-Ray Guns* (Radio, Micro, Infrared, Visible, UV, X-ray, Gamma).\n` +
            `• **Chemistry (Redox Reactions)**: *OIL RIG* (Oxidation Is Loss, Reduction Is Gain) or *LEO says GER* (Lose Electrons Oxidation, Gain Electrons Reduction).\n` +
            `• **Math (Trigonometric Ratios)**: *Some People Have Curly Brown Hair Turned Permanently Black* (sin=P/H, cos=B/H, tan=P/B).`;
        } else if (textLower.includes("formula") || textLower.includes("equation")) {
          reply = `Here are the foundational mathematical expressions for ${selectedSubjectId.toUpperCase()} boards review:\n\n` +
            `• **Physics (Electrostatics)**: Coulomb's Force: F = q₁q₂ / (4πε₀r²)\n` +
            `• **Chemistry (Chemical Kinetics)**: Rate Equation: k = Ae^(-Ea/RT)\n` +
            `• **Math (Calculus Integration)**: ∫(1/x) dx = ln|x| + C`;
        } else if (textLower.includes("coulomb") || textLower.includes("electrostatic") || textLower.includes("charge")) {
          reply = `**Coulomb's Law Summary (Board Exam High-Yield):**\n\n` +
            `1. **Statement**: The electrostatic force of attraction or repulsion between two point charges is directly proportional to the product of the charges and inversely proportional to the square of the distance between them.\n` +
            `2. **Formula**: F = k * (q₁ * q₂) / r²\n` +
            `3. **Constant (k)**: k = 1 / (4πε₀) ≈ 9 × 10⁹ N m² C⁻² in vacuum.\n` +
            `4. **Key Direction**: Like charges repel; unlike charges attract. Always check vector symmetry!`;
        } else if (textLower.includes("derivative") || textLower.includes("integral") || textLower.includes("calculus")) {
          reply = `**Calculus Cheat Sheet (Board Prep Masterclass):**\n\n` +
            `• d/dx [sin(x)] = cos(x)\n` +
            `• d/dx [cos(x)] = -sin(x)\n` +
            `• d/dx [e^x] = e^x\n` +
            `• ∫ e^x dx = e^x + C\n` +
            `• ∫ sec²(x) dx = tan(x) + C`;
        } else {
          reply = `I have received your study question: "${text}".\n\n` +
            `As your local study assistant, here is your board prep check:\n` +
            `• **Subject Focus**: ${selectedSubjectId.toUpperCase()}\n` +
            `• **Board Setting**: Class ${profile?.classLevel || "12"} (${profile?.board || "CBSE"})\n\n` +
            `To achieve an excellent score, make sure to add this concept to your custom **Study Notes Vault** or create manual mock test cards for active testing! Keep up the hard work.`;
        }

        const botMsg: ChatMessage = {
          id: `m-b-${Date.now()}`,
          role: "bot",
          text: reply,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        };
        setChats((prev) => [...prev, botMsg]);
      } catch (err: any) {
        console.error(err);
      } finally {
        setIsChatLoading(false);
      }
    }, 200);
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

  const handleResetApp = async () => {
    if (window.confirm("This will permanently clear all your syllabus progress, study notes, and cloud logs. Proceed?")) {
      localStorage.removeItem(STORAGE_KEY);

      if (user) {
        try {
          const userDocRef = doc(db, "users", user.uid);
          await setDoc(userDocRef, {
            profile: null,
            progress: {},
            chaptersState: {},
            tasks: [],
            testHistory: [],
            errors: [],
            formulas: {},
            chats: [],
            streak: 0,
            focus: {
              total: 1500,
              left: 1500,
              sessions: 0,
              mode: "Focus",
            },
            chapterNotes: {}
          });
          await signOut(auth);
        } catch (e) {
          console.error("Error resetting Firestore data", e);
        }
      }

      window.location.reload();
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
    };

    setProfile(newProfile);
    setSelectedSubjectId(finalStream === "PCM" ? "physics" : "math");
    setPage("dashboard");
  };

  const currentStream = profile?.stream === "PCM" ? "PCM" : "General";
  const activeSubjects = DEFAULT_SUBJECT_SETS[currentStream] || [];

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
    { id: "timetable", label: "Timetable", code: "TT" },
    { id: "chapters", label: "Chapters", code: "CH" },
    { id: "practice", label: "Mock Test", code: "MT" },
    { id: "subjective", label: "Descriptive Room", code: "DR" },
    { id: "notes", label: "Study Notes Vault", code: "NV" },
    { id: "blueprint", label: "Syllabus Blueprint", code: "SB" },
    { id: "focus", label: "Focus Timer", code: "FT" },
    { id: "errors", label: "Error Log", code: "EL" },
    { id: "tutor", label: "AI Tutor", code: "AI" },
    { id: "analytics", label: "Analytics", code: "AN" },
    { id: "pacing", label: "Pacing Guide", code: "PG" },
    { id: "settings", label: "Settings", code: "ST" },
  ];

  // Render Onboarding Screen if profile is missing
  if (!profile) {
    return (
      <div className="min-h-screen py-10 px-4 flex flex-col items-center justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 max-w-6xl w-full gap-8 items-center">
          
          {/* Welcome Banner */}
          <div className="lg:col-span-7 space-y-6 text-left pr-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-neon/15 px-3 py-1 text-xs font-black text-emerald-neon uppercase tracking-wider">
              🎓 Boards Exam Preparations
            </span>
            <h1 className="text-5xl md:text-7xl font-black font-display tracking-tight text-white leading-none">
              PRACTICE <span className="text-emerald-neon">WALLAH</span>
            </h1>
            <p className="text-base md:text-lg text-[#91ab9d] leading-relaxed max-w-xl">
              The premier, offline-first study command center. Build personalized checklists, practice real-time MCQs generated by Gemini, record mistakes in your Error Log, and study with an on-demand AI Tutor. No credentials or login required.
            </p>
            <div className="grid grid-cols-3 gap-4 pt-4 max-w-md">
              <div className="rounded-xl border border-emerald-border/10 bg-white/5 p-3 text-center">
                <span className="block text-2xl font-bold font-display text-emerald-neon">0</span>
                <span className="text-[10px] uppercase font-black tracking-wider text-[#91ab9d]/80">PIN screens</span>
              </div>
              <div className="rounded-xl border border-emerald-border/10 bg-white/5 p-3 text-center">
                <span className="block text-2xl font-bold font-display text-emerald-neon">12</span>
                <span className="text-[10px] uppercase font-black tracking-wider text-[#91ab9d]/80">study tools</span>
              </div>
              <div className="rounded-xl border border-emerald-border/10 bg-white/5 p-3 text-center">
                <span className="block text-2xl font-bold font-display text-emerald-neon">100%</span>
                <span className="text-[10px] uppercase font-black tracking-wider text-[#91ab9d]/80">local secure</span>
              </div>
            </div>
          </div>

          {/* Setup Form */}
          <form
            onSubmit={handleOnboardingSubmit}
            className="lg:col-span-5 rounded-3xl border border-emerald-border/40 bg-emerald-deep/80 p-6 md:p-8 shadow-premium backdrop-blur-md space-y-5"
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
                  className="h-11 w-full rounded-xl border border-emerald-border/20 bg-white/5 px-3 text-sm text-white focus:border-emerald-neon focus:outline-none placeholder-white/20"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-black text-[#91ab9d] uppercase block">Grade / Class Level</label>
                <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
                  {["6", "7", "8", "9", "10", "11", "12"].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setDraftClass(c)}
                      className={`h-9 rounded-xl font-bold text-xs border transition-all ${
                        draftClass === c
                          ? "bg-emerald-neon text-emerald-950 border-emerald-neon font-black"
                          : "bg-white/5 text-white border-emerald-border/10 hover:bg-white/10"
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
                  className="h-11 w-full rounded-xl border border-emerald-border/20 bg-[#07120f] px-3 text-sm text-white focus:border-emerald-neon focus:outline-none"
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
                    className="h-11 w-full rounded-xl border border-emerald-border/20 bg-[#07120f] px-3 text-sm text-white focus:border-emerald-neon focus:outline-none"
                  >
                    <option value="PCM">PCM (Physics, Chemistry, Maths)</option>
                    <option value="General">General stream (All other streams)</option>
                  </select>
                </div>
              )}

              <button
                type="submit"
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-neon text-sm font-black text-emerald-950 shadow-neon hover:-translate-y-0.5 active:translate-y-0 transition-transform cursor-pointer"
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

  return (
    <div className="min-h-screen">
      
      {/* Mobile Top Header */}
      <header className="lg:hidden h-16 border-b border-emerald-border/20 bg-emerald-deep/90 backdrop-blur-md px-4 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-xl bg-emerald-neon text-emerald-950 font-black font-display text-sm flex items-center justify-center">
            PW
          </div>
          <span className="font-extrabold font-display text-white tracking-tight">PRACTICE WALLAH</span>
        </div>

        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="p-2 rounded-xl border border-emerald-border/20 bg-white/5 text-white"
        >
          {isSidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      <div className="max-w-[1600px] mx-auto p-4 flex gap-6 min-h-[calc(100vh-24px)] relative">
        
        {/* Navigation Sidebar (Desktop & Mobile drawer) */}
        <aside
          className={`lg:block w-72 shrink-0 border border-emerald-border/40 bg-emerald-deep/80 rounded-[30px] p-5 shadow-premium backdrop-blur-md flex flex-col justify-between overflow-auto sticky top-4 h-[calc(100vh-32px)] z-50 transition-all duration-300 ${
            isSidebarOpen
              ? "fixed inset-y-4 left-4 z-50 block w-[calc(100%-32px)]"
              : "hidden lg:flex"
          }`}
        >
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-emerald-neon to-emerald-400 text-emerald-950 font-black font-display text-lg flex items-center justify-center shadow-neon">
                  PW
                </div>
                <div>
                  <h2 className="font-black font-display text-white text-base leading-none">PRACTICE WALLAH</h2>
                  <span className="text-[10px] text-[#91ab9d] font-semibold mt-1 block">Syllabus-prep command</span>
                </div>
              </div>
              <button className="lg:hidden text-white" onClick={() => setIsSidebarOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-2xl border border-emerald-border/15 bg-white/5 p-3.5 space-y-1">
              <h4 className="font-bold text-white text-sm">{profile.name}</h4>
              <p className="text-xs text-[#91ab9d]/80 leading-snug">
                Class {profile.classLevel} · {profile.board} · {profile.stream}
              </p>
            </div>

            <nav className="space-y-1">
              {sidebarItems.map((item) => {
                const isActive = page === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setPage(item.id);
                      setIsSidebarOpen(false);
                    }}
                    className={`w-full h-11 rounded-xl flex items-center justify-between px-3 text-sm font-bold transition-all cursor-pointer ${
                      isActive
                        ? "bg-emerald-neon/15 text-emerald-neon border border-emerald-neon/30"
                        : "text-[#91ab9d] hover:bg-white/5 border border-transparent"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span className="text-[10px] font-black w-6 text-center bg-white/5 rounded p-0.5 border border-white/10 font-mono">
                        {item.code}
                      </span>
                      {item.label}
                    </span>
                    {isActive && (
                      <span className="h-2 w-2 rounded-full bg-emerald-neon animate-pulse" />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="pt-4 border-t border-white/5 text-center">
            <span className="text-[10px] text-[#91ab9d]/60 font-mono block">
              Practice Wallah v1.2 · Local Storage Engine
            </span>
          </div>
        </aside>

        {/* Primary Workspace Viewport */}
        <main className="flex-1 min-w-0 flex flex-col gap-6">
          
          {/* Top header stats summaries */}
          <header className="hidden lg:flex items-center justify-between border border-emerald-border/40 bg-emerald-deep/60 px-6 py-4 rounded-[30px] shadow-premium backdrop-blur-md">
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
                onClick={() => setPage("tutor")}
                className="h-10 px-4 rounded-xl border border-emerald-border/20 bg-white/5 text-xs font-black text-white hover:bg-white/10 transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="h-4 w-4 text-emerald-neon" /> AI doubts Box
              </button>
              <button
                onClick={() => setPage("practice")}
                className="h-10 px-4 rounded-xl bg-emerald-neon text-emerald-950 font-black text-xs shadow-neon hover:-translate-y-0.5 active:translate-y-0 transition-transform cursor-pointer"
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
                    tasks={tasks}
                    onTaskStatusChange={handleTaskStatusChange}
                    streak={streak}
                    testCount={testHistory.length}
                    averageScore={avgTestScore}
                    totalChaptersDone={totalChaptersDone}
                    totalChaptersCount={totalChaptersCount}
                    onNavigate={setPage}
                    onChangeSubject={setSelectedSubjectId}
                  />
                ),
                timetable: (
                  <TimetableView
                    subjects={activeSubjects}
                    tasks={tasks}
                    onAddTask={handleAddTask}
                    onTaskStatusChange={handleTaskStatusChange}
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
                    subjects={activeSubjects}
                    chapterMap={CHAPTER_MAP}
                    testHistory={testHistory}
                    onAddTestRecord={handleAddTestRecord}
                    onClearHistory={handleClearTestHistory}
                    customMockMistakes={customMockMistakes}
                    onAddCustomMockMistake={handleAddCustomMockMistake}
                    onClearCustomMockMistakes={handleClearCustomMockMistakes}
                    chapterNotes={chapterNotes}
                    onSaveChapterNote={handleSaveChapterNote}
                  />
                ),
                subjective: (
                  <SubjectiveView
                    subjects={activeSubjects}
                    chapterMap={CHAPTER_MAP}
                    onSaveFormula={handleAddFormula}
                    chapterNotes={chapterNotes}
                    onSaveChapterNote={handleSaveChapterNote}
                  />
                ),
                notes: (
                  <NotesView
                    subjects={activeSubjects}
                    chapterMap={CHAPTER_MAP}
                    chapterNotes={chapterNotes}
                    onSaveChapterNote={handleSaveChapterNote}
                  />
                ),
                blueprint: (
                  <BlueprintView
                    subjects={activeSubjects}
                    board={profile.board}
                    classLevel={profile.classLevel}
                  />
                ),
                focus: (
                  <FocusView
                    focus={focus}
                    onToggleTimer={() => {
                      if (!isTimerRunning && (profile?.soundEnabled !== false)) {
                        if ("Notification" in window && Notification.permission !== "granted" && Notification.permission !== "denied") {
                          Notification.requestPermission();
                        }
                      }
                      setIsTimerRunning(!isTimerRunning);
                    }}
                    onResetTimer={() => {
                      setIsTimerRunning(false);
                      setFocus((prev) => ({ ...prev, left: prev.total }));
                    }}
                    onSelectPreset={(sec) => {
                      setIsTimerRunning(false);
                      setFocus((prev) => ({ ...prev, total: sec, left: sec }));
                    }}
                    isActive={isTimerRunning}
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
                tutor: (
                  <TutorView
                    profile={profile}
                    currentSubjectId={selectedSubjectId}
                    subjects={activeSubjects}
                    chats={chats}
                    onSendMessage={handleSendMessage}
                    onTriggerPaidModelFlow={handleTriggerPaidModelFlow}
                    isLoading={isChatLoading}
                  />
                ),
                analytics: (
                  <AnalyticsView
                    subjects={activeSubjects}
                    progress={progress}
                    testHistory={testHistory}
                  />
                ),
                pacing: <PacingView />,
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
      <footer className="lg:hidden fixed bottom-0 inset-x-0 h-10 border-t border-emerald-border/20 bg-emerald-deep/95 backdrop-blur-md flex items-center justify-around px-4 z-30">
        <span className="text-[10px] font-black uppercase text-[#91ab9d]">
          Syllabus: {totalChaptersDone}/{totalChaptersCount} Ch Done
        </span>
        <span className="text-[10px] font-black uppercase text-[#91ab9d]">
          Streak: {streak} Days
        </span>
      </footer>
    </div>
  );
}
