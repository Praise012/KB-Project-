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

const firebaseConfig = {
  projectId: "gen-lang-client-0290268553",
  appId: "1:688281419687:web:56aa5dca2c7a6c34b44082",
  apiKey: "AIzaSyCA4P-Y3SxRLUfVyfoxlA8xDEhTUETtmC4",
  authDomain: "gen-lang-client-0290268553.firebaseapp.com",
  firestoreDatabaseId: "ai-studio-f22182d1-a2ef-4049-b55d-447091ec1558",
  storageBucket: "gen-lang-client-0290268553.firebasestorage.app",
  messagingSenderId: "688281419687",
};

// Initialize Firebase App
export const app = initializeApp(firebaseConfig);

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
