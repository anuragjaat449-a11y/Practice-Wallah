const fs = require('fs');
let code = fs.readFileSync('src/components/SubjectiveView.tsx', 'utf8');

// The injected UI block that ended up in the wrong place:
const wrongInjected = `<div className="flex items-center justify-between mt-2">\\s*<span className="text-xs text-slate-500 italic">\\s*\\{studentAnswer\\.trim\\(\\)\\.split\\(/\\\\s\\+/\\)\\.filter\\(w => w\\.length > 0\\)\\.length\\} words\\s*</span>\\s*\\{activeQuestion && studentAnswer && \\(\\s*\\(\\(\\) => \\{\\s*const ws = getWordCountStatus\\(studentAnswer, activeQuestion\\.marks\\);\\s*if \\(ws\\.status === 'short'\\) \\{\\s*return <span className="text-\\[10px\\] font-bold text-amber-500 bg-amber-500/10 px-2 py-0\\.5 rounded-full">Too Short \\(min \\{ws\\.min\\}\\)</span>;\\s*\\}\\s*if \\(ws\\.status === 'long'\\) \\{\\s*return <span className="text-\\[10px\\] font-bold text-red-500 bg-red-500/10 px-2 py-0\\.5 rounded-full">Too Long \\(max \\{ws\\.max\\}\\)</span>;\\s*\\}\\s*if \\(ws\\.status === 'good'\\) \\{\\s*return <span className="text-\\[10px\\] font-bold text-emerald-500 bg-emerald-500/10 px-2 py-0\\.5 rounded-full">Perfect Length</span>;\\s*\\}\\s*return null;\\s*\\}\\)\\(\\)\\s*\\)\\}\\s*</div>\\s*</div>`;

// Replace it with the original closing divs
code = code.replace(new RegExp(wrongInjected), '</div></div>');

// Now find the REAL submit button
const submitButtonRegex = /(<\/div>\s*<\/div>\s*)(<button\s*type="submit"\s*disabled=\{isGrading \|\| !studentAnswer.trim\(\)\})/;
code = code.replace(submitButtonRegex, (match, divs, button) => {
  return `<div className="flex items-center justify-between mt-2">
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
            ` + button;
});

fs.writeFileSync('src/components/SubjectiveView.tsx', code);
