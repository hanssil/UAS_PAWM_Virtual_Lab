import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';

// Config Firebase dari Project/js/firebase-config.js
const firebaseConfig = {
  apiKey: "AIzaSyBOie85uU9qkFmYfdThO_nMHSd2IjNlre0",
  authDomain: "vvirtual-lab-project-fd049.firebaseapp.com",
  projectId: "virtual-lab-project-fd049",
  storageBucket: "virtual-lab-project-fd049.firebasestorage.app",
  messagingSenderId: "786554435459",
  appId: "1:786554435459:web:ecd41c6e307db531f7a8b6"
};

// Initialize Firebase (cek jika sudah diinit)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Auth & Firestore
const auth: Auth = getAuth(app);
const db: Firestore = getFirestore(app);

export { auth, db };
