import { ChapterNote, RevisionHistoryItem } from "../types";

export const SPACED_INTERVALS: Record<number, number> = {
  0: 1,  // Day 1
  1: 3,  // Day 3
  2: 7,  // Day 7
  3: 14, // Day 14
  4: 30, // Day 30
  5: 60, // Day 60 (Mastery review)
  6: 90, // Mastered
};

export type RevisionStatus = "due_today" | "overdue" | "upcoming" | "mastered" | "not_started" | "no_notes";

export function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function addDaysToDate(dateStr: string, days: number): string {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getDaysDifference(targetDateStr: string, baseDateStr?: string): number {
  const base = baseDateStr ? new Date(baseDateStr) : new Date(getTodayDateString());
  const target = new Date(targetDateStr);
  const diffTime = target.getTime() - base.getTime();
  return Math.round(diffTime / (1000 * 60 * 60 * 24));
}

export function calculateNextRevision(
  currentLevel: number = 0,
  quality: "easy" | "good" | "hard" = "good"
): { nextLevel: number; intervalDays: number; nextDueDate: string } {
  let nextLevel = currentLevel;

  if (quality === "hard") {
    // Reset to level 1 for quick reinforcement
    nextLevel = Math.max(1, currentLevel > 2 ? currentLevel - 1 : 1);
  } else if (quality === "good") {
    // Standard progression
    nextLevel = Math.min(6, currentLevel + 1);
  } else if (quality === "easy") {
    // Jump ahead by 2 levels (supermemo rapid advance)
    nextLevel = Math.min(6, currentLevel + 2);
  }

  const intervalDays = SPACED_INTERVALS[nextLevel] || 1;
  const today = getTodayDateString();
  const nextDueDate = addDaysToDate(today, intervalDays);

  return {
    nextLevel,
    intervalDays,
    nextDueDate,
  };
}

export function applyRevisionToNote(
  note: ChapterNote,
  quality: "easy" | "good" | "hard" = "good"
): ChapterNote {
  const today = getTodayDateString();
  const currentLevel = note.revisionLevel || 0;
  const { nextLevel, intervalDays, nextDueDate } = calculateNextRevision(currentLevel, quality);

  const historyItem: RevisionHistoryItem = {
    date: today,
    quality,
    intervalDays,
    previousLevel: currentLevel,
    newLevel: nextLevel,
  };

  const updatedHistory = [...(note.revisionHistory || []), historyItem];

  return {
    ...note,
    revisionLevel: nextLevel,
    lastRevisedAt: today,
    nextRevisionDue: nextDueDate,
    revisionCount: (note.revisionCount || 0) + 1,
    revisionHistory: updatedHistory,
  };
}

export function getRevisionStatus(note?: ChapterNote): RevisionStatus {
  if (!note || (!note.noteContent && !note.pdfAttachment?.name && !note.sharedNotesLink)) {
    return "no_notes";
  }

  if (!note.lastRevisedAt || !note.nextRevisionDue) {
    return "not_started";
  }

  if (note.revisionLevel && note.revisionLevel >= 5) {
    // Check if still due
    const diff = getDaysDifference(note.nextRevisionDue);
    if (diff < 0) return "overdue";
    if (diff === 0) return "due_today";
    return "mastered";
  }

  const diff = getDaysDifference(note.nextRevisionDue);
  if (diff < 0) return "overdue";
  if (diff === 0) return "due_today";
  return "upcoming";
}

export function getRevisionBadge(status: RevisionStatus, note?: ChapterNote): {
  label: string;
  colorClass: string;
  dotColor: string;
  detail: string;
} {
  switch (status) {
    case "due_today":
      return {
        label: "Due Today",
        colorClass: "bg-amber-500/15 text-amber-300 border-amber-500/30",
        dotColor: "bg-amber-400 animate-ping",
        detail: "Scheduled for revision today",
      };
    case "overdue": {
      const diff = note?.nextRevisionDue ? Math.abs(getDaysDifference(note.nextRevisionDue)) : 1;
      return {
        label: `${diff}d Overdue`,
        colorClass: "bg-rose-500/15 text-rose-300 border-rose-500/30",
        dotColor: "bg-rose-500",
        detail: `Overdue by ${diff} day${diff > 1 ? "s" : ""}`,
      };
    }
    case "upcoming": {
      const diff = note?.nextRevisionDue ? getDaysDifference(note.nextRevisionDue) : 1;
      return {
        label: `In ${diff}d`,
        colorClass: "bg-blue-500/10 text-blue-300 border-blue-500/20",
        dotColor: "bg-blue-400",
        detail: `Next review on ${note?.nextRevisionDue || "schedule"}`,
      };
    }
    case "mastered":
      return {
        label: "Mastered",
        colorClass: "bg-purple-500/15 text-purple-300 border-purple-500/30",
        dotColor: "bg-purple-400",
        detail: `Retained for ${SPACED_INTERVALS[note?.revisionLevel || 5]} days`,
      };
    case "not_started":
      return {
        label: "Start Rev",
        colorClass: "bg-white/5 text-slate-300 border-white/10",
        dotColor: "bg-slate-400",
        detail: "Notes attached, not revised yet",
      };
    case "no_notes":
    default:
      return {
        label: "Empty",
        colorClass: "bg-white/5 text-slate-500 border-white/5",
        dotColor: "bg-slate-600",
        detail: "No notes attached",
      };
  }
}

export interface SpacedRevisionStats {
  dueTodayCount: number;
  overdueCount: number;
  upcomingCount: number;
  masteredCount: number;
  totalWithNotes: number;
  totalChapters: number;
}

export function computeSpacedRevisionStats(
  chapterNotes: Record<string, ChapterNote>,
  chapterMap: Record<string, string[]>
): SpacedRevisionStats {
  let dueTodayCount = 0;
  let overdueCount = 0;
  let upcomingCount = 0;
  let masteredCount = 0;
  let totalWithNotes = 0;
  let totalChapters = 0;

  Object.entries(chapterMap).forEach(([subId, chapters]) => {
    chapters.forEach((ch) => {
      totalChapters++;
      const noteKey = `${subId}_${ch}`;
      const note = chapterNotes[noteKey];
      const status = getRevisionStatus(note);

      if (status !== "no_notes") {
        totalWithNotes++;
      }

      if (status === "due_today") dueTodayCount++;
      else if (status === "overdue") overdueCount++;
      else if (status === "upcoming") upcomingCount++;
      else if (status === "mastered") masteredCount++;
    });
  });

  return {
    dueTodayCount,
    overdueCount,
    upcomingCount,
    masteredCount,
    totalWithNotes,
    totalChapters,
  };
}
