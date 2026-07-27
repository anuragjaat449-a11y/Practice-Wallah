const fs = require('fs');
let code = fs.readFileSync('src/components/SettingsView.tsx', 'utf8');

code = code.replace(/theme,\s*theme,/, 'theme,');

fs.writeFileSync('src/components/SettingsView.tsx', code);
