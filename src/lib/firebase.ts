// Firebase configuration and initialization
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyBDX86Oo4ja2UlEOD5Pv7iH0ipAZgA3dus",
  authDomain: "apm04-23bea.firebaseapp.com",
  projectId: "apm04-23bea",
  storageBucket: "apm04-23bea.firebasestorage.app",
  messagingSenderId: "972867157783",
  appId: "1:972867157783:web:2e9928b06544912b658152",
  measurementId: "G-1ZYGW3CJ6Z",
};

// Initialize Firebase App
export const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Initialize Analytics (safely on client side)
export const initAnalytics = async () => {
  if (typeof window !== "undefined") {
    const supported = await isSupported().catch(() => false);
    if (supported) {
      return getAnalytics(app);
    }
  }
  return null;
};
