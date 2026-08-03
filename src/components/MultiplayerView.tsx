import React, { useState, useEffect } from "react";
import { StudentProfile, Subject, AIQuestion, MultiplayerRoom, MultiplayerPlayer } from "../types";
import { Users, Swords, Trophy, Sparkles, Loader2, ArrowRight, ArrowLeft } from "lucide-react";
import { db } from "../lib/firebase";
import { collection, doc, setDoc, onSnapshot, updateDoc, getDoc, arrayUnion, arrayRemove, query, where, limit, getDocs } from "firebase/firestore";
import { playSound } from "../lib/audio";
import { awardXP, awardHagguCoins } from "../lib/xp";

interface MultiplayerViewProps {
  profile: StudentProfile | null;
  subjects: Subject[];
  chapterMap: Record<string, string[]>;
}

export const MultiplayerView: React.FC<MultiplayerViewProps> = ({ profile, subjects, chapterMap }) => {
  const [playerId] = useState(() => {
    let id = localStorage.getItem("pv_player_id");
    if (!id) {
      id = "player_" + Math.random().toString(36).substr(2, 9);
      localStorage.setItem("pv_player_id", id);
    }
    return id;
  });

  const [roomCode, setRoomCode] = useState("");
  const [room, setRoom] = useState<MultiplayerRoom | null>(null);
  
  // Create setup
  const [isCreating, setIsCreating] = useState(false);
  const [selectedSub, setSelectedSub] = useState(subjects[0]?.id || "");
  const [selectedChapter, setSelectedChapter] = useState(chapterMap[selectedSub]?.[0] || "");
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [isLoading, setIsLoading] = useState(false);

  // Play state
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [myQuestions, setMyQuestions] = useState<AIQuestion[] | null>(null);
  const [usedHint, setUsedHint] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  
  const currentPlayer = room?.players.find(p => p.id === playerId);
  const isHost = room?.hostId === playerId;
  
  // Auto-start check
  useEffect(() => {
    if (room?.status === "waiting" && room.players.length >= 1 && room.players.every(p => p.ready)) {
      if (room.hostId === playerId) {
        updateDoc(doc(db, "rooms", room.code), { status: "playing" });
      }
    }
  }, [room?.status, room?.players, room?.code, room?.hostId, playerId]);

  // Fetch local questions
  useEffect(() => {
    if (room?.status === "playing" && !myQuestions && currentPlayer && !currentPlayer.hasFinished) {
      const fetchMyQuestions = async () => {
        setIsLoading(true);
        try {
          const response = await fetch("/api/gemini/quiz", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              classLevel: currentPlayer.classLevel,
              board: profile?.board || "CBSE",
              subject: subjects.find(s => s.id === currentPlayer.subject)?.name,
              chapter: currentPlayer.chapter,
              count: room.questionCount || 10
            })
          });
          const data = await response.json();
          if (data.questions) {
            setMyQuestions(data.questions.slice(0, room.questionCount || 10));
          }
        } catch(e) {
          console.error(e);
        }
        setIsLoading(false);
      }
      fetchMyQuestions();
    }
  }, [room?.status, room?.players, playerId, myQuestions, profile, subjects, room?.questionCount]);

  useEffect(() => {
    if (!roomCode || !room) return;
    const unsubscribe = onSnapshot(doc(db, "rooms", roomCode), (docSnap) => {
      if (docSnap.exists()) {
        setRoom(docSnap.data() as MultiplayerRoom);
      } else {
        setRoom(null);
        setRoomCode("");
      }
    });
    return () => unsubscribe();
  }, [roomCode, room === null]);

  const handleCreateRoom = async () => {
    if (!profile) return;
    setIsLoading(true);
    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
    
    const newPlayer: MultiplayerPlayer = {
      id: playerId,
      name: profile.name,
      score: 0,
      ready: false,
      isHost: true,
      classLevel: profile.classLevel,
      hasFinished: false,
      subject: subjects[0]?.id || "",
      chapter: chapterMap[subjects[0]?.id || ""]?.[0] || ""
    };

    const newRoom: MultiplayerRoom = {
      code,
      hostId: playerId,
      status: "waiting",
      players: [newPlayer],
      classLevel: profile.classLevel,
      questionCount
    };

    try {
      await setDoc(doc(db, "rooms", code), newRoom);
      setRoomCode(code);
      setRoom(newRoom);
    } catch (e) {
      console.error(e);
    }
    setIsLoading(false);
  };

  const handleJoinRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !roomCode.trim()) return;
    setIsLoading(true);
    const code = roomCode.trim().toUpperCase();
    try {
      const roomRef = doc(db, "rooms", code);
      const roomSnap = await getDoc(roomRef);
      if (roomSnap.exists()) {
        const roomData = roomSnap.data() as MultiplayerRoom;
        if (roomData.status !== "waiting") {
          alert("Game already started or finished.");
          setIsLoading(false);
          return;
        }
        
        const existingPlayer = roomData.players.find(p => p.id === playerId);
        
        if (!existingPlayer) {
           const newPlayer: MultiplayerPlayer = {
              id: playerId,
              name: profile.name,
              score: 0,
              ready: false,
              isHost: false,
              classLevel: profile.classLevel,
              hasFinished: false,
              subject: subjects[0]?.id || "",
              chapter: chapterMap[subjects[0]?.id || ""]?.[0] || ""
           };
           
           await updateDoc(roomRef, {
             players: arrayUnion(newPlayer)
           });
        }
        
        setRoomCode(code);
        setRoom(roomData);
      } else {
        alert("Room not found");
      }
    } catch(e) {
      console.error(e);
    }
    setIsLoading(false);
  };

  const handleAutoMatch = async () => {
    if (!profile) return;
    setIsLoading(true);
    try {
      const roomsRef = collection(db, "rooms");
      const q = query(
        roomsRef,
        where("status", "==", "waiting")
      );
      const snapshot = await getDocs(q);
      
      let foundRoom = false;
      for (const docSnap of snapshot.docs) {
        const roomData = docSnap.data() as MultiplayerRoom;
        if (roomData.players.length < 5) { // Limit players to 5 per room for better experience
          const newPlayer: MultiplayerPlayer = {
              id: playerId,
              name: profile.name,
              score: 0,
              ready: false,
              isHost: false,
              classLevel: profile.classLevel,
              hasFinished: false,
              subject: subjects[0]?.id || "",
              chapter: chapterMap[subjects[0]?.id || ""]?.[0] || ""
          };
          
          const existingPlayer = roomData.players.find(p => p.id === playerId);
          if (!existingPlayer) {
            await updateDoc(doc(db, "rooms", roomData.code), {
              players: arrayUnion(newPlayer)
            });
          }
          setRoomCode(roomData.code);
          setRoom(roomData);
          foundRoom = true;
          break;
        }
      }

      if (!foundRoom) {
         // Create a new room if none found
         handleCreateRoom();
      }
    } catch(e) {
      console.error(e);
    }
    setIsLoading(false);
  };

  const handleToggleReady = async () => {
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
  };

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
  }, [timeLeft, room?.status, currentPlayer?.hasFinished, room?.code, room?.players, playerId]);

  const handleAnswer = async (idx: number) => {
    if (!room || !myQuestions) return;
    const currentQ = myQuestions[currentQuestionIndex];
    const isCorrect = currentQ.correctIndex === idx;
    
    if (isCorrect) {
      playSound("correct");
    } else {
      playSound("wrong");
    }

    const newScore = isCorrect ? (usedHint ? 5 : 10) : 0; // Half marks if hint used
    
    const updatedPlayers = room.players.map(p => {
      if (p.id === playerId) {
        const isFinishing = currentQuestionIndex === myQuestions.length - 1;
        return {
          ...p,
          score: p.score + newScore,
          hasFinished: isFinishing
        };
      }
      return p;
    });

    await updateDoc(doc(db, "rooms", room.code), {
      players: updatedPlayers
    });

    if (currentQuestionIndex < myQuestions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setUsedHint(false); // Reset hint for next question
    } else {
      // Finished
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
    }
  };
  
  const handleLeaveRoom = () => {
    setRoom(null);
    setRoomCode("");
    setCurrentQuestionIndex(0);
  };

  useEffect(() => {
    if (room?.status === "finished") {
       const claimed = localStorage.getItem(`claimed_win_${room.code}`);
       if (!claimed) {
         const me = room.players.find(p => p.id === playerId);
         if (me) {
           awardXP(me.score);
           const isWinner = room.winnerId === playerId;
           // Give Haggu coins based on points achieved (1 coin per 10 points)
           const coinsEarned = Math.floor(me.score / 10);
           if (coinsEarned > 0) {
             awardHagguCoins(coinsEarned);
           }
           if (isWinner) {
             awardXP(100); // bonus XP for winner, but no bonus Haggu coins
           }
         }
         localStorage.setItem(`claimed_win_${room.code}`, "true");
       }
    }
  }, [room?.status, room?.winnerId, room?.code, playerId]);

  if (!room) {
    return (
      <div className="space-y-6">
        <div className="rounded-3xl border border-white/20 bg-slate-900/60 p-6 shadow-float backdrop-blur-md">
          <div className="flex flex-col items-center justify-center text-center space-y-4 max-w-md mx-auto py-12">
            <div className="h-16 w-16 bg-blue-500/20 rounded-full flex items-center justify-center border border-blue-500/30">
              <Swords className="h-8 w-8 text-blue-400" />
            </div>
            <div>
              <h2 className="text-2xl font-black font-display text-white">Multiplayer Study Room</h2>
              <p className="text-[#91ab9d] text-sm mt-2">
                Compete with classmates or strangers in real-time. Earn rare Haggu Coins based on your points, plus bonus XP for the winner! Records are synced to the cloud.
              </p>
            </div>
            
            <div className="w-full space-y-4 pt-4">
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={handleAutoMatch}
                  disabled={isLoading}
                  className="w-full h-12 bg-amber-400 text-amber-950 rounded-xl font-black shadow-neon hover:-translate-y-0.5 transition-transform disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <Sparkles className="h-4 w-4" /> Auto Match
                </button>
                <button
                  onClick={() => setIsCreating(!isCreating)}
                  disabled={isLoading}
                  className="w-full h-12 bg-blue-500 text-blue-950 rounded-xl font-black shadow-neon hover:-translate-y-0.5 transition-transform disabled:opacity-50"
                >
                  Create Room
                </button>
              </div>
              
              <div className="relative flex py-2 items-center">
                  <div className="flex-grow border-t border-white/10"></div>
                  <span className="flex-shrink-0 mx-4 text-[#91ab9d] text-xs font-bold uppercase tracking-widest">Or Join</span>
                  <div className="flex-grow border-t border-white/10"></div>
              </div>

              <form onSubmit={handleJoinRoom} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Enter Room Code"
                  value={roomCode}
                  onChange={e => setRoomCode(e.target.value)}
                  className="flex-1 h-12 rounded-xl bg-[#0c1c18] border border-white/10 px-4 text-white text-center font-mono font-bold focus:border-blue-500 outline-none uppercase"
                />
                <button
                  type="submit"
                  disabled={isLoading || !roomCode}
                  className="h-12 px-6 bg-white/10 text-white rounded-xl font-bold hover:bg-white/20 transition-colors disabled:opacity-50"
                >
                  Join
                </button>
              </form>
            </div>
          </div>
        </div>

        {isCreating && (
          <div className="rounded-3xl border border-white/20 bg-slate-900/60 p-6 shadow-float backdrop-blur-md animate-in slide-in-from-top-4">
            <h3 className="text-lg font-bold text-white mb-4">Room Configuration</h3>
            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-[#91ab9d] uppercase">Number of Questions (Time Limit)</label>
                <select
                  value={questionCount}
                  onChange={(e) => setQuestionCount(Number(e.target.value))}
                  className="h-11 w-full rounded-xl border border-white/10 bg-[#07120f] px-3 text-sm text-white focus:border-blue-500 focus:outline-none"
                >
                  <option value={10}>10 Questions (5 Mins)</option>
                  <option value={30}>30 Questions (15 Mins)</option>
                  <option value={50}>50 Questions (30 Mins)</option>
                </select>
              </div>
            </div>
            <button
              onClick={handleCreateRoom}
              disabled={isLoading}
              className="mt-6 w-full h-11 bg-white/10 text-white font-bold rounded-xl hover:bg-white/20 transition-colors flex items-center justify-center gap-2"
            >
              {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
              Generate Lobby
            </button>
          </div>
        )}
      </div>
    );
  }


  if (room.status === "waiting") {
    return (
      <div className="rounded-3xl border border-white/20 bg-slate-900/60 p-6 shadow-float backdrop-blur-md max-w-2xl mx-auto space-y-6 text-center py-12">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-600/10 px-3 py-1 text-xs font-black text-blue-400 uppercase tracking-wider">
            Room Code
          </span>
          <h1 className="text-5xl font-black font-mono text-white mt-4 tracking-widest">{room.code}</h1>
          <p className="text-sm text-[#91ab9d] mt-4">Share this code with your friends to let them join!</p>
          <div className="flex items-center justify-center gap-2 mt-2 text-xs font-bold text-amber-400">
             <span>Questions: {room.questionCount}</span>
          </div>
        </div>

        <div className="bg-[#0c1c18] border border-white/10 rounded-2xl p-4">
          <h3 className="text-left text-xs font-black uppercase text-[#91ab9d] tracking-widest mb-3">Players ({room.players.length})</h3>
          <div className="space-y-2">
            {room.players.map(p => (
              <div key={p.id} className="flex items-center justify-between bg-white/5 rounded-xl p-3">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 bg-blue-500/20 text-blue-400 rounded-lg flex items-center justify-center font-bold">
                    {p.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex flex-col text-left">
                    <div className="flex items-center gap-2">
                      <span className="text-white font-bold text-sm">{p.name}</span>
                      {p.id === room.hostId && (
                         <span className="text-[10px] bg-amber-400/20 text-amber-400 px-2 py-0.5 rounded uppercase font-black tracking-wider">Host</span>
                      )}
                    </div>
                    {p.subject && <span className="text-[10px] text-[#91ab9d]">{subjects.find(s=>s.id === p.subject)?.name} - {p.chapter}</span>}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#91ab9d]">Class {p.classLevel || "N/A"}</span>
                  {p.ready ? (
                    <span className="text-xs font-bold text-emerald-400 uppercase">Ready</span>
                  ) : (
                    <span className="text-xs font-bold text-[#91ab9d] uppercase">Selecting</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {currentPlayer && !currentPlayer.ready ? (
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
        )}
      </div>
    );
  }

  if (room.status === "playing") {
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
                  <span className={`text-xs font-black tracking-wider ${timeLeft < 60 ? 'text-rose-500 animate-pulse' : 'text-amber-400'}`}>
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
  }

  if (room.status === "finished") {
    const winner = room.players.find(p => p.id === room.winnerId);
    const amIWinner = room.winnerId === playerId;
    
    return (
      <div className="rounded-3xl border border-white/20 bg-slate-900/60 p-12 shadow-float backdrop-blur-md text-center max-w-2xl mx-auto space-y-6 animate-in slide-in-from-bottom-8">
        <Trophy className="h-16 w-16 text-amber-400 mx-auto drop-shadow-[0_0_15px_rgba(251,191,36,0.5)]" />
        <div>
          <h2 className="text-3xl font-black font-display text-white">Match Finished!</h2>
          <p className="text-[#91ab9d] mt-2">Winner: <strong className="text-white text-lg">{winner?.name}</strong> with {winner?.score} points!</p>
        </div>
        
        {amIWinner ? (
           <div className="bg-amber-400/10 border border-amber-400/20 rounded-2xl p-4 my-6">
              <p className="text-amber-400 font-bold text-lg">🎉 You Won!</p>
              <p className="text-sm text-amber-400/80">Winner bonus! +100 XP</p>
           </div>
        ) : (
           <div className="bg-white/5 border border-white/10 rounded-2xl p-4 my-6">
              <p className="text-white font-bold">Better luck next time!</p>
           </div>
        )}
        
        <div className="bg-[#0c1c18] border border-white/10 rounded-2xl p-4 text-left">
          <h3 className="text-xs font-black uppercase tracking-widest text-[#91ab9d] mb-3">Final Standings</h3>
          <div className="space-y-2">
            {[...room.players].sort((a,b)=>b.score - a.score).map((p, idx) => (
              <div key={p.id} className="flex justify-between items-center py-2 border-b border-white/5 last:border-0 text-sm">
                 <div className="flex items-center gap-2">
                   <span className="text-[#91ab9d] font-bold">{idx + 1}.</span>
                   <span className="text-white font-bold">{p.name}</span>
                 </div>
                 <span className="text-blue-400 font-black">{p.score} pts</span>
              </div>
            ))}
          </div>
        </div>

        <button
          onClick={handleLeaveRoom}
          className="w-full h-12 bg-white/10 text-white font-bold rounded-xl hover:bg-white/20 transition-colors"
        >
          Leave Room
        </button>
      </div>
    );
  }

  return null;
}
