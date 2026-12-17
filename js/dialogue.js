/* ══════════════════════════════════════════
   dialogue.js — 대사와 소문

   말을 걸면 그 사람의 고정 대사가 먼저 나오고,
   아직 못 들은 소문을 쥔 사람이면 그 소문이 대사 뒤에 한꺼번에 붙습니다.
   들은 소문은 수첩에 쌓이고, 다른 사람들이 그 소문을 옮겨 말하기 시작합니다.

   소문을 하나 더 넣으려면 RUMORS 에 한 줄 적고,
   js/map.js 의 인물에게 rumors:['r13'] 처럼 물려 주면 됩니다.

   소문에는 «언제부터 도는가» 가 붙습니다 (아삽의 여러 날).
     day  — 그 일차부터 돕니다. 1일차(D-8)에 다음 주 일이 미리 돌면 안 되니까요
     flag — 그 일이 벌어진 뒤부터 돕니다 (js/quest.js 의 할 일 sets — 예: 'cleansed' 성전 뜰이 뒤집힌 뒤)
   아직 때가 안 된 소문은 쥐고 있는 사람도 말하지 않고, 머리 위 «!» 도 뜨지 않습니다.
   소문마다 day 를 적어 두면 그날이 오기 전까지 잠겨 있습니다 (7일차 이후의 소문도 그렇게).

   사람의 대사도 회차 · 일차마다 갈 수 있습니다 (js/map.js 의 story).
     story: { asaph: { 4: { say:[…], lines:[…] } } } — 아삽의 4일차에는 이 대사로
     { w, t:{ lied:'…', else:'…' } } — 8일차 밤의 갈림길 뒤로는 한 줄씩 갈립니다 (거짓 증언을 했으면 lied, 아니면 else)
   ══════════════════════════════════════════ */
