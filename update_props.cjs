const fs = require('fs');

// 1. PracticeView
let code = fs.readFileSync('src/components/PracticeView.tsx', 'utf8');
code = code.replace(
  'import { Subject, TestRecord, AIQuestion, CustomMockMistake, ErrorLogItem } from "../types";',
  'import { Subject, TestRecord, AIQuestion, CustomMockMistake, ErrorLogItem, StudentProfile } from "../types";'
);
code = code.replace(
  'interface PracticeViewProps {\n  subjects: Subject[];',
  'interface PracticeViewProps {\n  profile: StudentProfile | null;\n  subjects: Subject[];'
);
code = code.replace(
  'export const PracticeView: React.FC<PracticeViewProps> = ({\n  subjects,',
  'export const PracticeView: React.FC<PracticeViewProps> = ({\n  profile,\n  subjects,'
);
fs.writeFileSync('src/components/PracticeView.tsx', code);

// 2. SubjectiveView
code = fs.readFileSync('src/components/SubjectiveView.tsx', 'utf8');
code = code.replace(
  'import { Subject } from "../types";',
  'import { Subject, StudentProfile } from "../types";'
);
code = code.replace(
  'interface SubjectiveViewProps {\n  subjects: Subject[];',
  'interface SubjectiveViewProps {\n  profile: StudentProfile | null;\n  subjects: Subject[];'
);
code = code.replace(
  'export const SubjectiveView: React.FC<SubjectiveViewProps> = ({ subjects, chapterMap, onSaveFormula }) => {',
  'export const SubjectiveView: React.FC<SubjectiveViewProps> = ({ profile, subjects, chapterMap, onSaveFormula }) => {'
);
fs.writeFileSync('src/components/SubjectiveView.tsx', code);

// 3. App.tsx
code = fs.readFileSync('src/App.tsx', 'utf8');
code = code.replace(
  '<PracticeView\n            subjects={subjects}\n            chapterMap={chapterMap}',
  '<PracticeView\n            profile={profile}\n            subjects={subjects}\n            chapterMap={chapterMap}'
);
code = code.replace(
  '<SubjectiveView\n            subjects={subjects}\n            chapterMap={chapterMap}',
  '<SubjectiveView\n            profile={profile}\n            subjects={subjects}\n            chapterMap={chapterMap}'
);
fs.writeFileSync('src/App.tsx', code);
