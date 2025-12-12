// pointer-friendly mango interaction with WebAudio pops
let stage = 0;
const scene = document.querySelector('.scene');
const whole = document.getElementById('whole');
const peel = document.getElementById('peel');
const halves = document.getElementById('halves');
const leftHalf = document.getElementById('leftHalf');
const rightHalf = document.getElementById('rightHalf');
const quarters = document.getElementById('quarters');
const q1 = document.getElementById('q1');
const q2 = document.getElementById('q2');
const q3 = document.getElementById('q3');
const q4 = document.getElementById('q4');
const seed = document.getElementById('seed');
const quote = document.getElementById('quote');
const restartBtn = document.getElementById('restart');
const instr = document.getElementById('instruction');

console.log("mango script loaded");

// WebAudio setup (no external files)
let audioCtx = null;
function ensureAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
}
function playTone(freq = 440, type = 'sine', duration = 0.15, vol = 0.08) {
  try {
    ensureAudioContext();
    const now = audioCtx.currentTime;
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(vol, now);
    // quick attack/decay envelope
    g.gain.linearRampToValueAtTime(vol, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.001, now + duration);
    o.connect(g);
    g.connect(audioCtx.destination);
    o.start(now);
    o.stop(now + duration + 0.02);
  } catch (err) {
    // fail silently on unsupported devices
    console.warn('audio error', err);
  }
}

// small per-stage sound mapping
function playStageSound(s) {
  // make early stages higher-pitched, seed low, quote a gentle chord
  if (s === 1) {
    playTone(980, 'triangle', 0.12, 0.08); // peel pop
  } else if (s === 2) {
    // two quick pops (left/right)
    playTone(620, 'sine', 0.10, 0.07);
    setTimeout(() => playTone(540, 'sine', 0.11, 0.07), 90);
  } else if (s === 3) {
    // four softer tones in quick succession
    [520, 600, 480, 650].forEach((f, i) => setTimeout(() => playTone(f, 'sawtooth', 0.09, 0.06), i * 80));
  } else if (s === 4) {
    playTone(360, 'sine', 0.25, 0.10); // seed thump
  } else if (s === 5) {
    // gentle chord-ish feel using two tones
    playTone(420, 'sine', 0.32, 0.06);
    setTimeout(() => playTone(660, 'sine', 0.32, 0.04), 40);
  }
}

function goNext() {
  stage++;
  console.log("stage", stage);
  // ensure audio resumed on first user gesture (some browsers require)
  try { if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume(); } catch(e){}
  playStageSound(stage);

  // hide instruction after first tap
  if (instr && !instr.classList.contains('hidden')) {
    instr.classList.add('hidden');
  }

  if (stage === 1) {
    peel.classList.add('peel-on');
    whole.classList.add('whole-hidden');
  } else if (stage === 2) {
    peel.classList.remove('peel-on');
    halves.classList.add('halves-on');
    leftHalf.classList.add('half-left-open');
    rightHalf.classList.add('half-right-open');
    whole.style.opacity = 0;
  } else if (stage === 3) {
    halves.classList.remove('halves-on');
    quarters.classList.add('quarters-on');
    q1.classList.add('q1-open');
    q2.classList.add('q2-open');
    q3.classList.add('q3-open');
    q4.classList.add('q4-open');
  } else if (stage === 4) {
    seed.classList.add('seed-on');
    try {
      seed.animate(
        [
          { transform: 'translateY(18px) scale(0.94)' },
          { transform: 'translateY(-8px) scale(1.06)' },
          { transform: 'translateY(0) scale(1)' }
        ],
        { duration: 520, easing: 'cubic-bezier(.2,.9,.2,1)' }
      );
    } catch (err) {}
  } else if (stage === 5) {
    quote.classList.add('show');
    setTimeout(()=> { quote.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, 120);
  } else {
    stage = 5;
  }
}

// primary listener on scene: pointerdown is reliable for touch & mouse
scene.addEventListener('pointerdown', (e) => {
  // resume/create audio ctx on first gesture to satisfy mobile autoplay policies
  ensureAudioContext();
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(()=>{});
  }
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  goNext();
}, { passive: true });

// keyboard support
window.addEventListener('keydown', (e) => {
  if (e.key === ' ' || e.key === 'Enter') goNext();
});

restartBtn.addEventListener('click', reset);

function reset() {
  stage = 0;
  peel.className = '';
  whole.className = '';
  halves.className = '';
  leftHalf.className = '';
  rightHalf.className = '';
  quarters.className = '';
  q1.className = '';
  q2.className = '';
  q3.className = '';
  q4.className = '';
  seed.className = '';
  quote.className = 'quote';
  whole.style.opacity = 1;
  if (instr) instr.classList.remove('hidden');
}
