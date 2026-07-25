const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

code = code.replace(/window\.location\.reload\(\);/, `
      setProfile(null);
      setProgress({});
      setChaptersState({});
      setTasks([]);
      setTestHistory([]);
      setErrors([]);
      setFormulas({});
      setChats([]);
      setStreak(0);
      setFocus({ total: 1500, left: 1500, sessions: 0, mode: "Focus" });
      setChapterNotes({});
      setPage("dashboard");
`);
fs.writeFileSync('src/App.tsx', code);
