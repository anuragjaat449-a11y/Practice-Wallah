import React, { useState } from "react";
import { TestRecord, Subject } from "../types";
import { Trash2, Search, Filter } from "lucide-react";

interface ResultsViewProps {
  testHistory: TestRecord[];
  subjects: Subject[];
  onClearHistory: () => void;
}

export function ResultsView({ testHistory, subjects, onClearHistory }: ResultsViewProps) {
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
        <div className="col-span-1 md:col-span-3 rounded-3xl border border-emerald-border/40 bg-emerald-deep/60 p-6 shadow-premium backdrop-blur-md">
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
              <div className="w-px h-10 bg-emerald-border/20"></div>
              <div className="text-right">
                <p className="text-xs text-[#91ab9d] font-bold">Avg Score</p>
                <p className={`text-3xl font-black ${averageScore >= 70 ? 'text-emerald-neon' : 'text-red-400'}`}>
                  {averageScore}%
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="col-span-1 md:col-span-3 rounded-3xl border border-emerald-border/40 bg-emerald-deep/60 p-6 shadow-premium backdrop-blur-md space-y-6">
          <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
            <div className="flex flex-1 w-full relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#91ab9d]" />
              <input
                type="text"
                placeholder="Search chapters or topics..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full h-10 pl-10 pr-4 rounded-xl border border-emerald-border/20 bg-emerald-dark/50 text-sm text-white placeholder-[#91ab9d] focus:outline-none focus:border-emerald-neon/50"
              />
            </div>
            
            <div className="flex items-center gap-3 w-full md:w-auto">
              <div className="relative flex-1 md:w-48">
                <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#91ab9d]" />
                <select
                  value={filterSubject}
                  onChange={(e) => setFilterSubject(e.target.value)}
                  className="w-full h-10 pl-10 pr-4 appearance-none rounded-xl border border-emerald-border/20 bg-emerald-dark/50 text-sm text-white font-bold focus:outline-none focus:border-emerald-neon/50 cursor-pointer"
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
                  className="h-10 px-4 rounded-xl border border-red-500/20 bg-red-500/10 text-xs font-black text-red-400 hover:bg-red-500/20 transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Trash2 className="w-4 h-4" /> Clear All
                </button>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-emerald-border/20 text-xs text-[#91ab9d] font-bold uppercase tracking-wider">
                  <th className="pb-3 pl-2">Subject</th>
                  <th className="pb-3">Topic / Chapter</th>
                  <th className="pb-3">Score</th>
                  <th className="pb-3 text-right pr-2">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-border/10">
                {filteredHistory.length > 0 ? (
                  filteredHistory.map((record) => {
                    const subObj = subjects.find(s => s.id === record.subject);
                    const isPassed = record.score >= 70;
                    return (
                      <tr key={record.id} className="hover:bg-white/5 transition-colors group">
                        <td className="py-4 pl-2">
                          <div className="flex items-center gap-2">
                            <span className="w-8 h-8 rounded-lg flex items-center justify-center font-black text-xs bg-emerald-dark border border-emerald-border/20 text-white shadow-sm">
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
                            isPassed ? "bg-emerald-neon/15 text-emerald-neon" : "bg-red-500/15 text-red-400"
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
