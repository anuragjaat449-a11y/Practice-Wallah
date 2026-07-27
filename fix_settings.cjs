const fs = require('fs');
let code = fs.readFileSync('src/components/SettingsView.tsx', 'utf8');

code = code.replace(/const \[theme,[\s\S]*?language, setTheme\] = useState\(profile\.theme \|\| "dark"\);/, 'const [theme, setTheme] = useState(profile.theme || "dark");');

fs.writeFileSync('src/components/SettingsView.tsx', code);
