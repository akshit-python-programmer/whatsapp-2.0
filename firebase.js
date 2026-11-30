import firebase from "firebase";

const firebaseConfig = {
  apiKey: "AIzaSyCKY7Kh9CR9a8k2uPoIg3STOw2h7F6FoWc",
  authDomain: "whatsapp-2-3b0b8.firebaseapp.com",
  projectId: "whatsapp-2-3b0b8",
  storageBucket: "whatsapp-2-3b0b8.appspot.com",
  messagingSenderId: "857484141619",
  appId: "1:857484141619:web:b2776c1af11d814918ef46",
};

const isFirstInit = !firebase.apps.length;
const app = isFirstInit
  ? firebase.initializeApp(firebaseConfig)
  : firebase.app();

const db = app.firestore();
const auth = app.auth();
const provider = new firebase.auth.GoogleAuthProvider();
provider.setCustomParameters({ prompt: "select_account" });

// Run against the local Firebase emulators with `yarn emulators` and
// NEXT_PUBLIC_USE_FIREBASE_EMULATORS=true, so development never touches
// production data.
if (isFirstInit && process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATORS === "true") {
  db.useEmulator("localhost", 8080);
  auth.useEmulator("http://localhost:9099");
}

export { db, auth, provider };
