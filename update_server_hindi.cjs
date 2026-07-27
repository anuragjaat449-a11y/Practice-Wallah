const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

code = code.replace(
  '\\n${board === "State Board" ? "CRITICAL: You MUST translate the questions, options, and explanations into Hindi." : ""}`',
  '\\n${board === "State Board" ? "CRITICAL: You MUST translate the questions, options, and explanations into Hindi Language." : ""}`'
);

code = code.replace(
  'let userPrompt = `Generate 10 challenging but fair board-level Previous Year MCQs for Subject: ${subject}, Chapter/Topic: ${chapter}.`;',
  'let userPrompt = `Generate 10 challenging but fair board-level Previous Year MCQs for Subject: ${subject}, Chapter/Topic: ${chapter}.${board === "State Board" ? " Generate all content in HINDI." : ""}`;'
);

// Also for parse-mock-questions
code = code.replace(
  'const { questionsText, board } = req.body;',
  'const { questionsText, board } = req.body;\n    const isStateBoard = board === "State Board";'
);

code = code.replace(
  'Convert it into a clean JSON format matching the schema.',
  'Convert it into a clean JSON format matching the schema.${isStateBoard ? " Translate everything into Hindi." : ""}'
);

fs.writeFileSync('server.ts', code);
