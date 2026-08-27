import { StudentProfile } from "../types";
import { playSound } from "./audio";

export const AI_FEATURE_COSTS = {
  mockTestFreeLimit: 5,
  mockTestCostAfterLimit: 10,
  descriptiveRoomFreeLimit: 5,
  descriptiveRoomCostAfterLimit: 10,
  notesCheatSheetCost: 100,
  notesFormulaExtractionCost: 80,
  notesFlashcardsCost: 90,
  tutorQueryCost: 25,
  errorRemedialCost: 100,
  customMistakeMockCost: 120,
} as const;

/**
 * Checks if the user can use AI Mock Test.
 * First 5 uses are completely free.
 * 6th use onward requires 50 Haggu Coins.
 */
export function checkMockTestAccess(profile: StudentProfile | null): {
  allowed: boolean;
  isFree: boolean;
  cost: number;
  freeUsesRemaining: number;
  usedCount: number;
  message?: string;
} {
  const usedCount = profile?.aiUsageStats?.mockTestsCount || 0;
  const freeLimit = AI_FEATURE_COSTS.mockTestFreeLimit;
  const cost = AI_FEATURE_COSTS.mockTestCostAfterLimit;
  const freeUsesRemaining = Math.max(0, freeLimit - usedCount);

  if (usedCount < freeLimit) {
    return {
      allowed: true,
      isFree: true,
      cost: 0,
      freeUsesRemaining,
      usedCount,
    };
  }

  const currentCoins = profile?.hagguCoins || 0;
  if (currentCoins >= cost) {
    return {
      allowed: true,
      isFree: false,
      cost,
      freeUsesRemaining: 0,
      usedCount,
    };
  }

  return {
    allowed: false,
    isFree: false,
    cost,
    freeUsesRemaining: 0,
    usedCount,
    message: `You have used your 5 free AI Mock Tests. Additional mock tests cost 10 🐵 Coins (Your balance: ${currentCoins}). Get secret redeem codes on our Practice Wallah WhatsApp channel or spin the Daily Wheel in Daily Rewards!`,
  };
}

/**
 * Checks if the user can use AI Descriptive Room.
 * First 5 uses are completely free.
 * 6th use onward requires 50 Haggu Coins.
 */
export function checkDescriptiveRoomAccess(profile: StudentProfile | null): {
  allowed: boolean;
  isFree: boolean;
  cost: number;
  freeUsesRemaining: number;
  usedCount: number;
  message?: string;
} {
  const usedCount = profile?.aiUsageStats?.descriptiveRoomCount || 0;
  const freeLimit = AI_FEATURE_COSTS.descriptiveRoomFreeLimit;
  const cost = AI_FEATURE_COSTS.descriptiveRoomCostAfterLimit;
  const freeUsesRemaining = Math.max(0, freeLimit - usedCount);

  if (usedCount < freeLimit) {
    return {
      allowed: true,
      isFree: true,
      cost: 0,
      freeUsesRemaining,
      usedCount,
    };
  }

  const currentCoins = profile?.hagguCoins || 0;
  if (currentCoins >= cost) {
    return {
      allowed: true,
      isFree: false,
      cost,
      freeUsesRemaining: 0,
      usedCount,
    };
  }

  return {
    allowed: false,
    isFree: false,
    cost,
    freeUsesRemaining: 0,
    usedCount,
    message: `You have used your 5 free AI Descriptive Room questions. Additional questions cost 10 🐵 Coins (Your balance: ${currentCoins}). Get secret redeem codes on our Practice Wallah WhatsApp channel or complete Daily Targets!`,
  };
}

/**
 * Check and deduct coins for costly AI features
 */
export function checkGenericAICost(
  profile: StudentProfile | null,
  featureCost: number,
  featureName: string
): {
  allowed: boolean;
  cost: number;
  currentCoins: number;
  message?: string;
} {
  const currentCoins = profile?.hagguCoins || 0;
  if (currentCoins >= featureCost) {
    return {
      allowed: true,
      cost: featureCost,
      currentCoins,
    };
  }

  return {
    allowed: false,
    cost: featureCost,
    currentCoins,
    message: `${featureName} requires ${featureCost} 🐵 Coins. Your balance: ${currentCoins} coins. Get secret redeem codes on our Practice Wallah WhatsApp channel!`,
  };
}
