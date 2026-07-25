import React, { useState, useRef, useEffect } from "react";
import { Subject, ChatMessage } from "../types";
import { MessageSquare, Sparkles, Send, Mic, AlertCircle, Bot } from "lucide-react";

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
  // Supported models: gemini-3.1-flash-lite (fast), gemini-3.5-flash (smart), gemini-3.1-pro-preview (reasoning)
  const [modelMode, setModelMode] = useState("gemini-3.5-flash");
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chats, isLoading]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;

    const textToSend = inputText.trim();
    setInputText("");

    // If using the Pro model, prompt paid model flow UI step
    if (modelMode === "gemini-3.1-pro-preview") {
      onTriggerPaidModelFlow();
    }

    await onSendMessage(textToSend, modelMode);
  };

  const handlePromptClick = async (promptText: string) => {
    if (isLoading) return;
    if (modelMode === "gemini-3.1-pro-preview") {
      onTriggerPaidModelFlow();
    }
    await onSendMessage(promptText, modelMode);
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
              <h3 className="font-bold font-display text-white text-base">PW AI Tutor</h3>
              <p className="text-xs text-[#91ab9d]">
                Active for: Class {profile.classLevel} · {activeSubName}
              </p>
            </div>
          </div>

          {/* Model toggle selection */}
          <div className="flex items-center gap-1.5 bg-white/5 p-1 rounded-xl border border-white/10 self-start sm:self-center">
            {[
              { id: "gemini-3.1-flash-lite", label: "Low-Latency" },
              { id: "gemini-3.5-flash", label: "Smart Mode" },
              { id: "gemini-3.1-pro-preview", label: "Reasoning" }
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

      {/* Right side: Quickprompts doubts launcher */}
      <div className="lg:col-span-4 space-y-6">
        <div className="rounded-3xl border border-emerald-border/40 bg-emerald-deep/60 p-6 shadow-premium backdrop-blur-md space-y-4">
          <div>
            <h3 className="text-xl font-bold font-display text-white">Quick Doubt Prompts</h3>
            <p className="text-xs text-[#91ab9d]">Tap any card to query the PW Tutor instantly</p>
          </div>

          <div className="space-y-2">
            {presetPrompts.map((promptText, i) => (
              <button
                key={i}
                disabled={isLoading}
                onClick={() => handlePromptClick(promptText)}
                className="w-full rounded-2xl border border-emerald-border/10 bg-white/5 p-4 text-left hover:bg-white/10 hover:border-emerald-neon/20 transition-all flex items-start gap-3 group cursor-pointer disabled:opacity-50"
              >
                <div className="h-8 w-8 rounded-lg bg-emerald-neon/10 border border-emerald-neon/15 flex items-center justify-center font-black text-emerald-neon text-xs shrink-0 mt-0.5">
                  AI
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

          {/* Model selection tips */}
          <div className="rounded-2xl border border-emerald-border/10 bg-white/5 p-4 text-xs leading-relaxed text-[#91ab9d] space-y-2">
            <p className="font-bold text-white">Model Selection Tip:</p>
            <ul className="list-disc pl-4 space-y-1">
              <li><strong>Low-Latency:</strong> Fast response, uses <code>gemini-3.1-flash-lite</code>.</li>
              <li><strong>Smart Mode:</strong> General academic Q&A, uses <code>gemini-3.5-flash</code>.</li>
              <li><strong>Reasoning:</strong> Deep thinking for complex math & derivations, uses <code>gemini-3.1-pro-preview</code>.</li>
            </ul>
          </div>
        </div>
      </div>

    </div>
  );
};
