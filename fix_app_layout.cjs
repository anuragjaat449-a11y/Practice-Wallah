const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// Replace mobile header
code = code.replace(
  /<header className="lg:hidden h-16 border-b border-white\/10\/20 bg-slate-900\/90 backdrop-blur-md px-4 flex items-center justify-between sticky top-0 z-40">[\s\S]*?<\/header>/,
  `<header className="lg:hidden h-16 border-b border-white/5 bg-[#0f172a]/90 backdrop-blur-md px-4 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-blue-500 text-white font-black font-display text-xs flex items-center justify-center">
            PW
          </div>
          <span className="font-black font-display text-white text-sm tracking-tight">PRACTICE WALLAH</span>
        </div>
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="p-2 rounded-xl border border-white/5 bg-white/5 text-white active:scale-95 transition-transform"
        >
          {isSidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>`
);

// Replace layout wrapper and sidebar
code = code.replace(
  /<div className="max-w-\[1600px\] mx-auto p-4 flex gap-6 min-h-\[calc\(100vh-24px\)\] relative">/,
  `{isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
      <div className="max-w-[1600px] mx-auto p-2 sm:p-4 flex gap-4 lg:gap-6 min-h-[calc(100vh-64px)] lg:min-h-screen relative">`
);

code = code.replace(
  /<aside\s+className={`lg:block w-72 shrink-0 border border-white\/5 bg-\[#0f172a\]\/80 rounded-\[30px\] p-5 shadow-float backdrop-blur-xl flex flex-col justify-between overflow-auto sticky top-4 h-\[calc\(100vh-32px\)\] z-50 transition-all duration-300 \${[\s\S]*?}`}\s*>/,
  `<aside
          className={\`fixed lg:sticky top-0 lg:top-4 inset-y-0 left-0 z-50 w-[280px] lg:w-72 shrink-0 border-r lg:border border-white/5 bg-[#0f172a]/95 lg:bg-[#0f172a]/80 lg:rounded-[30px] p-5 shadow-float lg:backdrop-blur-xl flex flex-col justify-between overflow-y-auto overflow-x-hidden h-screen lg:h-[calc(100vh-32px)] transition-transform duration-300 \${
            isSidebarOpen
              ? "translate-x-0"
              : "-translate-x-full lg:translate-x-0"
          }\`}
        >`
);

// Remove the inline X button from sidebar since we have the backdrop and header menu button
code = code.replace(
  /<button className="lg:hidden text-white active:scale-95 transition-transform" onClick={\(\) => setIsSidebarOpen\(false\)}>\s*<X className="h-5 w-5" \/>\s*<\/button>/,
  ``
);

// Update gap inside main wrapper
code = code.replace(
  /<main className="flex-1 min-w-0 flex flex-col gap-6">/,
  `<main className="flex-1 min-w-0 flex flex-col gap-4 lg:gap-6">`
);

fs.writeFileSync('src/App.tsx', code);
