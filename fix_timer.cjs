const fs = require('fs');
let code = fs.readFileSync('src/components/PracticeView.tsx', 'utf8');

const oldCode = `  React.useEffect(() => {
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
  }, [currentQuestionIndex, rapidFireMode, questions]);`;

const newCode = `  React.useEffect(() => {
    const currentQuestion = questions[currentQuestionIndex];
    if (rapidFireMode && currentQuestion && currentQuestion.answeredIndex === undefined) {
      setTimeLeft(10);
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev > 1) {
            playSound("tick");
            return prev - 1;
          }
          return 0;
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [currentQuestionIndex, rapidFireMode, questions]);

  React.useEffect(() => {
    if (rapidFireMode && timeLeft === 0) {
      const currentQuestion = questions[currentQuestionIndex];
      if (currentQuestion && currentQuestion.answeredIndex === undefined) {
        handleSelectOption(-1, true);
      }
    }
  }, [timeLeft, rapidFireMode, currentQuestionIndex, questions]);`;

code = code.replace(oldCode, newCode);
fs.writeFileSync('src/components/PracticeView.tsx', code);
