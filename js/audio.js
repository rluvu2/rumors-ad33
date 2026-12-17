/* ══════════════════════════════════════════
   audio.js — 배경음과 효과음

   assets/audio/ 에 아래 이름으로 파일을 넣으면 그때부터 소리가 납니다.
   없는 파일은 조용히 건너뜁니다(에러 없음).

     bgm_title.mp3   시작 화면 (지금 들어 있는 곡)
     bgm_alley.mp3   bgm_market.mp3  bgm_temple.mp3
     bgm_gate.mp3    bgm_grove.mp3   bgm_roof.mp3
     sfx_step.wav    sfx_talk.wav    sfx_door.wav    sfx_quest.wav   sfx_cock.wav

   장소가 바뀌면 곡은 곧바로 멈추고, 그 장소의 파일이 있으면 새로 겁니다.
   (파일이 아직 없는 장소는 조용해집니다)
   시작 영상(start.mp4)의 소리는 쓰지 않습니다 — 영상은 늘 음소거입니다.

   브라우저 정책상 사용자가 화면을 한 번 건드려야 소리가 시작됩니다.

   파일 없이 그 자리에서 합성하는 짧은 소리도 있습니다 (README «손맛 · 읽힘 · 마찰») —
     blip(목소리, 몇째 글자)  대사가 한 글자씩 나올 때 (J1) · chime() 새 소문 (J4)
     thud() 걸을 범위 · 닫힌 길목에서 돌려세울 때 (J6) · tok() 길게 누르기 고리가 다 찼을 때 (J6)
   ══════════════════════════════════════════ */
