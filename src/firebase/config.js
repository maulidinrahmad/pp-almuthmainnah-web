// === [BAGIAN: KONFIGURASI FIREBASE (src/firebase/config.js)] ===
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyADGQf8Y3MY8YbaBZTOAIFdu1TIij6oyic",
  authDomain: "pp-almuthmainnah-web.firebaseapp.com",
  projectId: "pp-almuthmainnah-web",
  storageBucket: "pp-almuthmainnah-web.firebasestorage.app",
  messagingSenderId: "904175042616",
  appId: "1:904175042616:web:556ad537dbff260b86a6cd",
  measurementId: "G-31H8GYJ2QB"
};

// Inisialisasi aplikasi Firebase
const app = initializeApp(firebaseConfig);

// Ekspor layanan Auth & Firestore untuk dipakai di seluruh halaman/komponen
export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;