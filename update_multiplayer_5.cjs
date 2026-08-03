const fs = require('fs');
let code = fs.readFileSync('src/components/MultiplayerView.tsx', 'utf8');

const oldState = `  // Play state
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);`;

const newState = `  // Play state
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [myQuestions, setMyQuestions] = useState<AIQuestion[] | null>(null);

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
    const currentPlayer = room?.players.find(p => p.id === playerId);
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
  }, [room?.status, room?.players, playerId, myQuestions, profile, subjects, room?.questionCount]);`;

code = code.replace(oldState, newState);
fs.writeFileSync('src/components/MultiplayerView.tsx', code);
