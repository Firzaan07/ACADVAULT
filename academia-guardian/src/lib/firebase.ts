import { initializeApp } from 'firebase/app';
import { getAnalytics } from 'firebase/analytics';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Firebase configuration for the Student Governance System
// For production, consider moving these into environment variables (VITE_FIREBASE_*)
const firebaseConfig = {
  apiKey: 'AIzaSyAXg9FztpPZEW4XeBDyIf0H7540Lkl9uyQ',
  authDomain: 'student-governance-system.firebaseapp.com',
  projectId: 'student-governance-system',
  storageBucket: 'student-governance-system.firebasestorage.app',
  messagingSenderId: '771283187465',
  appId: '1:771283187465:web:7d0babec2e176abe27c5d8',
  measurementId: 'G-DKFTLSMDWE',
};

// Initialize Firebase app
const app = initializeApp(firebaseConfig);

// Optional analytics (only works in browser environments)
let analytics: ReturnType<typeof getAnalytics> | null = null;
if (typeof window !== 'undefined') {
  try {
    analytics = getAnalytics(app);
  } catch {
    // Analytics is optional; ignore initialization errors in non-browser contexts
    analytics = null;
  }
}

// Core Firebase services used by the app
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
const db = getFirestore(app);

export { app, analytics, auth, googleProvider, db };
