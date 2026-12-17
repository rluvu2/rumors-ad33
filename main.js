/* ══════════════════════════════════════════
   main.js — 전체를 엮고 루프를 돌린다

   순서:  에셋 로드 → 장소 굽기 → 매 프레임 update → render
   그리는 순서: 바닥 → 붙박이 조각 → (건물·소품·사람을 기준선으로 정렬) → 어둠 → 규격 표시
   ══════════════════════════════════════════ */
(() => {
  'use strict';
  const NS = window.JR;
  const A = NS.Assets, W = NS.World, Actors = NS.Actors, Dlg = NS.Dialogue, Snd = NS.Audio,
        Title = NS.Title, Cast = NS.Cast, Quest = NS.Quest, Mini = NS.Mini, Clock = NS.Clock,
        Map2 = NS.Minimap, Joel = NS.Joel;
  const TILE = A.TILE;

  /* 주인공 기본 그림 — 인물 표(js/cast.js)의 첫 사람. 시작 화면에서 고르면 바뀝니다 */
  const PLAYER_CHAR = (Cast.first() && Cast.first().sprite) || 'g31_traveler';

  const cv = document.getElementById('screen');
  const ctx = cv.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const rd = id => document.getElementById(id);

  /* ── 보이는 범위 — 창에 맞춰 1-d 의 fitView 가 고쳐 씁니다 ──
     BASE 는 설계 기준입니다. 이보다 좁게는 절대 보이지 않고, 창이 남는 쪽으로만 늘어납니다.
     MAX 는 가장 좁은 장소(옥상 16×12 = 512×384)를 생각한 한계입니다 */
  const BASE_W = 512, BASE_H = 352, MAX_W = 960, MAX_H = 384;
  let VW = BASE_W, VH = BASE_H;

  /* 창이 두 가지입니다.
       index.html — 진짜 게임 화면. 화면 칸 하나뿐이고 수첩은 화면 안 단추로 엽니다
       debug.html — 오른쪽에 계기판(판독·장소 이동·규격 표시)이 붙은 개발용 창
     계기판 쪽 요소는 index.html 에 없으므로, 있을 때만 손대야 합니다 */
  const DBG = !!document.querySelector('.rail');

  /* ── 판 위의 상태 ── */
  const player = Actors.createPlayer(PLAYER_CHAR);
  let mapId = 'lower', heroImg = null, sheetMode = false, started = false;
  let castId = null;                    // 지금 누구의 회차인가 (js/cast.js 의 id) — applyPhase 가 봅니다
  let meShort = '';                     // 주인공의 짧은 이름 — 혼잣말 쪽지의 머리에 씁니다
  const cam = { x: 0, y: 0 };
  let elapsed = 0, portalLock = false, cardT = 0;
  const trans = { phase: 'none', a: 0, dest: null };
  const show = { foot: false, door: false, sprite: false, base: false, name: false };
  const world = () => W.get(mapId);

  /* 지금 성 안에 나와 있는 사람들.
     js/map.js 에서 only:"day" 를 단 사람은 밤에 들어가고, only:"night" 는 밤에만 나옵니다 */
  const live = (w) => (w || world()).npcs.filter(n => !n.off && !n.hidden);   // hidden — 한 방향 행렬이 길 끝에서 숨은 동안
  /* 몸이 없는 것 — ghost(그림도 없는 자리) · thru(그려지지만 막지 않는 것 — 재판석) · flat(바닥에 편 것 — 길 위의 겉옷).
     그 가운데 할 말도 없는 것(mute)은 SPACE 가 닿지 않고 이름표도 달지 않습니다 */
  const bodiless = n => !!(n.ghost || n.thru || n.flat);
  const mute = n => bodiless(n) && !(n.lines && n.lines.length) && !n.story;

  /* 해가 뜨고 지는 순간에 한 번 — 모든 장소의 사람을 낮 몫 · 밤 몫으로 갈아 끼운다.

     회차도 함께 봅니다. js/map.js 에서 who:"joel" 을 단 사람은 요엘의 하루에만 섭니다 —
     조우 사다리의 다섯(아삽·닛시·롱기누스·빌라도·베드로)이 그렇습니다 — 그 사람(나귀 탄 사람)은 두 회차가 함께 봅니다.
     아삽의 회차에서는 아삽이 곧 주인공이므로 그 사람들이 성 안을 돌아다니면 안 됩니다.
     who 는 여럿일 수 있습니다(who:["joel","asaph"] — 종려주일 행렬은 두 회차가 함께 봅니다).

     아삽의 여러 날 — days:[5] 는 그 일차에만, after:'cleansed' 는 그 일이 벌어진 뒤에만,
     goneAfter:'cleansed' 는 그 일이 벌어지면 자리를 뜹니다 (js/quest.js 의 sets).
     행진(js/player.js 의 march)에서 vanish 를 단 사람은 길 끝에 닿으면 자리를 뜨고, 그날은 다시 나오지 않습니다 */
  function applyPhase() {
    /* 말을 나누는 도중에는 사람을 갈아 끼우지 않습니다 — 해가 졌다고 하던 이야기가 끊기면
       그 장면은 그날 다시 볼 수 없습니다(대사는 열리는 순간 «들은 것» 으로 적힙니다).
       대사창이 닫히면 update() 가 다시 부릅니다 (flagWait) */
    if (Dlg.isOpen()) { flagWait = true; return; }
    const night = Clock.isNight();
    const flag = f => !!(Quest.flag && Quest.flag(f));
    const away = (Quest.plan() && Quest.plan().away) || [];    // 덩이의 away — 그날 자리를 비운 사람 (재판 뜰에 문지기 조수가 어슬렁거리지 않게)
    for (const id in W.worlds)
      for (const n of W.worlds[id].npcs) {
        const off = (n.who ? ![].concat(n.who).includes(castId) : false)
                 || (n.only ? ((n.only === 'night') !== night) : false)
                 || (n.days ? !Quest.isDay(n.days) : false)
                 || (n.after ? !flag(n.after) : false)
                 || (n.goneAfter ? flag(n.goneAfter) : false)
                 || away.includes(n.id)
                 || n.vanished;                  // 길 끝에서 자리를 뜬 사람 (새 날 아침에 resetPeople 이 되돌립니다)
        if (off && !n.off) n.busy = false;
        n.off = off;
      }
  }

  /* ══════════════════════════════════════════
     1. 입력
     ══════════════════════════════════════════ */
  const held = new Set();
  const ALIAS = { ArrowUp:'KeyW', ArrowLeft:'KeyA', ArrowDown:'KeyS', ArrowRight:'KeyD',
                  ShiftRight:'ShiftLeft', KeyE:'Space', Enter:'Space' };
  const capEls = [...document.querySelectorAll('.key')];
  const paintCaps = () => capEls.forEach(el => el.classList.toggle('is-down', held.has(el.dataset.key)));
  let escDown = false;                          // 눌린 채로 두어도 한 번만 먹도록

  function press(code) {
    const k = ALIAS[code] || code;
    Snd.unlock();
    if (k === 'Escape') { if (!escDown) { escDown = true; onEscape(); } return; }
    if (Title.isOpen()) return;                 // 시작 화면이 떠 있는 동안은 게임이 입력을 안 받는다
    if (Joel.isEnd()) { if (k === 'Space') Joel.closeEnd(); return; }   // 요엘의 엔딩
    if (Mini.isOpen()) { Mini.key(k); return; } // 작은 판이 열려 있으면 열쇠를 그쪽에 넘긴다
    // 브리핑·완료 카드를 보는 동안도 마찬가지 — SPACE 한 번이면 카드를 닫고 이어 갑니다
    if (Quest.isBrief()) { if (k === 'Space') Quest.closeBrief(); return; }
    if (Quest.isCard()) {
      /* 갈림길 — 1 · 2 로 바로 고르거나, W/S(↑↓)로 짚고 SPACE. 짚기 전의 SPACE 는 아무것도 고르지 않습니다
         (대사를 넘기던 손가락이 엉뚱한 대답을 고르면 안 되니까요) */
      if (Quest.cardKind() === 'choice') {
        const i = { Digit1: 0, Numpad1: 0, Digit2: 1, Numpad2: 1, Digit3: 2, Numpad3: 2, Digit4: 3, Numpad4: 3 }[code];
        if (i != null) { Quest.choiceFocus(i); Quest.pick(i); }
        else if (k === 'KeyW') Quest.choiceMove(-1);
        else if (k === 'KeyS') Quest.choiceMove(1);
        else if (k === 'Space') Quest.pick();
        return;
      }
      if (k === 'Space') Quest.closeCard();
      // R — 카드를 닫고 이어서 눈 붙이기. 마지막 일을 끝내자마자 누른 첫 R 이 카드에 먹히지 않게
      // (카드가 막 떠서 아직 닫히지 않았으면 눈 붙일 참도 걸지 않습니다)
      else if (k === 'KeyR') { if (Quest.closeCard()) restWish = 2; }
      return;
    }
    // 수첩이 펼쳐져 있으면 같은 열쇠로 덮는다
    if (bookOn) { if (k === 'Space' || k === 'KeyT' || k === 'KeyN') closeBook(); return; }
    if (held.has(k)) return;
    held.add(k); paintCaps();
    if (k === 'Space') onAction();
    if (k === 'KeyT') openBook('tasks');       // 오늘 할 일
    if (k === 'KeyN') openBook('notes');       // 소문 수첩
    if (k === 'KeyM') Map2.toggle();           // 작은 지도 켜고 끄기
    if (k === 'KeyH') doShout();               // 호산나! — 뜻을 배운 뒤에만 열립니다
    if (k === 'KeyR') tryRest();               // 눈 붙이기 — 할 일을 다 했을 때만 열립니다
    if (k === 'KeyG') {                        // 규격 표시 한 번에 켜고 끄기
      const on = !(show.foot && show.door && show.sprite && show.base);
      for (const id of ['ckFoot', 'ckDoor', 'ckSprite', 'ckBase']) { const b = rd(id); if (b) b.checked = on; }
      show.foot = show.door = show.sprite = show.base = on;
    }
  }
  const release = code => {
    const k = ALIAS[code] || code;
    if (k === 'Escape') escDown = false;
    held.delete(k); paintCaps();
  };

  // e.code 를 쓰므로 한글 입력 상태에서도 그대로 동작합니다
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;   // Ctrl+R(새로 고침) 따위를 게임 열쇠로 읽지 않도록
    // 수첩의 갈피(단추)에 손이 가 있으면 Enter 는 그 갈피를 넘깁니다 — SPACE 는 여전히 «닫기»
    if (e.code === 'Enter' && bookOn && e.target.closest && e.target.closest('.book button, .book summary')) return;
    const k = ALIAS[e.code] || e.code;
    if (!Title.isOpen() && ['KeyW','KeyA','KeyS','KeyD','Space','ShiftLeft','KeyG'].includes(k)) e.preventDefault();
    // 카드·작은 판·엔딩은 «누르고 있기» 로 넘겨지면 안 된다 — 대사를 넘기던 손가락에 그대로 지워진다
    if (e.repeat && (Mini.isOpen() || Quest.isBrief() || Quest.isCard() || Joel.isEnd())) return;
    // 누르고 있어서 되풀이되는 입력은 걷기·달리기만 받습니다.
    // T 를 오래 누르면 수첩이 깜빡이고, SPACE 를 오래 누르면 방금 닫은 대화·작은 판이 다시 열립니다
    if (e.repeat && !['KeyW','KeyA','KeyS','KeyD','ShiftLeft'].includes(k)) return;
    press(e.code);
  });
  addEventListener('keyup', e => release(e.code));
  addEventListener('blur', () => { held.clear(); escDown = false; paintCaps(); padClear(); });

  /* ══════════════════════════════════════════
     1-b. 조이스틱 — 민 쪽으로 걷고, 테두리까지 밀면 달린다

     한가운데(.stick 의 복판)를 기준으로 손가락이 얼마나, 어디로 밀렸는지를 재서
     길이 1짜리 방향과 세기를 냅니다. 세기가 RUN 을 넘으면 달립니다.
     세로로 든 폰에서는 화면을 90도 돌려 놓았으므로(style.css) 손가락이 민 방향도
     함께 돌아갑니다 — turned() 일 때 되돌려 읽습니다.
     ══════════════════════════════════════════ */
  const STICK = { r: 46, dead: 0.22, run: 0.74 };
  const stick = { id: null, ax: 0, ay: 0, mag: 0 };
  const stickEl = rd('stick'), knobEl = rd('stickKnob');

  /* style.css 의 «세로로 든 휴대폰» 규칙과 글자 하나까지 같아야 합니다.
     그 규칙은 .play(index.html)에만 걸리므로 여기서도 PLAY 일 때만 — 계기판 창(debug.html)은 눕히지 않습니다 */
  const PLAY = document.body.classList.contains('play');
  const TURNED = matchMedia('(orientation:portrait) and (pointer:coarse)');
  const turned = () => PLAY && TURNED.matches;

  function stickAt(x, y) {
    const r = stickEl.getBoundingClientRect();
    if (!r.width) { stickOff(); return; }     // 감춰져 있다(대화 중) — 자리를 잴 수 없으므로 놓는다
    let dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height / 2);
    if (turned()) { const t = dx; dx = dy; dy = -t; }      // 돌려 놓은 만큼 되돌린다
    const d = Math.hypot(dx, dy);
    if (d < 0.001) { stick.ax = stick.ay = stick.mag = 0; return paintStick(0, 0); }
    // 손가락 자리는 진짜 화면 픽셀이고 STICK.r 은 zoom 하기 전 값이라, 배율만큼 곱해서 견줍니다
    const m = Math.min(1, d / (STICK.r * uiK));
    stick.ax = dx / d; stick.ay = dy / d; stick.mag = m;
    paintStick(stick.ax * m * STICK.r, stick.ay * m * STICK.r);
  }
  function paintStick(kx, ky) {
    if (knobEl) knobEl.style.transform = `translate(${kx.toFixed(1)}px, ${ky.toFixed(1)}px)`;
    if (stickEl) stickEl.classList.toggle('is-run', stick.mag >= STICK.run);
  }
  function stickOff() {
    stick.id = null; stick.ax = 0; stick.ay = 0; stick.mag = 0;
    if (knobEl) knobEl.style.transform = '';
    if (stickEl) stickEl.classList.remove('is-on', 'is-run');
  }
  if (stickEl) {
    stickEl.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (stick.id !== null) return;
      stick.id = e.pointerId;
      stickEl.classList.add('is-on');
      Snd.unlock();
      if (stickEl.hasPointerCapture && stickEl.hasPointerCapture(e.pointerId))
        stickEl.releasePointerCapture(e.pointerId);       // 칸 밖으로 나가도 계속 따라오게
      stickAt(e.clientX, e.clientY);
    });
    stickEl.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
    stickEl.addEventListener('contextmenu', e => e.preventDefault());
    stickEl.addEventListener('dragstart', e => e.preventDefault());
  }
  addEventListener('pointermove', e => { if (e.pointerId === stick.id) stickAt(e.clientX, e.clientY); });
  addEventListener('pointerup', e => { if (e.pointerId === stick.id) stickOff(); });
  addEventListener('pointercancel', e => { if (e.pointerId === stick.id) stickOff(); });

  /* ── 터치 단추(살펴보기) ──
     휴대폰에서 오래 누르면 글자가 잡히면서 «복사 · 모두 선택» 상자가 뜨던 문제 때문에
     기본 동작(선택 · 끌기 · 문맥 차림표 · 두 번 눌러 확대)을 전부 막고 손으로 다룹니다.
     터치는 처음 누른 단추에 이벤트가 묶이므로(암묵적 포인터 캡처) 그 묶음을 풀고,
     손가락이 지금 어느 칸 위에 있는지는 좌표로 직접 찾습니다 */
  const padHeld = new Map();                   // pointerId → 누르고 있는 단추
  const padAt = (x, y) => {
    const el = document.elementFromPoint(x, y);
    return el && el.closest ? el.closest('[data-pad]') : null;
  };
  function padDown(b, id) {
    padHeld.set(id, b);
    b.classList.add('is-down');
    press(b.dataset.pad);
  }
  function padUp(id) {
    const b = padHeld.get(id);
    if (!b) return;
    padHeld.delete(id);
    for (const other of padHeld.values()) if (other === b) return;  // 다른 손가락이 아직 같은 칸 위에 있다
    b.classList.remove('is-down');
    release(b.dataset.pad);
  }
  const padClear = () => { for (const id of [...padHeld.keys()]) padUp(id); stickOff(); };

  for (const b of document.querySelectorAll('[data-pad]')) {
    b.addEventListener('pointerdown', e => {
      e.preventDefault();                       // 선택 시작 · 단추 초점 잡기를 막는다
      if (padHeld.has(e.pointerId)) return;
      if (b.hasPointerCapture && b.hasPointerCapture(e.pointerId)) b.releasePointerCapture(e.pointerId);
      padDown(b, e.pointerId);
    });
    // 길게 누르기로 뜨는 문맥 차림표 · 확대경까지 두 겹으로 막는다
    b.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
    b.addEventListener('contextmenu', e => e.preventDefault());
    b.addEventListener('dragstart', e => e.preventDefault());
  }
  addEventListener('pointermove', e => {
    if (!padHeld.has(e.pointerId)) return;
    const b = padAt(e.clientX, e.clientY);
    if (b === padHeld.get(e.pointerId)) return;
    padUp(e.pointerId);
    if (b) padDown(b, e.pointerId);
  });
  addEventListener('pointerup', e => padUp(e.pointerId));
  addEventListener('pointercancel', e => padUp(e.pointerId));
  document.addEventListener('visibilitychange', () => { if (document.hidden) padClear(); });

  cv.addEventListener('pointerdown', () => { cv.focus(); Snd.unlock(); });
  cv.addEventListener('contextmenu', e => e.preventDefault());
  rd('btnPause').addEventListener('click', () => pause());   // 터치 기기에는 Esc 가 없다

  /* ══════════════════════════════════════════
     1-c. 휴대폰 살림살이 — 주소창 · 화면 방향 · 꺼짐 방지

     주소창이 화면 높이를 먹어 게임 칸이 작아지는데, 이걸 없애는 길은 전체 화면뿐입니다.
     안드로이드는 요청이 먹히고, 아이폰 사파리는 이 요청을 받지 않으므로
     그쪽은 style.css 의 «세로로 든 휴대폰» 규칙(화면을 90도 눕히기)과
     100dvh 로 버팁니다. 홈 화면에 얹으면(apple-mobile-web-app-capable) 처음부터 전체 화면입니다.
     ══════════════════════════════════════════ */
  const touch = () => matchMedia('(pointer:coarse)').matches;
  const fsOn = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  const fsCan = () => !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);

  function lockLandscape() {
    const o = screen.orientation;
    if (o && o.lock) { try { o.lock('landscape').catch(() => {}); } catch (e) { /* 막히면 그만 */ } }
  }
  function goFull() {
    if (!fsCan() || fsOn()) return;
    const el = document.documentElement;
    const go = el.requestFullscreen ? el.requestFullscreen({ navigationUI: 'hide' })
             : el.webkitRequestFullscreen ? el.webkitRequestFullscreen() : null;
    Promise.resolve(go).then(lockLandscape, () => {});
  }
  function exitFull() {
    if (!fsOn()) return;
    if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
    else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
  }
  const btnFull = rd('btnFull');
  if (btnFull) btnFull.addEventListener('click', () => {
    if (fsOn()) exitFull(); else goFull();
    cv.focus();
  });

  /* 화면이 저절로 꺼지지 않게 — 조이스틱만 만지다 보면 «손을 안 댄» 것으로 치는 폰이 있습니다 */
  let wake = null;
  async function keepAwake() {
    if (!('wakeLock' in navigator) || wake) return;
    try { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); }
    catch (e) { wake = null; }
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && started) keepAwake(); });

  /* ══════════════════════════════════════════
     1-d. 창에 맞추기 — 남는 자리를 세상으로 채운다

     게임 판을 «키우는» 대신 «더 보여» 줍니다. 인물과 타일의 배율은 창 높이가 정하고
     (그래서 크기는 예전 그대로), 남는 가로 폭만큼 좌우로 세상이 더 보입니다.
     넓은 창에서 옆이 검게 비던 자리가 없어집니다.
     기준(512×352)보다 좁게는 보이지 않게 해 두었으므로, 창이 홀쭉하면 세로가 대신 늘어납니다.

     계기판이 붙은 debug.html 은 오른쪽 칸 때문에 자리를 잴 수 없으므로 기준 크기 그대로 씁니다
     ══════════════════════════════════════════ */
  const WELL_PAD = 18;                        // .well 의 테두리 (양쪽 9px) — style.css 와 같아야 합니다

  /* 노치·둥근 모서리에 가려지는 만큼. env() 는 실제로 발라 본 뒤에야 값으로 읽힙니다 */
  const safeEl = document.createElement('div');
  safeEl.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;'
    + 'padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px)'
    + ' env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)';
  document.body.appendChild(safeEl);
  function safeInset() {
    const s = getComputedStyle(safeEl), n = v => parseFloat(v) || 0;
    // 한복판에 두므로 큰 쪽을 양옆에 똑같이 물립니다
    return { x: Math.max(n(s.paddingLeft), n(s.paddingRight)) * 2,
             y: Math.max(n(s.paddingTop), n(s.paddingBottom)) * 2 };
  }

  /* ── 글씨·알림창 크기 — 화면이 커진 만큼 UI 도 함께 커집니다 ──
     화면 칸이 기준(512×352)의 몇 배로 늘어났는지가 k 입니다.
     그 배를 그대로 UI 에 바르면 글자가 너무 굵어지므로 절반쯤만 따라가게 합니다.
     배율은 style.css 의 --ui 로 넘기고, 그쪽에서 .well 을 통째로 zoom 합니다
     (그 안의 «할 일» 띠 · 시계 · 지도 · 대사창 · 카드가 한꺼번에 커집니다).
     zoom 을 모르는 브라우저에서는 1 로 두어 예전 크기 그대로 둡니다 */
  const UI_MAX = 2.4, UI_FOLLOW = 0.45;
  const CAN_ZOOM = !!(window.CSS && CSS.supports && CSS.supports('zoom', '2'));
  let uiK = 1;
  const uiOf = k => CAN_ZOOM
    ? Math.round(Math.min(UI_MAX, Math.max(1, 1 + (k - 1) * UI_FOLLOW)) * 100) / 100
    : 1;

  function fitView() {
    if (!PLAY) return;
    let sa = safeInset();
    let winW = innerWidth, winH = innerHeight;
    // 90도 눕힌 폰 — 가로세로가 뒤바뀝니다. 노치가 물고 있는 여백도 같이 돌려 셈합니다
    if (turned()) { const t = winW; winW = winH; winH = t; sa = { x: sa.y, y: sa.x }; }

    // 테두리(.well 의 여백)도 zoom 을 따라 굵어지므로 배율을 어림잡고 한 번 더 잽니다.
    // 두 번이면 충분합니다 — 테두리 몇 픽셀 차이라 그다음부터는 값이 움직이지 않습니다
    let ui = uiK, boxW = 0, boxH = 0, k = 1, vw = VW, vh = VH;
    for (let pass = 0; pass < 2; pass++) {
      boxW = Math.max(160, winW - WELL_PAD * ui - sa.x);
      boxH = Math.max(120, winH - WELL_PAD * ui - sa.y);

      // 창 비율대로 — 짧은 쪽은 기준을 지키고 남는 쪽만 늘린다.
      // 짝수로 맞춰야 장소가 화면보다 좁을 때 한복판이 반 칸 어긋나지 않습니다
      const ar = boxW / boxH, even = v => Math.round(v / 2) * 2;
      if (ar >= BASE_W / BASE_H) { vh = BASE_H; vw = Math.min(MAX_W, even(BASE_H * ar)); }
      else                       { vw = BASE_W; vh = Math.min(MAX_H, even(BASE_W / ar)); }

      k = Math.min(boxW / vw, boxH / vh);
      ui = uiOf(k);
    }

    if (vw !== VW || vh !== VH) {
      VW = vw; VH = vh;
      cv.width = VW; cv.height = VH;                 // 크기를 바꾸면 ctx 설정이 초기화됩니다
      ctx.imageSmoothingEnabled = false;
      nightCv.width = VW; nightCv.height = VH;
      if (W.worlds[mapId]) snapCam();
    }

    // 잰 자리에 그대로 앉힌다 — 위 한계(MAX)에 걸렸을 때만 여백이 남습니다.
    // zoom 이 다시 곱해 주므로 여기서는 배율만큼 미리 나눠 둡니다
    uiK = ui;
    document.documentElement.style.setProperty('--ui', ui);
    // 캔버스 1px 이 화면 칸(.well) 안에서 몇 px 인가 — 캔버스에 그린 박자 판 위로 쪽지·길잡이를 띄울 때 씁니다
    document.documentElement.style.setProperty('--px', (k / ui).toFixed(3));
    cv.style.width = Math.round(VW * k / ui) + 'px';
    cv.style.height = Math.round(VH * k / ui) + 'px';

    // 시작 화면·잠시 멈춤 동안에는 루프가 돌지 않으므로 여기서 한 장 그려 둡니다
    if (started) render(elapsed);
    else if (loadAt) loadingScreen(loadAt.d, loadAt.t);
  }

  let fitWait = false;
  function refit() {
    if (fitWait) return;
    fitWait = true;
    requestAnimationFrame(() => { fitWait = false; fitView(); });
  }
  addEventListener('resize', refit);
  addEventListener('orientationchange', () => setTimeout(refit, 80));   // 폰은 다 돌아간 뒤에야 크기가 맞습니다
  if (TURNED.addEventListener) TURNED.addEventListener('change', refit);
  if (window.visualViewport) visualViewport.addEventListener('resize', refit);

  /* ══════════════════════════════════════════
     1-b. 수첩 — 오늘 할 일과 소문을 화면 안에서 펼쳐 본다
          index.html 에는 계기판이 없으므로 여기가 유일한 확인 창구입니다.
          내용은 js/quest.js 와 js/dialogue.js 가 같은 칸에 채워 넣습니다
     ══════════════════════════════════════════ */
  const book = rd('book');
  let bookOn = false;

  function setBookTab(name) {
    if (!book) return;
    for (const b of book.querySelectorAll('[data-tab]')) b.classList.toggle('is-on', b.dataset.tab === name);
    for (const p of book.querySelectorAll('[data-page]')) p.classList.toggle('is-on', p.dataset.page === name);
  }
  function openBook(tab) {
    if (!book || Title.isOpen() || Mini.isOpen() || Quest.busy()) return;
    bookOn = true;
    setBookTab(tab === 'notes' && Quest.quiet() ? 'tasks' : tab || 'tasks');    // 소문이 돌지 않는 이야기에는 소문 쪽이 없습니다
    book.classList.add('is-on');
    held.clear(); padClear(); paintCaps();     // 펼쳐 보는 동안 발이 묶인다
  }
  function closeBook() {
    if (!bookOn) return;
    bookOn = false;
    book.classList.remove('is-on');
    cv.focus();
  }
  if (book) {
    for (const b of book.querySelectorAll('[data-tab]'))
      b.addEventListener('click', () => setBookTab(b.dataset.tab));
    rd('btnBookClose').addEventListener('click', closeBook);
    rd('btnTasks').addEventListener('click', () => openBook('tasks'));
    rd('btnNotes').addEventListener('click', () => openBook('notes'));
  }
  const btnMap = rd('btnMap');
  if (btnMap) btnMap.addEventListener('click', () => { Map2.toggle(); cv.focus(); });

  /* ══════════════════════════════════════════
     2. 눈앞의 것 집어내기
     ══════════════════════════════════════════ */
  function frontCell() {
    const cx = player.x + player.w / 2, cy = player.y + player.h / 2;
    const o = { down:[0,1], up:[0,-1], left:[-1,0], right:[1,0] }[player.dir];
    return { c: Math.floor((cx + o[0] * TILE * 0.7) / TILE),
             r: Math.floor((cy + o[1] * TILE * 0.7) / TILE),
             x: cx + o[0] * TILE * 0.7, y: cy + o[1] * TILE * 0.7 };
  }
  /* 지금 할 일이 가리키는 사람·물건 (금색 ▼ 가 붙은 것) — 이 판에 있는 것만 */
  function goalRefs() {
    const ids = new Set(), objs = new Set();
    for (const tg of Quest.targets()) {
      if (tg.map && tg.map !== mapId) continue;
      if (tg.npc) ids.add(tg.npc);
      else if (tg.ref) objs.add(tg.ref);
      else if (tg.obj) for (const o of world().objs) if (o.a === tg.obj) objs.add(o);
    }
    return { ids, objs };
  }

  /* SPACE 가 닿는 것 고르기.
     예전에는 «바로 앞 한 점» 에서 26px 안의 사람과 «바로 앞 한 칸» 의 물건만 잡혀서,
     비스듬히 서거나 한 뼘만 어긋나도 SPACE 가 헛돌았습니다 (처음 하는 사람이 가장 많이 막힌 곳 —
     종려나무 밑동, 성문, 걸어 다니는 사람). 이제는
       사람 — 앞 점에서 30px 안이거나 몸에서 40px 안이면 후보, 앞에 있을수록 먼저
       물건 — 바로 앞 칸 → 그 좌우 칸 → 내 둘레 여덟 칸(문은 빼고) 순
     그리고 할 일이 가리키는 쪽(▼)을 먼저, 짐승은 사람 뒤에 고릅니다.
     말 걸 사람 위의 말풍선·이름표 테두리도 이 고르기를 그대로 따릅니다 — 보이는 대로 눌린다 */
  const REACH_FRONT = 30, REACH_BODY = 40;
  function reach() {
    const w = world(), f = frontCell(), goal = goalRefs();
    const px = player.x + player.w / 2, py = player.y + player.h / 2;

    let npc = null, ns = Infinity;
    for (const n of live(w)) {
      /* 할 말 없는 자리(초소 · 문빗장)는 SPACE 가 닿지 않습니다 — 길게 누르기(act)는 js/story.js 가 따로 읽습니다 */
      if (mute(n)) continue;
      const nx = n.x + n.w / 2, ny = n.y + n.h / 2;
      const df = Math.hypot(nx - f.x, ny - f.y);
      if (df >= REACH_FRONT && Math.hypot(nx - px, ny - py) >= REACH_BODY) continue;
      let s = df;
      if (goal.ids.has(n.id)) s -= 24;              // 할 일의 사람
      if (n.sprite && !n.char) s += 18;             // 양·염소·나귀는 사람 뒤로
      if (s < ns) { ns = s; npc = n; }
    }

    const o = { down:[0,1], up:[0,-1], left:[-1,0], right:[1,0] }[player.dir];
    const cells = [[f.c, f.r, 0], [f.c + o[1], f.r + o[0], 1], [f.c - o[1], f.r - o[0], 1]];
    if (!W.isWet(w, f.c, f.r)) {                    // 물을 바라보고 있으면 물이 먼저
      const pc = Math.floor(px / TILE), pr = Math.floor(py / TILE);
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (i || j) cells.push([pc + i, pr + j, 2]);
    }
    let obj = null, os = Infinity;
    for (const [c, r, tier] of cells) {
      const it = W.interactAt(w, c, r);
      if (!it || (it.to && tier === 2)) continue;   // 등 뒤의 문으로 잘못 들어가지 않게
      let s = tier * 40 + Math.hypot((c + 0.5) * TILE - f.x, (r + 0.5) * TILE - f.y) * 0.25;
      if (goal.objs.has(it)) s -= 100;
      if (s < os) { os = s; obj = it; }
    }
    // 할 일의 물건(종려나무 따위)이 손에 닿는데 곁의 사람·짐승은 할 일이 아니면 — 물건을 먼저
    if (npc && obj && goal.objs.has(obj) && !goal.ids.has(npc.id)) npc = null;
    return { npc, obj: npc ? null : obj };
  }
  const nearbyNpc = () => reach().npc;
  const facingObj = () => reach().obj;

  /* ══════════════════════════════════════════
     3. SPACE — 말 걸기 · 살펴보기 · 들어가기
     ══════════════════════════════════════════ */
  function onAction() {
    if (trans.phase !== 'none') return;
    /* 외치기가 열린 뒤 대로에서는 SPACE 도 «호산나!» 입니다 — 늘 누르던 열쇠로 외칠 수 있게.
       (H 와 «호산나» 단추도 그대로 됩니다) */
    if (!Dlg.isOpen() && Joel.canShout() && Joel.beatOn()) { doShout(); return; }
    if (Dlg.isOpen()) {
      const who = Dlg.target();
      const door = Dlg.advance();
      Quest.on('advance');                       // 소문은 대사를 넘기는 사이에 늘어난다
      if (!Dlg.isOpen() && who) {                // 방금 대화가 끝났다
        // 요엘의 수첩 — 만나기만 하면 채워집니다. 새로 적힌 한 줄은 화면 위에 잠깐 띄웁니다
        const got = Joel.meetNpc(who);
        if (got) {
          toast('수첩에 적었다', `${got.name} — ${got.line}`,
                coach.book ? '' : (touch() ? '«할 일» 단추로 수첩을 펼쳐 볼 수 있습니다' : 'T 를 누르면 수첩을 펼쳐 봅니다'));
          coach.book = true;
          Snd.play('quest', 0.45);
        }
        // 뜻을 배우는 것이 곧 조작 해금입니다 (기획안 5절 «호산나가 무슨 뜻이에요?»)
        if (who.id === 'hosanna' && Joel.learnWord()) Snd.play('quest', 0.6);
      }
      if (door) enterDoor(door);
      return;
    }
    /* 이야기 틀의 손 — 자막 띠를 당겨 넘기기 · 길게 누르기 따위. 참을 돌려주면 여느 SPACE 는 건너뜁니다 */
    for (const h of gameH.act) if (h()) { stickOff(); return; }
    const n = nearbyNpc();
    if (n) {
      /* 아직 손이 빈 요엘 — 건넬 것이 있어야 건네는 장면이 됩니다.
         가지를 꺾어 오기 전에는 조우가 열리지 않습니다 (js/map.js 의 needs) */
      if (n.needs === 'branch' && Joel.isRun() && Joel.inHand() <= 0) {
        Dlg.lookAt('요엘', Joel.branches() > 0
          ? ['손에 든 가지가 없다.', '성 밖 종려나무에서 더 꺾어 와야지.']
          : ['아직 드릴 게 없다.', '종려 가지부터 꺾어 와야지.'], null);
        stickOff();
        return;
      }
      /* 짐승의 한 마디(«매에—»)는 대사창을 열지 않고 머리 위에 잠깐 띄운다 —
         한 줄 울음소리에 화면 절반짜리 창이 열렸다 닫히면 무엇을 놓쳤나 싶어 다시 읽게 된다 */
      if (n.sprite && !n.char && !n.say && !Dlg.hasNews(n) && !Dlg.hasStory(n) && (n.lines || []).length <= 1) {
        barks.set(n, { text: (n.lines && n.lines[0]) || '…', left: BARK_HOLD });
        Snd.play('talk', 0.4);
        Quest.on('talk', n);
        return;
      }
      coach.talk = true;                         // 말 걸기를 한 번 해냈다 — 이제 그 안내는 띄우지 않는다
      n.busy = true;
      const dx = player.x - n.x, dy = player.y - n.y;
      if (Math.abs(dx) > Math.abs(dy)) n.dir = dx > 0 ? 'right' : 'left';
      else n.dir = dy > 0 ? 'down' : 'up';
      // 비스듬히 서서 말을 걸어도 서로 마주 본다
      player.dir = { left: 'right', right: 'left', up: 'down', down: 'up' }[n.dir];
      Snd.play('talk', 0.8);
      Dlg.talkTo(n);
      stickOff();                                                     // 대사창이 조이스틱을 덮는다
      Quest.on('talk', n);
      return;
    }
    const o = facingObj();
    if (o) {
      coach.look = true;
      // 좌판의 작은 판 — 오늘 할 일에 그 판이 있는 날만 (그 밖의 날엔 여느 물건처럼 살펴봅니다)
      if (o.game && Mini.has(o.game) && Quest.gameOpen(o.game)) { openMini(o.game); return; }
      // 요엘의 종려 가지 · 돌 — 꺾거나 줍습니다 (js/joel.js)
      if (Joel.canPick(o)) {
        const r = Joel.pick(o);
        if (r) {
          Snd.play(r.got ? 'quest' : 'talk', 0.55);
          Dlg.lookAt(r.who, r.lines, null);
          stickOff();
          return;
        }
      }
      const a = A.ATLAS[o.a];
      /* talk 이 { joel:[…], else:[…] } 꼴이면 지금 회차의 글로 (요엘의 회차에는 아이의 눈으로 본 글) */
      const said = Array.isArray(o.talk) ? o.talk : (o.talk && (o.talk[castId] || o.talk.else));
      Dlg.lookAt(a.name, said || [a.note || '…'], o.to ? o : null);
      stickOff();
      Quest.on('look', o);
      return;
    }
    const f = frontCell();
    if (W.isWet(world(), f.c, f.r))
      Dlg.lookAt('물', world().def.wetTalk || ['수조에 고인 물이다. 바닥이 비쳐 보인다.'], null);
  }

  /* ══════════════════════════════════════════
     3-b. 눈 붙이기 — 할 일을 다 하고 남은 시간을 건너뛴다

     낮 몫을 일찍 끝내 놓고 해가 지기만 기다리는 일이 없도록,
     좌판 그늘에서 눈을 붙여 해 질 때까지 시곗바늘을 옮깁니다.
     «할 일을 다 했을 때만» 열리므로 건너뛰어도 잃는 것이 없습니다 (js/quest.js 의 canRest).
     ══════════════════════════════════════════ */
  const NAP = { out: 0.7, hold: 0.35, in: 0.8 };        // 어두워지고 · 머물고 · 밝아지고
  const NAP_ALL = NAP.out + NAP.hold + NAP.in;
  const nap = { on: false, t: 0, done: false, say: '' };

  const canRest = () => Quest.canRest() && !Mini.isOpen() && !bookOn &&
                        !Dlg.isOpen() && trans.phase === 'none' && !nap.on;

  function startNap() {
    if (!canRest()) return;
    nap.on = true; nap.t = 0; nap.done = false;
    /* 덩이의 nap — 그날 쉬는 자리의 글 (성 밖 언덕에는 좌판이 없습니다). 소문을 모으지 않는 이야기(군인 · 경비병)는 «그늘» 로 */
    const P = Quest.plan();
    nap.say = Clock.isNight() ? '잠자리에 든다…'
            : (P && P.nap) || (Quest.quiet() ? '그늘에서 눈을 붙인다…' : '좌판 그늘에서 눈을 붙인다…');
    held.clear(); padClear(); paintCaps();
    Snd.play('door', 0.5);
    paintRest();
  }

  /* R 을 눌렀는데 아직 눈 붙일 수 없으면 — 왜 안 되는지 한 줄로 (말없이 안 되면 고장 난 줄 안다) */
  let restWish = 0;                     // 카드를 닫자마자 눈 붙이려는 참 (남은 초)
  function tryRest() {
    if (canRest()) { startNap(); return; }
    if (Dlg.isOpen() || Mini.isOpen() || bookOn || nap.on || trans.phase !== 'none') return;
    if (!Quest.active() || Quest.isOver() || Joel.isRun()) return;
    const s = Quest.step();
    if (!s) return;
    if (!Clock.hasNight())                // 해가 지지 않는 하루 — 건너뛸 «해 질 녘» 이 없습니다
      toast('오늘은 눈 붙일 틈이 없다', `남은 할 일 — ${s.title}`,
            '오늘은 해가 지지 않습니다 — 할 일을 다 마치면 하루가 닫힙니다');
    else toast('아직 눈 붙일 때가 아니다', `남은 할 일 — ${s.title}`,
               Clock.isNight() ? '밤 할 일을 다 하면 R 로 하루 끝(장부)까지 건너뜁니다'
                               : '낮 할 일을 다 하면 R 로 해 질 녘까지 건너뜁니다');
  }
  function restTick(dt) {
    if (restWish <= 0) return;
    restWish -= dt;
    if (Quest.busy()) return;
    restWish = 0;
    tryRest();
  }

  function napTick(dt) {
    if (!nap.on) return;
    nap.t += dt;
    if (!nap.done && nap.t >= NAP.out) { nap.done = true; Clock.skip(); }   // 가장 어두울 때 넘긴다
    if (nap.t >= NAP_ALL) { nap.on = false; nap.t = 0; }
  }

  function napAlpha() {
    if (!nap.on) return 0;
    if (nap.t < NAP.out) return nap.t / NAP.out;
    if (nap.t < NAP.out + NAP.hold) return 1;
    return Math.max(0, 1 - (nap.t - NAP.out - NAP.hold) / NAP.in);
  }

  /* 오른쪽 위 «눈 붙이기» 단추 — 건너뛸 수 있을 때만 나옵니다 (index.html 에만 있습니다) */
  const restBtn = rd('btnRest'), restLab = rd('restLab');
  if (restBtn) restBtn.addEventListener('click', () => { startNap(); cv.focus(); });
  function paintRest() {
    if (!restBtn) return;
    const on = canRest();
    restBtn.classList.toggle('is-on', on);
    if (on && restLab) restLab.textContent = Clock.isNight() ? '잠자리' : '눈 붙이기';
  }

  /* ══════════════════════════════════════════
     3-d. 한 줄 안내 — 쪽지(toast)와 길잡이(coach)

     쪽지 — 화면 아래 가운데(길잡이 바로 위)에 잠깐 떴다 사라지는 한 줄. 수첩에 새로 적힌 것 따위.
            대사창이 열려 있는 동안은 숨고, 그동안은 시간도 흐르지 않습니다.
     길잡이 — 화면 아래 가운데. «지금 이 자리에서 무슨 열쇠를 누르면 되는지» 를
              그 순간에만 알려 줍니다. 한 번 해낸 조작은 다시 알려 주지 않으므로
              처음 몇 분만 말이 많고, 손에 익으면 조용해집니다.
              브리핑 카드에 조작을 다 적어 두는 대신 «필요할 때 하나씩» 가르칩니다
     ══════════════════════════════════════════ */
  /* 쪽지는 줄을 섭니다 — 할 일을 끝낸 혼잣말과 수첩에 적힌 한 줄이 한꺼번에 오면
     앞의 것을 덮어쓰지 않고 차례로 띄웁니다. 같은 쪽지가 이미 떠 있거나 줄에 있으면 또 세우지 않습니다 */
  const toastEl = rd('toast'), coachEl = rd('coach');
  const toastQ = [];
  let toastT = 0, toastGap = 0, toastNow = '';
  /* now — 줄을 서지 않고 곧바로 갈아 끼웁니다 (패를 세 번 쓰는 동안 · 손을 거듭 씻는 동안, 쪽지가 손을 못 따라가지 않게) */
  function toast(head, text, foot, now) {
    if (!toastEl) return;
    const key = head + '|' + text;
    if (now) { toastClear(); toastQ.push({ key, head, text, foot }); nextToast(); return; }
    if ((toastT > 0 && toastNow === key) || toastQ.some(q => q.key === key)) return;
    toastQ.push({ key, head, text, foot });
    if (toastQ.length > 4) toastQ.shift();            // 너무 밀리면 오래된 것부터 버린다
    if (toastT <= 0 && toastGap <= 0) nextToast();
  }
  function nextToast() {
    const q = toastQ.shift();
    if (!q) return;
    toastEl.innerHTML = '';
    const b = document.createElement('b'); b.textContent = q.head;
    const p = document.createElement('span'); p.textContent = q.text;
    toastEl.append(b, p);
    if (q.foot) { const s = document.createElement('small'); s.textContent = q.foot; toastEl.appendChild(s); }
    toastEl.classList.remove('is-on'); void toastEl.offsetWidth; toastEl.classList.add('is-on');
    toastNow = q.key;
    // 읽을 만큼 — 글자 수를 따라 3.5 ~ 7초
    toastT = Math.min(7, 3.5 + (q.text.length + (q.foot ? q.foot.length : 0)) * 0.06);
  }
  function toastTick(dt, free) {
    if (!free) return;                                 // 대사·카드·수첩을 보는 동안은 쪽지도 기다린다
    if (toastT > 0) {
      toastT -= dt;
      if (toastT <= 0) { toastEl.classList.remove('is-on'); toastNow = ''; toastGap = toastQ.length ? 0.3 : 0; }
      return;
    }
    if (toastGap > 0) { toastGap -= dt; if (toastGap <= 0) nextToast(); return; }
    if (toastQ.length) nextToast();
  }
  /* 쪽지 줄을 비운다 — 새 회차 · 다음 날 아침 · 이야기의 끝.
     어제의 혼잣말이 오늘 아침 첫 화면에 뜨면 며칠째인지가 흐려집니다 */
  function toastClear() {
    toastQ.length = 0;
    toastT = 0; toastGap = 0; toastNow = '';
    if (toastEl) toastEl.classList.remove('is-on');
  }

  const coach = { walk: false, talk: false, look: false, shout: false, book: false };
  let idleT = 0, freeT = 0, coachSig = '';
  function coachTick(dt, free) {
    if (toastEl) toastTick(dt, free);
    if (!coachEl) return;
    if (free) { freeT += dt; idleT = player.moving ? 0 : idleT + dt; if (player.moving) coach.walk = true; }
    else idleT = 0;
    const text = free && cardT <= 0 ? coachText() : '';
    if (text === coachSig) return;
    coachSig = text;
    coachEl.textContent = text;
    coachEl.classList.toggle('is-on', !!text);
  }
  function coachText() {
    const T = touch(), SP = T ? '«살펴보기»' : 'SPACE';
    if (!coach.walk) return freeT > 1.2 ? (T ? '왼쪽 아래 조이스틱을 밀어 걷습니다' : 'W A S D 또는 방향키로 걷습니다') : '';
    if (Joel.canShout() && Joel.beatOn() && !coach.shout)
      return `화면 아래 두 고리가 겹치는 순간 ${SP}${T ? '' : ' (또는 H)'} — «호산나!»`;
    /* 이야기 틀의 손짓 — 길게 누르기 · 잠잠케 하기 자리에서 «말 걸기» 를 알리면 엉뚱한 걸 가르칩니다 */
    const sl = NS.Story && NS.Story.coachLine ? NS.Story.coachLine(SP) : null;
    if (sl != null) return sl;
    const n = nearbyNpc();
    if (n && !coach.talk) return `${SP} — ${n.name}에게 말 걸기`;
    const o = n ? null : facingObj();
    // 꺾을 가지가 남은 나무·돌무더기 앞에서는 늘 알려 준다 — 무엇을 눌러야 꺾이는지가 가장 헷갈리는 곳
    if (o && Joel.canPick(o) && Joel.pickTargets(mapId).some(t => t.ref === o))
      return `${SP} — ${o.stone ? '돌 줍기' : '가지 꺾기'}`;
    if (o && !coach.look && (o.talk || o.to))
      return `${SP} — ${o.to ? '문으로 들어가기' : '살펴보기'}`;
    if (idleT > 12 && Quest.step()) return '할 일은 왼쪽 위 — 금색 ▼ 와 화살표를 따라가세요';
    return '';
  }

  /* ══════════════════════════════════════════
     3-c. 요엘의 골목 — 지나가면 들린다

     멈춰 서서 말을 걸 것도, 대사창이 열릴 것도 없습니다.
     곁을 지나가면 그 사람 머리 위로 한 마디가 잠깐 떴다 사라집니다.
     소문 수첩도 열리지 않습니다 — 시스템이 있다는 사실조차 알려 주지 않는 첫 노출입니다
     ══════════════════════════════════════════ */
  /* 들리는 거리 — 두 칸 남짓. 수군거리는 셋은 성문 가는 길목(두 칸 너비) 곁에 서 있어서
     어느 쪽 줄로 걸어도 이 안에 들어옵니다 (js/map.js 의 gossip) */
  const MURMUR_NEAR = 72, MURMUR_HOLD = 3.4;
  const murmurs = new Map();                   // 사람 → 남은 시간(초)
  const BARK_HOLD = 1.6;
  const barks = new Map();                     // 짐승 → { 울음 한 마디, 남은 시간 } (SPACE 로 건드렸을 때)

  function hearAround(npcs, dt) {
    for (const [n, t] of murmurs) {
      const left = t - dt;
      if (left <= 0) murmurs.delete(n); else murmurs.set(n, left);
    }
    for (const [n, b] of barks) if ((b.left -= dt) <= 0) barks.delete(n);
    if (!Joel.isRun()) return;
    for (const n of npcs) {
      if (!n.murmur || murmurs.has(n)) continue;
      if (distTo(n) > MURMUR_NEAR) continue;
      if (Joel.overhear(n)) {
        murmurs.set(n, MURMUR_HOLD); Snd.play('talk', 0.35);
        // 셋을 다 들었다 — 아이의 혼잣말 한 줄 (할 일은 아니라서 띠는 건드리지 않습니다)
        if (Joel.heardCount() === Joel.HEARD.n) toast(meShort, Joel.HEARD.say);
      }
    }
  }

  /* 머리 위로 떠오르는 한 마디 — 이름표보다 한 줄 더 위.
     골목의 소문은 흐린 글씨, 대로의 «호산나!» 는 금빛으로 터집니다 */
  function drawMurmur(e, ox, oy, text, a, gold) {
    ctx.font = '600 9px "IBM Plex Sans KR", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const cx = e.x - ox + e.w / 2, by = headTop(e) - oy - 30;
    const w = Math.ceil(ctx.measureText(text).width) + 12;
    ctx.globalAlpha = a;
    ctx.fillStyle = gold ? 'rgba(44,32,10,.9)' : 'rgba(10,14,11,.88)';
    ctx.fillRect(Math.round(cx - w / 2), Math.round(by), w, 13);
    ctx.fillStyle = gold ? '#F2C86B' : '#C9D2C6';
    ctx.fillText(text, Math.round(cx), Math.round(by) + 7);
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  }

  /* ══════════════════════════════════════════
     박자 판 — 대로에서 함께 외치기

     한 박마다 바깥 고리가 안쪽 고리로 오므라듭니다. 두 고리가 겹칠 때 누르면 «함께 외친» 것입니다.
     빗나가도 잃는 것은 없습니다 — 세 번 빗나가면 군중이 한 번 메워 줍니다.
     아래 칸은 몇 번이나 함께 외쳤는지입니다
     ══════════════════════════════════════════ */
  function drawBeat() {
    if (!Joel.isRun() || !Joel.beatOn() || !Joel.canShout() || Dlg.isOpen() || Joel.isEnd()) return;
    const cx = Math.round(VW / 2), cy = VH - 50;
    const p = Joel.beatPhase(), glow = Joel.hitGlow(), bad = Joel.missGlow();
    const need = NS.Joel.SHOUT, got = Math.min(need, Joel.shoutCount());
    const ringY = cy - 10;                             // 고리는 위쪽, 글씨와 칸은 아래쪽

    ctx.fillStyle = 'rgba(10,14,11,.78)';
    ctx.fillRect(cx - 74, cy - 30, 148, 54);
    ctx.strokeStyle = bad > 0 ? '#C8735F' : glow > 0 ? '#F2C86B' : '#4E5C53';
    ctx.lineWidth = 1;
    ctx.strokeRect(cx - 73.5, cy - 29.5, 147, 53);

    // 안쪽 고리 — 여기에 맞춰 누릅니다
    ctx.beginPath(); ctx.arc(cx, ringY, 7, 0, 6.2832);
    ctx.strokeStyle = '#8ECDAE'; ctx.lineWidth = 1.5; ctx.stroke();
    // 바깥 고리 — 한 박에 걸쳐 오므라듭니다. 두 고리가 겹치는 순간이 박입니다
    ctx.beginPath(); ctx.arc(cx, ringY, 7 + (1 - p) * 10, 0, 6.2832);
    ctx.strokeStyle = `rgba(242,200,107,${0.32 + p * 0.58})`; ctx.lineWidth = 1.5; ctx.stroke();
    // 맞췄을 때 한 번 차오르고, 빗나가면 붉게 한 번 흔들린다
    if (glow > 0) {
      ctx.beginPath(); ctx.arc(cx, ringY, 6, 0, 6.2832);
      ctx.fillStyle = `rgba(242,200,107,${Math.min(1, glow * 3)})`; ctx.fill();
    } else if (bad > 0) {
      ctx.beginPath(); ctx.arc(cx, ringY, 6, 0, 6.2832);
      ctx.fillStyle = `rgba(200,115,95,${Math.min(1, bad * 2.4)})`; ctx.fill();
    }

    ctx.font = '600 8px "IBM Plex Sans KR", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const c = Joel.combo();
    // 빗나갔을 때는 «다시» 를 먼저 보여 줍니다 — 잃는 것은 없고 박만 기다리면 됩니다
    if (Joel.carried()) { ctx.fillStyle = '#F2C86B'; ctx.fillText('사람들이 함께 외쳐 줬다!', cx, cy + 8); }
    else if (bad > 0) { ctx.fillStyle = '#E0A08C'; ctx.fillText('빗나갔다 — 박을 기다렸다 다시', cx, cy + 8); }
    else if (c >= 2)  { ctx.fillStyle = '#F2C86B'; ctx.fillText(`함께 ${c}번째!`, cx, cy + 8); }
    else              { ctx.fillStyle = '#93A197'; ctx.fillText('두 고리가 겹칠 때', cx, cy + 8); }

    // 몇 번이나 함께 외쳤나
    for (let i = 0; i < need; i++) {
      ctx.fillStyle = i < got ? '#F2C86B' : '#3E4A42';
      ctx.fillRect(cx - need * 5 + i * 10, cy + 17, 7, 3);
    }
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  }

  /* 호산나! — 뜻을 배운 뒤에만 열립니다.
     박에 맞으면 화면이 크게 밝아지고, 빗나가도 군중이 메워 줍니다 (틀릴 수 있는 것이 없습니다) */
  function doShout() {
    if (!Joel.canShout() || Dlg.isOpen() || Quest.busy() || Mini.isOpen() || bookOn) return;
    const r = Joel.shout();
    if (!r) return;
    coach.shout = true;
    const good = r === 'hit' || r === 'carry';
    Snd.play('quest', good ? 0.6 : 0.3);
    shoutT = good ? 0.48 : 0.2;
    shoutHit = good;
  }
  let shoutT = 0, shoutHit = false, beatNo = 0;
  const btnShout = rd('btnShout');
  if (btnShout) btnShout.addEventListener('click', () => { doShout(); cv.focus(); });

  /* ══════════════════════════════════════════
     3-e. 지나가며 본다 — 요엘의 마지막 «호산나»

     여섯 번을 채운 뒤, 나귀 탄 사람이 앞(가로 두 칸 안)을 지날 때 그 할 일이 끝납니다 (js/quest.js 의 by).
     그 순간 그 사람이 1.5초 멈춰 서서 이쪽을 봅니다.
     줌인도 음악 정지도 없고 말도 없습니다. 카드는 그 1.5초가 지난 뒤에 뜹니다 (js/quest.js 의 wait)
     ══════════════════════════════════════════ */
  const GLANCE = 1.5, PASS_NEAR = 2 * TILE;
  let glanceT = 0, glancer = null;
  /* 그 사람이 눈앞을 지날 때만 «지나갔다» 로 칩니다 — 이 장소에 없거나 길 끝에서 숨어 있으면 기다립니다.
     행렬은 한 방향으로 돌고 돌아 다시 들어오므로(js/player.js 의 loop) 기다림이 끝나지 않는 일은 없습니다.
     예전에는 없으면 지나간 것으로 쳐서, 대로를 벗어나 있으면 눈길 없이 하루가 끝날 수 있었습니다 */
  function passing(id) {
    const n = live().find(x => x.id === id);
    if (!n) return false;
    return Math.abs((n.x + n.w / 2) - (player.x + player.w / 2)) <= PASS_NEAR;
  }
  /* 멈춰 서서 본다 — 그 길이(초)를 돌려줍니다. js/quest.js 가 그동안 카드를 미룹니다.
     side — 옆에 있는 나도 봅니다 (베드로의 뜰). 요엘의 행렬은 늘 위아래로만 — 그분은 요엘 위쪽 길을 지나갑니다 */
  function glance(id, side) {
    const n = live().find(x => x.id === id);
    if (!n) return 0;
    if (glancer) glancer.busy = false;
    glancer = n;
    n.busy = true;
    const dx = player.x + player.w / 2 - n.x - n.w / 2, dy = player.y - n.y;
    n.dir = side && Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');    // 이쪽을 본다
    glanceT = GLANCE;
    return GLANCE;
  }
  function glanceTick(dt) {
    if (glanceT <= 0) return;
    glanceT -= dt;
    if (glanceT <= 0 && glancer) { glancer.busy = false; glancer = null; }
  }

  /* 요엘이 대로에서 외치는 동안은 카메라를 LIFT 만큼 들어 올립니다 — 행렬이 지나는 길(7·8줄)이
     화면 위 띠·단추 밑에 깔리지 않게. 요엘은 그만큼 아래로 내려앉지만 박자 판과는 겹치지 않습니다.
     박자 판이 떠 있는 동안은 쪽지·길잡이도 판 위로 비켜 앉습니다 (body.is-beat · style.css) */
  const LIFT = 64;
  let lift = 0, beatCls = false;
  function beatFrame(dt) {
    const on = Joel.isRun() && Joel.canShout() && Joel.beatOn();
    lift += ((on ? LIFT : 0) - lift) * Math.min(1, dt * 2.5);
    if (Math.abs(lift) < 0.5 && !on) lift = 0;
    const cls = on && !Dlg.isOpen() && !Joel.isEnd();
    if (cls !== beatCls) { beatCls = cls; document.body.classList.toggle('is-beat', cls); }
  }

  /* 작은 판을 연다 — 판이 도는 동안 주인공의 발이 묶이고 열쇠는 그쪽이 받는다 (사람들은 그대로 걷습니다) */
  function openMini(name, opts, cb) {
    held.clear(); padClear(); paintCaps();
    Snd.play('door', 0.6);
    /* 번 세겔은 하루 장부로 — 셈이 있는 판(earn)만. 이야기의 판(보고서)은 cb 로 결과를 받습니다 */
    Mini.open(name, res => { if (Mini.earns(name)) Quest.earn(res); if (cb) cb(res); Quest.on('game', name); }, opts);
  }

  /* ══════════════════════════════════════════
     4. 장소 넘나들기
     ══════════════════════════════════════════ */
  function enterDoor(d) {
    /* 문도 길목과 같은 규칙 — 그날 걸을 수 없는 곳(덩이의 pen)이나 아직 뜰 수 없는 자리(stay)면 혼잣말만 */
    const stay = Quest.stay(mapId, d.to);
    if (stay) { toast(meShort, stay); refuse(); return; }
    trans.phase = 'out'; trans.a = 0;
    trans.dest = { to: d.to, at: d.at, dir: d.dir };
    Snd.play('door', 0.9);
  }
  /* 길목 — 밟으면 넘어간다.
     portalArm: 막 넘어온 참에는 길목이 잠겨 있다가, 발을 한 번 떼거나(이동 입력이 없다)
     내린 자리에서 한 칸 반 넘게 걸어 나가면 열립니다. 성문 돌계단처럼 내리는 자리 바로 앞이
     되돌아가는 길목이면, 위로 걷던 키를 누른 채로 넘어와 그 길로 되튕기기 때문입니다 */
  let portalArm = true;
  const arrive = { x: 0, y: 0 };
  function armPortals() {
    if (portalArm) return;
    const moving = held.has('KeyW') || held.has('KeyA') || held.has('KeyS') || held.has('KeyD') ||
                   stick.mag > STICK.dead;
    if (!moving || Math.hypot(player.x - arrive.x, player.y - arrive.y) > TILE * 1.5) portalArm = true;
  }
  function checkPortal() {
    const c = Math.floor((player.x + player.w / 2) / TILE);
    const r = Math.floor((player.y + player.h / 2) / TILE);
    const p = W.portalAt(world(), c, r);
    if (!p) { portalLock = false; return; }        // 칸에서 내려와야 다시 발동
    if (!portalArm) { portalLock = true; return; } // 막 넘어온 참 — 이 칸에서 한 번 내려와야 한다
    if (portalLock || trans.phase !== 'none') return;
    /* 지금 할 일이 이 장소를 붙들면(요엘의 가지 넷) 혼잣말 한 줄과 함께 한 칸 돌려세웁니다 */
    const stay = Quest.stay(mapId, p.to);
    if (stay) {
      portalLock = true;
      toast(meShort, stay);
      refuse();
      const back = { up: [0, 1], down: [0, -1], left: [1, 0], right: [-1, 0] }[p.dir] || [0, 1];
      const x = (c + back[0]) * TILE + (TILE - player.w) / 2;
      const y = (r + back[1]) * TILE + TILE - player.h - 6;
      if (!W.solidRect(world(), x, y, player.w, player.h)) {
        player.x = x; player.y = y;
        player.dir = { up: 'down', down: 'up', left: 'right', right: 'left' }[p.dir] || 'down';
        portalLock = false;
      }
      return;
    }
    trans.phase = 'out'; trans.a = 0; trans.dest = p;
  }
  function travel(to, at, dir) {
    mapId = to;
    player.x = at[0] * TILE + (TILE - player.w) / 2;
    player.y = at[1] * TILE + TILE - player.h - 6;
    player.dir = dir || 'down'; player.animT = 0; player.frame = 0;
    portalLock = true; cardT = 1.8;
    portalArm = false; arrive.x = player.x; arrive.y = player.y;
    Dlg.close();
    for (const n of world().npcs) n.busy = false;
    bgmTick(true);
    updateJump(); snapCam();
    Map2.onTravel(world());               // 작은 지도의 장소 이름과 길 안내를 갈아 끼운다
    Quest.on('visit', mapId);
  }
  /* 장소의 곡 — 덩이가 곡을 꺼 둔 동안(js/quest.js 의 bgmOff — 마리아의 새벽)은 조용합니다.
     깃발이 서서 곡이 돌아오는 순간은 루프가 봅니다 (force — 장소를 옮긴 참이면 그대로 다시 겁니다) */
  let bgmWas = null;
  function bgmTick(force) {
    const off = !!(Quest.bgmOff && Quest.bgmOff());
    if (!force && off === bgmWas) return;
    bgmWas = off;
    Snd.playBgm(off ? null : mapId);
  }
  /* 새 회차 · 새 날 아침 — 모두 제자리로 돌아가 섭니다 (밀려나 있던 사람, 순찰 중이던 사람).
     행진한 사람도 길 처음으로 — 다시 기다렸다가(trigger · lead) 걷습니다 */
  function resetPeople() {
    for (const id in W.worlds)
      for (const n of W.worlds[id].npcs) {
        n.x = n.homeX; n.y = n.homeY; n.busy = false; n.pushT = 0;
        n.pathIdx = 0; n.dir = n.dir0 || n.dir; n.vx = 0; n.vy = 0;
        n.go = !(n.trigger || n.lead || n.goAfter); n.arrived = false; n.vanished = false; n.stuckT = 0;
        n.hidden = false; n.hideT = 0;
      }
  }
  /* 새 회차를 열 때만 — 지난 회차에서 주고받은 장면과 드러난 이름을 되돌립니다.
     같은 탭에서 요엘을 다시 하거나 아삽을 처음부터 다시 하면, 그대로 두었을 때
     한 번만 하는 장면(성전 뜰이 뒤집히는 대목 · 과부의 두 렙돈 …)이 한 줄짜리 대사로 바뀌어 버립니다.
     날과 날 사이(onDay)에서는 부르지 않습니다 — 일차가 바뀌면 story 의 열쇠가 저절로 달라지니까요 */
  function resetStory() {
    for (const id in W.worlds)
      for (const n of W.worlds[id].npcs) {
        n.said = false; n.saidKey = null;
        if (n.name0) n.name = n.name0;
      }
  }
  function jumpTo(id) {
    if (trans.phase !== 'none') return;
    trans.phase = 'out'; trans.a = 0;
    trans.dest = { to: id, at: W.MAPS[id].spawn, dir: 'down' };
  }

  /* ══════════════════════════════════════════
     4-b. 시작 화면 · 잠시 멈춤
     ══════════════════════════════════════════ */
  /* 시작 화면에서 고른 인물(js/cast.js)을 받아 그 사람의 첫 장소에서 연다 */
  function start(who, opt) {
    /* 멈춤 화면에서 다른 이야기를 고르면 — 하던 회차를 접고 새로 엽니다 (js/title.js 의 show) */
    if (started && Title.mode() !== 'pause' && !(opt && opt.dbg)) return;
    if (started) quitRun();
    started = true;
    Snd.unlock();
    castId = who ? who.id : null;
    if (who && who.sprite && A.CHARS[who.sprite]) { player.char = who.sprite; applied.hero = who.sprite; }
    if (who && who.name) player.name = who.name;   // 이름표는 빌려 쓴 그림이 아니라 고른 사람 이름으로
    meShort = (who && (who.short || who.name)) || player.name;   // 혼잣말 쪽지의 머리 («요엘» · «아삽»)
    Dlg.setMe(player.name, who && who.short);      // 주고받는 대사에서 «내가 말하는 줄» 을 가려냅니다
    Dlg.setCast(castId);                           // 사람의 대사가 회차·일차마다 갈 수 있어서
    resetStory();                                  // 지난 회차의 장면·드러난 이름을 되돌린다 (Joel.begin 보다 먼저)
    Joel.begin(castId);                            // 요엘의 회차면 가지·수첩을 새로 깝니다
    resetPeople();
    toastClear();                                  // 지난 회차의 혼잣말이 새 회차 첫 화면에 뜨지 않게
    glanceT = 0; glancer = null; lift = 0; eyed = null;   // 지난 회차의 «지나가며 본다» · 들어 올린 카메라 · 눈길
    /* 여러 날짜리 회차는 남겨 둔 날의 아침 장소에서 엽니다 (js/quest.js 의 dayStart) */
    /* opt.day — 아무 날로 시작 (debug 의 JR.Dbg.start) */
    const day = opt && opt.day != null ? opt.day : null;
    const at = Quest.dayStart(castId, day);
    const first = (at && W.MAPS[at]) ? at : (who && who.start && W.MAPS[who.start]) ? who.start : 'lower';
    travel(first, W.MAPS[first].spawn, 'down');
    Quest.begin(who ? who.id : null, first, day != null ? { day, chose: opt.chose } : null);   // 오늘 할 일을 깔고 브리핑 카드를 띄운다
    applyPhase();                                // 낮 몫 사람들을 세운다
    if (clockEl.root) clockEl.root.classList.add('is-on');
    Map2.show(true);                             // 작은 지도는 게임이 시작된 뒤부터 뜹니다
    paintClock();
    // 시작 단추를 누른 «그 손짓» 안에서만 전체 화면을 얻을 수 있습니다
    if (touch()) { goFull(); keepAwake(); }
    cardT = 1.8;
    cv.focus();
    // 요엘의 하루를 끝내고 인물 고르기로 돌아왔다가 다시 시작할 수 있으므로,
    // 루프는 딱 한 번만 겁니다 — 두 번 걸면 성 안이 두 배로 빨라집니다
    last = performance.now();
    if (!loopOn) { loopOn = true; requestAnimationFrame(frame); }
  }
  let loopOn = false;
  /* 하던 회차를 접는다 — 떠 있던 대사 · 카드 · 수첩 · 잠 · 요엘의 엔딩을 걷습니다 */
  function quitRun() {
    Dlg.close();
    if (Mini.isOpen()) Mini.close(false);
    if (bookOn) closeBook();
    nap.on = false; nap.t = 0;
    Joel.quit();
    Quest.quit();
    held.clear(); padClear(); paintCaps();
  }
  function pause() {
    if (!started || Title.isOpen()) return;
    held.clear(); paintCaps();
    Title.show('pause');
  }
  function resume() {
    Title.hide();
    last = performance.now();
    cv.focus();
  }
  /* Esc — 옵션·조작법에서는 첫 화면으로, 멈춤 화면에서는 이어하기, 게임 중에는 멈춤 */
  function onEscape() {
    if (Mini.isOpen()) { Mini.close(false); return; }   // 작은 판은 도중에 그만둘 수 있다
    if (bookOn) { closeBook(); return; }
    if (Title.isOpen()) {
      if (Title.current() !== 'main') { Title.page('main'); return; }
      if (Title.mode() === 'pause') resume();
      return;
    }
    if (started) pause();
  }

  /* 옵션 화면이 값을 바꿀 때마다 불린다. 바뀐 것만 반영해서
     계기판에서 손으로 켜 둔 표시를 볼륨 조절 따위가 되돌리지 않게 한다 */
  const applied = {};
  function applyOptions(o) {
    if (o.names !== applied.names) {
      applied.names = show.name = o.names;
      const b = rd('ckName'); if (b) b.checked = o.names;      // 계기판은 debug.html 에만 있다
    }
    if (o.spec !== applied.spec) {
      applied.spec = o.spec;
      for (const [id, key] of [['ckFoot','foot'],['ckDoor','door'],['ckSprite','sprite'],['ckBase','base']]) {
        const b = rd(id); if (b) b.checked = o.spec;
        show[key] = o.spec;
      }
    }
    // 주인공 그림 — 정면·측면·후면을 받아 둔 다음에 갈아 끼운다
    if (o.hero && o.hero !== applied.hero && A.CHARS[o.hero]) {
      applied.hero = o.hero;
      A.load([o.hero]).then(() => { player.char = o.hero; });
    }
  }

  /* ══════════════════════════════════════════
     5. 갱신
     ══════════════════════════════════════════ */
  function snapCam() {
    const w = world();
    cam.x = w.W <= VW ? (w.W - VW) / 2 : Math.max(0, Math.min(w.W - VW, player.x + player.w / 2 - VW / 2));
    cam.y = w.H <= VH ? (w.H - VH) / 2 : Math.max(0, Math.min(w.H - VH, player.y + player.h / 2 - VH / 2 - lift));
  }

  /* ══════════════════════════════════════════
     손맛 — 발밑 먼지 (J2) · 막혔다는 손맛 (J6). README «손맛 · 읽힘 · 마찰»
     ══════════════════════════════════════════ */
  const calmMotion = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  /* 발밑 먼지 — 흙 · 자갈 · 거친 돌바닥 · 옥상 흙을 걸을 때만, 주인공만. 물 · 젖은 모래 · 매끈한 돌 · 실내(어두운 장소)에서는 일지 않습니다.
     난수 없이 걸음 번호로 흩뿌립니다 — 같은 씨앗의 자동 주행이 같은 길을 가게 */
  const DUSTY = /^f(0[124568]|1[689])_/;
  const dust = [];
  const dustAt = { x: 0, y: 0, d: 0, n: 0, map: null };
  const hash01 = i => { const s = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); };
  function dustTick(dt, w, run) {
    for (let i = dust.length - 1; i >= 0; i--) {
      const p = dust[i];
      p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 30 * dt;
      if (p.t >= p.max) dust.splice(i, 1);
    }
    if (dustAt.map !== mapId) { dustAt.map = mapId; dust.length = 0; dustAt.d = 0; dustAt.x = player.x; dustAt.y = player.y; return; }
    const moved = Math.hypot(player.x - dustAt.x, player.y - dustAt.y);
    dustAt.x = player.x; dustAt.y = player.y;
    if (!player.moving || moved > TILE) return;                  // 한 번에 크게 옮겨진 것(장면 넘김 · 돌려세움)은 걸음이 아닙니다
    if (w.def.dark || (player.dip || 0) > 0.5) return;
    const fx = player.x + player.w / 2, fy = player.y + player.h - 1;
    const row = w.floor[Math.floor(fy / TILE)], key = row && row[Math.floor(fx / TILE)];
    if (!key || !DUSTY.test(key)) return;
    dustAt.d += moved;
    const every = run ? 7 : 10;
    while (dustAt.d >= every) {
      dustAt.d -= every;
      const n = ++dustAt.n, side = n % 2 ? -1 : 1;
      const dir = player.dir;
      /* 걷는 반대쪽으로 흩어집니다. 앞으로(아래로) 걸을 때는 등 뒤가 가려지므로 양옆으로 */
      const bx = dir === 'left' ? 4 : dir === 'right' ? -4 : side * 6;
      const by = dir === 'up' ? 1 : 0;
      const vx0 = dir === 'left' ? 12 : dir === 'right' ? -12 : side * 9;
      const vy0 = dir === 'up' ? 4 : -5;
      for (let j = 0; j < (run ? 3 : 2); j++) {
        const h1 = hash01(n * 3 + j), h2 = hash01(n * 7 + j * 13 + 1);
        dust.push({ x: fx + bx + (h1 - 0.5) * 4, y: fy + by - h2 * 2, vx: vx0 + (h1 - 0.5) * 12, vy: vy0 - h2 * 7,
                    t: 0, max: 0.26 + h2 * 0.14 });
      }
    }
    if (dust.length > 60) dust.splice(0, dust.length - 60);
  }
  /* 2px 로 일었다가 1px 로 잦아들며 옅어집니다 — 흙바닥의 밝은 반점 사이에서도 보이게 바닥보다 한 톤 밝게 */
  function drawDust(ox, oy) {
    for (const p of dust) {
      const k = p.t / p.max, s = k < 0.45 ? 2 : 1;
      ctx.fillStyle = `rgba(240,231,208,${(0.9 * (1 - k)).toFixed(3)})`;
      ctx.fillRect(Math.round(p.x - ox), Math.round(p.y - oy), s, s);
    }
  }
  /* 막혔다는 손맛 — 걸을 범위 · 닫힌 길목 · 아직 뜰 수 없는 문에서 돌려세울 때. 벽에 부딪힐 때는 소리를 내지 않습니다 */
  function refuse() {
    if (Snd.thud) Snd.thud();
    if (!calmMotion() && shakeT <= 0) { shakeT = 0.15; shakeA = 2.6; }
  }

  function update(dt) {
    if (trans.phase === 'out') {
      trans.a += dt / 0.2;
      if (trans.a >= 1) { trans.a = 1; travel(trans.dest.to, trans.dest.at, trans.dest.dir); trans.phase = 'in'; }
    } else if (trans.phase === 'in') {
      trans.a -= dt / 0.3;
      if (trans.a <= 0) { trans.a = 0; trans.phase = 'none'; }
    }
    if (cardT > 0) cardT -= dt;
    bgmTick(false);

    const w = world();
    const npcs = live(w);
    // 대사창·장소 이동·브리핑·완료 카드·작은 판·수첩이 떠 있는 동안은 발이 묶인다
    napTick(dt);
    restTick(dt);
    glanceTick(dt);
    beatFrame(dt);
    if (lockT > 0) lockT -= dt;                // 장면 효과의 멈춤 (JR.Game.lock — «내가 그니라» · 지진)
    if (shakeT > 0) shakeT -= dt;
    const free = !Dlg.isOpen() && trans.phase === 'none' && !Quest.busy() && !Mini.isOpen()
                 && !bookOn && !nap.on && !Joel.isEnd() && lockT <= 0;
    const onStick = free && stick.mag > STICK.dead;      // 가운데 언저리는 멈춤으로 친다
    const input = {
      left:  free && held.has('KeyA'), right: free && held.has('KeyD'),
      up:    free && held.has('KeyW'), down:  free && held.has('KeyS'),
      run:   held.has('ShiftLeft') || (onStick && stick.mag >= STICK.run)
    };
    if (onStick) { input.ax = stick.ax; input.ay = stick.ay; }
    const bodies = npcs.filter(n => !bodiless(n));   // 그림 없는 자리 · 바닥에 편 것은 몸이 없어 아무도 막지 않습니다
    /* 걸음을 이야기가 대신 쥐는 동안 (JR.Game.drive — 나귀 · 끌려가는 길) 열쇠는 걸음이 되지 않습니다 */
    if (!gameH.drive.some(f => f(dt, free))) Actors.updatePlayer(w, player, dt, input, bodies);
    Snd.step(dt, player.moving, input.run);
    dustTick(dt, w, input.run);                // 발밑 먼지 (손맛 J2)
    coachTick(dt, free);                       // 화면 아래 한 줄 길잡이 · 그 위 쪽지

    const all = [player, ...bodies];
    for (const n of npcs) Actors.updateNpc(w, n, dt, all);
    for (const n of w.npcs) if (n.hidden && !n.off) Actors.updateNpc(w, n, dt, all);   // 숨은 동안에도 다시 나올 때를 셉니다
    hearAround(npcs, dt);                      // 골목에서 지나가며 들리는 말 (요엘)
    if (shoutT > 0) shoutT -= dt;

    /* 대로의 박자 — 모인 사람들이 한 박씩 «호산나!» 를 함께 터뜨립니다.
       요엘이 대로에 서 있는 동안만 돕니다 */
    if (Joel.isRun()) {
      Joel.applyReveal(npcs);                  // 만난 사람의 이름표를 진짜 이름으로
      const crowd = npcs.filter(n => n.crowd);
      if (crowd.length) Joel.startBeat(); else Joel.stopBeat();
      if (Joel.beatTick(dt)) {                 // 박이 넘어갔다 — 무리가 함께 외친다
        /* 열두 사람이 한꺼번에 말풍선을 띄우면 화면이 글씨로 덮입니다.
           박마다 서너 사람씩 돌아가며 터뜨려도 «다 같이 외친다» 는 느낌은 그대로입니다 */
        beatNo++;
        crowd.forEach((c, i) => { if ((i + beatNo) % 3 === 0) murmurs.set(c, 0.62); });
      }
    }
    /* 말을 걸 수 없는 사람 곁까지 가기 (할 일 'see' — 행렬 속 나귀 탄 사람).
       watch 를 단 'see' 는 다가가는 순간 그 사람이 걷기 시작하고, 길 끝에 닿아야 끝납니다
       (대제사장 집에 드는 사내 · 성문을 나서는 무리 · 끌려 나가는 사람) */
    const ss = Quest.step();
    if (ss && ss.goal === 'see' && ss.at === mapId) {
      const n = w.npcs.find(x => x.id === ss.npc);
      if (n && ss.watch) {
        if (!n.off && !n.go && distTo(n) < (ss.near || WATCH_NEAR)) n.go = true;
        if (n.go && n.arrived) Quest.on('see', n.id);
      } else if (n && !n.off && distTo(n) < (ss.near || SEE_NEAR)) Quest.on('see', n.id);
    }
    /* 앞사람이 걷기 시작하면 따라 걷는다 (lead) · 그 일이 벌어지면 걷는다 (goAfter) */
    for (const n of npcs) if (n.lead && !n.go) { const l = w.npcs.find(x => x.id === n.lead); if (l && l.go) n.go = true; }
    for (const n of npcs) if (n.goAfter && !n.go && Quest.flag(n.goAfter)) n.go = true;
    if (flagWait && !Dlg.isOpen()) { flagWait = false; applyPhase(); }
    for (const h of gameH.tick) h(dt, free);   // 이야기 틀 — 자막 띠 · 자리 지키기 · 엿듣기

    /* 요엘이 아닌 회차에서도 행렬이 지나가는 날은 무리가 «호산나» 를 외칩니다 (박자 판 없이).
       9일차 병영 뜰의 무리는 제 murmur — «십자가에 못 박게 하소서!» — 를 외치다가, 판결이 나면(hush) 그칩니다 */
    if (!Joel.isRun()) {
      /* hushed — 닛시가 잠잠케 한 사람 (js/stories/nitssi.js 의 «잠잠케 하기») */
      const crowd = npcs.filter(n => n.crowd && !n.hushed && !(n.hush && Quest.flag(n.hush)));
      if (crowd.length && (cheerT -= dt) <= 0) {
        cheerT = 1.3; beatNo++;
        crowd.forEach((c, i) => { if ((i + beatNo) % 3 === 0) murmurs.set(c, c.murmurT || 0.62); });
      }
    }
    if (trans.phase === 'none') { armPortals(); checkPortal(); }
    snapCam();
    hudDodge(dt);
  }

  /* 위쪽 띠 비켜 주기 — «할 일» 띠나 작은 지도 밑으로 내가 들어가거나
     찾아갈 사람·길목(▼)이 깔리면, 그동안 띠를 옅게 해 밑이 보이게 합니다.
     (처음 하는 사람이 작은 지도에 덮인 성문 길목과 노인의 ▼ 를 못 보고 한참 헤맸습니다) */
  const dodgeEls = ['goal', 'mmap', 'toast'].map(rd).filter(Boolean);
  let dodgeT = 0;
  let strip = null;                              // «할 일» 띠가 덮는 칸 — 캔버스 좌표 (길게 누르기 고리 곁 글이 그 밑에 깔리지 않게)
  /* 화면 칸(.well) 안에서 잰 자리 — 캔버스와 띠가 같은 .well 에 얹혀 있으므로 offset 값끼리 견줍니다.
     세로 폰에서는 .stage 를 90도 눕혀 두는데, offset 은 눕히기 전 자리라 축이 뒤바뀌지 않습니다
     (getBoundingClientRect 는 눕힌 뒤의 화면 자리라, 엉뚱한 때에 띠가 흐려지고 정작 밑에 있을 땐 안 흐려졌습니다).
     쪽지는 translateX(-50%) 로 가운데에 앉으므로 그만큼 되돌려 잽니다 */
  function boxIn(el) {
    const shift = el === toastEl ? el.offsetWidth / 2 : 0;
    return { x: el.offsetLeft - shift, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight };
  }
  function hudDodge(dt) {
    if ((dodgeT -= dt) > 0 || !dodgeEls.length) return;
    dodgeT = 0.15;
    if (!cv.offsetWidth) return;
    const kx = cv.offsetWidth / VW, ky = cv.offsetHeight / VH, ox = Math.round(cam.x), oy = Math.round(cam.y);
    const at = ([x, y]) => [cv.offsetLeft + (x - ox) * kx, cv.offsetTop + (y - oy) * ky];
    const me = [[player.x + player.w / 2, player.y + player.h / 2], [player.x + player.w / 2, headTop(player)]].map(at);
    const marks = [];
    /* 찾아갈 사람은 머리 · ▼ · 발을 다 봅니다 — 지켜볼 사람이 작은 지도 밑을 걸어 지날 때 몸만 깔려도 비켜 주게 (7일차) */
    if (!Dlg.isOpen()) for (const s of goalSpots(world())) {
      marks.push(at([s.x, s.y]), at([s.x, s.y - s.top - 8]));
      if (s.n) marks.push(at([s.x, s.n.y + s.n.h]));
    }
    for (const el of dodgeEls) {
      if (!el.offsetWidth) { el.classList.remove('is-under'); continue; }
      const r = boxIn(el), m = 8;
      /* 쪽지는 내 자리만 봅니다 — ▼ 까지 보면 첫 안내 쪽지가 옥상 계단 ▼ 위에서 내내 흐려져 읽히지 않았습니다 */
      const pts = el === toastEl ? me : [...me, ...marks];
      const under = pts.some(([x, y]) => x > r.x - m && x < r.x + r.w + m && y > r.y - m && y < r.y + r.h + m);
      el.classList.toggle('is-under', under);
    }
    const g = dodgeEls.find(el => el.id === 'goal'), b = g && g.offsetWidth ? boxIn(g) : null;
    strip = b ? { r: (b.x + b.w - cv.offsetLeft) / kx, b: (b.y + b.h - cv.offsetTop) / ky } : null;
  }
  const SEE_NEAR = 84;                         // 이만큼 다가가면 «봤다» (할 일에 near 를 적으면 그 값)
  const WATCH_NEAR = 170;                      // 지켜보는 할 일 — 이만큼 다가가면 그 사람이 걷기 시작 (near 를 적으면 그 값)
  const RUSH = 5;                              // 기다리는 할 일 — 시계가 이만큼 빨리
  let cheerT = 0, flagWait = false;
  let lockT = 0;                               // 장면 효과로 발이 묶인 남은 초 (JR.Game.lock)
  let shakeT = 0, shakeA = 0;                  // 화면 흔들림 남은 초 · 세기(px) (JR.Game.shake)
  const gameH = { act: [], tick: [], draw: [], floor: [], drive: [] };   // 이야기 틀이 건 손 (JR.Game.onAct · onTick · onDraw · onFloor · drive)
  let eyed = null;                             // 지금 눈길이 머문 사람 (JR.Game.eye — 예수의 «보기»). 멀어도 · 무리 속이어도 이름표가 섭니다

  /* ══════════════════════════════════════════
     6. 그리기
     ══════════════════════════════════════════ */
  /* ══════════════════════════════════════════
     6-b. 머리 위 표시 — 이름표 · 말 걸 수 있음 · 새 소문
     ══════════════════════════════════════════ */
  const TAG_NEAR = 90, TAG_FAR = 165;        // 이 사이에서 이름표가 스며들듯 나타난다

  /* 분류마다 이름 색을 달리해 누가 누구인지 한눈에 */
  const TAG_COLOR = {
    '로마·통제': '#E0836F', '종교 계층': '#E3C273', '상류층': '#C6A6D8',
    '상업·시장': '#8ECDAE', '순례자': '#A8C4DE', '서민·노동': '#E4E7E1',
    '성경 인물': '#F2E6C4'
  };
  const tagColor = e => (e.char && TAG_COLOR[A.CHARS[e.char].cat]) || (e.sprite ? '#A9B1A4' : '#E4E7E1');

  /* 그림 꼭대기 — 이름표를 얹을 높이 */
  function headTop(e) {
    return e.y + e.h - (e.isPlayer && heroImg ? e.drawH : Actors.tall(e)) + 2;
  }

  const distTo = e => Math.hypot(e.x + e.w / 2 - (player.x + player.w / 2),
                                 e.y + e.h / 2 - (player.y + player.h / 2));

  /* 멀면 옅고 가까우면 진하게. 옵션에서 «늘 보여 주기» 를 켜면 항상 1 */
  function tagAlpha(e) {
    if (e.isPlayer) return e.noTag ? 0 : playerTagAlpha();
    if (show.name || e === eyed) return 1;
    const d = distTo(e);
    if (d <= TAG_NEAR) return 1;
    if (d >= TAG_FAR) return 0;
    return (TAG_FAR - d) / (TAG_FAR - TAG_NEAR);
  }

  /* 내 이름표는 옆에 사람이 붙으면 비켜 준다 — 두 이름표가 포개지면 둘 다 못 읽는다 */
  function playerTagAlpha() {
    if (Dlg.isOpen()) return 0;
    let near = Infinity;
    for (const n of live()) if (!mute(n)) near = Math.min(near, distTo(n));
    if (near < 44) return 0;
    if (near < 74) return (near - 44) / 30 * 0.75;
    return 0.75;
  }

  function nameplate(text, cx, by, color, focused) {
    ctx.font = '600 9px "IBM Plex Sans KR", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const w = Math.ceil(ctx.measureText(text).width) + 9;
    const x = Math.round(cx - w / 2), y = Math.round(by - 12);
    ctx.fillStyle = 'rgba(10,14,11,.82)';
    ctx.fillRect(x, y, w, 12);
    if (focused) {                                  // 지금 말 걸 수 있는 사람
      ctx.strokeStyle = '#E3C273'; ctx.lineWidth = 1;
      ctx.strokeRect(x + .5, y + .5, w - 1, 11);
    }
    ctx.fillStyle = color;
    ctx.fillText(text, Math.round(cx), y + 6.5);
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  }

  /* 말풍선이 톡 (손맛 J3) — 말 걸 상대가 바뀌는 순간 0.18초에 걸쳐 밑에서 솟았다가(살짝 넘쳤다가) 제자리에 앉습니다.
     움직임 줄이기 설정이면 곧바로 제자리 */
  let popWas = null, popT = -9;
  function popOf(t) {
    const u = (t - popT) / 0.18;
    if (u >= 1 || u < 0 || calmMotion()) return { dy: 0, a: 1 };
    const e = 1 + 2.4 * Math.pow(u - 1, 3) + 1.4 * Math.pow(u - 1, 2);      // 넘쳤다 돌아오는 곡선
    return { dy: Math.round((1 - e) * 6), a: Math.min(1, u * 2.5) };
  }

  /* 말풍선 — 지금 SPACE 로 말 걸 수 있는 사람 위에 */
  function drawBubble(cx, by, t) {
    const p = popOf(t), ga = ctx.globalAlpha;
    const x = Math.round(cx - 7), y = Math.round(by - 12 + Math.sin(t * 4) * 1.5) + p.dy;
    ctx.globalAlpha = ga * p.a;
    ctx.fillStyle = 'rgba(18,22,19,.86)';
    ctx.fillRect(x, y, 14, 10); ctx.fillRect(x + 5, y + 10, 4, 2);
    ctx.fillStyle = '#8ECDAE';
    ctx.fillRect(x + 3, y + 4, 2, 2); ctx.fillRect(x + 6, y + 4, 2, 2); ctx.fillRect(x + 9, y + 4, 2, 2);
    ctx.globalAlpha = ga;
  }

  /* 물건 위의 말풍선 — 지금 SPACE 가 닿는 물건(종려나무 · 문 · 좌판 · 살펴볼 것) 위에.
     사람 위의 말풍선(drawBubble)과 같은 틀에 안의 그림만 다릅니다 — 글을 다 가려도
     «여기서 누르면 무언가 된다» 와 «무엇이 되는지» 가 보이게 (notext).
       ?  살펴보기     문  들어가기     ✦  꺾기 · 줍기 · 판 열기 */
  const GLYPH = {
    look: ['.###.', '#...#', '...#.', '..#..', '.....', '..#..'],
    door: ['.###.', '#...#', '#...#', '#..##', '#...#', '#...#'],
    take: ['..#..', '..#..', '##.##', '..#..', '..#..', '.....']
  };
  function objKind(o) {
    if ((o.game && Quest.gameOpen(o.game)) || Joel.canPick(o)) return 'take';   // 오늘 닫힌 좌판은 여느 물건처럼 «?»
    return o.to ? 'door' : 'look';
  }
  /* 말풍선을 얹을 자리 — 문·건물은 발판 바로 위(문 앞에 선 사람 눈높이), 키 큰 소품은 밑동 위,
     작은 소품은 그림 꼭대기. 금색 ▼ 의 자리(goalSpots)와 같은 셈입니다 */
  function objAnchor(o) {
    const a = A.ATLAS[o.a];
    if (o.to || a.kind === 'building') {
      const f = W.footOf(o);
      if (f) return { x: (f.c + f.w / 2) * TILE, y: f.r * TILE };
    }
    if (a.rows >= 3 && a.fh) return { x: o.c * TILE + a.w / 2, y: (o.r + a.rows - a.fh) * TILE };
    return { x: o.c * TILE + a.w / 2, y: o.r * TILE };
  }
  function drawObjBubble(o, ox, oy, t) {
    const p = objAnchor(o), g = GLYPH[objKind(o)], pop = popOf(t), ga = ctx.globalAlpha;
    const x = Math.round(p.x - ox - 7), y = Math.round(p.y - oy - 13 + Math.sin(t * 4) * 1.5) + pop.dy;
    ctx.globalAlpha = ga * pop.a;
    ctx.fillStyle = 'rgba(18,22,19,.86)';
    ctx.fillRect(x, y, 14, 10); ctx.fillRect(x + 5, y + 10, 4, 2);
    ctx.fillStyle = '#F2C86B';
    for (let j = 0; j < g.length; j++)
      for (let i = 0; i < 5; i++) if (g[j][i] === '#') ctx.fillRect(x + 4 + i, y + 2 + j, 1, 1);
    ctx.globalAlpha = ga;
  }

  /* 지금 찾아가야 할 사람·물건 위에 붙는 금색 표지.
     top 은 표지가 놓일 위쪽 자리 — 이름표·«!» 보다 한 줄 더 위에 얹습니다 */
  function drawMark(cx, top, t) {
    const x = Math.round(cx), y = Math.round(top + Math.sin(t * 3.6) * 2);
    ctx.fillStyle = 'rgba(10,14,11,.62)';
    ctx.fillRect(x - 6, y - 2, 12, 10);
    ctx.fillStyle = '#F2C86B';
    for (let i = 0; i < 4; i++) ctx.fillRect(x - 4 + i, y + i, 8 - i * 2, 1);   // 아래를 가리키는 ▼
  }

  /* 목표가 화면 밖일 때 가장자리에 세우는 방향 화살표 — 어디로 가야 하는지 늘 보이게 */
  function edgeArrow(tx, ty, t) {
    const m = 15;
    if (tx > m && tx < VW - m && ty > m && ty < VH - m) return;   // 화면 안이면 필요 없다
    const cx = VW / 2, cy = VH / 2;
    const ang = Math.atan2(ty - cy, tx - cx), dx = Math.cos(ang), dy = Math.sin(ang);
    const sx = dx ? ((dx > 0 ? VW - m : m) - cx) / dx : Infinity;
    const sy = dy ? ((dy > 0 ? VH - m : m) - cy) / dy : Infinity;
    const s = Math.min(sx, sy);

    ctx.save();
    ctx.translate(Math.round(cx + dx * s), Math.round(cy + dy * s));
    ctx.rotate(ang);
    const k = 1 + Math.sin(t * 4) * 0.09;
    ctx.scale(k, k);
    ctx.beginPath();
    ctx.moveTo(7, 0); ctx.lineTo(-5, -6); ctx.lineTo(-5, 6);
    ctx.closePath();
    ctx.fillStyle = '#F2C86B'; ctx.fill();
    ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(8,11,9,.85)'; ctx.stroke();
    ctx.restore();
  }

  /* ══════════════════════════════════════════
     지금 찾아가야 할 곳 — 금색 ▼ 와 가장자리 화살표

     표적이 여럿이면(수군거리는 세 사람 · 종려나무 · 만날 사람들) 모두에 ▼ 를 붙이고,
     화면 밖 화살표는 가장 가까운 하나에만 세웁니다 (화살표가 여럿이면 어디로 가란 말인지 흐려집니다).
     할 일이 딴 장소에 있으면 «그리로 나가는 길목» 에 ▼ 와 장소 이름을 세웁니다 —
     작은 지도를 보지 않아도 화면 안에서 길이 읽히게
     ══════════════════════════════════════════ */
  function goalSpots(w) {
    const out = [];
    for (const tg of Quest.targets()) {
      if (tg.map && tg.map !== mapId) continue;
      if (tg.npc) {
        for (const n of live(w))
          if (n.id === tg.npc) out.push({ x: n.x + n.w / 2, y: headTop(n), top: 29, n });
        continue;
      }
      const o = tg.ref || (tg.obj ? w.objs.find(x => x.a === tg.obj && (x.talk || x.to)) : null);
      if (!o) continue;
      const a = A.ATLAS[o.a];
      /* 키 큰 소품(종려나무)은 ▼ 를 우듬지 위가 아니라 밑동 바로 위에 —
         잎 위에 붙여 두면 잎 쪽으로 걸어 올라가 헤맵니다. 손이 닿는 곳은 밑동입니다 */
      if (a.kind !== 'building' && a.rows >= 3 && a.fh)
        out.push({ x: o.c * TILE + a.w / 2, y: (o.r + a.rows - a.fh) * TILE, top: 14, o });
      else out.push({ x: o.c * TILE + a.w / 2, y: o.r * TILE, top: 12, o });
    }
    if (!out.length) {
      /* 할 일에 장소가 적혀 있지 않고 표적이 딴 장소들에 흩어져 있으면(소문 모으기) 가장 가까운 곳으로 */
      const far = Quest.place()
               || (Map2.nearestOf ? Map2.nearestOf(mapId, Quest.targets().map(t => t.map)) : null);
      const ex = (far && far !== mapId) ? Map2.exitToward(w, far) : null;
      // 판 맨 위 줄의 길목(골목 → 성문)은 표지가 판 밖으로 나가지 않게 조금 안쪽에 세운다
      if (ex) out.push({ x: ex.x, y: Math.max(40, ex.y - (ex.door ? 26 : 6)), top: 14, label: Map2.mapName(ex.next) });
    }
    return out;
  }

  function drawGoalMarks(w, ox, oy, t, talkTo, touchObj) {
    const spots = goalSpots(w);
    if (!spots.length) return;
    const px = player.x + player.w / 2, py = player.y + player.h / 2;
    let near = null, nd = Infinity;
    for (const s of spots) {
      const sx = s.x - ox, sy = s.y - oy;
      // 사람 위 ▼ 는 이름표 바로 위에 붙인다. 말풍선·«!» 가 떠 있으면 그 한 줄 위로 비킨다.
      // 물건도 마찬가지 — 손이 닿아 말풍선이 떴으면 ▼ 는 그 위로
      const top = s.n && (s.n === talkTo || Dlg.hasNews(s.n)) ? 41
                : s.o && s.o === touchObj ? s.top + 15 : s.top;
      drawMark(sx, sy - top, t);
      if (s.label) exitLabel(s.label, sx, sy - s.top - 8);
      const d = Math.hypot(s.x - px, s.y - py);
      if (d < nd) { nd = d; near = s; }
    }
    if (near) edgeArrow(near.x - ox, near.y - oy, t);
  }

  /* 나가는 길목 위의 «→ 장소 이름» */
  function exitLabel(text, cx, by) {
    ctx.font = '600 9px "IBM Plex Sans KR", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const s = '→ ' + text, w = Math.ceil(ctx.measureText(s).width) + 10;
    const x = Math.round(Math.max(4, Math.min(VW - w - 4, cx - w / 2))), y = Math.round(Math.max(4, by - 12));
    ctx.fillStyle = 'rgba(44,32,10,.92)'; ctx.fillRect(x, y, w, 12);
    ctx.fillStyle = '#F2C86B'; ctx.fillText(s, x + w / 2, y + 6.5);
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  }

  /* 아직 못 들은 소문을 쥔 사람 위에 뜨는 «!» */
  function drawNews(cx, by, t) {
    const x = Math.round(cx - 2), y = Math.round(by - 12 + Math.sin(t * 3.4) * 1.6);
    ctx.fillStyle = 'rgba(10,14,11,.72)';
    ctx.fillRect(x - 2, y - 1, 8, 12);
    ctx.fillStyle = '#F2C86B';
    ctx.fillRect(x, y, 4, 6);        // 몸통
    ctx.fillRect(x, y + 8, 4, 3);    // 점
  }

  /* 이름표 자리 잡기 — 두 장이 포개지면 둘 다 못 읽습니다
     (8일차 밤 성문: 행진하는 무리가 길가에 선 로마 군단병 곁을 지날 때 서너 장이 한데 엉겼습니다).
     급한 쪽부터 자리를 잡고, 이미 잡힌 자리와 겹치는 이름표는 겹치는 동안만 접습니다(그 위의 «!» 도 함께).
     차례: 지금 말 걸 사람 → 찾아갈 사람(▼) → 가까운 사람 → 내 이름표 */
  function tagRoom(draws, w, ox, oy, near) {
    const goal = new Set(goalSpots(w).map(s => s.n).filter(Boolean));
    ctx.font = '600 9px "IBM Plex Sans KR", sans-serif';     // nameplate 와 같은 글꼴로 잽니다
    const cand = [];
    for (const d of draws) {
      const e = d.ent;
      if (!e || mute(e) || (e.crowd && e !== near && e !== eyed) || tagAlpha(e) <= 0.02) continue;   // drawTags 가 어차피 그리지 않는 것
      const tw = Math.ceil(ctx.measureText(e.name).width) + 9;
      cand.push({ e, x: e.x - ox + e.w / 2 - tw / 2, y: headTop(e) - oy - 15, w: tw,
                  rank: e === near || e === eyed ? 0 : goal.has(e) ? 1 : e.isPlayer ? 3 : 2, d: e.isPlayer ? 0 : distTo(e) });
    }
    cand.sort((p, q) => (p.rank - q.rank) || (p.d - q.d));
    const kept = [], room = new Set();
    for (const c of cand) {
      if (kept.some(k => c.x < k.x + k.w + 2 && k.x < c.x + c.w + 2 && c.y < k.y + 13 && k.y < c.y + 13)) continue;
      kept.push(c); room.add(c.e);
    }
    return room;
  }

  /* 사람 하나의 머리 위를 통째로 그린다 */
  function drawTags(e, ox, oy, focused, t) {
    /* 대로에 늘어선 군중은 이름표를 달지 않습니다 — 열두 장이 한꺼번에 포개지면
       정작 찾아가야 할 사람(옆에 선 노인)의 이름이 묻힙니다. 바로 앞에 섰을 때만 답니다 */
    if (e.crowd && !focused && e !== eyed) return;
    const a = tagAlpha(e);
    if (a <= 0.02) return;
    const cx = e.x - ox + e.w / 2;
    let by = headTop(e) - oy - 3;

    ctx.globalAlpha = a;
    nameplate(e.name, cx, by, tagColor(e), focused || e === eyed);
    by -= 13;

    if (focused) drawBubble(cx, by, t);
    else if (!e.isPlayer && Dlg.hasNews(e)) drawNews(cx, by, t);
    ctx.globalAlpha = 1;
  }

  /* ══════════════════════════════════════════
     6-c. 노을과 밤 (js/clock.js 가 짙기를 셈합니다)

     밤은 화면을 통째로 덮은 다음, 등불이 있는 자리만 도로 «파내서» 만듭니다.
     파내기(destination-out)는 그 아래 그림까지 지워 버리므로
     어둠은 딴 칸(nightCv)에서 만들어 놓고 한 장으로 얹습니다.
     ══════════════════════════════════════════ */
  const LIGHT = { x07_campfire: 68, x08_oil_lamp_stand: 48 };   // 불빛이 닿는 반지름
  const NIGHT_A = 0.78;                                          // 한밤의 짙기
  const TORCH_R = 56;                                            // 횃불 든 사람의 불빛 반지름 (light)
  const nightCv = document.createElement('canvas');
  nightCv.width = VW; nightCv.height = VH;
  const nctx = nightCv.getContext('2d');

  /* 이 장소의 등불 자리 — 한 번만 골라 두고 계속 씁니다 */
  function lightsOf(w) {
    if (!w.lights) w.lights = w.objs.filter(o => LIGHT[o.a]);
    return w.lights;
  }

  function drawDusk(t) {
    const k = Clock.warm();
    if (k <= 0.01) return;
    ctx.fillStyle = `rgba(198,104,44,${0.24 * k})`;
    ctx.fillRect(0, 0, VW, VH);
  }

  function drawNight(w, ox, oy, t) {
    const k = Clock.dark();
    if (k <= 0.01) return;

    nctx.globalCompositeOperation = 'source-over';
    nctx.clearRect(0, 0, VW, VH);
    nctx.fillStyle = `rgba(8,13,34,${NIGHT_A * k})`;
    nctx.fillRect(0, 0, VW, VH);

    /* 횃불을 든 사람 — 걷는 대로 불빛이 따라갑니다 (light — 성문을 나서는 무리 · 올리브 뜰).
       한낮의 어둠(9일차 제6시~제9시)에도 Clock.dark() 가 값을 내므로 같은 어둠 · 같은 불빛입니다 */
    const torches = [];
    for (const n of live(w)) {
      if (!n.light) continue;
      if (typeof n.light === 'string' && !Quest.flag(n.light)) continue;   // 그 일이 벌어진 뒤에만 밝은 불
      const lx = n.x + n.w / 2 - ox, ly = n.y - oy - 14;
      if (lx < -120 || ly < -120 || lx > VW + 120 || ly > VH + 120) continue;
      const R = n.lightR != null ? n.lightR : TORCH_R;                       // lightR — 과제가 줄이고 늘리는 불 (닛시의 밤 경비)
      if (R <= 1) continue;
      torches.push({ x: lx, y: ly, r: R * (1 + Math.sin(t * 3.1 + n.x * 0.05) * 0.06) });
    }

    // 파낼 자리 — 주인공이 든 등불과 성 안의 불들
    nctx.globalCompositeOperation = 'destination-out';
    const px = player.x + player.w / 2 - ox, py = player.y + player.h / 2 - oy - 8;
    const lamp = Quest.lamp();                         // 등불을 들지 않는 날(lamp:false)은 내 둘레도 어둡다
    if (lamp) hole(px, py, 92, 0.96);
    for (const o of lightsOf(w)) {
      if (o.unlit) continue;                           // 아직 불을 붙이지 않은 등잔 (js/story.js 의 unlit)
      const a = A.ATLAS[o.a];
      const lx = o.c * TILE - ox + a.w / 2, ly = o.r * TILE - oy + a.h / 2;
      if (lx < -120 || ly < -120 || lx > VW + 120 || ly > VH + 120) continue;
      hole(lx, ly, LIGHT[o.a] * (1 + Math.sin(t * 2.7 + o.c) * 0.05), 1);
    }
    for (const f of torches) hole(f.x, f.y, f.r, 1);
    nctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(nightCv, 0, 0);

    // 불빛의 온기 — 파낸 자리에 주황을 얹어 «불» 로 보이게
    ctx.globalCompositeOperation = 'lighter';
    for (const o of lightsOf(w)) {
      if (o.unlit) continue;
      const a = A.ATLAS[o.a];
      const lx = o.c * TILE - ox + a.w / 2, ly = o.r * TILE - oy + a.h / 2;
      if (lx < -120 || ly < -120 || lx > VW + 120 || ly > VH + 120) continue;
      const r = LIGHT[o.a] * (1 + Math.sin(t * 2.7 + o.c) * 0.05);
      glow(lx, ly, r, `rgba(240,158,68,${0.20 * k})`);
    }
    for (const f of torches) glow(f.x, f.y, f.r, `rgba(240,158,68,${0.22 * k})`);
    if (lamp) glow(px, py, 70, `rgba(236,190,110,${0.11 * k})`);
    ctx.globalCompositeOperation = 'source-over';
  }

  function hole(x, y, r, s) {
    const g = nctx.createRadialGradient(x, y, r * 0.14, x, y, r);
    g.addColorStop(0, `rgba(0,0,0,${s})`);
    g.addColorStop(0.52, `rgba(0,0,0,${s * 0.52})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    nctx.fillStyle = g;
    nctx.beginPath(); nctx.arc(x, y, r, 0, 6.2832); nctx.fill();
  }
  function glow(x, y, r, color) {
    const g = ctx.createRadialGradient(x, y, 1, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
  }

  /* ══════════════════════════════════════════
     6-d. 판 바깥 — 장소가 화면보다 좁을 때

     창을 꽉 채우다 보면, 좁은 장소(옥상 16×12)에서는 판이 화면을 다 못 메웁니다.
     그 자리를 테두리 색으로 덮고 안쪽으로 그림자를 드리워, 잘린 것이 아니라
     «틀» 로 보이게 합니다 — 케이스 테두리(.well)가 그만큼 두꺼워진 것처럼 이어집니다
     ══════════════════════════════════════════ */
  const EDGE = '#090C0A', EDGE_SH = 14;

  function edgeShade(x, y, w, h, gx0, gy0, gx1, gy1) {
    const g = ctx.createLinearGradient(gx0, gy0, gx1, gy1);
    g.addColorStop(0, 'rgba(4,6,5,.55)');
    g.addColorStop(1, 'rgba(4,6,5,0)');
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  }

  function drawEdges(w, ox, oy) {
    const l = Math.max(0, -ox), t = Math.max(0, -oy);
    const r = Math.max(0, VW - (w.W - ox)), b = Math.max(0, VH - (w.H - oy));
    if (!(l || t || r || b)) return;                 // 판이 화면을 다 덮었다 — 흔한 쪽입니다

    ctx.fillStyle = EDGE;
    if (l) ctx.fillRect(0, 0, l, VH);
    if (r) ctx.fillRect(VW - r, 0, r, VH);
    if (t) ctx.fillRect(0, 0, VW, t);
    if (b) ctx.fillRect(0, VH - b, VW, b);

    const s = EDGE_SH;
    if (l) edgeShade(l, 0, s, VH, l, 0, l + s, 0);
    if (r) edgeShade(VW - r - s, 0, s, VH, VW - r, 0, VW - r - s, 0);
    if (t) edgeShade(0, t, VW, s, 0, t, 0, t + s);
    if (b) edgeShade(0, VH - b - s, VW, s, 0, VH - b, 0, VH - b - s);
  }

  function render(t) {
    /* 흔들림 (JR.Game.shake — 지진) — 난수 없이 사인으로: 같은 씨앗의 자동 주행이 같은 길을 가게 */
    const sk = shakeT > 0 ? shakeA * Math.min(1, shakeT / 0.4) : 0;
    const w = world(), ox = Math.round(cam.x + Math.sin(t * 53) * sk), oy = Math.round(cam.y + Math.cos(t * 47) * sk);
    ctx.fillStyle = '#0E1210'; ctx.fillRect(0, 0, VW, VH);

    const c0 = Math.max(0, Math.floor(ox / TILE)), c1 = Math.min(w.w - 1, Math.ceil((ox + VW) / TILE));
    const r0 = Math.max(0, Math.floor(oy / TILE)), r1 = Math.min(w.h - 1, Math.ceil((oy + VH) / TILE));

    for (let r = r0; r <= r1; r++)
      for (let c = c0; c <= c1; c++)
        A.draw(ctx, w.floor[r][c], c * TILE - ox, r * TILE - oy);
    for (let r = r0; r <= r1; r++)
      for (let c = c0; c <= c1; c++) {
        const d = w.deco[r * w.w + c];
        if (d) A.draw(ctx, d, c * TILE - ox, r * TILE - oy);
      }

    for (const h of gameH.floor) h(ctx, ox, oy, t);    // 이야기 틀 — 바닥에 그은 것 (빌라도의 문지방 선). 사람과 물건이 밟고 섭니다
    drawDust(ox, oy);                                  // 발밑 먼지 — 사람 밑에 깔립니다

    // 규격서의 빨간 기준선으로 앞뒤 정렬
    const draws = [];
    for (const o of w.objs) {
      const a = A.ATLAS[o.a];
      const dx = o.c * TILE - ox, dy = o.r * TILE - oy;
      if (dx > VW || dy > VH || dx + a.w < 0 || dy + a.h < 0) continue;
      draws.push({ base: o.base, obj: o, dx, dy, a });
    }
    /* flat — 바닥에 편 것(길 위의 겉옷)은 누구보다 먼저 그려 사람이 밟고 지나갑니다 */
    for (const e of [player, ...live(w)]) draws.push({ base: e.flat ? -1 : e.y + e.h, ent: e });
    draws.sort((p, q) => (p.base - q.base) || ((p.obj ? 0 : 1) - (q.obj ? 0 : 1)));

    /* SPACE 가 지금 닿는 것 — 사람이면 이름표 테두리와 말풍선, 물건이면 물건 위 말풍선 */
    const handsFree = !Dlg.isOpen() && !Quest.busy() && !Mini.isOpen() && !bookOn && trans.phase === 'none';
    const rc = Dlg.isOpen() || (NS.Story && NS.Story.grabs()) ? null : reach();   // 띠나 고리가 SPACE 를 쥔 동안은 말풍선을 걷습니다
    const near = rc ? rc.npc : null;
    const nearObj = rc && handsFree ? rc.obj : null;
    /* 길게 누르기 대상 앞에서도 «살펴보기» 단추가 밝아집니다 (js/story.js 의 act) */
    paintPad(handsFree && !!(near || nearObj || (NS.Story && (NS.Story.peek().act || NS.Story.glowing()))));
    /* 말풍선이 톡 (손맛 J3) — 말 걸 상대가 바뀐 순간을 적어 둡니다 */
    const popKey = near || nearObj || null;
    if (popKey !== popWas) { popWas = popKey; popT = t; }
    /* 외곽선 1px (손맛 J5) — 주인공 · 지금 찾아갈 사람(▼) · 말 걸 사람만. 바닥과 건물은 낮은 대비 그대로 */
    const edges = new Set([player]);
    for (const s of goalSpots(w)) if (s.n) edges.add(s.n);
    if (near) edges.add(near);
    if (eyed) edges.add(eyed);
    const opt = { heroImg, sheetMode, edge: false };
    for (const d of draws) {
      if (d.obj) A.draw(ctx, d.obj.a, d.dx, d.dy);
      else if (!d.ent.ghost) { opt.edge = edges.has(d.ent); Actors.draw(ctx, d.ent, d.ent.x - ox, d.ent.y - oy, opt); }
    }
    if (w.def.dark) {                                  // 좁은 골목·실내의 어둠
      const px = player.x + player.w / 2 - ox, py = player.y + player.h / 2 - oy;
      const g = ctx.createRadialGradient(px, py, 20, px, py, 160);
      g.addColorStop(0, 'rgba(6,8,10,0)');
      g.addColorStop(1, `rgba(6,8,10,${w.def.dark})`);
      ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
    }
    drawDusk(t);                                       // 노을
    drawNight(w, ox, oy, t);                           // 밤 — 등불 둘레만 밝다
    drawEdges(w, ox, oy);                              // 판 바깥 — 좁은 장소의 양옆을 틀로 덮는다

    // 머리 위 표시는 사람들을 다 그린 뒤, 어둠보다도 위에 얹는다.
    // 이름표끼리 포개지면 그동안은 한 장만 — 어느 쪽을 남기나는 tagRoom 이 고릅니다
    const room = tagRoom(draws, w, ox, oy, near);
    /* 할 말 없는 자리(초소)는 이름표를 달지 않습니다 — 그 위에 서면 주인공 머리를 덮습니다. ▼ 와 길 안내가 가리킵니다 */
    for (const d of draws)
      if (d.ent && room.has(d.ent)) drawTags(d.ent, ox, oy, d.ent === near, t);
    if (nearObj) drawObjBubble(nearObj, ox, oy, t);

    // 지나가며 들린 말 · 무리의 «호산나!» — 대사창을 열지 않고 머리 위에 잠깐 떴다 사라집니다
    for (const [n, left] of murmurs)
      if (!n.off) drawMurmur(n, ox, oy, n.murmur || '호산나!', Math.min(1, left / 0.5), !n.murmur);
    for (const [n, b] of barks)
      if (!n.off && !murmurs.has(n)) drawMurmur(n, ox, oy, b.text, Math.min(1, b.left / 0.4), false);

    // 외칠 때마다 화면이 한 번 밝아집니다 — 박에 맞으면 크게, 빗나가면 살짝
    if (shoutT > 0) {
      ctx.fillStyle = `rgba(242,200,107,${Math.max(0, shoutT) * (shoutHit ? 0.3 : 0.1)})`;
      ctx.fillRect(0, 0, VW, VH);
    }
    drawBeat();                                        // 대로의 박자 판

    drawGoalMarks(w, ox, oy, t, near, nearObj);
    for (const h of gameH.draw) h(ctx, ox, oy, t);   // 이야기 틀 — 길게 누르기의 고리 따위

    drawSpecOverlay(w, ox, oy);

    // 오른쪽 위 작은 지도 — 캔버스 밖 칸이므로 그리는 차례와는 상관없습니다
    Map2.paint(w, player, t);

    // 장소 이름표 — 화면 왼쪽 위 «할 일» 띠와 겹치지 않게 아래쪽 가운데에 둔다.
    // 장면이 열리자마자 자막 띠가 흐르면 그 띠 바로 위로 올립니다 (띠 밑에 깔려 이름이 비치지 않게)
    if (cardT > 0) {
      const band = document.querySelector('.scene.is-on'), h = cv.clientHeight;
      const top = Math.round(VH - 42 - (band && h ? Math.max(0, (band.offsetHeight + 24) * VH / h - 18) : 0));
      ctx.globalAlpha = Math.min(1, cardT * 2.2);
      ctx.fillStyle = '#DCD6C6'; ctx.fillRect(VW / 2 - 72, top, 144, 24);
      ctx.fillStyle = '#28302B';
      ctx.font = '600 13px "IBM Plex Sans KR", sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(w.def.name, VW / 2, top + 13);
      ctx.globalAlpha = 1; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    }
    if (trans.a > 0) { ctx.fillStyle = `rgba(8,10,9,${trans.a})`; ctx.fillRect(0, 0, VW, VH); }

    // 눈 붙이기 — 어두워졌다가 밝아지는 사이에 시곗바늘이 옮겨집니다
    const na = napAlpha();
    if (na > 0) {
      ctx.fillStyle = `rgba(5,7,6,${na})`;
      ctx.fillRect(0, 0, VW, VH);
      ctx.globalAlpha = Math.max(0, (na - 0.55) / 0.45);
      ctx.fillStyle = '#C9D2C6';
      ctx.font = '600 13px "IBM Plex Sans KR", sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(nap.say, VW / 2, VH / 2);
      ctx.globalAlpha = 1; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    }
  }

  /* 손가락 기기의 «살펴보기» 단추 — 무언가 손에 닿는 동안 숨 쉬듯 밝아집니다.
     화면 속 말풍선과 같은 때에 켜지므로, 누를 때를 단추 쪽에서도 알 수 있습니다 */
  const padA = document.querySelector('.pad__a');
  let padNear = false;
  function paintPad(on) {
    if (!padA || on === padNear) return;
    padNear = on;
    padA.classList.toggle('is-near', on);
  }

  /* 규격서 범례와 같은 색으로 겹쳐 그리는 확인용 표시 */
  function drawSpecOverlay(w, ox, oy) {
    if (!(show.sprite || show.foot || show.door || show.base)) return;
    ctx.lineWidth = 1;
    for (const o of w.objs) {
      const a = A.ATLAS[o.a];
      const dx = o.c * TILE - ox, dy = o.r * TILE - oy;
      if (dx > VW || dy > VH || dx + a.w < 0 || dy + a.h < 0) continue;
      if (show.sprite) { ctx.strokeStyle = '#63a8e8'; ctx.strokeRect(dx + .5, dy + .5, a.w - 1, a.h - 1); }
      const f = W.footOf(o);
      if (f) {
        const fx = f.c * TILE - ox, fy = f.r * TILE - oy;
        if (show.foot) {
          ctx.fillStyle = 'rgba(95,192,106,.28)';
          ctx.fillRect(fx, fy, f.w * TILE, f.h * TILE);
          ctx.strokeStyle = '#5fc06a'; ctx.strokeRect(fx + .5, fy + .5, f.w * TILE - 1, f.h * TILE - 1);
        }
        if (show.door && (o.talk || o.to)) {
          const list = (a.kind === 'building') ? a.front : Array.from({ length: f.w }, (_, i) => i);
          ctx.fillStyle = 'rgba(232,154,60,.42)';
          for (const i of list) ctx.fillRect(fx + i * TILE, fy + (f.h - 1) * TILE, TILE, TILE);
        }
      }
      if (show.base) {
        ctx.strokeStyle = '#e05c5c'; ctx.beginPath();
        ctx.moveTo(dx, dy + a.h - .5); ctx.lineTo(dx + a.w, dy + a.h - .5); ctx.stroke();
      }
    }
    if (show.foot) {
      ctx.strokeStyle = '#e05c5c';
      ctx.strokeRect(player.x - ox + .5, player.y - oy + .5, player.w, player.h);
    }
  }

  /* ══════════════════════════════════════════
     7. 루프와 판독
     ══════════════════════════════════════════ */
  let last = performance.now(), fpsAcc = 0, fpsN = 0;

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!Title.isOpen()) {                       // 멈춰 있는 동안은 성 안도 멈춘다
      elapsed += dt;
      // 하루의 시계 — 낮 6분이 지나면 해가 지고, 10분이 되면 하루가 끝난다.
      // 읽는 화면(브리핑·카드·수첩)이 떠 있는 동안은 시간이 흐르지 않는다.
      // 기다리는 할 일이 떠 있으면 시계가 빨리 — 9일차, 어둠 속 좌판에서 제9시를 기다린다.
      // 시각을 붙드는 할 일(before)이 남았으면 그 시 바로 앞에서 기다린다 — 행렬 전엔 어둠이, 좌판 전엔 제9시가 오지 않게
      const ev = Clock.tick(dt * (Quest.rush() ? RUSH : 1), Quest.busy() || bookOn, Quest.holdHour());
      if (ev === 'night') { applyPhase(); Quest.nightfall(); }
      else if (ev === 'end') Quest.endDay();
      else if (ev === 'dusk') Snd.play('quest', 0.5);
      // 쪽지와 함께 오른쪽 위 시계도 그 자리에서 고쳐 그린다 — 0.35초마다 그리는 차례를 기다리면 «제8시» 가 잠깐 남는다
      else if (ev === 'eclipse') { Quest.mark('eclipse'); toast('제6시', '제육시가 되매 온 땅에 어둠이 임하여 제구시까지 계속하더니'); Snd.play('door', 0.6); paintClock(); }
      else if (ev === 'ninth') { Quest.mark('ninth'); toast('제9시', '어둠이 걷힌다.'); Snd.play('quest', 0.5); paintClock(); }
      update(dt); render(elapsed);
      // 대화·장소 이동·작은 판·수첩·눈 붙이기 중이면 완료 카드는 끝날 때까지 기다린다
      Quest.tick(dt, Dlg.isOpen() || trans.phase !== 'none' || Mini.isOpen() || bookOn || nap.on);
      fpsAcc += dt; fpsN++;
      if (fpsAcc >= 0.35) { paintClock(); paintRest(); readout(); fpsAcc = 0; fpsN = 0; }
    }
    requestAnimationFrame(frame);
  }

  /* 오른쪽 위 시계 — 며칠인지와, 하루가 얼마나 흘렀는지.
     도넛(둘레 CIRC)이 한 바퀴 차면 하루가 끝납니다. 남은 시간을 숫자로 세지는 않습니다 */
  const clockEl = { root: rd('clock'), day: rd('clockDay'), hour: rd('clockHour'),
                    arc: rd('clockArc'), ico: rd('clockIcon') };
  const CIRC = 2 * Math.PI * 15.5;              // viewBox 36×36, r=15.5 인 원의 둘레
  if (clockEl.arc) clockEl.arc.style.strokeDasharray = CIRC.toFixed(2);

  function paintClock() {
    if (!clockEl.root || !started) return;
    const night = Clock.isNight(), over = Clock.isOver();
    const dn = Quest.dayName ? Quest.dayName() : '', cd = Clock.day();
    clockEl.day.textContent = Quest.noDate() ? dn : dn ? `${dn} · ${cd.dtag}` : cd.short;   // 1일차 · D-8 목 (요엘: 종려주일 · D-5 · 날짜 없는 날: 이름만)
    clockEl.hour.textContent = over ? '하루 끝' : Clock.hourText();   // 제6시 · 이경
    const ecl = !!(Clock.eclipsed && Clock.eclipsed());   // 한낮의 어둠 — 해가 빛을 잃었다 (9일차 제6시~제9시)
    clockEl.ico.textContent = night ? '☾' : ecl ? '●' : '☀';
    clockEl.arc.style.strokeDashoffset = (CIRC * (1 - Clock.dayRatio())).toFixed(2);
    clockEl.root.classList.toggle('is-night', night || ecl);
    clockEl.root.classList.toggle('is-dusk', Clock.isDusk());
    clockEl.root.classList.toggle('is-over', over);
  }

  function readout() {
    if (!DBG) return;                          // 판독 칸은 debug.html 에만 있다
    const w = world();
    const c = Math.floor((player.x + player.w / 2) / TILE);
    const r = Math.floor((player.y + player.h / 2) / TILE);
    rd('rdFps').textContent = Math.round(fpsN / fpsAcc);
    rd('rdMap').textContent = w.def.name;
    rd('rdTile').textContent = `${c}, ${r}`;
    const fk = W.floorAt(w, c, r);
    rd('rdFloor').textContent = fk ? A.ATLAS[fk].name : '—';

    const n = nearbyNpc(), o = n ? null : facingObj();
    if (n) {
      rd('lookName').textContent = n.name;
      if (n.char) {
        const m = A.CHARS[n.char];
        rd('lookSpec').textContent = `${m.name} · ${m.cat} · SPACE 로 말 걸기`;
      } else if (n.sprite) {
        const m = A.ATLAS[n.sprite];
        rd('lookSpec').textContent = `${m.name} · 스프라이트 ${m.cols}×${m.rows}칸`;
      } else {
        rd('lookSpec').textContent = '사람 · SPACE 로 말 걸기';
      }
    } else if (o) {
      const a = A.ATLAS[o.a];
      rd('lookName').textContent = a.name;
      rd('lookSpec').textContent =
        `스프라이트 ${a.cols}×${a.rows}칸 · 발판 ${a.fw ? a.fw + '×' + a.fh + '칸' : '없음'}` +
        (a.rows - a.fh > 0 && a.fh ? ` · 오버행 ${a.rows - a.fh}칸` : '');
    } else {
      rd('lookName').textContent = '바라보는 대상 없음';
      rd('lookSpec').textContent = '';
    }
  }

  /* ══════════════════════════════════════════
     8. 오른쪽 계기판 — debug.html 에만 있습니다.
        진짜 게임 화면(index.html)에서는 이 칸이 통째로 없으므로 건너뜁니다
     ══════════════════════════════════════════ */
  const jumpBox = rd('jump');
  function updateJump() {
    if (!jumpBox) return;
    for (const b of jumpBox.children) b.classList.toggle('is-here', b.dataset.map === mapId);
  }

  if (DBG) {
    for (const id in W.MAPS) {
      const b = document.createElement('button');
      b.className = 'btn'; b.textContent = W.MAPS[id].name.split(' ')[0]; b.dataset.map = id;
      b.title = W.MAPS[id].name;
      b.addEventListener('click', () => { jumpTo(id); cv.focus(); });
      jumpBox.appendChild(b);
    }

    for (const [id, key] of [['ckFoot','foot'],['ckDoor','door'],['ckSprite','sprite'],['ckBase','base'],['ckName','name']])
      rd(id).addEventListener('change', e => { show[key] = e.target.checked; });

    /* 건너뛰기 — 하루를 손으로 밀어 보며 뒷부분을 확인할 때 씁니다.
       게임 규칙은 건드리지 않고 «끝난 것으로 적기» 만 합니다 (js/quest.js 의 dev) */
    for (const [id, fn] of [
      ['devStep',  () => Quest.dev.step()],
      ['devPhase', () => Quest.dev.phase()],
      ['devRumor', () => { Dlg.learnAll(); Quest.paint(); }],
      ['devSkip',  () => Clock.skip()]
    ]) {
      const b = rd(id);
      if (b) b.addEventListener('click', () => { fn(); paintClock(); paintRest(); cv.focus(); });
    }

    const fileInput = document.createElement('input');
    fileInput.type = 'file'; fileInput.accept = 'image/*';
    rd('btnHero').addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', () => {
      const f = fileInput.files && fileInput.files[0];
      if (!f) return;
      const img = new Image();
      img.onload = () => { heroImg = img; rd('btnHero').textContent = '주인공 그림 바꾸기'; };
      img.src = URL.createObjectURL(f);
      fileInput.value = '';
    });
    rd('ckSheet').addEventListener('change', e => { sheetMode = e.target.checked; });
  }

  /* ══════════════════════════════════════════
     9. 시작
     ══════════════════════════════════════════ */
  let loadAt = null;                     // 창 크기가 바뀌면 이 자리에서 다시 그립니다 (1-d 의 fitView)

  function loadingScreen(done, total) {
    loadAt = { d: done, t: total };
    ctx.fillStyle = '#0E1210'; ctx.fillRect(0, 0, VW, VH);
    ctx.fillStyle = '#8ECDAE';
    ctx.font = '600 12px "IBM Plex Sans KR", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(`그림 불러오는 중… ${done} / ${total}`, VW / 2, VH / 2 - 12);
    const bw = 220, bx = (VW - bw) / 2, by = VH / 2;
    ctx.strokeStyle = '#5A7768'; ctx.strokeRect(bx + .5, by + .5, bw, 7);
    ctx.fillRect(bx + 1, by + 1, Math.round((bw - 1) * (total ? done / total : 1)), 6);
    ctx.textAlign = 'left';
  }

  async function boot() {
    Dlg.init({
      box: rd('talk'), who: rd('talkWho'), text: rd('talkText'), more: rd('talkMore'),
      list: rd('rumorList'), count: rd('rumorCount')
    });
    Mini.init();
    Quest.init();
    Map2.init({ root: rd('mmap'), cv: rd('mmapCv'), where: rd('mmapWhere'),
                go: rd('mmapGo'), act: rd('mmapAct'), btn: rd('btnMap') });
    Joel.init({ book: rd('book'), tab: document.querySelector('.book__tab--met'),
                sheet: rd('metList'), count: rd('metCount'), shout: rd('btnShout'),
                end: rd('joelEnd'), endSay: rd('joelSay'), endSheet: rd('joelSheet'),
                endWord: rd('joelWord'), endGo: rd('joelGo') });
    /* 수첩을 덮으면 인물 고르기 화면으로 — 여섯 칸이 그대로 그 화면이 됩니다.
       한 박자 뒤에 여는 이유: 카드를 넘기던 손가락이 SPACE 를 한 번 더 누르면
       그 길로 다음 회차가 곧장 시작돼 버립니다 (인물 고르기에서 SPACE 는 «이 사람으로 시작») */
    Joel.onEnd(() => {
      started = false;
      toastClear();
      setTimeout(() => Title.ended(castId), 280);
    });
    /* 여러 날짜리 회차(아삽) — 장부를 덮으면 다음 날 아침으로, 마지막 날이면 인물 고르기로 */
    Quest.hook({
      onDay: p => {
        const to = (p.start && W.MAPS[p.start]) ? p.start : mapId;
        toastClear();                            // 어제의 혼잣말은 어제에 둔다
        resetPeople();
        travel(to, W.MAPS[to].spawn, 'down');
        Quest.beginDay(p, to);                   // 시계가 그날로 넘어간 뒤에야 그날 사람을 세울 수 있다
        applyPhase();
        paintClock();
      },
      onFinish: () => {
        started = false;
        toastClear();
        setTimeout(() => Title.ended(castId), 280);
      },
      /* 벌어진 일 — 들고 나는 사람이 있다. 말을 건 그 자리에서 벌어지므로(성전 뜰이 뒤집힌다)
         대사창이 닫힌 뒤에 사람을 갈아 끼웁니다 — 바로 갈면 장면이 도중에 끊깁니다 */
      onFlag: () => { flagWait = true; },
      /* 여느 할 일을 끝냈을 때 주인공의 혼잣말은 «할 일» 띠의 ✓ 밑에 뜹니다 (js/quest.js 의 cheer) —
         화면 아래 쪽지로 보내면 줄을 서느라 늦게, 엉뚱한 자리에서 떴습니다 */
      /* 요엘의 마지막 «호산나» — 그 사람이 앞을 지나는가 · 지나며 멈춰 서서 본다 (3-e) */
      passing,
      onGlance: id => glance(id)
    });
    Title.init({ onStart: start, onResume: resume, apply: applyOptions });
    W.buildAll();

    // 시작 화면이 떠 있는 동안 뒤에서 그림을 받는다
    // (인물 키는 로더가 정면·측면·후면 세 장으로 알아서 늘려 받습니다)
    // 고를 수 있는 사람들의 그림도 함께 받아 둬야 고른 즉시 갈아 끼워집니다
    const keys = [...new Set([...W.usedKeys(), PLAYER_CHAR, ...Cast.sprites()])];
    loadingScreen(0, keys.length);
    const res = await A.load(keys, (d, t) => { loadingScreen(d, t); Title.progress(d, t); });
    const cnt = rd('cntAsset'); if (cnt) cnt.textContent = res.loaded;   // 아래 설명글은 debug.html 에만
    Title.markReady();
  }

  /* ══════════════════════════════════════════
     이야기 틀(js/story.js)이 플레이어 · 사람 · 화면에 닿는 길
     onAct  — SPACE 를 눌렀을 때 먼저 묻습니다. 참을 돌려주면 말 걸기 · 살펴보기는 건너뜁니다
     onTick — 매 걸음 (dt, free) · free 는 발이 풀려 있는가(대사창 · 카드 · 작은 판 · 수첩이 없음)
     onDraw — 캔버스에 덧그리기 (ctx, ox, oy, t) — 머리 위 표시와 같은 자리 · onFloor — 같은 손, 사람과 물건 아래의 바닥
     ══════════════════════════════════════════ */
  NS.Game = {
    player, distTo, live: w => live(w), world: () => world(), map: () => mapId, cast: () => castId, me: () => meShort,
    cell: () => ({ c: Math.floor((player.x + player.w / 2) / TILE), r: Math.floor((player.y + player.h / 2) / TILE) }),
    near: () => nearbyNpc(),                   // 지금 SPACE 가 닿을 사람 (없으면 null)
    held: k => held.has(k),                    // 화면의 «살펴보기» 단추도 press('Space') 로 들어와 같은 자리에 적힙니다
    /* 손이 무엇이든 누르고 있나 — 걷는 열쇠 · SPACE · 조이스틱에 얹은 엄지. «손을 떼고» 를 셉니다 (맡기는 말 · 잠잠히 있기) */
    hands: () => stick.id !== null || ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'Space'].some(k => held.has(k)),
    /* 지금 누르고 있는 쪽 — 길이 1. 걸음이 내 것이 아닐 때 눈길을 옮깁니다 (없으면 null) */
    aim: () => {
      if (stick.mag > STICK.dead) return { x: stick.ax, y: stick.ay };
      const x = (held.has('KeyD') ? 1 : 0) - (held.has('KeyA') ? 1 : 0), y = (held.has('KeyS') ? 1 : 0) - (held.has('KeyW') ? 1 : 0);
      const d = Math.hypot(x, y);
      return d ? { x: x / d, y: y / d } : null;
    },
    drive: f => { gameH.drive.push(f); },      // 참을 돌려주는 동안 걸음은 이야기의 것 — f(dt, free) 가 player 를 직접 옮깁니다
    eye: n => { eyed = n || null; },           // 눈길이 머문 사람 — 이름표를 늘 세우고 금테를 두릅니다
    top: n => headTop(n),                      // 그림 꼭대기 — 머리 위에 무엇을 얹을 자리
    view: () => ({ x: cam.x, y: cam.y, w: VW, h: VH }),
    moving: () => player.moving,
    toast: (head, text, foot, now) => toast(head == null ? meShort : head, text, foot, now),
    lock: s => { lockT = Math.max(lockT, s || 0); held.clear(); padClear(); paintCaps(); },
    locked: () => lockT > 0,
    shake: (s, a) => { shakeT = Math.max(shakeT, s || 0); shakeA = a || 4; },
    refuse: () => refuse(),                    // 돌려세울 때의 «툭» 과 작은 흔들림 (손맛 J6 — 걸을 범위 pen)
    /* 장면 넘김 — 어두워졌다가 그 장소 그 칸에서 밝아집니다 */
    go: (to, at, dir) => { if (!W.MAPS[to]) return; trans.phase = 'out'; trans.a = 0; trans.dest = { to, at: at || W.MAPS[to].spawn, dir: dir || 'down' }; },
    /* 그날 아침 그 칸에서 — 덩이의 at:[c, r] (js/story.js). 장소마다 정해진 처음 칸(spawn) 대신 */
    place: (at, dir) => {
      player.x = at[0] * TILE + (TILE - player.w) / 2; player.y = at[1] * TILE + TILE - player.h - 6;
      if (dir) player.dir = dir;
      arrive.x = player.x; arrive.y = player.y; snapCam();
    },
    /* 머리 위 말풍선 한 마디 — 대사창을 열지 않습니다 (빌라도 곁의 창 든 병사 «물러서라.») */
    bark: (n, text, s) => { if (n) barks.set(n, { text, left: s || BARK_HOLD }); },
    glance: id => glance(id, true),            // 그 사람이 1.5초 멈춰 서서 나를 봅니다 (자막 띠의 줄에 look:'사람 id')
    objAt: (map, c, r) => { const wd = W.get(map); return wd ? wd.objs.find(o => o.c === c && o.r === r) || null : null; },
    talkOpen: () => Dlg.isOpen(),
    /* 작은 판을 연다 — 이야기의 할 일(goal:'mini')이 부릅니다 (js/story.js). 발이 묶이고 열쇠는 판이 받습니다 */
    openMini: (name, opts, cb) => openMini(name, opts, cb),
    miniOpen: () => Mini.isOpen(),
    strip: () => strip,                        // 왼쪽 위 «할 일» 띠의 오른쪽 · 아래 끝 (캔버스 좌표, 없으면 null)
    onAct: f => gameH.act.push(f), onTick: f => gameH.tick.push(f), onDraw: f => gameH.draw.push(f), onFloor: f => gameH.floor.push(f)
  };

  /* 만드는 사람이 콘솔·자동 시험에서 들여다볼 창구 — 게임 규칙은 건드리지 않습니다 */
  NS.Dbg = {
    player, cam,
    /* 아무 이야기의 아무 날로 — 인물 고르기에서 아직 잠긴 이야기도 엽니다 (만드는 동안 시험용) */
    start: (id, o) => {
      const who = Cast.byId(id);
      if (!who) return false;
      Title.hide();
      start(who, Object.assign({ dbg: true }, o || {}));
      return true;
    },
    map: () => mapId,
    world: () => world(),
    live: () => live(),
    go: (id, at) => travel(id, at || W.MAPS[id].spawn, 'down'),
    state: () => ({
      map: mapId, x: Math.round(player.x), y: Math.round(player.y),
      c: Math.floor((player.x + player.w / 2) / TILE), r: Math.floor((player.y + player.h / 2) / TILE),
      day: Clock.dayNo(), phase: Clock.phase(), t: Math.round(Clock.elapsed()),
      step: Quest.step() ? Quest.step().title : null, busy: Quest.busy(), talk: Dlg.isOpen()
    })
  };

  fitView();      // 첫 그림을 받기 전에 창부터 재 둡니다 (1-d)
  boot();
})();
