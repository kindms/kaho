// ============================================================
// QuizLive 共用工具：Firebase、主題、音效、小幫手
// ============================================================

let _db = null;
function db() {
  if (_db) return _db;
  firebase.initializeApp(FIREBASE_CONFIG);
  _db = firebase.database();
  return _db;
}

// ---------- 主持人登入（學生不用登入） ----------
let _authReady = null;
function hostAuthReady() {
  db();
  _authReady = _authReady || new Promise((ok) => {
    const off = firebase.auth().onAuthStateChanged((u) => { off(); ok(u); });
  });
  return _authReady;
}

async function hostLogin() {
  try {
    await hostAuthReady();
    if (firebase.auth().currentUser) return firebase.auth().currentUser;
    return (await firebase.auth().signInWithPopup(new firebase.auth.GoogleAuthProvider())).user;
  } catch (e) {
    if (e.code === "auth/popup-blocked") alert("登入視窗被瀏覽器擋住了，請允許彈出視窗後再按一次。");
    else if (e.code !== "auth/popup-closed-by-user" && e.code !== "auth/cancelled-popup-request") alert("Google 登入失敗：" + e.message);
    return null;
  }
}

const THEMES = {
  classic: "繽紛紫",
  ocean: "深海藍",
  warm: "沉穩金",
  fresh: "清新綠",
};

function applyTheme(t) {
  document.documentElement.dataset.theme = THEMES[t] ? t : "classic";
}

const SHAPES = ["▲", "◆", "●", "■"];

function $(id) {
  return document.getElementById(id);
}

function show(viewId) {
  document.querySelectorAll(".view").forEach((v) => {
    v.classList.toggle("active", v.id === viewId);
  });
}

function esc(s) {
  const d = document.createElement("div");
  d.textContent = s ?? "";
  return d.innerHTML;
}

// ---------- 音效（Web Audio 簡易嗶聲，不需音檔） ----------
let sndMuted = localStorage.getItem("quizlive.muted") === "1";
let _actx = null;

function beep(freq = 880, dur = 0.08, type = "sine", gain = 0.05) {
  if (sndMuted) return;
  try {
    _actx = _actx || new (window.AudioContext || window.webkitAudioContext)();
    const o = _actx.createOscillator();
    const g = _actx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(gain, _actx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, _actx.currentTime + dur);
    o.connect(g);
    g.connect(_actx.destination);
    o.start();
    o.stop(_actx.currentTime + dur);
  } catch (e) {
    /* 部分瀏覽器需先互動才允許發聲，失敗就安靜 */
  }
}

function fanfare() {
  [523, 659, 784, 1047].forEach((f, i) =>
    setTimeout(() => beep(f, 0.18, "triangle", 0.06), i * 130)
  );
}

function toggleMute(btn) {
  sndMuted = !sndMuted;
  localStorage.setItem("quizlive.muted", sndMuted ? "1" : "0");
  if (btn) btn.textContent = sndMuted ? "🔇 音效關" : "🔊 音效開";
}

// ---------- 慶祝表情飄落 ----------
function dropConfetti(emojis = ["🎉", "✨", "🎊", "⭐"], n = 28) {
  for (let i = 0; i < n; i++) {
    const s = document.createElement("span");
    s.className = "confetti";
    s.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    s.style.left = Math.random() * 100 + "vw";
    s.style.animationDuration = 2.2 + Math.random() * 2.5 + "s";
    s.style.animationDelay = Math.random() * 1.2 + "s";
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 6000);
  }
}
