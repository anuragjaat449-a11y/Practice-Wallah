const fs = require('fs');
let code = fs.readFileSync('src/components/PracticeView.tsx', 'utf8');

// 1. Add questionCount state
const stateOld = `  const [selectedSub, setSelectedSub] = useSessionState("pv_selectedSub", subjects[0]?.id || "physics");
  const [selectedChapters, setSelectedChapters] = useSessionState<string[]>("pv_selectedChapters", [chapterMap[selectedSub]?.[0] || ""]);
  const [isLoading, setIsLoading] = useState(false);`;

const stateNew = `  const [selectedSub, setSelectedSub] = useSessionState("pv_selectedSub", subjects[0]?.id || "physics");
  const [selectedChapters, setSelectedChapters] = useSessionState<string[]>("pv_selectedChapters", [chapterMap[selectedSub]?.[0] || ""]);
  const [questionCount, setQuestionCount] = useSessionState<number>("pv_questionCount", 10);
  const [isLoading, setIsLoading] = useState(false);`;
code = code.replace(stateOld, stateNew);

// 2. Add count to payload
const fetchOld = `        body: JSON.stringify({
          classLevel: profile?.classLevel || "12",
          board: profile?.board || "CBSE",
          subject: subName,
          chapter: selectedChapters.join(", "),
          previousQuestions,
        }),`;

const fetchNew = `        body: JSON.stringify({
          classLevel: profile?.classLevel || "12",
          board: profile?.board || "CBSE",
          subject: subName,
          chapter: selectedChapters.join(", "),
          previousQuestions,
          count: questionCount,
        }),`;
code = code.replace(fetchOld, fetchNew);

// 3. Update score in onAddTestRecord
const addRecordOld = `    onAddTestRecord({
      date: new Date().toISOString().slice(0, 10),
      score: isCorrect ? 100 : 0,
      subject: currentQuestion.subject,
      chapter: currentQuestion.chapter,
      questionText: currentQuestion.question,
    });`;

const addRecordNew = `    onAddTestRecord({
      date: new Date().toISOString().slice(0, 10),
      score: isCorrect ? (currentQuestion.usedHint ? 50 : 100) : 0,
      subject: currentQuestion.subject,
      chapter: currentQuestion.chapter,
      questionText: currentQuestion.question,
    });`;
code = code.replace(addRecordOld, addRecordNew);

// 4. Update the rapid fire UI to include the dropdown.
const uiOld = `                <div className="space-y-1 mt-4 border-t border-white/5 pt-4">
                  <label className="text-[10px] font-bold text-[#91ab9d] uppercase">Specific Chapters (Optional)</label>
                  <div className="flex flex-wrap gap-2">`;
const uiNew = `                <div className="space-y-1 mt-4 border-t border-white/5 pt-4">
                  <label className="text-[10px] font-bold text-[#91ab9d] uppercase">Number of Questions</label>
                  <select
                    value={questionCount}
                    onChange={(e) => setQuestionCount(Number(e.target.value))}
                    className="h-11 w-full rounded-xl border border-white/10/20 bg-[#07120f] px-3 text-sm text-white focus:border-emerald-neon focus:outline-none mb-4"
                  >
                    <option value={10}>10 Questions (Short)</option>
                    <option value={30}>30 Questions (Medium)</option>
                    <option value={50}>50 Questions (Long)</option>
                  </select>
                  
                  <label className="text-[10px] font-bold text-[#91ab9d] uppercase">Specific Chapters (Optional)</label>
                  <div className="flex flex-wrap gap-2">`;
code = code.replace(uiOld, uiNew);

// 5. Add hint UI in question view
// Find where the question options end
const questionOptsEndOld = `                      ))}
                    </div>
                  </div>
                )}
              </div>
              </div>
            )}`;

const questionOptsEndNew = `                      ))}
                    </div>

                    {/* Hint System */}
                    {currentQuestion.answeredIndex === undefined && (
                      <div className="mt-6 pt-4 border-t border-white/5 flex justify-end">
                        {!currentQuestion.usedHint ? (
                          <button
                            onClick={() => {
                              const newQuestions = [...questions];
                              newQuestions[currentQuestionIndex] = {
                                ...currentQuestion,
                                usedHint: true
                              };
                              setQuestions(newQuestions);
                            }}
                            className="px-4 py-2 bg-amber-400/10 text-amber-400 hover:bg-amber-400/20 rounded-lg text-xs font-bold transition-colors flex items-center gap-2"
                          >
                            <Sparkles className="h-3 w-3" /> Reveal Hint (Half Marks if Correct)
                          </button>
                        ) : (
                          <div className="w-full p-4 bg-amber-400/10 border border-amber-400/20 rounded-xl text-sm text-amber-200 text-left">
                            <strong className="text-amber-400 block mb-1">Hint:</strong>
                            {currentQuestion.hint || "Think carefully about the key concepts of this topic."}
                            <div className="mt-2 text-[10px] uppercase font-black text-rose-400">Penalty applied: Correct answers now worth 50 pts.</div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
              </div>
            )}`;

code = code.replace(questionOptsEndOld, questionOptsEndNew);

fs.writeFileSync('src/components/PracticeView.tsx', code);
