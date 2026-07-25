const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// Fix the mobile header
code = code.replace(
  /<header className="lg:hidden flex items-center justify-between px-4 py-3 bg-\[#020617\]\/90 border-b border-white\/5 sticky top-0 z-40 backdrop-blur-md">/,
  '<motion.header className="lg:hidden flex items-center justify-between px-4 py-3 bg-[#020617]/90 border-b border-white/5 sticky top-0 z-40 backdrop-blur-md">'
);

// Fix AnimatePresence closing
code = code.replace(
  /<\/AnimatePresence>(\s*)<\/TutorView>(\s*)\}\)(\s*)<\/motion\.div>(\s*)<\/AnimatePresence>/,
  '</TutorView>\n                )\n              }\n            </motion.div>\n          </AnimatePresence>'
);

fs.writeFileSync('src/App.tsx', code);
