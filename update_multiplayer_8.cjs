const fs = require('fs');
let code = fs.readFileSync('src/components/MultiplayerView.tsx', 'utf8');

// Remove currentPlayer declaration from line 471
code = code.replace(
  `  const currentPlayer = room.players.find(p => p.id === playerId);\n  const isHost = room.hostId === playerId;`,
  `  const isHost = room.hostId === playerId;`
);

// Add it to the top
const stateTop = `  // Play state
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [myQuestions, setMyQuestions] = useState<AIQuestion[] | null>(null);
  const [usedHint, setUsedHint] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);`;

const stateTopNew = `  // Play state
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [myQuestions, setMyQuestions] = useState<AIQuestion[] | null>(null);
  const [usedHint, setUsedHint] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const currentPlayer = room?.players.find(p => p.id === playerId);`;

code = code.replace(stateTop, stateTopNew);

// In the useEffect that fetches questions, remove the local redeclaration
const fetchUseEffectOld = `  // Fetch local questions
  useEffect(() => {
    const currentPlayer = room?.players.find(p => p.id === playerId);
    if (room?.status === "playing" && !myQuestions && currentPlayer && !currentPlayer.hasFinished) {`;
const fetchUseEffectNew = `  // Fetch local questions
  useEffect(() => {
    if (room?.status === "playing" && !myQuestions && currentPlayer && !currentPlayer.hasFinished) {`;
code = code.replace(fetchUseEffectOld, fetchUseEffectNew);

fs.writeFileSync('src/components/MultiplayerView.tsx', code);
