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
         대사창 · 카드가 떠 있는 동안은 멈춰 기다립니다.

   과제
     post    자리 지키기 — npc(자리) 곁 r 칸(기본 1) 안에 서 있는 동안 scene 이 흐르고, 다 흐르면 끝.
             자리를 뜨면 멈추고, 뜬 횟수가 rec.left 에 남습니다 (leave — 뜰 때의 혼잣말)
     listen  엿듣기 — npc 곁 r 칸(기본 3.5) 안에 머무는 동안 scene 이 흐르고, 다 흐르면 끝
     decide  판결 카드 — 차례가 오면 곧바로 choice 카드가 뜹니다 (대답 셋까지 · lock · why)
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
    for (const day of def.plan || [])
      for (const s of [...(day.day || []), ...(day.night || [])]) {
        if (s.npc) s.npc = ns(s.npc);
        if (s.npcs) s.npcs = s.npcs.map(ns);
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
    if (d.with) d.with = ns(d.with);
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
  })();

  const scene = { on: false, lines: [], i: 0, t: 0, paused: false, owner: null, ok: null, onEnd: null, onLeave: null, away: '' };
  const K = s => (NS.keyText ? NS.keyText(s) : s);
  /* 한 줄이 머무는 시간 — 대사창의 혼잣말과 같은 셈(글자 수를 따라), 7초까지 */
  const lineDur = l => Math.min(7, 2.2 + String(l.t || '').length * 0.06) * (l.hold || 1);

  function play(lines, o) {
    o = o || {};
    Object.assign(scene, { on: true, lines: lines || [], i: 0, paused: false, owner: o.owner || null,
                           ok: o.ok || null, onEnd: o.onEnd || null, onLeave: o.onLeave || null,
                           away: o.away || '자리를 떴다 — 돌아가면 이어집니다' });
    if (!scene.lines.length) return end();
    scene.t = lineDur(scene.lines[0]);
    showLine();
  }
  function showLine() {
    const l = scene.lines[scene.i];
    if (l.mark) Q.mark(l.mark);
    if (!el.root) return;
    el.who.textContent = l.w || '';
    el.who.hidden = !l.w || l.w === '—';
    el.text.textContent = l.t || '';
    paintNote();
    el.root.classList.add('is-on');
    el.root.classList.toggle('is-me', !!(l.w && Game() && l.w === Game().me()));
    el.root.classList.remove('is-new'); void el.root.offsetWidth; el.root.classList.add('is-new');
  }
  function paintNote() {
    if (!el.root) return;
    el.root.classList.toggle('is-away', scene.paused);
    el.note.textContent = scene.paused ? scene.away : K(scene.i < scene.lines.length - 1 ? 'SPACE 넘기기' : 'SPACE 닫기');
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
    Object.assign(scene, { on: false, lines: [], i: 0, owner: null, ok: null, onEnd: null, onLeave: null, paused: false });
    if (el.root) el.root.classList.remove('is-on', 'is-away', 'is-me');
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
    scene.t -= dt;
    if (scene.t <= 0) next();
  }
  /* SPACE — 흐르는 띠는 한 줄 당겨 넘깁니다. 멈춘 띠(자리를 떴다)는 여느 SPACE 에 양보합니다 */
  function pull() {
    if (!scene.on || scene.paused) return false;
    next();
    return true;
  }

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
    if (scene.on || !inRange(s)) return;          // 처음으로 곁에 섰을 때 띠가 시작됩니다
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

  /* 새 날 · 회차를 접을 때 — 어제의 띠와 과제 상태를 걷습니다 */
  Q.sub(() => { done.clear(); stop(); });

  /* main.js 가 JR.Game 을 연 뒤에 손을 겁니다 (스크립트 차례상 main.js 가 마지막) */
  function wire() {
    const g = Game();
    if (!g) return false;
    g.onAct(pull);
    g.onTick((dt, free) => { goalTick(); tickScene(dt, free); });
    return true;
  }
  if (!wire()) window.addEventListener('DOMContentLoaded', wire, { once: true });

  NS.Story = {
    add, play, stop, pull,
    goal: (name, g) => Q.addGoal(name, g),       // 그 이야기에만 있는 조작 (닛시의 «잠잠케 하기» …)
    playing: () => scene.on && !scene.paused,
    sceneLine: () => (scene.on ? Object.assign({ i: scene.i, n: scene.lines.length, paused: scene.paused }, scene.lines[scene.i]) : null),
    all: () => Object.keys(stories)
  };
})();
