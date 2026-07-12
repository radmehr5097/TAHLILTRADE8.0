import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBjRJNQH_eIMUvd2MbIux03tV0z0PoJwus",
  authDomain: "rational-subset-tn50x.firebaseapp.com",
  projectId: "rational-subset-tn50x",
  storageBucket: "rational-subset-tn50x.firebasestorage.app",
  messagingSenderId: "422854414169",
  appId: "1:422854414169:web:5dd095493f75c8c3bcc648"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Initialize firestore with the custom database id to avoid default routing issues
const firestoreDatabaseId = "ai-studio-ecee3730-be06-4712-b435-5aac103d453a";
export const db = getFirestore(app, firestoreDatabaseId);
