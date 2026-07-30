const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf-8');

const target = `                store: (
                  <StoreView
                    profile={profile}
                    onUpdateProfile={handleUpdateProfile}
                  />
                ),`;
const replacement = `                store: (
                  <StoreView
                    profile={profile}
                    onUpdateProfile={setProfile}
                  />
                ),`;

if(content.includes(target)) {
    content = content.replace(target, replacement);
    fs.writeFileSync('src/App.tsx', content);
    console.log("Fixed onUpdateProfile");
} else {
    console.log("Target not found");
}
