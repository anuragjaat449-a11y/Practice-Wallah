import React, { useState } from "react";
import { TestRecord, Subject } from "../types";
import { Trash2, Search, Filter } from "lucide-react";

import { StudentProfile } from "../types";
interface ResultsViewProps {
  profile?: StudentProfile;
  testHistory: TestRecord[];
  subjects: Subject[];
  onClearHistory: () => void;
}

export function ResultsView({ profile, testHistory, subjects, onClearHistory }: ResultsViewProps) {

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isCooldown, setIsCooldown] = useState(false);
  const triggerCooldown = () => {
    setIsCooldown(true);
    setTimeout(() => setIsCooldown(false), 5000);
  };
  const [analysisReport, setAnalysisReport] = useState<any>(null);

  const handleDeepAnalyze = async () => {
    setIsAnalyzing(true);
    setAnalysisReport(null);
    try {
      const response = await fetch("/api/gemini/analyze-results", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          testHistory,
          classLevel: profile?.classLevel || "12",
          stream: profile?.stream || "General"
        }),
      });
      if (!response.ok) throw new Error("Failed to analyze.");
      const data = await response.json();
      setAnalysisReport(data);
    } catch (err) {
      console.error(err);
      alert("Failed to analyze results.");
    } finally {
      setIsAnalyzing(false);
      triggerCooldown();
    }
  };

  const [searchTerm, setSearchTerm] = useState("");
  const [filterSubject, setFilterSubject] = useState<string>("all");

  const filteredHistory = testHistory.filter((record) => {
    const matchesSearch = record.chapter?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          record.questionText?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSubject = filterSubject === "all" || record.subject === filterSubject;
    return matchesSearch && matchesSubject;
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const averageScore = testHistory.length > 0 
    ? Math.round(testHistory.reduce((acc, curr) => acc + curr.score, 0) / testHistory.length) 
    : 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

      {analysisReport && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in slide-in-from-bottom-4">
          <div className="col-span-1 md:col-span-2 rounded-3xl border border-blue-500/30 bg-blue-500/10 p-6 space-y-2">
            <h3 className="text-lg font-black text-blue-400 uppercase">Overall Remarks</h3>
            <p className="text-sm text-white leading-relaxed">{analysisReport.overallRemarks}</p>
          </div>
          <div className="rounded-3xl border border-emerald-500/30 bg-emerald-500/10 p-6 space-y-4">
            <h3 className="text-lg font-black text-emerald-400 uppercase">Strengths</h3>
            <ul className="space-y-2">
              {analysisReport.strengths.map((str: string, i: number) => (
                <li key={i} className="text-sm text-emerald-100 flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">•</span>
                  {str}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-3xl border border-red-500/30 bg-red-500/10 p-6 space-y-4">
            <h3 className="text-lg font-black text-red-400 uppercase">Weaknesses</h3>
            <ul className="space-y-2">
              {analysisReport.weaknesses.map((wk: string, i: number) => (
                <li key={i} className="text-sm text-red-100 flex items-start gap-2">
                  <span className="text-red-400 font-bold">•</span>
                  {wk}
                </li>
              ))}
            </ul>
          </div>
          <div className="col-span-1 md:col-span-2 rounded-3xl border border-amber-500/30 bg-amber-500/10 p-6 space-y-4">
            <h3 className="text-lg font-black text-amber-400 uppercase">Actionable Advice</h3>
            <ul className="space-y-2">
              {analysisReport.actionableAdvice.map((adv: string, i: number) => (
                <li key={i} className="text-sm text-amber-100 flex items-start gap-2">
                  <span className="text-amber-400 font-bold">•</span>
                  {adv}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

        <div className="col-span-1 md:col-span-3 rounded-3xl border border-white/20 bg-slate-900/60 p-6 shadow-float backdrop-blur-md">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-black font-display text-white">Results Store</h2>
              <p className="text-sm text-[#91ab9d]">Your complete exam-prep history and analytics</p>
            </div>
            
            <div className="flex items-center gap-6">
              <div className="text-right">
                <p className="text-xs text-[#91ab9d] font-bold">Total Tests</p>
                <p className="text-3xl font-black text-white">{testHistory.length}</p>
              </div>
              <div className="w-px h-10 bg-white/10"></div>
              {testHistory.length > 0 && (
                <button
                  onClick={handleDeepAnalyze}
                  disabled={isAnalyzing || isCooldown}
                  className="h-10 px-4 rounded-xl bg-blue-500 text-xs font-black text-blue-950 hover:bg-blue-400 transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap disabled:opacity-50"
                >
                  {isAnalyzing ? "Analyzing..." : isCooldown ? "Wait (5s)..." : "Deep Analyze"}
                </button>
              )}
              <div className="w-px h-10 bg-white/10"></div>
              <div className="text-right">
                <p className="text-xs text-[#91ab9d] font-bold">Avg Score</p>
                <p className={`text-3xl font-black ${averageScore >= 70 ? 'text-blue-400' : 'text-red-400'}`}>
                  {averageScore}%
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="col-span-1 md:col-span-3 rounded-3xl border border-white/20 bg-slate-900/60 p-6 shadow-float backdrop-blur-md space-y-6">
          <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
            <div className="flex flex-1 w-full relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#91ab9d]" />
              <input
                type="text"
                placeholder="Search chapters or topics..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full h-10 pl-10 pr-4 rounded-xl border border-white/10 bg-slate-800/50 text-sm text-white placeholder-[#91ab9d] focus:outline-none focus:border-emerald-neon/50"
              />
            </div>
            
            <div className="flex items-center gap-3 w-full md:w-auto">
              <div className="relative flex-1 md:w-48">
                <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#91ab9d]" />
                <select
                  value={filterSubject}
                  onChange={(e) => setFilterSubject(e.target.value)}
                  className="w-full h-10 pl-10 pr-4 appearance-none rounded-xl border border-white/10 bg-slate-800/50 text-sm text-white font-bold focus:outline-none focus:border-emerald-neon/50 cursor-pointer"
                >
                  <option value="all">All Subjects</option>
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
              
              {testHistory.length > 0 && (
                <button
                  onClick={onClearHistory}
                  className="h-10 px-4 rounded-xl border border-red-500/20 bg-red-500/10 text-xs font-black text-red-400 hover:bg-red-500/20 transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap active:scale-95 transition-transform"
                >
                  <Trash2 className="w-4 h-4" /> Clear All
                </button>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-xs text-[#91ab9d] font-bold uppercase tracking-wider">
                  <th className="pb-3 pl-2">Subject</th>
                  <th className="pb-3">Topic / Chapter</th>
                  <th className="pb-3">Score</th>
                  <th className="pb-3 text-right pr-2">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredHistory.length > 0 ? (
                  filteredHistory.map((record) => {
                    const subObj = subjects.find(s => s.id === record.subject);
                    const isPassed = record.score >= 70;
                    return (
                      <tr key={record.id} className="hover:bg-white/5 transition-colors group">
                        <td className="py-4 pl-2">
                          <div className="flex items-center gap-2">
                            <span className="w-8 h-8 rounded-lg flex items-center justify-center font-black text-xs bg-slate-800 border border-white/10 text-white shadow-sm">
                              {subObj?.code || "Q"}
                            </span>
                            <span className="font-bold text-white text-sm">{subObj?.name || record.subject}</span>
                          </div>
                        </td>
                        <td className="py-4">
                          <p className="font-bold text-white text-sm">
                            {record.chapter || "Mixed Test"}
                          </p>
                          <p className="text-xs text-[#91ab9d] truncate max-w-md">
                            {record.questionText || "Standard mock practice"}
                          </p>
                        </td>
                        <td className="py-4">
                          <span className={`inline-flex items-center justify-center rounded-lg h-7 px-3 text-xs font-black uppercase ${
                            isPassed ? "bg-blue-600/10 text-blue-400" : "bg-red-500/15 text-red-400"
                          }`}>
                            {record.score}%
                          </span>
                        </td>
                        <td className="py-4 text-right pr-2 text-xs font-mono text-[#91ab9d]">
                          {new Date(record.date).toLocaleDateString()}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={4} className="py-12 text-center text-sm text-[#91ab9d]">
                      No results found matching your criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
