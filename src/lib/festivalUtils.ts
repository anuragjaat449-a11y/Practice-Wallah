// Festival Themes Auto-Selection & Scheduling Engine

export type FestivalTheme = "diwali" | "rakshabandhan";

export interface FestivalInfo {
  theme: FestivalTheme;
  name: string;
  hindiName: string;
  icon: string;
  periodDescription: string;
}

export const FESTIVALS: Record<FestivalTheme, FestivalInfo> = {
  rakshabandhan: {
    theme: "rakshabandhan",
    name: "Sacred Raksha Bandhan",
    hindiName: "शुभ रक्षाबंधन",
    icon: "🧵",
    periodDescription: "August Festival Season (Royal Silk & Auspicious Threads)",
  },
  diwali: {
    theme: "diwali",
    name: "Shubh Deepawali",
    hindiName: "शुभ दीपावली",
    icon: "🪔",
    periodDescription: "Festival of Lights Season (Golden Diyas & Sparks)",
  },
};

/**
 * Returns the currently active festival theme based on real-time calendar date.
 * Festival themes are auto-activated 1 week (7 days) prior to the festival date:
 * - Raksha Bandhan (Aug 10-31): Auto-activates from August 3 (1 week before Aug 10) through August 31.
 * - Deepawali / Diwali (Oct 15 - Nov 25): Auto-activates from October 8 (1 week before Oct 15) through November 25.
 */
export function getActiveFestivalTheme(targetDate: Date = new Date()): FestivalTheme | null {
  const month = targetDate.getMonth(); // 0 = Jan, 7 = Aug, 9 = Oct, 10 = Nov
  const day = targetDate.getDate();

  // Raksha Bandhan: 1 week before Aug 10 (Aug 3) through Aug 31
  if (month === 7 && day >= 3 && day <= 31) {
    return "rakshabandhan";
  }

  // Deepawali: 1 week before Oct 15 (Oct 8) through Nov 25
  if ((month === 9 && day >= 8) || (month === 10 && day <= 25)) {
    return "diwali";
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
