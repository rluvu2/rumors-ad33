/* ══════════════════════════════════════════
   title.js — 시작 화면과 옵션

   assets/videos/start.mp4 을 화면 칸에 깔고 그 위에 차림표를 얹습니다.
   같은 화면이 게임 도중 Esc 를 눌렀을 때 «잠시 멈춤» 으로도 쓰입니다.

   소리는 영상이 아니라 assets/audio/bgm_title.mp3 에서 나옵니다.
   영상은 늘 음소거로 돌아갑니다(그림만 씁니다).

   영상을 바꾸려면 index.html 의 <video src> 만 갈아 끼우면 됩니다.
   파일이 없으면 글자 제목이 대신 나오고 차림표는 그대로 뜹니다.
   ══════════════════════════════════════════ */
(() => {
  'use strict';
  const NS = window.JR;
  const KEY = 'jr.options';

  /* 기본 주인공은 인물 표(js/cast.js)의 첫 사람 */
  const firstCast = (NS.Cast && NS.Cast.first()) || null;
  const DEFAULTS = { bgm: 45, sfx: 50, mute: false, names: false, spec: false, video: true,
                     hero: (firstCast && firstCast.sprite) || 'g31_traveler' };
  const opt = Object.assign({}, DEFAULTS, read());

  let hooks = {};                 // { onStart, onResume, apply }
  let mode = 'title';             // 'title' | 'pause'
  let cur = 'main';               // 지금 보이는 쪽 (main · option · help · credit)
  let open = true, ready = false;
  let unlocked = false;           // 사용자가 화면을 한 번 건드렸나 (그래야 소리가 난다)
  let el = {};
  const items = [];               // 차림표 항목들
  let sel = 0;
  let charAt = 0;                 // 인물 고르기 쪽을 연 때 (performance.now) — 막 열린 쪽은 잠깐 버팁니다

  /* 음악은 «켜짐» 이 기본입니다. 여기서 보는 것은 설정이지 실제로 소리가 나고 있는지가 아닙니다 —
     브라우저가 첫 자동 재생을 막을 수 있어서, 그때는 화면을 한 번 건드리면 되살아납니다 */
  const soundOn = () => !opt.mute && opt.bgm > 0;

  /* 파일로 열면 저장이 막히는 브라우저가 있어 조용히 넘어간다 */
  function read() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(opt)); } catch (e) { /* 저장 못 해도 그만 */ }
  }

  const rd = id => document.getElementById(id);

  function init(h) {
    hooks = h || {};
    el = {
      root: rd('title'), vid: rd('titleVid'), tag: rd('titleTag'), hint: rd('titleHint'),
      start: rd('btnStart'), load: rd('titleLoad'), bar: rd('titleBar'),
      sound: rd('btnVidSound'),
      pages: { main: rd('pageMain'), char: rd('pageChar'), option: rd('pageOption'),
               help: rd('pageHelp'), credit: rd('pageCredit'), lines: rd('pageLines') },
      lines: rd('linesList'), linesHead: rd('linesHead'), linesVerse: rd('linesVerse'), linesGo: rd('btnLinesGo'),
      castLines: rd('btnCastLines'), castJoel: rd('castJoel'),
      pro: rd('proBox'), proKick: rd('proKick'), proText: rd('proText'), proDots: rd('proDots'),
      pick: rd('btnPick'),
      cast: rd('castList'), castName: rd('castName'), castRole: rd('castRole'),
      castLine: rd('castLine'), castBrief: rd('castBrief'), castSpan: rd('castSpan'),
      castGo: rd('btnCastGo')
    };
    buildCast();
    el.castGo.addEventListener('click', castGo);
    if (el.linesGo) el.linesGo.addEventListener('click', closeLines);
    if (el.castLines) el.castLines.addEventListener('click', () => openLines(linesReady(), false));
    if (el.pro) el.pro.addEventListener('click', () => turnProlog(1, true));

    /* 차림표 — 누르거나, 방향키로 고르고 Enter */
    items.push(...document.querySelectorAll('#titleMenu .menu__item'));
    items.forEach((b, i) => {
      b.addEventListener('click', () => { sel = i; paintSel(); activate(b.dataset.act); });
      b.addEventListener('pointerenter', () => { sel = i; paintSel(); });
      b.addEventListener('focus', () => { sel = i; paintSel(); });   // Tab 으로 옮겨 간 자리가 곧 고른 자리
    });
    for (const b of document.querySelectorAll('[data-back]')) b.addEventListener('click', () => page('main'));

    addEventListener('keydown', e => {
      if (!open) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;   // Ctrl+S 따위를 차림표 열쇠로 읽지 않도록
      const k = e.code;
      const ok = k === 'Enter' || k === 'Space';
      // 누르고 있던 SPACE · Enter 가 되풀이되어 인물 고르기를 건너뛰고 이야기를 열어 버리지 않게
      if (ok && e.repeat) { e.preventDefault(); return; }
      // 손으로 옮겨 간 단추 · 칸(🔊 · 옵션의 칸 · 되돌아가기)은 제 할 일을 그대로 하게 둡니다
      if (ok && e.target && e.target.closest &&
          e.target.closest('input, select, textarea, a, summary, button:not(.menu__item)')) return;
      if (cur === 'char') {                       // 인물 고르기 — 좌우로 옮기고 Enter 로 시작
        if (k === 'ArrowRight' || k === 'KeyD' || k === 'ArrowDown' || k === 'KeyS') { e.preventDefault(); moveCast(1); }
        else if (k === 'ArrowLeft' || k === 'KeyA' || k === 'ArrowUp' || k === 'KeyW') { e.preventDefault(); moveCast(-1); }
        else if (k === 'Enter' || k === 'Space') { e.preventDefault(); castGo(); }
        return;                                   // Esc 는 main.js 가 맡는다 (첫 화면으로 되돌림)
      }
      if (cur === 'lines') {                      // «일곱 줄» — 다 서기 전에 누르면 남은 줄을 한꺼번에, 다 선 뒤에 누르면 덮는다
        if (ok) { e.preventDefault(); closeLines(); }
        return;
      }
      if (cur !== 'main') {                       // 하위 쪽에서는 Enter·Space 로도 되돌아간다
        if (k === 'Enter' || k === 'Space') { e.preventDefault(); page('main'); }
        return;
      }
      if (k === 'ArrowDown' || k === 'KeyS') { e.preventDefault(); move(1); }
      else if (k === 'ArrowUp' || k === 'KeyW') { e.preventDefault(); move(-1); }
      // 첫 화면의 프롤로그 — 좌우로 넘겨 본다 (저절로도 넘어갑니다)
      else if ((k === 'ArrowRight' || k === 'KeyD') && proOn()) { e.preventDefault(); turnProlog(1, true); }
      else if ((k === 'ArrowLeft' || k === 'KeyA') && proOn()) { e.preventDefault(); turnProlog(-1, true); }
      else if (k === 'Enter' || k === 'Space') { e.preventDefault(); activate(items[sel] && items[sel].dataset.act); }
    });

    /* 영상 — 그림만 쓴다. 소리는 언제나 꺼 둔다 */
    el.vid.muted = true;
    el.vid.addEventListener('error', () => {
      el.vid.classList.add('is-gone');
      el.root.classList.add('no-video');
      console.info('[title] 시작 영상을 불러오지 못했습니다: assets/videos/start.mp4');
    });

    /* 소리 단추 — 세 가지 경우를 가려 씁니다.
         꺼 뒀다        → 켠다
         켜 뒀는데 안 난다 → 브라우저가 막은 것이므로 되살린다 (여기서 끄면 두 번 눌러야 하니까)
         나고 있다      → 끈다 */
    el.sound.addEventListener('click', () => {
      if (!soundOn()) {
        opt.mute = false;
        if (!opt.bgm) opt.bgm = DEFAULTS.bgm;
        arm();
      } else if (!NS.Audio.isOn()) {
        arm(); NS.Audio.resume();
      } else {
        opt.mute = true;
      }
      save(); paintOptions(); apply(); paintSound();
    });

    /* 브라우저는 사용자가 한 번 건드려야 소리를 내준다.
       아래 arm() 으로 미리 한 번 걸어 두지만 막힐 수 있으므로, 첫 손길에 다시 살린다 */
    /* 휴대폰 브라우저는 pointerdown 을 «사용자가 허락한 손짓» 으로 쳐 주지 않습니다 —
       손을 뗄 때(pointerup · touchend · click)에야 소리를 내주므로 그 자리들에서도 되살리고,
       곡이 실제로 흐르기 시작할 때까지(또는 소리를 꺼 둘 때까지) 귀를 열어 둡니다.
       resume() 은 곡이 이미 흐르거나 우는 중이면 아무것도 하지 않으므로 여러 번 불러도 됩니다 */
    const TOUCH = ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'];
    const firstTouch = () => {
      arm();
      NS.Audio.resume();
      paintSound();
      if (NS.Audio.isOn() || !soundOn())
        for (const ev of TOUCH) removeEventListener(ev, firstTouch);
    };
    for (const ev of TOUCH) addEventListener(ev, firstTouch);

    /* 옵션 조작 */
    bindRange('optBgm', 'optBgmV', 'bgm');
    bindRange('optSfx', 'optSfxV', 'sfx');
    bindCheck('optNames', 'names');
    bindCheck('optSpec', 'spec');
    bindCheck('optVideo', 'video');
    rd('btnReset').addEventListener('click', () => {
      // 소리 · 표시만 처음으로 — 고른 주인공의 그림은 그대로 둡니다
      // (게임 도중 멈춤 화면에서 RESET 을 누르면 상인이 아이 그림으로 바뀌어 버렸습니다)
      Object.assign(opt, DEFAULTS, { hero: opt.hero });
      save(); paintOptions(); apply();
    });

    paintOptions(); paintSound(); apply();
    // 음악은 켜진 채로 시작합니다 — 브라우저가 허락하면 바로 흐르고,
    // 막으면 첫 손길(firstTouch)에 되살아납니다
    arm();
    show('title');
  }

  function bindRange(id, outId, key) {
    const input = rd(id), out = rd(outId);
    input.addEventListener('input', () => {
      opt[key] = +input.value; out.textContent = input.value;
      save(); apply();
    });
  }
  function bindCheck(id, key) {
    rd(id).addEventListener('change', e => { opt[key] = e.target.checked; save(); apply(); });
  }

  /* ══════════════════════════════════════════
     프롤로그 — 처음 여는 사람에게만, 첫 화면의 차림표 위에서 네 장

     이 게임이 무엇인지(소문이 도는 성 안, 그 열이틀을 사는 사람 하나)와
     처음이면 어디서 시작하면 되는지까지만 말합니다.
     ★ 결말은 적지 않습니다 — 누가 무엇을 보게 되는지는 이야기 끝에서 드러날 몫입니다
       (js/cast.js 머리말과 같은 원칙)

     예전에는 START 와 인물 고르기 사이에 따로 한 쪽을 차지해서, 첫 걸음까지 SPACE 를
     네 번 더 눌러야 했습니다. 이제는 그림을 불러오는 동안 제목 아래에서 저절로 넘어가고
     (PRO_T 초마다, 마지막 장에서 멈춤), START 를 누르는 데에는 한 번도 더 누를 것이 없습니다.
     START 를 한 번 누르면 다시 뜨지 않습니다 (localStorage 'jr.prolog').
     ══════════════════════════════════════════ */
  const PROLOGUE = [
    { kick: '니산월 · 예루살렘',
      text: '유월절을 여드레 앞둔 봄.\n순례객이 성문마다 밀려들고, 성 안에는 소문이 돈다.' },
    { kick: '소문',
      text: '갈릴리에서 올라온다는 한 사람.\n'
          + '누구는 병자를 일으켰다 하고, 누구는 위험한 사람이라 한다.\n'
          + '똑똑히 본 사람은 없다. 다들 들은 말만 옮긴다.' },
    { kick: '누구의 눈으로',
      text: '당신은 그 사람이 아니다. 그 열이틀을 성 안에서 살아낸 사람 가운데 하나가 된다.\n'
          + '걷고, 듣고, 말을 건다. 들은 말은 수첩에 쌓이고 — 소문은 당신을 어딘가로 데려간다.' },
    { kick: '처음이라면',
      text: '아이 요엘의 하루부터.\n'
          + '열 분 남짓이면 걷기와 말 걸기, 이 성 안의 길을 익힌다.\n'
          + '건너뛰어도 괜찮다. 다른 이야기도 그 자체로 읽힌다.' }
  ];
  const PRO_KEY = 'jr.prolog';
  const PRO_T = 6.5;                 // 한 장이 머무는 가장 짧은 초 — 두세 줄을 천천히 읽을 만큼
  const PRO_PER = 0.16;              // 글자(한글 음절)마다 더 머무는 초 — 석 줄짜리 장은 10초 남짓
  /* 움직임을 줄여 달라고 해 둔 사람(OS 의 «동작 줄이기»)에게는 저절로 넘기지 않습니다 — 손으로만 */
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)');
  let proAt = 0, proTimer = 0;
  function prologSeen() {
    try { return localStorage.getItem(PRO_KEY) === '1'; } catch (e) { return true; }
  }
  /* 지금 첫 화면에 프롤로그가 떠 있나 — 처음 온 사람의 시작 화면에서만 */
  const proOn = () => !!(el.pro && !el.pro.hidden && cur === 'main');

  /* 시작 화면이 열릴 때마다 — 처음 온 사람이면 첫 장부터, 아니면 늘 하던 한 줄 */
  function showProlog(on) {
    if (!el.pro) return;
    el.pro.hidden = !on;
    el.tag.hidden = on;
    el.root.classList.toggle('has-pro', on);
    clearTimeout(proTimer);
    if (!on) return;
    proAt = 0;
    paintProlog();
    proTick();
  }
  /* 저절로 넘기는 시계 — 다른 쪽을 보는 동안은 넘기지 않고, 마지막 장(«처음이라면»)에서 멈춘다.
     글이 긴 장일수록 오래 머뭅니다 (PRO_T 이상, 음절마다 PRO_PER) */
  const proDwell = () => {
    const p = PROLOGUE[proAt];
    const n = p ? (p.text.match(/[가-힣]/g) || []).length : 0;
    return Math.max(PRO_T, n * PRO_PER) * 1000;
  };
  function proTick() {
    clearTimeout(proTimer);
    if (REDUCED.matches || proAt >= PROLOGUE.length - 1) return;
    const next = () => {
      if (!open || cur !== 'main') { proTimer = setTimeout(next, 1000); return; }   // 다른 쪽을 보는 동안은 기다린다
      turnProlog(1);
      proTick();
    };
    proTimer = setTimeout(next, proDwell());
  }
  function paintProlog() {
    const p = PROLOGUE[proAt];
    if (!p || !el.proText) return;
    el.proKick.textContent = p.kick;
    el.proText.textContent = p.text;
    el.proDots.innerHTML = '';
    PROLOGUE.forEach((_, i) => {
      const d = document.createElement('i');
      if (i === proAt) d.className = 'is-on';
      el.proDots.appendChild(d);
    });
    // 글이 바뀔 때마다 살짝 떠오르게 — 같은 칸을 다시 그려 애니메이션을 처음부터
    el.pro.classList.remove('is-in'); void el.pro.offsetWidth; el.pro.classList.add('is-in');
  }
  /* byHand — 사람이 넘겼으면 그때부터는 그 사람의 손에 맡깁니다 (저절로 넘기는 시계를 멈춘다).
     되짚어 읽던 장이 시계에 밀려 넘어가 버리지 않게 */
  function turnProlog(d, byHand) {
    if (byHand) clearTimeout(proTimer);
    const n = Math.max(0, Math.min(PROLOGUE.length - 1, proAt + d));
    if (n === proAt) return;
    proAt = n;
    paintProlog();
  }
  function endProlog() {
    try { localStorage.setItem(PRO_KEY, '1'); } catch (e) { /* 못 적으면 다음에 한 번 더 볼 뿐 */ }
    showProlog(false);
  }

  /* ══════════════════════════════════════════
     처음 하는 사람 — START 가 곧장 요엘의 하루로

     인물 고르기는 «일곱 가운데 누구» 를 묻는 화면인데, 처음 온 사람은 아직 고를 근거가 없습니다
     (다섯 칸은 잠겨 있고, 남은 둘 가운데 하나가 «처음이라면» 입니다). 그래서 처음에는 묻지 않고
     요엘의 하루를 바로 엽니다. 다른 이야기부터 보고 싶은 사람은 «다른 이야기 고르기» 로 갑니다.

     처음인가 = 요엘을 아직 안 마쳤고, 요엘 말고 다른 사람으로 시작해 본 적이 없다.
       'jr.last' — 마지막으로 시작한 사람 (castGo 가 적습니다)
       예전 판에서 프롤로그를 넘기고 인물을 골라 본 사람('jr.prolog' 만 있고 'jr.last' 는 없음)은
       늘 하던 대로 인물 고르기로 보냅니다
     ══════════════════════════════════════════ */
  const LAST_KEY = 'jr.last';
  function lastCast() {
    try { return localStorage.getItem(LAST_KEY); } catch (e) { return null; }
  }
  function firstRun() {
    if (joelDone() || !tutorialAt()) return false;
    const last = lastCast();
    if (!last) return !prologSeen();
    return last === cast()[tutorialAt() - 1].id;
  }
  /* 요엘 칸의 자리 + 1 (없으면 0) — 0 을 «없음» 으로 쓰려고 하나 밀어 둡니다 */
  const tutorialAt = () => cast().findIndex(c => c.ready && c.tutorial) + 1;

  /* ══════════════════════════════════════════
     인물 고르기 — START 를 누르면 나온다. 표는 js/cast.js
     ══════════════════════════════════════════ */
  const cast = () => (NS.Cast ? NS.Cast.all() : []);
  let castSel = 0;

  function buildCast() {
    const list = cast();
    if (!el.cast || !list.length) return;
    list.forEach((c, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'cast__b';                          // 잠긴 칸(is-locked)은 paintFace 가 붙였다 뗍니다
      b.dataset.i = i;
      const face = document.createElement('span');      // 그림 또는 «?» — 열리고 닫히는 칸이 있으므로 paintFace 가 채웁니다
      face.className = 'cast__pic';
      const nm = document.createElement('span');
      nm.className = 'cast__nm';
      b.append(face, nm);
      paintFace(b, c);

      // 고른 칸을 한 번 더 누르면 바로 시작합니다
      b.addEventListener('click', () => { if (castSel === i && can(c) && !fresh) castGo(); else pickCast(i, true); });
      el.cast.appendChild(b);
    });
    refreshSubs();
    castSel = suggested();
    paintCast();
  }

  /* 지금 고를 수 있는 칸인가 — 다 만든 이야기이고, 여덟째(gate)는 «일곱 줄» 을 본 뒤에 */
  const can = c => !!c && !!c.ready && !(c.gate === 'seven' && linesSeen() < 7);
  /* 칸의 그림과 직함 — 아직 못 여는 칸은 누구인지 밝히지 않습니다 */
  function paintFace(b, c) {
    const on = can(c), key = on ? c.id : '?';
    if (b.dataset.face === key) return;
    b.dataset.face = key;
    b.classList.toggle('is-locked', !on);
    b.title = on ? c.name : c.gate ? '일곱 이야기를 마치면 열립니다' : '준비 중';
    const face = b.querySelector('.cast__pic');
    face.textContent = '';
    if (on && c.sprite && NS.Assets) {
      const img = document.createElement('img');
      img.src = NS.Assets.pathOf(c.sprite); img.alt = c.name; img.loading = 'lazy'; img.draggable = false;
      face.appendChild(img);
    } else {
      const q = document.createElement('span');
      q.className = 'cast__face'; q.textContent = '?';
      face.appendChild(q);
    }
    b.querySelector('.cast__nm').textContent = on ? c.role : '???';
  }

  /* 처음 펼칠 때 골라 둘 칸 — 요엘을 아직 안 했으면 요엘, 했으면 하다 만 이야기, 그도 없으면 아직 마치지 않은 첫 이야기 */
  const joelDone = () => !!(NS.Joel && NS.Joel.saved && NS.Joel.saved());
  const savedOf = c => (NS.Quest && NS.Quest.savedDay ? NS.Quest.savedDay(c.id) : null);
  const nextAt = () => cast().findIndex(c => can(c) && !c.tutorial && !(savedOf(c) || {}).cleared);   // 마친 적 없는 첫 칸
  function suggested() {
    const list = cast();
    /* 하다 만 이야기가 있으면 그 칸부터 — «이어서 · N일차» */
    const going = list.findIndex(c => can(c) && !c.tutorial && savedOf(c) && !savedOf(c).done);
    if (going >= 0) return going;
    const tut = list.findIndex(c => can(c) && c.tutorial);
    const some = list.findIndex(c => can(c) && !c.tutorial), next = nextAt() >= 0 ? nextAt() : some;
    const i = (joelDone() || tut < 0) ? (next >= 0 ? next : tut) : tut;
    return i < 0 ? 0 : i;
  }

  /* 칸 위 꼬리표 — 처음 온 사람에게는 어디서 시작하면 되는지,
     다녀온 사람에게는 어디까지 했는지. 결말에 닿는 말은 적지 않습니다 */
  function badgeFor(c, i) {
    if (!can(c)) return null;
    if (c.tutorial) return joelDone() ? { t: '✓ 마침', done: true } : { t: '처음이라면' };
    const at = savedOf(c);
    if (at && at.done) return { t: '✓ 마침', done: true };
    // 끝까지 갔다가 처음부터 다시 하는 중이면 두 가지를 다 — 다시 한다고 «마침» 이 지워지지 않게
    const day = at && (at.name || `${at.day}일차`);          // 날짜 없는 날은 이름으로 («그 뒤»)
    if (at) return { t: at.cleared ? `✓ 마침 · 이어서 ${day}` : `이어서 · ${day}` };
    return joelDone() && i === nextAt() ? { t: '다음 이야기' } : null;    // 차례에서 아직 마치지 않은 첫 칸 하나에만
  }
  function paintBadges() {
    if (!el.cast) return;
    for (const b of el.cast.children) {
      const g = badgeFor(cast()[+b.dataset.i], +b.dataset.i);
      let s = b.querySelector('.cast__badge');
      if (!g) { if (s) s.remove(); continue; }
      if (!s) { s = document.createElement('i'); s.className = 'cast__badge'; b.appendChild(s); }
      s.textContent = g.t;
      s.classList.toggle('is-done', !!g.done);
    }
  }

  /* 요엘의 수첩이 새로 남았을 수 있으므로 칸이 열릴 때마다 부제를 다시 답니다 —
     요엘의 하루를 막 끝내고 돌아온 «바로 그 화면» 에서 여섯 줄이 보여야 하기 때문입니다 */
  const subOf = c => (NS.Joel && can(c) && c.sheet ? NS.Joel.subtitleFor(c.sheet) : null);
  function refreshSubs() {
    if (!el.cast) return;
    for (const b of el.cast.children) paintFace(b, cast()[+b.dataset.i]);
    paintBadges();
    /* 막 마치고 돌아왔으면 그 사람 칸에 — 마지막 줄을 먼저 보여 줍니다. 아니면 다음 이야기에 불을 켜 둔다 */
    if (!castTouched) castSel = fresh ? Math.max(0, cast().findIndex(c => c.id === fresh)) : suggested();
    if (el.castLines) {
      const n = linesReady();
      el.castLines.hidden = !n;
      el.castLines.textContent = n === 8 ? '여덟 줄' : '일곱 줄';
    }
    for (const b of el.cast.children) {
      const sub = subOf(cast()[+b.dataset.i]);
      let s = b.querySelector('.cast__sub');
      if (!sub) { if (s) s.remove(); continue; }
      if (!s) { s = document.createElement('small'); s.className = 'cast__sub'; b.appendChild(s); }
      s.textContent = sub.name;
    }
  }

  let castTouched = false;       // 이번에 펼친 뒤로 사람이 직접 칸을 옮겼나 (시작 화면이 다시 뜨면 잊는다)
  /* 막 마친 사람의 id — 인물 고르기로 돌아온 첫 화면에서는 그 칸에 마지막 줄이 서고, 단추는 «다음 이야기로» 가 됩니다.
     그대로 «이 사람으로 시작» 이면 카드를 넘기던 SPACE 한 번에 마친 이야기가 첫날부터 다시 열려 버립니다 */
  let fresh = null;
  function ended(id) { show('title'); fresh = id || null; page('char'); }
  function pickCast(i, byHand) {
    castSel = i;
    if (byHand) { castTouched = true; fresh = null; }
    paintCast();
  }
  function moveCast(d) {
    const n = cast().length;
    if (!n) return;
    pickCast((castSel + d + n) % n, true);
  }

  function paintCast() {
    const c = cast()[castSel];
    if (!el.cast || !c) return;
    for (const b of el.cast.children) b.classList.toggle('is-on', +b.dataset.i === castSel);
    const on = can(c);
    el.castName.firstChild.nodeValue = on ? c.name : '???';
    el.castRole.textContent = on ? [c.role, c.age ? `${c.age}세` : '', c.tag].filter(Boolean).join(' · ') : c.tag;   // 나이를 모르는 사람은 나이를 적지 않습니다
    /* 칸의 한 줄 — 마친 사람은 그 사람 기록의 마지막 줄, 아니면 요엘의 한 줄(이 사람을 아이가 어떻게 봤는지), 그것도 없으면 소개의 한 줄.
       결말을 적지 않는다는 원칙(js/cast.js)의 하나뿐인 예외입니다 — 직접 걸어서 본 사람에게만 뜹니다 */
    const last = on ? lastOf(c) : '', sub = subOf(c), joel = sub ? `요엘의 수첩 — ${sub.line}` : '';
    const wait = !on && c.gate ? `일곱 사람의 이야기를 다 마치면 열립니다 — 지금 ${lineRows().filter(r => r.last).length} / 7` : '';
    el.castLine.textContent = wait || (last ? `«${last}»` : joel || c.line || '');
    el.castLine.classList.toggle('is-joel', !last && !!sub);
    el.castLine.classList.toggle('is-last', !!last);
    if (el.castJoel) el.castJoel.textContent = last ? joel : '';
    el.castBrief.textContent = on ? c.brief || '' : '';
    el.castSpan.textContent = on || !c.gate ? c.span || '' : '';
    const go = fresh && suggested() !== castSel;        // 막 마쳤고, 다음에 갈 칸이 따로 있다
    el.castGo.disabled = !on;
    el.castGo.textContent = go ? '다음 이야기로' : on ? '이 사람으로 시작' : c.gate ? '아직 닫혀 있다' : '준비 중';
    const b = el.cast.children[castSel];
    if (b && b.scrollIntoView) b.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  /* 고른 사람으로 게임을 연다 */
  function castGo() {
    const c = cast()[castSel];
    if (!ready || !can(c)) return;
    // 막 열린 인물 고르기는 잠깐 버팁니다 — 이야기의 끝 카드를 닫던 손가락이 한 번 더 누르면
    // 고르지도 않은 다음 이야기가 곧장 시작돼 버립니다
    if (cur === 'char' && performance.now() - charAt < 600) return;
    /* 막 마친 칸 — 첫 누름은 다음 이야기에 불을 옮기는 데까지만 (더 갈 칸이 없으면 이 사람을 다시) */
    if (fresh) {
      fresh = null;
      const i = suggested();
      if (i !== castSel) { pickCast(i, false); charAt = performance.now(); return; }
    }
    if (c.sprite) { opt.hero = c.sprite; save(); apply(); }
    try { localStorage.setItem(LAST_KEY, c.id); } catch (e) { /* 못 적으면 다음에도 처음처럼 */ }
    endProlog();                                   // 한 번 시작했으면 프롤로그는 다시 뜨지 않는다
    hide();
    hooks.onStart && hooks.onStart(c);
  }

  /* ══════════════════════════════════════════
     일곱 줄 — 일곱 사람의 마지막 줄이 한 자리에 섭니다 (그리고 여덟 줄)

     일곱 이야기를 다 마치고 인물 고르기로 돌아오면 그 앞에 한 번 뜹니다. 덮으면 여덟째 칸이 열리고,
     여덟째까지 마치면 «여덟 줄» 로 한 번 더. 그 뒤로는 인물 고르기의 단추로 다시 폅니다.
     줄은 이야기마다 남긴 마친 기록(js/quest.js 의 done — jr.done.<id>)에서 읽습니다
     ══════════════════════════════════════════ */
  const LINES_KEY = 'jr.lines';                  // 몇 줄짜리 카드까지 보았나 (7 · 8)
  let linesMem = 0;                              // 저장이 막힌 브라우저 — 창을 닫을 때까지만
  const LINES = {
    7: { en: 'SEVEN LINES', ko: '일곱 줄 — 일곱 사람이 저마다 적은 마지막 줄',
         verse: '제자들은 처음에 이 일을 깨닫지 못하였다가 예수께서 영광을 얻으신 후에야 이것이 예수께 대하여 기록된 것임과 사람들이 예수께 이같이 한 것임이 생각났더라', at: '요 12:16' },
    8: { en: 'EIGHT LINES', ko: '여덟 줄 — 그리고 그가 하신 말씀',
         verse: '오직 이것을 기록함은 너희로 예수께서 하나님의 아들 그리스도이심을 믿게 하려 함이요 또 너희로 믿고 그 이름을 힘입어 생명을 얻게 하려 함이니라', at: '요 20:31' }
  };
  const lastOf = c => { const d = NS.Quest && NS.Quest.done ? NS.Quest.done(c.id) : null; return (d && d.last) || ''; };
  const lineRows = () => cast().filter(c => !c.gate).map(c => ({ c, last: c.ready ? lastOf(c) : '' }));
  const eighth = () => cast().find(c => c.gate === 'seven') || null;
  function linesSeen() {
    try { return Math.max(linesMem, +localStorage.getItem(LINES_KEY) || 0); } catch (e) { return linesMem; }
  }
  /* 지금 세울 수 있는 줄 수 — 7 · 8, 아직이면 0 */
  function linesReady() {
    const L = lineRows(), e = eighth();
    if (!el.lines || L.length < 7 || L.some(r => !r.last)) return 0;
    return e && e.ready && lastOf(e) ? 8 : 7;
  }
  const linesDue = () => { const n = linesReady(); return n > linesSeen() ? n : 0; };

  let linesAt = 0, linesN = 0, linesOwed = false;    // 펼친 때 · 몇 줄짜리 · 처음 펼친 것인가
  const LINE_T = 0.75;                               // 한 줄이 서는 사이 (초)
  const linesUp = () => (performance.now() - linesAt) / 1000 > linesN * LINE_T + 1.4;   // 절까지 다 섰나
  function openLines(n, owed) {
    if (!n || !el.lines) return;
    const T = LINES[n], rows = lineRows();
    if (n === 8) rows.push({ c: eighth(), last: lastOf(eighth()) });
    linesAt = performance.now(); linesN = n; linesOwed = !!owed;
    cur = 'lines';
    for (const k in el.pages) if (el.pages[k]) el.pages[k].classList.toggle('is-on', k === 'lines');
    el.pages.lines.classList.remove('is-all');
    el.linesHead.firstChild.nodeValue = T.en;
    el.linesHead.querySelector('small').textContent = T.ko;
    el.lines.innerHTML = '';
    rows.forEach((r, i) => {
      const li = document.createElement('li'), b = document.createElement('b'), p = document.createElement('span');
      b.textContent = r.c.short || r.c.name; p.textContent = r.last;
      if (r.c.gate) li.className = 'is-eighth';
      li.style.animationDelay = (0.4 + i * LINE_T).toFixed(2) + 's';
      li.append(b, p);
      el.lines.appendChild(li);
    });
    el.linesVerse.textContent = T.verse;
    const at = document.createElement('small');
    at.textContent = T.at;
    el.linesVerse.appendChild(at);
    el.linesVerse.style.animationDelay = (0.4 + n * LINE_T + 0.3).toFixed(2) + 's';
    const e = eighth();
    el.linesGo.textContent = owed && n === 7 && e && e.ready ? '덮는다 — 여덟째 칸이 열린다' : '덮는다';
  }
  function closeLines() {
    if (performance.now() - linesAt < 600) return;                     // 앞 카드를 넘기던 손가락
    if (!linesUp() && !el.pages.lines.classList.contains('is-all')) {  // 아직 서는 중 — 남은 줄을 한꺼번에
      el.pages.lines.classList.add('is-all');
      return;
    }
    if (linesOwed) {
      linesMem = Math.max(linesMem, linesN);
      try { localStorage.setItem(LINES_KEY, String(linesMem)); } catch (e) { /* 못 적으면 다음에 한 번 더 볼 뿐 */ }
      if (linesN === 7 && eighth() && eighth().ready) fresh = null;    // 막 열린 여덟째 칸에 불을 켠다 (suggested)
    }
    page('char');
  }

  function paintOptions() {
    rd('optBgm').value = opt.bgm; rd('optBgmV').textContent = opt.bgm;
    rd('optSfx').value = opt.sfx; rd('optSfxV').textContent = opt.sfx;
    rd('optNames').checked = opt.names;
    rd('optSpec').checked = opt.spec;
    rd('optVideo').checked = opt.video;
  }
  function paintSound() {
    if (!el.sound) return;
    const on = soundOn();
    el.sound.textContent = on ? '🔊' : '🔇';
    el.sound.title = el.sound.ariaLabel = on ? '소리 끄기' : '소리 켜기';
  }

  /* 첫 손길 — 이때부터 소리가 난다 */
  function arm() {
    if (unlocked) { paintSound(); return; }
    unlocked = true;
    NS.Audio.unlock();
    paintSound();
  }

  /* 설정을 소리와 게임 쪽에 넘긴다 */
  function apply() {
    if (NS.Audio) {
      NS.Audio.setVolume(opt.bgm / 100, opt.sfx / 100);
      NS.Audio.setMuted(opt.mute);
    }
    video(open && opt.video);
    paintSound();
    if (hooks.apply) hooks.apply(opt);
  }

  function video(play) {
    if (!el.vid || el.vid.classList.contains('is-gone')) return;
    if (play) { el.vid.play().catch(() => {}); return; }
    el.vid.autoplay = false;          // 아직 안 틀렸으면 뒤늦게 저절로 켜지지 않도록
    el.vid.pause();
  }

  function page(name) {
    cur = name;
    for (const k in el.pages) if (el.pages[k]) el.pages[k].classList.toggle('is-on', k === name);
    if (name === 'char') {
      const n = linesDue();
      if (n) { openLines(n, true); return; }     // 일곱(여덟)을 막 다 마쳤다 — 카드가 먼저 한 번
      charAt = performance.now(); refreshSubs(); paintCast();
    }
  }

  const paintSel = () => items.forEach((b, i) => b.classList.toggle('is-sel', i === sel));
  /* 숨겨 둔 항목(«다른 이야기 고르기» — 처음 하는 사람에게만)은 건너뛰고 옮긴다 */
  function move(d) {
    const n = items.length;
    if (!n) return;
    for (let k = 0; k < n; k++) {
      sel = (sel + d + n) % n;
      if (!items[sel].hidden) break;
    }
    paintSel();
  }
  function activate(act) {
    /* «다른 이야기 고르기» — 요엘이 아닌 첫 이야기에 불을 켜 두고 인물 고르기를 연다 */
    if (act === 'char') {
      page('char');
      const i = nextAt();
      if (i >= 0 && !castTouched) pickCast(i, false);
      return;
    }
    if (act !== 'start') { if (act) page(act); return; }
    if (!ready) return;
    if (mode === 'pause') { hide(); hooks.onResume && hooks.onResume(); return; }
    /* 처음 하는 사람 — 묻지 않고 요엘의 하루를 곧장 엽니다 (firstRun 머리말) */
    if (firstRun()) { castSel = tutorialAt() - 1; castGo(); return; }
    page('char');            // 그 뒤로는 START = «누구의 눈으로 볼 것인가»
    refreshSubs(); paintCast();
  }

  /* 차림표 한 칸의 글 — 영문(도트 글꼴)과 그 아래 한글 한 줄 */
  function label(b, en, ko) {
    if (!b) return;
    const e = b.querySelector('.menu__en'), k = b.querySelector('.menu__ko');
    if (e) e.textContent = en; else b.textContent = en;
    if (k) k.textContent = ko || '';
  }
  /* START 칸 — 무엇이 시작되는지 한글로 미리 말해 둡니다 (처음이면 «요엘의 하루부터 · 약 10분») */
  function paintStart() {
    if (mode === 'pause') { label(el.start, 'RESUME', '이어 하기'); return; }
    if (!ready) return;
    label(el.start, 'START GAME', firstRun() ? '시작하기 — 요엘의 하루부터 · 약 10분' : '시작하기 — 누구의 눈으로 볼지 고릅니다');
  }

  /* ══════════════════════════════════════════
     열고 닫기
     ══════════════════════════════════════════ */
  /* 시작 화면 · 멈춤이 떠 있는 동안은 그 밑의 게임 칸(캔버스 · 단추 줄)을 손이 닿지 않게 둡니다 —
     Tab 이 보이지 않는 단추 사이를 헤매지 않게. 시작 화면 자체는 .well 안에 있으므로 .well 은 건드리지 않습니다 */
  function inertGame(on) {
    for (const n of document.querySelectorAll('#screen, .hud')) n.inert = on;
  }

  function show(m) {
    mode = m || 'title';
    castTouched = false; fresh = null;
    open = true;
    inertGame(true);
    el.root.classList.remove('is-off');
    /* 멈춤은 시작 화면과 같은 차림이라 «처음으로 돌아갔나» 하고 놀란다 — 영상을 어둡게 누르고 금빛 한 줄로 */
    el.root.classList.toggle('is-pause', mode === 'pause');
    page('main');
    sel = 0; paintSel();
    /* 손가락 기기에는 Esc 가 없습니다 — 누르는 말로 안내합니다 */
    const tap = !!(window.matchMedia && matchMedia('(pointer:coarse)').matches);
    el.tag.textContent = mode === 'pause'
      ? (tap ? '⏸ 잠시 멈춤 — 성 안은 그대로 있습니다. RESUME 을 누르면 하던 데서 이어집니다.'
             : '⏸ 잠시 멈춤 — 성 안은 그대로 있습니다. RESUME 이나 Esc 로 하던 데서 이어집니다.')
      : '유월절 D-8, 성 안에는 소문이 돈다.';
    el.hint.textContent = mode === 'pause' ? (tap ? 'TAP RESUME' : 'PRESS ESC TO RESUME') : (tap ? 'TAP START' : 'PRESS START');
    /* 처음 온 사람의 시작 화면에서만 — 프롤로그 네 장과 «다른 이야기 고르기» */
    showProlog(mode === 'title' && !prologSeen());
    /* «다른 이야기 고르기» — 처음 온 사람의 시작 화면, 그리고 멈춤 화면에서도 (하던 회차를 접고 고릅니다).
       여러 날짜리 이야기는 장부를 덮을 때 남으므로, 멈춤에서 고르면 오늘 몫만 지워집니다 */
    if (el.pick) {
      el.pick.hidden = !((mode === 'title' && firstRun()) || mode === 'pause');
      label(el.pick, 'OTHER STORIES', mode === 'pause' ? '다른 이야기 고르기 — 오늘 한 일은 남지 않습니다' : '다른 이야기 고르기');
    }
    if (mode === 'pause') el.start.disabled = false;
    else NS.Audio.playBgm('title');         // 멈춤 화면에서는 흐르던 곡을 건드리지 않는다
    paintStart();
    video(opt.video);
  }

  function hide() {
    open = false;
    inertGame(false);
    el.root.classList.add('is-off');
    video(false);
  }

  /* 그림 불러오는 동안 시작 항목에 진행률을 보여 준다 */
  function progress(done, total) {
    if (ready) return;
    const pct = total ? Math.round(done / total * 100) : 100;
    el.bar.style.width = pct + '%';
    label(el.start, `NOW LOADING ${pct}%`, '그림을 불러오는 중');
  }
  function markReady() {
    ready = true;
    el.start.disabled = false;
    paintStart();
    el.load.classList.add('is-done');
    el.root.classList.add('is-ready');       // 이때부터 PRESS START 가 깜빡인다
  }

  NS.Title = { init, show, ended, hide, progress, markReady, page, opt,
               isOpen: () => open, mode: () => mode, current: () => cur };
})();
