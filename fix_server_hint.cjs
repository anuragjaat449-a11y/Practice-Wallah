const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const oldSchema = `                properties: {
                  question: { type: Type.STRING, description: "The question statement." },
                  options: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Exactly four distinct option choices." },
                  correctIndex: { type: Type.INTEGER, description: "The 0-based index of the correct option (0, 1, 2, or 3)." },
                  explanation: { type: Type.STRING, description: "Detailed step-by-step academic explanation." }
                },
                required: ["question", "options", "correctIndex", "explanation"]`;

const newSchema = `                properties: {
                  question: { type: Type.STRING, description: "The question statement." },
                  options: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Exactly four distinct option choices." },
                  correctIndex: { type: Type.INTEGER, description: "The 0-based index of the correct option (0, 1, 2, or 3)." },
                  explanation: { type: Type.STRING, description: "Detailed step-by-step academic explanation." },
                  hint: { type: Type.STRING, description: "A helpful, guiding hint that doesn't directly reveal the answer." }
                },
                required: ["question", "options", "correctIndex", "explanation", "hint"]`;

code = code.replace(oldSchema, newSchema);

const oldPrompt = `Each question MUST have exactly 4 distinct and plausible options, the correct answer index (0-3), and a clear academic explanation explaining why the correct option is right and others are wrong.`;
const newPrompt = `Each question MUST have exactly 4 distinct and plausible options, the correct answer index (0-3), a helpful hint that guides the student, and a clear academic explanation explaining why the correct option is right and others are wrong.`;

code = code.replace(oldPrompt, newPrompt);

fs.writeFileSync('server.ts', code);
