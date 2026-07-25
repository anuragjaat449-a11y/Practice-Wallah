const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

code = code.replace(/<div\s+\}\s+\}\s+\}\s+className/g, '<div className');
code = code.replace(/<div\s+\}\s+\}\s+className/g, '<div className');
code = code.replace(/<div\s+\}\s+className/g, '<div className');

code = code.replace(/<header\s+\}\s+\}\s+\}\s+className/g, '<header className');
code = code.replace(/<header\s+\}\s+\}\s+className/g, '<header className');
code = code.replace(/<header\s+\}\s+className/g, '<header className');

fs.writeFileSync('src/App.tsx', code);
