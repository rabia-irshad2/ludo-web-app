import { firebaseConfig } from "./firebase-config.js";
const btn = document.getElementById("google"), err = document.getElementById("gerr");
const show = t => { err.textContent = t; err.hidden = false; };
let ready = null;
if (!firebaseConfig.apiKey.startsWith("PASTE")) ready = (async () => {
  const app = await import("https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js");
  const a = await import("https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js");
  return { a, auth: a.getAuth(app.initializeApp(firebaseConfig)) };
})();
let sdk = null; ready?.then(s => sdk = s).catch(() => show("Firebase could not load. Check your internet."));
btn.onclick = async () => {
  if (!ready) return show("Google sign-in is not set up yet. Add your keys in firebase-config.js.");
  if (!sdk) return show("Still loading. Try again in a moment.");
  try {
    const res = await sdk.a.signInWithPopup(sdk.auth, new sdk.a.GoogleAuthProvider());
    const r = await fetch("/api/google-login/", { method: "POST", headers: { "Content-Type": "application/json",
      "X-CSRFToken": document.querySelector("[name=csrfmiddlewaretoken]").value },
      body: JSON.stringify({ token: await res.user.getIdToken() }) });
    if (r.ok) location.href = "/lobby/"; else show((await r.json()).error);
  } catch (e) { show("Google sign-in failed: " + (e.code || "try again")); }
};
