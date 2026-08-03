const fs = require('fs');
let code = fs.readFileSync('src/components/MultiplayerView.tsx', 'utf8');

const oldHostButtons = `        {isHost ? (
          <button
            onClick={handleStartGame}
            disabled={isLoading || room.players.length < 1}
            className="w-full h-12 bg-blue-500 text-blue-950 font-black rounded-xl shadow-neon flex items-center justify-center gap-2 hover:-translate-y-0.5 transition-transform"
          >
            {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Start Match"}
          </button>
        ) : (
          <div className="h-12 flex items-center justify-center text-sm font-bold text-[#91ab9d] animate-pulse">
            Waiting for host to start...
          </div>
        )}`;

const newHostButtons = `        {currentPlayer && !currentPlayer.ready ? (
          <div className="space-y-4 text-left p-4 bg-slate-900/40 rounded-2xl border border-white/10">
            <h4 className="text-sm font-bold text-white mb-2">Select Your Syllabus</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-[#91ab9d] uppercase">Subject</label>
                <select
                  value={selectedSub}
                  onChange={(e) => {
                    setSelectedSub(e.target.value);
                    setSelectedChapter(chapterMap[e.target.value]?.[0] || "");
                  }}
                  className="h-10 w-full rounded-xl border border-white/10 bg-[#07120f] px-3 text-xs text-white focus:border-blue-500 focus:outline-none"
                >
                  {subjects.map((sub) => (
                    <option key={sub.id} value={sub.id}>{sub.name}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-[#91ab9d] uppercase">Chapter</label>
                <select
                  value={selectedChapter}
                  onChange={(e) => setSelectedChapter(e.target.value)}
                  className="h-10 w-full rounded-xl border border-white/10 bg-[#07120f] px-3 text-xs text-white focus:border-blue-500 focus:outline-none"
                >
                  {(chapterMap[selectedSub] || []).map((ch) => (
                    <option key={ch} value={ch}>{ch}</option>
                  ))}
                </select>
              </div>
            </div>
            <button
              onClick={handleToggleReady}
              disabled={isLoading}
              className="w-full h-12 bg-emerald-500 text-emerald-950 font-black rounded-xl shadow-neon flex items-center justify-center gap-2 hover:-translate-y-0.5 transition-transform"
            >
              {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : "I'm Ready!"}
            </button>
          </div>
        ) : (
          <div className="h-12 flex flex-col items-center justify-center text-sm font-bold text-amber-400 animate-pulse mt-4">
            <span>You are ready!</span>
            <span className="text-[#91ab9d] text-xs font-normal">Waiting for all players to be ready...</span>
          </div>
        )}`;
code = code.replace(oldHostButtons, newHostButtons);

const startMatchReplaceOld = `  const handleStartGame = async () => {
    if (!room || room.hostId !== playerId) return;
    setIsLoading(true);
    
    // Generate questions via API
    try {
      const response = await fetch("/api/gemini/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          classLevel: room.classLevel,
          board: profile?.board || "CBSE",
          subject: subjects.find(s => s.id === room.subject)?.name,
          chapter: room.chapters[0],
          count: room.questionCount || 10
        })
      });
      
      const data = await response.json();
      if (data.questions && data.questions.length > 0) {
        // Take only 5 for quick multiplayer
        const qList = data.questions.slice(0, room.questionCount || 10);
        await updateDoc(doc(db, "rooms", room.code), {
          status: "playing",
          questions: qList
        });
      }
    } catch(e) {
      console.error(e);
    }
    setIsLoading(false);
  };`;

const toggleReadyNew = `  const handleToggleReady = async () => {
    if (!room) return;
    setIsLoading(true);
    try {
      const updatedPlayers = room.players.map(p => {
        if (p.id === playerId) {
          return {
            ...p,
            ready: true,
            subject: selectedSub,
            chapter: selectedChapter
          };
        }
        return p;
      });

      await updateDoc(doc(db, "rooms", room.code), {
        players: updatedPlayers
      });
    } catch(e) {
      console.error(e);
    }
    setIsLoading(false);
  };`;
  
code = code.replace(startMatchReplaceOld, toggleReadyNew);

fs.writeFileSync('src/components/MultiplayerView.tsx', code);