(() => {
  'use strict';
  const NS = window.JR;
  const ROOT = 'assets/audio/';

  const BGM = {
    title:  'bgm_title.mp3',
    lower:  'bgm_alley.mp3',
    market: 'bgm_market.mp3',
    temple: 'bgm_temple.mp3',
    gate:   'bgm_gate.mp3',
    grove:  'bgm_grove.mp3',
    roof:   'bgm_roof.mp3',
    hall:   'bgm_gate.mp3',           // 관정 — 성문의 곡을 그대로 (안팎을 오가도 곡이 처음부터 다시 흐르지 않습니다)
    upper:  'bgm_roof.mp3',           // 큰 다락방 — 옥상의 곡을 그대로
    shore:  'bgm_grove.mp3'           // 디베랴 호숫가 — 성 밖의 곡
  };
  const SFX = { step: 'sfx_step.wav', talk: 'sfx_talk.wav', door: 'sfx_door.wav',
                quest: 'sfx_quest.wav',       // 할 일 하나를 끝냈을 때
                cock: 'sfx_cock.wav' };       // 먼 데서 우는 닭 (베드로 8일차 깊은 밤)

  const cache = {};                 // 파일 이름 -> Audio (없으면 null)
  let unlocked = false;             // 브라우저는 사용자가 한 번 건드려야 소리를 낸다
  let muted = false;
  let current = null, currentKey = null, pending = null;
  let told = false;
  const vol = { bgm: 0.45, sfx: 0.5 };   // 옵션 화면이 바꿔 준다

  const audible = () => unlocked && !muted;

  function setVolume(bgm, sfx) {
    if (bgm != null) vol.bgm = Math.max(0, Math.min(1, bgm));
    if (sfx != null) vol.sfx = Math.max(0, Math.min(1, sfx));
    if (current) current.volume = vol.bgm;
    if (pending) pending.volume = vol.bgm;
    // 볼륨이 0 이라 못 틀고 있던 곡은 다시 걸어 준다 (이미 흐르는 곡은 건드리지 않는다)
    if (currentKey && vol.bgm && !current && !pending) playBgm(currentKey, true);
  }

  function setMuted(on) {
    muted = !!on;
    if (current) current.muted = muted;
    if (!muted && currentKey) playBgm(currentKey, true);
    return muted;
  }
  const toggleMute = () => setMuted(!muted);
  const isOn = () => audible() && !!vol.bgm && !!current;

  function get(file) {
    if (file in cache) return cache[file];
    const a = new Audio(ROOT + file);
    a.preload = 'auto';
    a.addEventListener('error', () => {
      cache[file] = null;
      if (!told) {
        told = true;
        console.info('[audio] 없는 소리 파일은 건너뜁니다. assets/audio/README.md 를 보세요.');
      }
    });
    cache[file] = a;
    return a;
  }

  /* 첫 입력 때 한 번 불러 주면 그 뒤로 소리가 난다 */
  function unlock() {
    if (unlocked) return;
    unlocked = true;
    synth();                                             // 합성 소리의 판도 이 손길에 엽니다
    if (currentKey) playBgm(currentKey, true);
  }

  /* play() 는 약속(Promise)이라 바로 울리지 않는다.
     그 사이에 장소가 또 바뀔 수 있으므로 요청마다 번호를 매겨 뒤늦게 울리는 곡을 막는다 */
  let reqId = 0;
  function silence() {
    reqId++;                                             // 시작 중이던 곡도 무효로 만든다
    if (current) { current.pause(); current = null; }
    if (pending) { pending.pause(); pending = null; }
  }

  /* 곡을 바꾼다. 장소가 바뀌면 옛 곡은 곧바로 멈춘다 —
     새 장소의 파일이 아직 없으면 그 장소는 조용하다 */
  function playBgm(key, force) {
    const file = BGM[key];
    if (!force && currentKey === key) return;
    currentKey = key;
    const a = (file && audible() && vol.bgm) ? get(file) : null;
    if (a && (a === current || a === pending)) return;   // 이미 흐르는 곡은 되감지 않는다
    silence();
    if (!a) return;
    const id = reqId;
    a.loop = true; a.muted = false; a.volume = vol.bgm;
    if (a.currentTime) a.currentTime = 0;
    pending = a;
    a.play().then(() => {
      if (id !== reqId) { a.pause(); return; }           // 우는 사이에 다른 곡으로 바뀌었다
      pending = null; current = a;
    }).catch(() => { if (id === reqId) pending = null; });  // 파일이 없거나 막히면 조용히
  }

  function stopBgm() { silence(); currentKey = null; }

  /* 곡이 걸려 있는데 실제로는 안 나고 있으면 다시 건다.
     브라우저가 첫 자동 재생을 막았을 때, 사용자가 화면을 처음 건드리는 순간
     이걸로 되살립니다 (unlock 은 한 번 부르고 나면 다시 걸어 주지 않으므로 따로 둡니다) */
  function resume() {
    if (AC && AC.state === 'suspended' && audible()) AC.resume().catch(() => {});
    if (!audible() || !vol.bgm || !currentKey) return;
    if (current || pending) return;                      // 이미 나고 있거나 우는 중
    playBgm(currentKey, true);
  }

  /* gain 은 소리마다의 세기(0~1). 옵션의 효과음 볼륨이 여기에 곱해진다 */
  function play(name, gain) {
    if (!audible() || !vol.sfx) return;
    const file = SFX[name];
    if (!file) return;
    const a = get(file);
    if (!a) return;
    const shot = a.cloneNode();                  // 겹쳐 나도 되도록 복제해서 쓴다
    shot.volume = Math.max(0, Math.min(1, (gain == null ? 1 : gain) * vol.sfx));
    shot.play().catch(() => {});
  }

  /* 걸음 소리는 걸음 수에 맞춰서 */
  let stepT = 0;
  function step(dt, moving, running) {
    if (!moving) { stepT = 0; return; }
    stepT += dt;
    if (stepT >= (running ? 0.24 : 0.36)) { stepT = 0; play('step', 0.7); }
  }

  /* ══════════════════════════════════════════
     합성 소리 — 파일 없이 그 자리에서 만드는 짧은 소리 (손맛 J1 · J4 · J6)
     난수를 쓰지 않습니다 — 자동 주행이 씨앗으로 묶어 둔 Math.random 의 차례를 건드리지 않게
     ══════════════════════════════════════════ */
  let AC = null;
  function synth() {
    if (!audible() || !vol.sfx) return null;
    if (!AC) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      try { AC = new C(); } catch (e) { return null; }
    }
    if (AC.state === 'suspended') AC.resume().catch(() => {});
    return AC.state === 'running' ? AC : null;
  }
  /* f Hz 에서 f2 Hz 로(있으면), dur 초. gain 에 효과음 볼륨이 곱해집니다 */
  function tone(f, dur, type, gain, delay, f2) {
    const a = synth();
    if (!a) return;
    const t0 = a.currentTime + (delay || 0);
    const o = a.createOscillator(), g = a.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t0);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain * vol.sfx), t0 + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(a.destination);
    o.start(t0); o.stop(t0 + dur + 0.03);
  }
  /* 목소리 — 아이는 높게, 여인은 가운데, 노인은 낮고 드물게, 군인 · 로마 사람은 짧고 딱딱하게, 제사장 · 서기관은 낮고 둥글게.
     every — 몇 글자에 한 번 울리나 */
  const VOICE = {
    child:   { f: 860, type: 'square',   dur: 0.03,  g: 0.035, every: 2 },
    woman:   { f: 600, type: 'triangle', dur: 0.04,  g: 0.10,  every: 2 },
    man:     { f: 330, type: 'triangle', dur: 0.042, g: 0.11,  every: 2 },
    old:     { f: 240, type: 'triangle', dur: 0.055, g: 0.10,  every: 3 },
    soldier: { f: 190, type: 'square',   dur: 0.028, g: 0.035, every: 2 },
    priest:  { f: 270, type: 'sine',     dur: 0.06,  g: 0.14,  every: 2 }
  };
  /* 그림(char)의 앞머리로 목소리를 고릅니다 (assets/images/8_characters). 예수의 말씀은 소리 없이 — null */
  function voiceOf(ch) {
    if (!ch || ch === 'b01_jesus') return null;
    const p = String(ch).split('_')[0];
    if (/^(g08|g09|p0)$/.test(p)) return 'child';
    if (/^(g05|g06|b19)$/.test(p)) return 'old';
    if (/^(g22|g23|g24|g25|b17|p2|p3)$/.test(p)) return 'soldier';
    if (/^(b02|b03|g02|g28|g30)$/.test(p)) return 'woman';
    if (/^(g16|g17|g18|g19|g20|g21|g27|b18)$/.test(p)) return 'priest';
    return 'man';
  }
  function blip(kind, k) {
    const v = VOICE[kind];
    if (!v || (k % v.every)) return;
    const wob = 1 + (((k * 7) % 5) - 2) * 0.03;          // 글자마다 높이가 조금씩 — 말소리처럼
    tone(v.f * wob, v.dur, v.type, v.g);
  }
  const chime = () => { tone(784, 0.14, 'triangle', 0.16); tone(1175, 0.24, 'triangle', 0.14, 0.09); };
  const thud  = () => { tone(150, 0.15, 'sine', 0.34, 0, 70); };
  const tok   = () => { tone(820, 0.06, 'sine', 0.2); tone(1640, 0.03, 'triangle', 0.05); };

  NS.Audio = { unlock, resume, playBgm, stopBgm, play, step, setVolume, setMuted, toggleMute, isOn,
               blip, chime, thud, tok, voiceOf,
               BGM, SFX, vol, nowPlaying: () => currentKey };
})();
