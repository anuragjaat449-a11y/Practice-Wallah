const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf-8');

// 1. Add StoreView import
const importTarget = `import { SettingsView } from "./components/SettingsView";`;
const importReplacement = `import { SettingsView } from "./components/SettingsView";\nimport { StoreView } from "./components/StoreView";`;
if(content.includes(importTarget)) {
    content = content.replace(importTarget, importReplacement);
}

// 2. Add to tabs
const tabsTarget = `{ id: "multiplayer", label: "Multiplayer Room", code: "MP" },
    { id: "settings", label: "Settings", code: "ST" },`;
const tabsReplacement = `{ id: "multiplayer", label: "Multiplayer Room", code: "MP" },
    { id: "store", label: "Haggu Store", code: "HS" },
    { id: "settings", label: "Settings", code: "ST" },`;
if(content.includes(tabsTarget)) {
    content = content.replace(tabsTarget, tabsReplacement);
}

// 3. Add to content map
const contentTarget = `                multiplayer: (
                  <MultiplayerView
                    profile={profile}
                    subjects={activeSubjects}
                    chapterMap={CHAPTER_MAP}
                  />
                ),
                settings: (`;
const contentReplacement = `                multiplayer: (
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
                ),
                settings: (`;
if(content.includes(contentTarget)) {
    content = content.replace(contentTarget, contentReplacement);
}

fs.writeFileSync('src/App.tsx', content);
