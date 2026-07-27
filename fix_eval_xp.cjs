const fs = require('fs');
let code = fs.readFileSync('src/components/SubjectiveView.tsx', 'utf8');

code = code.replace(
  /import \{ \w+(?:, \w+)* \} from "lucide-react";/,
  $& + `\nimport { playSound } from "../lib/audio";\nimport { awardXP } from "../lib/xp";`
);

code = code.replace(
  /setEvaluation\(data\);/,
  `setEvaluation(data);
      if (data.score > 0) {
        awardXP(data.score * 10);
        playSound(data.score === activeQuestion.marks ? "correct" : "tick");
      } else {
        playSound("wrong");
      }`
);

fs.writeFileSync('src/components/SubjectiveView.tsx', code);
