import React, { useState, useEffect } from "react";
import { Subject, ChapterNote, PdfAttachment, StudentProfile } from "../types";
import { 
  BookOpen, 
  Sparkles, 
  Trash2, 
  RefreshCw, 
  Clipboard, 
  FileText, 
  Sliders, 
  Layers, 
  Eye, 
  HelpCircle, 
  Save, 
  AlertCircle, 
  Upload, 
  Plus, 
  CheckCircle2, 
  ArrowRight,
  Bookmark,
  Check,
  ExternalLink,
  Link2,
  Clock,
  Calendar,
  Zap,
  Download,
  Maximize2,
  Search,
  Filter,
  Flame,
  Award,
  ChevronRight,
  History,
  RotateCcw,
  CheckCheck,
  Coins
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import { PdfViewerModal } from "./PdfViewerModal";
import { 
  savePdfToStorage, 
  getPdfFromStorage, 
  deletePdfFromStorage 
} from "../lib/pdfStorage";
import { 
  getRevisionStatus, 
  getRevisionBadge, 
  applyRevisionToNote, 
  computeSpacedRevisionStats,
  SPACED_INTERVALS,
  getDaysDifference
} from "../lib/spacedRevision";
import { playSound } from "../lib/audio";
import { awardXP } from "../lib/xp";
import { checkGenericAICost, AI_FEATURE_COSTS } from "../lib/coinEconomy";

interface NotesViewProps {
  subjects: Subject[];
  chapterMap: Record<string, string[]>;
  chapterNotes: Record<string, ChapterNote>;
  onSaveChapterNote: (note: ChapterNote) => void;
  profile?: StudentProfile | null;
  onUpdateProfile?: (profile: StudentProfile) => void;
}

// Pre-cloned high-quality sample textbook notes for instant evaluation
const SAMPLE_STUDY_NOTES: Record<string, string> = {
  physics: "Coulomb's Law: F = k * (q1 * q2) / r^2 where k = 8.99e9 N m^2/C^2.\nElectric Field due to Point Charge: E = k * q / r^2.\nElectric Potential: V = k * q / r.\nCapacitance of Parallel Plate Capacitor: C = epsilon_0 * A / d.\nEnergy stored in capacitor: U = 0.5 * C * V^2.\nGauss's Law: Phi = q_in / epsilon_0.\nRemember that electric field is zero inside a conducting shell, potential is constant.",
  chemistry: "Rate Law Expression: Rate = k [A]^x [B]^y.\nFirst Order Reaction integrated rate equation: ln([A]_t / [A]_0) = -k * t, or [A]_t = [A]_0 * e^(-k*t).\nHalf-life for First Order: t_1/2 = 0.693 / k.\nZero Order Reaction half life: t_1/2 = [A]_0 / (2 * k).\nArrhenius Equation: k = A * e^(-E_a / (R * T)).\nActivation Energy (E_a) is independent of temperature, catalyst lowers activation energy.",
  math: "Integration by Parts: integral(u dv) = u*v - integral(v du).\nTrig identity helper: sin^2(x) = (1 - cos(2x))/2.\nintegral(1 / (x^2 + a^2) dx) = (1/a) * arctan(x/a) + C.\nintegral(1 / sqrt(a^2 - x^2) dx) = arcsin(x/a) + C.\nDefinite Integral Property: integral_a_to_b(f(x) dx) = integral_a_to_b(f(a+b-x) dx).\nAlways check bounds for discontinuities.",
  biology: "Mendel's Laws:\n1. Law of Dominance: Recessive alleles are masked by dominant ones.\n2. Law of Segregation: Alleles separate during gamete formation (each gamete gets 1).\n3. Law of Independent Assortment: Genes for different traits segregate independently.\nMonohybrid Cross phenotypic ratio = 3:1.\nDihybrid Cross ratio = 9:3:3:1.\nCo-dominance: AB blood group where both alleles express fully.\nIncomplete dominance: Pink snapdragon (red + white cross)."
};

export const NotesView: React.FC<NotesViewProps> = ({ 
  subjects, 
  chapterMap, 
  chapterNotes, 
  onSaveChapterNote,
  profile,
  onUpdateProfile
}) => {
  const [selectedSub, setSelectedSub] = useState(subjects[0]?.id || "physics");
  const [selectedCh, setSelectedCh] = useState(chapterMap[selectedSub]?.[0] || "");
  
  // Filter & Search states
  const [filterMode, setFilterMode] = useState<"all" | "due_today" | "pdf_only" | "mastered">("all");
  const [searchQuery, setSearchQuery] = useState("");

  // UI & Notes state
  const [noteInput, setNoteInput] = useState("");
  const [noteLinkInput, setNoteLinkInput] = useState("");
  const [isEditingNote, setIsEditingNote] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  // PDF In-App Viewer states
  const [activePdfUrl, setActivePdfUrl] = useState<string | null>(null);
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
  const [isUploadingFile, setIsUploadingFile] = useState(false);
  const [uploadFeedback, setUploadFeedback] = useState<string | null>(null);

  // Active AI generation states
  const [activeAITab, setActiveAITab] = useState<"cheatsheet" | "formulas" | "flashcards" | "history">("cheatsheet");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);

  // Flashcards study state
  const [currentFCIndex, setCurrentFCIndex] = useState(0);
  const [fcFlipped, setFcFlipped] = useState(false);

  // Toast / notification feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Get current state for selected chapter
  const currentNoteKey = `${selectedSub}_${selectedCh}`;
  const currentNote = chapterNotes[currentNoteKey];

  // Compute revision stats across all subjects
  const stats = computeSpacedRevisionStats(chapterNotes, chapterMap);

  // Hydrate PDF dataUrl from storage whenever selected chapter changes
  useEffect(() => {
    let isMounted = true;
    if (currentNote?.pdfAttachment) {
      getPdfFromStorage(currentNoteKey).then((dataUrl) => {
        if (isMounted) {
          setActivePdfUrl(dataUrl);
        }
      });
    } else {
      setActivePdfUrl(null);
    }

    if (currentNote) {
      setNoteInput(currentNote.noteContent || "");
      setNoteLinkInput(currentNote.sharedNotesLink || "");
      setIsEditingNote(false);
    } else {
      setNoteInput("");
      setNoteLinkInput("");
      setIsEditingNote(false);
    }

    setCurrentFCIndex(0);
    setFcFlipped(false);
    setGenerationError(null);

    return () => {
      isMounted = false;
    };
  }, [selectedSub, selectedCh, currentNote, currentNoteKey]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const handleSubjectChange = (subId: string) => {
    setSelectedSub(subId);
    const chapters = chapterMap[subId] || [];
    setSelectedCh(chapters[0] || "");
  };

  const handleAutoFillSampleNotes = () => {
    const sample = SAMPLE_STUDY_NOTES[selectedSub] || SAMPLE_STUDY_NOTES["physics"];
    setNoteInput(sample);
  };

  // Save manual text note
  const handleSaveManualNote = () => {
    if (!noteInput.trim() && !noteLinkInput.trim() && !currentNote?.pdfAttachment) return;
    const updatedNote: ChapterNote = {
      ...(currentNote || {}),
      subjectId: selectedSub,
      chapterName: selectedCh,
      noteContent: noteInput,
      sharedNotesLink: noteLinkInput,
      lastSyncedAt: new Date().toLocaleDateString(),
    };
    onSaveChapterNote(updatedNote);
    setIsEditingNote(false);
    showToast("Notes saved successfully!");
  };

  // Detach all notes/PDF for this chapter
  const handleDeleteAllNotes = async () => {
    if (window.confirm(`Are you sure you want to detach notes and remove any uploaded PDF for ${selectedCh}?`)) {
      await deletePdfFromStorage(currentNoteKey);
      const emptyNote: ChapterNote = {
        subjectId: selectedSub,
        chapterName: selectedCh,
        noteContent: "",
        sharedNotesLink: "",
      };
      onSaveChapterNote(emptyNote);
      setNoteInput("");
      setNoteLinkInput("");
      setActivePdfUrl(null);
      showToast("Notes and PDF detached.");
    }
  };

  // Remove just the PDF
  const handleRemovePdf = async () => {
    await deletePdfFromStorage(currentNoteKey);
    const updatedNote: ChapterNote = {
      ...(currentNote || { subjectId: selectedSub, chapterName: selectedCh, noteContent: "" }),
      pdfAttachment: undefined,
    };
    onSaveChapterNote(updatedNote);
    setActivePdfUrl(null);
    showToast("PDF removed from vault.");
  };

  // File Upload Handlers (Supports PDF & Text)
  const processUploadedFile = (file: File) => {
    setIsUploadingFile(true);
    setUploadFeedback(`Processing ${file.name}...`);

    if (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")) {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const dataUrl = event.target?.result as string;
        if (dataUrl) {
          try {
            await savePdfToStorage(currentNoteKey, dataUrl, {
              name: file.name,
              size: file.size,
              type: file.type,
            });

            const pdfMeta: PdfAttachment = {
              name: file.name,
              size: file.size,
              type: file.type,
              uploadedAt: new Date().toLocaleDateString(),
            };

            const updatedNote: ChapterNote = {
              ...(currentNote || {}),
              subjectId: selectedSub,
              chapterName: selectedCh,
              noteContent: currentNote?.noteContent || `PDF Note attached: ${file.name}`,
              pdfAttachment: pdfMeta,
              lastSyncedAt: new Date().toLocaleDateString(),
            };

            onSaveChapterNote(updatedNote);
            setActivePdfUrl(dataUrl);
            playSound("correct");
            awardXP(30);
            showToast(`PDF "${file.name}" saved to vault! +30 XP`);
          } catch (err) {
            console.error("PDF upload error:", err);
            showToast("Failed to store PDF.");
          } finally {
            setIsUploadingFile(false);
            setUploadFeedback(null);
          }
        }
      };
      reader.readAsDataURL(file);
    } else {
      // Text or Markdown file
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        if (text) {
          setNoteInput(text);
          const updatedNote: ChapterNote = {
            ...(currentNote || {}),
            subjectId: selectedSub,
            chapterName: selectedCh,
            noteContent: text,
            sharedNotesLink: noteLinkInput,
            lastSyncedAt: new Date().toLocaleDateString(),
          };
          onSaveChapterNote(updatedNote);
          playSound("correct");
          awardXP(20);
          showToast(`Text notes uploaded from "${file.name}"! +20 XP`);
        }
        setIsUploadingFile(false);
        setUploadFeedback(null);
      };
      reader.readAsText(file);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processUploadedFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processUploadedFile(e.target.files[0]);
    }
  };

  // Spaced Revision Trigger Action
  const handleRecordRevision = (quality: "easy" | "good" | "hard" = "good") => {
    if (!currentNote) return;
    const updated = applyRevisionToNote(currentNote, quality);
    onSaveChapterNote(updated);
    playSound("correct");
    awardXP(50);

    const nextDays = SPACED_INTERVALS[updated.revisionLevel || 1];
    showToast(`Revision logged! Next spaced review due in ${nextDays} days (${updated.nextRevisionDue}). +50 XP!`);
  };

  // AI Generators with Coin Economy
  const generateCheatSheet = async () => {
    if (!currentNote || !currentNote.noteContent) return;
    
    // Check coin balance (100 coins)
    const access = checkGenericAICost(profile, AI_FEATURE_COSTS.notesCheatSheetCost, "AI Cheat Sheet");
    if (!access.allowed) {
      setGenerationError(access.message || "Insufficient 🐵 Coins for AI Cheat Sheet.");
      playSound("wrong");
      return;
    }

    setIsGenerating(true);
    setGenerationError(null);
    try {
      const response = await fetch("/api/gemini/generate-cheatsheet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          noteContent: currentNote.noteContent,
          subject: subjects.find(s => s.id === selectedSub)?.name,
          chapter: selectedCh,
        }),
      });

      if (!response.ok) throw new Error("Failed to generate cheat sheet summary.");
      const data = await response.json();
      
      const updatedNote: ChapterNote = {
        ...currentNote,
        cheatSheet: data.cheatSheet,
      };
      onSaveChapterNote(updatedNote);

      // Deduct coins
      if (profile && onUpdateProfile && access.cost > 0) {
        onUpdateProfile({
          ...profile,
          hagguCoins: Math.max(0, (profile.hagguCoins || 0) - access.cost),
        });
      }
      playSound("correct");
    } catch (err: any) {
      console.error(err);
      setGenerationError(err.message || "Failed to generate cheat sheet.");
    } finally {
      setIsGenerating(false);
    }
  };

  const generateFormulas = async () => {
    if (!currentNote || !currentNote.noteContent) return;
    
    // Check coin balance (80 coins)
    const access = checkGenericAICost(profile, AI_FEATURE_COSTS.notesFormulaExtractionCost, "AI Formula Extraction");
    if (!access.allowed) {
      setGenerationError(access.message || "Insufficient 🐵 Coins for Formula Extraction.");
      playSound("wrong");
      return;
    }

    setIsGenerating(true);
    setGenerationError(null);
    try {
      const response = await fetch("/api/gemini/extract-formulas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          noteContent: currentNote.noteContent,
          subject: subjects.find(s => s.id === selectedSub)?.name,
          chapter: selectedCh,
        }),
      });

      if (!response.ok) throw new Error("Failed to extract formulas.");
      const data = await response.json();
      
      const updatedNote: ChapterNote = {
        ...currentNote,
        formulaVault: data.formulas,
      };
      onSaveChapterNote(updatedNote);

      // Deduct coins
      if (profile && onUpdateProfile && access.cost > 0) {
        onUpdateProfile({
          ...profile,
          hagguCoins: Math.max(0, (profile.hagguCoins || 0) - access.cost),
        });
      }
      playSound("correct");
    } catch (err: any) {
      console.error(err);
      setGenerationError(err.message || "Failed to extract formulas.");
    } finally {
      setIsGenerating(false);
    }
  };

  const generateFlashcards = async () => {
    if (!currentNote || !currentNote.noteContent) return;
    
    // Check coin balance (90 coins)
    const access = checkGenericAICost(profile, AI_FEATURE_COSTS.notesFlashcardsCost, "AI Flashcards Generator");
    if (!access.allowed) {
      setGenerationError(access.message || "Insufficient 🐵 Coins for Flashcards Generator.");
      playSound("wrong");
      return;
    }

    setIsGenerating(true);
    setGenerationError(null);
    try {
      const response = await fetch("/api/gemini/generate-flashcards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          noteContent: currentNote.noteContent,
          subject: subjects.find(s => s.id === selectedSub)?.name,
          chapter: selectedCh,
        }),
      });

      if (!response.ok) throw new Error("Failed to generate flashcards.");
      const data = await response.json();
      
      const formattedFlashcards = data.flashcards.map((f: any, idx: number) => ({
        id: `fc-notes-${selectedSub}-${idx}-${Date.now()}`,
        front: f.front,
        back: f.back,
        known: false,
      }));

      const updatedNote: ChapterNote = {
        ...currentNote,
        flashcards: formattedFlashcards,
      };
      onSaveChapterNote(updatedNote);

      // Deduct coins
      if (profile && onUpdateProfile && access.cost > 0) {
        onUpdateProfile({
          ...profile,
          hagguCoins: Math.max(0, (profile.hagguCoins || 0) - access.cost),
        });
      }
      playSound("correct");
    } catch (err: any) {
      console.error(err);
      setGenerationError(err.message || "Failed to generate flashcards.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleToggleKnownFlashcard = (index: number) => {
    if (!currentNote || !currentNote.flashcards) return;
    const cards = [...currentNote.flashcards];
    cards[index] = { ...cards[index], known: !cards[index].known };
    
    const updatedNote: ChapterNote = {
      ...currentNote,
      flashcards: cards,
    };
    onSaveChapterNote(updatedNote);
  };

  // Filter chapters based on search and selected filter mode
  const currentChapters = chapterMap[selectedSub] || [];
  const filteredChapters = currentChapters.filter((ch) => {
    // Search match
    if (searchQuery.trim() && !ch.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }

    const note = chapterNotes[`${selectedSub}_${ch}`];
    const status = getRevisionStatus(note);

    if (filterMode === "due_today") {
      return status === "due_today" || status === "overdue";
    }
    if (filterMode === "pdf_only") {
      return !!note?.pdfAttachment?.name;
    }
    if (filterMode === "mastered") {
      return status === "mastered";
    }
    return true;
  });

  const currentRevisionStatus = getRevisionStatus(currentNote);
  const currentBadge = getRevisionBadge(currentRevisionStatus, currentNote);
  const currentLevel = currentNote?.revisionLevel || 0;
  const currentSubjectObj = subjects.find((s) => s.id === selectedSub);

  return (
    <div className="space-y-6">
      
      {/* GLOBAL TOAST MESSAGE */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 p-4 rounded-2xl bg-blue-950/90 border border-blue-500/40 text-blue-200 text-xs shadow-2xl flex items-center gap-3 backdrop-blur-md animate-in slide-in-from-top-3">
          <CheckCircle2 className="h-5 w-5 text-blue-400 shrink-0" />
          <span className="font-bold">{toastMessage}</span>
        </div>
      )}

      {/* IN-APP FULLSCREEN PDF VIEWER MODAL */}
      {currentNote && activePdfUrl && (
        <PdfViewerModal
          isOpen={isPdfModalOpen}
          onClose={() => setIsPdfModalOpen(false)}
          chapterNote={currentNote}
          pdfDataUrl={activePdfUrl}
          subjectName={currentSubjectObj?.name || "Subject"}
          onSaveChapterNote={onSaveChapterNote}
        />
      )}

      {/* TOP SPACED REVISION BANNER & DASHBOARD METRICS */}
      <div className="rounded-3xl border border-white/20 bg-gradient-to-r from-slate-900/90 via-slate-900/70 to-blue-950/40 p-5 md:p-6 shadow-2xl backdrop-blur-xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 px-3 py-1 text-[11px] font-black uppercase text-blue-400 border border-blue-500/20">
                <Sparkles className="h-3.5 w-3.5" /> Notes Vault & Spaced Revision
              </span>
              {stats.dueTodayCount > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-black uppercase text-amber-300 border border-amber-500/30 animate-pulse">
                  <Flame className="h-3 w-3 text-amber-400" /> {stats.dueTodayCount} Due Today
                </span>
              )}
            </div>
            <h2 className="text-xl md:text-2xl font-black font-display text-white tracking-tight">
              Study Notes & Smart Recall Reminders
            </h2>
            <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
              Upload textbook PDF notes or paste summaries. Study directly inside the app, and let the SuperMemo spaced repetition engine schedule daily active recall intervals.
            </p>
          </div>

          {/* Quick Stat Tiles */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <button
              onClick={() => setFilterMode(filterMode === "due_today" ? "all" : "due_today")}
              className={`p-3 rounded-2xl border transition-all text-left cursor-pointer ${
                filterMode === "due_today"
                  ? "bg-amber-500/20 border-amber-500/50 shadow-[0_0_15px_rgba(251,191,36,0.2)]"
                  : "bg-slate-800/40 border-white/10 hover:border-amber-500/30"
              }`}
            >
              <div className="flex items-center justify-between text-amber-400 mb-1">
                <span className="text-[10px] uppercase font-bold tracking-wider">Due Today</span>
                <Clock className="h-3.5 w-3.5" />
              </div>
              <div className="text-lg font-black text-white font-mono">
                {stats.dueTodayCount}
              </div>
            </button>

            <div className="p-3 rounded-2xl border border-white/10 bg-slate-800/40 text-left">
              <div className="flex items-center justify-between text-rose-400 mb-1">
                <span className="text-[10px] uppercase font-bold tracking-wider">Overdue</span>
                <AlertCircle className="h-3.5 w-3.5" />
              </div>
              <div className="text-lg font-black text-white font-mono">
                {stats.overdueCount}
              </div>
            </div>

            <div className="p-3 rounded-2xl border border-white/10 bg-slate-800/40 text-left">
              <div className="flex items-center justify-between text-blue-400 mb-1">
                <span className="text-[10px] uppercase font-bold tracking-wider">Scheduled</span>
                <Calendar className="h-3.5 w-3.5" />
              </div>
              <div className="text-lg font-black text-white font-mono">
                {stats.upcomingCount}
              </div>
            </div>

            <button
              onClick={() => setFilterMode(filterMode === "mastered" ? "all" : "mastered")}
              className={`p-3 rounded-2xl border transition-all text-left cursor-pointer ${
                filterMode === "mastered"
                  ? "bg-purple-500/20 border-purple-500/50 shadow-[0_0_15px_rgba(168,85,247,0.2)]"
                  : "bg-slate-800/40 border-white/10 hover:border-purple-500/30"
              }`}
            >
              <div className="flex items-center justify-between text-purple-400 mb-1">
                <span className="text-[10px] uppercase font-bold tracking-wider">Mastered</span>
                <Award className="h-3.5 w-3.5" />
              </div>
              <div className="text-lg font-black text-white font-mono">
                {stats.masteredCount}
              </div>
            </button>
          </div>
        </div>

        {/* Quick Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-slate-400 mr-1 flex items-center gap-1">
              <Filter className="h-3 w-3" /> Filter:
            </span>
            {[
              { id: "all", label: "All Chapters" },
              { id: "due_today", label: `⚡ Due for Revision (${stats.dueTodayCount + stats.overdueCount})` },
              { id: "pdf_only", label: "📄 Has PDF Upload" },
              { id: "mastered", label: `🏆 Mastered (${stats.masteredCount})` },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilterMode(tab.id as any)}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  filterMode === tab.id
                    ? "bg-blue-600 text-white shadow-[0_0_12px_rgba(59,130,246,0.3)]"
                    : "bg-white/5 text-slate-400 hover:text-white hover:bg-white/10"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Quick Search */}
          <div className="relative w-full sm:w-60">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search chapters..."
              className="w-full h-8 pl-8 pr-3 rounded-xl border border-white/10 bg-slate-950/60 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/50"
            />
          </div>
        </div>
      </div>

      {/* MAIN VAULT WORKSPACE: TWO COLUMNS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COLUMN: Subject / Chapter Selection List */}
        <div className="lg:col-span-4 space-y-4">
          
          {/* Subject Selectors */}
          <div className="rounded-3xl border border-white/20 bg-slate-900/60 p-4 shadow-float backdrop-blur-md space-y-3">
            <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
              <Layers className="h-4 w-4 text-blue-400" /> Select Subject
            </h3>
            <div className="grid grid-cols-1 gap-1">
              {subjects.map((sub) => {
                const isActive = selectedSub === sub.id;
                // Count chapters with notes in this subject
                const chs = chapterMap[sub.id] || [];
                const notesCount = chs.filter(c => !!chapterNotes[`${sub.id}_${c}`]?.noteContent || !!chapterNotes[`${sub.id}_${c}`]?.pdfAttachment).length;
                const dueInSub = chs.filter(c => {
                  const s = getRevisionStatus(chapterNotes[`${sub.id}_${c}`]);
                  return s === "due_today" || s === "overdue";
                }).length;

                return (
                  <button
                    key={sub.id}
                    onClick={() => handleSubjectChange(sub.id)}
                    className={`w-full h-11 rounded-2xl flex items-center justify-between px-3 text-xs font-bold transition-all cursor-pointer ${
                      isActive
                        ? "bg-blue-600/15 text-blue-300 border border-blue-500/40 shadow-[inset_0_0_15px_rgba(59,130,246,0.1)]"
                        : "text-slate-400 hover:bg-white/5 border border-transparent"
                    }`}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <span className="text-[10px] font-bold px-1.5 py-0.5 bg-white/5 rounded border border-white/10 font-mono">
                        {sub.code}
                      </span>
                      <span className="truncate">{sub.name}</span>
                    </span>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {dueInSub > 0 && (
                        <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                          {dueInSub} due
                        </span>
                      )}
                      <span className="text-[10px] text-slate-500 font-mono">
                        {notesCount}/{chs.length}
                      </span>
                      <ChevronRight className="h-3.5 w-3.5 opacity-40" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Chapters List with Spaced Revision Badges */}
          <div className="rounded-3xl border border-white/20 bg-slate-900/60 p-4 shadow-float backdrop-blur-md space-y-3 max-h-[500px] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-blue-400" /> Chapters list
              </h3>
              <span className="text-[10px] text-slate-400 font-mono">
                {filteredChapters.length} shown
              </span>
            </div>

            {filteredChapters.length === 0 ? (
              <div className="text-center py-8 text-slate-500 text-xs">
                No chapters match the current filter or search.
              </div>
            ) : (
              <div className="space-y-1.5">
                {filteredChapters.map((ch) => {
                  const isSelected = selectedCh === ch;
                  const note = chapterNotes[`${selectedSub}_${ch}`];
                  const hasNotesAttached = !!note?.noteContent;
                  const hasPdf = !!note?.pdfAttachment;
                  const status = getRevisionStatus(note);
                  const badge = getRevisionBadge(status, note);

                  return (
                    <button
                      key={ch}
                      onClick={() => setSelectedCh(ch)}
                      className={`w-full text-left p-3 rounded-2xl transition-all border text-xs font-semibold flex flex-col gap-1.5 cursor-pointer ${
                        isSelected
                          ? "bg-blue-600/15 border-blue-500/40 text-white shadow-[0_0_15px_rgba(59,130,246,0.15)]"
                          : "bg-slate-950/40 border-white/5 text-slate-400 hover:bg-white/5 hover:text-slate-200"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate font-bold text-white text-xs">{ch}</span>
                        {hasPdf && (
                          <span className="inline-flex items-center gap-0.5 text-[9px] font-black text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded border border-rose-500/20 shrink-0">
                            <FileText className="h-2.5 w-2.5" /> PDF
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-2 text-[10px]">
                        <span className="text-slate-500 truncate">
                          {hasNotesAttached || hasPdf ? (
                            <span className="text-blue-400">Notes in Vault</span>
                          ) : (
                            "No notes yet"
                          )}
                        </span>

                        <span className={`inline-flex items-center gap-1 font-bold px-2 py-0.5 rounded-full border ${badge.colorClass}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${badge.dotColor}`} />
                          {badge.label}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Interactive Note Workspace, PDF Reader & AI tools */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Selected Chapter Header banner */}
          <div className="rounded-3xl border border-white/20 bg-slate-900/60 p-5 md:p-6 shadow-float backdrop-blur-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase text-blue-400 tracking-wider bg-blue-500/10 px-2.5 py-0.5 rounded-md border border-blue-500/20">
                  {currentSubjectObj?.name}
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${currentBadge.colorClass}`}>
                  {currentBadge.label}
                </span>
              </div>
              <h2 className="text-xl md:text-2xl font-black font-display text-white tracking-tight">
                {selectedCh || "Select a Chapter"}
              </h2>
              <p className="text-xs text-slate-400">
                {currentBadge.detail}
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {currentNote?.sharedNotesLink && (
                <a
                  href={currentNote.sharedNotesLink.startsWith("http") ? currentNote.sharedNotesLink : `https://${currentNote.sharedNotesLink}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/30 px-3 text-xs font-bold hover:bg-blue-500/20 transition-all shrink-0 cursor-pointer"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Shared Link
                </a>
              )}

              {activePdfUrl && (
                <button
                  onClick={() => setIsPdfModalOpen(true)}
                  className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-rose-500/15 text-rose-300 border border-rose-500/30 px-3.5 text-xs font-black uppercase hover:bg-rose-500/25 transition-all shrink-0 cursor-pointer shadow-[0_0_10px_rgba(244,63,94,0.2)]"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                  Read PDF in App
                </button>
              )}
            </div>
          </div>

          {/* SPACED REVISION TRACKER CARD */}
          {(currentNote?.noteContent || currentNote?.pdfAttachment) && (
            <div className="rounded-3xl border border-white/20 bg-slate-900/60 p-5 md:p-6 shadow-float backdrop-blur-md space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                    <Clock className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                      Spaced Revision Planner (SuperMemo Interval)
                    </h3>
                    <p className="text-xs text-slate-400">
                      {currentNote.nextRevisionDue 
                        ? `Next review due: ${currentNote.nextRevisionDue} (${getDaysDifference(currentNote.nextRevisionDue)} days away)`
                        : "Ready for first spaced repetition cycle"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400 font-mono">
                    Revision Count: <strong className="text-white">{currentNote.revisionCount || 0}</strong>
                  </span>
                </div>
              </div>

              {/* Intervals Visual Stepper */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] font-bold text-slate-400">
                  <span>Interval Progression:</span>
                  <span className="text-amber-400 font-mono">
                    Current Level {currentLevel}/6 (Retention interval: {SPACED_INTERVALS[currentLevel] || 1}d)
                  </span>
                </div>

                <div className="grid grid-cols-6 gap-1.5 sm:gap-2">
                  {[
                    { lvl: 1, label: "Day 1", days: 1 },
                    { lvl: 2, label: "Day 3", days: 3 },
                    { lvl: 3, label: "Day 7", days: 7 },
                    { lvl: 4, label: "Day 14", days: 14 },
                    { lvl: 5, label: "Day 30", days: 30 },
                    { lvl: 6, label: "Mastery", days: 60 },
                  ].map((step) => {
                    const isDone = currentLevel >= step.lvl;
                    const isCurrent = currentLevel === step.lvl;
                    return (
                      <div
                        key={step.lvl}
                        className={`p-2 rounded-xl border text-center transition-all ${
                          isCurrent
                            ? "bg-amber-500/20 border-amber-500 text-amber-300 shadow-[0_0_10px_rgba(251,191,36,0.3)] font-black"
                            : isDone
                            ? "bg-blue-500/15 border-blue-500/30 text-blue-300"
                            : "bg-slate-950/40 border-white/5 text-slate-600"
                        }`}
                      >
                        <span className="block text-[10px] uppercase font-bold">{step.label}</span>
                        <span className="block text-[9px] opacity-75 font-mono">{step.days}d</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Revision Action Logging Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-950/40 p-3.5 rounded-2xl border border-white/5">
                <div className="text-xs text-slate-300">
                  <span className="font-bold text-white block">Studied or reviewed this chapter today?</span>
                  <span className="text-[11px] text-slate-400">Record your recall performance to schedule the next optimal reminder:</span>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    onClick={() => handleRecordRevision("hard")}
                    className="h-9 px-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs font-bold transition-all active:scale-95 cursor-pointer"
                    title="Needs more work - review again tomorrow (+1d)"
                  >
                    🔴 Hard (+1d)
                  </button>
                  <button
                    onClick={() => handleRecordRevision("good")}
                    className="h-9 px-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-black uppercase transition-all active:scale-95 cursor-pointer shadow-[0_0_12px_rgba(59,130,246,0.3)] flex items-center gap-1.5"
                    title="Normal recall progression"
                  >
                    <CheckCheck className="h-4 w-4" /> Good Recall
                  </button>
                  <button
                    onClick={() => handleRecordRevision("easy")}
                    className="h-9 px-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs font-bold transition-all active:scale-95 cursor-pointer flex items-center gap-1"
                    title="Super easy - jump ahead 2 retention levels"
                  >
                    ⭐ Easy Jump
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* PDF ATTACHMENT CARD & INLINE VIEWER (IF ATTACHED) */}
          {currentNote?.pdfAttachment && activePdfUrl && (
            <div className="rounded-3xl border border-rose-500/20 bg-slate-900/60 p-5 md:p-6 shadow-float backdrop-blur-md space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <span>{currentNote.pdfAttachment.name}</span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        ({(currentNote.pdfAttachment.size / (1024 * 1024)).toFixed(2)} MB)
                      </span>
                    </h4>
                    <p className="text-xs text-slate-400">
                      Uploaded on {currentNote.pdfAttachment.uploadedAt} • Stored securely offline in Notes Vault
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    onClick={() => setIsPdfModalOpen(true)}
                    className="h-9 px-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-black uppercase transition-all cursor-pointer flex items-center gap-1.5 shadow-[0_0_12px_rgba(59,130,246,0.3)]"
                  >
                    <Maximize2 className="h-3.5 w-3.5" /> Fullscreen Reader
                  </button>

                  <a
                    href={activePdfUrl}
                    download={currentNote.pdfAttachment.name}
                    className="h-9 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-slate-300 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" /> Download
                  </a>

                  <button
                    onClick={handleRemovePdf}
                    className="h-9 px-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400 text-xs font-bold transition-colors cursor-pointer"
                  >
                    Remove PDF
                  </button>
                </div>
              </div>

              {/* Embedded In-Line PDF Preview Frame */}
              <div className="w-full h-96 rounded-2xl overflow-hidden border border-white/10 bg-[#050b17] relative shadow-inner">
                <iframe
                  src={`${activePdfUrl}#toolbar=0&navpanes=0`}
                  title={currentNote.pdfAttachment.name}
                  className="w-full h-full border-0"
                />
                <div className="absolute bottom-3 right-3">
                  <button
                    onClick={() => setIsPdfModalOpen(true)}
                    className="h-8 px-3 rounded-xl bg-slate-900/90 hover:bg-slate-900 text-white text-xs font-bold border border-white/20 shadow-lg flex items-center gap-1.5 backdrop-blur-md cursor-pointer"
                  >
                    <Maximize2 className="h-3.5 w-3.5 text-blue-400" /> Open Full Screen
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* WORKSPACE CONTENT CARD (EMPTY / ATTACH / EDIT / VIEW) */}
          {(!currentNote || (!currentNote.noteContent && !currentNote.pdfAttachment)) || isEditingNote ? (
            
            /* ATTACH NOTES MODE (Empty State) */
            <div className="space-y-6">
              <div 
                onDragEnter={handleDrag} 
                onDragOver={handleDrag} 
                onDragLeave={handleDrag} 
                onDrop={handleDrop}
                className={`rounded-3xl border-2 border-dashed p-8 text-center transition-all ${
                  dragActive 
                    ? "border-blue-500 bg-blue-600/10" 
                    : "border-white/20 bg-slate-900/40 hover:border-white/40"
                }`}
              >
                <div className="h-14 w-14 rounded-3xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 mx-auto mb-4">
                  <Upload className="h-7 w-7" />
                </div>
                
                <h3 className="text-lg font-bold text-white mb-1">
                  Upload Notes PDF or Paste Study Text
                </h3>
                <p className="text-xs text-slate-400 max-w-md mx-auto mb-6 leading-relaxed">
                  Drag and drop your chapter notes <strong>PDF</strong>, text files (.txt/.md), or paste notes text. PDF notes are stored locally and open directly inside the app.
                </p>

                {isUploadingFile ? (
                  <div className="p-4 rounded-xl bg-blue-500/10 text-blue-300 text-xs flex items-center justify-center gap-2">
                    <div className="animate-spin h-4 w-4 border-2 border-blue-400 border-t-transparent rounded-full" />
                    <span>{uploadFeedback || "Uploading and saving to vault..."}</span>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <label className="h-11 px-5 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-black uppercase shadow-[0_0_15px_rgba(59,130,246,0.3)] flex items-center gap-2 cursor-pointer transition-all active:scale-95">
                      <FileText className="h-4 w-4" /> Upload Notes PDF
                      <input 
                        type="file" 
                        accept=".pdf" 
                        onChange={handleFileSelect} 
                        className="hidden" 
                      />
                    </label>

                    <label className="h-11 px-4 rounded-2xl border border-white/15 bg-white/5 text-white text-xs font-bold uppercase hover:bg-white/10 transition-all flex items-center gap-1.5 cursor-pointer">
                      <Upload className="h-4 w-4" /> Upload .txt / .md
                      <input 
                        type="file" 
                        accept=".txt,.md" 
                        onChange={handleFileSelect} 
                        className="hidden" 
                      />
                    </label>

                    <button
                      onClick={handleAutoFillSampleNotes}
                      className="h-11 px-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 text-xs font-black uppercase hover:bg-emerald-500/20 transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <Sparkles className="h-4 w-4" /> Fill Sample Notes
                    </button>
                  </div>
                )}
              </div>

              {/* Manual Write text area */}
              <div className="rounded-3xl border border-white/20 bg-slate-900/60 p-5 md:p-6 space-y-4 shadow-float backdrop-blur-md">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
                    <Plus className="h-4 w-4 text-blue-400" /> Or Paste Text / Web Link
                  </h4>
                  {isEditingNote && (
                    <button
                      onClick={() => setIsEditingNote(false)}
                      className="text-xs text-slate-400 hover:text-white"
                    >
                      Cancel
                    </button>
                  )}
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                      Shared Notes URL (Optional - Google Keep Link, Notion Link, Docs)
                    </label>
                    <div className="relative">
                      <Link2 className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                      <input
                        type="text"
                        value={noteLinkInput}
                        onChange={(e) => setNoteLinkInput(e.target.value)}
                        placeholder="https://keep.google.com/... or Google Doc link"
                        className="w-full h-11 pl-10 pr-4 rounded-xl border border-white/10 bg-slate-950/60 text-sm text-white focus:border-blue-500 focus:outline-none placeholder-slate-600 font-sans"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                      Notes Text Content (Used for AI Cheatsheets & Formula Extraction)
                    </label>
                    <textarea
                      value={noteInput}
                      onChange={(e) => setNoteInput(e.target.value)}
                      placeholder="Type or paste your chapter formulas, definitions, textbook points, or study scratchpad notes here..."
                      className="w-full min-h-[160px] p-3.5 rounded-xl border border-white/10 bg-slate-950/60 text-sm text-white focus:border-blue-500 focus:outline-none placeholder-slate-600 font-sans leading-relaxed"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    onClick={handleSaveManualNote}
                    disabled={!noteInput.trim() && !noteLinkInput.trim()}
                    className="h-10 px-5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-black uppercase shadow-[0_0_15px_rgba(59,130,246,0.3)] flex items-center gap-1.5 disabled:opacity-45 cursor-pointer active:scale-95 transition-transform"
                  >
                    <Save className="h-4 w-4" /> Save Attached Notes
                  </button>
                </div>
              </div>
            </div>

          ) : (
            
            /* VIEW ATTACHED TEXT NOTES & AI COMPANION VIEW */
            <div className="space-y-6">
              
              {/* Text Note Display Container */}
              {currentNote.noteContent && (
                <div className="rounded-3xl border border-white/20 bg-slate-900/60 overflow-hidden shadow-float backdrop-blur-md">
                  <div className="border-b border-white/10 bg-white/5 px-5 py-3.5 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-bold text-white">
                      <FileText className="h-4 w-4 text-blue-400" />
                      <span>Text Notes in Vault</span>
                      {currentNote.sharedNotesLink && (
                        <span className="text-[10px] text-amber-300 bg-amber-400/10 px-2 py-0.5 rounded-full border border-amber-400/20 font-bold font-mono ml-2 flex items-center gap-1">
                          <Link2 className="h-3 w-3" /> Link Saved
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setIsEditingNote(true)}
                        className="text-xs text-slate-300 hover:text-white px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10"
                      >
                        Edit Text
                      </button>
                      <button
                        onClick={handleDeleteAllNotes}
                        className="text-xs text-rose-400 hover:text-rose-300 px-2.5 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 active:scale-95 transition-transform"
                      >
                        Detach All
                      </button>
                    </div>
                  </div>

                  <div className="p-5 max-h-[160px] overflow-y-auto text-sm text-slate-300 leading-relaxed font-sans whitespace-pre-wrap bg-slate-950/40 italic">
                    "{currentNote.noteContent}"
                  </div>
                </div>
              )}

              {/* INTEGRATED NOTE-DRIVEN AI ENGINE VIEW */}
              <div className="rounded-3xl border border-white/20 bg-slate-900/60 p-5 md:p-6 space-y-5 shadow-float backdrop-blur-md">
                
                <div className="border-b border-white/10 pb-3.5">
                  <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase text-blue-400 tracking-widest bg-blue-500/10 px-2 py-0.5 rounded mb-2 border border-blue-500/20">
                    ⚡ AI Notes Companion
                  </span>
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <h3 className="text-base font-black text-white font-display">
                      Derived Features (from your notes)
                    </h3>

                    {/* AI Tab Switches */}
                    <div className="flex border border-white/10 rounded-2xl bg-white/5 p-1 gap-1">
                      {[
                        { id: "cheatsheet", label: "Cheat Sheet" },
                        { id: "formulas", label: "Formula Vault" },
                        { id: "flashcards", label: "Flashcards" },
                        { id: "history", label: "Revision History" },
                      ].map((tab) => (
                        <button
                          key={tab.id}
                          onClick={() => {
                            setActiveAITab(tab.id as any);
                            setGenerationError(null);
                          }}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                            activeAITab === tab.id
                              ? "bg-blue-600 text-white shadow-[0_0_10px_rgba(59,130,246,0.3)]"
                              : "text-slate-400 hover:text-white"
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Interactive Loading and Errors */}
                {isGenerating && (
                  <div className="p-12 text-center flex flex-col items-center justify-center space-y-3">
                    <div className="animate-spin h-8 w-8 border-2 border-blue-400 border-t-transparent rounded-full" />
                    <p className="text-sm font-bold text-white">Gemini is parsing your notes...</p>
                    <p className="text-xs text-slate-400 max-w-xs">
                      Building a note-derived study companion strictly using your provided notes content.
                    </p>
                  </div>
                )}

                {generationError && (
                  <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-4 flex items-start gap-2.5 text-rose-300 text-xs">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold">Generation failed</span>
                      <p className="mt-0.5 text-rose-300/80">{generationError}</p>
                    </div>
                  </div>
                )}

                {/* TAB 1: CHEAT SHEET */}
                {!isGenerating && activeAITab === "cheatsheet" && (
                  <div className="space-y-4">
                    {!currentNote.cheatSheet ? (
                      <div className="text-center py-8 bg-slate-950/40 rounded-2xl border border-white/5 space-y-3">
                        <FileText className="h-8 w-8 text-slate-500 mx-auto opacity-40" />
                        <div>
                          <h4 className="text-xs font-bold text-white">Generate Notes Cheatsheet</h4>
                          <p className="text-[11px] text-slate-400 max-w-sm mx-auto mt-0.5">
                            Synthesize a dense, board-exam-styled Markdown outline of your custom note.
                          </p>
                        </div>
                        <div className="flex flex-col items-center gap-2">
                          <button
                            onClick={generateCheatSheet}
                            className="h-9 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-black uppercase shadow-[0_0_10px_rgba(59,130,246,0.3)] inline-flex items-center gap-1.5 cursor-pointer active:scale-95 transition-transform"
                          >
                            <Sparkles className="h-4 w-4" /> Synthesize Cheat Sheet
                          </button>
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                            <Coins className="w-3 h-3" /> Cost: 100 🐵 Coins
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-5 overflow-auto max-h-[350px] text-sm text-slate-300 leading-relaxed text-left prose prose-invert max-w-none">
                        <ReactMarkdown>{currentNote.cheatSheet}</ReactMarkdown>
                      </div>
                    )}
                  </div>
                )}

                {/* TAB 2: FORMULA VAULT */}
                {!isGenerating && activeAITab === "formulas" && (
                  <div className="space-y-4">
                    {!currentNote.formulaVault || currentNote.formulaVault.length === 0 ? (
                      <div className="text-center py-8 bg-slate-950/40 rounded-2xl border border-white/5 space-y-3">
                        <Sliders className="h-8 w-8 text-slate-500 mx-auto opacity-40" />
                        <div>
                          <h4 className="text-xs font-bold text-white">Extract Core Formulas</h4>
                          <p className="text-[11px] text-slate-400 max-w-sm mx-auto mt-0.5">
                            Extract every mathematical or chemical relation found in your note for quick memorization.
                          </p>
                        </div>
                        <div className="flex flex-col items-center gap-2">
                          <button
                            onClick={generateFormulas}
                            className="h-9 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-black uppercase shadow-[0_0_10px_rgba(59,130,246,0.3)] inline-flex items-center gap-1.5 cursor-pointer active:scale-95 transition-transform"
                          >
                            <Sparkles className="h-4 w-4" /> Extract Formulas
                          </button>
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                            <Coins className="w-3 h-3" /> Cost: 80 🐵 Coins
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <span className="text-[10px] text-slate-400 font-mono block mb-1">
                          {currentNote.formulaVault.length} formulas extracted strictly from notes:
                        </span>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {currentNote.formulaVault.map((formula, idx) => (
                            <div 
                              key={idx} 
                              className="rounded-2xl border border-white/10 bg-slate-950/60 p-3.5 flex items-center justify-between gap-3 text-xs text-white"
                            >
                              <span className="font-mono leading-relaxed truncate">{formula}</span>
                              <button
                                onClick={() => {
                                  navigator.clipboard.writeText(formula);
                                  showToast("Formula copied to clipboard!");
                                }}
                                className="text-blue-400 hover:text-white p-1.5 rounded hover:bg-white/5 shrink-0"
                                title="Copy formula"
                              >
                                <Clipboard className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* TAB 3: FLASHCARDS */}
                {!isGenerating && activeAITab === "flashcards" && (
                  <div className="space-y-4">
                    {!currentNote.flashcards || currentNote.flashcards.length === 0 ? (
                      <div className="text-center py-8 bg-slate-950/40 rounded-2xl border border-white/5 space-y-3">
                        <HelpCircle className="h-8 w-8 text-slate-500 mx-auto opacity-40" />
                        <div>
                          <h4 className="text-xs font-bold text-white">Generate Recall Flashcards</h4>
                          <p className="text-[11px] text-slate-400 max-w-sm mx-auto mt-0.5">
                            Create active-recall cards testing information strictly contained within your note.
                          </p>
                        </div>
                        <div className="flex flex-col items-center gap-2">
                          <button
                            onClick={generateFlashcards}
                            className="h-9 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-black uppercase shadow-[0_0_10px_rgba(59,130,246,0.3)] inline-flex items-center gap-1.5 cursor-pointer active:scale-95 transition-transform"
                          >
                            <Sparkles className="h-4 w-4" /> Create Flashcards
                          </button>
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                            <Coins className="w-3 h-3" /> Cost: 90 🐵 Coins
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between text-xs text-slate-400">
                          <span>Flashcard {currentFCIndex + 1} of {currentNote.flashcards.length}</span>
                          <span className="font-semibold text-blue-400 font-mono">
                            {currentNote.flashcards.filter(c => c.known).length} / {currentNote.flashcards.length} Mastered
                          </span>
                        </div>

                        {/* Flashcard Active Widget */}
                        <div 
                          onClick={() => setFcFlipped(!fcFlipped)}
                          className="h-44 w-full rounded-2xl border border-white/15 bg-slate-950/80 p-6 flex flex-col justify-between items-center text-center cursor-pointer select-none transition-all duration-300 relative overflow-hidden group shadow-lg"
                        >
                          <div className="absolute inset-0 bg-gradient-to-br from-white/0 via-white/5 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity" />

                          <span className="text-[9px] uppercase font-bold tracking-widest text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">
                            {fcFlipped ? "Back (Solution)" : "Front (Recall)"}
                          </span>

                          <p className="text-sm text-white font-semibold max-w-md my-auto leading-relaxed">
                            {fcFlipped 
                              ? currentNote.flashcards[currentFCIndex].back 
                              : currentNote.flashcards[currentFCIndex].front
                            }
                          </p>

                          <span className="text-[10px] text-slate-500 font-bold uppercase">
                            Click to Flip card
                          </span>
                        </div>

                        {/* Flashcard action buttons */}
                        <div className="flex items-center justify-between gap-4">
                          <button
                            onClick={() => handleToggleKnownFlashcard(currentFCIndex)}
                            className={`h-9 px-4 rounded-xl border text-xs font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer ${
                              currentNote.flashcards[currentFCIndex].known
                                ? "bg-blue-500/20 text-blue-300 border-blue-500/40"
                                : "border-white/10 text-slate-400 hover:bg-white/5"
                            }`}
                          >
                            {currentNote.flashcards[currentFCIndex].known ? (
                              <>
                                <Check className="h-4 w-4 text-blue-400" /> Mastered
                              </>
                            ) : (
                              <>
                                Mark as Mastered
                              </>
                            )}
                          </button>

                          <div className="flex gap-2">
                            <button
                              disabled={currentFCIndex === 0}
                              onClick={() => {
                                setCurrentFCIndex(prev => prev - 1);
                                setFcFlipped(false);
                              }}
                              className="h-9 w-9 rounded-xl border border-white/10 text-white flex items-center justify-center hover:bg-white/5 disabled:opacity-30 cursor-pointer"
                            >
                              &larr;
                            </button>
                            <button
                              disabled={currentFCIndex === currentNote.flashcards.length - 1}
                              onClick={() => {
                                setCurrentFCIndex(prev => prev + 1);
                                setFcFlipped(false);
                              }}
                              className="h-9 w-9 rounded-xl border border-white/10 text-white flex items-center justify-center hover:bg-white/5 disabled:opacity-30 cursor-pointer"
                            >
                              &rarr;
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* TAB 4: REVISION HISTORY */}
                {!isGenerating && activeAITab === "history" && (
                  <div className="space-y-3">
                    {!currentNote.revisionHistory || currentNote.revisionHistory.length === 0 ? (
                      <div className="text-center py-8 bg-slate-950/40 rounded-2xl border border-white/5 text-slate-500 text-xs">
                        <History className="h-8 w-8 mx-auto mb-2 opacity-40" />
                        No revisions logged for this chapter yet. Click "Good Recall" or rate above to start tracking!
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <span className="text-[10px] text-slate-400 font-mono block">
                          Past Spaced Revision Sessions ({currentNote.revisionHistory.length}):
                        </span>
                        <div className="space-y-1.5 max-h-60 overflow-y-auto">
                          {currentNote.revisionHistory.map((item, idx) => (
                            <div 
                              key={idx}
                              className="p-3 rounded-xl bg-slate-950/60 border border-white/10 flex items-center justify-between text-xs"
                            >
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-slate-400">{item.date}</span>
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                  item.quality === "easy" 
                                    ? "bg-emerald-500/20 text-emerald-300"
                                    : item.quality === "hard"
                                    ? "bg-rose-500/20 text-rose-300"
                                    : "bg-blue-500/20 text-blue-300"
                                }`}>
                                  {item.quality || "good"}
                                </span>
                              </div>
                              <span className="text-slate-400 font-mono text-[11px]">
                                Interval: +{item.intervalDays}d (Lvl {item.newLevel || 1})
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
};
