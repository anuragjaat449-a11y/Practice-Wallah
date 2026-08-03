const fs = require('fs');
let code = fs.readFileSync('src/components/MultiplayerView.tsx', 'utf8');

code = code.replace(`  const [usedHint, setUsedHint] = useState(false);\n  const [timeLeft, setTimeLeft] = useState<number | null>(null);\n\n  useEffect`, `  useEffect`);

fs.writeFileSync('src/components/MultiplayerView.tsx', code);
