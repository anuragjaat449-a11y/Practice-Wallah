const fs = require('fs');
const path = require('path');

const dir = 'src/components';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.tsx'));

files.forEach(file => {
  const filePath = path.join(dir, file);
  let code = fs.readFileSync(filePath, 'utf8');

  // Find classNames on buttons and add active:scale-95
  code = code.replace(/<button([^>]*)className="([^"]*)"/g, (match, p1, p2) => {
    if (!p2.includes('active:scale-95')) {
      return `<button${p1}className="${p2} active:scale-95 transition-transform"`;
    }
    return match;
  });
  
  fs.writeFileSync(filePath, code);
});

// App.tsx
let appCode = fs.readFileSync('src/App.tsx', 'utf8');
appCode = appCode.replace(/<button([^>]*)className="([^"]*)"/g, (match, p1, p2) => {
    if (!p2.includes('active:scale-95')) {
      return `<button${p1}className="${p2} active:scale-95 transition-transform"`;
    }
    return match;
});
fs.writeFileSync('src/App.tsx', appCode);

console.log('Buttons tap effect patched successfully');
