const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

code = code.replace(
  '<PracticeView\n                    subjects={activeSubjects}',
  '<PracticeView\n                    profile={profile}\n                    subjects={activeSubjects}'
);

code = code.replace(
  '<SubjectiveView\n                    subjects={activeSubjects}',
  '<SubjectiveView\n                    profile={profile}\n                    subjects={activeSubjects}'
);

fs.writeFileSync('src/App.tsx', code);
