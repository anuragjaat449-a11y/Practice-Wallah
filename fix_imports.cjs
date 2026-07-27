const fs = require('fs');
let code = fs.readFileSync('src/components/PracticeView.tsx', 'utf8');

if (!code.includes("import { playSound }")) {
  code = code.replace(
    'import { Subject, TestRecord, AIQuestion, CustomMockMistake, ErrorLogItem } from "../types";',
    'import { Subject, TestRecord, AIQuestion, CustomMockMistake, ErrorLogItem } from "../types";\nimport { playSound } from "../lib/audio";\nimport { awardXP } from "../lib/xp";\nimport { Zap, Timer } from "lucide-react";'
  );
} else {
  // If they are there but Zap/Timer are missing
  if (!code.includes("Zap") || !code.includes("Timer")) {
    code = code.replace(
      'import { Subject, TestRecord, AIQuestion, CustomMockMistake, ErrorLogItem } from "../types";',
      'import { Subject, TestRecord, AIQuestion, CustomMockMistake, ErrorLogItem } from "../types";\nimport { Zap, Timer } from "lucide-react";'
    );
  }
}

fs.writeFileSync('src/components/PracticeView.tsx', code);
