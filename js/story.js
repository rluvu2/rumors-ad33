/* ══════════════════════════════════════════
   story.js — 이야기 틀 (README «이야기 틀 — 새 이야기를 싣는 법»)

   요엘과 아삽은 js/quest.js · js/map.js 안에 직접 적혀 있습니다. 그 뒤의 이야기는
   «이야기 하나가 파일 하나» — js/stories/<id>.js 가 Story.add 한 번으로 저를 싣습니다.
   이 파일은 그 등록과, 지금의 대사창으로는 할 수 없는 장치들을 맡습니다.

   등록  Story.add(id, {
           plan    하루 덩이 배열 (js/quest.js 의 PLANS 와 같은 모양)
           people  { 장소: [사람, …] } — id 에 이야기 이름이 붙고(nitssi.jesus5) who:id 가 붙어 다른 회차에는 서지 않습니다.
                   story 를 { 5:{ say, lines } } 처럼 일차만으로 적으면 그 이야기의 것으로 감쌉니다
           spots   { 장소: [자리, …] } — 그림 없는 칸 { id, at, name, lines, days, after } (초소 · 문빗장 · 봉인).
                   몸이 없어 아무도 막지 않고, 할 말이 없으면 SPACE 도 닿지 않습니다. ▼ 와 작은 지도는 가리킵니다
           record  하루를 닫는 화면 { title, close, rows(ctx) } — 장사꾼의 «좌판 셈» 대신 (js/quest.js 의 openRecord)
           rumors  'off' 면 소문이 돌지 않습니다 (수첩 · 머리 위 « ! » · 사람 말 끝의 소문)
           final   { last } — 이야기를 마치면 jr.done.<id> 에 남는 마지막 줄 («일곱 줄»)
           cast    인물 고르기 칸에 채울 것 (brief · span · start · ready …) })
         할 일의 npc · npcs 에 이야기 안의 맨 id 를 적으면 이름이 붙은 id 로 바꿔 둡니다.

   자막 띠 (scene) — 줄 목록이 시간으로 넘어가는 띠. 대사창 자리 위에 뜨되 발은 묶이지 않고,
         SPACE 로 당겨 넘길 수 있습니다. while 이 깨지면(자리를 떴다 · 멀어졌다) 그 줄에서 멈추고, 돌아오면 이어집니다.
         줄 { w, t, mark } — mark 는 그 줄이 뜨는 순간 세우는 깃발(사람을 들이고 내보냅니다 — after · goneAfter).
         듣고 있는 사람을 내보내는 깃발은 줄이 아니라 할 일의 mark 에 답니다 — 줄에 달면 그 줄이 뜨자마자 사라져 듣기가 멈춥니다.
         대사창 · 카드가 떠 있는 동안은 멈춰 기다립니다.
         줄에 say:true 를 달면 «내 차례의 말» — SPACE 를 누르고 있는 동안 한 마디씩 밝아집니다.
         pray:true 는 거꾸로 — 아무것도 누르지 않는 동안 밝아집니다 (예수의 이야기). 다 밝아진 순간의 깃발은 said:'깃발'

   과제
     post    자리 지키기 — npc(자리) 곁 r 칸(기본 1) 안에 서 있는 동안 scene 이 흐르고, 다 흐르면 끝.
             자리를 뜨면 멈추고, 뜬 횟수가 rec.left 에 남습니다 (leave — 뜰 때의 혼잣말)
             띠가 흐르는 동안 «할 일» 띠는 제목만 남습니다(post · listen · act). 그때도 how 가 보여야 하면 showHow:true
     listen  엿듣기 — npc 곁 r 칸(기본 3.5) 안에 머무는 동안 scene 이 흐르고, 다 흐르면 끝
     decide  판결 카드 — 차례가 오면 곧바로 choice 카드가 뜹니다 (대답 넷까지 · lock · why · note · move)
     scene   장면만 흐르는 할 일 — 차례가 오면 곧바로 띠가 흐르고, 다 흐르면 끝
     act     길게 누르기 — 대상 앞에서 SPACE 를 누르고 있으면 고리가 차오르고, 다 차면 일이 됩니다
     tail    따라가기 — 걷는 사람을 far 칸 안에서 따라갑니다. 멀어지면 서서 기다리고, 놓치면 rec.lost.
             min 을 달면 «멀찍이» — 그 안으로 다가서면 들킵니다(rec.seen). scene 은 곁에 있는 동안에만 흐릅니다
     reach   칸까지 가기 — npc(자리) 곁 r 칸(기본 1.2) 안에 닿으면 끝. scene 을 달면 가는 동안 띠가 흐릅니다
     follow  데리고 가기 — 사람이 내 발자국을 밟아 뒤따르고, dest 자리에 닿으면 끝
     cut     장면 넘김 — 검은 쪽지 한 장으로 자리와 때를 옮깁니다
     tell    여럿에게 말하기 — 장소가 달라도 되는 meetSet
     mini    작은 판 — 차례가 오면 그 판(js/mini.js 의 Mini.add)이 펼쳐지고, 다 마치면 끝
   장치  줄의 fx:'flash'|'shake'|'quake' · lock:초 (장면 효과) · 덩이의 unlit (꺼진 등잔) · len.dawn.until (새벽)
         cut 의 hour (시계를 그 시로) · coach(f) (화면 아래 안내 한 줄 — main.js 의 coachText 가 먼저 묻습니다)
         act 의 mid (고리가 반쯤 찼을 때 깃발 · 끊김) · scene · 사람의 rename (이름표 바꾸기) · play 의 still (넘길 수 없는 띠)
         할 일의 times (같은 대상에 여러 번 길게 누르기) · 덩이의 escort (함께 걷는 사람들) · pen (그날 걸을 수 있는 칸)
         사람의 flat (바닥에 편 것) · thru (그려지지만 막지 않는 것) — main.js 의 bodiless
         사람의 moves (일이 벌어질 때마다 다른 길로 걷기) · 줄의 look:'사람 id' (그 사람이 멈춰 서서 나를 본다 — 1.5초)
         덩이의 sitAt (그 자리에 서면 바닥에 앉습니다) · 할 일의 tears (눈물로 흐려진 화면)
         카드가 떠 있거나 줄을 서 있으면 새 장면 · 장면 넘김을 열지 않습니다 (Quest.queued)
   ══════════════════════════════════════════ */
