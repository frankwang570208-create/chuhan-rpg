/* 楚漢 RPG 連線層：Firebase Realtime Database（正式）或本機測試（?local=1，同一台電腦多個分頁）。
   老師白板 index.html 與學生平板 student.html 共用。 */
/* ===== 老師：建立 Firebase 專案後，把設定貼在這裡（Firebase 主控台 → 專案設定 → 一般 → 你的應用程式 → SDK 設定） ===== */
window.FIREBASE_CONFIG = window.FIREBASE_CONFIG || {
  apiKey: "AIzaSyDtaThfHKgGdTcofGxMxQ2eh8Mq1hs7ZJE",
  authDomain: "chuhan-rpg.firebaseapp.com",
  databaseURL: "https://chuhan-rpg-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "chuhan-rpg",
  storageBucket: "chuhan-rpg.firebasestorage.app",
  messagingSenderId: "339187677384",
  appId: "1:339187677384:web:4d05d6919bc17249e6cdfd"
};
/* 範例：
window.FIREBASE_CONFIG = {
  apiKey: "AIza...", authDomain: "xxx.firebaseapp.com", databaseURL: "https://xxx-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "xxx", storageBucket: "xxx.appspot.com", messagingSenderId: "...", appId: "..."
};
*/
(function () {
  const Q = new URLSearchParams(location.search);
  const S = { mode: 'none', uid: null, ready: false };
  const get = (o, p) => p.split('/').filter(Boolean).reduce((a, k) => (a == null ? undefined : a[k]), o);
  const clone = v => (v === undefined ? null : JSON.parse(JSON.stringify(v)));

  /* ---------- 本機測試：localStorage + BroadcastChannel ---------- */
  function localDriver() {
    const KEY = 'chuhan-sync-tree', bc = ('BroadcastChannel' in window) ? new BroadcastChannel('chuhan-sync') : null;
    const subs = [];
    const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } };
    const write = t => { try { localStorage.setItem(KEY, JSON.stringify(t)); } catch (e) {} fire(); if (bc) bc.postMessage(1); };
    const fire = () => { const t = read(); subs.forEach(s => s.cb(clone(get(t, s.p)))); };
    if (bc) bc.onmessage = fire;
    addEventListener('storage', e => { if (e.key === KEY) fire(); });
    const setAt = (t, p, v) => { const ks = p.split('/').filter(Boolean); let o = t; ks.slice(0, -1).forEach(k => { if (typeof o[k] !== 'object' || o[k] === null) o[k] = {}; o = o[k]; }); if (v === null) delete o[ks[ks.length-1]]; else o[ks[ks.length-1]] = clone(v); };
    let uid = null; try { uid = sessionStorage.getItem('chuhan-uid'); } catch (e) {}
    if (!uid) { uid = 'u' + Math.random().toString(36).slice(2, 10); try { sessionStorage.setItem('chuhan-uid', uid); } catch (e) {} }
    return {
      uid: Promise.resolve(uid),
      set: (p, v) => { const t = read(); setAt(t, p, v); write(t); return Promise.resolve(); },
      update: (p, o) => { const t = read(); Object.entries(o).forEach(([k, v]) => setAt(t, p + '/' + k, v)); write(t); return Promise.resolve(); },
      push: (p, v) => { const t = read(); const k = Date.now().toString(36) + Math.random().toString(36).slice(2, 6); setAt(t, p + '/' + k, v); write(t); return Promise.resolve(k); },
      once: p => Promise.resolve(clone(get(read(), p))),
      on: (p, cb) => { const s = { p, cb }; subs.push(s); cb(clone(get(read(), p))); return () => subs.splice(subs.indexOf(s), 1); }
    };
  }

  /* ---------- Firebase ---------- */
  function loadScript(src) { return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
  async function firebaseDriver(cfg) {
    const V = '10.12.2', B = 'https://www.gstatic.com/firebasejs/' + V + '/';
    await loadScript(B + 'firebase-app-compat.js'); await loadScript(B + 'firebase-auth-compat.js'); await loadScript(B + 'firebase-database-compat.js');
    firebase.initializeApp(cfg);
    const cred = await firebase.auth().signInAnonymously();
    const db = firebase.database();
    return {
      uid: Promise.resolve(cred.user.uid),
      set: (p, v) => db.ref(p).set(v),
      update: (p, o) => db.ref(p).update(o),
      push: (p, v) => db.ref(p).push(v).then(r => r.key),
      once: p => db.ref(p).once('value').then(s => s.val()),
      on: (p, cb) => { const r = db.ref(p), f = s => cb(s.val()); r.on('value', f); return () => r.off('value', f); },
      onDisconnectRemove: p => db.ref(p).onDisconnect().remove()
    };
  }

  S.available = () => !!(window.FIREBASE_CONFIG && window.FIREBASE_CONFIG.apiKey) || Q.get('local') === '1';
  S.init = async function () {
    if (S.ready) return S.uid;
    let d;
    if (window.FIREBASE_CONFIG && window.FIREBASE_CONFIG.apiKey && Q.get('local') !== '1') { d = await firebaseDriver(window.FIREBASE_CONFIG); S.mode = 'firebase'; }
    else if (Q.get('local') === '1') { d = localDriver(); S.mode = 'local'; }
    else throw new Error('尚未設定 Firebase');
    Object.assign(S, d); S.uid = await d.uid; S.ready = true; return S.uid;
  };
  S.studentURL = room => {
    const u = new URL('student.html', location.href); u.search = ''; u.hash = '';
    u.searchParams.set('room', room); if (S.mode === 'local') u.searchParams.set('local', '1');
    return u.toString();
  };
  window.Sync = S;
})();
