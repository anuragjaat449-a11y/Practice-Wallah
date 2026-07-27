const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

code = code.replace(/import \{ PacingView \} from "\.\/components\/PacingView";\n/, '');
code = code.replace(/^[ \t]*\{ id: "pacing", label: "Pacing Guide", code: "PG" \},\n/m, '');
code = code.replace(/^[ \t]*pacing: <PacingView \/>,\n/m, '');

fs.writeFileSync('src/App.tsx', code);
