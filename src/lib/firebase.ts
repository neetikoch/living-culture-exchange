import { initializeApp, getApps } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, onAuthStateChanged, signOut } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};
export const firebaseReady = Boolean(config.apiKey && config.projectId);
const app = firebaseReady ? (getApps()[0] ?? initializeApp(config)) : null;
export const auth = app ? getAuth(app) : null;
export const db = app ? getFirestore(app) : null;
export async function loginWithGoogle() {
  if (!auth) throw new Error("Firebase is not connected yet.");
  const provider = new GoogleAuthProvider();
  const isMobile = typeof navigator !== "undefined" && /Android|iPhone|iPad/i.test(navigator.userAgent);
  if (isMobile) { await signInWithRedirect(auth, provider); return null; }
  try { return await signInWithPopup(auth, provider); }
  catch (e:any) {
    if (String(e?.code||"").includes("popup")) { await signInWithRedirect(auth, provider); return null; }
    throw e;
  }
}
export async function finishRedirectLogin() {
  if (!auth) return null;
  try { return await getRedirectResult(auth); } catch { return null; }
}
export function watchUser(cb:(u:any)=>void) {
  if (!auth) return ()=>{};
  return onAuthStateChanged(auth, cb);
}
export async function logout() { if (auth) await signOut(auth); }
