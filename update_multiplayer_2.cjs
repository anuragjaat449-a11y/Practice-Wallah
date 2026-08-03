const fs = require('fs');
let code = fs.readFileSync('src/components/MultiplayerView.tsx', 'utf8');

const oldCreationUI = `            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-[#91ab9d] uppercase">Target Subject</label>
                <select
                  value={selectedSub}
                  onChange={(e) => {
                    setSelectedSub(e.target.value);
                    setSelectedChapter(chapterMap[e.target.value]?.[0] || "");
                  }}
                  className="h-11 w-full rounded-xl border border-white/10 bg-[#07120f] px-3 text-sm text-white focus:border-blue-500 focus:outline-none"
                >
                  {subjects.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-[#91ab9d] uppercase">Target Chapter</label>
                <select
                  value={selectedChapter}
                  onChange={(e) => setSelectedChapter(e.target.value)}
                  className="h-11 w-full rounded-xl border border-white/10 bg-[#07120f] px-3 text-sm text-white focus:border-blue-500 focus:outline-none"
                >
                  {(chapterMap[selectedSub] || []).map((ch) => (
                    <option key={ch} value={ch}>
                      {ch}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1 md:col-span-2">
                <label className="text-xs font-bold text-[#91ab9d] uppercase">Number of Questions</label>
                <select
                  value={questionCount}
                  onChange={(e) => setQuestionCount(Number(e.target.value))}
                  className="h-11 w-full rounded-xl border border-white/10 bg-[#07120f] px-3 text-sm text-white focus:border-blue-500 focus:outline-none"
                >
                  <option value={10}>10 Questions</option>
                  <option value={30}>30 Questions</option>
                  <option value={50}>50 Questions</option>
                </select>
              </div>
            </div>`;

const newCreationUI = `            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-[#91ab9d] uppercase">Number of Questions (Time Limit)</label>
                <select
                  value={questionCount}
                  onChange={(e) => setQuestionCount(Number(e.target.value))}
                  className="h-11 w-full rounded-xl border border-white/10 bg-[#07120f] px-3 text-sm text-white focus:border-blue-500 focus:outline-none"
                >
                  <option value={10}>10 Questions (5 Mins)</option>
                  <option value={30}>30 Questions (15 Mins)</option>
                  <option value={50}>50 Questions (30 Mins)</option>
                </select>
              </div>
            </div>`;

code = code.replace(oldCreationUI, newCreationUI);
fs.writeFileSync('src/components/MultiplayerView.tsx', code);
