// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyB5wg6NASZKgn24iPBypIwFKciFSCTqck4",
  authDomain: "telemedicina-docto-79965-fb853.firebaseapp.com",
  projectId: "telemedicina-docto-79965-fb853",
  storageBucket: "telemedicina-docto-79965-fb853.appspot.com",
  messagingSenderId: "427611644600",
  appId: "1:427611644600:web:8d76152f1678bd11724a4d",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();
