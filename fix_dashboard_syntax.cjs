const fs = require('fs');
let code = fs.readFileSync('src/components/DashboardView.tsx', 'utf8');
code = code.replace(/key=\{stat\.title\}\n\s*\}\n\s*\}\n\s*\}\n\s*className=/g, 'key={stat.title}\n            className=');
fs.writeFileSync('src/components/DashboardView.tsx', code);
