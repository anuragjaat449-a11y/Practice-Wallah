const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const analyzeResultsStr = `// Endpoint: Deep Analysis of Mock Results
  app.post("/api/gemini/analyze-results", async (req, res) => {
    try {
      const { testHistory, classLevel, stream } = req.body;
      
      if (!testHistory || testHistory.length === 0) {
        return res.status(400).json({ error: "No test history available to analyze." });
      }

      const systemInstruction = \`You are an expert academic counselor and data analyst for students.
  Analyze the provided test history for the student (Class \${classLevel} \${stream}).
  Identify their overall strengths (which subjects/chapters they score highest in consistently),
  their weaknesses (topics they struggle with, scores below 70%), 
  and actionable advice (e.g. "Focus on learning formulas in X").
  Format the response securely in the requested JSON format.\`;

      const contents = \`Test History Data:\\n\` + JSON.stringify(testHistory.slice(0, 50), null, 2);

      const response = await generateContentWithRetry({
        model: "gemini-3.6-flash",
        contents,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              strengths: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "List of strong topics/chapters and why they are strong.",
              },
              weaknesses: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "List of weak topics/chapters and specific struggles (e.g. formulas, theory, calculations).",
              },
              actionableAdvice: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Specific, actionable study tips to improve the weaknesses.",
              },
              overallRemarks: {
                type: Type.STRING,
                description: "A short paragraph summarizing their performance trajectory.",
              }
            },
            required: ["strengths", "weaknesses", "actionableAdvice", "overallRemarks"]
          }
        }
      });

      res.json(JSON.parse(response.text || "{}"));
    } catch (err: any) {
      console.error("Analysis Error:", err);
      res.status(500).json({ error: err.message || "Failed to analyze results." });
    }
  });`;

// Remove from old location
const regex = /\/\/ Endpoint: Deep Analysis of Mock Results[\s\S]*?res\.status\(500\)\.json\(\{ error: err\.message \|\| "Failed to analyze results\." \}\);\n\s*\}\n\s*\}\);\n/g;
code = code.replace(regex, '');

// Insert before startServer
code = code.replace(
  '// Serve Vite dev server in development or pre-built static files in production',
  analyzeResultsStr + '\n\n// Serve Vite dev server in development or pre-built static files in production'
);

fs.writeFileSync('server.ts', code);
