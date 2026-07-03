// ============================================================
//  EMERNZ – Firebase Configuration
//  ⚠️  REPLACE ALL VALUES BELOW with your Firebase project
//      Go to: console.firebase.google.com → Project Settings → Your apps → SDK Setup
// ============================================================

const FIREBASE_CONFIG = {
  apiKey:            "PASTE_YOUR_API_KEY_HERE",
  authDomain:        "PASTE_YOUR_PROJECT_ID.firebaseapp.com",
  projectId:         "PASTE_YOUR_PROJECT_ID",
  storageBucket:     "PASTE_YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "PASTE_YOUR_MESSAGING_SENDER_ID",
  appId:             "PASTE_YOUR_APP_ID"
};

// Initialize Firebase (called in each page after loading Firebase SDKs)
function initFirebase() {
  if (!firebase.apps.length) {
    firebase.initializeApp(FIREBASE_CONFIG);
  }
  return {
    auth: firebase.auth(),
    db:   firebase.firestore()
  };
}

// ── Utility: Generate unique EM-ID ──────────────────────────
async function generateEmId(db) {
  let emId, exists = true;
  while (exists) {
    const digits = Array.from({length: 10}, () => Math.floor(Math.random() * 10)).join('');
    emId = 'EM-' + digits;
    const snap = await db.collection('profiles').doc(emId).get();
    exists = snap.exists;
  }
  return emId;
}

// ── Utility: Auth guard – redirects to login if not logged in ─
function requireAuth(auth, redirectTo = 'login.html') {
  return new Promise((resolve) => {
    const unsub = auth.onAuthStateChanged(user => {
      unsub();
      if (!user) {
        window.location.href = redirectTo;
      } else {
        resolve(user);
      }
    });
  });
}

// ── Utility: Show toast notification ──────────────────────────
function showToast(msg, type = 'success') {
  const existing = document.getElementById('emernz-toast');
  if (existing) existing.remove();
  const t = document.createElement('div');
  t.id = 'emernz-toast';
  t.style.cssText = `
    position:fixed;bottom:28px;right:24px;z-index:9999;
    background:${type === 'error' ? '#EF4444' : type === 'info' ? '#0A4D8C' : '#1FB981'};
    color:white;padding:14px 22px;border-radius:12px;
    font-family:Inter,sans-serif;font-size:14px;font-weight:600;
    box-shadow:0 8px 32px rgba(0,0,0,0.18);
    display:flex;align-items:center;gap:10px;
    animation:slideIn .3s ease;max-width:360px;
  `;
  const style = document.createElement('style');
  style.textContent = '@keyframes slideIn{from{transform:translateY(20px);opacity:0}to{transform:translateY(0);opacity:1}}';
  document.head.appendChild(style);
  t.innerHTML = (type === 'error' ? '❌ ' : type === 'info' ? 'ℹ️ ' : '✅ ') + msg;
  document.body.appendChild(t);
  setTimeout(() => { t.style.opacity = '0'; t.style.transition = 'opacity .4s'; setTimeout(() => t.remove(), 400); }, 3500);
}
