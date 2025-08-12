// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
// Environment variables are used for sensitive configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyDOgwE6JYRp7L4vzZhQTbN8qVeAuJ0vg8I",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "crabsell1.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "crabsell1",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "crabsell1.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "699006129738",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:699006129738:web:9cce7d338903985418f8b3",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-64XGRY923N"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const auth = getAuth(app);
const db = getFirestore(app);

export { app, analytics, auth, db }; 