const fs = require('fs');
let code = fs.readFileSync('src/components/SettingsView.tsx', 'utf8');

code = code.replace(/const \[soundEnabled,[\s\S]*?theme, setSoundEnabled\] = useState\(profile\.soundEnabled \?\? true\);/, 
  'const [soundEnabled, setSoundEnabled] = useState(profile.soundEnabled ?? true);\n  const [theme, setTheme] = useState(profile.theme || "dark");');

// We also need to find where to add `theme` to `onUpdateProfile` payload.
code = code.replace(
  /stream: Number\(classLevel\) >= 11 \? stream : "General",\s*soundEnabled,/,
  'stream: Number(classLevel) >= 11 ? stream : "General",\n      soundEnabled,\n      theme,'
);

fs.writeFileSync('src/components/SettingsView.tsx', code);
