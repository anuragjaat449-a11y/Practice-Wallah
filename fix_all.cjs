const fs = require('fs');

// 1. Remove window.confirm
const replaceConfirm = (file) => {
  let content = fs.readFileSync(file, 'utf8');
  // Just strip the confirm checks entirely, making them always run
  content = content.replace(/if \(!window\.confirm\([^)]*\)\) return;/g, '');
  content = content.replace(/if \(window\.confirm\([^)]*\)\) \{/g, '{');
  fs.writeFileSync(file, content);
};

replaceConfirm('src/App.tsx');
replaceConfirm('src/components/SettingsView.tsx');
replaceConfirm('src/components/NotesView.tsx');
replaceConfirm('src/components/PracticeView.tsx');

// 2. Remove syllabus blueprint feature
let app = fs.readFileSync('src/App.tsx', 'utf8');
// import
app = app.replace(/import \{ BlueprintView \} from "\.\/components\/BlueprintView";\n?/, '');
// sidebar
app = app.replace(/\s*\{\s*id:\s*"blueprint",\s*label:\s*"Syllabus Blueprint",\s*code:\s*"SB"\s*\},\n?/, '');
// routing
app = app.replace(/blueprint:\s*\([\s\S]*?classLevel=\{profile\.classLevel\}\s*\/>\s*\),\n?/, '');

// 3. Remove AnimatePresence
app = app.replace(/<AnimatePresence mode="wait">/g, '');
app = app.replace(/<\/AnimatePresence>/g, '');
app = app.replace(/, AnimatePresence/g, '');

fs.writeFileSync('src/App.tsx', app);

console.log('Fixed all issues');