(() => {
  'use strict';
  const NS = window.JR;

  /* ── 소문 목록 ── */
  const RUMORS = {
    /* ── 1일차(D-8 목)부터 — 명절을 앞둔 성 안의 값과 사람 ── */
    r01: { text: '빵값이 또 올랐어. 명절만 되면 늘 이 모양이지.',                 short: '빵값이 또 올랐다',           from: '시장' },
    r02: { text: '총독이 가이사랴에서 올라왔다더군. 명절엔 늘 병력을 늘려.',       short: '총독이 성에 올라왔다',       from: '성문' },
    r04: { text: '밤마다 순찰이 두 배야. 무언가 있는 게 분명해.',                 short: '밤 순찰이 두 배가 되었다',   from: '골목' },
    r05: { text: '기드론 골짜기 건너 올리브 뜰에 사람들이 모여 밤을 샌다더라.',     short: '올리브 뜰에 사람이 모인다',   from: '올리브 뜰' },
    r07: { text: '순례자가 성안 사람 수의 몇 배래. 지붕까지 사람이 잔다니까.',      short: '순례자가 성을 메웠다',       from: '성문' },
    r08: { text: '다락방을 빌리려는 사람이 많아 방값이 두 배로 뛰었어.',           short: '다락방 값이 두 배다',        from: '골목' },
    r09: { text: '제사장들이 유월절 어린양 값을 두고 언성을 높였다더군.',           short: '어린양 값으로 다툰다',       from: '시장' },
    /* 그 사람에 대한 첫 소문들 — 요한복음 11장 끝, 명절 전의 성 안 (요 11:43–57) */
    r13: { text: '베다니에서 죽은 지 나흘 된 사람이 무덤에서 걸어 나왔다더라. 갈릴리 선생이 불러냈대.',
           short: '베다니에서 죽은 사람이 걸어 나왔다', from: '올리브 뜰' },
    r14: { text: '그 갈릴리 선생, 이번 명절에 올라올까? 성전 뜰에선 다들 그 얘기야.',
           short: '그 선생이 명절에 올라올까',   from: '성전' },
    r15: { text: '대제사장들이 그 선생 있는 데를 아는 사람은 알리라고 했다더군.',
           short: '그 선생 있는 곳을 대라 했다', from: '시장' },

    /* ── 4일차(D-5 일 · 종려주일)부터 — 나귀 탄 사람 (막 11:1–11) ── */
    r16: { text: '나사렛 예수래. 나귀를 타고 성에 들어온대 — 옛 예언 그대로라고들 해.',
           short: '나사렛 예수가 나귀를 타고 왔다', from: '대로', day: 4 },
    r22: { text: '사람들이 겉옷을 벗어 길에 깔았대. 왕을 맞듯이.',
           short: '겉옷을 길에 깔았다',          from: '대로', day: 4 },
    r23: { text: '로마 병사들이 행렬을 보고도 그냥 뒀다더군. 나귀 탄 사람 하나쯤이야 하고.',
           short: '병사들이 행렬을 그냥 뒀다',   from: '성문', day: 4 },

    /* ── 5일차(D-4 월)부터 — 성전 뜰이 뒤집힌 날 (막 11:12–19) ── */
    r17: { text: '그 사람, 어제 해 질 녘에 성전 뜰을 한 바퀴 둘러보고는 아무것도 안 하고 나갔대.',
           short: '그가 뜰을 둘러보고 나갔다',   from: '성전', day: 5 },
    r24: { text: '오늘 아침엔 성 밖 무화과나무에 대고 한마디 했대. 잎만 무성하고 열매가 없다고.',
           short: '무화과나무에 한마디 했다',    from: '올리브 뜰', day: 5 },
    r03: { text: '갈릴리에서 온 선생이 성전 뜰에서 환전상 탁자를 엎었다는군.',
           short: '성전 뜰에서 탁자가 엎어졌다', from: '성전', day: 5, flag: 'cleansed' },
    r18: { text: '대제사장들과 서기관들이 그를 어떻게 없앨까 꾀한대. 무리가 무서워서 손은 못 댄다지.',
           short: '그를 없앨 꾀를 낸다',         from: '성전', day: 5, flag: 'cleansed' },

    /* ── 6일차(D-3 화)부터 — 성전 뜰에서 가르치는 날 (막 11:20–12:44) ── */
    r19: { text: '어제 그 무화과나무 말이야, 오늘 아침에 보니 뿌리째 말라 있더래.',
           short: '무화과나무가 뿌리째 말랐다',  from: '올리브 뜰', day: 6 },
    r20: { text: '바리새인들이 헤롯 당원들이랑 같이 그를 떠보러 간대. 세금 문제로.',
           short: '세금 문제로 그를 떠본다',     from: '시장', day: 6 },
    r21: { text: '그 사람? 오늘은 성전 뜰에서 가르친대. 헌금함 맞은편 쪽이래.',
           short: '그가 헌금함 맞은편에 있다',   from: '성전', day: 6 },

    /* ── 7일차(D-2 수)부터 — 이틀이 지나면 유월절 (막 14:1–11) ── */
    r10: { text: '은전 서른 닢이 오갔다는 말이 돌아. 누구 몫인지는 아무도 몰라.',
           short: '은전 서른 닢이 오갔다',       from: '시장', day: 7 },
    r25: { text: '베다니에서 한 여자가 그 사람 머리에 나드 향유를 한 옥합 다 부었대. 삼백 데나리온어치를.',
           short: '나드 향유 한 옥합을 부었다',  from: '시장', day: 7 },
    r26: { text: '대제사장들이 명절에는 하지 말자 했다더군. 민란이 날까 봐.',
           short: '명절에는 하지 말자 했다',     from: '성전', day: 7 },

    /* ── 8일차(D-1 목)부터 — 유월절 음식을 준비하는 날 (막 14:12–16) ── */
    r27: { text: '물 한 동이를 진 사내를 두 사람이 따라가더라. 사내가 물을 긷다니, 별일이지.',
           short: '물동이 진 사내를 따라갔다',   from: '골목', day: 8 },
    r28: { text: '윗동네 큰 다락방 하나가 오늘 밤 갈릴리 사람들 차지래. 자리까지 다 펴 놨대.',
           short: '다락방 하나가 오늘 밤 찼다',  from: '옥상', day: 8 },

    /* ── 9일차(D-DAY 금 · 유월절)부터 — 밤사이의 일과 그날 (막 14:53–15:47) ── */
    r06: { text: '산헤드린이 한밤중에 급히 모였다는 이야기를 들었네.',
           short: '산헤드린이 한밤에 모였다',    from: '성전', day: 9 },
    r11: { text: '성 밖 언덕에 기둥 세울 자리를 미리 파 두었다더라.',
           short: '성 밖에 자리를 파 두었다',    from: '성문', day: 9 },
    r12: { text: '새벽에 횃불 든 무리가 골짜기로 내려가는 걸 봤다는 사람이 있어.',
           short: '횃불 든 무리가 내려갔다',     from: '올리브 뜰', day: 9 },
    r29: { text: '밤에 대제사장 집 뜰에서 누가 그 사람을 모른다고 맹세하더래. 그때 닭이 두 번째 울었지.',
           short: '모른다고 맹세한 사람',        from: '성전', day: 9 },
    r30: { text: '명절마다 죄수 하나를 놓아주잖아. 다들 바라바를 놓으라고 한대.',
           short: '바라바를 놓으라 한다',        from: '성문', day: 9 },
    r31: { text: "그 사람, 큰 소리를 지르고 숨졌대. 곁에 섰던 백부장이 '이 사람은 진실로 하나님의 아들이었도다' 했다더군.",
           short: '제9시에 숨졌다',              from: '성 밖', day: 9, flag: 'ninth' },
    r32: { text: '성소 휘장이 위로부터 아래까지 찢어져 둘이 되었대.',
           short: '성소 휘장이 찢어졌다',        from: '성전', day: 9, flag: 'torn' },
    r33: { text: '공회원 요셉이 총독한테 당돌히 들어가 시체를 달라 했대. 안식일 전에 묻으려고.',
           short: '요셉이 시체를 달라 했다',     from: '시장', day: 9, flag: 'ninth' },

    /* ── 11일차(D+2 일 · 안식 후 첫날)부터 (막 16:1–8) ── */
    r34: { text: '안식일이 지나자마자 여인 셋이 향품을 사 갔대. 바르러 간다고.',
           short: '여인들이 향품을 사 갔다',     from: '시장', day: 11 },
    r35: { text: '무덤 문 돌이 벌써 굴려져 있었대. 그 큰 돌이.',
           short: '무덤 돌이 굴려져 있었다',     from: '올리브 뜰', day: 11, flag: 'rolled' }
  };
  /* 지금 도는 소문인가 — 일차(day)와 벌어진 일(flag)을 봅니다 */
  const dayNow = () => (NS.Clock ? NS.Clock.dayNo() : 1);
  const avail = id => {
    const r = RUMORS[id];
    if (!r) return false;
    if (r.day && dayNow() < r.day) return false;
    if (r.flag && !(NS.Quest && NS.Quest.flag && NS.Quest.flag(r.flag))) return false;
    return true;
  };
  /* 수첩의 분모 — 지금까지 돌기 시작한 소문 수 */
  const totalNow = () => Object.keys(RUMORS).filter(avail).length;

  const learned = [];                       // 들은 순서대로 소문 id
  const heardAt = {};                       // 소문 id → 그 말을 들은 장소 (말해 준 사람이 서 있던 곳)
  const has = id => learned.includes(id);

  let el = null;                            // 화면 요소 묶음
  /* learnAt — 몇째 줄이 새 소문인가(줄 번호 → 소문 id). 그 줄이 뜨는 순간 수첩에 적힙니다.
     echoAt  — 이미 들은 소문을 옮겨 말하는 줄 (새 소문처럼 보이면 수첩이 안 느는 까닭을 모른다) */
  const state = { open: false, who: '', me: '', lines: [], idx: 0, target: null, door: null,
                  learnAt: new Map(), echoAt: -1 };

  /* 주인공의 이름 — 주고받는 대사에서 «내가 말하는 줄» 을 가려내는 데 씁니다 (js/main.js 가 적어 줍니다).
     줄여 부르는 이름이 따로 있으면 함께 받습니다 (아삽 벤 요아스 → 아삽) */
  let meAlso = [];
  const setMe = (name, ...also) => { state.me = name || ''; meAlso = also.filter(Boolean); };
  const isMe = w => !!w && (w === state.me || meAlso.includes(w));

  /* 손가락 기기에서는 «SPACE» 가 없습니다 — 화면의 «살펴보기» 단추 이름으로 바꿔 씁니다.
     할 일 띠(js/quest.js) · 작은 지도(js/minimap.js) · 대사창이 같이 씁니다 (main.js 의 coach 와 같은 말) */
  const isTouch = () => !!(window.matchMedia && matchMedia('(pointer:coarse)').matches);
  const keyText = s => (!s || !isTouch()) ? s
    : String(s).replace(/\s*\(H 도 됩니다\)/g, ' («호산나» 단추도 됩니다)')
               .replace(/SHIFT 로 달립니다/g, '조이스틱을 끝까지 밀면 달립니다')     // 휴대폰에는 SHIFT 가 없습니다
               .replace(/SPACE/g, '«살펴보기»');
  NS.keyText = keyText;

  /* 지금 누구의 회차인가 — 사람의 대사가 회차·일차마다 갈 수 있어서 (js/map.js 의 story) */
  let castNow = null;
  const setCast = id => { castNow = id || null; };
  function storyOf(npc) {
    const byCast = npc.story && castNow ? npc.story[castNow] : null;
    return byCast ? (byCast[dayNow()] || null) : null;
  }

  /* 갈림길 뒤의 대사 — 한 줄이 { lied:'…', else:'…' } 꼴이면 벌어진 일(js/quest.js 의 flag)에 따라 갈립니다.
     { w, t:{…} } 처럼 말하는 사람은 그대로 두고 글만 갈 수도 있습니다. 빈 글이 되는 줄은 빠집니다 */
  const flagOn = k => !!(NS.Quest && NS.Quest.flag && NS.Quest.flag(k));
  function pickT(v) {
    if (!v || typeof v !== 'object' || Array.isArray(v)) return v;
    for (const k in v) if (k !== 'else' && flagOn(k)) return v[k];
    return v.else != null ? v.else : '';
  }
  const resolve = lines => (lines || []).map(l => (l && typeof l === 'object' && 't' in l) ? { w: l.w, t: pickT(l.t) } : pickT(l))
    .filter(l => (l && typeof l === 'object') ? !!l.t : !!l);

  function init(els) {
    el = els;
    renderNotes();
  }

  /* ══════════════════════════════════════════
     대사창
     ══════════════════════════════════════════ */
  /* news — 소문 id 하나(마지막 줄이 그 소문) 또는 { 줄 번호: 소문 id } */
  function open(who, lines, target, door, news, echoAt) {
    state.open = true;
    state.who = who;
    state.lines = lines; state.idx = 0;
    state.target = target; state.door = door;
    state.learnAt = new Map();
    if (typeof news === 'string') state.learnAt.set(lines.length - 1, news);
    else if (news) for (const k in news) state.learnAt.set(+k, news[k]);
    state.echoAt = echoAt == null ? -1 : echoAt;
    render();
    el.box.classList.add('is-open');
    // 말을 거는 동안에는 발이 묶이므로, 터치 기기에서는 십자키를 감춥니다 (style.css 의 body.is-talk)
    document.body.classList.add('is-talk');
  }

  /* 한 줄은 글월 하나이거나, 말하는 사람이 붙은 { w:'요엘', t:'…' } 입니다.
     주고받는 대사(요엘의 조우 사다리)는 줄마다 이름표가 바뀌어야 합니다 */
  const lineText = l => (l && typeof l === 'object') ? l.t : l;
  const lineWho  = l => (l && typeof l === 'object' && l.w) ? l.w : null;

  /* ── 한 글자씩 (손맛 J1 — README «손맛 · 읽힘 · 마찰») ──
     아직 안 나온 글자도 투명한 채 자리를 차지합니다 — 줄바꿈이 처음부터 제자리라 글이 흔들리지 않습니다.
     화면의 글(textContent)은 처음부터 한 줄 전부입니다 (수첩 · 자동 주행이 읽는 글이 그대로).
     첫 SPACE 는 그 줄을 다 보이고, 다음 SPACE 가 넘깁니다 (advance). 움직임 줄이기 설정이면 한 번에 다 뜹니다 */
  const CPS = 48;                                                   // 1초에 나오는 글자 수
  const PAUSE = { '.': 0.14, '?': 0.16, '!': 0.16, ',': 0.06, '…': 0.1 };   // 이 글자 뒤의 빈칸에서 잠깐
  const calm = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const typer = { on: false, s: '', n: 0, acc: 0, wait: 0, k: 0, voice: null, raf: 0, last: 0, shown: null, rest: null };

  function paintType() {
    typer.shown.textContent = typer.s.slice(0, typer.n);
    typer.rest.textContent = typer.s.slice(typer.n);
  }
  function stopType() {
    if (typer.raf) cancelAnimationFrame(typer.raf);
    typer.raf = 0; typer.on = false;
    if (el) el.box.classList.remove('is-typing');
  }
  function finishType() {
    stopType();
    if (typer.shown) { typer.n = typer.s.length; paintType(); }
  }
  function stepType(now) {
    typer.raf = 0;
    if (!typer.on) return;
    let dt = Math.min(0.1, Math.max(0, (now - typer.last) / 1000));
    typer.last = now;
    if (typer.wait > 0) {                                           // 새 소문 앞의 짧은 멈춤
      typer.wait -= dt;
      if (typer.wait > 0) { typer.raf = requestAnimationFrame(stepType); return; }
      dt = -typer.wait; typer.wait = 0;
    }
    typer.acc += dt;
    const S = typer.s;
    while (typer.n < S.length) {
      const prev = S[typer.n - 1], ch = S[typer.n];
      const cost = 1 / CPS + ((prev in PAUSE) && /\s/.test(ch) ? PAUSE[prev] : 0);
      if (typer.acc < cost) break;
      typer.acc -= cost;
      typer.n++;
      if (typer.voice && /[가-힣A-Za-z0-9]/.test(ch) && NS.Audio && NS.Audio.blip) NS.Audio.blip(typer.voice, typer.k++);
    }
    paintType();
    if (typer.n >= S.length) finishType();
    else typer.raf = requestAnimationFrame(stepType);
  }
  function startType(s, voice, wait) {
    stopType();
    typer.s = s; typer.n = 0; typer.acc = 0; typer.k = 0; typer.voice = voice; typer.wait = wait || 0;
    el.text.textContent = '';
    typer.shown = document.createElement('span');
    typer.rest = document.createElement('span');
    typer.rest.className = 'talk__rest';
    el.text.append(typer.shown, typer.rest);
    if (calm() || !s) { finishType(); return; }
    typer.on = true;
    el.box.classList.add('is-typing');
    paintType();
    typer.last = performance.now();
    typer.raf = requestAnimationFrame(stepType);
  }

  /* 목소리 (손맛 J1) — 말하는 사람의 그림(char)으로 고릅니다 (js/audio.js 의 voiceOf).
     해설 «—» · 속엣말 «( )» · 살펴보는 글(말할 사람이 없는 줄) · 예수의 말씀은 소리 없이 글자만 */
  function voiceOf(l) {
    const t = String(lineText(l) || ''), w = lineWho(l);
    if (w === '—' || /^\s*\(/.test(t)) return null;
    const G = NS.Game, tg = state.target;
    let ch = null;
    if (isMe(w)) ch = G && G.player ? G.player.char : null;
    else if (!w || w === state.who) ch = tg ? (tg.char || null) : null;
    else {
      const n = G && G.live ? G.live().find(x => x.name === w) : null;
      ch = n ? (n.char || null) : 'g01';                        // 이 장소에 없는 사람 — 여느 목소리
    }
    return NS.Audio && NS.Audio.voiceOf ? NS.Audio.voiceOf(ch) : null;
  }

  /* 새 소문의 순간 (손맛 J4) — 그 줄을 쓰기 전 0.12초 멈춤 · 두 음 · 대사창 테두리가 한 번 번쩍 · «소문» 단추가 한 번 빛남 */
  const replay = (e, cls) => { if (!e) return; e.classList.remove(cls); void e.offsetWidth; e.classList.add(cls); };
  function newsMoment() {
    if (NS.Audio && NS.Audio.chime) NS.Audio.chime();
    if (calm()) return;
    replay(el.box, 'is-flash');
    replay(document.getElementById('btnNotes'), 'is-ping');
  }

  function render() {
    const l = state.lines[state.idx];
    const rid = state.learnAt.get(state.idx) || null, isEcho = state.idx === state.echoAt;
    const who = lineWho(l) || state.who;
    el.box.classList.toggle('is-rumor', !!rid);
    el.box.classList.toggle('is-echo', isEcho);
    el.box.classList.toggle('is-me', isMe(lineWho(l)));          // 주인공이 말하는 줄
    el.who.textContent = rid ? '새 소문 · ' + who : (isEcho ? '이미 들은 소문 · ' + who : who);
    const last = state.idx >= state.lines.length - 1;
    el.more.textContent = keyText(last ? (state.door ? 'SPACE 들어가기' : 'SPACE 닫기') : 'SPACE 계속');
    startType(String(lineText(l) == null ? '' : lineText(l)), voiceOf(l), rid ? 0.12 : 0);
    if (rid) { learn(rid, placeOf(state.target)); newsMoment(); }
  }
  /* 말해 준 사람이 서 있는 장소의 이름 — 수첩의 «어디서 들었나» */
  const placeOf = npc => {
    const M = NS.World && NS.World.MAPS;
    return (npc && npc.map && M && M[npc.map]) ? M[npc.map].name : null;
  };

  /* SPACE 한 번 = 다음 줄. 마지막 줄이면 닫고, 출입구였으면 그 문을 돌려준다.
     글자가 아직 나오는 중이면 그 SPACE 는 이 줄을 다 보이기만 합니다 (손맛 J1) */
  function advance() {
    if (typer.on) { finishType(); return null; }
    if (state.idx < state.lines.length - 1) { state.idx++; render(); return null; }
    const door = state.door;
    close();
    return door;
  }

  function close() {
    if (state.target) state.target.busy = false;
    state.open = false; state.target = null; state.door = null;
    state.learnAt = new Map(); state.echoAt = -1;
    stopType();
    el.box.classList.remove('is-open', 'is-rumor', 'is-echo', 'is-flash');
    document.body.classList.remove('is-talk');
  }

  /* ══════════════════════════════════════════
     말 걸기 — 고정 대사 뒤에 쥔 소문 전부
     ══════════════════════════════════════════ */
  function talkTo(npc) {
    /* say — 주고받는 대사. 요엘의 조우 사다리는 요엘이 먼저 말을 걸므로 줄마다 이름표가 바뀝니다.
       한 번 주고받은 뒤에는 여느 사람처럼 lines 로 돌아갑니다 */
    if (npc.say && !npc.said) {
      npc.said = true;
      open(npc.name, resolve(npc.say), npc, null, null);
      return;
    }
    /* 이 회차 · 이 일차에만 하는 말 — 한 번 주고받은 뒤에는 그날의 lines(없으면 늘 하는 말)로 */
    const st = storyOf(npc);
    const key = `${castNow}:${dayNow()}`;
    if (st && st.say && npc.saidKey !== key) {
      npc.saidKey = key;
      open(npc.name, resolve(st.say), npc, null, null);
      return;
    }
    const lines = resolve((st && st.lines) || npc.lines);
    /* 요엘의 하루에는 소문이 붙지 않습니다 — 아홉 살짜리에게 어른들의 소문(값·병력·은전)은
       들리지 않는 말이고, 소문 수첩도 열리지 않는 날입니다 (js/joel.js 의 연출 원칙) */
    if (quiet()) { open(npc.name, lines, npc, null, null); return; }
    /* 이 사람이 쥔 새 소문은 한 번에 다 듣습니다.
       예전에는 한 번에 한 자락이라, 같은 사람에게 두 번 세 번 말을 걸어야 하는 줄 모르고
       «아홉 자락에서 막혔다» 가 처음 하는 사람의 가장 큰 벽이었습니다 */
    const fresh = npc.rumors.filter(id => avail(id) && !has(id));
    if (fresh.length) {
      const at = {};
      for (const id of fresh) { at[lines.length] = id; lines.push(RUMORS[id].text); }
      open(npc.name, lines, npc, null, at);
      return;
    }
    const echo = pickEcho(npc);
    if (echo) lines.push(echo);
    open(npc.name, lines, npc, null, null, echo ? lines.length - 1 : -1);
  }

  /* 이미 퍼진 소문은 아무나 옮겨 말한다 */
  function pickEcho(npc) {
    if (!learned.length || Math.random() > 0.45) return null;
    const id = learned[(Math.random() * learned.length) | 0];
    if (npc.rumors.includes(id)) return null;             // 원래 주인은 빼고
    const tail = ['…라는 말, 자네도 들었나?', '…그런 말이 여기까지 왔어.', '…다들 그 얘기뿐이야.'];
    return RUMORS[id].short + tail[(Math.random() * tail.length) | 0];
  }

  function lookAt(name, lines, door) {
    open(name, lines, null, door || null, null);
  }

  /* ══════════════════════════════════════════
     소문 수첩
     ══════════════════════════════════════════ */
  /* at — 들은 장소. 이어서 연 회차는 저장해 둔 장소를, 모르면 그 소문이 도는 곳(from)을 적습니다 */
  function learn(id, at) {
    if (has(id)) return;
    learned.push(id);
    if (at) heardAt[id] = at;
    renderNotes();
  }

  function renderNotes() {
    if (!el || !el.list) return;
    el.count.textContent = `${learned.length}/${totalNow()}`;
    if (!learned.length) {
      el.list.innerHTML = '<li class="notes__none">아직 들은 소문이 없습니다.</li>';
      return;
    }
    el.list.innerHTML = '';
    learned.forEach((id, i) => {
      const r = RUMORS[id];
      const li = document.createElement('li');
      if (i === learned.length - 1) li.className = 'is-new';
      li.textContent = r.short;
      const src = document.createElement('small');
      src.textContent = heardAt[id] || r.from;          // 어디서 들었나 (소문 번호는 개발용이라 적지 않는다)
      li.appendChild(src);
      el.list.appendChild(li);
    });
    el.list.lastChild.scrollIntoView({ block: 'nearest' });
  }

  /* 소문이 돌지 않는 회차인가 — 요엘의 하루 · 이야기 틀에서 rumors:'off' 를 단 회차 (js/quest.js 의 addPlan) */
  const quiet = () => !!(NS.Joel && NS.Joel.isRun()) || !!(NS.Quest && NS.Quest.quiet && NS.Quest.quiet());

  /* 아직 못 들은 소문을 쥐고 있는 사람인가 — 머리 위 «!» 표시에 씁니다 */
  const hasNews = npc => !quiet() && !!npc.rumors && npc.rumors.some(id => avail(id) && !has(id));
  /* 아직 안 들은 «이 회차 · 이 일차의 이야기» 가 남은 사람인가 */
  const hasStory = npc => { const st = storyOf(npc); return !!(st && st.say && npc.saidKey !== `${castNow}:${dayNow()}`); };

  /* 개발용 — debug.html 의 «소문 전부» 단추. 지금 도는 소문을 한꺼번에 들은 것으로 칩니다 */
  const learnAll = () => { for (const id in RUMORS) if (avail(id)) learn(id); };

  /* 새 회차를 열 때 — 수첩을 비웁니다 (같은 탭에서 요엘을 하고 아삽을 열 수 있으므로) */
  function reset() { learned.length = 0; for (const k in heardAt) delete heardAt[k]; renderNotes(); }

  NS.Dialogue = {
    RUMORS, learned, init, open, advance, close, talkTo, lookAt, learn, learnAll, hasNews, hasStory, setMe, setCast,
    reset, has, avail, renderNotes,
    isOpen: () => state.open,
    typing: () => typer.on,              // 글자가 아직 나오는 중인가 (손맛 J1)
    target: () => state.target,          // 지금 말을 걸고 있는 사람 (요엘의 수첩이 봅니다)
    count: () => learned.length,
    where: () => Object.assign({}, heardAt),   // 소문마다 들은 장소 — 여러 날짜리 회차가 함께 저장합니다
    total: () => totalNow()
  };
})();
