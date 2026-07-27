const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

code = code.replace(
  /<div className="min-h-screen text-slate-100 selection:bg-blue-500\/30 relative bg-black font-sans"/,
  `<div className={\`min-h-screen text-slate-100 selection:bg-blue-500/30 relative font-sans \${profile?.theme === 'light' ? 'theme-light' : 'bg-black'}\`}`
);

fs.writeFileSync('src/App.tsx', code);
