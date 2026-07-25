const fs = require('fs');
let code = fs.readFileSync('src/components/DashboardView.tsx', 'utf8');

code = code.replace(/import \{ motion \} from "motion\/react";\n?/g, '');
code = code.replace(/<motion\.div/g, '<div');
code = code.replace(/<\/motion\.div>/g, '</div>');
code = code.replace(/initial=\{[^}]*\}\s*/g, '');
code = code.replace(/animate=\{[^}]*\}\s*/g, '');
code = code.replace(/transition=\{[^}]*\}\s*/g, '');

fs.writeFileSync('src/components/DashboardView.tsx', code);
