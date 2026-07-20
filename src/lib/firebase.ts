import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut,
  onAuthStateChanged,
  User,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword
} from "firebase/auth";
import { getFirestore, doc, setDoc, getDoc } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyC5sIJzhQ9M8NvcHa57zUWsBLq8yV0qBjk",
  authDomain: "gen-lang-client-0803482873.firebaseapp.com",
  projectId: "gen-lang-client-0803482873",
  storageBucket: "gen-lang-client-0803482873.firebasestorage.app",
  messagingSenderId: "729143765180",
  appId: "1:729143765180:web:247e34b0b0f2b21c9c88b9"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, "ai-studio-uievolutionlab-8e4a5709-2478-49ae-8d01-8854bcf0fe1d");

export const googleProvider = new GoogleAuthProvider();
// Request Google Sign-In with Keep scope if possible, but keep it fallback friendly
googleProvider.addScope("openid");
googleProvider.addScope("https://www.googleapis.com/auth/userinfo.email");
googleProvider.addScope("https://www.googleapis.com/auth/userinfo.profile");

export { 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  doc,
  setDoc,
  getDoc
};
export type { User };
