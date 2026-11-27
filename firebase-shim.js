// Firebase 連接層：讓網頁用 Google 登入 + Firestore 即時資料庫運作。
// 一般不需要修改這個檔案，設定請改 config.js。
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getAuth, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, signOut } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { initializeFirestore, doc, collection, onSnapshot, setDoc, updateDoc, deleteDoc } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import { firebaseConfig, ADMIN_EMAILS } from './config.js';

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const fs = initializeFirestore(app, { ignoreUndefinedProperties: true });

function mapErr(e){
  if (e && (e.code === 'permission-denied' || e.code === 'unauthenticated')) e.code = 'invalid_argument';
  return e;
}
function wrapDoc(path){
  const r = doc(fs, path);
  return {
    onSnapshot: (cb, err) => onSnapshot(r, s => cb({ exists: s.exists(), id: s.id, data: () => s.data() }), e => err && err(mapErr(e))),
    set: d => setDoc(r, d).catch(e => { throw mapErr(e); }),
    update: d => updateDoc(r, d).catch(e => { throw mapErr(e); }),
    delete: () => deleteDoc(r).catch(e => { throw mapErr(e); }),
  };
}
function wrapCol(path){
  const r = collection(fs, path);
  return {
    onSnapshot: (cb, err) => onSnapshot(r, q => cb({ docs: q.docs.map(d => ({ id: d.id, data: () => d.data() })) }), e => err && err(mapErr(e))),
  };
}
const db = { doc: wrapDoc, collection: wrapCol };

let currentUser = null;
const isStream = () => location.hash === '#stream';
const admins = ADMIN_EMAILS.map(x => String(x).trim().toLowerCase());

const ready = new Promise(resolve => {
  let shown = false;
  onAuthStateChanged(auth, u => {
    currentUser = u;
    if (u || isStream()) { resolve(); return; }
    if (!shown) { shown = true; showLogin(); }
  });
});
getRedirectResult(auth).catch(() => {});

function showLogin(){
  const msg = document.getElementById('gateMsg');
  if (!msg) return;
  msg.innerHTML = `
    <span style="display:block;margin-bottom:16px">請先使用 Google 帳號登入，才能參加直播點名。</span>
    <button id="googleLogin" class="primary" style="font-size:1.05rem;padding:12px 28px">使用 Google 登入</button>
    <span id="loginErr" class="err" style="display:block;margin-top:10px"></span>
    <span style="display:block;margin-top:14px;font-size:.85rem">如果你是在 YouTube、Twitch 或其他 App 裡點開這個連結而無法登入，請改用 Chrome 或 Safari 開啟。</span>`;
  document.getElementById('googleLogin').onclick = async () => {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try { await signInWithPopup(auth, provider); }
    catch (e) {
      if (['auth/popup-blocked', 'auth/operation-not-supported-in-this-environment', 'auth/cancelled-popup-request'].includes(e.code)) {
        await signInWithRedirect(auth, provider);
      } else if (e.code !== 'auth/popup-closed-by-user') {
        document.getElementById('loginErr').textContent = '登入失敗：' + (e.code || e.message);
      }
    }
  };
}

const user = {
  id: async () => currentUser ? currentUser.uid : null,
  canEdit: async () => !!(currentUser && currentUser.email && currentUser.emailVerified && admins.includes(currentUser.email.toLowerCase())),
  isOwner: async () => user.canEdit(),
};

export const claude = {
  use: async name => { await ready; if (name === 'db') return db; if (name === 'user') return user; return null; },
};
export function logout(){ signOut(auth).then(() => { location.hash = ''; location.reload(); }); }
