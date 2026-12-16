/* ══════════════════════════════════════════
   meters.js — 저울 (README «과제와 장치» 의 저울 meters)

   화면 왼쪽 위 «할 일» 띠 아래에 눈금 다섯 칸짜리 저울이 붙습니다. 갈림길 카드와 그 대답 카드 안에도 같은 저울이 섭니다.
   선택이 눈금을 움직이고, 눈금이 선택지를 잠급니다. 지금은 빌라도의 두 저울(민란 · 가이사)이 씁니다.

   하루 덩이(js/quest.js 의 계획)에 이렇게 적습니다
     meters: {
       list:  [{ id:'riot', name:'민란' }, { id:'caesar', name:'가이사' }],   눈금 이름 (차례대로 섭니다)
       start: { riot:2, caesar:2 }                                          그 덩이의 처음 값. 함수면 flag 를 받아 셈합니다 —
                                                                            앞날에 고른 것에서 다시 셈하므로 저장에 따로 두지 않습니다
       on:    { 깃발:{ riot:-2 } }                                          그 일이 벌어지는 순간 움직일 눈금 (자막 띠의 mark 도).
                                                                            함수면 지금 값을 받아 셈합니다 (넷까지만 오르게 …)
       cap:   true                                                          넘치게 할 대답을 잠급니다 (대답의 move 로 셈)
       over:  { riot:'…', caesar:'…' } }                                    그렇게 잠긴 대답을 고르려 할 때의 한 줄
   갈림길의 대답에는
     move:  { riot:+1, caesar:-1 }    고르면 움직일 눈금 — 글 밑에 «민란 ▲ · 가이사 ▼» 로 적힙니다
     lock:  'm:riot' | 'm:any'        그 눈금이(어느 눈금이든) 다 차 있는 동안 잠깁니다
   'm:…' 는 깃발처럼 어디서나 물을 수 있습니다 (글의 갈래 · if · after)
   ══════════════════════════════════════════ */
(() => {
  'use strict';
  const NS = window.JR = window.JR || {};
  const Q = NS.Quest;
  const MAX = 5;

  let def = null;                       // 지금 덩이의 저울 (없으면 null)
  const v = {};                         // 눈금 → 값 (0~5)
  const was = {};                       // 바로 앞의 값 — 새로 찬 칸 · 빠진 칸을 짚어 보여 줍니다
  const nodes = [];                     // 저울이 선 자리들 (띠 · 갈림길 카드 · 대답 카드)

  const list = () => (def && def.list) || [];
  const full = id => id === 'any' ? list().some(m => v[m.id] >= MAX)
                   : id === 'all' ? !!def && list().every(m => v[m.id] >= MAX)
                   : v[id] >= MAX;

  /* ── 덩이를 열 때 ── */
  function open(plan) {
    def = (plan && plan.meters) || null;
    for (const k in v) { delete v[k]; delete was[k]; }
    if (def) {
      const s = (typeof def.start === 'function' ? def.start(Q.flag) : def.start) || {};
      for (const m of def.list) v[m.id] = was[m.id] = Math.max(0, Math.min(MAX, s[m.id] | 0));
    }
    paint();
  }

  /* ── 움직인다 ── */
  function move(mv) {
    if (!def || !mv) return;
    let moved = false;
    for (const m of list()) {
      const d = mv[m.id] | 0;
      was[m.id] = v[m.id];
      if (!d) continue;
      const n = Math.max(0, Math.min(MAX, v[m.id] + d));
      if (n !== v[m.id]) { v[m.id] = n; moved = true; }
    }
    if (moved) paint();
  }
  /* 깃발이 설 때 (js/quest.js 의 raise) */
  const raise = f => {
    const mv = def && def.on && def.on[f];
    if (mv) move(typeof mv === 'function' ? mv(Object.assign({}, v)) : mv);
  };

  /* ── 갈림길의 대답 — 글 밑에 적을 한 줄 · 넘쳐서 잠기는가 ── */
  function hint(o) {
    if (!def || !o || !o.move) return null;
    const box = document.createDocumentFragment();
    for (const m of list()) {
      const d = o.move[m.id] | 0;
      if (!d) continue;
      const s = document.createElement('i');
      s.className = `mv mv--${m.id}`;
      s.textContent = `${m.name} ${(d > 0 ? '▲' : '▼').repeat(Math.min(MAX, Math.abs(d)))}`;
      box.appendChild(s);
    }
    return box.childNodes.length ? box : null;
  }
  const spill = o => (def && def.cap && o && o.move)
    ? (list().find(m => (o.move[m.id] | 0) > 0 && v[m.id] + (o.move[m.id] | 0) >= MAX) || null) : null;
  const over = o => !!spill(o);
  const why = o => { const m = spill(o); return m ? (def.over && Q.txt(def.over[m.id])) || `${m.name} 눈금이 넘친다.` : ''; };

  /* ── 그리기 ── */
  function mount(host, before) {
    if (!host) return;
    const n = document.createElement('div');
    n.className = 'meters'; n.hidden = true;
    n.setAttribute('aria-hidden', 'true');          // 같은 값을 세 자리에 그리므로, 읽어 주는 것은 글(선택지의 ▲▼)에 맡깁니다
    host.insertBefore(n, before || null);
    nodes.push(n);
  }
  function paint() {
    for (const n of nodes) {
      n.hidden = !def;
      n.textContent = '';
      for (const m of list()) {
        const g = document.createElement('span');
        g.className = `meter meter--${m.id}` + (v[m.id] >= MAX ? ' is-full' : '');
        const b = document.createElement('b'); b.textContent = m.name;
        const p = document.createElement('span'); p.className = 'meter__p';
        for (let i = 0; i < MAX; i++) {
          const c = document.createElement('i');
          const on = i < v[m.id], had = i < was[m.id];
          c.className = (on ? 'is-on' : '') + (on && !had ? ' is-new' : !on && had ? ' is-gone' : '');
          p.appendChild(c);
        }
        g.append(b, p);
        n.appendChild(g);
      }
    }
  }
  mount(document.getElementById('goal'));
  const ch = document.getElementById('choiceCard'), dn = document.getElementById('questCard');
  if (ch) mount(ch.querySelector('.qcard__box'), ch.querySelector('.qcard__opts'));
  if (dn) mount(dn.querySelector('.qcard__box'), dn.querySelector('.qcard__go'));

  Q.sub((ev, plan) => open(ev === 'day' ? plan : null));
  Q.addFlag('m', full);

  NS.Meters = { MAX, open, move, raise, full, hint, over, why, on: () => !!def, val: id => v[id] | 0,
                peek: () => (def ? Object.assign({}, v) : null) };
})();
