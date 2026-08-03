const fs = require('fs');
let code = fs.readFileSync('src/components/MultiplayerView.tsx', 'utf8');

const oldHandleAnswer = `  const handleAnswer = async (idx: number) => {
    if (!room || !room.questions) return;
    const currentQ = room.questions[currentQuestionIndex];
    const isCorrect = currentQ.correctIndex === idx;
    
    if (isCorrect) {
      playSound("correct");
    } else {
      playSound("wrong");
    }

    const newScore = isCorrect ? 10 : 0;
    
    // Update local and remote
    const updatedPlayers = room.players.map(p => {
      if (p.id === playerId) {
        const isFinishing = currentQuestionIndex === room.questions!.length - 1;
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

    if (currentQuestionIndex < room.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      // Check if all finished
      const allFinished = updatedPlayers.every(p => p.hasFinished);
      if (allFinished) {
        // Determine winner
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
  };`;

const newHandleAnswer = `  const [usedHint, setUsedHint] = useState(false);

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
  };`;
code = code.replace(oldHandleAnswer, newHandleAnswer);

fs.writeFileSync('src/components/MultiplayerView.tsx', code);