(() => {
  'use strict';
  const NS = window.JR = window.JR || {};
  const W = NS.World, Q = NS.Quest, TILE = NS.Assets.TILE;
  const Game = () => NS.Game;                    // main.js 가 나중에 엽니다

  const stories = {};

  /* ══════════════════════════════════════════
     등록
     ══════════════════════════════════════════ */
  function add(id, def) {
    stories[id] = def;
    const own = new Set();
    for (const k in def.people || {}) for (const p of def.people[k]) own.add(p.id);
    for (const k in def.spots || {}) for (const p of def.spots[k]) own.add(p.id);
    const ns = v => (typeof v === 'string' && own.has(v)) ? `${id}.${v}` : v;

    for (const k in def.people || {}) {
      const M = W.MAPS[k];
      if (!M) { console.warn(`[story] ${id}: 없는 장소 ${k}`); continue; }
      for (const p of def.people[k]) M.npcs.push(person(id, p, ns));
    }
    for (const k in def.spots || {}) {
      const M = W.MAPS[k];
      if (!M) { console.warn(`[story] ${id}: 없는 장소 ${k}`); continue; }
      for (const p of def.spots[k])
        M.npcs.push(person(id, Object.assign({ mode: 'idle', speed: 0, dir: 'down', ghost: true, lines: null }, p), ns));
    }
    for (const day of def.plan || []) {
      for (const k in day.escort || {}) day.escort[k] = day.escort[k].map(ns);
      for (const s of [...(day.day || []), ...(day.night || [])]) {
        if (s.npc) s.npc = ns(s.npc);
        if (s.npcs) s.npcs = s.npcs.map(ns);
        if (s.dest) s.dest = ns(s.dest);
        if (s.legs) s.legs = s.legs.map(L => Object.assign({}, L, { npc: ns(L.npc) }));
        /* 여럿을 하는 할 일은 «(1/3)» 처럼 셈을 띄웁니다 */
        if (s.npcs && s.n == null && (s.goal === 'act' || s.goal === 'tell')) s.n = s.npcs.length;
        if (s.legs && s.n == null) s.n = s.legs.length;
        if (s.times && s.n == null) s.n = s.times;       // 같은 대상에 여러 번 — «(1/3)»
      }
    }
    Q.addPlan(id, def.plan || [], { record: def.record || null, last: def.final ? def.final.last : null,
                                    rumors: def.rumors || null });
    if (def.cast && NS.Cast) NS.Cast.patch(id, def.cast);
  }

  function person(id, p, ns) {
    /* timer:0 — 처음 쉬는 시간을 난수로 정하지 않습니다(js/player.js). 이야기를 하나 더할 때마다
       앞선 회차 사람들의 난수 차례가 밀려 움직임이 달라지면, 대사 기록을 줄마다 견줄 수 없습니다 */
    const d = Object.assign({ timer: 0 }, p);
    d.id = `${id}.${p.id}`;
    if (d.who === undefined) d.who = id;
    if (d.lead) d.lead = ns(d.lead);
    if (d.story && !d.story[id] && Object.keys(d.story).every(k => /^\d+$/.test(k))) d.story = { [id]: d.story };
    return d;
  }

  /* ══════════════════════════════════════════
     자막 띠
     ══════════════════════════════════════════ */
  const el = {};
  (function mount() {
    const well = document.querySelector('.well');
    if (!well) return;
    el.root = document.createElement('div');
    el.root.className = 'scene'; el.root.id = 'scene';
    el.root.setAttribute('aria-live', 'polite');
    el.who = document.createElement('b'); el.who.className = 'scene__who';
    el.text = document.createElement('span'); el.text.className = 'scene__text';
    el.note = document.createElement('small'); el.note.className = 'scene__note';
    el.root.append(el.who, el.text, el.note);
    well.appendChild(el.root);
    /* 장면 넘김의 검은 쪽지 (cut) — 작은 머리글 · 큰 글 · 한 줄 · 넘기는 열쇠 */
    el.cut = document.createElement('div');
    el.cut.className = 'cut'; el.cut.id = 'cut';
    el.cut.setAttribute('aria-live', 'polite');
    el.cutLab = document.createElement('small'); el.cutLab.className = 'cut__lab';
    el.cutT = document.createElement('b'); el.cutT.className = 'cut__title';
    el.cutS = document.createElement('p'); el.cutS.className = 'cut__say';
    el.cutKey = document.createElement('small'); el.cutKey.className = 'cut__key';
    el.cut.append(el.cutLab, el.cutT, el.cutS, el.cutKey);
    el.cut.addEventListener('click', () => cutPress());
    well.appendChild(el.cut);
  })();

  const scene = { on: false, lines: [], i: 0, t: 0, paused: false, owner: null, ok: null, onEnd: null, onLeave: null, away: '',
                  turn: null, words: [], p: 0, lit: 0, full: true, at: 0, fullAt: 0 };     // 내 차례의 말 (아래)
  const K = s => (NS.keyText ? NS.keyText(s) : s);
  /* 한 줄이 머무는 시간 — 대사창의 혼잣말과 같은 셈(글자 수를 따라), 7초까지 */
  /* 줄의 w · t 는 { 깃발:'…', else:'…' } 로 갈라 적을 수 있습니다 (js/quest.js 의 txt) */
  const T = v => (Q.txt ? Q.txt(v) : v) || '';
  const lineDur = l => Math.min(7, 2.2 + String(T(l.t)).length * 0.06) * (l.hold || 1);

  /* o.still — SPACE 로 당겨 넘기지 못하는 띠 (롱기누스 4일차: SPACE 가 금 긋기라 아이에게 대꾸할 손이 없습니다) */
  function play(lines, o) {
    o = o || {};
    Object.assign(scene, { on: true, lines: lines || [], i: 0, paused: false, owner: o.owner || null,
                           ok: o.ok || null, onEnd: o.onEnd || null, onLeave: o.onLeave || null, still: !!o.still,
                           away: o.away || '자리를 떴다 — 돌아가면 이어집니다' });
    if (!scene.lines.length) return end();
    scene.t = lineDur(scene.lines[0]);
    showLine();
  }
  function showLine() {
    const l = scene.lines[scene.i];
    openTurn(l);
    if (l.mark) Q.mark(l.mark);
    if (l.fx || l.lock) fxRun(l.fx, l.lock);       // 번쩍임 · 흔들림 · 멈춤 (아래 «장면 효과»)
    /* «돌이켜 보시니» — 그 사람이 1.5초 멈춰 서서 나를 봅니다 (요엘의 행렬과 같은 눈길 — main.js 의 glance) */
    if (typeof l.look === 'string' && Game()) Game().glance(l.look);
    if (!el.root) return;
    const w = T(l.w);
    el.who.textContent = w;
    el.who.hidden = !w || w === '—';
    if (scene.turn) setWords(); else el.text.textContent = T(l.t);
    el.root.classList.toggle('is-say', scene.turn === 'say');
    el.root.classList.toggle('is-pray', scene.turn === 'pray');
    paintNote();
    el.root.classList.add('is-on');
    el.root.classList.toggle('is-me', !!(w && Game() && w === Game().me()));
    el.root.classList.remove('is-new'); void el.root.offsetWidth; el.root.classList.add('is-new');
  }
  function paintNote() {
    if (!el.root) return;
    el.root.classList.toggle('is-away', scene.paused);
    el.note.textContent = scene.paused ? scene.away : scene.still ? ''
      : !scene.full ? (scene.turn === 'say' ? K('SPACE 누르고 있기') : '손을 떼고')
      : scene.turn === 'pray' ? '' : K(scene.i < scene.lines.length - 1 ? 'SPACE 넘기기' : 'SPACE 닫기');
  }

  /* ── 내 차례의 말 (say) · 맡기는 말 (pray) ──
     글은 처음부터 흐리게 다 서 있어 먼저 읽을 수 있고, 손이 그것을 한 마디씩 밝힙니다.
       say   SPACE 를 누르고 있는 동안. 한 번 누르면 적어도 한 마디 — 톡톡 두드려도 됩니다. 떼면 그 자리에 머뭅니다
       pray  아무것도 누르지 않는 동안. 무엇이든 누르면 멎었다가 천천히 흐려집니다
     다 밝아지면 «톡» 하고, 읽을 만큼 선 뒤 넘어갑니다(say 는 SPACE 로 당길 수 있습니다). 두 마디가 안 되는 말은 글자로 나눕니다 («마리아야») */
  const SAY_T = n => Math.min(1.6, Math.max(0.8, 0.5 + n * 0.09));      // 다 밝아지기까지 누르고 있는 시간(초)
  const PRAY_T = n => Math.min(7, Math.max(2.6, n * 0.36));
  function openTurn(l) {
    const turn = l.say ? 'say' : l.pray ? 'pray' : null, t = turn ? String(T(l.t)) : '';
    const words = turn ? t.split(/\s+/).filter(Boolean) : [];
    Object.assign(scene, { turn, p: 0, lit: 0, full: !turn, at: 0, fullAt: 0, words: words.length < 3 ? [...t.replace(/\s+/g, '')] : words });
  }
  function setWords() {
    el.text.textContent = '';
    let rest = String(T(scene.lines[scene.i].t));
    scene.words.forEach((w, i) => {
      const k = rest.indexOf(w), b = document.createElement('span');
      if (k > 0) el.text.append(rest.slice(0, k));                     // 사이의 빈칸은 그대로 — 글(textContent)은 본문과 같습니다
      b.className = 'w'; b.textContent = w;
      el.text.append(b); rest = rest.slice(k + w.length);
    });
    if (rest) el.text.append(rest);
  }
  function lightWords() {
    const n = Math.floor(scene.p + 1e-6);
    if (n === scene.lit) return;
    scene.lit = n;
    if (el.root) el.text.querySelectorAll('.w').forEach((b, i) => b.classList.toggle('is-lit', i < n));
  }
  function turnTick(dt) {
    const g = Game(), l = scene.lines[scene.i], n = scene.words.length, say = scene.turn === 'say';
    const all = l.sec || (say ? SAY_T(n) : PRAY_T(n));
    if (say ? g.held('Space') : !g.hands()) scene.p = Math.min(n, scene.p + dt * n / all);
    else if (!say) scene.p = Math.max(0, scene.p - dt * n / all * 0.6);
    lightWords();
    if (scene.p < n - 1e-6) return;
    scene.full = true; scene.fullAt = scene.at;
    scene.t = Math.max(say ? 1.1 : 1.5, lineDur(l) - scene.at);
    if (NS.Audio && NS.Audio.tok) NS.Audio.tok();
    paintNote();
    if (l.said) Q.mark(l.said);
  }
  function next() {
    scene.i++;
    if (scene.i >= scene.lines.length) return end();
    scene.t = lineDur(scene.lines[scene.i]);
    showLine();
  }
  function end() {
    const f = scene.onEnd;
    stop();
    if (f) f();
  }
  function stop() {
    Object.assign(scene, { on: false, lines: [], i: 0, owner: null, ok: null, onEnd: null, onLeave: null, paused: false, still: false,
                           turn: null, words: [], p: 0, lit: 0, full: true });
    if (el.root) el.root.classList.remove('is-on', 'is-away', 'is-me', 'is-say', 'is-pray');
  }
  function tickScene(dt, free) {
    if (!scene.on) return;
    const ok = scene.ok ? scene.ok() : true;
    if (!ok) {
      if (!scene.paused) { scene.paused = true; paintNote(); if (scene.onLeave) scene.onLeave(); }
      return;
    }
    if (scene.paused) { scene.paused = false; paintNote(); }
    if (!free) return;                           // 대사창 · 카드 · 작은 판이 떠 있는 동안은 기다립니다
    scene.at += dt;
    if (!scene.full) return turnTick(dt);
    scene.t -= dt;
    if (scene.t <= 0) next();
  }
  /* SPACE — 흐르는 띠는 한 줄 당겨 넘깁니다. 멈춘 띠(자리를 떴다)는 여느 SPACE 에 양보합니다 */
  function pull() {
    if (!scene.on || scene.paused || scene.still) return false;
    const g = Game();
    if (g && g.locked()) return true;            // 효과로 멎은 동안은 넘기지 않습니다 («내가 그니라» 를 건너뛰지 않게)
    if (!scene.full) {                           // 내 차례의 말 — 한 번 누름이 적어도 한 마디
      if (scene.turn === 'say') { scene.p = Math.min(scene.words.length, Math.floor(scene.p + 1e-6) + 1); lightWords(); }
      return true;
    }
    if (scene.turn === 'pray') return true;      // 맡긴 말은 저절로 지나갑니다
    if (scene.turn && scene.at - scene.fullAt < 0.3) return true;   // 막 다 밝아진 참의 덤 누름
    next();
    return true;
  }

  /* 지금 SPACE 를 누르면 말 걸기가 아니라 이 틀이 가져가는가 — 쪽지 · 고리 · 흐르는 띠 · 그 이야기의 손짓(grab).
     그동안 main.js 는 곁의 사람과 물건 위에 «…» · «?» 를 띄우지 않습니다 — 눌러도 말이 걸리지 않는데 걸린다고 알리면 안 되니까요 */
  const grabbers = [];
  const grabs = () => !!(cut.s || act.n || (scene.on && !scene.paused && !scene.still) || grabbers.some(f => f()));
  /* 쪽지 넘기기 다음으로 먼저 묻는 손 — 여느 SPACE 의 뜻이 통째로 다른 이야기 (예수의 «보기»). 참이면 길게 누르기도 띠도 건너뜁니다 */
  const firsts = [];
  /* «살펴보기» 단추가 밝아지는 까닭 — 고리 말고도 (내 차례의 말 · 볼 사람) */
  const glows = [];
  const glowing = () => (scene.on && !scene.paused && scene.turn === 'say' && !scene.full) || glows.some(f => f());

  /* ══════════════════════════════════════════
     과제 — post · listen · decide
     ══════════════════════════════════════════ */
  const done = new Set();                        // 자막 띠가 끝까지 흐른 할 일 (그날만)
  const npcOf = id => { const g = Game(); return g ? g.live().find(n => n.id === id) || null : null; };
  function within(s, r) {
    const g = Game();
    if (!g || g.map() !== s.at) return false;
    const n = npcOf(s.npc);
    return !!n && g.distTo(n) <= r * TILE;
  }
  const RANGE = { post: 1, listen: 3.5 };
  /* 카드가 떠 있거나 줄을 서 있으면 새 장면 · 장면 넘김을 열지 않습니다 — 해 질 녘 카드가 먼저, 그다음 장면 */
  const calm = () => !(Q.queued && Q.queued());
  const inRange = s => within(s, s.r || RANGE[s.goal] || 2);

  for (const kind of ['post', 'listen'])
    Q.addGoal(kind, {
      met: s => done.has(s),
      prog: s => (done.has(s) ? 1 : 0),
      /* 곁에 서서 띠가 흐르는 동안은 ▼ 를 걷습니다 — 서 있는 자리 위에서 깜박이면 글이 가려집니다 */
      targets: s => (scene.owner === s && !scene.paused ? [] : [{ map: s.at, npc: s.npc }])
    });
  Q.addGoal('decide', { met: () => true, prog: () => 1, targets: () => [] });

  function goalTick() {
    const s = Q.step();
    if (!s || (s.goal !== 'post' && s.goal !== 'listen') || done.has(s) || scene.owner === s) return;
    if (scene.on || !inRange(s) || !calm()) return;   // 처음으로 곁에 섰을 때 띠가 시작됩니다
    play(s.scene, {
      owner: s,
      ok: () => inRange(s),
      away: s.goal === 'post' ? (s.away || '자리를 떴다 — 돌아가면 이어집니다') : (s.away || '멀어서 들리지 않는다 — 다가가면 이어집니다'),
      onEnd: () => done.add(s),
      onLeave: () => {
        if (s.goal !== 'post') return;
        Q.rec('left', 1);                        // 자리를 뜬 횟수 — 기록에 남습니다
        const g = Game();
        if (g && s.leave) g.toast(null, s.leave);
      }
    });
  }

  /* ══════════════════════════════════════════
     장면만 흐르는 할 일 (scene) — 차례가 오면(at 이 있으면 그 장소에서) 곧바로 띠가 흐르고, 다 흐르면 끝.
     닛시 11일차 새벽 — 몸이 움직이지 않는 동안 목소리만 들립니다 (줄에 lock 을 달아 발을 묶습니다)
     ══════════════════════════════════════════ */
  Q.addGoal('scene', { met: s => done.has(s), prog: s => (done.has(s) ? 1 : 0), targets: () => [] });
  function sceneTick(free) {
    const s = Q.step(), g = Game();
    if (!free || !s || s.goal !== 'scene' || done.has(s) || scene.owner === s || scene.on || cut.s || !calm()) return;
    if (s.at && (!g || g.map() !== s.at)) return;
    play(s.scene, { owner: s, onEnd: () => done.add(s) });
  }

  /* ══════════════════════════════════════════
     사람 찾기 — 자리를 뜬(off) 사람까지. 행진 끝에서 사라진 표적도 «닿았다» 를 읽어야 하니까요
     ══════════════════════════════════════════ */
  const npcAt = (map, id) => { const w = W.get(map); return w ? w.npcs.find(n => n.id === id) || null : null; };
  function findNpc(id) {
    for (const k in W.worlds) { const n = W.worlds[k].npcs.find(x => x.id === id); if (n) return { map: k, n }; }
    return null;
  }
  /* 이 틀이 사람에게 붙인 상태(stall · hushed · tied · lightR) — 새 날 · 새 회차에 걷습니다.
     main.js 의 resetPeople 은 자리와 행진만 되돌립니다 */
  const touched = new Set();
  function touch(n) {
    if (!touched.has(n)) { touched.add(n); n.lightR0 = n.lightR == null ? null : n.lightR; }
    return n;
  }
  function untouch() {
    for (const n of touched) {
      n.stall = false; n.hushed = false; n.lightR = n.lightR0;
      if (n.was) { Object.assign(n, n.was); n.was = null; n.moveAt = null; }
      if (n.tiedBy) { n.tied = false; n.tiedBy = false; }
    }
    touched.clear();
  }

  /* ══════════════════════════════════════════
     여럿에게 말하기 (tell) — npcs 가운데 n 사람(기본 모두)에게 말을 걸면 끝. 장소가 달라도 됩니다.
     사람마다 할 말은 그 사람의 story 에 깃발로 갈라 적습니다 (닛시 11일차 — 요엘 · 아삽 · 롱기누스)
     ══════════════════════════════════════════ */
  const tellLeft = (s, api) => (s.npcs || []).filter(id => !api.talked(id));
  Q.addGoal('tell', {
    met: (s, api) => (s.npcs || []).length - tellLeft(s, api).length >= (s.n || (s.npcs || []).length),
    prog: (s, api) => (s.npcs || []).length - tellLeft(s, api).length,
    targets: (s, api) => tellLeft(s, api).map(id => { const f = findNpc(id); return f ? { map: f.map, npc: id } : null; }).filter(Boolean)
  });

  /* ══════════════════════════════════════════
     길게 누르기 (act) — 대상 앞에서 SPACE 를 누르고 있으면 고리가 차오르고, 다 차면 일이 됩니다.
     키를 누른 순간이 아니라 «누르고 있음» 을 읽습니다. 손을 떼면 고리가 천천히 빠집니다
     (휴대폰에서 엄지가 미끄러져도 처음부터가 아니게). 한 번에 1.5초를 넘기지 않습니다.
       할 일 { goal:'act', at, npc | npcs, n(그 가운데 몇, 기본 모두), hold(초) }
       대상(사람 · 자리)의 act:{ mark, say, lit:[장소, c, r], lightR, label, scene, mid }
         mark   다 찼을 때 세우는 깃발 (사람을 들이고 내보냅니다 — after · goneAfter)
         say    그때 띄우는 혼잣말 쪽지      lit  불을 붙일 등잔 (덩이의 unlit)
         lightR 그 사람(모닥불)의 불빛 반지름을 이만큼으로 되살립니다 (닛시 10일차 밤 경비)
         marks  [ … ] times 로 거듭 누를 때 차례마다 세우는 깃발 (그물이 한 번에 한 걸음씩 뭍으로 올라옵니다)
         go     [c, r, 보는 쪽] 다 찼을 때 내가 그 칸으로 옮겨 섭니다 (배에서 뛰어내리기)
         label  고리 곁 글 (없으면 그 대상의 이름 — 이름표가 바뀌면 고리 곁 글도 따라 바뀝니다)
         scene  다 찼을 때 흘릴 자막 띠 (제비를 뽑자 들려오는 말 · 창 뒤의 말씀).
                그 띠가 흐르는 동안은 다음 고리가 차지 않고, 할 일도 띠가 다 흐른 뒤에 끝납니다
         mid    고리가 at(0~1)만큼 찼을 때 한 번 — { at, mark, say, hour, stop }
                mark 깃발 (이름표 바꾸기 rename 이 이것을 봅니다) · hour 낮의 시계를 그 시로(js/clock.js 의 jump) ·
                stop 이면 거기서 끊기고 그 대상은 끝난 것으로 셉니다 (셋째 제비 — 어둠이 내려 끊깁니다)
       끝낸 대상은 할 일마다 따로 셉니다 — 같은 모닥불을 경(更)마다 다시 살릴 수 있게
       할 일에 times:3 을 달면 한 대상을 세 번 눌러야 끝납니다. 그때 대상의 label · say 는 차례마다 한 칸씩 [ … ] 로 적습니다
         (빌라도의 패 — 히브리 · 로마 · 헬라 말). 지금 몇 번째인지는 peek().turn
       할 일에 till:'깃발' 을 달면 그 일이 벌어질 때까지 몇 번이든 누를 수 있고, 그동안 시계는 빨리 갑니다 (어둠 속 대야 — 제9시까지)
       할 일에 rec:'이름' 을 달면 다 채울 때마다 그 숫자가 하나 오르고 (손을 씻은 횟수), pass:초 를 달면 그만큼 시계가 갑니다
     ══════════════════════════════════════════ */
  const ACT_REACH = 46, ACT_DRAIN = 0.4;
  const act = { fill: 0, n: null, last: null, done: new Map(), mid: new Set(), turn: new Map() };   // 할 일 → 끝낸 대상 id · 중간 깃발을 낸 대상 · 할 일 → 누른 번수(times)
  const ACT_SAY = {};                            // act 가 흘리는 자막 띠의 임자 — 이 띠가 흐르는 동안은 다음 고리를 채우지 않습니다
  const actSaying = () => scene.on && scene.owner === ACT_SAY;
  const actAll = s => s.npcs || (s.npc ? [s.npc] : []);
  const actGot = s => act.done.get(s) || new Set();
  const actNeed = s => (s.till ? Infinity : s.times ? 1 : s.n || actAll(s).length);
  const actTurn = s => act.turn.get(s) || 0;
  const actPart = (s, v) => (Array.isArray(v) ? v[Math.min(v.length - 1, actTurn(s))] : v);   // 차례마다 다른 글
  const actLeft = s => (actGot(s).size >= actNeed(s) ? [] : actAll(s).filter(id => !actGot(s).has(id)));
  Q.addGoal('act', {
    /* 다 채웠어도 그 일이 부른 말(act.scene)이 흐르는 동안은 끝나지 않습니다 — 혼잣말(say)이 말씀보다 먼저 뜨지 않게 */
    met: s => (s.till ? Q.flag(s.till) : actGot(s).size >= actNeed(s)) && !actSaying(),
    prog: s => (s.times ? actTurn(s) : actGot(s).size),
    /* 손이 닿는 대상 위에는 ▼ 대신 고리가 뜹니다 */
    targets: s => actLeft(s).filter(id => !(act.n && act.n.id === id)).map(id => ({ map: s.at, npc: id }))
  });
  function actNear(s) {
    const g = Game();
    if (!g || g.map() !== s.at || actSaying()) return null;
    let best = null, bd = ACT_REACH;
    for (const id of actLeft(s)) {
      const n = npcOf(id);
      if (!n) continue;
      const d = g.distTo(n);
      if (d <= bd) { bd = d; best = n; }
    }
    return best;
  }
  function actTick(dt, free) {
    const s = Q.step(), g = Game();
    const n = s && s.goal === 'act' && free && !scene.paused ? actNear(s) : null;
    act.n = n;
    if (!n) { act.fill = Math.max(0, act.fill - ACT_DRAIN * dt); return; }
    if (n !== act.last) { act.last = n; act.fill = 0; }   // 다른 대상으로 옮기면 처음부터
    if (g.held('Space')) act.fill = Math.min(1, act.fill + dt / Math.min(1.5, s.hold || 1.5));
    else act.fill = Math.max(0, act.fill - ACT_DRAIN * dt);
    const m = n.act && n.act.mid;
    if (m && act.fill >= (m.at || 0.5) && !act.mid.has(n.id)) {
      act.mid.add(n.id);
      if (m.mark) Q.mark(m.mark);
      if (m.say) g.toast(null, m.say);
      if (m.hour != null && NS.Clock && NS.Clock.jump) NS.Clock.jump(m.hour);
      if (m.stop) { actDone(s, n, true); return; }
    }
    if (act.fill >= 1) actDone(s, n);
  }
  /* cut — 중간에서 끊겼다(mid.stop): 그 대상은 끝난 것으로 세되, 다 찼을 때의 말(say · scene)은 건너뜁니다 */
  function actDone(s, n, cut) {
    const g = Game(), a = n.act || {};
    const say = Q.txt(actPart(s, a.say)), step = a.marks && a.marks[actTurn(s)];
    act.fill = 0; act.last = null; act.n = null;
    if (!cut && NS.Audio && NS.Audio.tok) NS.Audio.tok();     // 고리가 다 찼다 — 나무를 두드리는 «톡» (손맛 J6)
    if (step && !cut) Q.mark(step);
    if (s.rec && !cut) Q.rec(s.rec, 1);
    if (s.pass && NS.Clock && NS.Clock.push) NS.Clock.push(s.pass);
    if (s.times || s.till) {
      act.turn.set(s, actTurn(s) + 1);
      if (s.till || actTurn(s) < s.times) {      // 아직 남았다 — 손을 떼지 않으면 그대로 다음 것으로 이어집니다
        if (NS.Audio) NS.Audio.play('quest', 0.35);
        if (say) g.toast(null, say, null, true);
        Q.on('act', n.id);
        return;
      }
    }
    if (!act.done.has(s)) act.done.set(s, new Set());
    act.done.get(s).add(n.id);
    if (a.lit) { const o = g.objAt(a.lit[0], a.lit[1], a.lit[2]); if (o) o.unlit = false; }
    if (a.lightR != null) { touch(n); n.lightR = a.lightR; }
    if (NS.Audio) NS.Audio.play(cut ? 'door' : 'quest', 0.5);
    if (say && !cut) g.toast(null, say, null, !!s.times);
    if (a.go && !cut) g.place([a.go[0], a.go[1]], a.go[2]);
    if (a.scene && !cut && !scene.on) play(a.scene, { owner: ACT_SAY });
    if (a.mark) Q.mark(a.mark); else Q.on('act', n.id);
  }
  /* 아래 안내 한 줄 (main.js 의 coachText) — 처음 하는 사람에게 «말 걸기» 대신 이 자리의 손짓을 알립니다.
     이야기는 coach(f) 로 더합니다: f(SP) 가 글을 돌려주면 그 글, null 이면 다음 차례 */
  const coaches = [];
  function coachLine(SP) {
    if (act.n) return `${SP} 를 누르고 있기 — 고리가 다 차면 됩니다`;
    for (const f of coaches) { const t = f(SP); if (t != null) return t; }
    return null;
  }
  /* SPACE 를 누른 그 순간 — 손 닿는 곳에 대상이 있으면 말 걸기 대신 고리를 채우기 시작합니다 */
  function actPress() { const s = Q.step(); return !!(s && s.goal === 'act' && actNear(s)); }
  function actDraw(ctx, ox, oy) {
    const n = act.n;
    if (!n) return;
    const cx = Math.round(n.x + n.w / 2 - ox), cy = Math.round(n.y - oy - (n.ghost ? 8 : 34));
    const lab = K((actPart(Q.step() || {}, n.act && n.act.label) || n.name || '') + ' — SPACE 길게');
    ctx.save();
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(10,14,11,.8)';
    ctx.beginPath(); ctx.arc(cx, cy, 9, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#E3C273';
    ctx.beginPath(); ctx.arc(cx, cy, 9, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.02, act.fill)); ctx.stroke();
    ctx.font = '600 9px "IBM Plex Sans KR", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const w = Math.ceil(ctx.measureText(lab).width) + 10;
    /* 왼쪽 위 «할 일» 띠 밑에 깔리면 — 띠 오른쪽으로 비키고, 너무 멀어지면 고리 아래에 적습니다 */
    let lx = cx, ly = cy - 20;
    const H = Game().strip(), over = H && ly - 7 < H.b && lx - w / 2 < H.r + 4 ? H.r + 4 + w / 2 - lx : 0;
    if (over > 0 && over <= 80) lx += over;
    else if (over > 80) ly = cy + 20;
    const vw = ctx.canvas.width / (ctx.getTransform().a || 1);
    lx = Math.round(Math.max(w / 2 + 3, Math.min(vw - w / 2 - 3, lx)));
    ctx.fillStyle = 'rgba(10,14,11,.86)';
    ctx.fillRect(lx - w / 2, ly - 7, w, 13);
    ctx.fillStyle = '#ECEEE8';
    ctx.fillText(lab, lx, ly);
    ctx.restore();
  }

  /* ══════════════════════════════════════════
     작은 판 (mini) — 차례가 오면 곧바로 그 판이 펼쳐집니다 (롱기누스의 «보고서 쓰기» — js/mini.js 의 Mini.add).
       할 일 { goal:'mini', mini:'판 이름', opts:{ … } } — 판을 다 마치면 끝. 판은 opts 에 { day, step } 을 더 받습니다.
       도중에 닫으면(ESC) 3초 뒤 다시 펼칩니다 — 하루를 닫으려면 써야 하는 판이니까요
     ══════════════════════════════════════════ */
  const miniDone = new Set();
  const mini = { s: null, wait: 0 };
  Q.addGoal('mini', { met: s => miniDone.has(s), prog: s => (miniDone.has(s) ? 1 : 0), targets: () => [] });
  function miniTick(dt, free) {
    const s = Q.step(), g = Game();
    if (!g || !g.openMini || !s || s.goal !== 'mini' || miniDone.has(s)) { mini.s = null; return; }
    if (g.miniOpen()) return;
    if (mini.s === s && (mini.wait -= dt) > 0) return;    // 한 번 펼쳤다가 닫았다 — 잠깐 쉬었다가
    if (!free || scene.on || cut.s || !calm()) return;
    mini.s = s; mini.wait = 3;
    g.openMini(s.mini, Object.assign({}, s.opts || {}, { day: Q.dayNo(), step: s }), () => { miniDone.add(s); });
  }

  /* ══════════════════════════════════════════
     이름표 바꾸기 (rename) — 사람의 rename:{ after:'깃발', to:'…' }. 그 일이 벌어지면 머리 위 이름표가 바뀝니다
     (롱기누스 9일차: 창의 고리가 반쯤 찼을 때 «감시 대상» → «나사렛 예수»). 새 회차는 처음 이름(name0)으로
     ══════════════════════════════════════════ */
  function renameTick() {
    const g = Game(), w = g && g.world();
    if (!w) return;
    for (const n of w.npcs) {
      if (!n.rename) continue;
      const want = Q.flag(n.rename.after) ? n.rename.to : n.name0;
      if (n.name !== want) n.name = want;
    }
  }

  /* ══════════════════════════════════════════
     따라가기 (tail) — 걸어가는 사람을 far 칸 안에서 따라갑니다. 지도 한 장 안의 한 구간이 단위이고,
     한 과제는 두 구간까지(legs) — 표적이 길목에서 자리를 뜨면(vanish), 내가 길목을 넘어 다음 지도의 다음 표적을 따릅니다.
     표적(mode:'march' · trigger)은 내가 far 안에 있을 때만 걷고, 멀어지면 그 자리에 서서 기다립니다(stall).
     far 를 넘어 lose 초(기본 4)가 지나면 «놓침» 이 rec.lost 에 하나 붙습니다 — 되찾으면 그대로 이어집니다.
     한 번은 곁에 섰던 뒤부터 셉니다 — 할 일을 막 받고 걸어가는 사이를 «놓쳤다» 로 적지 않게.
     마지막 표적이 길 끝에 닿으면 끝. 표적을 lead 로 따르는 사람들도 같이 서고 같이 걷습니다.
       할 일 { goal:'tail', at, npc | legs:[{ at, npc }, …], far(칸, 기본 5), lose(초), lost:'놓쳤을 때 혼잣말',
               ring, min, seen:'들켰을 때 혼잣말', scene }
       ring   바닥에 동그라미를 그립니다 — far 는 금빛(이 안에 있어야 한다), min 을 달면 푸른빛(이 밖에 있어야 한다).
              낮에는 바닥에, 어두울 때는 어둠 위에
       min    «멀찍이 따라» (막 14:54). 이 칸 안으로 다가서면 무리가 서고 맨 뒤의 사람(표적)이 돌아섭니다 — rec.seen.
              반 칸 남짓 물러나면 다시 걷습니다. 처음부터 안에 서 있었으면 한 번 벗어난 뒤부터 셉니다
       scene  곁(far 안 · min 밖)에 있는 동안에만 흐르는 띠. 길과 띠가 둘 다 끝나야 할 일이 끝납니다 —
              길이 먼저 끝나면 그 사람 곁에서 마저 듣고, 표적이 자리를 떴으면(vanish) 그대로 흐릅니다
     ══════════════════════════════════════════ */
  const tail = { away: 0, told: false, seen: null, out: null, spot: false };     // seen — 이 할 일에서 한 번은 곁에 섰다 · out — 한 번은 min 밖에 있었다 · spot — 지금 들켰다
  const tailDone = new Set();
  const legsOf = s => s.legs || [{ at: s.at, npc: s.npc }];
  /* 지금 따르는 구간 — 아직 길 끝에 닿지 않은 첫 표적 */
  function legNow(s) {
    for (const L of legsOf(s)) { const n = npcAt(L.at, L.npc); if (n && !n.arrived) return { at: L.at, n }; }
    return null;
  }
  /* 지금 곁에 있어야 할 사람 — 걷는 표적, 다 걸었으면 길 끝에 선 마지막 표적 (자리를 떴으면 없음) */
  function tailHead(s) {
    const L = legNow(s);
    if (L) return L;
    const z = legsOf(s)[legsOf(s).length - 1], n = npcAt(z.at, z.npc);
    return n && !n.off ? { at: z.at, n } : null;
  }
  const tailGap = L => { const g = Game(); return g && g.map() === L.at && !L.n.off ? g.distTo(L.n) / TILE : Infinity; };
  function beside(s) {                             // 띠가 흐르는 자리인가
    const L = tailHead(s);
    if (!L) return true;
    const d = tailGap(L);
    return d <= (s.far || 5) && !(s.min && d < s.min);
  }
  Q.addGoal('tail', {
    met: s => tailDone.has(s),
    prog: s => legsOf(s).filter(L => { const n = npcAt(L.at, L.npc); return n && n.arrived; }).length,
    at: s => { const L = tailHead(s); return L ? L.at : null; },      // 지금 구간의 장소 — 길 안내가 첫 장소만 가리키고 있지 않게
    targets: s => { const L = tailHead(s); return L && !L.n.off && !(s.ring && scene.owner === s && !scene.paused) ? [{ map: L.at, npc: L.n.id }] : []; }
  });
  function tailTick(dt, free) {
    const s = Q.step(), g = Game();
    if (!s || s.goal !== 'tail' || !g || tailDone.has(s)) { tail.away = 0; tail.told = false; tail.spot = false; return; }
    /* 곁에서만 들리는 말 */
    if (s.scene && !done.has(s) && scene.owner !== s && !scene.on && free && calm() && beside(s))
      play(s.scene, { owner: s, ok: () => beside(s), onEnd: () => done.add(s),
                      away: s.away || (s.min ? '들켰다 — 물러나면 다시 걷습니다' : '멀어서 들리지 않는다 — 다가가면 이어집니다') });
    const L = legNow(s);
    if (!L) {                                    // 마지막 표적까지 길 끝에 닿았다
      for (const leg of legsOf(s)) for (const x of W.get(leg.at).npcs) if (x.id === leg.npc || x.lead === leg.npc) x.stall = false;
      tail.spot = false;
      if (s.scene && !done.has(s)) return;       // 아직 하시는 말씀이 남았다
      tailDone.add(s);
      Q.on('tail', s.npc || null);
      return;
    }
    const n = L.n;
    const crew = W.get(L.at).npcs.filter(x => x === n || x.lead === n.id);
    const here = g.map() === L.at;
    const gap = tailGap(L), near = gap <= (s.far || 5);
    if (s.min && here && !n.off && free) {
      if (gap >= s.min) tail.out = s;
      if (!tail.spot && gap < s.min && tail.out === s) {          // 다가섰다 — 뒤의 횃불이 돌아선다
        tail.spot = true;
        Q.rec('seen', 1);
        if (NS.Audio) NS.Audio.play('door', 0.5);
        if (s.seen) g.toast(null, Q.txt(s.seen), null, true);
      } else if (tail.spot && gap >= s.min + 0.6) tail.spot = false;
    }
    for (const x of crew) { touch(x); x.go = true; x.stall = !(near && free) || tail.spot; }
    if (tail.spot) n.dir = faceMe(n);
    if (near) tail.seen = s;
    if (!here || near || tail.seen !== s) { tail.away = 0; tail.told = false; return; }
    tail.away += dt;
    if (!tail.told && tail.away > (s.lose || 4)) {
      tail.told = true;
      Q.rec('lost', 1);                          // «놓침» — 하루를 막지 않고 기록에만 남습니다
      if (s.lost) g.toast(null, s.lost);
    }
  }
  function faceMe(n) {                             // 그 사람이 나를 보는 쪽
    const p = Game().player, dx = (p.x + p.w / 2) - (n.x + n.w / 2), dy = (p.y + p.h / 2) - (n.y + n.h / 2);
    return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
  }
  /* 따라가는 둘레 — 낮에는 바닥에(onFloor), 어두울 때는 어둠 위에(onDraw). 가만히 있어도 점선이 천천히 돕니다 */
  function ringDraw(ctx, ox, oy, t, over) {
    const s = Q.step(), g = Game();
    if (!g || !s || s.goal !== 'tail' || !s.ring || tailDone.has(s)) return;
    if (!!(NS.Clock && NS.Clock.dark() > 0.3) !== over) return;
    const L = tailHead(s);
    if (!L || L.n.off || g.map() !== L.at) return;
    const cx = L.n.x + L.n.w / 2 - ox, cy = L.n.y + L.n.h / 2 - oy, d = tailGap(L);
    const one = (r, rgb, ok) => {
      ctx.save();
      ctx.lineWidth = 2; ctx.setLineDash([7, 6]); ctx.lineDashOffset = -t * 9;
      ctx.strokeStyle = `rgba(${rgb},${ok ? 0.9 : 0.45})`;
      ctx.beginPath(); ctx.arc(cx, cy, r * TILE, 0, 6.2832);
      if (ok && !over) { ctx.fillStyle = `rgba(${rgb},.07)`; ctx.fill(); }
      ctx.stroke();
      ctx.restore();
    };
    if (s.min) one(s.min, tail.spot ? '224,102,90' : '128,176,226', true);
    else one(s.far || 5, '242,200,107', d <= (s.far || 5));
  }

  /* ══════════════════════════════════════════
     칸까지 가기 (reach) — 자리(npc) 곁 r 칸(기본 1.2) 안에 닿으면 끝. 서서 기다릴 것이 없습니다
     (앞뜰로 나간다 · 내가 먼저 들어간다). scene 을 달면 가는 동안 띠가 흐르고, 둘 다 끝나야 끝납니다
       할 일 { goal:'reach', at, npc(자리), r, scene }
     ══════════════════════════════════════════ */
  const reached = new Set();
  Q.addGoal('reach', {
    met: s => reached.has(s) && (!s.scene || done.has(s)),
    prog: s => (reached.has(s) ? 1 : 0),
    targets: s => (reached.has(s) ? [] : [{ map: s.at, npc: s.npc }])
  });
  function reachTick(free) {
    const s = Q.step();
    if (!s || s.goal !== 'reach' || !free) return;
    if (s.scene && !done.has(s) && scene.owner !== s && !scene.on && calm()) play(s.scene, { owner: s, onEnd: () => done.add(s) });
    if (!reached.has(s) && within(s, s.r || 1.2)) { reached.add(s); Q.on('reach', s.npc); }
  }

  /* ══════════════════════════════════════════
     일이 벌어질 때마다 다른 길로 (moves) — 사람의 moves:[{ on:'깃발', path:[[c, r], …], dir, speed, vanish }, …].
     깃발이 설 때마다 지금 선 자리에서 그 길을 걷고, 길 끝에서 dir 쪽을 봅니다 (한 사람씩 발을 씻기며 다가오시는 그분).
     vanish 를 단 길은 끝에서 자리를 뜹니다 (돌을 굴려 놓고 돌아가는 두 사람).
     여러 깃발이 함께 서 있으면 맨 나중 것. sit 을 단 사람은 걷는 동안에만 일어섭니다
     ══════════════════════════════════════════ */
  function movesTick() {
    const g = Game(), w = g && g.world();
    if (!w) return;
    for (const n of w.npcs) {
      if (!n.moves || n.off) continue;
      let k = -1;
      n.moves.forEach((m, i) => { if (Q.flag(m.on)) k = i; });
      if (k >= 0 && n.moveAt !== k) {
        const m = n.moves[k];
        touch(n);
        if (!n.was) n.was = { mode: n.mode, path: n.path, speed: n.speed, vanish: n.vanish };
        n.vanish = !!(m.vanish || n.was.vanish);
        Object.assign(n, { moveAt: k, mode: 'march', go: true, arrived: false, pathIdx: 0, stuckT: 0, speed: m.speed || n.was.speed || 40,
                           path: m.path.map(([c, r]) => ({ x: c * TILE + (TILE - n.w) / 2, y: r * TILE + TILE - n.h - 6 })) });
      }
      if (k >= 0 && n.arrived && n.moves[k].dir) n.dir = n.moves[k].dir;
    }
  }

  /* 앉는 자리 (덩이의 sitAt:{ 장소:[c, r] }) — 그 칸에 서서 발을 멈추면 바닥에 앉습니다 (다락방의 내 자리).
     눈물 (할 일의 tears) — 그 할 일이 떠 있는 동안 화면이 젖어 흐려집니다 */
  const cvEl = document.getElementById('screen');
  let wetEyes = false;
  function bodyTick() {
    const g = Game(), P = Q.plan(), s = Q.step(), at = g && P && P.sitAt && P.sitAt[g.map()], p = g && g.player;
    if (p) p.sit = !!(at && Math.hypot(p.x + p.w / 2 - (at[0] + 0.5) * TILE, p.y + p.h / 2 - ((at[1] + 1) * TILE - 12)) < 20);
    const cry = !!(s && s.tears);
    if (cry !== wetEyes && cvEl) { wetEyes = cry; cvEl.classList.toggle('is-tears', cry); }
  }

  /* ══════════════════════════════════════════
     데리고 가기 (follow) — 사람이 내 뒤 한 칸 반을 따라 걷습니다(결박된 사람 · 창 든 열).
     내가 지나온 자리를 밟아 오므로 벽에 걸리지 않습니다. 그동안 그 사람은 제 발로 걷지 않습니다(tied).
     dest(자리) 곁 r 칸(기본 1.2) 안에 닿고, scene 이 있으면 그 띠도 다 흐르면 끝.
     길목을 넘어 함께 옮겨지지는 않습니다 — 닛시의 «끌고 간다» 는 장면 넘김(cut)으로 자리를 옮깁니다.
       할 일 { goal:'follow', at, npc(따라오는 사람), dest(자리), r, scene }
     ══════════════════════════════════════════ */
  const trail = [];
  const FOLLOW_GAP = 1.5 * TILE;
  const followDone = new Set();
  function followAt(s) {
    const g = Game(), d = s.dest ? npcOf(s.dest) : null;
    return !!(g && d && g.map() === s.at && g.distTo(d) <= (s.r || 1.2) * TILE);
  }
  Q.addGoal('follow', {
    met: s => followDone.has(s),
    prog: s => (followDone.has(s) ? 1 : 0),
    targets: s => (s.dest ? [{ map: s.at, npc: s.dest }] : [])
  });
  function followTick(dt) {
    const s = Q.step(), g = Game();
    const n = s && s.goal === 'follow' && !followDone.has(s) && g && g.map() === s.at ? npcOf(s.npc) : null;
    if (!n) { trail.length = 0; return; }
    touch(n); n.tied = true; n.tiedBy = true;
    if (s.scene && !done.has(s) && scene.owner !== s && !scene.on && calm())
      play(s.scene, { owner: s, onEnd: () => done.add(s) });
    if (followAt(s) && (!s.scene || done.has(s))) {
      followDone.add(s);
      n.moving = false; n.animT = 0; n.frame = 0;
      trail.length = 0;
      Q.on('follow', n.id);
      return;
    }
    const p = g.player;
    const last = trail[trail.length - 1];
    if (!last || Math.hypot(p.x - last.x, p.y - last.y) > 3) trail.push({ x: p.x, y: p.y });
    if (trail.length > 400) trail.shift();
    /* 내 발자국을 거슬러 FOLLOW_GAP 만큼 뒤의 점 */
    const at = trailAt(trail, FOLLOW_GAP);
    if (!at) { n.moving = false; n.animT = 0; n.frame = 0; return; }
    const dx = at.x - n.x, dy = at.y - n.y, dist = Math.hypot(dx, dy);
    if (dist < 1) { n.moving = false; n.animT = 0; n.frame = 0; return; }
    const step = Math.min(dist, Math.max(60, dist * 6) * dt);
    n.x += dx / dist * step; n.y += dy / dist * step;
    n.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
    n.moving = true; n.animT += dt * 6; n.frame = Math.floor(n.animT) % 4;
  }

  /* ══════════════════════════════════════════
     함께 걷는 사람들 (덩이의 escort) — { 장소:[사람, 사람] }. 그 장소에 있는 동안 내 발자국을 밟아 뒤따릅니다.
     앞을 막아섰던 사람도 내가 지나가면 뒤로 붙습니다 (빌라도 4일차 — 창을 든 열). 장소를 넘으면 그곳의 사람들이 이어 걷습니다.
     해 지거나 다른 할 일(follow)에 매인 동안에는 저절로 쉽니다
     ══════════════════════════════════════════ */
  const ESC_GAP = [1.5 * TILE, 2.6 * TILE, 3.7 * TILE];
  const esc = { map: null, trail: [] };
  function trailAt(list, back) {                 // 발자국을 거슬러 back 만큼 뒤의 점
    for (let i = list.length - 1; i > 0; i--) {
      const a = list[i], b = list[i - 1], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (back <= d) { const k = back / d; return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }; }
      back -= d;
    }
    return null;
  }
  function tread(n, at, dt, slow) {              // 그 점까지 — 멀수록 빠르게
    const dx = at.x - n.x, dy = at.y - n.y, dist = Math.hypot(dx, dy);
    if (dist < 1) { n.moving = false; n.animT = 0; n.frame = 0; return; }
    const step = Math.min(dist, Math.max(slow, dist * 5) * dt);
    n.x += dx / dist * step; n.y += dy / dist * step;
    if (dist > 2) n.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
    n.moving = true; n.animT += dt * 6; n.frame = Math.floor(n.animT) % 4;
  }
  function escortTick(dt) {
    const P = Q.plan(), g = Game(), E = P && P.escort;
    if (!E || !g) { esc.map = null; esc.trail.length = 0; return; }
    if (esc.map !== g.map()) { esc.map = g.map(); esc.trail.length = 0; }
    const ids = E[esc.map];
    if (!ids) return;
    const p = g.player, last = esc.trail[esc.trail.length - 1];
    if (!last || Math.hypot(p.x - last.x, p.y - last.y) > 3) esc.trail.push({ x: p.x, y: p.y });
    if (esc.trail.length > 300) esc.trail.shift();
    ids.forEach((id, i) => {
      const n = npcOf(id), at = n && trailAt(esc.trail, ESC_GAP[i] || ESC_GAP[ESC_GAP.length - 1]);
      if (!n) return;
      if (!at) { if (n.tiedBy) { n.moving = false; n.animT = 0; n.frame = 0; } return; }
      touch(n); n.tied = true; n.tiedBy = true;
      tread(n, at, dt, 40);
    });
  }

  /* ══════════════════════════════════════════
     걸을 수 있는 칸 (덩이의 pen) — { maps:[장소, …], 장소:[c0, r0, c1, r1], say }.
     장소를 넘는 길목은 js/quest.js 의 stay 가 막고, 여기서는 그 장소 안의 칸을 지킵니다 (재판 뜰의 선 — 빌라도 9일차).
     선에 닿으면 선을 따라 미끄러지고, 왜인지 한 줄이 이따금 뜹니다
     ══════════════════════════════════════════ */
  const PEN_SAY = 5;
  let penT = 0;
  function penTick(dt) {
    if (penT > 0) penT -= dt;
    const P = Q.plan(), g = Game(), pen = P && P.pen, r = pen && g && pen[g.map()];
    if (!Array.isArray(r) || cut.s || cut.out > 0) return;
    const p = g.player;
    const x = Math.max(r[0] * TILE + 2, Math.min((r[2] + 1) * TILE - p.w - 2, p.x));
    const y = Math.max(r[1] * TILE + 2, Math.min((r[3] + 1) * TILE - p.h - 2, p.y));
    if (x === p.x && y === p.y) return;
    p.x = x; p.y = y;
    if (penT <= 0 && pen.say && !scene.on) { penT = PEN_SAY; g.toast(null, Q.txt(pen.say)); if (g.refuse) g.refuse(); }
  }

  /* ══════════════════════════════════════════
     장면 넘김 (cut) — 검은 쪽지 한 장으로 자리와 때를 옮깁니다 (겟세마네 → 대제사장 집 뜰).
     쪽지가 뜨는 동안 발이 묶이고, SPACE(0.7초 뒤부터) 또는 몇 초 뒤 저절로 넘어갑니다 — 기본 CUT_AUTO, 적힌 말이 길면 읽을 만큼 더.
       할 일 { goal:'cut', to:'장소', at:[c, r], dir, lab:'작은 머리글', name:'큰 글(장소 이름)', title, say:'한 줄',
               hour:제h시 — 넘어가며 낮의 시계도 그 시로 옮깁니다(앞으로만) }
     ══════════════════════════════════════════ */
  const CUT_AUTO = 3.2;
  const cutStay = s => Math.max(CUT_AUTO, Math.min(8, 1.4 + String(T(s.say)).length * 0.07));
  const cut = { s: null, t: 0, out: 0 };
  const cutDone = new Set();
  Q.addGoal('cut', { met: s => cutDone.has(s), prog: s => (cutDone.has(s) ? 1 : 0), targets: () => [] });
  function cutTick(dt, free) {
    const g = Game();
    if (!g) return;
    if (cut.out > 0 && (cut.out -= dt) <= 0 && el.cut) el.cut.classList.remove('is-on');
    if (cut.s) {
      cut.t += dt;
      g.lock(0.25);
      if (cut.t > cutStay(cut.s)) cutGo();
      return;
    }
    const s = Q.step();
    if (!s || s.goal !== 'cut' || cutDone.has(s) || !free || scene.on || !calm()) return;
    cut.s = s; cut.t = 0; cut.out = 0;
    g.lock(0.25);
    if (el.cut) {
      el.cutLab.textContent = s.lab || '';
      el.cutT.textContent = s.name || s.title || '';   // name — 큰 글(장소 이름). 없으면 할 일 제목
      el.cutS.textContent = T(s.say);
      el.cutKey.textContent = K('SPACE');
      el.cut.classList.add('is-on');
    }
  }
  function cutGo() {
    const s = cut.s, g = Game();
    if (!s || !g) return;
    cut.s = null;
    g.go(s.to, s.at, s.dir || 'down');
    if (s.hour != null && NS.Clock && NS.Clock.jump) NS.Clock.jump(s.hour);   // 때도 옮깁니다 (hour: 제h시)
    cut.out = 0.3;                               // 화면이 어두워진 다음에 쪽지를 걷습니다
    cutDone.add(s);
    Q.on('cut', s.to);
  }
  function cutPress() {
    if (!cut.s) return false;
    if (cut.t >= 0.7) cutGo();
    return true;
  }

  /* ══════════════════════════════════════════
     장면 효과 (fx) — 자막 띠의 줄에 fx:'flash' · 'shake' · 'quake' 와 lock:초 를 달면
     그 줄이 뜨는 순간 화면이 번쩍이거나 흔들리고, 그동안 조작이 멎습니다 («내가 그니라» · 지진)
     ══════════════════════════════════════════ */
  const fx = { flash: 0, peak: 0 };
  function fxRun(kind, lock) {
    const g = Game();
    if (!g) return;
    if (kind === 'flash' || kind === 'quake') { fx.flash = 1; fx.peak = kind === 'flash' ? 0.85 : 0.55; }
    if (kind === 'shake' || kind === 'quake') g.shake(kind === 'quake' ? 1.8 : 0.6, kind === 'quake' ? 6 : 3);
    if (lock) g.lock(lock);
    if (kind && NS.Audio) NS.Audio.play('door', 1);
  }
  function fxTick(dt) { if (fx.flash > 0) fx.flash = Math.max(0, fx.flash - dt / 1.1); }
  function fxDraw(ctx) {
    if (fx.flash <= 0) return;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = `rgba(255,252,240,${(fx.flash * fx.peak).toFixed(3)})`;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.restore();
  }

  /* ══════════════════════════════════════════
     꺼진 등잔 (덩이의 unlit:[[장소, c, r], …]) — 그날 아침 그 등잔대를 꺼 두고, act 의 lit 으로 붙입니다.
     새벽 (len.dawn:{ until:'깃발' }) — 깃발이 서면 js/clock.js 의 새벽을 12초에 걸쳐 걷습니다
     ══════════════════════════════════════════ */
  const dark = [];
  function setUnlit(plan) {
    for (const o of dark) o.unlit = false;
    dark.length = 0;
    const g = Game();
    if (!g || !plan) return;
    for (const [m, c, r] of plan.unlit || []) {
      const o = g.objAt(m, c, r);
      if (o) { o.unlit = true; dark.push(o); }
      else console.warn(`[story] unlit: ${m} [${c},${r}] 에 물건이 없습니다`);
    }
  }
  function dawnTick() {
    const L = Q.len(), C = NS.Clock;
    if (L && L.dawn && L.dawn.until && C && C.dawn() && Q.flag(L.dawn.until)) C.lift();
  }

  /* 새 날 · 회차를 접을 때 — 어제의 띠와 과제 상태를 걷습니다 */
  Q.sub((kind, plan) => {
    done.clear(); stop();
    act.done.clear(); act.mid.clear(); act.turn.clear(); act.fill = 0; act.n = null; act.last = null;
    esc.map = null; esc.trail.length = 0; penT = 0;
    miniDone.clear(); mini.s = null;
    tailDone.clear(); followDone.clear(); cutDone.clear(); reached.clear(); trail.length = 0;
    Object.assign(tail, { away: 0, told: false, seen: null, out: null, spot: false });
    cut.s = null; cut.out = 0; if (el.cut) el.cut.classList.remove('is-on');
    fx.flash = 0;
    untouch();
    setUnlit(kind === 'day' ? plan : null);
    const g = Game();
    if (kind === 'day' && plan && plan.at && g) g.place(plan.at, plan.dir);   // 그날 아침 그 칸에서
  });

  /* main.js 가 JR.Game 을 연 뒤에 손을 겁니다 (스크립트 차례상 main.js 가 마지막).
     SPACE 는 쪽지 넘기기 → 길게 누르기 → 자막 띠 당기기 차례로 묻습니다 */
  function wire() {
    const g = Game();
    if (!g) return false;
    g.onAct(cutPress);
    g.onAct(() => firsts.some(f => f()));
    g.onAct(actPress);
    g.onAct(pull);
    g.onTick((dt, free) => {
      cutTick(dt, free); movesTick();          // 새 길(moves)을 먼저 — 따라갈 사람이 «이미 다 걸었다» 로 읽히지 않게
      goalTick(); sceneTick(free);
      followTick(dt); escortTick(dt); penTick(dt); tailTick(dt, free); reachTick(free); actTick(dt, free); miniTick(dt, free);
      renameTick(); bodyTick();
      tickScene(dt, free);
      fxTick(dt); dawnTick();
    });
    g.onFloor((ctx, ox, oy, t) => ringDraw(ctx, ox, oy, t, false));
    g.onDraw((ctx, ox, oy, t) => ringDraw(ctx, ox, oy, t, true));
    g.onDraw(actDraw);
    g.onDraw(fxDraw);
    return true;
  }
  if (!wire()) window.addEventListener('DOMContentLoaded', wire, { once: true });

  NS.Story = {
    add, play, stop, pull, touch,
    goal: (name, g) => Q.addGoal(name, g),       // 그 이야기에만 있는 조작 (닛시의 «잠잠케 하기» …)
    playing: () => scene.on && !scene.paused,
    sceneLine: () => {                             // 깃발로 갈리는 줄은 화면에 뜬 글 그대로 돌려줍니다
      if (!scene.on) return null;
      const l = scene.lines[scene.i];
      return Object.assign({ i: scene.i, n: scene.lines.length, paused: scene.paused, turn: scene.turn, full: scene.full }, l, { w: T(l.w), t: T(l.t) });
    },
    turn: () => (scene.on && !scene.paused && !scene.full ? scene.turn : null),      // 지금 내 차례의 말이 서 있나 — 'say' · 'pray'
    owner: () => (scene.on ? scene.owner : null),
    /* 자동 시험(하네스)이 들여다보는 창구 — 게임 규칙은 건드리지 않습니다 */
    peek: () => {
      const s = Q.step(), L = s && s.goal === 'tail' ? tailHead(s) : null;
      return { act: act.n ? act.n.id : null, fill: act.fill, turn: actTurn(s || {}), cut: !!cut.s, tailAway: tail.away,
               tail: L ? { map: L.at, id: L.n.id, gap: tailGap(L), spot: tail.spot } : null };
    },
    coach: f => { coaches.push(f); }, coachLine,
    grab: f => { grabbers.push(f); }, grabs,       // 그 이야기의 손짓이 SPACE 를 쥐고 있는 동안 참 (베드로의 깨어 있기)
    first: f => { firsts.push(f); }, glow: f => { glows.push(f); }, glowing,
    npcAt, findNpc,
    all: () => Object.keys(stories)
  };
})();
