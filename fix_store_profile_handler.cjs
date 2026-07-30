const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf-8');

const targetTarget = `  const handleResetApp = async () => {`;
const targetReplacement = `  const handleUpdateProfile = (updates: Partial<StudentProfile>) => {
    setProfile(prev => prev ? { ...prev, ...updates } : null);
  };

  const handleResetApp = async () => {`;

if(content.includes(targetTarget)) {
    content = content.replace(targetTarget, targetReplacement);
}

const storeTarget = `                store: (
                  <StoreView
                    profile={profile}
                    onUpdateProfile={setProfile}
                  />
                ),`;
const storeReplacement = `                store: (
                  <StoreView
                    profile={profile}
                    onUpdateProfile={handleUpdateProfile}
                  />
                ),`;

if(content.includes(storeTarget)) {
    content = content.replace(storeTarget, storeReplacement);
}

fs.writeFileSync('src/App.tsx', content);
