import { playSound } from "./audio";

export const awardXP = (amount: number) => {
  let multiplier = 1;
  try {
    const savedStr = localStorage.getItem("practice_wallah_app_state_v1");
    if (savedStr) {
      const parsed = JSON.parse(savedStr);
      const activeBoosters = parsed?.profile?.inventory?.activeBoosters || [];
      const now = Date.now();
      const xpBooster = activeBoosters.find((b: any) => b.id === "xp_turbo_2x" && b.expiresAt > now);
      if (xpBooster) {
        multiplier = xpBooster.multiplier || 2;
      }
    }
  } catch {}

  const finalAmount = Math.round(amount * multiplier);
  window.dispatchEvent(new CustomEvent('awardXP', { detail: { amount: finalAmount, originalAmount: amount, multiplier } }));
};

export const awardHagguCoins = (amount: number) => {
  let multiplier = 1;
  try {
    const savedStr = localStorage.getItem("practice_wallah_app_state_v1");
    if (savedStr) {
      const parsed = JSON.parse(savedStr);
      const activeBoosters = parsed?.profile?.inventory?.activeBoosters || [];
      const now = Date.now();
      const coinBooster = activeBoosters.find((b: any) => b.id === "coin_magnet" && b.expiresAt > now);
      if (coinBooster) {
        multiplier = coinBooster.multiplier || 1.5;
      }
    }
  } catch {}

  const finalAmount = Math.max(1, Math.round(amount * multiplier));
  window.dispatchEvent(new CustomEvent('awardHagguCoins', { detail: { amount: finalAmount, originalAmount: amount, multiplier } }));
};

