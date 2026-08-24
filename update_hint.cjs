const fs = require('fs');
let code = fs.readFileSync('src/components/PracticeView.tsx', 'utf8');

const uiOld = `                </div>
                {/* Explanations section */}`;

const uiNew = `                </div>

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

                {/* Explanations section */}`;

code = code.replace(uiOld, uiNew);

fs.writeFileSync('src/components/PracticeView.tsx', code);
