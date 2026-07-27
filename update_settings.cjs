const fs = require('fs');
let code = fs.readFileSync('src/components/SettingsView.tsx', 'utf8');

// Add theme state
code = code.replace(
  /const \[soundEnabled, setSoundEnabled\] = useState\(profile\?.soundEnabled \?\? true\);/,
  `const [soundEnabled, setSoundEnabled] = useState(profile?.soundEnabled ?? true);
  const [theme, setTheme] = useState(profile?.theme || 'dark');`
);

// Update profile submit
code = code.replace(
  /soundEnabled,/,
  `soundEnabled,
      theme,`
);

// Add theme UI
const themeUI = `
          <div className="space-y-1">
            <label className="text-xs font-bold text-[#91ab9d] uppercase">App Theme</label>
            <div className="flex gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="theme"
                  value="dark"
                  checked={theme === 'dark'}
                  onChange={() => setTheme('dark')}
                  className="text-blue-400"
                />
                <span className="text-sm font-bold text-white">Dark Mode</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="theme"
                  value="light"
                  checked={theme === 'light'}
                  onChange={() => setTheme('light')}
                  className="text-blue-400"
                />
                <span className="text-sm font-bold text-white">Light Mode (Classic)</span>
              </label>
            </div>
          </div>
          <div className="flex items-center gap-3 pt-2">`;
code = code.replace(/<div className="flex items-center gap-3 pt-2">/, themeUI);

fs.writeFileSync('src/components/SettingsView.tsx', code);
