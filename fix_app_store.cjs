const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf-8');

const target = `                multiplayer: (
                  <MultiplayerView
                    profile={profile}
                    subjects={activeSubjects}
                    chapterMap={CHAPTER_MAP}
                  />
                ),`;
const replacement = `                multiplayer: (
                  <MultiplayerView
                    profile={profile}
                    subjects={activeSubjects}
                    chapterMap={CHAPTER_MAP}
                  />
                ),
                store: (
                  <StoreView
                    profile={profile}
                    onUpdateProfile={handleUpdateProfile}
                  />
                ),`;
content = content.replace(target, replacement);
fs.writeFileSync('src/App.tsx', content);
