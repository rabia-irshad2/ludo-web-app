// Firebase connection (inactive until you paste your keys). Saves each finished game to Firestore collection "matches".
// Console: Project settings > Your apps > Web app (</>) > copy the config values below.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getFirestore, collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "PASTE_API_KEY",
  authDomain: "ludo-game-114bf.firebaseapp.com",
  projectId: "ludo-game-114bf",
  storageBucket: "ludo-game-114bf.firebasestorage.app",
  messagingSenderId: "PASTE_SENDER_ID",
  appId: "PASTE_APP_ID",
};

if (!firebaseConfig.apiKey.startsWith("PASTE")) {
  const db = getFirestore(initializeApp(firebaseConfig));
  window.LUDO_HOOKS = {
    ...(window.LUDO_HOOKS || {}),
    onWin: async (r) => {
      try { await addDoc(collection(db, "matches"), {...r, at: serverTimestamp()}); console.log("Saved to Firebase"); }
      catch (e) { console.error("Firebase save failed", e); }
    },
  };
}
