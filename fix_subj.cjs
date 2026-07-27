const fs = require('fs');
let code = fs.readFileSync('src/components/SubjectiveView.tsx', 'utf8');

code = code.replace(
  'export const SubjectiveView: React.FC<SubjectiveViewProps> = ({\n  subjects,\n  chapterMap,\n  onSaveFormula,\n}) => {',
  'export const SubjectiveView: React.FC<SubjectiveViewProps> = ({\n  profile,\n  subjects,\n  chapterMap,\n  onSaveFormula,\n}) => {'
);
fs.writeFileSync('src/components/SubjectiveView.tsx', code);
