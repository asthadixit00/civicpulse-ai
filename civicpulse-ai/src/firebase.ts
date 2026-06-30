import { initializeApp, getApp, getApps } from 'firebase/app';
import { getFirestore, enableIndexedDbPersistence } from 'firebase/firestore';
import { getAuth, GoogleAuthProvider, EmailAuthProvider } from 'firebase/auth';

// Real configuration from firebase-applet-config.json
const firebaseConfig = {
  projectId: "pragmatic-backbone-nw2h4",
  appId: "1:126235140059:web:8a553b6eda14ebda4a51fe",
  apiKey: "AIzaSyC-ByT7uyLTScnmuJh4tAqXQvULGrkr5NI",
  authDomain: "pragmatic-backbone-nw2h4.firebaseapp.com",
  storageBucket: "pragmatic-backbone-nw2h4.firebasestorage.app",
  messagingSenderId: "126235140059"
};

// Initialize Firebase
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);
const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
const emailProvider = new EmailAuthProvider();

// Try to enable offline persistence for better UX in preview
try {
  if (typeof window !== 'undefined') {
    enableIndexedDbPersistence(db).catch((err) => {
      if (err.code === 'failed-precondition') {
        // Multiple tabs open, persistence can only be enabled in one tab at a a time.
        console.warn('Firebase persistence failed-precondition');
      } else if (err.code === 'unimplemented') {
        // The current browser does not support all of the features required to enable persistence
        console.warn('Firebase persistence is unimplemented');
      }
    });
  }
} catch (e) {
  console.error('Error enabling Firebase persistence:', e);
}

export { app, db, auth, googleProvider, emailProvider };
