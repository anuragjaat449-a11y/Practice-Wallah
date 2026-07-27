const fs = require('fs');
let code = fs.readFileSync('src/types.ts', 'utf8');
code = code.replace(
  'theme?: "dark" | "light";',
  'theme?: "dark" | "light";\n  language?: "en" | "hi";'
);
fs.writeFileSync('src/types.ts', code);
