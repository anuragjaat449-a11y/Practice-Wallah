const fs = require('fs');
let code = fs.readFileSync('src/components/PracticeView.tsx', 'utf8');

// Add imports
code = code.replace(
  /import \{ RefreshCw, BookOpen, Upload, Search, CheckCircle2, ChevronRight, Calculator, Check, AlertCircle, X, ChevronDown, ListTodo \} from "lucide-react";/,
  `import { RefreshCw, BookOpen, Upload, Search, CheckCircle2, ChevronRight, Calculator, Check, AlertCircle, X, ChevronDown, ListTodo, Timer, Zap } from "lucide-react";\nimport { playSound } from "../lib/audio";\nimport { awardXP } from "../lib/xp";`
);

// Add rapid fire state and time tracking
code = code.replace(
  /const \[isLoading, setIsLoading\] = useState\(false\);/,
  `const [isLoading, setIsLoading] = useState(false);
  const [rapidFireMode, setRapidFireMode] = useState(false);
  const [timeLeft, setTimeLeft] = useState(10);
  const [timeSpent, setTimeSpent] = useState<number[]>([]);
  const timerRef = React.useRef<NodeJS.Timeout | null>(null);`
);

// Handle select option
const newHandleSelect = `
  const handleSelectOption = (idx: number, isTimeout: boolean = false) => {
    const currentQuestion = questions[currentQuestionIndex];
    if (!currentQuestion || currentQuestion.answeredIndex !== undefined) return;

    if (timerRef.current) clearInterval(timerRef.current);

    const isCorrect = !isTimeout && idx === currentQuestion.correctIndex;
    
    if (isCorrect) {
      playSound("correct");
      awardXP(20); // 20 XP for correct
    } else {
      playSound("wrong");
    }

    const newQuestions = [...questions];
    newQuestions[currentQuestionIndex] = {
      ...currentQuestion,
      answeredIndex: isTimeout ? -1 : idx,
    };
    setQuestions(newQuestions);

    onAddTestRecord({
      date: new Date().toISOString().slice(0, 10),
      score: isCorrect ? 100 : 0,
      subject: currentQuestion.subject,
      chapter: currentQuestion.chapter,
      questionText: currentQuestion.question,
    });

    if (!isCorrect) {
      onAddCustomMockMistake({
        question: currentQuestion.question,
        options: currentQuestion.options,
        correctIndex: currentQuestion.correctIndex,
        userAnswerIndex: isTimeout ? -1 : idx,
        explanation: currentQuestion.explanation,
        subjectId: selectedSub,
        chapterName: selectedChapters.join(", "),
      });

      onAddError({
        subject: selectedSub,        chapter: selectedChapters.join(", "),
        mistake: \`Mock Test Mistake\n\nQuestion: \${currentQuestion.question}\nYour Answer: \${isTimeout ? "Timeout" : currentQuestion.options[idx]}\nCorrect Answer: \${currentQuestion.options[currentQuestion.correctIndex]}\`,
        fix: currentQuestion.explanation,
        status: "Open"
      });
    }

    setTimeout(() => {
      setCurrentQuestionIndex((prev) => {
        if (prev < questions.length - 1) {
          setTimeLeft(10);
          return prev + 1;
        }
        return prev;
      });
    }, 2500);
  };

  React.useEffect(() => {
    const currentQuestion = questions[currentQuestionIndex];
    if (rapidFireMode && currentQuestion && currentQuestion.answeredIndex === undefined) {
      setTimeLeft(10);
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            handleSelectOption(-1, true);
            return 0;
          }
          playSound("tick");
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [currentQuestionIndex, rapidFireMode, questions]);
`;

code = code.replace(/const handleSelectOption = \(idx: number\) => \{[\s\S]*?\}, 2500\); \/\/ 2\.5 second delay so they can read the explanation\n  \};/, newHandleSelect);

// Add rapid fire toggle UI
code = code.replace(
  /<button\s+onClick=\{handleGenerateQuestion\}/,
  `<div className="flex items-center gap-2 mb-4">
                  <button 
                    onClick={() => setRapidFireMode(!rapidFireMode)}
                    className={\`inline-flex h-9 items-center gap-2 rounded-xl px-4 text-xs font-bold border transition-colors \${rapidFireMode ? 'bg-amber-500/20 border-amber-500/50 text-amber-400' : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10'}\`}
                  >
                    <Zap className="w-4 h-4" /> Rapid Fire (10s)
                  </button>
                </div>
                <button
                  onClick={handleGenerateQuestion}`
);

// Add rapid fire timer display in UI
code = code.replace(
  /<div className="flex items-center justify-between border-b border-white\/5 pb-4">/,
  `<div className="flex items-center justify-between border-b border-white/5 pb-4">
                  {rapidFireMode && currentQuestion?.answeredIndex === undefined && (
                    <div className={\`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-black border \${timeLeft <= 3 ? 'bg-red-500/20 text-red-400 border-red-500/30 animate-pulse' : 'bg-amber-500/20 text-amber-400 border-amber-500/30'}\`}>
                      <Timer className="w-3 h-3" /> {timeLeft}s
                    </div>
                  )}`
);

fs.writeFileSync('src/components/PracticeView.tsx', code);
