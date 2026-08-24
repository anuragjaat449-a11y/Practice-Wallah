import React, { useState } from "react";
import { 
  X, 
  Download, 
  ExternalLink, 
  Maximize2, 
  Minimize2, 
  FileText, 
  CheckCircle2, 
  Clock, 
  Calendar, 
  Sparkles,
  Zap,
  BookmarkCheck,
  RotateCcw
} from "lucide-react";
import { ChapterNote } from "../types";
import { 
  getRevisionStatus, 
  getRevisionBadge, 
  applyRevisionToNote, 
  SPACED_INTERVALS 
} from "../lib/spacedRevision";
import { playSound } from "../lib/audio";
import { awardXP } from "../lib/xp";

interface PdfViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  chapterNote: ChapterNote;
  pdfDataUrl: string;
  subjectName: string;
  onSaveChapterNote: (note: ChapterNote) => void;
}

export const PdfViewerModal: React.FC<PdfViewerModalProps> = ({
  isOpen,
  onClose,
  chapterNote,
  pdfDataUrl,
  subjectName,
  onSaveChapterNote,
}) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [revisedFeedback, setRevisedFeedback] = useState<string | null>(null);

  if (!isOpen || !pdfDataUrl) return null;

  const pdfAttachment = chapterNote.pdfAttachment;
  const status = getRevisionStatus(chapterNote);
  const badge = getRevisionBadge(status, chapterNote);
  const currentLevel = chapterNote.revisionLevel || 0;

  const handleRecordRevision = (quality: "easy" | "good" | "hard") => {
    const updated = applyRevisionToNote(chapterNote, quality);
    onSaveChapterNote(updated);
    playSound("correct");
    awardXP(50);

    const nextDays = SPACED_INTERVALS[updated.revisionLevel || 1];
    setRevisedFeedback(`Revision recorded! Next review scheduled in ${nextDays} days (${updated.nextRevisionDue}). +50 XP!`);

    setTimeout(() => {
      setRevisedFeedback(null);
    }, 4000);
  };

  const handleDownload = () => {
    try {
      const link = document.createElement("a");
      link.href = pdfDataUrl;
      link.download = pdfAttachment?.name || `${chapterNote.chapterName}_Notes.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (e) {
      console.error("Download failed:", e);
    }
  };

  const handleOpenNewTab = () => {
    try {
      // Create blob window
      const win = window.open();
      if (win) {
        win.document.write(
          `<html><head><title>${pdfAttachment?.name || "PDF Notes"}</title></head><body style="margin:0;background:#0f172a;"><iframe src="${pdfDataUrl}" frameborder="0" style="border:0; width:100%; height:100vh;"></iframe></body></html>`
        );
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        className={`bg-[#0b1329] border border-white/20 rounded-3xl shadow-2xl flex flex-col overflow-hidden transition-all duration-300 ${
          isFullscreen 
            ? "w-full h-full rounded-none" 
            : "w-full max-w-6xl h-[92vh] max-h-[92vh]"
        }`}
      >
        {/* Top Header Bar */}
        <div className="bg-[#0f172a] border-b border-white/10 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-10 w-10 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 shrink-0">
              <FileText className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-black uppercase text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">
                  {subjectName}
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${badge.colorClass}`}>
                  {badge.label}
                </span>
                <span className="text-[10px] text-slate-400 font-mono">
                  Level {currentLevel}/6
                </span>
              </div>
              <h3 className="text-sm sm:text-base font-bold text-white truncate max-w-md sm:max-w-lg mt-0.5">
                {pdfAttachment?.name || `${chapterNote.chapterName} - Notes PDF`}
              </h3>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              onClick={handleDownload}
              className="h-9 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-slate-300 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Download original PDF"
            >
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">Download</span>
            </button>

            <button
              onClick={handleOpenNewTab}
              className="h-9 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-slate-300 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Open in new window"
            >
              <ExternalLink className="h-4 w-4" />
              <span className="hidden sm:inline">New Tab</span>
            </button>

            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="h-9 w-9 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
            >
              {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </button>

            <button
              onClick={onClose}
              className="h-9 w-9 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400 flex items-center justify-center transition-colors cursor-pointer ml-1"
              title="Close PDF Viewer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* PDF Reader Frame Area */}
        <div className="flex-1 w-full bg-[#050b17] relative overflow-hidden flex flex-col">
          <iframe
            src={`${pdfDataUrl}#toolbar=1&navpanes=0&scrollbar=1`}
            title={pdfAttachment?.name || "PDF Document"}
            className="w-full h-full border-0 bg-[#050b17]"
          />

          {/* Revised Feedback Banner Toast */}
          {revisedFeedback && (
            <div className="absolute top-4 inset-x-4 max-w-lg mx-auto p-4 rounded-2xl bg-emerald-950/90 border border-emerald-500/40 text-emerald-200 text-xs shadow-2xl flex items-center gap-3 animate-in slide-in-from-top-4 backdrop-blur-lg">
              <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
              <p className="font-semibold">{revisedFeedback}</p>
            </div>
          )}
        </div>

        {/* Bottom Bar: Spaced Repetition Quick Logger */}
        <div className="bg-[#0f172a] border-t border-white/10 px-5 py-3 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Clock className="h-4 w-4" />
            </div>
            <div>
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                Spaced Revision Status:
                <span className="text-amber-400 font-mono">
                  {chapterNote.nextRevisionDue ? `Due ${chapterNote.nextRevisionDue}` : "Not scheduled"}
                </span>
              </span>
              <p className="text-[10px] text-slate-400">
                {chapterNote.lastRevisedAt 
                  ? `Last revised: ${chapterNote.lastRevisedAt} • Total Revisions: ${chapterNote.revisionCount || 0}`
                  : "Studied this note? Mark revision difficulty below to set optimal recall interval:"}
              </p>
            </div>
          </div>

          {/* Quick Revision Difficulty Selector */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-slate-400 hidden md:inline">
              Mark recall:
            </span>
            <button
              onClick={() => handleRecordRevision("hard")}
              className="h-8 px-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs font-bold transition-all active:scale-95 cursor-pointer"
              title="Review tomorrow (+1 day)"
            >
              🔴 Hard (+1d)
            </button>
            <button
              onClick={() => handleRecordRevision("good")}
              className="h-8 px-3 rounded-xl bg-blue-500/15 hover:bg-blue-500/25 border border-blue-500/30 text-blue-300 text-xs font-bold transition-all active:scale-95 cursor-pointer flex items-center gap-1"
              title="Standard spaced interval"
            >
              🟢 Good (+{SPACED_INTERVALS[Math.min(6, currentLevel + 1)]}d)
            </button>
            <button
              onClick={() => handleRecordRevision("easy")}
              className="h-8 px-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs font-bold transition-all active:scale-95 cursor-pointer flex items-center gap-1"
              title="SuperMemo Easy: Advance 2 levels"
            >
              ⭐ Easy (+{SPACED_INTERVALS[Math.min(6, currentLevel + 2)]}d)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
