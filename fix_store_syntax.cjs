const fs = require('fs');
let content = fs.readFileSync('src/components/StoreView.tsx', 'utf-8');
content = content.replace(/\\\`/g, '\`');
content = content.replace(/\\\$/g, '$');
fs.writeFileSync('src/components/StoreView.tsx', content);
