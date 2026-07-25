const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

code = code.replace(
  /<div className="flex items-center gap-3">[\s\S]*?<div className="h-11 w-11 rounded-xl bg-gradient-to-br from-emerald-neon to-emerald-400 text-emerald-950 font-black font-display text-lg flex items-center justify-center shadow-neon">\s*PW\s*<\/div>[\s\S]*?<div>\s*<h2 className="font-black font-display text-white text-base leading-none">PRACTICE WALLAH<\/h2>[\s\S]*?<span className="text-\[10px\] text-\[#91ab9d\] font-semibold mt-1 block">Syllabus-prep command<\/span>\s*<\/div>\s*<\/div>/,
  `<motion.div 
    initial={{ opacity: 0, y: -20, rotateX: 90 }}
    animate={{ opacity: 1, y: 0, rotateX: 0 }}
    transition={{ duration: 0.8, type: "spring", bounce: 0.5, delay: 0.2 }}
    className="flex items-center gap-3 group cursor-default"
  >
    <motion.div 
      whileHover={{ scale: 1.1, rotate: 360 }}
      transition={{ duration: 0.6 }}
      className="h-12 w-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-black font-display text-lg flex items-center justify-center shadow-[0_0_20px_rgba(59,130,246,0.3)] relative overflow-hidden"
    >
      <div className="absolute inset-0 bg-white/20 translate-y-[100%] group-hover:translate-y-[0%] transition-transform duration-300" />
      <span className="relative z-10">PW</span>
    </motion.div>
    <div>
      <motion.h2 
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.5, duration: 0.5 }}
        className="font-black font-display text-white text-base leading-none tracking-wide flex items-center gap-2"
      >
        PRACTICE WALLAH
        <Sparkles className="w-3 h-3 text-amber-400 animate-pulse" />
      </motion.h2>
      <motion.span 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
        className="text-[10px] text-blue-400/80 font-semibold mt-1 block uppercase tracking-widest"
      >
        Grind For Success
      </motion.span>
    </div>
  </motion.div>`
);

code = code.replace(
  /className="hidden lg:flex items-center justify-between border border-emerald-border\/40 bg-emerald-deep\/60 px-6 py-4 rounded-\[30px\] shadow-premium backdrop-blur-md"/,
  'className="hidden lg:flex items-center justify-between border border-white/5 bg-[#0f172a]/60 px-6 py-4 rounded-[30px] shadow-float backdrop-blur-md relative overflow-hidden"'
);

// Sidebar background
code = code.replace(
  /className=\{`lg:block w-72 shrink-0 border border-emerald-border\/40 bg-emerald-deep\/80 rounded-\[30px\] p-5 shadow-premium backdrop-blur-md flex flex-col justify-between overflow-auto sticky top-4 h-\[calc\(100vh-32px\)\] z-50 transition-all duration-300 \$\{/,
  'className={`lg:block w-72 shrink-0 border border-white/5 bg-[#0f172a]/80 rounded-[30px] p-5 shadow-float backdrop-blur-xl flex flex-col justify-between overflow-auto sticky top-4 h-[calc(100vh-32px)] z-50 transition-all duration-300 ${'
);

// Mobile top nav
code = code.replace(
  /className="lg:hidden flex items-center justify-between px-4 py-3 bg-emerald-deep\/90 border-b border-emerald-border\/40 sticky top-0 z-40 backdrop-blur-md"/,
  'className="lg:hidden flex items-center justify-between px-4 py-3 bg-[#020617]/90 border-b border-white/5 sticky top-0 z-40 backdrop-blur-md"'
);

// User profile section
code = code.replace(
  /className="rounded-2xl border border-emerald-border\/15 bg-white\/5 p-3\.5 space-y-1"/,
  'className="rounded-2xl border border-white/5 bg-black/40 p-3.5 space-y-1"'
);

// Change text colors in profile
code = code.replace(
  /<p className="text-xs text-\[#91ab9d\]\/80 leading-snug">/g,
  '<p className="text-xs text-blue-100/50 leading-snug">'
);

// Sidebar navigation rendering
code = code.replace(
  /return \(\s*<button[\s\S]*?<\/button>\s*\);/,
  `return (
    <motion.button
      whileHover={{ x: 4, backgroundColor: "rgba(255,255,255,0.05)" }}
      whileTap={{ scale: 0.96 }}
      key={item.id}
      onClick={() => {
        setPage(item.id);
        setIsSidebarOpen(false);
      }}
      className={\`w-full h-11 rounded-xl flex items-center justify-between px-3 text-sm font-bold transition-all cursor-pointer \${
        isActive
          ? "bg-blue-600/10 text-blue-400 border border-blue-500/30 shadow-[inset_0_0_20px_rgba(59,130,246,0.1)]"
          : "text-slate-400 hover:text-slate-200 border border-transparent"
      }\`}
    >
      <span className="flex items-center gap-2">
        <span className={\`text-[10px] font-black w-6 text-center rounded p-0.5 border font-mono transition-colors \${isActive ? "bg-blue-500/20 border-blue-500/30 text-blue-400" : "bg-white/5 border-white/10 text-slate-500"}\`}>
          {item.code}
        </span>
        {item.label}
      </span>
      {isActive && (
        <span className="h-2 w-2 rounded-full bg-blue-500 animate-pulse shadow-[0_0_10px_rgba(59,130,246,1)]" />
      )}
    </motion.button>
  );`
);

fs.writeFileSync('src/App.tsx', code);
console.log('App.tsx patched successfully');
