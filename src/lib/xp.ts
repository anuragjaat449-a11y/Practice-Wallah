import { playSound } from "./audio";

export const awardXP = (amount: number) => {
  try {
    const pStr = sessionStorage.getItem("pv_profile");
    if (pStr) {
      const p = JSON.parse(pStr);
      const oldLevel = p.level || 1;
      p.xp = (p.xp || 0) + amount;
      p.level = Math.floor(p.xp / 500) + 1;
      
      sessionStorage.setItem("pv_profile", JSON.stringify(p));
      window.dispatchEvent(new Event('profileUpdated'));

      if (p.level > oldLevel) {
        playSound("levelUp");
      }
    }
  } catch (e) {}
};
