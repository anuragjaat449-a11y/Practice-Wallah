const fs = require('fs');

// 1. Update PracticeView.tsx
let code = fs.readFileSync('src/components/PracticeView.tsx', 'utf8');
code = code.replace(
  'classLevel: "12",\n          board: "CBSE",',
  'classLevel: profile?.classLevel || "12",\n          board: profile?.board || "CBSE",'
);
fs.writeFileSync('src/components/PracticeView.tsx', code);

// 2. Update server.ts
code = fs.readFileSync('server.ts', 'utf8');
code = code.replace(
  'The response MUST adhere strictly to the JSON schema specified, providing an array of 10 questions.`;',
  'The response MUST adhere strictly to the JSON schema specified, providing an array of 10 questions.\\n${board === "State Board" ? "CRITICAL: You MUST translate the questions, options, and explanations into Hindi." : ""}`;'
);
fs.writeFileSync('server.ts', code);
