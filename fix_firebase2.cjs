const fs = require('fs');
let content = fs.readFileSync('src/lib/firebase.ts', 'utf-8');

content = `import { initializeApp, getApps } from "firebase/app";
import { doc, getDoc, setDoc, initializeFirestore } from "firebase/firestore";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, signInWithEmailAndPassword, createUserWithEmailAndPassword } from "firebase/auth";
import firebaseConfig from "../../firebase-applet-config.json";

const app = !getApps().length ? initializeApp(firebaseConfig) : getApps()[0];

export const db = initializeFirestore(app, { experimentalForceLongPolling: true }, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export { signInWithPopup, signOut, signInWithEmailAndPassword, createUserWithEmailAndPassword, doc, getDoc, setDoc };
`;

fs.writeFileSync('src/lib/firebase.ts', content);
