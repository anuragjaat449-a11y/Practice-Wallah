import React, { useState, useEffect } from "react";
import { Subject } from "../types";
import { Sparkles, Trophy, ListChecks, HelpCircle, FileSpreadsheet, Percent, Target, AlertTriangle, BookOpen } from "lucide-react";

interface BlueprintViewProps {
  subjects: Subject[];
  board: string;
  classLevel: string;
}

interface UnitBlueprint {
  unitName: string;
  weightMarks: number;
  chapterList: string[];
  highYieldTopics: string[];
  expectedQuestionTypes: string;
}

interface BlueprintData {
  subject: string;
  unitBreakdown: UnitBlueprint[];
  examinerAdvice: string;
}

export const BlueprintView: React.FC<BlueprintViewProps> = ({
  subjects,
  board,
  classLevel,
}) => {
  const [selectedSub, setSelectedSub] = useState(subjects[0]?.id || "physics");
  const [isLoading, setIsLoading] = useState(false);
  const [blueprint, setBlueprint] = useState<BlueprintData | null>(null);

  const handleSubjectChange = (subId: string) => {
    setSelectedSub(subId);
    setBlueprint(null);
  };

  const fetchBlueprint = async () => {
    setIsLoading(true);
    setBlueprint(null);

    const subName = subjects.find((s) => s.id === selectedSub)?.name || "Science";

    try {
      const response = await fetch("/api/gemini/blueprint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: subName,
          board: board || "CBSE",
          classLevel: classLevel || "12",
        }),
      });

      if (!response.ok) throw new Error("Failed to load blueprint.");
      const data = await response.json();
      setBlueprint(data);
    } catch (err) {
      console.error(err);
      alert("Failed to curate official board blueprint. Please try again!");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBlueprint();
  }, [selectedSub]);

  // Static/Fallback local weight data in case the model is loading or user wants quick toggling
  const FALLBACK_WEIGHTS: Record<string, Array<{ unit: string; marks: number }>> = {
    physics: [
      { unit: "Electrostatics", marks: 16 },
      { unit: "Current Electricity", marks: 7 },
      { unit: "Magnetic Effects & Magnetism", marks: 17 },
      { unit: "Electromagnetic Induction & AC", marks: 8 },
      { unit: "Electromagnetic Waves", marks: 3 },
      { unit: "Optics (Ray & Wave)", marks: 18 },
      { unit: "Dual Nature of Matter", marks: 6 },
      { unit: "Atoms & Nuclei", marks: 7 },
      { unit: "Electronic Devices", marks: 7 },
    ],
    chemistry: [
      { unit: "Solutions", marks: 7 },
      { unit: "Electrochemistry", marks: 9 },
      { unit: "Chemical Kinetics", marks: 7 },
      { unit: "d and f-Block Elements", marks: 7 },
      { unit: "Coordination Compounds", marks: 7 },
      { unit: "Haloalkanes & Haloarenes", marks: 6 },
      { unit: "Alcohols, Phenols & Ethers", marks: 6 },
      { unit: "Aldehydes, Ketones & Carboxylic acids", marks: 8 },
      { unit: "Amines", marks: 6 },
      { unit: "Biomolecules", marks: 7 },
    ],
    math: [
      { unit: "Relations & Functions", marks: 8 },
      { unit: "Algebra (Matrices & Det)", marks: 10 },
      { unit: "Calculus (Diff & Integral)", marks: 35 },
      { unit: "Vectors & 3-D Geometry", marks: 14 },
      { unit: "Linear Programming", marks: 5 },
      { unit: "Probability", marks: 8 },
    ],
  };

  const fallbackSubjectWeights = FALLBACK_WEIGHTS[selectedSub] || [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* Left side: Subject Picker and Fallback static Weight distribution */}
      <div className="lg:col-span-4 space-y-6">
        
        {/* Selector Card */}
        <div className="rounded-3xl border border-emerald-border/40 bg-emerald-deep/60 p-6 shadow-premium backdrop-blur-md space-y-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-neon/15 px-3 py-1 text-xs font-black text-emerald-neon uppercase tracking-wider">
              📊 Board Exam weightage maps
            </span>
            <h3 className="text-xl font-black font-display text-white mt-1">
              Syllabus Blueprint
            </h3>
            <p className="text-xs text-[#91ab9d]">
              Review the official curriculum blueprints and marks weightage allocations. Align study hours with exam score density!
            </p>
          </div>

          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-[10px] font-extrabold text-[#91ab9d] uppercase">Target Subject</label>
              <select
                value={selectedSub}
                onChange={(e) => handleSubjectChange(e.target.value)}
                className="h-11 w-full rounded-xl border border-emerald-border/20 bg-[#07120f] px-3 text-sm text-white focus:border-emerald-neon focus:outline-none"
              >
                {subjects.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            onClick={fetchBlueprint}
            disabled={isLoading}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#07120f] border border-emerald-border/30 text-sm font-black text-white hover:bg-white/5 transition-colors cursor-pointer"
          >
            <Sparkles className="h-5 w-5 text-emerald-neon" />
            {isLoading ? "Fetching blueprint..." : "Force Reload Board Weights"}
          </button>
        </div>

        {/* Fallback weights display */}
        {fallbackSubjectWeights.length > 0 && (
          <div className="rounded-3xl border border-emerald-border/20 bg-[#0c1c18]/40 p-5 space-y-4">
            <h4 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1">
              <Percent className="h-4 w-4 text-emerald-neon" /> Classic Unit Marks Weightage
            </h4>

            <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
              {fallbackSubjectWeights.map((w, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5 text-xs text-white">
                  <div className="space-y-0.5">
                    <p className="font-bold leading-tight">{w.unit}</p>
                    <p className="text-[10px] text-[#91ab9d]">Class {classLevel} {board}</p>
                  </div>
                  <span className="font-mono text-xs font-black text-emerald-neon bg-emerald-neon/15 border border-emerald-neon/20 px-2.5 py-1 rounded-lg shrink-0">
                    {w.marks} Marks
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* Right side: Complete Curriculum Plan */}
      <div className="lg:col-span-8 space-y-6">
        
        {/* Loading Spinner */}
        {isLoading && (
          <div className="rounded-3xl border border-emerald-border/30 bg-white/5 p-20 text-center flex flex-col items-center justify-center space-y-4">
            <div className="animate-spin h-10 w-10 border-2 border-emerald-neon border-t-transparent rounded-full" />
            <div className="space-y-1 max-w-sm">
              <p className="text-base font-bold text-white">Curating complete syllabus analysis...</p>
              <p className="text-xs text-[#91ab9d]">
                Organizing high-scoring units, examiners' frequent questions types, and scoring methodologies.
              </p>
            </div>
          </div>
        )}

        {/* Blueprint content card */}
        {blueprint && !isLoading && (
          <div className="space-y-6 animate-[pop_0.24s_ease_both]">
            
            {/* Subject details */}
            <div className="rounded-3xl border border-emerald-border/40 bg-[#0c1c18] p-6 shadow-premium space-y-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-neon/15 px-2.5 py-0.5 text-xs font-black text-emerald-neon uppercase tracking-wider">
                Class {classLevel} {board} Blueprint Map
              </span>
              <h2 className="text-2xl md:text-3xl font-black font-display text-white">
                {blueprint.subject} Syllabus Weights
              </h2>
              <div className="rounded-2xl border border-white/5 bg-white/5 p-4 flex gap-3">
                <AlertTriangle className="h-5 w-5 text-emerald-neon shrink-0 mt-0.5" />
                <p className="text-xs md:text-sm text-[#91ab9d] leading-relaxed">
                  <strong>Preparation Strategy:</strong> Prioritize units with high score concentration (15+ marks) first. Maintain error logs for MCQ patterns and practice 5-mark subjective responses in parallel.
                </p>
              </div>
            </div>

            {/* Units Layout Map */}
            <div className="space-y-4">
              <h3 className="text-lg font-black font-display text-white flex items-center gap-1.5">
                <FileSpreadsheet className="h-5 w-5 text-emerald-neon" /> Syllabus Unit Matrix Breakdown
              </h3>

              <div className="grid grid-cols-1 gap-4">
                {blueprint.unitBreakdown.map((unit, uIdx) => (
                  <div key={uIdx} className="rounded-3xl border border-emerald-border/20 bg-emerald-deep/40 p-6 space-y-4">
                    
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-white/5 pb-3">
                      <div>
                        <span className="text-[10px] font-black text-[#91ab9d] uppercase tracking-widest block">Unit {uIdx + 1}</span>
                        <h4 className="text-lg font-bold text-white leading-tight mt-0.5">{unit.unitName}</h4>
                      </div>
                      <div className="inline-flex items-center gap-1 bg-emerald-neon/10 border border-emerald-neon/20 rounded-xl px-3 py-1.5">
                        <Percent className="h-4 w-4 text-emerald-neon" />
                        <span className="font-mono text-sm font-black text-emerald-neon">{unit.weightMarks} Marks</span>
                      </div>
                    </div>

                    {/* Chapters inside this unit */}
                    <div className="space-y-1">
                      <span className="text-[10px] font-extrabold uppercase text-[#91ab9d] tracking-wider block">Chapters Covered:</span>
                      <div className="flex flex-wrap gap-1.5">
                        {unit.chapterList.map((ch, cIdx) => (
                          <span key={cIdx} className="rounded-lg bg-[#07120f] border border-white/5 px-2.5 py-1 text-xs text-white">
                            {ch}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Expected question distributions and High-Yield Topics */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                      
                      <div className="rounded-2xl bg-[#07120f] border border-white/5 p-4 space-y-2">
                        <span className="text-[10px] font-extrabold uppercase text-emerald-neon tracking-wider flex items-center gap-1">
                          <Target className="h-3.5 w-3.5" /> Expected Paper Layout:
                        </span>
                        <p className="text-xs text-white font-semibold leading-relaxed">
                          {unit.expectedQuestionTypes}
                        </p>
                      </div>

                      <div className="rounded-2xl bg-[#07120f] border border-white/5 p-4 space-y-2">
                        <span className="text-[10px] font-extrabold uppercase text-violet-400 tracking-wider flex items-center gap-1">
                          <ListChecks className="h-3.5 w-3.5" /> High-Yield Concepts (Examiner Favorites):
                        </span>
                        <ul className="list-disc pl-4 space-y-1 text-xs text-[#91ab9d]">
                          {unit.highYieldTopics.map((topic, tIdx) => (
                            <li key={tIdx} className="leading-tight">{topic}</li>
                          ))}
                        </ul>
                      </div>

                    </div>

                  </div>
                ))}
              </div>
            </div>

            {/* AI Examiner Advice Sheet */}
            <div className="rounded-3xl border border-emerald-border/20 bg-[#07120f] p-6 space-y-3">
              <h4 className="text-base font-black font-display text-white flex items-center gap-1.5">
                <Trophy className="h-5 w-5 text-emerald-neon animate-bounce" />
                Curriculum Planner Strategy to Score 100%
              </h4>
              <p className="text-xs md:text-sm text-[#91ab9d] leading-relaxed whitespace-pre-wrap select-text">
                {blueprint.examinerAdvice}
              </p>
            </div>

          </div>
        )}

        {/* Empty placeholder */}
        {!blueprint && !isLoading && (
          <div className="rounded-3xl border border-dashed border-emerald-border/20 p-20 text-center space-y-3">
            <BookOpen className="h-10 w-10 text-emerald-neon/60 mx-auto" />
            <p className="text-base font-bold text-white">No Blueprint Loaded Yet</p>
            <p className="text-xs text-[#91ab9d] max-w-sm mx-auto">
              Select your study target from the left dropdown. Gemini will connect to live syllabus boards metrics to generate a custom scoring blueprint!
            </p>
          </div>
        )}

      </div>

    </div>
  );
};
