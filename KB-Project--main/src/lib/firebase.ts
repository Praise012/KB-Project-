import { initializeApp } from "firebase/app";
import { 
  getFirestore, 
  doc, 
  getDoc, 
  setDoc, 
  collection, 
  getDocs, 
  addDoc, 
  deleteDoc, 
  updateDoc, 
  onSnapshot 
} from "firebase/firestore";

const runtimeEnv = typeof window === "undefined"
  ? (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {}
  : import.meta.env;

const getEnvValue = (key: string) => {
  const value = runtimeEnv?.[key];
  if (typeof value === "string" && value.trim()) {
    return value;
  }
  return "";
};

const firebaseConfig = {
  projectId: getEnvValue("VITE_FIREBASE_PROJECT_ID"),
  appId: getEnvValue("VITE_FIREBASE_APP_ID"),
  apiKey: getEnvValue("VITE_FIREBASE_API_KEY"),
  authDomain: getEnvValue("VITE_FIREBASE_AUTH_DOMAIN"),
  firestoreDatabaseId: getEnvValue("VITE_FIREBASE_FIRESTORE_DATABASE_ID"),
  storageBucket: getEnvValue("VITE_FIREBASE_STORAGE_BUCKET"),
  messagingSenderId: getEnvValue("VITE_FIREBASE_MESSAGING_SENDER_ID"),
};

if (!firebaseConfig.projectId || !firebaseConfig.apiKey || !firebaseConfig.appId) {
  console.warn("Firebase environment variables are missing. Firebase-backed features may be unavailable.");
}

// Initialize Firebase App
const app = initializeApp(firebaseConfig as Record<string, string>);

// Initialize Cloud Firestore and bind it to the specific provisioned Firestore database ID
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

export { 
  doc, 
  getDoc, 
  setDoc, 
  collection, 
  getDocs, 
  addDoc, 
  deleteDoc, 
  updateDoc, 
  onSnapshot 
};
