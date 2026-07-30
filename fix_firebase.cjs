const fs = require('fs');
let content = fs.readFileSync('src/lib/firebase.ts', 'utf-8');

const target = `export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);`;
const replacement = `import { initializeFirestore } from "firebase/firestore";
export const db = initializeFirestore(app, { experimentalForceLongPolling: true }, firebaseConfig.firestoreDatabaseId);`;

if(content.includes(target)) {
    content = content.replace(target, replacement);
    fs.writeFileSync('src/lib/firebase.ts', content);
    console.log("Fixed firebase.ts");
} else {
    console.log("Target not found");
}
