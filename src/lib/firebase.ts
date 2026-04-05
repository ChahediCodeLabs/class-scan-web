import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getDatabase } from "firebase/database";
import { getStorage } from "firebase/storage";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyD0H4Tva-KDYpLS4B3sZhgUooGKJjDIVCE",
  authDomain: "classscan-4fc7a.firebaseapp.com",
  databaseURL: "https://classscan-4fc7a-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "classscan-4fc7a",
  storageBucket: "classscan-4fc7a.firebasestorage.app",
  messagingSenderId: "246787525858",
  appId: "1:246787525858:web:f35994e94ce2179c7262bb",
  measurementId: "G-FS00YJ5CJV"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const database = getDatabase(app);
export const storage = getStorage(app);
export const analytics = getAnalytics(app);
export const googleProvider = new GoogleAuthProvider();
