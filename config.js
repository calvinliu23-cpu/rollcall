// ① 貼上 Firebase 專案設定（Firebase 主控台 → 專案設定 → 一般 → 你的應用程式 → SDK 設定和配置）
export const firebaseConfig = {
  apiKey: "AIzaSyDnWgMIEOA0HQwYZXsl7brC605MhLJKR1A",
  authDomain: "rollcall-live-906bb.firebaseapp.com",
  projectId: "rollcall-live-906bb",
  storageBucket: "rollcall-live-906bb.firebasestorage.app",
  messagingSenderId: "33382138489",
  appId: "1:33382138489:web:ee88ef3ac39265c2f58aa8",
  measurementId: "G-D6TRXVT127"
};

// ② 主播後台管理員的 Google 帳號（可以多個）。記得 firestore.rules 也要填同樣的名單。
export const ADMIN_EMAILS = [
  "calvinliu23@gmail.com",
];
