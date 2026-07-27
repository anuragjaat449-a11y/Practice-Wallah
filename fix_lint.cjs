const fs = require('fs');
let pvCode = fs.readFileSync('src/components/PracticeView.tsx', 'utf8');
pvCode = pvCode.replace(/setSelectedCh\(chapters\[0\] \|\| ""\);/g, 'setSelectedChapters(chapters[0] ? [chapters[0]] : []);');
fs.writeFileSync('src/components/PracticeView.tsx', pvCode);

let svCode = fs.readFileSync('src/components/SubjectiveView.tsx', 'utf8');
svCode = svCode.replace(/setSelectedCh\(chapters\[0\] \|\| ""\);/g, 'setSelectedChapters(chapters[0] ? [chapters[0]] : []);');

const toggleChapterFn = `
  const handleToggleChapter = (ch: string) => {
    setSelectedChapters(prev => prev.includes(ch) ? prev.filter(c => c !== ch) : [...prev, ch]);
  };
`;
svCode = svCode.replace(/const handleSubjectChange = \(subId: string\) => \{/, toggleChapterFn + '\n  const handleSubjectChange = (subId: string) => {');

fs.writeFileSync('src/components/SubjectiveView.tsx', svCode);
