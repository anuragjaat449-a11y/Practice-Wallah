import React, { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, Flame, Heart, Zap, Terminal, Sun, Star } from "lucide-react";

interface ExtremeThemeFXProps {
  theme?: string;
}

export const ExtremeThemeFX: React.FC<ExtremeThemeFXProps> = ({ theme = "dark" }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    // Particle engines depending on active theme
    interface Particle {
      x: number;
      y: number;
      size: number;
      speedX: number;
      speedY: number;
      color: string;
      alpha: number;
      maxAlpha: number;
      angle?: number;
      spin?: number;
      decay?: number;
      char?: string;
    }

    const particles: Particle[] = [];
    const matrixChars = "010101XYZΩαβγδεPW0123456789MATHPHYCHEM";

    // Setup initial count
    const count =
      theme === "anime" ? 45 :
      theme === "diwali" ? 60 :
      theme === "rakshabandhan" ? 40 :
      theme === "matrix" ? 70 :
      theme === "synthwave" ? 35 :
      theme === "hologram" ? 50 : 25;

    for (let i = 0; i < count; i++) {
      resetParticle(i, true);
    }

    function resetParticle(index: number, initial = false) {
      if (theme === "anime") {
        // Sakura petals & floating ki sparks
        const isPetal = Math.random() > 0.3;
        particles[index] = {
          x: Math.random() * width,
          y: initial ? Math.random() * height : -20,
          size: isPetal ? Math.random() * 8 + 6 : Math.random() * 4 + 2,
          speedX: Math.sin(Math.random() * Math.PI) * 1.5 + (Math.random() * 0.8 - 0.2),
          speedY: Math.random() * 1.8 + 1,
          color: isPetal ? (Math.random() > 0.5 ? "#f472b6" : "#fb7185") : "#38bdf8",
          alpha: Math.random() * 0.6 + 0.3,
          maxAlpha: 0.8,
          angle: Math.random() * 360,
          spin: (Math.random() - 0.5) * 2,
        };
      } else if (theme === "diwali") {
        // Diya sparklers, firework embers, golden glitter
        const isSpark = Math.random() > 0.4;
        particles[index] = {
          x: Math.random() * width,
          y: initial ? Math.random() * height : height + 10,
          size: isSpark ? Math.random() * 3.5 + 1.5 : Math.random() * 6 + 3,
          speedX: (Math.random() - 0.5) * 1.8,
          speedY: -(Math.random() * 2.2 + 0.8), // rises up like sparks
          color: isSpark
            ? Math.random() > 0.6 ? "#fbbf24" : Math.random() > 0.3 ? "#f97316" : "#ef4444"
            : "#fde047",
          alpha: Math.random() * 0.8 + 0.2,
          maxAlpha: 0.9,
          decay: Math.random() * 0.005 + 0.002,
        };
      } else if (theme === "rakshabandhan") {
        // Auspicious golden threads, vermilion red & saffron particles
        particles[index] = {
          x: Math.random() * width,
          y: initial ? Math.random() * height : Math.random() * height,
          size: Math.random() * 4 + 2,
          speedX: (Math.random() - 0.5) * 0.8,
          speedY: (Math.random() - 0.5) * 0.8,
          color: Math.random() > 0.6 ? "#e11d48" : Math.random() > 0.3 ? "#f59e0b" : "#fbbf24",
          alpha: Math.random() * 0.7 + 0.2,
          maxAlpha: 0.85,
          angle: Math.random() * 360,
          spin: (Math.random() - 0.5) * 1.5,
        };
      } else if (theme === "matrix") {
        // Digital Rain
        particles[index] = {
          x: Math.floor(Math.random() * (width / 20)) * 20,
          y: initial ? Math.random() * height : -20,
          size: 14,
          speedX: 0,
          speedY: Math.random() * 4 + 3,
          color: Math.random() > 0.8 ? "#86efac" : "#22c55e",
          alpha: Math.random() * 0.8 + 0.2,
          maxAlpha: 0.9,
          char: matrixChars[Math.floor(Math.random() * matrixChars.length)],
        };
      } else if (theme === "synthwave") {
        // Neon grid stars / sunset dust
        particles[index] = {
          x: Math.random() * width,
          y: initial ? Math.random() * height : height + 10,
          size: Math.random() * 3 + 1,
          speedX: (Math.random() - 0.5) * 0.5,
          speedY: -(Math.random() * 1.2 + 0.3),
          color: Math.random() > 0.5 ? "#f43f5e" : "#06b6d4",
          alpha: Math.random() * 0.7 + 0.2,
          maxAlpha: 0.8,
        };
      } else if (theme === "hologram") {
        // Prismatic floaters
        particles[index] = {
          x: Math.random() * width,
          y: initial ? Math.random() * height : Math.random() * height,
          size: Math.random() * 5 + 2,
          speedX: (Math.random() - 0.5) * 0.6,
          speedY: (Math.random() - 0.5) * 0.6,
          color: Math.random() > 0.6 ? "#38bdf8" : Math.random() > 0.3 ? "#a855f7" : "#34d399",
          alpha: Math.random() * 0.5 + 0.2,
          maxAlpha: 0.7,
        };
      } else {
        // Subtle ambient stars
        particles[index] = {
          x: Math.random() * width,
          y: Math.random() * height,
          size: Math.random() * 2 + 0.5,
          speedX: (Math.random() - 0.5) * 0.2,
          speedY: (Math.random() - 0.5) * 0.2,
          color: "#94a3b8",
          alpha: Math.random() * 0.4 + 0.1,
          maxAlpha: 0.5,
        };
      }
    }

    let time = 0;
    const render = () => {
      time += 0.02;
      ctx.clearRect(0, 0, width, height);

      particles.forEach((p, idx) => {
        p.x += p.speedX;
        p.y += p.speedY;

        if (p.angle !== undefined && p.spin !== undefined) {
          p.angle += p.spin;
        }

        // Draw particle
        ctx.save();
        ctx.globalAlpha = p.alpha;

        if (theme === "matrix" && p.char) {
          ctx.fillStyle = p.color;
          ctx.font = "13px monospace";
          ctx.fillText(p.char, p.x, p.y);
          if (Math.random() > 0.95) {
            p.char = matrixChars[Math.floor(Math.random() * matrixChars.length)];
          }
        } else if (theme === "anime" && p.size > 5) {
          // Draw rotated Sakura petal
          ctx.translate(p.x, p.y);
          ctx.rotate((p.angle || 0) * (Math.PI / 180));
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (theme === "diwali") {
          // Glowing sparkler
          ctx.shadowBlur = 12;
          ctx.shadowColor = p.color;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();

        // Boundaries reset
        if (
          p.y > height + 20 ||
          p.y < -30 ||
          p.x > width + 20 ||
          p.x < -20
        ) {
          resetParticle(idx, false);
        }
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [theme]);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {/* Canvas for dynamic physical particles */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

      {/* Theme specific high-impact atmospheric overlays */}
      {theme === "anime" && (
        <>
          {/* Radial Saiyan Ki Aura Center */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(236,72,153,0.18),transparent_60%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(56,189,248,0.16),transparent_60%)]" />
          {/* Speedlines vignette */}
          <div className="absolute inset-0 bg-[repeating-linear-gradient(45deg,transparent,transparent_20px,rgba(244,114,182,0.03)_20px,rgba(244,114,182,0.03)_40px)] opacity-60" />
          {/* Top Banner Tag */}
          <div className="absolute top-2 right-4 flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-500/20 border border-pink-500/40 text-pink-300 text-[10px] font-black uppercase tracking-widest backdrop-blur-md animate-pulse">
            <Sparkles className="h-3 w-3 text-pink-400" />
            <span>SHONEN AURA ENGINE ACTIVE</span>
          </div>
        </>
      )}

      {theme === "diwali" && (
        <>
          {/* Golden Radiance & Diya Light Dome */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(245,158,11,0.22),transparent_70%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,rgba(239,68,68,0.2),transparent_70%)]" />
          {/* Festive Garland Rangoli Grid pattern overlay */}
          <div className="absolute inset-0 bg-[radial-gradient(rgba(251,191,36,0.08)_1px,transparent_1px)] [background-size:24px_24px] opacity-70" />
          <div className="absolute top-2 right-4 flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/25 border border-amber-400/50 text-amber-300 text-[10px] font-black uppercase tracking-widest backdrop-blur-md shadow-[0_0_15px_rgba(245,158,11,0.4)]">
            <Flame className="h-3 w-3 text-amber-400 animate-bounce" />
            <span>🪔 SHUBH DEEPAWALI EDITION</span>
          </div>
        </>
      )}

      {theme === "rakshabandhan" && (
        <>
          {/* Sacred Vermilion & Saffron Silk Glow */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(225,29,72,0.2),transparent_65%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_100%_100%,rgba(245,158,11,0.18),transparent_65%)]" />
          <div className="absolute inset-0 bg-[repeating-linear-gradient(135deg,rgba(225,29,72,0.02)_0px,rgba(225,29,72,0.02)_15px,rgba(245,158,11,0.03)_15px,rgba(245,158,11,0.03)_30px)]" />
          <div className="absolute top-2 right-4 flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/25 border border-rose-400/50 text-rose-200 text-[10px] font-black uppercase tracking-widest backdrop-blur-md shadow-[0_0_15px_rgba(225,29,72,0.3)]">
            <Heart className="h-3 w-3 text-rose-400" />
            <span>🧵 SACRED RAKSHA BANDHAN</span>
          </div>
        </>
      )}

      {theme === "matrix" && (
        <>
          {/* CRT Scanline and Phosphor Glow */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.4)_50%)] bg-[length:100%_4px] opacity-40" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(34,197,94,0.12),transparent_80%)]" />
          <div className="absolute top-2 right-4 flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10px] font-mono font-black uppercase tracking-widest backdrop-blur-md">
            <Terminal className="h-3 w-3 text-emerald-400" />
            <span>SYSTEM OVERRIDE: MATRIX CORE</span>
          </div>
        </>
      )}

      {theme === "synthwave" && (
        <>
          {/* Neon Sunset & Outrun Grid Horizon */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_100%,rgba(244,63,94,0.25),transparent_75%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(6,182,212,0.18),transparent_70%)]" />
          <div className="absolute bottom-0 inset-x-0 h-40 bg-[linear-gradient(to_bottom,transparent,rgba(244,63,94,0.15))] opacity-80" />
          <div className="absolute top-2 right-4 flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 text-[10px] font-black uppercase tracking-widest backdrop-blur-md">
            <Sun className="h-3 w-3 text-pink-400" />
            <span>SYNTHWAVE 80s RAD</span>
          </div>
        </>
      )}

      {theme === "hologram" && (
        <>
          {/* Prismatic iridescence */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(56,189,248,0.15),transparent_50%),radial-gradient(circle_at_70%_70%,rgba(168,85,247,0.15),transparent_50%)]" />
          <div className="absolute top-2 right-4 flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/20 border border-cyan-400/40 text-cyan-200 text-[10px] font-black uppercase tracking-widest backdrop-blur-md">
            <Zap className="h-3 w-3 text-cyan-400" />
            <span>QUANTUM PRISM HUD</span>
          </div>
        </>
      )}
    </div>
  );
};
