const fs = require('fs');
let code = fs.readFileSync('src/components/MultiplayerView.tsx', 'utf8');

// Add Timer state
const timerStateOld = `  const [usedHint, setUsedHint] = useState(false);`;
const timerStateNew = `  const [usedHint, setUsedHint] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);

  useEffect(() => {
    if (room?.status === "playing" && timeLeft === null && myQuestions) {
      let minutes = 5;
      if (room.questionCount === 30) minutes = 15;
      if (room.questionCount === 50) minutes = 30;
      setTimeLeft(minutes * 60);
    }
  }, [room?.status, room?.questionCount, timeLeft, myQuestions]);

  useEffect(() => {
    if (timeLeft !== null && timeLeft > 0 && room?.status === "playing" && !currentPlayer?.hasFinished) {
      const timer = setInterval(() => {
        setTimeLeft(prev => prev !== null && prev > 0 ? prev - 1 : 0);
      }, 1000);
      return () => clearInterval(timer);
    } else if (timeLeft === 0 && room?.status === "playing" && !currentPlayer?.hasFinished) {
      // Auto-submit if time runs out
      const handleTimeout = async () => {
        if (!room) return;
        const updatedPlayers = room.players.map(p => {
          if (p.id === playerId) {
            return { ...p, hasFinished: true };
          }
          return p;
        });
        await updateDoc(doc(db, "rooms", room.code), { players: updatedPlayers });
        
        const allFinished = updatedPlayers.every(p => p.hasFinished);
        if (allFinished) {
          let maxScore = -1;
          let winnerId = "";
          updatedPlayers.forEach(p => {
             if (p.score > maxScore) {
               maxScore = p.score;
               winnerId = p.id;
             }
          });
          await updateDoc(doc(db, "rooms", room.code), {
            status: "finished",
            winnerId
          });
        }
      };
      handleTimeout();
    }
  }, [timeLeft, room?.status, currentPlayer?.hasFinished, room?.code, room?.players, playerId]);`;
code = code.replace(timerStateOld, timerStateNew);

const oldPlayingBlock = `  if (room.status === "playing" && room.questions) {
    if (currentPlayer?.hasFinished) {
      return (
        <div className="rounded-3xl border border-white/20 bg-slate-900/60 p-12 shadow-float backdrop-blur-md text-center max-w-2xl mx-auto space-y-6">
           <Loader2 className="h-12 w-12 text-blue-500 animate-spin mx-auto" />
           <h2 className="text-2xl font-black text-white">Finished!</h2>
           <p className="text-[#91ab9d]">Waiting for other players to finish answering...</p>
           
           <div className="mt-8 bg-[#0c1c18] rounded-xl border border-white/10 p-4">
              <h3 className="text-xs font-bold text-[#91ab9d] uppercase mb-2">Live Scores</h3>
              {room.players.map(p => (
                 <div key={p.id} className="flex justify-between items-center py-2 border-b border-white/5 last:border-0 text-sm">
                   <span className="text-white font-bold">{p.name}</span>
                   <span className="text-blue-400 font-black">{p.score} pts</span>
                 </div>
              ))}
           </div>
        </div>
      )
    }

    const q = room.questions[currentQuestionIndex];
    
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 max-w-5xl mx-auto">
        <div className="lg:col-span-8 space-y-6">
          <div className="rounded-3xl border border-white/20 bg-[#0c1c18] p-6 shadow-float animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-white/5 pb-3 mb-4">
              <span className="text-xs font-black text-blue-400 uppercase">Question {currentQuestionIndex + 1} of {room.questions.length}</span>
              <span className="text-xs text-amber-400 font-bold tracking-wider">Multiplayer Mode</span>
            </div>
            
            <h4 className="text-xl md:text-2xl font-bold font-display text-white mb-6 leading-snug">
              {q.question}
            </h4>
            
            <div className="grid grid-cols-1 gap-3">
              {q.options.map((opt, idx) => (
                <button
                  key={idx}
                  onClick={() => handleAnswer(idx)}
                  className="p-4 rounded-xl border border-white/10 bg-white/5 text-left text-white hover:bg-white/10 hover:border-white/20 transition-all font-sans text-sm"
                >
                  <strong className="text-blue-400 mr-2">{String.fromCharCode(65 + idx)}.</strong>
                  {opt}
                </button>
              ))}
            </div>
          </div>
        </div>
        
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-3xl border border-white/20 bg-slate-900/60 p-6 shadow-float backdrop-blur-md">
            <h3 className="text-sm font-black text-white uppercase tracking-widest mb-4 flex items-center gap-2">
              <Trophy className="h-4 w-4 text-amber-400" /> Leaderboard
            </h3>
            <div className="space-y-3">
              {[...room.players].sort((a,b)=>b.score - a.score).map((p, idx) => (
                <div key={p.id} className="flex items-center justify-between bg-white/5 p-3 rounded-xl border border-white/5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-[#91ab9d] w-4">{idx + 1}.</span>
                    <span className="text-sm font-bold text-white truncate max-w-[100px]">{p.name}</span>
                  </div>
                  <span className="text-sm font-black text-blue-400">{p.score} pts</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }`;

