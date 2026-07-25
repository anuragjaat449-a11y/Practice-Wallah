const fs = require('fs');
let app = fs.readFileSync('src/App.tsx', 'utf8');

// Remove motion from sidebar items
app = app.replace(/<motion\.button[\s\S]*?key=\{item\.id\}/g, '<button\n      key={item.id}');
app = app.replace(/<\/motion\.button>/g, '</button>');

// Remove motion from header h2 and span
app = app.replace(/<motion\.h2[\s\S]*?className="font-black/g, '<h2 className="font-black');
app = app.replace(/<\/motion\.h2>/g, '</h2>');

app = app.replace(/<motion\.span[\s\S]*?className="text-\[10px\]/g, '<span className="text-[10px]');
app = app.replace(/<\/motion\.span>/g, '</span>');

// Keep the root motion.div and logo motion.div for the Practice Wallah header

fs.writeFileSync('src/App.tsx', app);
