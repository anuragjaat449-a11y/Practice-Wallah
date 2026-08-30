// Festival Themes Auto-Selection & Scheduling Engine

export type FestivalTheme = "janmashtami";

export interface FestivalInfo {
  theme: FestivalTheme;
  name: string;
  hindiName: string;
  icon: string;
  periodDescription: string;
}

export const FESTIVALS: Record<FestivalTheme, FestivalInfo> = {
  janmashtami: {
    theme: "janmashtami",
    name: "Shri Krishna Janmashtami",
    hindiName: "श्री कृष्ण जन्माष्टमी",
    icon: "🪈",
    periodDescription: "Divine Janmashtami Mahotsav (Mor Pankh & Celestial Flute)",
  },
};

/**
 * Janmashtami dates mapped by year for precision:
 * Format: { year: { month (0-indexed): number, startDay (1 day before): number, endDay (1 day after): number } }
 */
const JANMASHTAMI_SCHEDULE: Record<number, { month: number; startDay: number; endDay: number }> = {
  2025: { month: 7, startDay: 15, endDay: 17 }, // Aug 15 - Aug 17
  2026: { month: 8, startDay: 2, endDay: 5 },   // Sept 2 - Sept 5 (Janmashtami on Sept 3-4)
  2027: { month: 7, startDay: 24, endDay: 26 }, // Aug 24 - Aug 26
};

/**
 * Returns the currently active festival theme based on real-time calendar date.
 * Festival theme is active STRICTLY 1 day before through 1 day after Janmashtami.
 * After that window expires, it automatically reverts to standard theme.
 */
export function getActiveFestivalTheme(targetDate: Date = new Date()): FestivalTheme | null {
  const year = targetDate.getFullYear();
  const month = targetDate.getMonth();
  const day = targetDate.getDate();

  const schedule = JANMASHTAMI_SCHEDULE[year] || { month: 8, startDay: 2, endDay: 5 };

  // Active only 1 day before to 1 day after Janmashtami
  if (month === schedule.month && day >= schedule.startDay && day <= schedule.endDay) {
    return "janmashtami";
  }

  return null;
}

/**
 * Returns the effective theme. Always respects userTheme if set,
 * allowing users to freely change or override any active festival theme.
 */
export function resolveEffectiveTheme(
  userTheme?: string,
  targetDate: Date = new Date()
): string {
  if (userTheme) {
    return userTheme;
  }
  const activeFestival = getActiveFestivalTheme(targetDate);
  return activeFestival || "dark";
}
