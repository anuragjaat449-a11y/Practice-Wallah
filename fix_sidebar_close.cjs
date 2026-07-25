const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

code = code.replace(
  /onClick=\{\(\) => setPage\(item\.id\)\}/g,
  `onClick={() => { setPage(item.id); setIsSidebarOpen(false); }}`
);

fs.writeFileSync('src/App.tsx', code);
