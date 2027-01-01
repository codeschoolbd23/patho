import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBjZu6G0ui4ds57-qTXrHPLE_UiE-W7yQI",
  authDomain: "patthoo.firebaseapp.com",
  projectId: "patthoo",
  storageBucket: "patthoo.firebasestorage.app",
  messagingSenderId: "628324700332",
  appId: "1:628324700332:web:1d6266767c4ad0753b4f09",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);