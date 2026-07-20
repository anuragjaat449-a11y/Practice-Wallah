import React from "react";
import { Compass, CheckSquare, Target } from "lucide-react";

export const PacingView: React.FC = () => {
  const months = [
    {
      month: "July",
      phase: "Foundation Stage",
      chapters: { physics: 2, chem: 2, math: 2 },
      tip: "Establish a strict daily routine. Master basic Coulomb laws, solid structures, and relation functions.",
      badge: "Core Basics"
    },
    {
      month: "August",
      phase: "Ramp-Up",
      chapters: { physics: 3, chem: 2, math: 2 },
      tip: "Increase problem counts. Dive deep into calculus rules, kinematics, and organic reactions.",
      badge: "Heavy Drilling"
    },
    {
      month: "September",
      phase: "Mid-Term Execution",
      chapters: { physics: 3, chem: 3, math: 3 },
      tip: "Start logging mistakes rigorously. Revise formulas on Sundays to prevent forgetting curves.",
      badge: "Mid Term Check"
    },
    {
      month: "October",
      phase: "High-Peak Practice",
      chapters: { physics: 3, chem: 2, math: 3 },
      tip: "Attempt active recall using Flashcards. Integrate Formula Vault sheets directly into mock test reviews.",
      badge: "Deep Recall"
    },
    {
      month: "November",
      phase: "Syllabus Finish Line",
      chapters: { physics: 2, chem: 2, math: 2 },
      tip: "Attempt full-length sample question papers. Focus primarily on timing and section priorities.",
      badge: "Syllabus Wrap"
    },
    {
      month: "December",
      phase: "Mock Testing & Review",
      chapters: { physics: "Full", chem: "Full", math: "Full" },
      tip: "Revise entire syllabus using boards mock test generators. Tackle unresolved errors in the Error Log.",
      badge: "Boards Check"
    }
  ];

  return (
    <div className="rounded-3xl border border-emerald-border/40 bg-emerald-deep/60 p-6 shadow-premium backdrop-blur-md space-y-6">
      
      <div className="flex items-center gap-2 border-b border-white/5 pb-4">
        <Compass className="h-6 w-6 text-emerald-neon animate-spin" style={{ animationDuration: "12s" }} />
        <div>
          <h3 className="text-2xl font-black font-display text-white">Monthly Academic Pacing Roadmap</h3>
          <p className="text-sm text-[#91ab9d]">
            A structured guideline checklist to ensure seamless syllabus wrap-ups
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {months.map((m) => (
          <div
            key={m.month}
            className="rounded-2xl border border-emerald-border/10 bg-white/5 p-5 space-y-4 hover:border-emerald-neon/20 transition-all duration-300 flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex justify-between items-start">
                <span className="text-2xl font-black font-display text-white">{m.month}</span>
                <span className="inline-flex items-center rounded-full bg-emerald-neon/15 px-2.5 py-0.5 text-[10px] font-black text-emerald-neon uppercase tracking-wider">
                  {m.badge}
                </span>
              </div>

              <div>
                <p className="text-xs font-black uppercase text-[#91ab9d] tracking-widest">{m.phase}</p>
                <p className="text-xs text-[#91ab9d] leading-relaxed mt-1">{m.tip}</p>
              </div>
            </div>

            <div className="pt-3 border-t border-white/5 space-y-2">
              <p className="text-[10px] uppercase font-black tracking-widest text-[#91ab9d]/70 flex items-center gap-1">
                <Target className="h-3 w-3 text-emerald-neon" /> Chapters to Finish:
              </p>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="bg-white/5 p-1.5 rounded-lg">
                  <span className="block font-bold text-white">{m.chapters.physics}</span>
                  <span className="text-[9px] text-[#91ab9d]/80 uppercase font-black">Physics</span>
                </div>
                <div className="bg-white/5 p-1.5 rounded-lg">
                  <span className="block font-bold text-white">{m.chapters.chem}</span>
                  <span className="text-[9px] text-[#91ab9d]/80 uppercase font-black">Chem</span>
                </div>
                <div className="bg-white/5 p-1.5 rounded-lg">
                  <span className="block font-bold text-white">{m.chapters.math}</span>
                  <span className="text-[9px] text-[#91ab9d]/80 uppercase font-black">Math</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
};
