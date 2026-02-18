import { initializeApp, getApps } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyDaFUL10tvuM2kR9n7m5uVaMYaBSarBxKY",
  authDomain: "teacher-site-e1dd3.firebaseapp.com",
  projectId: "teacher-site-e1dd3",
  storageBucket: "teacher-site-e1dd3.firebasestorage.app",
  messagingSenderId: "38313638373",
  appId: "1:38313638373:web:79d0de3aa1416d5cd0570c"
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);
export default app;
