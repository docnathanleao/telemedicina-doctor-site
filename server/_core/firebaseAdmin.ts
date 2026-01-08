import * as admin from "firebase-admin";
import { readFileSync } from "fs";
import { resolve } from "path";

let isInitialized = false;
try {
  const keyPath = resolve(process.cwd(), "serviceAccountKey.json");
  const keyData = readFileSync(keyPath, "utf-8").trim();
  
  if (keyData && keyData !== "") {
    const serviceAccount = JSON.parse(keyData);
    
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      storageBucket: "telemedicina-docto-79965-fb853.appspot.com",
    });
    isInitialized = true;
  } else {
    console.warn("[Firebase] serviceAccountKey.json is empty, Firebase services will be mocked");
  }
} catch (error) {
  console.warn("[Firebase] Could not initialize Firebase (this is okay for development)");
}

export const adminAuth = isInitialized ? admin.auth() : null;
export const adminDb = isInitialized ? admin.firestore() : null;
export const adminStorage = isInitialized ? admin.storage() : null;
