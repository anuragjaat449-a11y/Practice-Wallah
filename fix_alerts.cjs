const fs = require('fs');
const path = require('path');

const dir = 'src/components';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.tsx'));

files.forEach(file => {
  const filePath = path.join(dir, file);
  let code = fs.readFileSync(filePath, 'utf8');
  code = code.replace(/alert\(/g, 'console.log(');
  fs.writeFileSync(filePath, code);
});

let app = fs.readFileSync('src/App.tsx', 'utf8');
app = app.replace(/alert\(/g, 'console.log(');
fs.writeFileSync('src/App.tsx', app);
