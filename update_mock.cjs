const fs = require('fs');
let code = fs.readFileSync('src/components/PracticeView.tsx', 'utf8');

code = code.replace(
  'body: JSON.stringify({ questionsText: pastedQuestions }),',
  'body: JSON.stringify({ questionsText: pastedQuestions, board: profile?.board }),'
);

code = code.replace(
  'answers: userAnswers,\n          answerKey: pastedAnswerKey,\n        }),',
  'answers: userAnswers,\n          answerKey: pastedAnswerKey,\n          board: profile?.board,\n        }),'
);

fs.writeFileSync('src/components/PracticeView.tsx', code);

code = fs.readFileSync('src/components/SubjectiveView.tsx', 'utf8');
code = code.replace(
  'classLevel: "12",\n          board: "CBSE",',
  'classLevel: profile?.classLevel || "12",\n          board: profile?.board || "CBSE",'
);
code = code.replace(
  'body: JSON.stringify({\n          question: generatedQuestion,\n          userAnswer,\n        }),',
  'body: JSON.stringify({\n          question: generatedQuestion,\n          userAnswer,\n          board: profile?.board,\n        }),'
);

fs.writeFileSync('src/components/SubjectiveView.tsx', code);