const newPlayingBlock = `  if (room.status === "playing") {
    if (!myQuestions) {
      return (
        <div className="flex flex-col items-center justify-center p-12 text-center h-[50vh]">
          <Loader2 className="h-10 w-10 text-blue-500 animate-spin mb-4" />
          <h2 className="text-xl font-bold text-white">Generating your unique question paper...</h2>
          <p className="text-sm text-[#91ab9d] mt-2">Customizing questions for {subjects.find(s=>s.id === currentPlayer?.subject)?.name} - {currentPlayer?.chapter}</p>
        </div>
      );
    }

    if (currentPlayer?.hasFinished) {
      return (
        <div className="rounded-3xl border border-white/20 bg-slate-900/60 p-12 shadow-float backdrop-blur-md text-center max-w-2xl mx-auto space-y-6">
           <Loader2 className="h-12 w-12 text-blue-500 animate-spin mx-auto" />
           <h2 className="text-2xl font-black text-white">Finished!</h2>
           <p className="text-[#91ab9d]">Waiting for other players to finish answering...</p>
           
           <div className="mt-8 bg-[#0c1c18] rounded-xl border border-white/10 p-4">
              <h3 className="text-xs font-bold text-[#91ab9d] uppercase mb-2">Live Scores</h3>
              {room.players.map(p => (
                 <div key={p.id} className="flex justify-between items-center py-2 border-b border-white/5 last:border-0 text-sm">
                   <span className="text-white font-bold">{p.name}</span>
                   <span className="text-blue-400 font-black">{p.score} pts</span>
                 </div>
              ))}
           </div>
        </div>
      )
    }

    const q = myQuestions[currentQuestionIndex];
    
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 max-w-5xl mx-auto">
        <div className="lg:col-span-8 space-y-6">
          <div className="rounded-3xl border border-white/20 bg-[#0c1c18] p-6 shadow-float animate-in fade-in zoom-in-95 relative overflow-hidden">
            <div className="flex items-center justify-between border-b border-white/5 pb-3 mb-4">
              <span className="text-xs font-black text-blue-400 uppercase">Question {currentQuestionIndex + 1} of {myQuestions.length}</span>
              <div className="flex items-center gap-4">
                {timeLeft !== null && (
                  <span className={\`text-xs font-black tracking-wider \${timeLeft < 60 ? 'text-rose-500 animate-pulse' : 'text-amber-400'}\`}>
                    TIME: {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
                  </span>
                )}
                <span className="text-xs text-amber-400 font-bold tracking-wider">Multiplayer</span>
              </div>
            </div>
            
            <h4 className="text-xl md:text-2xl font-bold font-display text-white mb-6 leading-snug">
              {q.question}
            </h4>
            
            <div className="grid grid-cols-1 gap-3">
              {q.options.map((opt, idx) => (
                <button
                  key={idx}
                  onClick={() => handleAnswer(idx)}
                  className="p-4 rounded-xl border border-white/10 bg-white/5 text-left text-white hover:bg-white/10 hover:border-white/20 transition-all font-sans text-sm group"
                >
                  <strong className="text-blue-400 mr-2 group-hover:text-blue-300">{String.fromCharCode(65 + idx)}.</strong>
                  {opt}
                </button>
              ))}
            </div>

            {/* Hint Button */}
            <div className="mt-6 pt-4 border-t border-white/5 flex justify-end">
              {!usedHint ? (
                <button
                  onClick={() => setUsedHint(true)}
                  className="px-4 py-2 bg-amber-400/10 text-amber-400 hover:bg-amber-400/20 rounded-lg text-xs font-bold transition-colors flex items-center gap-2"
                >
                  <Sparkles className="h-3 w-3" /> Reveal Hint (Half Marks if Correct)
                </button>
              ) : (
                <div className="w-full p-4 bg-amber-400/10 border border-amber-400/20 rounded-xl text-sm text-amber-200">
                  <strong className="text-amber-400 block mb-1">Hint:</strong>
                  {q.hint || "Think carefully about the key concepts of this topic."}
                  <div className="mt-2 text-[10px] uppercase font-black text-rose-400">Penalty applied: Correct answers now worth 5 pts.</div>
                </div>
              )}
            </div>
          </div>
        </div>
        
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-3xl border border-white/20 bg-slate-900/60 p-6 shadow-float backdrop-blur-md">
            <h3 className="text-sm font-black text-white uppercase tracking-widest mb-4 flex items-center gap-2">
              <Trophy className="h-4 w-4 text-amber-400" /> Live Scores
            </h3>
            <div className="space-y-3">
              {[...room.players].sort((a,b)=>b.score - a.score).map((p, idx) => (
                <div key={p.id} className="flex items-center justify-between bg-white/5 p-3 rounded-xl border border-white/5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-[#91ab9d] w-4">{idx + 1}.</span>
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-white truncate max-w-[100px]">{p.name}</span>
                      {p.hasFinished && <span className="text-[10px] text-emerald-400 font-bold uppercase">Finished</span>}
                    </div>
                  </div>
                  <span className="text-sm font-black text-blue-400">{p.score} pts</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }`;
code = code.replace(oldPlayingBlock, newPlayingBlock);

fs.writeFileSync('src/components/MultiplayerView.tsx', code);
