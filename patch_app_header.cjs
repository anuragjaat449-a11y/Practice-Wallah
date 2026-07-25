const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// Replace Top header stats summaries
code = code.replace(
  /className="hidden lg:flex items-center justify-between border border-white\/5 bg-\[#0f172a\]\/60 px-6 py-4 rounded-\[30px\] shadow-float backdrop-blur-md relative overflow-hidden"/,
  'className="hidden lg:flex items-center justify-between border border-white/5 bg-[#0f172a]/60 px-6 py-4 rounded-[30px] shadow-float backdrop-blur-xl relative overflow-hidden"'
);

// We need to use <motion.header> and wrap the main section
code = code.replace(
  /<header className="hidden lg:flex items-center justify-between border border-white\/5 bg-\[#0f172a\]\/60 px-6 py-4 rounded-\[30px\] shadow-float backdrop-blur-xl relative overflow-hidden">/,
  '<motion.header initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }} className="hidden lg:flex items-center justify-between border border-white/5 bg-[#0f172a]/80 px-6 py-4 rounded-[30px] shadow-float backdrop-blur-xl relative overflow-hidden">'
);
code = code.replace(
  /<\/header>/,
  '</motion.header>'
);

// We should replace any remaining 'emerald' occurrences in App.tsx to fit the new blue theme.
// We'll leave `PracticeView` etc for later if needed, but let's change it globally in App.tsx.
code = code.replace(/text-emerald-neon/g, 'text-blue-400');
code = code.replace(/bg-emerald-neon\/15/g, 'bg-blue-600/10');
code = code.replace(/bg-emerald-neon\/10/g, 'bg-blue-600/10');
code = code.replace(/bg-emerald-neon\/20/g, 'bg-blue-600/20');
code = code.replace(/border-emerald-neon\/30/g, 'border-blue-500/30');
code = code.replace(/bg-emerald-neon/g, 'bg-blue-500');
code = code.replace(/emerald-deep/g, 'slate-900');
code = code.replace(/emerald-dark/g, 'slate-800');
code = code.replace(/emerald-border/g, 'white/10');

// Replace AnimatePresence wrap around main body
code = code.replace(
  /<main className="flex-1 min-w-0 flex flex-col gap-6">/,
  '<main className="flex-1 min-w-0 flex flex-col gap-6"><AnimatePresence mode="wait">'
);

// Add motion.div inside AnimatePresence for page transitions
code = code.replace(
  /\{page === "dashboard" && \(/g,
  '<motion.div key={page} initial={{ opacity: 0, y: 10, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -10, scale: 0.98 }} transition={{ duration: 0.3 }} className="flex-1 flex flex-col">\n{page === "dashboard" && ('
);

// Close the AnimatePresence at the end of the main viewport before </main>
code = code.replace(
  /\{page === "tutor" && \([\s\S]*?<\/TutorView>[\s\S]*?\)\}/,
  (match) => {
    return match + '\n</motion.div>\n</AnimatePresence>';
  }
);

fs.writeFileSync('src/App.tsx', code);
console.log('App.tsx header patched successfully');
