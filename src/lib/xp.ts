import { playSound } from "./audio";

export const awardXP = (amount: number) => {
  window.dispatchEvent(new CustomEvent('awardXP', { detail: { amount } }));
};

export const awardHagguCoins = (amount: number) => {
  window.dispatchEvent(new CustomEvent('awardHagguCoins', { detail: { amount } }));
};
