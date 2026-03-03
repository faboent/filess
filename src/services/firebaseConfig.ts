import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getStorage } from 'firebase/storage';

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyB5lZyuxe6pfdbnRkFhZMqZ7jqu0F8jNX8",
  authDomain: "incidentapp-5ffa7.firebaseapp.com",
  projectId: "incidentapp-5ffa7",
  storageBucket: "incidentapp-5ffa7.firebasestorage.app",
  messagingSenderId: "791326652344",
  appId: "1:791326652344:web:b419a75b6ca69a9c73014d"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);

export default app;
