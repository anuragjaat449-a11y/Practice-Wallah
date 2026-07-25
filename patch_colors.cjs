const fs = require('fs');
const path = require('path');

const dir = 'src/components';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.tsx'));

files.forEach(file => {
  const filePath = path.join(dir, file);
  let code = fs.readFileSync(filePath, 'utf8');

  // Replace emerald neon and dark themes with blue
  code = code.replace(/text-emerald-neon/g, 'text-blue-400');
  code = code.replace(/bg-emerald-neon\/15/g, 'bg-blue-600/10');
  code = code.replace(/bg-emerald-neon\/10/g, 'bg-blue-600/10');
  code = code.replace(/bg-emerald-neon\/20/g, 'bg-blue-600/20');
  code = code.replace(/border-emerald-neon\/30/g, 'border-blue-500/30');
  code = code.replace(/bg-emerald-neon/g, 'bg-blue-500');
  
  code = code.replace(/emerald-deep\/60/g, 'slate-900/60');
  code = code.replace(/emerald-deep\/80/g, 'slate-900/80');
  code = code.replace(/emerald-deep/g, 'slate-900');
  
  code = code.replace(/emerald-dark\/50/g, 'slate-800/50');
  code = code.replace(/emerald-dark\/80/g, 'slate-800/80');
  code = code.replace(/emerald-dark/g, 'slate-800');
  
  code = code.replace(/emerald-border\/10/g, 'white/5');
  code = code.replace(/emerald-border\/15/g, 'white/10');
  code = code.replace(/emerald-border\/20/g, 'white/10');
  code = code.replace(/emerald-border\/40/g, 'white/20');
  code = code.replace(/emerald-border/g, 'white/10');
  
  code = code.replace(/emerald-950/g, 'blue-950');
  
  // also replace custom shadow
  code = code.replace(/shadow-premium/g, 'shadow-float');
  
  fs.writeFileSync(filePath, code);
});

console.log('Components colors patched successfully');
