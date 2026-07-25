const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

code = code.replace(/import \{ motion \} from "motion\/react";\n?/g, '');
code = code.replace(/<motion\.header/g, '<header');
code = code.replace(/<\/motion\.header>/g, '</header>');
code = code.replace(/<motion\.div/g, '<div');
code = code.replace(/<\/motion\.div>/g, '</div>');
code = code.replace(/initial=\{[^}]*\}\s*/g, '');
code = code.replace(/animate=\{[^}]*\}\s*/g, '');
code = code.replace(/transition=\{[^}]*\}\s*/g, '');
code = code.replace(/whileHover=\{[^}]*\}\s*/g, '');

fs.writeFileSync('src/App.tsx', code);
