export interface ActiveBooster {
  id: string;
  name: string;
  multiplier: number;
  expiresAt: number; // epoch timestamp ms
}

export interface UserInventory {
  items: Record<string, number>; // itemId -> count
  unlockedTitles: string[];
  unlockedThemes: string[];
  equippedTitle?: string;
  equippedTheme?: string;
  activeBoosters?: ActiveBooster[];
  lastDailySpinDate?: string;
  completedBounties?: Record<string, string>; // bountyId -> date string
  redeemedCodes?: string[];
  instagramGiftClaimed?: boolean;
}

export interface StudentProfile {
  name: string;
  classLevel: string;
  board: string;
  stream: string;
  soundEnabled?: boolean;
  xp?: number;
  level?: number;
  hagguCoins?: number;
  theme?: "dark" | "light" | "anime" | "diwali" | "rakshabandhan" | "matrix" | "synthwave" | "hologram";
  inventory?: UserInventory;
  equippedTitle?: string;
  aiUsageStats?: {
    mockTestsCount?: number;
    descriptiveRoomCount?: number;
  };
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  totalChapters: number;
}

export interface SubjectProgress {
  chaptersDone: number;
  totalChapters: number;
  score: number;
}

export interface DailyTargets {
  mockTests: { target: number; completed: number; claimed: boolean };
  descriptiveTests: { target: number; completed: number; claimed: boolean };
  date: string;
}

export interface TestRecord {
  id: string;
  date: string;
  score: number;
  subject: string;
  chapter?: string;
  questionText?: string;
}

export interface Flashcard {
  id: string;
  subject: string;
  front: string;
  back: string;
  known: number; // 0 or 1 for filtering
}

export interface ErrorLogItem {
  id: string;
  subject: string;
  chapter: string;
  mistake: string;
  fix: string;
  status: "Open" | "Fixed";
  aiAnalysis?: {
    explanation: string;
    memoryHack: string;
    suggestedVaultFormula: string;
    suggestedFlashcard: {
      front: string;
      back: string;
    };
  };
}

export interface ChatMessage {
  id: string;
  role: "user" | "bot";
  text: string;
  timestamp: string;
}

export interface FocusState {
  total: number;
  left: number;
  sessions: number;
  mode: "Focus" | "Break";
}

export interface PdfAttachment {
  name: string;
  size: number;
  type: string;
  uploadedAt: string;
  dataUrl?: string;
  pageCount?: number;
}

export interface RevisionHistoryItem {
  date: string;
  quality?: "easy" | "good" | "hard";
  intervalDays?: number;
  previousLevel?: number;
  newLevel?: number;
}

export interface ChapterNote {
  subjectId: string;
  chapterName: string;
  noteContent: string;
  sharedNotesLink?: string;
  lastSyncedAt?: string;
  cheatSheet?: string;
  formulaVault?: string[];
  flashcards?: { id: string; front: string; back: string; known: boolean }[];
  pdfAttachment?: PdfAttachment;
  // Spaced revision fields
  revisionLevel?: number; // 0 = unrevised, 1 = 1 day, 2 = 3 days, 3 = 7 days, 4 = 14 days, 5 = 30 days, 6 = 60 days (mastered)
  lastRevisedAt?: string; // YYYY-MM-DD
  nextRevisionDue?: string; // YYYY-MM-DD
  revisionCount?: number;
  revisionHistory?: RevisionHistoryItem[];
}

export interface AIPlanData {
  title: string;
  summary: string;
  subjectPriorities: string[];
  weeklyRhythm: {
    day: string;
    focus: string;
    tasks: string[];
  }[];
  habits: string[];
}

export interface AIQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  subject: string;
  chapter: string;
  answeredIndex?: number;
  hint?: string;
  usedHint?: boolean;
}

export interface CustomMockMistake {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  userAnswerIndex: number;
  explanation: string;
  timestamp: string;
  subjectId: string;
  chapterName: string;
  mistakeType?: "Conceptual" | "Calculation Error" | "Careless";
}

export interface MultiplayerPlayer {
  id: string;
  name: string;
  score: number;
  ready: boolean;
  isHost: boolean;
  classLevel?: string;
  hasFinished: boolean;
  subject?: string;
  chapter?: string;
}

export interface MultiplayerRoom {
  id?: string;
  code: string;
  hostId: string;
  status: "waiting" | "playing" | "finished";
  players: MultiplayerPlayer[];
  subject?: string;
  chapters?: string[];
  classLevel: string; // the class level of the room
  questionCount?: number;
  playerQuestions?: Record<string, AIQuestion[]>;
  winnerId?: string;
}
