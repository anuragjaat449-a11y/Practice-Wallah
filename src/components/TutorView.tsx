import React, { useState, useRef, useEffect } from "react";
import { Subject, ChatMessage } from "../types";
import { MessageSquare, Sparkles, Send, Mic, AlertCircle, Bot, BookOpen, Save } from "lucide-react";

interface TutorViewProps {
  profile: { name: string; classLevel: string; board: string; stream: string };
  currentSubjectId: string;
  subjects: Subject[];
  chats: ChatMessage[];
  onSendMessage: (text: string, model: string) => Promise<void>;
  onTriggerPaidModelFlow: () => void;
  isLoading: boolean;
}

export const TutorView: React.FC<TutorViewProps> = ({
  profile,
  currentSubjectId,
  subjects,
  chats,
  onSendMessage,
  onTriggerPaidModelFlow,
  isLoading,
}) => {
  const [inputText, setInputText] = useState("");
  // Supported modes: low-latency (Fast), standard (Smart), deep-cheat (Reasoning)
  const [modelMode, setModelMode] = useState("gemini-3.5-flash");
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Manual doubt builder states
  const [showDoubtForm, setShowDoubtForm] = useState(false);
  const [manualQuestion, setManualQuestion] = useState("");
  const [manualSolution, setManualSolution] = useState("");

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chats, isLoading]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;

    const textToSend = inputText.trim();
    setInputText("");

    await onSendMessage(textToSend, modelMode);
  };

  const handlePromptClick = async (promptText: string) => {
    if (isLoading) return;
    await onSendMessage(promptText, modelMode);
  };

  const handleSaveManualDoubt = async () => {
    if (!manualQuestion.trim() || !manualSolution.trim()) {
      alert("Please enter both the question and the textbook solution!");
      return;
    }

    // Direct manual insertion: send the question, then send the textbook answer
    await onSendMessage(`[Doubt Logging] ${manualQuestion.trim()}`, modelMode);
    setTimeout(async () => {
      await onSendMessage(`[Correct Solution] ${manualSolution.trim()}`, modelMode);
    }, 200);

    setManualQuestion("");
    setManualSolution("");
    setShowDoubtForm(false);
    alert("Doubt with textbook solution has been logged and synced to your cloud account!");
  };

  // Web Speech recognition handler
  const [isRecording, setIsRecording] = useState(false);
  const handleVoiceInput = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser. Please type your query!");
      return;
    }

    const rec = new SpeechRecognition();
    rec.lang = "en-IN"; // Set to Indian English for natural pronunciation
    rec.onstart = () => {
      setIsRecording(true);
    };
    rec.onend = () => {
      setIsRecording(false);
    };
    rec.onerror = (e: any) => {
      console.error(e);
      setIsRecording(false);
    };
    rec.onresult = (e: any) => {
      const transcript = e.results[0][0].transcript;
      setInputText(transcript);
    };
    rec.start();
  };

  const activeSubName = subjects.find((s) => s.id === currentSubjectId)?.name || "General Study";

  const presetPrompts = [
    `Give me a study plan for ${activeSubName}`,
    `Explain the most important concept in ${activeSubName}`,
    `Create a 3-question revision checklist for my current chapter`,
    `Give me a funny mnemonic to remember hard formulas`
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* Left side: Scrollable Chat Box */}
      <div className="lg:col-span-8 flex flex-col h-[580px] rounded-3xl border border-emerald-border/40 bg-emerald-deep/60 shadow-premium backdrop-blur-md overflow-hidden">
        
        {/* Chat header with Model selection */}
        <div className="p-4 border-b border-white/5 bg-emerald-deep/80 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2">
            <Bot className="h-6 w-6 text-emerald-neon animate-pulse" />
            <div>
              <h3 className="font-bold font-display text-white text-base">PW active study tutor</h3>
              <p className="text-xs text-[#91ab9d]">
                Active for: Class {profile.classLevel} · {activeSubName}
              </p>
            </div>
          </div>

          {/* Model toggle selection */}
          <div className="flex items-center gap-1.5 bg-white/5 p-1 rounded-xl border border-white/10 self-start sm:self-center">
            {[
              { id: "gemini-3.1-flash-lite", label: "Quick Check" },
              { id: "gemini-3.5-flash", label: "Standard explanation" },
              { id: "gemini-3.1-pro-preview", label: "Cheat Sheet Mode" }
            ].map((m) => (
              <button
                key={m.id}
                onClick={() => setModelMode(m.id)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                  modelMode === m.id
                    ? "bg-emerald-neon text-emerald-950 font-black shadow-sm"
                    : "text-white/60 hover:text-white"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Message logs viewport */}
        <div className="flex-1 overflow-auto p-4 space-y-4">
          {chats.map((msg) => {
            const isMe = msg.role === "user";
            return (
              <div
                key={msg.id}
                className={`flex flex-col max-w-[80%] ${isMe ? "ml-auto items-end" : "mr-auto items-start"}`}
              >
                <div className={`rounded-2xl p-4 border text-sm leading-relaxed ${
                  isMe
                    ? "bg-emerald-neon border-emerald-neon text-emerald-950 font-medium rounded-tr-none shadow-sm"
                    : "bg-white/5 border-emerald-border/10 text-white rounded-tl-none"
                }`}>
                  <p className="whitespace-pre-line">{msg.text}</p>
                </div>
                <span className="text-[10px] text-[#91ab9d]/60 mt-1 px-1 font-mono">
                  {msg.timestamp}
                </span>
              </div>
            );
          })}

          {isLoading && (
            <div className="flex flex-col mr-auto items-start max-w-[80%] animate-pulse">
              <div className="rounded-2xl p-4 border border-emerald-border/10 bg-white/5 text-sm flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-neon animate-bounce" style={{ animationDelay: "0ms" }}></span>
                <span className="h-2 w-2 rounded-full bg-emerald-neon animate-bounce" style={{ animationDelay: "150ms" }}></span>
                <span className="h-2 w-2 rounded-full bg-emerald-neon animate-bounce" style={{ animationDelay: "300ms" }}></span>
                <span className="text-xs text-[#91ab9d] font-bold">PW Tutor is thinking...</span>
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Input Form footer */}
        <form onSubmit={handleSend} className="p-3 border-t border-white/5 bg-emerald-deep/80 flex gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Ask a doubt: explain a topic, write formulas, solve equations..."
            className="flex-1 h-11 rounded-xl border border-emerald-border/20 bg-[#07120f] px-3 text-sm text-white focus:border-emerald-neon focus:outline-none placeholder-white/30"
            disabled={isLoading}
            required
          />
          <button
            type="button"
            onClick={handleVoiceInput}
            className={`h-11 w-11 rounded-xl border border-emerald-border/20 flex items-center justify-center transition-all ${
              isRecording
                ? "bg-red-500/20 text-red-400 border-red-500 animate-pulse"
                : "bg-white/5 text-white hover:bg-white/10"
            }`}
            title="Speech Voice Input"
          >
            <Mic className="h-5 w-5" />
          </button>
          <button
            type="submit"
            disabled={isLoading || !inputText.trim()}
            className="h-11 px-4 rounded-xl bg-emerald-neon text-emerald-950 font-black shadow-neon disabled:opacity-40 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Send className="h-4 w-4" /> Ask
          </button>
        </form>
      </div>

      {/* Right side: Quickprompts doubts launcher & Cloud Doubt Form */}
      <div className="lg:col-span-4 space-y-6">
        <div className="rounded-3xl border border-emerald-border/40 bg-emerald-deep/60 p-6 shadow-premium backdrop-blur-md space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold font-display text-white">Manual Doubt Tracker</h3>
              <p className="text-xs text-[#91ab9d]">Type your own questions & solutions</p>
            </div>
            <button
              onClick={() => setShowDoubtForm(!showDoubtForm)}
              className="p-1.5 bg-emerald-neon/15 border border-emerald-neon/30 rounded text-emerald-neon text-[10px] uppercase font-black"
            >
              {showDoubtForm ? "Close Form" : "Upload Solution"}
            </button>
          </div>

          {showDoubtForm && (
            <div className="rounded-2xl border border-emerald-border/20 bg-[#07120f] p-4 space-y-3 animate-in fade-in">
              <div>
                <label className="block text-[10px] font-bold text-[#91ab9d] uppercase mb-1">Doubt Question</label>
                <textarea
                  value={manualQuestion}
                  onChange={(e) => setManualQuestion(e.target.value)}
                  placeholder="e.g. Write Gauss's law formula"
                  className="w-full h-16 rounded-xl border border-emerald-border/15 bg-white/5 p-2 text-xs text-white focus:outline-none focus:border-emerald-neon"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-[#91ab9d] uppercase mb-1">Textbook Correct Answer</label>
                <textarea
                  value={manualSolution}
                  onChange={(e) => setManualSolution(e.target.value)}
                  placeholder="e.g. Electric flux through a closed surface is 1/ε₀ times the enclosed charge: Φ = Q / ε₀."
                  className="w-full h-20 rounded-xl border border-emerald-border/15 bg-white/5 p-2 text-xs text-white focus:outline-none focus:border-emerald-neon"
                />
              </div>

              <button
                onClick={handleSaveManualDoubt}
                className="w-full h-9 rounded-xl bg-emerald-neon text-emerald-950 text-xs font-black uppercase flex items-center justify-center gap-1.5 shadow-neon"
              >
                <Save className="h-3.5 w-3.5" /> Save to Cloud Log
              </button>
            </div>
          )}

          <div className="space-y-2">
            {presetPrompts.map((promptText, i) => (
              <button
                key={i}
                disabled={isLoading}
                onClick={() => handlePromptClick(promptText)}
                className="w-full rounded-2xl border border-emerald-border/10 bg-white/5 p-4 text-left hover:bg-white/10 hover:border-emerald-neon/20 transition-all flex items-start gap-3 group cursor-pointer disabled:opacity-50"
              >
                <div className="h-8 w-8 rounded-lg bg-emerald-neon/10 border border-emerald-neon/15 flex items-center justify-center font-black text-emerald-neon text-xs shrink-0 mt-0.5">
                  <BookOpen className="h-3.5 w-3.5" />
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm leading-tight group-hover:text-emerald-neon transition-colors">
                    {promptText}
                  </h4>
                  <span className="text-[10px] text-[#91ab9d] uppercase font-black tracking-widest mt-1.5 block">
                    Query →
                  </span>
                </div>
              </button>
            ))}
          </div>

          {/* Sync status card */}
          <div className="rounded-2xl border border-emerald-border/10 bg-white/5 p-4 text-xs leading-relaxed text-[#91ab9d] space-y-2">
            <p className="font-bold text-white">● Cloud Storage Activated:</p>
            <p>Every doubt question, manual formula checklist, error log entry, and quiz score you enter is synchronized to your account in real-time. Practice anywhere on any device!</p>
          </div>
        </div>
      </div>

    </div>
  );
};
