const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const regex = /explanation: "([^"]+)"/g;
code = code.replace(regex, 'explanation: "$1",\n        hint: "Think about the basic formula or definition related to this concept."');

fs.writeFileSync('server.ts', code);
