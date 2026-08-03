const fs = require('fs');
let code = fs.readFileSync('src/components/MultiplayerView.tsx', 'utf8');

code = code.replace(`  const isHost = room.hostId === playerId;\n`, ``);

fs.writeFileSync('src/components/MultiplayerView.tsx', code);
