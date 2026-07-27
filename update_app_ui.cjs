const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const profileCardPattern = /<div className="rounded-2xl border border-white\/5 bg-black\/40 p-3\.5 space-y-1">\s*<h4 className="font-bold text-white text-sm">\{profile\.name\}<\/h4>\s*<p className="text-xs text-blue-100\/50 leading-snug">\s*Class \{profile\.classLevel\} · \{profile\.board\} · \{profile\.stream\}\s*<\/p>\s*<\/div>/;

const newProfileCard = `<div className="rounded-2xl border border-white/5 bg-black/40 p-3.5 space-y-2">
              <div>
                <h4 className="font-bold text-white text-sm">{profile.name}</h4>
                <p className="text-xs text-blue-100/50 leading-snug">
                  Class {profile.classLevel} · {profile.board} · {profile.stream}
                </p>
              </div>
              <div className="flex items-center gap-2 pt-2 border-t border-white/10">
                <div className="flex-1 bg-white/10 rounded-full h-1.5 overflow-hidden">
                  <div 
                    className="bg-blue-500 h-full rounded-full" 
                    style={{ width: \`\${((profile.xp || 0) % 500) / 5}%\` }}
                  />
                </div>
                <div className="flex items-center gap-1 text-[10px] font-bold text-blue-400">
                  <span className="px-1.5 py-0.5 rounded bg-blue-500/20 border border-blue-500/30">
                    LVL {profile.level || 1}
                  </span>
                </div>
              </div>
            </div>`;

code = code.replace(profileCardPattern, newProfileCard);

fs.writeFileSync('src/App.tsx', code);
