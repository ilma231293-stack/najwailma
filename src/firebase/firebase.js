import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// Ganti nilai di bawah dengan konfigurasi project Firebase Anda
const firebaseConfig = {
  apiKey: "AIzaSyBUJAS5wZd9uUS9IQsqLsZOhf0F5iM3TFE",
  authDomain: "login-game-bd031.firebaseapp.com",
  projectId: "login-game-bd031",
  storageBucket: "login-game-bd031.firebasestorage.app",
  messagingSenderId: "212731477046",
  appId: "1:212731477046:web:0866de5f7be9d5d87e6c97",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

export { db, auth };
