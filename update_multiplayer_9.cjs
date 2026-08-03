const fs = require('fs');
let code = fs.readFileSync('src/components/MultiplayerView.tsx', 'utf8');

const stateTopNew = `  // Play state
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [myQuestions, setMyQuestions] = useState<AIQuestion[] | null>(null);
  const [usedHint, setUsedHint] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  
  const currentPlayer = room?.players.find(p => p.id === playerId);
  const isHost = room?.hostId === playerId;
  
  // Auto-start check`;

code = code.replace(`  // Play state
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [myQuestions, setMyQuestions] = useState<AIQuestion[] | null>(null);

  // Auto-start check`, stateTopNew);

fs.writeFileSync('src/components/MultiplayerView.tsx', code);
