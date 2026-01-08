import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

// Your web app's Firebase configuration, taken from the old codebase.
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

// Export the auth instance
export const auth = getAuth(app);
