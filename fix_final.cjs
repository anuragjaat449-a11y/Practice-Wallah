const fs = require('fs');
let code = fs.readFileSync('src/components/SubjectiveView.tsx', 'utf8');

code = code.replace(
  /\{activeQuestion && studentAnswer && \([\s\S]*?\}\)\(\)\n                \)\}\n              <div className="flex items-center justify-between mt-2">/m,
  `<div className="flex items-center justify-between mt-2">`
);

fs.writeFileSync('src/components/SubjectiveView.tsx', code);
