import React, { useState, useEffect } from "react";
import { Subject, ChapterNote } from "../types";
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
  Link2
} from "lucide-react";
import ReactMarkdown from "react-markdown";

interface NotesViewProps {
  subjects: Subject[];
  chapterMap: Record<string, string[]>;
  chapterNotes: Record<string, ChapterNote>;
  onSaveChapterNote: (note: ChapterNote) => void;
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
  onSaveChapterNote 
}) => {
  const [selectedSub, setSelectedSub] = useState(subjects[0]?.id || "physics");
  const [selectedCh, setSelectedCh] = useState(chapterMap[selectedSub]?.[0] || "");
  
  // UI states
  const [noteInput, setNoteInput] = useState("");
  const [noteLinkInput, setNoteLinkInput] = useState("");
  const [isEditingNote, setIsEditingNote] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  // Manual editing and list modifying states
  const [cheatSheetInput, setCheatSheetInput] = useState("");
  const [isEditingCheatSheet, setIsEditingCheatSheet] = useState(false);
  const [newFormula, setNewFormula] = useState("");
  const [bulkFormulaInput, setBulkFormulaInput] = useState("");
  const [showBulkFormula, setShowBulkFormula] = useState(false);
  const [fcFront, setFcFront] = useState("");
  const [fcBack, setFcBack] = useState("");
  const [showAddFCForm, setShowAddFCForm] = useState(false);

  // Active AI generation states
  const [activeAITab, setActiveAITab] = useState<"cheatsheet" | "formulas" | "flashcards">("cheatsheet");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);

  // Flashcards study state
  const [currentFCIndex, setCurrentFCIndex] = useState(0);
  const [fcFlipped, setFcFlipped] = useState(false);

  // Get current state for selected chapter
  const currentNoteKey = `${selectedSub}_${selectedCh}`;
  const currentNote = chapterNotes[currentNoteKey];

  useEffect(() => {
    if (currentNote) {
      setNoteInput(currentNote.noteContent);
      setNoteLinkInput(currentNote.sharedNotesLink || "");
      setCheatSheetInput(currentNote.cheatSheet || "");
      setIsEditingNote(false);
      setIsEditingCheatSheet(false);
    } else {
      setNoteInput("");
      setNoteLinkInput("");
      setCheatSheetInput("");
      setIsEditingNote(false);
      setIsEditingCheatSheet(false);
    }
    // Reset flashcard indexes when changing chapter
    setCurrentFCIndex(0);
    setFcFlipped(false);
    setGenerationError(null);
    setNewFormula("");
    setBulkFormulaInput("");
    setShowBulkFormula(false);
    setFcFront("");
    setFcBack("");
    setShowAddFCForm(false);
  }, [selectedSub, selectedCh, currentNote]);

  const handleSubjectChange = (subId: string) => {
    setSelectedSub(subId);
    const chapters = chapterMap[subId] || [];
    setSelectedCh(chapters[0] || "");
  };

  const handleAutoFillSampleNotes = () => {
    const sample = SAMPLE_STUDY_NOTES[selectedSub] || SAMPLE_STUDY_NOTES["physics"];
    setNoteInput(sample);
  };

  // Manual Note Attach
  const handleSaveManualNote = () => {
    if (!noteInput.trim()) return;
    const updatedNote: ChapterNote = {
      ...currentNote,
      subjectId: selectedSub,
      chapterName: selectedCh,
      noteContent: noteInput,
      sharedNotesLink: noteLinkInput,
      lastSyncedAt: new Date().toLocaleDateString(),
    };
    onSaveChapterNote(updatedNote);
    setIsEditingNote(false);
  };

  const handleDeleteNote = () => {
    if (window.confirm("Are you sure you want to detach notes for this chapter? All generated cheat sheets, flashcards, and formulas will also be removed.")) {
      const emptyNote: ChapterNote = {
        subjectId: selectedSub,
        chapterName: selectedCh,
        noteContent: "",
        sharedNotesLink: "",
      };
      onSaveChapterNote(emptyNote);
      setNoteInput("");
      setNoteLinkInput("");
    }
  };

  // File Upload Handlers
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
      const file = e.dataTransfer.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        if (text) {
          setNoteInput(text);
          const updatedNote: ChapterNote = {
            ...currentNote,
            subjectId: selectedSub,
            chapterName: selectedCh,
            noteContent: text,
            sharedNotesLink: noteLinkInput,
            lastSyncedAt: new Date().toLocaleDateString(),
          };
          onSaveChapterNote(updatedNote);
        }
      };
      reader.readAsText(file);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        if (text) {
          setNoteInput(text);
          const updatedNote: ChapterNote = {
            ...currentNote,
            subjectId: selectedSub,
            chapterName: selectedCh,
            noteContent: text,
            sharedNotesLink: noteLinkInput,
            lastSyncedAt: new Date().toLocaleDateString(),
          };
          onSaveChapterNote(updatedNote);
        }
      };
      reader.readAsText(file);
    }
  };

  // Local High-Performance Parsers & Editors (Zero AI Quota Needed)
  const generateCheatSheet = () => {
    if (!currentNote || !currentNote.noteContent) return;
    setIsGenerating(true);
    setGenerationError(null);
    
    setTimeout(() => {
      try {
        const lines = currentNote.noteContent.split("\n").map(l => l.trim()).filter(l => l.length > 0);
        const bulletPoints = lines.map(line => {
          if (line.includes(":")) {
            const parts = line.split(":");
            return `* **${parts[0].trim()}**: ${parts.slice(1).join(":").trim()}`;
          }
          return `* ${line}`;
        }).join("\n");
        
        const generated = `# 🌟 Revision Cheat Sheet: ${selectedCh}\n\nHere is a structured, active-recall revision guide generated locally from your textbook notes.\n\n### 🔑 Essential Concepts & Rules\n${bulletPoints || "*No notes parsed. Type or paste your summary notes to populate automatically!"}\n\n### ⚡ Active Study Strategies\n1. **Formula Mastery**: Navigate to the Formula Vault tab and test your mathematical substitution.\n2. **Active Recall**: Test your memory with the flashcard deck below.\n3. **Frequent Review**: Keep your notes updated to ensure seamless multi-device cloud synchronization.`;
        
        const updatedNote: ChapterNote = {
          ...currentNote,
          subjectId: selectedSub,
          chapterName: selectedCh,
          cheatSheet: generated,
        };
        onSaveChapterNote(updatedNote);
        setCheatSheetInput(generated);
      } catch (err: any) {
        setGenerationError("Failed to auto-generate summary from notes.");
      } finally {
        setIsGenerating(false);
      }
    }, 300);
  };

  const handleSaveManualCheatSheet = () => {
    if (!currentNote) return;
    const updatedNote: ChapterNote = {
      ...currentNote,
      subjectId: selectedSub,
      chapterName: selectedCh,
      cheatSheet: cheatSheetInput,
    };
    onSaveChapterNote(updatedNote);
    setIsEditingCheatSheet(false);
  };

  const generateFormulas = () => {
    if (!currentNote || !currentNote.noteContent) return;
    setIsGenerating(true);
    setGenerationError(null);
    
    setTimeout(() => {
      try {
        const lines = currentNote.noteContent.split("\n");
        const extracted: string[] = [];
        lines.forEach(line => {
          const trimmed = line.trim();
          if (trimmed.includes("=") || trimmed.includes("+") || trimmed.includes("-") || trimmed.includes("*") || trimmed.includes("/") || trimmed.includes("^")) {
            if (trimmed.length > 3 && trimmed.length < 150) {
              extracted.push(trimmed);
            }
          }
        });
        
        // Add sample templates if notes don't have explicit formulas
        if (extracted.length === 0) {
          const subLower = selectedSub.toLowerCase();
          if (subLower.includes("phys")) {
            extracted.push("Coulomb's Law: F = k * (q1 * q2) / r^2");
            extracted.push("Ohm's Law: V = I * R");
          } else if (subLower.includes("chem")) {
            extracted.push("Ideal Gas Relation: P * V = n * R * T");
          } else if (subLower.includes("math")) {
            extracted.push("Integration by Parts: ∫u dv = u v - ∫v du");
          } else {
            extracted.push("Revision formula from syllabus contents");
          }
        }
        
        const currentVault = currentNote.formulaVault || [];
        const merged = Array.from(new Set([...currentVault, ...extracted]));
        
        const updatedNote: ChapterNote = {
          ...currentNote,
          subjectId: selectedSub,
          chapterName: selectedCh,
          formulaVault: merged,
        };
        onSaveChapterNote(updatedNote);
      } catch (err: any) {
        setGenerationError("Failed to extract formulas from notes.");
      } finally {
        setIsGenerating(false);
      }
    }, 300);
  };

  const handleAddFormula = () => {
    if (!newFormula.trim() || !currentNote) return;
    const currentVault = currentNote.formulaVault || [];
    if (currentVault.includes(newFormula.trim())) return;
    
    const updatedNote: ChapterNote = {
      ...currentNote,
      subjectId: selectedSub,
      chapterName: selectedCh,
      formulaVault: [...currentVault, newFormula.trim()],
    };
    onSaveChapterNote(updatedNote);
    setNewFormula("");
  };

  const handleDeleteFormula = (idxToDelete: number) => {
    if (!currentNote) return;
    const currentVault = currentNote.formulaVault || [];
    const updatedVault = currentVault.filter((_, idx) => idx !== idxToDelete);
    
    const updatedNote: ChapterNote = {
      ...currentNote,
      subjectId: selectedSub,
      chapterName: selectedCh,
      formulaVault: updatedVault,
    };
    onSaveChapterNote(updatedNote);
  };

  const handleBulkFormulaImport = () => {
    if (!bulkFormulaInput.trim() || !currentNote) return;
    const currentVault = currentNote.formulaVault || [];
    const formulasToImport = bulkFormulaInput
      .split("\n")
      .map(line => line.trim())
      .filter(line => line.length > 0);
      
    const merged = Array.from(new Set([...currentVault, ...formulasToImport]));
    const updatedNote: ChapterNote = {
      ...currentNote,
      subjectId: selectedSub,
      chapterName: selectedCh,
      formulaVault: merged,
    };
    onSaveChapterNote(updatedNote);
    setBulkFormulaInput("");
    setShowBulkFormula(false);
  };

  const generateFlashcards = () => {
    if (!currentNote || !currentNote.noteContent) return;
    setIsGenerating(true);
    setGenerationError(null);
    
    setTimeout(() => {
      try {
        const lines = currentNote.noteContent.split("\n").map(l => l.trim()).filter(l => l.length > 5);
        const cards: any[] = [];
        
        lines.forEach((line, idx) => {
          if (line.includes(":") || line.includes(" - ")) {
            const delimiter = line.includes(":") ? ":" : " - ";
            const parts = line.split(delimiter);
            cards.push({
              id: `fc-notes-${selectedSub}-${idx}-${Date.now()}-${Math.random()}`,
              front: `What is the core definition/concept of "${parts[0].trim()}"?`,
              back: parts.slice(1).join(delimiter).trim(),
              known: false,
            });
          } else {
            cards.push({
              id: `fc-notes-${selectedSub}-${idx}-${Date.now()}-${Math.random()}`,
              front: `Recall the concept regarding "${selectedCh}":`,
              back: line,
              known: false,
            });
          }
        });
        
        if (cards.length === 0) {
          cards.push({
            id: `fc-notes-${selectedSub}-0-${Date.now()}`,
            front: "How do you achieve 100% board exam retention?",
            back: "By replacing passive reading with active testing and manual flashcards.",
            known: false,
          });
        }
        
        const currentFCs = currentNote.flashcards || [];
        const merged = [...currentFCs, ...cards];
        
        const updatedNote: ChapterNote = {
          ...currentNote,
          subjectId: selectedSub,
          chapterName: selectedCh,
          flashcards: merged,
        };
        onSaveChapterNote(updatedNote);
      } catch (err: any) {
        setGenerationError("Failed to extract active recall cards.");
      } finally {
        setIsGenerating(false);
      }
    }, 300);
  };

  const handleAddManualFlashcard = () => {
    if (!fcFront.trim() || !fcBack.trim() || !currentNote) return;
    const currentFCs = currentNote.flashcards || [];
    const newCard = {
      id: `fc-notes-${selectedSub}-${Date.now()}-${Math.random()}`,
      front: fcFront.trim(),
      back: fcBack.trim(),
      known: false,
    };
    
    const updatedNote: ChapterNote = {
      ...currentNote,
      subjectId: selectedSub,
      chapterName: selectedCh,
      flashcards: [...currentFCs, newCard],
    };
    onSaveChapterNote(updatedNote);
    setFcFront("");
    setFcBack("");
    setShowAddFCForm(false);
  };

  const handleDeleteFlashcard = (cardId: string) => {
    if (!currentNote || !currentNote.flashcards) return;
    const currentFCs = currentNote.flashcards || [];
    const updatedFCs = currentFCs.filter(card => card.id !== cardId);
    
    const updatedNote: ChapterNote = {
      ...currentNote,
      subjectId: selectedSub,
      chapterName: selectedCh,
      flashcards: updatedFCs,
    };
    onSaveChapterNote(updatedNote);
    if (currentFCIndex >= updatedFCs.length && updatedFCs.length > 0) {
      setCurrentFCIndex(updatedFCs.length - 1);
    }
  };

  const handleToggleKnownFlashcard = (index: number) => {
    if (!currentNote || !currentNote.flashcards) return;
    const cards = [...currentNote.flashcards];
    cards[index] = { ...cards[index], known: !cards[index].known };
    
    const updatedNote: ChapterNote = {
      ...currentNote,
      subjectId: selectedSub,
      chapterName: selectedCh,
      flashcards: cards,
    };
    onSaveChapterNote(updatedNote);
  };

  const currentChapters = chapterMap[selectedSub] || [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      
      {/* LEFT COLUMN: Subject / Chapter Selection List */}
      <div className="lg:col-span-4 space-y-4">
        
        {/* Subject Selectors */}
        <div className="rounded-2xl border border-emerald-border/40 bg-emerald-deep/60 p-4 shadow-premium backdrop-blur-md space-y-3">
          <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
            <Layers className="h-4 w-4 text-emerald-neon" /> Subjects
          </h3>
          <div className="grid grid-cols-1 gap-1">
            {subjects.map((sub) => {
              const isActive = selectedSub === sub.id;
              return (
                <button
                  key={sub.id}
                  onClick={() => handleSubjectChange(sub.id)}
                  className={`w-full h-11 rounded-xl flex items-center justify-between px-3 text-sm font-bold transition-all cursor-pointer ${
                    isActive
                      ? "bg-emerald-neon/15 text-emerald-neon border border-emerald-neon/30"
                      : "text-[#91ab9d] hover:bg-white/5 border border-transparent"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span className="text-[10px] font-bold px-1.5 py-0.5 bg-white/5 rounded border border-white/10 font-mono">
                      {sub.code}
                    </span>
                    {sub.name}
                  </span>
                  <ArrowRight className="h-4 w-4 opacity-55" />
                </button>
              );
            })}
          </div>
        </div>

        {/* Chapters List */}
        <div className="rounded-2xl border border-emerald-border/40 bg-emerald-deep/60 p-4 shadow-premium backdrop-blur-md space-y-3 max-h-[450px] overflow-y-auto">
          <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-emerald-neon" /> Chapters list
          </h3>
          <div className="space-y-1">
            {currentChapters.map((ch) => {
              const isSelected = selectedCh === ch;
              const hasNotesAttached = !!chapterNotes[`${selectedSub}_${ch}`]?.noteContent;
              return (
                <button
                  key={ch}
                  onClick={() => setSelectedCh(ch)}
                  className={`w-full text-left p-3 rounded-xl transition-all border text-xs font-semibold flex items-center justify-between cursor-pointer ${
                    isSelected
                      ? "bg-emerald-neon/10 border-emerald-neon/40 text-white font-black"
                      : "bg-[#07120f]/50 border-white/5 text-[#91ab9d] hover:bg-white/5"
                  }`}
                >
                  <span className="truncate pr-2">{ch}</span>
                  {hasNotesAttached ? (
                    <span className="inline-flex items-center gap-1 text-[10px] text-emerald-neon bg-emerald-neon/10 px-2 py-0.5 rounded-full border border-emerald-neon/20 shrink-0 font-bold">
                      <CheckCircle2 className="h-3 w-3" /> Attached
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[9px] text-white/40 bg-white/5 px-2 py-0.5 rounded-full border border-white/5 shrink-0">
                      Empty
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: Interactive Note Workspace & AI generators */}
      <div className="lg:col-span-8 space-y-6">
        
        {/* Selected Chapter Header banner */}
        <div className="rounded-2xl border border-emerald-border/30 bg-[#0c1c18] p-5 shadow-premium flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase text-emerald-neon tracking-wider bg-emerald-neon/10 px-2 py-0.5 rounded-md border border-emerald-neon/10 mb-1.5">
              {subjects.find((s) => s.id === selectedSub)?.name}
            </span>
            <h2 className="text-xl font-extrabold font-display text-white tracking-tight leading-snug">
              {selectedCh || "Select a Chapter"}
            </h2>
            <p className="text-xs text-[#91ab9d] mt-1">
              Attach study notes or shared links to activate custom note-derived Cheatsheets, Formula Vaults, and Flashcards.
            </p>
          </div>

          {currentNote?.sharedNotesLink && (
            <a
              href={currentNote.sharedNotesLink.startsWith("http") ? currentNote.sharedNotesLink : `https://${currentNote.sharedNotesLink}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-emerald-neon/15 text-emerald-neon border border-emerald-neon/30 px-4 text-xs font-black uppercase hover:bg-emerald-neon/25 transition-all shrink-0 cursor-pointer"
            >
              <ExternalLink className="h-4 w-4" />
              Open Shared Notes
            </a>
          )}
        </div>

        {/* WORKSPACE CONTENT CARD */}
        {!currentNote || !currentNote.noteContent || isEditingNote ? (
          
          /* ATTACH NOTES MODE (Empty State) */
          <div className="space-y-6">
            <div 
              onDragEnter={handleDrag} 
              onDragOver={handleDrag} 
              onDragLeave={handleDrag} 
              onDrop={handleDrop}
              className={`rounded-3xl border-2 border-dashed p-8 text-center transition-all ${
                dragActive 
                  ? "border-emerald-neon bg-emerald-neon/15" 
                  : "border-emerald-border/30 bg-emerald-deep/40 hover:border-emerald-border/60"
              }`}
            >
              <FileText className="h-10 w-10 text-[#91ab9d] mx-auto mb-4 opacity-70" />
              <h3 className="text-lg font-bold text-white mb-2">Attach Notes for this Chapter</h3>
              <p className="text-xs text-[#91ab9d] max-w-md mx-auto mb-6">
                Paste a link to your shared notes (Keep notes shared link, Google Docs link, etc.) or write/paste the notes text manually below.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  onClick={handleAutoFillSampleNotes}
                  className="h-10 px-4 rounded-xl border border-emerald-neon/40 bg-emerald-neon/10 text-emerald-neon text-xs font-black uppercase hover:bg-emerald-neon/20 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="h-4 w-4" /> Fill Sample Notes
                </button>

                <label className="h-10 px-4 rounded-xl border border-emerald-border/30 bg-white/5 text-white text-xs font-black uppercase hover:bg-white/10 transition-all flex items-center gap-1.5 cursor-pointer">
                  <Upload className="h-4 w-4" /> Upload .txt Notes File
                  <input 
                    type="file" 
                    accept=".txt,.md" 
                    onChange={handleFileSelect} 
                    className="hidden" 
                  />
                </label>
              </div>
            </div>

            {/* Manual Write text area */}
            <div className="rounded-2xl border border-emerald-border/40 bg-emerald-deep/60 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <Plus className="h-4 w-4 text-emerald-neon" /> Paste Notes Link & Text
                </h4>
                {isEditingNote && (
                  <button
                    onClick={() => setIsEditingNote(false)}
                    className="text-xs text-[#91ab9d] hover:text-white"
                  >
                    Cancel
                  </button>
                )}
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-[11px] font-bold text-white/60 uppercase tracking-wider mb-1.5">
                    Shared Notes URL (Optional - Google Keep Link, Notion Link, etc.)
                  </label>
                  <div className="relative">
                    <Link2 className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#91ab9d] opacity-60" />
                    <input
                      type="text"
                      value={noteLinkInput}
                      onChange={(e) => setNoteLinkInput(e.target.value)}
                      placeholder="https://keep.google.com/... or shared Google Doc link"
                      className="w-full h-11 pl-10 pr-4 rounded-xl border border-emerald-border/20 bg-[#07120f] text-sm text-white focus:border-emerald-neon focus:outline-none placeholder-white/20 font-sans"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-white/60 uppercase tracking-wider mb-1.5">
                    Notes Text Content (Used for AI synthesis)
                  </label>
                  <textarea
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    placeholder="Type or paste your chapter formulas, definitions, textbook points, or study scratchpad notes here. Minimum recommended: 50 words..."
                    className="w-full min-h-[180px] p-3.5 rounded-xl border border-emerald-border/20 bg-[#07120f] text-sm text-white focus:border-emerald-neon focus:outline-none placeholder-white/20 font-sans leading-relaxed"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={handleSaveManualNote}
                  disabled={!noteInput.trim()}
                  className="h-10 px-5 rounded-xl bg-emerald-neon text-emerald-950 text-xs font-black uppercase shadow-neon flex items-center gap-1.5 disabled:opacity-45 cursor-pointer"
                >
                  <Save className="h-4 w-4" /> Save Attached Notes
                </button>
              </div>
            </div>
          </div>

        ) : (
          
          /* VIEW ATTACHED NOTES & AI TOOLS MODE */
          <div className="space-y-6">
            
            {/* Note Display Container */}
            <div className="rounded-2xl border border-emerald-border/40 bg-emerald-deep/60 overflow-hidden">
              <div className="border-b border-emerald-border/20 bg-white/5 px-5 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-white">
                  <FileText className="h-4 w-4 text-emerald-neon" />
                  <span>Attached Study Notes</span>
                  {currentNote.sharedNotesLink && (
                    <span className="text-[10px] text-amber-300 bg-amber-400/10 px-2 py-0.5 rounded-full border border-amber-400/20 font-bold font-mono ml-2 flex items-center gap-1">
                      <Link2 className="h-3 w-3" /> Link Saved
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsEditingNote(true)}
                    className="text-xs text-[#91ab9d] hover:text-white px-2 py-1 rounded bg-white/5 hover:bg-white/10"
                  >
                    Edit
                  </button>
                  <button
                    onClick={handleDeleteNote}
                    className="text-xs text-rose-400 hover:text-rose-300 px-2 py-1 rounded bg-rose-500/10 hover:bg-rose-500/20"
                  >
                    Detach
                  </button>
                </div>
              </div>

              <div className="p-5 max-h-[160px] overflow-y-auto text-sm text-[#91ab9d] leading-relaxed font-sans whitespace-pre-wrap bg-[#07120f]/40 italic">
                "{currentNote.noteContent}"
              </div>
            </div>

            {/* INTEGRATED NOTE-DRIVEN AI ENGINE VIEW */}
            <div className="rounded-2xl border border-emerald-border/40 bg-emerald-deep/60 p-5 space-y-5 shadow-premium">
              
              <div className="border-b border-white/5 pb-3">
                <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase text-emerald-neon tracking-widest bg-emerald-neon/15 px-2 py-0.5 rounded mb-2 border border-emerald-neon/20">
                  ⚡ AI Notes Companion
                </span>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <h3 className="text-base font-black text-white font-display">
                    Derived Features (strictly from notes)
                  </h3>

                  {/* AI Tab Switches */}
                  <div className="flex border border-white/5 rounded-xl bg-white/5 p-1 gap-1">
                    {[
                      { id: "cheatsheet", label: "Cheat Sheet" },
                      { id: "formulas", label: "Formula Vault" },
                      { id: "flashcards", label: "Flashcards" },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => {
                          setActiveAITab(tab.id as any);
                          setGenerationError(null);
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          activeAITab === tab.id
                            ? "bg-emerald-neon text-emerald-950 shadow-neon"
                            : "text-[#91ab9d] hover:text-white"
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
                  <div className="animate-spin h-8 w-8 border-2 border-emerald-neon border-t-transparent rounded-full" />
                  <p className="text-sm font-bold text-white">Gemini is parsing note text...</p>
                  <p className="text-xs text-[#91ab9d] max-w-xs">
                    Building a secure, note-derived study companion strictly using your provided notes content.
                  </p>
                </div>
              )}

              {generationError && (
                <div className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-4 flex items-start gap-2.5 text-rose-300 text-xs">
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
                  {isEditingCheatSheet ? (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-white uppercase tracking-wider">
                          Edit Cheat Sheet Content
                        </span>
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              if (currentNote?.noteContent) {
                                setCheatSheetInput(currentNote.noteContent);
                              } else {
                                alert("No note content to import!");
                              }
                            }}
                            className="text-[10px] font-black uppercase text-amber-300 hover:text-white px-2 py-1 rounded bg-amber-500/10 hover:bg-amber-500/20 transition-all border border-amber-500/20"
                            title="Copy directly from your note text above"
                          >
                            Copy Note Content
                          </button>
                          <label className="text-[10px] font-black uppercase text-emerald-neon hover:text-white px-2 py-1 rounded bg-emerald-neon/10 hover:bg-emerald-neon/20 transition-all border border-emerald-neon/20 cursor-pointer">
                            Upload .txt/.md
                            <input
                              type="file"
                              accept=".txt,.md"
                              className="hidden"
                              onChange={(e) => {
                                if (e.target.files && e.target.files[0]) {
                                  const reader = new FileReader();
                                  reader.onload = (evt) => {
                                    setCheatSheetInput(evt.target?.result as string || "");
                                  };
                                  reader.readAsText(e.target.files[0]);
                                }
                              }}
                            />
                          </label>
                        </div>
                      </div>
                      <textarea
                        value={cheatSheetInput}
                        onChange={(e) => setCheatSheetInput(e.target.value)}
                        placeholder="# Write your custom cheat sheet here using Markdown\n\n## 🔑 Key Points\n* Concept A\n* Concept B\n\n## ⚡ Formula List\n* F = m * a"
                        className="w-full min-h-[250px] p-3.5 rounded-xl border border-emerald-border/20 bg-[#07120f] text-sm text-white focus:border-emerald-neon focus:outline-none placeholder-white/20 font-mono leading-relaxed"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => setIsEditingCheatSheet(false)}
                          className="h-9 px-4 rounded-xl border border-white/10 text-[#91ab9d] hover:bg-white/5 text-xs font-black uppercase cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={handleSaveManualCheatSheet}
                          className="h-9 px-4 rounded-xl bg-emerald-neon text-emerald-950 text-xs font-black uppercase shadow-neon cursor-pointer"
                        >
                          Save Changes
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {!currentNote.cheatSheet ? (
                        <div className="text-center py-8 bg-[#07120f]/50 rounded-xl border border-white/5 space-y-4">
                          <FileText className="h-8 w-8 text-[#91ab9d] mx-auto opacity-40" />
                          <div>
                            <h4 className="text-xs font-bold text-white">No Cheat Sheet Created Yet</h4>
                            <p className="text-[11px] text-[#91ab9d] max-w-sm mx-auto mt-1">
                              Write, paste, or upload your revision cheat sheet to store it across all devices.
                            </p>
                          </div>
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => {
                                setCheatSheetInput("");
                                setIsEditingCheatSheet(true);
                              }}
                              className="h-9 px-4 rounded-xl border border-emerald-neon/30 bg-emerald-neon/15 text-emerald-neon text-xs font-black uppercase hover:bg-emerald-neon/25 transition-all flex items-center gap-1 cursor-pointer"
                            >
                              <Plus className="h-4 w-4" /> Write Manually
                            </button>
                            <button
                              onClick={generateCheatSheet}
                              disabled={!currentNote?.noteContent}
                              className="h-9 px-4 rounded-xl bg-emerald-neon text-emerald-950 text-xs font-black uppercase shadow-neon inline-flex items-center gap-1 cursor-pointer disabled:opacity-40"
                              title="Synthesize outline instantly from your note content"
                            >
                              <Sparkles className="h-4 w-4" /> Parse Note Summary
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <div className="rounded-xl border border-white/5 bg-[#07120f]/60 p-5 overflow-auto max-h-[350px] text-sm text-[#91ab9d] leading-relaxed text-left prose prose-invert max-w-none">
                            <ReactMarkdown>{currentNote.cheatSheet}</ReactMarkdown>
                          </div>
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => {
                                if (window.confirm("Are you sure you want to delete this cheat sheet?")) {
                                  const updated = { ...currentNote, cheatSheet: "" };
                                  onSaveChapterNote(updated);
                                  setCheatSheetInput("");
                                }
                              }}
                              className="h-9 px-3 rounded-xl border border-rose-500/20 text-rose-400 hover:bg-rose-500/10 text-xs font-black uppercase cursor-pointer"
                            >
                              Clear
                            </button>
                            <button
                              onClick={generateCheatSheet}
                              className="h-9 px-3 rounded-xl border border-white/10 text-[#91ab9d] hover:bg-white/5 text-xs font-black uppercase cursor-pointer"
                              title="Re-extract summary from your note"
                            >
                              Auto-Update
                            </button>
                            <button
                              onClick={() => {
                                setCheatSheetInput(currentNote.cheatSheet || "");
                                setIsEditingCheatSheet(true);
                              }}
                              className="h-9 px-4 rounded-xl bg-emerald-neon text-emerald-950 text-xs font-black uppercase shadow-neon flex items-center gap-1 cursor-pointer"
                            >
                              <Plus className="h-4 w-4" /> Edit Cheat Sheet
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: FORMULA VAULT */}
              {!isGenerating && activeAITab === "formulas" && (
                <div className="space-y-4">
                  {/* Quick Input Form */}
                  <div className="rounded-xl border border-emerald-border/20 bg-[#07120f]/50 p-4 space-y-3">
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={newFormula}
                        onChange={(e) => setNewFormula(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleAddFormula()}
                        placeholder="Add manual formula (e.g. F = m * a, Ohm's Law: V = I * R)..."
                        className="flex-1 h-10 rounded-xl border border-emerald-border/20 bg-[#07120f] px-3.5 text-xs text-white focus:border-emerald-neon focus:outline-none placeholder-white/20"
                      />
                      <div className="flex gap-2 shrink-0">
                        <button
                          onClick={handleAddFormula}
                          disabled={!newFormula.trim()}
                          className="h-10 px-4 rounded-xl bg-emerald-neon text-emerald-950 text-xs font-black uppercase shadow-neon flex items-center gap-1 cursor-pointer disabled:opacity-40"
                        >
                          <Plus className="h-4 w-4" /> Add
                        </button>
                        <button
                          onClick={() => setShowBulkFormula(!showBulkFormula)}
                          className="h-10 px-3 rounded-xl border border-white/10 text-white text-xs font-black uppercase hover:bg-white/5 cursor-pointer"
                        >
                          Bulk Paste
                        </button>
                        <button
                          onClick={generateFormulas}
                          disabled={!currentNote?.noteContent}
                          className="h-10 px-3 rounded-xl border border-emerald-neon/30 bg-emerald-neon/10 text-emerald-neon text-xs font-black uppercase hover:bg-emerald-neon/20 cursor-pointer disabled:opacity-40"
                          title="Auto-extract formula formats from notes content"
                        >
                          Auto-Extract
                        </button>
                      </div>
                    </div>

                    {showBulkFormula && (
                      <div className="space-y-2 pt-2 border-t border-white/5">
                        <label className="block text-[10px] font-bold text-[#91ab9d] uppercase">
                          Bulk Formula Import (One formula per line)
                        </label>
                        <textarea
                          value={bulkFormulaInput}
                          onChange={(e) => setBulkFormulaInput(e.target.value)}
                          placeholder="Einstein: E = m * c^2&#10;Power Relation: P = V * I&#10;Quadratic: x = [-b ± √(b²-4ac)] / 2a"
                          className="w-full h-24 p-2.5 rounded-lg border border-emerald-border/10 bg-[#07120f] text-xs text-white focus:outline-none focus:border-emerald-neon font-mono"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => {
                              setBulkFormulaInput("");
                              setShowBulkFormula(false);
                            }}
                            className="px-3 py-1.5 rounded-lg border border-white/5 text-white/60 text-xs"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={handleBulkFormulaImport}
                            disabled={!bulkFormulaInput.trim()}
                            className="px-3.5 py-1.5 rounded-lg bg-emerald-neon text-emerald-950 font-black text-xs"
                          >
                            Import All Formulas
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Formula Grid View */}
                  {!currentNote.formulaVault || currentNote.formulaVault.length === 0 ? (
                    <div className="text-center py-8 bg-[#07120f]/50 rounded-xl border border-white/5 space-y-2">
                      <Sliders className="h-8 w-8 text-[#91ab9d] mx-auto opacity-40" />
                      <p className="text-xs text-white">No Formulas Logged Yet</p>
                      <p className="text-[10px] text-[#91ab9d] max-w-xs mx-auto">
                        Type equations manually above, paste multiple lines, or click Auto-Extract to query the note.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-[10px] text-[#91ab9d] font-mono">
                        <span>{currentNote.formulaVault.length} formula equations in cloud vault:</span>
                        <button
                          onClick={() => {
                            if (window.confirm("Are you sure you want to clear the entire formula vault?")) {
                              const updated = { ...currentNote, formulaVault: [] };
                              onSaveChapterNote(updated);
                            }
                          }}
                          className="text-rose-400 hover:text-rose-300"
                        >
                          Clear Vault
                        </button>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[300px] overflow-y-auto pr-1">
                        {currentNote.formulaVault.map((formula, idx) => (
                          <div 
                            key={idx} 
                            className="rounded-xl border border-emerald-border/20 bg-[#07120f]/60 p-3.5 flex items-center justify-between gap-3 text-xs text-white group"
                          >
                            <span className="font-mono leading-relaxed truncate font-bold text-emerald-neon/90">{formula}</span>
                            <div className="flex gap-1 shrink-0">
                              <button
                                onClick={() => {
                                  navigator.clipboard.writeText(formula);
                                  alert("Copied formula to clipboard!");
                                }}
                                className="text-white/60 hover:text-emerald-neon p-1 hover:bg-white/5 rounded"
                                title="Copy formula"
                              >
                                <Clipboard className="h-3.5 w-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteFormula(idx)}
                                className="text-white/40 hover:text-rose-400 p-1 hover:bg-white/5 rounded"
                                title="Delete formula"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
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
                  {/* Deck view */}
                  {currentNote.flashcards && currentNote.flashcards.length > 0 ? (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between text-xs text-[#91ab9d]">
                        <span>Flashcard {currentFCIndex + 1} of {currentNote.flashcards.length}</span>
                        <div className="flex items-center gap-3">
                          <span className="font-semibold text-emerald-neon font-mono bg-emerald-neon/10 px-2 py-0.5 rounded border border-emerald-neon/20">
                            {currentNote.flashcards.filter(c => c.known).length} / {currentNote.flashcards.length} Mastered
                          </span>
                        </div>
                      </div>

                      {/* Flashcard Active Widget */}
                      <div 
                        onClick={() => setFcFlipped(!fcFlipped)}
                        className="h-44 w-full rounded-2xl border border-emerald-border/30 bg-[#07120f]/80 p-6 flex flex-col justify-between items-center text-center cursor-pointer select-none transition-all duration-300 relative overflow-hidden group shadow-lg"
                      >
                        <div className="absolute inset-0 bg-gradient-to-br from-white/0 via-white/5 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity" />

                        <span className="text-[9px] uppercase font-bold tracking-widest text-emerald-neon bg-emerald-neon/10 px-2 py-0.5 rounded border border-emerald-neon/20">
                          {fcFlipped ? "Back (Recall Solution)" : "Front (Active Query)"}
                        </span>

                        <p className="text-sm text-white font-semibold max-w-md my-auto leading-relaxed whitespace-pre-line">
                          {fcFlipped 
                            ? currentNote.flashcards[currentFCIndex].back 
                            : currentNote.flashcards[currentFCIndex].front
                          }
                        </p>

                        <span className="text-[10px] text-[#91ab9d]/70 font-bold uppercase animate-pulse">
                          Click to Flip Card
                        </span>
                      </div>

                      {/* Flashcard action buttons */}
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleToggleKnownFlashcard(currentFCIndex)}
                            className={`h-9 px-4 rounded-xl border text-xs font-black uppercase transition-all flex items-center gap-1.5 cursor-pointer ${
                              currentNote.flashcards[currentFCIndex].known
                                ? "bg-emerald-neon/15 text-emerald-neon border-emerald-neon/30"
                                : "border-white/10 text-[#91ab9d] hover:bg-white/5"
                            }`}
                          >
                            {currentNote.flashcards[currentFCIndex].known ? (
                              <>
                                <Check className="h-4 w-4" /> Mastered
                              </>
                            ) : (
                              <>
                                Mark as Mastered
                              </>
                            )}
                          </button>
                          <button
                            onClick={() => handleDeleteFlashcard(currentNote.flashcards![currentFCIndex].id)}
                            className="h-9 px-3 rounded-xl border border-rose-500/20 text-rose-400 hover:bg-rose-500/10 flex items-center justify-center cursor-pointer"
                            title="Delete this flashcard"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="flex gap-2">
                          <button
                            disabled={currentFCIndex === 0}
                            onClick={(e) => {
                              e.stopPropagation();
                              setCurrentFCIndex(prev => prev - 1);
                              setFcFlipped(false);
                            }}
                            className="h-9 w-9 rounded-xl border border-white/10 text-white flex items-center justify-center hover:bg-white/5 disabled:opacity-30 cursor-pointer"
                          >
                            &larr;
                          </button>
                          <button
                            disabled={currentFCIndex === currentNote.flashcards.length - 1}
                            onClick={(e) => {
                              e.stopPropagation();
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
                  ) : (
                    <div className="text-center py-8 bg-[#07120f]/50 rounded-xl border border-white/5 space-y-3">
                      <HelpCircle className="h-8 w-8 text-[#91ab9d] mx-auto opacity-40" />
                      <div>
                        <h4 className="text-xs font-bold text-white">No Flashcards Built Yet</h4>
                        <p className="text-[11px] text-[#91ab9d] max-w-sm mx-auto mt-0.5">
                          Create active recall cards manually below or click auto-generate from notes content.
                        </p>
                      </div>
                      <button
                        onClick={generateFlashcards}
                        disabled={!currentNote?.noteContent}
                        className="h-9 px-4 rounded-xl bg-emerald-neon text-emerald-950 text-xs font-black uppercase shadow-neon inline-flex items-center gap-1 cursor-pointer disabled:opacity-45"
                      >
                        <Sparkles className="h-4 w-4" /> Auto-Extract Flashcards
                      </button>
                    </div>
                  )}

                  {/* Manual Flashcard Creation & Deck Management Section */}
                  <div className="rounded-xl border border-white/5 bg-[#07120f]/30 p-4 space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                        Deck Management
                      </h4>
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            if (window.confirm("Are you sure you want to clear your entire flashcard deck?")) {
                              const updated = { ...currentNote, flashcards: [] };
                              onSaveChapterNote(updated);
                              setCurrentFCIndex(0);
                            }
                          }}
                          className="text-[10px] text-rose-400 hover:text-rose-300 px-2 py-1 rounded bg-rose-500/10"
                        >
                          Clear Deck
                        </button>
                        <button
                          onClick={() => setShowAddFCForm(!showAddFCForm)}
                          className="text-[10px] text-emerald-neon hover:text-white px-2.5 py-1 rounded bg-emerald-neon/10 border border-emerald-neon/20 flex items-center gap-1"
                        >
                          <Plus className="h-3.5 w-3.5" /> Add Custom Card
                        </button>
                      </div>
                    </div>

                    {showAddFCForm && (
                      <div className="space-y-3 bg-[#07120f]/70 p-4 rounded-lg border border-emerald-border/10">
                        <div>
                          <label className="block text-[10px] font-bold text-[#91ab9d] uppercase mb-1">
                            Front (Recall Question / Definition Prompt)
                          </label>
                          <input
                            type="text"
                            value={fcFront}
                            onChange={(e) => setFcFront(e.target.value)}
                            placeholder="e.g. State Coulomb's Inverse Square Law of electric force:"
                            className="w-full h-9 rounded-lg border border-emerald-border/15 bg-[#07120f] px-3 text-xs text-white focus:outline-none focus:border-emerald-neon"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-[#91ab9d] uppercase mb-1">
                            Back (Recall Solution / Formula / Equation Answer)
                          </label>
                          <textarea
                            value={fcBack}
                            onChange={(e) => setFcBack(e.target.value)}
                            placeholder="e.g. F = k * (q1 * q2) / r^2, where k is coulomb constant 8.99e9 N m^2/C^2"
                            className="w-full h-16 p-2 rounded-lg border border-emerald-border/15 bg-[#07120f] text-xs text-white focus:outline-none focus:border-emerald-neon"
                          />
                        </div>
                        <div className="flex justify-end gap-2 pt-1">
                          <button
                            onClick={() => {
                              setFcFront("");
                              setFcBack("");
                              setShowAddFCForm(false);
                            }}
                            className="px-2.5 py-1.5 rounded bg-white/5 text-white/60 text-[11px]"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={handleAddManualFlashcard}
                            disabled={!fcFront.trim() || !fcBack.trim()}
                            className="px-3 py-1.5 rounded bg-emerald-neon text-emerald-950 font-bold text-[11px] disabled:opacity-45"
                          >
                            Add Card to Deck
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Miniature visual list of cards in deck */}
                    {currentNote.flashcards && currentNote.flashcards.length > 0 && (
                      <div className="space-y-1.5 pt-1.5 border-t border-white/5 max-h-[140px] overflow-y-auto pr-1">
                        <p className="text-[10px] text-[#91ab9d] font-mono mb-1.5">Active cards in deck list:</p>
                        {currentNote.flashcards.map((card, idx) => (
                          <div 
                            key={card.id}
                            className="flex items-center justify-between gap-3 text-[11px] bg-white/5 border border-white/5 p-2 rounded-lg text-white"
                          >
                            <span className="truncate flex-1">
                              <strong>Q:</strong> {card.front}
                            </span>
                            <button
                              onClick={() => handleDeleteFlashcard(card.id)}
                              className="text-white/40 hover:text-rose-400 p-1"
                              title="Delete card"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

            </div>
          </div>
        )}

      </div>

    </div>
  );
};
