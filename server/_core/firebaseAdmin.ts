import * as admin from "firebase-admin";

// IMPORTANT: Make sure the path to the service account key is correct
// and that the file is included in your deployment but NOT in your version control.
const serviceAccount = require("../../../serviceAccountKey.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  storageBucket: "telemedicina-docto-79965-fb853.appspot.com",
});

export const adminAuth = admin.auth();
export const adminDb = admin.firestore();
export const adminStorage = admin.storage();
