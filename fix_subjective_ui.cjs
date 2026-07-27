const fs = require('fs');
let code = fs.readFileSync('src/components/SubjectiveView.tsx', 'utf8');

// Add calculateWordStatus helper
const helper = `
  const getWordCountStatus = (text: string, marks: number) => {
    const words = text.trim().split(/\\s+/).filter(w => w.length > 0).length;
    let min = 0;
    let max = 200;
    
    if (marks <= 2) { min = 20; max = 50; }
    else if (marks === 3) { min = 50; max = 80; }
    else if (marks >= 4) { min = 100; max = 150; }
    
    if (words === 0) return { words, status: "empty", min, max };
    if (words < min) return { words, status: "short", min, max };
    if (words > max) return { words, status: "long", min, max };
    return { words, status: "good", min, max };
  };
`;

code = code.replace(/const handleSubjectChange = /, helper + '\n  const handleSubjectChange = ');

// Add UI
const ui = `<div className="flex items-center justify-between mt-2">
                <span className="text-xs text-slate-500 italic">
                  {studentAnswer.trim().split(/\\s+/).filter(w => w.length > 0).length} words
                </span>
                {activeQuestion && studentAnswer && (
                  (() => {
                    const ws = getWordCountStatus(studentAnswer, activeQuestion.marks);
                    if (ws.status === 'short') {
                      return <span className="text-[10px] font-bold text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-full">Too Short (min {ws.min})</span>;
                    }
                    if (ws.status === 'long') {
                      return <span className="text-[10px] font-bold text-red-500 bg-red-500/10 px-2 py-0.5 rounded-full">Too Long (max {ws.max})</span>;
                    }
                    if (ws.status === 'good') {
                      return <span className="text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full">Perfect Length</span>;
                    }
                    return null;
                  })()
                )}
              </div>
            </div>

            <button`;

code = code.replace(/<\/div>\s*<\/div>\s*<button/, ui);

fs.writeFileSync('src/components/SubjectiveView.tsx', code);
