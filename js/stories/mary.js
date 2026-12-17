/* ══════════════════════════════════════════
   stories/mary.js — 6 · 막달라 마리아 — 주머니 셈 (README «사람별 기획 · 6 · 막달라 마리아»)

   갈릴리에서부터 따르며 «자기들의 소유로» 일행을 섬겨 온 여인입니다(눅 8:2–3). 받은 것을 압니다. 그분이 누구이신지는 «선생님» 까지입니다.
   끝까지 따라가서 둔 곳을 보고(막 15:47), 죽은 몸에 바를 향품을 준비합니다. 새벽에 찾는 것은 시체입니다 —
   «어디 두었는지» 를 세 번 묻고(요 20:2, 13, 15), 그분이 이름을 부르실 때 알아봅니다(요 20:16). 향품은 끝내 쓰지 못합니다.

   이 이야기의 모양은 주머니입니다 — 쓴 것을 적어 온 셈의 맨 끝 줄이 향품이고, 그 줄만 «쓰지 못함» 으로 끝납니다

   걷는 날  4(시장) · 9(덩이 둘 — 9a 멀리서 · 9b 해 질 녘) · 11(덩이 둘 — 11a 이름 · 11b 전하기). 10일차는 11a 앞의 사이 쪽지입니다
   숫자     spent 쓴 돈 · seen 물러섬 · lost 놓친 걸음 · told 가는 길에 전한 사람(넷 가운데)
   이 이야기에만 있는 조작  사기 · 전하기(spread — 꼭 만날 사람과 들르면 세는 사람)
   예수의 말과 성경 서술은 개역개정 그대로만 씁니다. 마리아의 속말 «( … )» 과 이름 없는 사람들의 말은 지어낸 글입니다.
   천사의 말은 마리아가 돌아선 뒤의 일로 두고(닛시가 들은 «살아나셨느니라» 를 마리아는 듣지 못합니다), 상처와 못은 그리지 않습니다
   ══════════════════════════════════════════ */
(() => {
  'use strict';
  const NS = window.JR, Q = NS.Quest, S = NS.Story, W = NS.World, TILE = NS.Assets.TILE;

  const ROLE = '갈릴리 막달라에서 온 여인이다. 일곱 귀신이 나간 그날부터 선생님을 따라 걸었다.\n'
             + '내게 있는 것으로 일행을 먹인다. 받은 것이 많아서, 쓰는 것을 세지 않는다.\n'
             + '주머니 셈은 남은 것을 알려고 적을 뿐이다. 오늘 저녁 끼니가 거기 달렸다.';

  /* 주머니 — 유월절에 올라오며 채워 온 서른 데나리온. 4일차에 여섯을 쓰고(빵 2 · 말린 생선 3 · 무화과 1), 남은 스물넷이 향품이 됩니다 */
  const PURSE = 30, FOOD = 6;
  const M = id => 'mary.' + id;                    // side · cost · look 처럼 틀이 이름을 붙여 주지 않는 자리에

  /* 덩이 하나 = 하루 + 그 덩이에만 서는 사람들(who) · 그림 없는 자리들(at).
     days 를 여기서 한 번에 붙이고, 사람의 say 는 그날의 첫 대사(story)로 옮깁니다 (베드로의 chunk 와 같습니다) */
  const plan = [], people = {}, spots = {};
  function chunk(day, who, at) {
    const days = [day.key || day.n];
    plan.push(day);
    for (const m in who || {}) {
      const to = people[m] = people[m] || [];
      for (const p of who[m]) {
        const n = Object.assign({ mode: 'idle', dir: 'down', speed: 0, days, lines: ['…'] }, p);
        if (p.say) { n.story = { [day.n]: { say: p.say, lines: n.lines } }; delete n.say; }
        to.push(n);
      }
    }
    for (const m in at || {}) (spots[m] = spots[m] || []).push(...at[m].map(p => Object.assign({ days }, p)));
  }
  const keyOf = p => String(p.key || p.n);

  const LORD = { name: '선생님', char: 'b01_jesus', firm: true };
  /* 하루 종일 해가 기다려 주는 낮 */
  const DAY = { day: 600, night: 0, dusk: 0, hold: true };
  /* 길가의 무리 — [id, 그림, 칸, 보는 쪽] · 외치는 말 */
  const crowd = (list, cry) => list.map(([id, char, at, dir]) =>
    ({ id, name: '무리', char, at, dir, crowd: true, murmur: cry, lines: [cry] }));

  /* 마리아의 회차에만 여는 길목 — 다른 회차의 지도에는 없는 문입니다 */
  const door = (map, p) => W.MAPS[map].portals.push(Object.assign({ who: ['mary'] }, p));

  /* 덩이마다 따로 도는 것 — tick('9a', f) · 새 날에 되돌릴 것은 reset(f) */
  const TICKS = [], RESET = [];
  const tick = (key, f) => TICKS.push([String(key), f]);
  const reset = f => RESET.push(f);
  const nOf = (map, id) => S.npcAt(map, M(id));
  /* 깃발이 서면 시계를 그 시로 한 번 — 깃발은 다음 덩이에도 서 있으므로 그 덩이에서만 봅니다 */
  const leapt = new Set();
  const leap = (key, flag, hour) => tick(key, () => { if (!leapt.has(flag) && Q.flag(flag)) { leapt.add(flag); NS.Clock.jump(hour); } });
  reset(() => leapt.clear());

  /* ══════════════════════════════════════════
     사기 · 전하기 (spread) — 꼭 만날 사람(npcs)을 다 만나면 끝. 들르면 세는 사람(side)은 순서도 강요도 없습니다.
     ▼ 는 둘 다에 뜨고, 셈(«1/3»)은 꼭 만날 사람만 셉니다. 값(cost)은 만난 때에 주머니에서 나갑니다
       할 일 { goal:'spread', npcs:[…], n, side:[M('…')], cost:{ [M('…')]: 값 } }
     ══════════════════════════════════════════ */
  const met = new Set();                           // 오늘 이미 센 사람
  let talked = () => false;                        // 오늘 말을 건 사람인가 — 틀이 과제에 건네는 손잡이에서 받아 둡니다
  const spreadAll = s => [...(s.npcs || []), ...(s.side || [])];
  S.goal('spread', {
    met: (s, api) => { talked = api.talked; return s.npcs.every(id => api.talked(id)); },
    prog: (s, api) => s.npcs.filter(id => api.talked(id)).length,
    targets: (s, api) => spreadAll(s).filter(id => !api.talked(id)).map(id => { const f = S.findNpc(id); return { map: f ? f.map : s.at, npc: id }; })
  });
  function spreadTick() {
    const p = Q.plan();
    for (const s of p.day || []) {
      if (s.goal !== 'spread') continue;
      for (const id of spreadAll(s)) {
        if (met.has(id) || !talked(id)) continue;
        met.add(id);
        const g = NS.Game, last = s.npcs.every(talked);      // 마지막 하나를 산 뒤에는 할 일 띠가 셈을 말합니다
        if (s.cost && s.cost[id]) { const n = Q.rec('spent', s.cost[id]); if (!last) g.toast('주머니', `${PURSE - n} 데나리온 남았다`); }
        if ((s.side || []).includes(id)) g.toast('가는 길에 전한 사람', `${Q.rec('told', 1)}/${s.side.length}`);
      }
    }
  }
  reset(() => met.clear());

  /* ══════════════════════════════════════════
     4일차 · 시중드는 날 (시장 광장) — 눅 8:2–3 · 막 11:9
     요엘의 종려주일과 같은 낮입니다. 아이가 «나를 봤다» 고 적은 그 1.5초를, 마리아는 행렬의 맨 끝에서 봅니다.
     그리고 길가에서 누가 아이를 부르는 소리를 듣습니다 — 11일차에 그 이름으로 불러 전합니다
     ══════════════════════════════════════════ */
  /* 빵 파는 여인 · 생선 파는 사람 · 무화과 파는 노인 — 값은 할 일의 cost 에 */
  const ROW4 = 22;                                 // 행렬의 걸음 (요엘의 행렬과 비슷하게 느립니다)
  const walk4 = (id, name, char, at, to, far, line) => ({
    id, name, char, at, dir: 'right', mode: 'march', speed: ROW4, trigger: 'tail', lead: 'andrew4', path: [at, to],
    moves: [{ on: 'm4go', path: [far], dir: 'right', speed: 34 }], lines: [line]
  });
  chunk({
    n: 4, start: 'market', at: [2, 11], dir: 'right',
    dayNote: '요엘의 종려주일과 같은 날 — 행렬의 맨 끝에서',
    who: '막달라 마리아 · 갈릴리에서 따라온 여인',
    aim: '일행이 먹을 것을 사고, 선생님 뒤를 따른다.',
    role: ROLE,
    route: [
      ['시장 어귀', '빵 · 말린 생선 · 무화과를 산다'],
      ['시장 대로', '행렬의 끝을 따른다']
    ],
    len: DAY,
    pen: { maps: ['market'], say: '일행을 두고 혼자 갈 수는 없다.' },
    away: ['crier', 'merchant', 'kid2', 'donkey'],          // 행렬이 지나는 길과 파는 자리를 비워 둡니다
    day: [
      { goal: 'spread', at: 'market', npcs: ['bread4', 'fish4', 'fig4'], n: 3,
        cost: { [M('bread4')]: 2, [M('fish4')]: 3, [M('fig4')]: 1 },
        title: '일행이 먹을 것을 산다',
        how: '금색 ▼ 셋 — 빵 · 말린 생선 · 무화과. 앞에서 SPACE, 차례는 없습니다',
        way: '시장 서쪽 — 빵집 앞 · 천막 곁 · 과일 좌판 곁',
        say: '서른에서 여섯을 썼다. 남은 것은 스물넷.' },

      { goal: 'tail', at: 'market', npc: 'andrew4', far: 4,
        title: '행렬의 끝을 따른다',
        how: '금색 ▼ 맨 끝에서 걷는 안드레 곁을 네 칸 안에서 따라갑니다',
        way: '시장 대로, 나귀 뒤',
        lost: '무리에 가려 끝이 안 보인다.',
        scene: [
          { w: '—', t: '앞에서 가고 뒤에서 따르는 자들이 소리 지르되 호산나 찬송하리로다 주의 이름으로 오시는 이여' },
          { w: '마리아', t: '(맨 끝이 내 자리다. 여기서는 모두가 보인다. 누가 굶었는지도.)' },
          { w: '—', t: '자기들의 소유로 그들을 섬기더라' },
          { w: '마리아', t: '(일곱이 나간 뒤로 밤이 조용하다. 여섯 데나리온쯤은 셀 것도 없다.)' }
        ] },

      { goal: 'scene', at: 'market',
        title: '그분이 고개를 돌린다',
        scene: [
          { w: '—', t: '나귀 탄 분이 멈춘다. 고개를 돌려, 앞줄의 아이를 본다.', mark: 'm4look' },
          { w: '마리아', t: '(저 눈을, 나는 안다. 일곱이 나가던 날, 맨 먼저 본 것이 저 눈이다.)' },
          { w: '길가의 여인', t: '요엘아!', mark: 'm4go', hold: 1.3 },
          { w: '마리아', t: '(요엘. 아이의 이름이 요엘이다.)' }
        ] }
    ],
    night: [],
    end: { title: '맨 끝의 자리', say: '빵은 모자라지 않았다. 셈은 적어 두고 잊는다.\n아이를 보시던 그 눈은, 적지 않아도 잊히지 않는다.' }
  }, {
    market: [
      { id: 'bread4', name: '빵 파는 여인', char: 'g10_bread_seller', at: [3, 5], dir: 'down', lines: ['식기 전에 나눠요.'],
        say: [
          { w: '빵 파는 여인', t: '또 왔네요. 오늘은 몇이 먹어요?' },
          { w: '마리아', t: '스물이 넘어요. 납작한 걸로, 두 데나리온어치.' },
          { w: '마리아', t: '(주머니 끈을 푼다. 갈릴리에서부터 하던 일이다.)' }
        ] },
      { id: 'fish4', name: '생선 파는 사람', char: 'g03_fisherman', at: [3, 14], dir: 'left', lines: ['물을 넉넉히 마시게 하시오. 짜니까.'],
        say: [
          { w: '생선 파는 사람', t: '막달라에서 절인 거요. 한 항아리에 세 데나리온.' },
          { w: '마리아', t: '(냄새로 안다. 내가 떠나온 동네다.)' },
          { w: '마리아', t: '그 값이면 됐어요. 뚜껑을 단단히 묶어 줘요.' }
        ] },
      { id: 'fig4', name: '무화과 파는 노인', char: 'g05_old_man', at: [4, 16], dir: 'down', lines: ['말린 것이 오래가지.'],
        say: [
          { w: '무화과 파는 노인', t: '말린 거라오. 햇것은 아직 때가 아니라서. 한 데나리온.' },
          { w: '마리아', t: '(걸으면서 먹을 수 있어야 한다. 무리가 붙들면 앉을 틈이 없다.)' }
        ] },

      /* ══ 행렬 — 시장 어귀에 잠시 멎어 있다가, 사기를 마치면 걷습니다. 맨 끝의 안드레를 따라가고(tail) 앞의 넷은 그와 함께 갑니다(lead) ══ */
      Object.assign({ mount: 'x15_donkey' }, LORD, walk4('rider4', '선생님', 'b01_jesus', [8, 8], [15, 8], [28, 8], '(사람들을 하나하나 본다)')),
      walk4('peter4', '베드로', 'b05_peter', [6.6, 7], [13.6, 7], [26.6, 7], '길을 비켜 주시오, 길을!'),
      walk4('john4', '요한', 'b08_john_apostle', [5.8, 8], [12.8, 8], [25.8, 8], '저 사람들 좀 보세요. 끝이 안 보여요.'),
      walk4('james4', '야고보', 'b07_james_zebedee', [5, 7], [12, 7], [25, 7], '(입이 귀에 걸려 있다)'),
      { id: 'andrew4', name: '안드레', char: 'b06_andrew', at: [4, 8], dir: 'right', mode: 'march', speed: ROW4, trigger: 'tail', path: [[4, 8], [11, 8]],
        moves: [{ on: 'm4go', path: [[24, 8]], dir: 'right', speed: 34 }], lines: ['빵 냄새가 나네. 뒤에 있어 주어 고맙소.'] },

      /* ══ 앞줄의 아이 — 요엘이 서 있던 그 칸. 부르는 소리에 돌아섭니다 ══ */
      { id: 'joel4', name: '가지 든 아이', char: 'p0_joel', at: [15, 10], dir: 'up', firm: true, rename: { after: 'm4go', to: '요엘' }, lines: ['(가지를 높이 들고 있다)'] },
      { id: 'mom4', name: '길가의 여인', char: 'g02_housewife', at: [15, 12], dir: 'up', lines: ['(아이에게서 눈을 떼지 않는다)'] },

      /* 대로의 무리 — 요엘 · 아삽의 4일차와 같은 칸 */
      ...crowd([
        ['cr4a', 'g29_pilgrim_father', [9, 11], 'up'], ['cr4b', 'g30_pilgrim_mother', [12, 11], 'up'], ['cr4c', 'g08_boy', [14, 11], 'up'],
        ['cr4d', 'g01_laborer', [18, 11], 'up'], ['cr4e', 'g32_diaspora_pilgrim', [21, 11], 'up'], ['cr4f', 'g06_old_woman', [24, 11], 'up'],
        ['cr4g', 'g03_fisherman', [10, 13], 'up'], ['cr4h', 'g09_girl', [13, 13], 'up'], ['cr4i', 'g31_traveler', [19, 13], 'up'],
        ['cr4j', 'g05_old_man', [22, 13], 'up'], ['cr4k', 'g07_beggar', [7, 13], 'up'], ['cr4l', 'g20_levite', [26, 12], 'up']
      ], '호산나!')
    ]
  });

  /* 그 1.5초 — 요엘의 회차(main.js 의 GLANCE)와 같은 길이만큼 아이 쪽을 봅니다. 줄이 뜨고 반 박자 뒤에 */
  let gaze4 = 0;
  reset(() => { gaze4 = 0; });
  tick('4', dt => {
    if (!Q.flag('m4look')) return;
    const r = nOf('market', 'rider4'), k = nOf('market', 'joel4');
    if (Q.flag('m4go')) { if (k) k.dir = 'down'; return; }
    gaze4 += dt;
    if (r) r.dir = gaze4 > 0.5 && gaze4 < 2 ? 'down' : 'right';
  });

  /* ══════════════════════════════════════════
     9일차 낮 · 멀리서 (성문 → 올리브 뜰 → 성 밖 언덕) — 막 15:12–33 · 눅 23:27–28 · 막 15:40–41 · 요 19:25–30
     아삽 · 닛시 · 롱기누스 · 빌라도가 선 바로 그 뜰과 그 언덕입니다. 제자들은 흩어졌고, 여자들은 멀리서 따라갑니다.
     제6시 전에는 멀리서만 — 어둠이 내리고 다들 물러설 때, 마리아는 거꾸로 올라갑니다. 손에 등불은 없습니다(lamp:false)
     ══════════════════════════════════════════ */
  /* 언덕으로 가는 길목 — 올리브 뜰 큰길의 서쪽 끝. 마리아의 9일차에만 열립니다 (js/places.js 의 hill 은 다른 회차에 길목이 없습니다) */
  for (const i of [0, 1]) {
    door('grove', { c: 0, r: 13 + i, to: 'hill', at: [12 + i, 16], dir: 'up', days: ['9a', '9b'] });
    door('hill', { c: 12 + i, r: 17, to: 'grove', at: [1, 13 + i], dir: 'right', days: ['9a', '9b'] });
  }
  const CRY9 = '십자가에 못 박게 하소서!';
  /* 어둠이 내리면 언덕을 내려가는 사람들 — 마리아와 엇갈립니다 */
  const leave9 = (id, name, char, at, dir, path, o) => Object.assign({ id, name, char, at, dir, lines: ['…'],
    moves: [{ on: 'm9six', path, speed: 52 }], vanish: true }, o);
  const march9 = (id, name, char, at, path, o) => Object.assign({ id, name, char, at, dir: 'right', mode: 'march', speed: 28, trigger: 'tail', path, vanish: true, lines: ['…'] }, o);

  chunk({
    n: 9, key: '9a', start: 'gate', at: [14, 20], dir: 'up', dayName: '9일차 · 낮',
    dayNote: '아삽 · 닛시 · 롱기누스 · 빌라도의 9일차와 같은 뜰, 같은 언덕',
    gap: { lab: '닷새', title: '니산월 열나흘 아침',
           say: '간밤에 동산에서 선생님이 잡혀가셨다고 한다. 어디로 끌려가셨는지 아는 사람이 없었다.\n날이 밝자, 병영 앞에서 외치는 소리가 골목 아래까지 내려온다.' },
    who: '막달라 마리아 · 갈릴리에서 따라온 여인',
    aim: '끝까지 따라간다. 가까이 갈 수 없으면 멀리서라도.',
    role: ROLE,
    route: [
      ['병영 앞뜰', '외치는 무리 틈을 지난다'],
      ['성문 → 올리브 뜰', '끌려 나가시는 길을 멀찍이 따른다'],
      ['성 밖 언덕', '멀리서 바라본다 — 어둠이 내리면 올라간다']
    ],
    len: { day: 600, night: 0, dusk: 0, hold: true, eclipse: [6, 9] }, lamp: false,
    pen: { maps: ['gate', 'grove', 'hill'], say: '지금은 저 행렬에서 눈을 떼지 않는다.' },
    away: ['gatekeep', 'legion', 'trader', 'porter', 'donkey2', 'farmer', 'woman2', 'shepherd'],
    escort: { grove: ['with9a', 'with9b'] },
    day: [
      { goal: 'reach', at: 'gate', npc: 'front9', r: 1.1, before: 6,
        title: '무리 틈을 비집고 들어간다',
        how: '금색 ▼ 까지 — 외치는 사람들 사이로 걸어 들어갑니다',
        way: '돌계단 위, 병영 앞뜰 왼쪽',
        scene: [
          { w: '총독', t: '그러면 너희가 유대인의 왕이라 하는 이를 내가 어떻게 하랴' },
          { w: '무리', t: '그를 십자가에 못 박게 하소서' },
          { w: '총독', t: '어찜이냐 무슨 악한 일을 하였느냐' },
          { w: '무리', t: '십자가에 못 박게 하소서' },
          { w: '마리아', t: '(닷새 전 이 문에서는 호산나였다.)' },
          { w: '—', t: '빌라도가 무리에게 만족을 주고자 하여 바라바는 놓아 주고 예수는 채찍질하고 십자가에 못 박히게 넘겨 주니라', mark: 'm9out' }
        ] },

      { goal: 'tail', at: 'gate', npc: 'rear9', far: 7, before: 6,
        title: '끌려 나가시는 길을 따른다',
        how: '금색 ▼ 맨 뒤의 창 든 병사를 놓치지 않게 따라갑니다',
        way: '병영 앞뜰 → 문루 아래',
        lost: '어깨들에 가려 보이지 않는다.',
        scene: [
          { w: '—', t: '십자가에 못 박으려고 끌고 나가니라' },
          { w: '마리아', t: '(사람들 사이로 등만 보인다. 등만 보고 걷는다.)' },
          { w: '—', t: '마침 알렉산더와 루포의 아버지인 구레네 사람 시몬이 시골로부터 와서 지나가는데 그들이 그를 억지로 같이 가게 하여 예수의 십자가를 지우고', mark: 'm9simon' }
        ] },

      { goal: 'tail', at: 'grove', npc: 'rear9g', far: 7, min: 2.5, ring: true, before: 6,
        title: '멀찍이 따른다',
        how: '푸른 동그라미 안으로 다가서면 병사가 돌아봅니다 — 일곱 칸 안에서 떨어져 걷습니다',
        way: '올리브 뜰 위쪽 길 → 큰길 서쪽 끝',
        lost: '나무들에 가려 보이지 않는다.',
        seen: '창 든 병사가 돌아본다 — «물러서라.»',
        scene: [
          { w: '—', t: '또 백성과 및 그를 위하여 가슴을 치며 슬피 우는 여자의 큰 무리가 따라오는지라' },
          { w: '마리아', t: '(우는 것은 여자들뿐이다. 앞에서 걷던 열둘이 보이지 않는다.)' },
          { w: '—', t: '예수께서 돌이켜 그들을 향하여 이르시되', look: M('jesus9g') },
          { w: '선생님', t: '예루살렘의 딸들아 나를 위하여 울지 말고 너희와 너희 자녀를 위하여 울라' },
          { w: '마리아', t: '(저 걸음으로, 우리 걱정을 하신다.)' }
        ],
        say: '예수를 끌고 골고다라 하는 곳(번역하면 해골의 곳)에 이르러' },

      { goal: 'post', at: 'hill', npc: 'far9', r: 1.1, before: 6, mark: 'm9six',
        title: '멀리서 바라본다',
        how: '금색 ▼ 여인들 곁에 서 있습니다 — 창 든 병사들이 위로는 보내 주지 않습니다',
        way: '큰길 서쪽 끝 → 언덕 아래 왼편',
        away: '자리를 떴다 — 여인들 곁으로 돌아가면 이어집니다',
        scene: [
          { w: '—', t: '때가 제삼시가 되어 십자가에 못 박으니라' },
          { w: '지나가는 자', t: '아하 성전을 헐고 사흘에 짓는다는 자여' },
          { w: '대제사장', t: '그가 남은 구원하였으되 자기는 구원할 수 없도다' },
          { w: '—', t: '멀리서 바라보는 여자들도 있었는데 그 중에 막달라 마리아와 또 작은 야고보와 요세의 어머니 마리아와 또 살로메가 있었으니' },
          { w: '—', t: '이들은 예수께서 갈릴리에 계실 때에 따르며 섬기던 자들이요' },
          { w: '마리아', t: '(여기서는 보이지 않는다. 소리만 내려온다. 그래도 돌아가지 않는다.)' }
        ] },

      { goal: 'reach', at: 'hill', npc: 'near9', r: 1, before: 9,
        title: '소리 나는 쪽으로 올라간다',
        how: '금색 ▼ 까지 — 등불이 없습니다. 내려오는 사람들과 엇갈려, 창 든 열의 틈을 지나갑니다',
        way: '언덕 위, 불빛 하나가 있는 곳',
        scene: [
          { w: '—', t: '제육시가 되매 온 땅에 어둠이 임하여 제구시까지 계속하더니' },
          { w: '마리아', t: '(다들 내려간다. 아무도 나를 보지 않는다. 지금이다.)' }
        ] },

      { goal: 'listen', at: 'hill', npc: 'cross9', r: 4.2, before: 9, mark: 'm9nine',
        title: '가까이에서 듣는다',
        how: '금색 ▼ 가운데 십자가 곁에 머물면 들립니다',
        way: '언덕 위, 가운데 십자가',
        scene: [
          { w: '—', t: '예수의 십자가 곁에는 그 어머니와 이모와 글로바의 아내 마리아와 막달라 마리아가 섰는지라' },
          { w: '—', t: '예수께서 자기의 어머니와 사랑하시는 제자가 곁에 서 있는 것을 보시고 자기 어머니께 말씀하시되' },
          { w: '선생님', t: '여자여 보소서 아들이니이다', hold: 1.2 },
          { w: '—', t: '또 그 제자에게 이르시되' },
          { w: '선생님', t: '보라 네 어머니라', hold: 1.3 },
          { w: '마리아', t: '(남은 사람이 누구와 먹고 잘지를, 저기서도 챙기신다.)' }
        ] },

      { goal: 'scene', at: 'hill',
        title: '제9시',
        scene: [
          { w: '—', t: '그 후에 예수께서 모든 일이 이미 이루어진 줄 아시고 성경을 응하게 하려 하사 이르시되' },
          { w: '선생님', t: '내가 목마르다', hold: 1.3 },
          { w: '—', t: '예수께서 신 포도주를 받으신 후에 이르시되' },
          { w: '선생님', t: '다 이루었다', hold: 1.8, lock: 2 },
          { w: '—', t: '머리를 숙이니 영혼이 떠나가시니라', hold: 1.5, lock: 2 },
          { w: '—', t: '땅이 진동하며 바위가 터지고', fx: 'quake', lock: 2 },
          { w: '마리아', t: '(목마르다 하셨는데, 물 한 모금을 드리지 못했다.)' }
        ] }
    ],
    night: [],
    end: { title: '남은 스물넷', say: '해가 돌아왔는데 아무도 말하지 않는다.\n주머니에 스물넷이 그대로 있다. 물 한 모금 값도 쓰지 못했다.' }
  }, {
    gate: [
      /* ══ 병영 앞 — 아삽 · 롱기누스의 9일차와 같은 칸 · 같은 말 ══ */
      { id: 'pilate9', name: '총독', char: 'b17_pontius_pilate', at: [3, 9], firm: true, lines: ['(무리를 내려다본다)'] },
      { id: 'barabbas9', name: '바라바', char: 'b24_barabbas', at: [1, 9], goneAfter: 'm9out', lines: ['(묶인 손으로 무리를 본다)'] },
      march9('jesus9', '선생님', 'b01_jesus', [5, 9], [[5, 10], [13, 10], [13, 6]], { dir: 'down', lead: 'rear9', firm: true, lines: ['(아무 말씀으로도 대답하지 않는다)'] }),
      march9('van9', '창 든 병사', 'g22_legionary', [6.4, 9], [[6.4, 10], [14, 10], [14, 6]], { dir: 'down', lead: 'rear9', firm: true, lines: ['물러서라.'] }),
      march9('rear9', '창 든 병사', 'g22_legionary', [3.8, 10], [[2.6, 10], [12.6, 10], [13.4, 7]], { firm: true, lines: ['물러서라.'] }),
      { id: 'simon9', name: '시골서 오는 사람', char: 'b23_simon_cyrene', at: [16, 7], dir: 'left', vanish: true, lines: ['(무슨 일인지 묻지도 못하고 서 있다)'],
        moves: [{ on: 'm9simon', path: [[14, 7.4], [13.4, 6]], speed: 40 }] },
      /* 앞줄은 아삽의 회차와 같은 칸, 뒷줄은 마리아가 비집고 지나는 틈 (몸은 비켜 줍니다 — firm 이 아닙니다) */
      ...crowd([
        ['cr9a', 'g29_pilgrim_father', [1, 11], 'up'], ['cr9b', 'g30_pilgrim_mother', [2, 11], 'up'], ['cr9c', 'g08_boy', [3, 11], 'up'], ['cr9d', 'g01_laborer', [4, 11], 'up'],
        ['cr9e', 'g32_diaspora_pilgrim', [7, 11], 'up'], ['cr9f', 'g06_old_woman', [8, 11], 'up'], ['cr9g', 'g03_fisherman', [9, 11], 'up'], ['cr9h', 'g09_girl', [10, 11], 'up'],
        ['cr9i', 'g31_traveler', [2, 13], 'up'], ['cr9j', 'g05_old_man', [8, 13], 'up'],
        ['cr9k', 'g26_wealthy_merchant', [11, 12], 'up'], ['cr9l', 'g01_laborer', [10, 13], 'left'], ['cr9m', 'g16_pharisee', [12, 13], 'up'],
        ['cr9n', 'g29_pilgrim_father', [9, 14], 'up'], ['cr9o', 'g31_traveler', [11, 14], 'up'], ['cr9p', 'g12_cloth_merchant', [13, 14], 'left'], ['cr9q', 'g32_diaspora_pilgrim', [12, 15], 'up']
      ], CRY9).map(p => Object.assign(p, { name: '외치는 사람', hush: 'm9out', lines: ['…'] }))
    ],
    grove: [
      /* ══ 성문 밖 — 앞에서부터 병사 · 예수 · 시몬 · 병사. [16, 6] 의 돌무더기를 비켜 15열로 내려와 큰길을 서쪽으로 ══ */
      march9('van9g', '창 든 병사', 'g22_legionary', [15, 12.4], [[15, 13], [0, 13]], { dir: 'down', lead: 'rear9g', speed: 34, firm: true, lines: ['물러서라.'] }),
      march9('jesus9g', '선생님', 'b01_jesus', [15, 10.8], [[15, 13], [0, 13]], { dir: 'down', lead: 'rear9g', speed: 34, firm: true }),
      march9('simon9g', '시골서 온 사람', 'b23_simon_cyrene', [15, 8.2], [[15, 13], [0, 13]], { dir: 'down', lead: 'rear9g', speed: 34, lines: ['(무거운 나무를 지고 간다)'] }),
      march9('rear9g', '창 든 병사', 'g22_legionary', [15, 6.8], [[15, 13], [0, 13]], { dir: 'down', speed: 34, firm: true, lines: ['물러서라.'] }),
      { id: 'with9a', name: '함께 온 여인', char: 'g30_pilgrim_mother', at: [17, 4], dir: 'down', lines: ['(가슴을 친다)'] },
      { id: 'with9b', name: '함께 온 여인', char: 'g02_housewife', at: [17, 3], dir: 'down', lines: ['(소리 없이 운다)'] }
    ],
    hill: [
      /* ══ 언덕 — 롱기누스의 9일차와 같은 칸. 십자가 셋은 나무 기둥뿐이고, 그 위의 몸은 그리지 않습니다 ══ */
      { id: 'cross9l', name: '강도', sprite: 'x18_cross', at: [10, 3], firm: true, lines: ['(우편의 십자가)'] },
      { id: 'cross9', name: '선생님', sprite: 'x18_cross', at: [13, 3], firm: true, lines: ['(가운데 십자가)'] },
      { id: 'cross9r', name: '강도', sprite: 'x18_cross', at: [16, 3], firm: true, lines: ['(좌편의 십자가)'] },
      { id: 'cent9', name: '백부장', char: 'g23_centurion', at: [16, 6], dir: 'up', lines: ['(가운데를 올려다보고 있다)'] },
      { id: 'dice9a', name: '병사', char: 'g22_legionary', at: [5, 5], dir: 'right', lines: ['네 차례다.'] },
      { id: 'dice9b', name: '병사', char: 'g22_legionary', at: [7, 5], dir: 'left', lines: ['속옷은 통으로 짰다. 찢기 아깝다.'] },
      { id: 'dice9c', name: '병사', char: 'g22_legionary', at: [6, 4], dir: 'down', lines: ['(옷을 네 깃으로 나눈다)'] },
      ...[8, 10, 12, 14, 16, 18].map((c, i) => ({ id: 'line9' + i, name: '창 든 병사', char: 'g22_legionary', at: [c, 8], dir: 'down', firm: true, lines: ['물러서라.'] })),
      /* 어둠 속의 불빛 하나 — 목판을 쥔 군인의 등불 (롱기누스의 «등불 한 뼘») */
      { id: 'scribe9', name: '등불 든 군인', char: 'p3_longinus', at: [14.8, 5.4], dir: 'up', light: true, lightR: 118, after: 'm9six', lines: ['(목판을 쥔 채 서 있다. 고개를 들지 않는다)'] },
      leave9('mock9a', '지나가는 자', 'g31_traveler', [9, 11], 'up', [[10.4, 13], [12, 16], [12, 17]], { murmur: '아하 성전을 헐고 사흘에 짓는다는 자여', hush: 'm9six' }),
      leave9('mock9b', '대제사장', 'g19_temple_priest', [19, 10], 'up', [[16, 13], [13, 16], [13, 17]], { murmur: '그가 남은 구원하였으되 자기는 구원할 수 없도다', hush: 'm9six' }),
      leave9('mock9c', '서기관', 'g18_scribe', [20, 11], 'up', [[17, 14], [13.4, 16], [13.4, 17]], { murmur: '이스라엘의 왕 그리스도가 지금 십자가에서 내려와 우리가 보고 믿게 할지어다', hush: 'm9six' }),
      leave9('look9a', '구경하는 사람', 'g26_wealthy_merchant', [14, 12], 'up', [[13, 15], [13, 17]]),
      leave9('look9b', '구경하는 사람', 'g29_pilgrim_father', [12, 10], 'up', [[11.6, 14], [12, 17]]),
      { id: 'stand9', name: '곁에 선 사람', char: 'g01_laborer', at: [11, 10], dir: 'up' },
      { id: 'simon9h', name: '시골서 온 사람', char: 'b23_simon_cyrene', at: [15, 11], dir: 'up', lines: ['(어깨를 주무른다. 여기까지 지고 온 어깨다)'] },
      /* 멀리서 바라보는 여자들 (막 15:40) · 십자가 곁에 선 이들 (요 19:25–26) */
      { id: 'far9a', name: '함께 온 여인', char: 'g30_pilgrim_mother', at: [5, 14], dir: 'up', lines: ['(멀리서 바라보고 있다)'] },
      { id: 'far9b', name: '함께 온 여인', char: 'g02_housewife', at: [3, 14], dir: 'up', lines: ['(멀리서 바라보고 있다)'] },
      { id: 'mother9', name: '그 어머니', char: 'b02_mary_mother', at: [12, 4.4], dir: 'up', after: 'm9six', lines: ['(아들을 올려다보고 있다)'] },
      { id: 'john9', name: '요한', char: 'b08_john_apostle', at: [14, 4.4], dir: 'up', after: 'm9six', lines: ['(입술을 깨물고 있다)'] },
      { id: 'aunt9', name: '곁에 선 여인', char: 'g06_old_woman', at: [11, 4.8], dir: 'right', after: 'm9six', lines: ['(그 어머니의 팔을 붙들고 있다)'] }
    ]
  }, {
    gate: [{ id: 'front9', at: [9, 12], name: '앞줄 뒤' }],
    hill: [
      { id: 'far9', at: [4, 14], name: '멀리서 보는 자리' },
      { id: 'near9', at: [13, 6.2], name: '십자가 곁' }           // 그 어머니와 그 제자 사이, 가운데 십자가 아래
    ]
  });
  leap('9a', 'm9six', 6);                          // 바라보기가 끝나면 제6시 — 어둠
  leap('9a', 'm9nine', 9);                         // 엿듣기가 끝나면 제9시 — 어둠이 걷히기 시작합니다

  /* 제6시 전의 막음 — 창 든 열이 구경꾼을 올려 보내지 않습니다. 9행 위로 발을 들이면 물러섬에 셉니다 */
  let held9 = 0;
  reset(() => { held9 = 0; });
  tick('9a', (dt, free, g) => {
    if (held9 > 0) held9 -= dt;
    if (g.map() !== 'hill' || Q.flag('m9six')) return;
    const p = g.player, top = 9 * TILE + 2;
    if (p.y >= top) return;
    p.y = top;
    if (held9 > 0) return;
    held9 = 4;
    Q.rec('seen', 1);
    g.toast('창 든 병사', '물러서라.');
    if (g.refuse) g.refuse();
  });

  /* ══════════════════════════════════════════
     9일차 · 해 질 녘 (성 밖 언덕 → 올리브 뜰의 무덤 → 골목) — 막 15:42–47 · 요 19:39–40 · 마 27:61 · 눅 23:54–56
     둔 곳을 끝까지 보는 사람이 마리아입니다. 못 건너에 앉아 어디에 뉘었는지 외워 두고, 집에 있는 것으로 향품과 향유를 쌉니다.
     마리아의 일은 성경에 적힌 일이라 놓치게 두지 않습니다 — 시계는 제12시 바로 앞에서 기다리고, 셈에는 해가 얼마나 남았는지만 적힙니다
     ══════════════════════════════════════════ */
  const bear9 = (id, name, char, at, path, o) => Object.assign({ id, name, char, at, dir: 'down', mode: 'march', speed: 26, trigger: 'tail', path, firm: true, lines: ['(말없이 걷는다)'] }, o);
  chunk({
    n: 9, key: '9b', start: 'hill', at: [12, 8], dir: 'up', dayName: '9일차 · 해 질 녘',
    dayNote: '롱기누스가 창을 거두고, 아삽이 좌판을 걷던 저녁',
    who: '막달라 마리아 · 갈릴리에서 따라온 여인',
    aim: '어디에 두는지 끝까지 본다. 바르러 다시 와야 한다.',
    role: ROLE,
    route: [
      ['성 밖 언덕 → 올리브 뜰', '요셉과 니고데모를 따라간다'],
      ['못 건너', '무덤을 향하여 앉는다'],
      ['골목의 묵는 집', '해 지기 전에 향품과 향유를 싼다']
    ],
    len: { day: 600, night: 0, dusk: 0, hold: true, eve: 11 },
    pen: { maps: ['hill', 'grove', 'lower'], say: '어디에 두는지 보기 전에는 돌아서지 않는다.' },
    away: ['farmer', 'woman2', 'shepherd', 'woman', 'boy', 'patrol', 'carrier'],
    escort: { hill: ['with9h'], grove: ['with9t'] },
    sitAt: { grove: [7, 6] },
    day: [
      { goal: 'cut', to: 'hill', at: [12, 8], dir: 'up', hour: 10,
        title: '저물었을 때', lab: '9일차 · 제10시', name: '성 밖 언덕',
        say: '이 날은 준비일 곧 안식일 전날이므로 저물었을 때에' },

      { goal: 'tail', at: 'hill', legs: [{ at: 'hill', npc: 'nicod9h' }, { at: 'grove', npc: 'nicod9g' }], far: 5,
        title: '따라가 둔 곳을 본다',
        how: '금색 ▼ 세마포를 맞든 두 사람을 다섯 칸 안에서 따라갑니다',
        way: '언덕 아래 자갈길 → 올리브 뜰 왼쪽 위',
        lost: '두 사람이 나무 뒤로 사라졌다. 서두른다.',
        scene: [
          { w: '—', t: '아리마대 사람 요셉이 와서 당돌히 빌라도에게 들어가 예수의 시체를 달라 하니 이 사람은 존경 받는 공회원이요 하나님의 나라를 기다리는 자라' },
          { w: '—', t: '일찍이 예수께 밤에 찾아왔던 니고데모도 몰약과 침향 섞은 것을 백 리트라쯤 가지고 온지라' },
          { w: '—', t: '이에 예수의 시체를 가져다가 유대인의 장례 법대로 그 향품과 함께 세마포로 쌌더라' },
          { w: '마리아', t: '(두 사람 손이 떨린다. 나는 걸음을 센다.)' }
        ] },

      { goal: 'post', at: 'grove', npc: 'seat9', r: 0.6,
        title: '무덤을 향하여 앉는다',
        how: '금색 ▼ 못 건너에 서면 앉습니다 — 자리를 지키면 끝까지 보입니다',
        way: '못 오른편, 무덤 맞은편',
        away: '일어섰다 — 돌아가 앉으면 이어집니다',
        scene: [
          { w: '—', t: '요셉이 세마포를 사서 예수를 내려다가 그것으로 싸서 바위 속에 판 무덤에 넣어 두고', mark: 'm9laid' },
          { w: '—', t: '돌을 굴려 무덤 문에 놓으매', mark: 'm9stone', fx: 'shake' },
          { w: '—', t: '막달라 마리아와 요세의 어머니 마리아가 예수 둔 곳을 보더라', mark: 'm9gone' },
          { w: '마리아', t: '(문에서 몇 걸음인지, 어느 쪽에 뉘었는지. 외워 둔다. 바르러 와야 한다.)' },
          { w: '—', t: '거기 막달라 마리아와 다른 마리아가 무덤을 향하여 앉았더라' }
        ] },

      { goal: 'cut', to: 'lower', at: [3, 13], dir: 'up', hour: 11,
        title: '묵는 집으로', lab: '9일차 · 제11시', name: '골목의 묵는 집',
        say: '돌아가 향품과 향유를 준비하더라' },

      { goal: 'act', at: 'lower', npcs: ['spice9', 'oil9'], hold: 1.3, before: 12,
        title: '해 지기 전에 향품을 싼다',
        how: '금색 ▼ 두 곳 — 향품 · 향유. 앞에서 SPACE 를 누르고 있기',
        way: '기름 항아리 양옆' }
    ],
    night: [],
    end: { title: '모자란 것', say: '이 날은 준비일이요 안식일이 거의 되었더라\n싸 놓고 보니 한 줌이다. 안식일이 지나면, 남은 돈으로 더 산다.' }
  }, {
    hill: [
      { id: 'cross9bl', name: '십자가', sprite: 'x18_cross', at: [10, 3], firm: true, lines: ['(내려다볼 수가 없다)'] },
      { id: 'cross9bc', name: '십자가', sprite: 'x18_cross', at: [13, 3], firm: true, lines: ['(비어 있다)'] },
      { id: 'cross9br', name: '십자가', sprite: 'x18_cross', at: [16, 3], firm: true, lines: ['(내려다볼 수가 없다)'] },
      bear9('joseph9h', '아리마대 요셉', 'b22_joseph_arimathea', [12.2, 6], [[12.2, 16], [12.2, 17]], { vanish: true, lead: 'nicod9h' }),
      bear9('nicod9h', '니고데모', 'b21_nicodemus', [13.8, 6], [[13.8, 16], [13.8, 17]], { vanish: true }),
      { id: 'with9h', name: '요세의 어머니 마리아', char: 'g30_pilgrim_mother', at: [11, 9], dir: 'up', lines: ['(옷자락을 꼭 쥐고 있다)'] }
    ],
    grove: [
      bear9('joseph9g', '아리마대 요셉', 'b22_joseph_arimathea', [1, 9], [[1, 6], [1.3, 5.6]], { dir: 'up', speed: 22, lead: 'nicod9g',
        moves: [{ on: 'm9laid', path: [[0.8, 5.2]], dir: 'right', speed: 30 }, { on: 'm9gone', path: [[0.8, 7], [1, 13], [0, 13]], speed: 46, vanish: true }] }),
      bear9('nicod9g', '니고데모', 'b21_nicodemus', [1, 11.7], [[1, 8.4]], { dir: 'up', speed: 22,
        moves: [{ on: 'm9laid', path: [[1.7, 6.5]], dir: 'up', speed: 40 }, { on: 'm9gone', path: [[1, 8], [1, 13], [0, 13]], speed: 42, vanish: true }] }),
      { id: 'stone9', name: '큰 돌', sprite: 'n07_boulder', at: [2, 5], firm: true, after: 'm9stone', lines: ['(밀어 본다. 꿈쩍하지 않는다)'] },
      { id: 'with9t', name: '요세의 어머니 마리아', char: 'g30_pilgrim_mother', at: [2, 14], dir: 'up', lines: ['(무덤 쪽을 보고 있다)'] }
    ]
  }, {
    grove: [{ id: 'seat9', at: [7, 6], name: '못 건너' }],
    lower: [
      { id: 'spice9', at: [2, 12], name: '향품', act: { label: '향품을 싼다', say: '집에 있던 것을 다 긁어모았다. 한 줌이다.' } },
      { id: 'oil9', at: [4, 12], name: '향유', act: { label: '향유 병을 막는다', say: '작은 병 하나. 밀랍으로 막는다.' } },
      { id: 'lamp9', at: [3, 11.6], name: '등불', light: true, lightR: 84 }
    ]
  });

  /* 곁의 마리아도 함께 앉습니다 (마 27:61 «막달라 마리아와 다른 마리아가 무덤을 향하여 앉았더라») —
     내가 앉아 있는 동안은 내 발자국을 밟는 대신 오른편으로 와서 앉고, 일어서면 다시 뒤따릅니다 */
  const BESIDE9 = [8.1, 6.3], beside9 = { on: false, x: 0, y: 0 };
  reset(() => { beside9.on = false; });
  tick('9b', (dt, free, g) => {
    const n = g.map() === 'grove' ? nOf('grove', 'with9t') : null;
    if (!n) return;
    if (!g.player.sit || g.player.moving) { beside9.on = n.sit = false; return; }
    if (!beside9.on) Object.assign(beside9, { on: true, x: n.x, y: n.y });
    const dx = BESIDE9[0] * TILE + (TILE - n.w) / 2 - beside9.x, dy = BESIDE9[1] * TILE + TILE - n.h - 6 - beside9.y;
    const d = Math.hypot(dx, dy), k = d > 1 ? Math.min(d, 46 * dt) / d : 0;
    n.x = beside9.x += dx * k; n.y = beside9.y += dy * k;
    n.moving = k > 0; n.sit = !k;
    n.dir = !k ? 'left' : Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
    n.animT = k ? n.animT + dt * 6 : 0; n.frame = Math.floor(n.animT) % 4;
  });

  /* 해가 얼마나 남았는가 — 제12시(540초)까지 남은 초. 하루가 닫히면 시계가 끝으로 가므로 그 앞의 값을 붙들어 둡니다 */
  let sun9 = 60;
  tick('9b', () => { if (!Q.isOver()) sun9 = 540 - NS.Clock.elapsed(); });

  /* 세마포에 싼 것 — 두 사람이 맞들고 갑니다. 그림은 세마포뿐이고, 무덤에 넣어 두면(m9laid) 잦아듭니다 */
  let linen9 = 1;
  reset(() => { linen9 = 1; });
  tick('9b', dt => { if (Q.flag('m9laid')) linen9 = Math.max(0, linen9 - dt / 1.2); });
  function drawLinen(ctx, ox, oy) {
    if (linen9 <= 0 || !Q.plan() || Q.plan().key !== '9b') return;
    const g = NS.Game, m = g.map(), k = m === 'hill' ? 'h' : m === 'grove' ? 'g' : '';
    const a = k && nOf(m, 'joseph9' + k), b = k && nOf(m, 'nicod9' + k);
    if (!a || !b || a.off || b.off) return;
    const x1 = a.x + a.w / 2 - ox, y1 = a.y + a.h - 17 - oy, x2 = b.x + b.w / 2 - ox, y2 = b.y + b.h - 17 - oy;
    const dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy);
    if (d < 8 || d > 4 * TILE) return;
    ctx.save();
    ctx.globalAlpha = linen9;
    ctx.translate(x1, y1); ctx.rotate(Math.atan2(dy, dx));
    ctx.fillStyle = '#8d836d'; ctx.beginPath(); ctx.ellipse(d / 2, 5, d / 2 + 1, 5, 0, 0, 6.2832); ctx.globalAlpha = linen9 * 0.35; ctx.fill();
    ctx.globalAlpha = linen9;
    ctx.fillStyle = '#e9e0cb'; ctx.strokeStyle = '#a99a7a'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(d / 2, 0, d / 2 + 2, 6, 0, 0, 6.2832); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#c9bb9b';
    for (let x = 8; x < d - 4; x += 8) { ctx.beginPath(); ctx.moveTo(x, -5); ctx.lineTo(x + 3, 5); ctx.stroke(); }
    ctx.restore();
  }

  /* ══════════════════════════════════════════
     11일차 새벽 · 이름 (골목 → 성문 → 올리브 뜰 → 다락방 → 올리브 뜰) — 막 16:1–4, 8 · 마 28:4 · 요 20:1–2, 10–17
     마리아가 찾는 것은 시체입니다. «어디 두었는지» 를 세 번 묻습니다 — 베드로에게(요 20:2), 무덤 안의 두 천사에게(20:13), 동산지기에게(20:15).
     동산지기는 처음부터 무덤 가까이에 등을 보이고 서 있습니다. 대답은 어디인지가 아니라 이름입니다(20:16) —
     그 한마디에 날이 새고(len.dawn), 멎었던 곡이 돌아옵니다(bgm). 이름표는 마리아가 돌이켜 «랍오니» 할 때에야 «선생님» 이 됩니다(rename).
     무덤 안의 말소리는 말이 들렸다는 것만 적습니다. 마리아는 돌이 옮겨진 것을 보고 곧장 돌아섰으니까요(20:1–2).
     찾아다니기는 20:10 과 20:11 사이에 둡니다 — 20:11 부터 16 까지가 끊기지 않게
     ══════════════════════════════════════════ */
  const run11 = (id, name, char, at, path, o) => Object.assign({ id, name, char, at, dir: 'right', mode: 'march', speed: 112, path, vanish: true, lines: ['…'] }, o);
  chunk({
    n: 11, key: '11a', start: 'lower', at: [3, 13], dir: 'right', dayName: '11일차 · 새벽',
    dayNote: '안식 후 첫날, 아직 어두울 때 — 닛시가 무덤 앞에 쓰러져 있던 새벽',
    gap: { lab: '안식일', title: '주머니 셈 — 맨 끝 줄',
           say: '계명을 따라 안식일에 쉬더라\n안식일이 지나매 … 가서 예수께 바르기 위하여 향품을 사다 두었다가\n\n향품. 값: 남은 돈 전부.' },
    who: '막달라 마리아 · 두 여인과 함께',
    aim: '무덤으로 간다. 선생님의 몸에 향품을 바른다.',
    role: ROLE,
    route: [
      ['골목 → 성문 → 올리브 뜰', '등불 하나로 셋이 걷는다'],
      ['무덤', '돌이 굴려져 있다'],
      ['동산', '어디 두었는지 — 찾는다']
    ],
    len: { day: 600, night: 0, dusk: 0, hold: true, dawn: { until: 'm11named' } },
    bgm: { until: 'm11named' },
    pen: { maps: ['lower', 'gate', 'grove', 'upper', 'roof'], say: '지금은 무덤으로 간다.' },
    away: ['host2', 'woman', 'boy', 'patrol', 'carrier', 'gatekeep', 'legion', 'trader', 'porter', 'farmer', 'torch', 'shepherd', 'woman2'],
    escort: { lower: ['with11l', 'with11m'], gate: ['with11t', 'with11u'], grove: ['with11g', 'with11h'] },
    day: [
      { goal: 'reach', at: 'grove', npc: 'near11', r: 1.6,
        title: '향품을 들고 무덤으로 간다',
        how: '금색 ▼ 까지 — 등불 하나로 셋이 걷습니다',
        way: '골목 가운데 큰길 위 → 성문 → 올리브 뜰 왼쪽 위',
        scene: [
          { w: '—', t: '안식 후 첫날 매우 일찍이 해 돋을 때에 그 무덤으로 가며' },
          { w: '함께 온 여인', t: '누가 우리를 위하여 무덤 문에서 돌을 굴려 주리요' },
          { w: '마리아', t: '(굴리는 것을 내가 보았다. 장정 둘이 매달려서 굴렸다.)' },
          { w: '마리아', t: '(향품이 무겁다. 주머니는 비었다.)' }
        ] },

      { goal: 'act', at: 'grove', npcs: ['stone11', 'guard11'], hold: 0.9,
        title: '무덤 앞을 살핀다',
        how: '금색 ▼ 두 곳 — 비켜난 돌 · 쓰러진 사람. 앞에서 SPACE 를 누르고 있기',
        way: '바위 무덤 곁' },

      { goal: 'scene', at: 'grove',
        title: '무덤 안의 말소리',
        scene: [
          { w: '—', t: '무덤 안에서 말소리가 들린다. 함께 온 둘이 굳어 선다.', fx: 'shake' },
          { w: '마리아', t: '(무슨 말인지 들리지 않는다. 뉘었던 자리가 비어 있다. 그것만 보인다.)' },
          { w: '—', t: '여자들이 몹시 놀라 떨며 나와 무덤에서 도망하고 무서워하여 아무에게 아무 말도 하지 못하더라', mark: 'm11fled' }
        ] },

      { goal: 'reach', at: 'grove', npc: 'man11', r: 1.7,
        title: '위쪽 길로 달려 나간다',
        how: 'SHIFT 로 달립니다 — 성문 쪽에서 누가 마주 옵니다',
        way: '올리브 뜰 위쪽 길' },

      { goal: 'decide', at: 'grove',
        title: '길에서 만난 사내',
        lab: '11일차 · 새벽',
        choice: { q: '장부를 든 사내가 걸음을 멈춘다.\n«…무슨 일이오?»',
          opts: [
            { label: '말한다', lock: true, why: '입이 열리지 않는다.' },
            { label: '달린다', say: '대답하지 못하고 지나쳐 달린다. 손에 향품을 그대로 들었다.' }
          ] } },

      { goal: 'cut', to: 'upper', at: [8, 8], dir: 'left',
        title: '다락방으로 달린다', lab: '11일차 · 새벽', name: '큰 다락방',
        say: '시몬 베드로와 예수께서 사랑하시던 그 다른 제자에게 달려가서 말하되' },

      { goal: 'talkTo', at: 'upper', npc: 'peter11a', mark: 'm11ran',
        title: '베드로에게 묻는다',
        how: '금색 ▼ 베드로 앞에서 SPACE',
        way: '방 아래쪽, 문 앞' },

      { goal: 'scene', at: 'upper',
        title: '둘이 달려 나간다',
        scene: [
          { w: '—', t: '베드로와 그 다른 제자가 나가서 무덤으로 갈새' },
          { w: '마리아', t: '(나도 다시 간다. 내가 찾아야 한다.)' }
        ] },

      { goal: 'cut', to: 'grove', at: [2, 7], dir: 'up',
        title: '다시 무덤 앞', lab: '11일차 · 새벽', name: '올리브 뜰',
        say: '이에 두 제자가 자기들의 집으로 돌아가니라' },

      { goal: 'act', at: 'grove', npcs: ['seek11a', 'seek11b', 'seek11c'], hold: 1,
        title: '어디 두었는지 — 동산을 찾아다닌다',
        how: '금색 ▼ 세 곳 — 감람나무 밑 · 우물가 · 기름 짜는 뜰. 앞에서 SPACE 를 누르고 있기',
        way: '무덤 아래에서 동산 오른쪽 끝까지' },

      { goal: 'act', at: 'grove', npc: 'look11', hold: 1.5, tears: true, mark: 'm11asked2',
        title: '울면서 무덤 안을 들여다본다',
        how: '금색 ▼ 무덤 문 앞에서 SPACE 를 누르고 있기',
        way: '바위 밑, 굴려진 돌 왼쪽' },

      { goal: 'talkTo', at: 'grove', npc: 'gard11', tears: true,
        title: '동산지기에게 묻는다',
        how: '금색 ▼ 뒤에 서 있는 그 사람 앞에서 SPACE',
        way: '무덤 바로 아래' },

      { goal: 'scene', at: 'grove',
        title: '이름',
        scene: [
          { w: '—', t: '…', mark: 'm11away', hold: 0.7, lock: 1.5 },
          { w: '동산지기', t: '마리아야', mark: 'm11named', hold: 1.7, lock: 3 },
          { w: '마리아', t: '랍오니', mark: 'm11turn', hold: 1.5, lock: 2 },
          { w: '—', t: '(이는 선생님이라는 말이라)' },
          { w: '선생님', t: '나를 붙들지 말라 내가 아직 아버지께로 올라가지 아니하였노라' },
          { w: '선생님', t: '너는 내 형제들에게 가서 이르되 내가 내 아버지 곧 너희 아버지, 내 하나님 곧 너희 하나님께로 올라간다 하라' },
          { w: '마리아', t: '(어디 두었느냐고 세 번을 물었다. 대답은 내 이름이었다.)', hold: 1.2 }
        ] }
    ],
    night: [],
    end: { title: '이름', say: '손에 향품이 그대로 있다. 셈은 나중이다.\n먼저 전할 말이 있다.' }
  }, {
    lower: [
      { id: 'with11l', name: '함께 온 여인', char: 'g30_pilgrim_mother', at: [2, 13], dir: 'right', lines: ['(향유 병을 품에 안고 있다)'] },
      { id: 'with11m', name: '함께 온 여인', char: 'g02_housewife', at: [2, 12], dir: 'right', lines: ['(세마포 조각을 접어 들었다)'] }
    ],
    gate: [
      { id: 'with11t', name: '함께 온 여인', char: 'g30_pilgrim_mother', at: [15, 20], dir: 'up', lines: ['(향유 병을 품에 안고 있다)'] },
      { id: 'with11u', name: '함께 온 여인', char: 'g02_housewife', at: [13, 20], dir: 'up', lines: ['(세마포 조각을 접어 들었다)'] }
    ],
    grove: [
      { id: 'with11g', name: '함께 온 여인', char: 'g30_pilgrim_mother', at: [17, 3], dir: 'left', goneAfter: 'm11fled', lines: ['(향유 병을 품에 안고 있다)'] },
      { id: 'with11h', name: '함께 온 여인', char: 'g02_housewife', at: [15, 3], dir: 'left', goneAfter: 'm11fled', lines: ['(세마포 조각을 접어 들었다)'] },
      run11('flee11a', '함께 온 여인', 'g30_pilgrim_mother', [5.4, 4.2], [[10, 4.2], [14, 2.6], [15, 2]], { after: 'm11fled' }),
      run11('flee11b', '함께 온 여인', 'g02_housewife', [4.6, 4.4], [[10, 4.6], [15, 3], [16, 2]], { after: 'm11fled', speed: 104 }),
      { id: 'stone11', name: '굴려진 돌', sprite: 'n07_boulder', at: [4, 3], firm: true, lines: ['(무덤 문에서 비켜나 있다)'],
        act: { label: '비켜난 돌', scene: [
          { w: '—', t: '눈을 들어본즉 벌써 돌이 굴려져 있는데 그 돌이 심히 크더라' },
          { w: '마리아', t: '(누가 먼저 왔다 갔다.)' }
        ] } },
      /* 죽은 사람과 같이 된 파수꾼들 — 닛시와 로마 병사 둘 (닛시의 11일차 새벽과 같은 칸) */
      { id: 'guard11', name: '쓰러진 경비병', char: 'p2_nitssi', at: [6, 4], lie: true, dir: 'left', goneAfter: 'm11ran', lines: ['(숨은 쉰다)'],
        act: { label: '쓰러진 사람', scene: [
          { w: '—', t: '지키던 자들이 그를 무서워하여 떨며 죽은 사람과 같이 되었더라' },
          { w: '마리아', t: '(코끝에 손등을 대 본다. 숨은 쉰다.)' }
        ] } },
      { id: 'guard11r', name: '쓰러진 병사', char: 'g22_legionary', at: [7, 2], lie: true, dir: 'right', goneAfter: 'm11ran', lines: ['(창이 손에서 굴러나 있다)'] },
      { id: 'guard11s', name: '쓰러진 병사', char: 'g22_legionary', at: [9, 3], lie: true, dir: 'left', goneAfter: 'm11ran', lines: ['(눈을 감고 있다)'] },
      { id: 'man11', name: '길에서 만난 사내', char: 'p1_asaph', at: [15, 4], dir: 'left', mode: 'march', speed: 46, path: [[15, 4], [12, 4]], after: 'm11fled', goneAfter: 'm11ran', light: true, lightR: 70, lines: ['…무슨 일이오?'] },
      /* 동산지기 — 무덤에서 돌이키면 보이는 못가에, 처음부터 거기 서 있습니다. 바로 위가 물이라 마리아는 늘 곁이나 앞에 섭니다 —
         이름을 부르실 때 그분의 얼굴이 화면에 보입니다 */
      Object.assign({ id: 'gard11', at: [4, 8], dir: 'up', after: 'm11ran', rename: { after: 'm11turn', to: '선생님' }, lines: ['(등을 보이고 서 있다)'],
        say: [
          { w: '—', t: '이 말을 하고 뒤로 돌이켜 예수께서 서 계신 것을 보았으나 예수이신 줄은 알지 못하더라' },
          { w: '동산지기', t: '여자여 어찌하여 울며 누구를 찾느냐' },
          { w: '—', t: '마리아는 그가 동산지기인 줄 알고 이르되' },
          { w: '마리아', t: '주여 당신이 옮겼거든 어디 두었는지 내게 이르소서 그리하면 내가 가져가리이다' }
        ] }, LORD, { name: '동산지기' })
    ],
    upper: [
      { id: 'peter11a', name: '베드로', char: 'b05_peter', at: [6, 8], dir: 'right', vanish: true, lines: ['(벌써 문 쪽을 본다)'],
        moves: [{ on: 'm11ran', path: [[7.4, 8.6], [7.4, 10]], speed: 120 }],
        say: [{ w: '마리아', t: '사람들이 주님을 무덤에서 가져다가 어디 두었는지 우리가 알지 못하겠다' }] },
      { id: 'john11a', name: '요한', char: 'b08_john_apostle', at: [9, 7], dir: 'left', vanish: true, lines: ['(벌써 신을 신고 있다)'],
        moves: [{ on: 'm11ran', path: [[8.4, 8.4], [8, 10]], speed: 140 }] }
    ]
  }, {
    grove: [
      { id: 'near11', at: [5, 4], name: '무덤 앞' },
      { id: 'seek11a', at: [2, 11], name: '감람나무 밑', act: { label: '감람나무 밑', say: '새로 판 흙이 없다.' } },
      { id: 'seek11b', at: [9, 13], name: '우물가', act: { label: '우물가', say: '여럿이 쉬어 간 자국이 없다.' } },
      { id: 'seek11c', at: [25, 21], name: '기름 짜는 뜰', act: { label: '기름 짜는 뜰', say: '수레 자국도 없다. 어디에도 없다.' } },
      { id: 'look11', at: [2, 5], name: '무덤 안', act: { label: '무덤 안', scene: [
        { w: '—', t: '마리아는 무덤 밖에 서서 울고 있더니 울면서 구부려 무덤 안을 들여다보니' },
        { w: '—', t: '흰 옷 입은 두 천사가 예수의 시체 뉘었던 곳에 하나는 머리 편에, 하나는 발 편에 앉았더라', mark: 'm11white' },
        { w: '흰 옷 입은 이', t: '여자여 어찌하여 우느냐' },
        { w: '마리아', t: '사람들이 내 주님을 옮겨다가 어디 두었는지 내가 알지 못함이니이다' }
      ] } },
      { id: 'white11', at: [2, 4.7], name: '흰 빛', light: true, lightR: 96, after: 'm11white', goneAfter: 'm11asked2' }
    ]
  });
  /* 묻고 나서 마리아는 다시 무덤 쪽을 봅니다. 이름을 부르시는 때 그분은 마리아를 보고 계시고,
     마리아는 그 소리에 돌이킵니다 (요 20:16 «마리아가 돌이켜») */
  const toward = (a, b) => {                       // a 가 b 를 보는 쪽
    const dx = b.x + b.w / 2 - a.x - a.w / 2, dy = b.y + b.h - a.y - a.h;
    return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
  };
  let faced = '';
  reset(() => { faced = ''; });
  tick('11a', (dt, free, g) => {
    const n = g.map() === 'grove' ? nOf('grove', 'gard11') : null;
    if (!n || n.off) return;
    const p = g.player, to = toward(p, n), now = Q.flag('m11turn') ? 'turn' : Q.flag('m11away') ? 'away' : '';
    if (Q.flag('m11named')) n.dir = toward(n, p);
    if (now && now !== faced && !p.moving) { faced = now; p.dir = now === 'turn' ? to : to === 'up' ? 'down' : 'up'; }
  });

  /* ══════════════════════════════════════════
     11일차 낮 · 전하기 (올리브 뜰 → 성문 → 골목 → 옥상 → 다락방 → 옥상) — 요 20:17–18 · 눅 24:10–11
     전하는 말은 언제나 한마디 «내가 주를 보았다» 입니다(요 20:18). 꼭 전할 사람은 제자들, 그리고 이름을 아는 아이 하나.
     가는 길의 넷 — 롱기누스 · 총독의 창 든 병사 · 닛시 · 아삽 — 은 저마다의 11일차에 서 있던 그 칸에 서 있고,
     대꾸는 그 사람의 이야기를 어떻게 마쳤는지(x:…)에 따라 갈립니다. 아직 안 한 이야기는 else 입니다
     ══════════════════════════════════════════ */
  door('roof', { c: 12, r: 3, to: 'upper', at: [7, 9], dir: 'up', days: ['11b'] });      // 다락방 문 — 전하러 가는 날에만
  const SAW = { w: '마리아', t: '내가 주를 보았다' };
  /* 다락방의 자리 — 베드로의 11일차 낮(js/stories/peter.js 의 ROOM)과 같습니다 */
  const SEATS11 = [
    ['andrew11', '안드레', 'b06_andrew', [3, 5], 'down', '(베드로의 얼굴빛을 살핀다)'],
    ['james11', '야고보', 'b07_james_zebedee', [4.5, 5], 'down', '(고개를 젓는다)'],
    ['john11', '요한', 'b08_john_apostle', [6, 5], 'right', '나는 세마포를 보고 믿었어요.'],
    ['matthew11', '마태', 'b12_matthew', [10.5, 5], 'down', '(손가락으로 무언가를 꼽아 본다)'],
    ['philip11', '빌립', 'b09_philip', [12, 5], 'down', '(문 쪽을 본다)'],
    ['bart11', '바돌로매', 'b10_bartholomew', [9.6, 7], 'up', '(무릎을 세우고 앉아 있다)'],
    ['jamesa11', '알패오의 아들', 'b13_james_alphaeus', [11.4, 7], 'up', '(말이 없다)'],
    ['thadd11', '다대오', 'b14_thaddaeus', [2, 6], 'right', '(발소리에 귀를 세운다)'],
    ['simonz11', '셀롯이라는 시몬', 'b15_simon_zealot', [13, 6], 'left', '(문 가까이 앉으려다 만다)'],
    ['thomas11', '도마', 'b11_thomas', [6.6, 7], 'up', '(고개를 젓는다)']
  ];
  chunk({
    n: 11, key: '11b', start: 'grove', at: [4, 8], dir: 'right', dayName: '11일차 · 낮',
    dayNote: '롱기누스가 보고서를 닫고, 아삽이 좌판을 걷고, 닛시가 세 사람에게 말하던 날',
    gap: { lab: '11일차 · 아침', title: '향품을 들고 성으로',
           say: '날이 밝았다. 향품은 그대로 들고 있다.\n만나는 사람에게 할 말은 한마디다.' },
    who: '막달라 마리아 · 갈릴리에서 따라온 여인',
    aim: '다락방의 제자들에게 전한다. 그리고 이름을 아는 아이에게.',
    role: ROLE,
    route: [
      ['올리브 뜰 → 성문', '가는 길에 만나는 사람들'],
      ['골목 → 옥상 → 큰 다락방', '제자들에게 전한다'],
      ['옥상', '아이의 이름을 부른다']
    ],
    len: DAY,
    pen: { maps: ['grove', 'gate', 'lower', 'roof', 'upper'], say: '들은 말을 먼저 전한다.' },
    away: ['legion', 'gatekeep', 'porter', 'trader', 'host2'],
    day: [
      { goal: 'spread', at: 'upper', npcs: ['peter11b'], mark: 'm11told',
        side: [M('longinus11'), M('spear11'), M('nitssi11'), M('asaph11')],
        title: '제자들에게 전한다',
        how: '금색 ▼ 다락방의 베드로 앞에서 SPACE — 가는 길에 ▼ 가 뜬 사람에게도 전할 수 있습니다',
        way: '성문 → 골목 큰 집의 계단 → 옥상 오른쪽 문',
        say: '열한 사람이 앉은 방에서, 되묻는 사람은 하나였다.' },

      { goal: 'talkTo', at: 'roof', npc: 'joel11', card: true, stand: true, lab: '11일차 · 옥상',
        title: '아이의 이름을 부른다',
        head: '요엘의 수첩 — 뒷장',
        how: '금색 ▼ 가지 든 아이 앞에서 SPACE',
        way: '다락방에서 나온 옥상',
        say: '호산나\n큰일 났을 때 살려달라는 말.\n근데 지금 큰일 안 난 것 같은데.\n큰일 났었대. 근데 그 사람, 살아났대.' }
    ],
    night: [],
    end: { title: '내가 주를 보았다', say: '막달라 마리아가 가서 제자들에게 내가 주를 보았다 하고 또 주께서 자기에게 이렇게 말씀하셨다 이르니라' },
    final: {
      lab: '막달라 마리아 · 주머니 셈',
      title: '맨 끝 줄',
      say: '향품. 값: 남은 돈 전부.\n쓰지 못함. 쓸 데가 없어졌다.\n\n'
         + '죽은 분을 찾아다녔다. 나를 찾으신 것은 살아 계신 분이었다.\n'
         + '«자기 양의 이름을 각각 불러 인도하여 내느니라» — 그렇게 불렸다.\n\n'
         + '내가 주를 보았다.'
    }
  }, {
    gate: [
      /* 롱기누스 — 그의 11일차와 같은 두 줄. 등 뒤의 물음에는 속으로만 대답합니다. 그래서 그는 «들은 말» 칸에 적습니다 */
      { id: 'longinus11', name: '목판 든 군인', char: 'p3_longinus', at: [15, 10], dir: 'up', lines: ['(목판에 적고 있다)'],
        say: [
          { w: '목판 든 군인', t: '무덤 쪽에서 오시오? 무엇을 보았소.' }, SAW,
          { w: '—', t: '대답을 기다리지 않고 걷는다. 등 뒤에서 묻는다.' },
          { w: '목판 든 군인', t: '본 것이오, 들은 것이오?' },
          { w: '마리아', t: '(본 것이에요.)' }
        ] },
      /* 총독의 창 — 빌라도의 11일차와 같은 말 */
      { id: 'spear11', name: '창 든 병사', char: 'g22_legionary', at: [4, 11], dir: 'left', firm: true, lines: ['물러서라.'],
        say: [
          { w: '—', t: '창 두 자루가 앞에서 엇갈린다.' },
          { w: '병사', t: '물러서라.' }, SAW,
          { w: '병사', t: '각하, 아실 사람이 아닙니다.' },
          { w: '마리아', t: '(창 너머의 그 사람이 나를 본다. 묻지는 않는다.)' }
        ] },
      { id: 'spear11b', name: '창 든 병사', char: 'g22_legionary', at: [2, 11], dir: 'right', firm: true, lines: ['…'] },
      { id: 'pilate11', name: '총독', char: 'b17_pontius_pilate', at: [3, 10], dir: 'down', firm: true, lines: ['(이쪽을 보고 있다)'] },
      /* 닛시 — 새벽에 무덤 앞에 쓰러져 있던 사람 */
      { id: 'nitssi11', name: '성전 경비병', char: 'p2_nitssi', at: [17, 13], dir: 'left', lines: ['(손을 내려다보고 있다)'],
        say: [
          { w: '마리아', t: '(새벽에 무덤 앞에 쓰러져 있던 사람이다.)' }, SAW,
          { w: '성전 경비병', t: { 'x:nitssi:bribed': '…제자들이 밤에 와서 훔쳐 갔소. 우리가 잘 때에.',
                                   'x:nitssi': '돌이 굴려져 있었소. 무덤은 비었소. 나는 그 앞에 있었소.',
                                   else: '…나는 그 앞에 있었소. 그런데 아무도 묻지 않소.' } },
          { w: '마리아', t: { 'x:nitssi:bribed': '(외운 말이다. 눈이 내 얼굴을 피한다.)',
                              else: '(이 사람도 본 것이 있다.)' } }
        ] },
      /* 아삽 — 새벽에 대답하지 못한 그 사내. 남은 어린양 곁에 있습니다 (아삽의 11일차 맺음) */
      { id: 'asaph11', name: '새벽의 그 사내', char: 'p1_asaph', at: [23, 13], dir: 'left', lines: ['(어린양의 눈을 들여다본다)'],
        say: [
          { w: '사내', t: '새벽에는 대답을 못 하더니.' }, SAW,
          { w: '사내', t: { 'x:asaph:lied': '…나는 그 사람에게 없는 흠을 보탰소. 그런데 값은 그쪽이 치렀소.',
                            'x:asaph': '흠을 보는 게 내 일이오. 그 사람은 흠이 없더이다. 값은 그쪽이 치렀소.',
                            else: '…그 사람 값은, 누가 치렀소.' } },
          { w: '—', t: '흠 없는 어린양 한 마리가 남았다. 살 사람이 없다.' }
        ] },
      { id: 'lamb11', name: '남은 어린양', sprite: 'x16_sheep', at: [24, 13], firm: true, lines: ['매에—'] }
    ],
    upper: [
      { id: 'peter11b', name: '베드로', char: 'b05_peter', at: [5, 8], dir: 'right', lines: ['«내 형제들» 이라고 하셨단 말이지…'],
        say: [
          SAW,
          { w: '마리아', t: '«너는 내 형제들에게 가서 이르되 내가 내 아버지 곧 너희 아버지, 내 하나님 곧 너희 하나님께로 올라간다 하라»' },
          { w: '—', t: '사도들은 그들의 말이 허탄한 듯이 들려 믿지 아니하나' },
          { w: '베드로', t: '…«내 형제들» 이라고 하셨소?' },
          { w: '마리아', t: '(고개를 끄덕인다. 달아난 사람들을 두고 하신 말씀이다.)' }
        ] },
      { id: 'women11', name: '함께 갔던 여인', char: 'g30_pilgrim_mother', at: [9, 9], dir: 'up', lines: ['무서워서, 한동안은 말도 못 했어요.'] },
      { id: 'basin11', name: '대야', sprite: 'x20_basin', at: [13, 8], firm: true, lines: null },
      ...SEATS11.map(([id, name, char, at, dir, line]) => ({ id, name, char, at, dir, sit: true, lines: [line] }))
    ],
    roof: [
      { id: 'joel11', name: '요엘', char: 'p0_joel', at: [10, 5], dir: 'down', after: 'm11told', lines: ['(마른 종려 가지를 쥐고 있다)'],
        say: [
          { w: '마리아', t: '요엘아.' },
          { w: '—', t: '아이가 돌아본다. 처음 보는 사람이 제 이름을 안다.' },
          { w: '요엘', t: '…어떻게 알아요?' },
          { w: '마리아', t: '그날 길에서 들었어. 나귀 탄 분이 너를 보시던 날.' },
          { w: '요엘', t: '그 사람이요? …죽었다던데.' },
          SAW
        ] }
    ]
  });

  /* ══════════════════════════════════════════
     주머니 셈 — 하루를 닫는 화면. 그날 주머니에서 나간 것을 적고, 끝 줄은 향품입니다
     ══════════════════════════════════════════ */
  const times = n => (n ? `${n} 번` : '없음');
  const sun = () => (sun9 > 45 ? '해가 한 뼘 남았다' : sun9 > 20 ? '해가 반 뼘 남았다' : '해가 거의 다 졌다');
  S.add('mary', {
    rumors: 'off',                     // 이 이야기가 모으는 것은 소문이 아니라 주머니 셈입니다
    cast: {
      line: '받은 것이 많아서, 쓰는 것을 세지 않는다.',
      brief: '갈릴리 막달라에서 온 여인이다. 일곱 귀신이 나간 뒤로 선생님을 따라 걸었고, 자기 소유로 일행을 섬겨 왔다.\n'
           + '유월절에 올라온 일행의 끼니가 이 주머니에서 나온다. 맨 끝 줄에 무엇을 적게 될지는 아직 모른다.',
      span: '유월절 D-5 일요일부터 D+2 일요일까지 · 사흘 · 약 25분',
      start: 'market',
      ready: true
    },
    record: {
      title: '주머니 셈',
      close: '주머니를 닫는다',
      rows: c => {
        const k = keyOf(c.plan), r = c.rec;
        return [
          k === '4' ? ['올라올 때', `${PURSE} 데나리온`, 'is-old'] : null,
          k === '4' ? ['산 것', '빵 2 · 말린 생선 3 · 무화과 1', 'is-hi'] : null,
          k === '4' || k === '9a' || k === '9b' ? ['남은 돈', `${PURSE - FOOD} 데나리온`, k === '4' ? 'is-hi' : 'is-old'] : null,
          k === '9a' ? ['오늘 쓴 것', '없음 — 아무도 먹지 못했다', 'is-hi'] : null,
          k === '9a' ? ['물러섬', times(r.seen)] : null,
          k === '4' || k === '9a' ? ['놓친 걸음', times(r.lost)] : null,
          k === '9b' ? ['집에 있던 것', '향품과 향유 — 조금', 'is-hi'] : null,
          k === '9b' ? ['다 쌌을 때', sun()] : null,
          k === '11a' || k === '11b' ? ['향품', '값: 남은 돈 전부', 'is-hi'] : null,
          k === '11a' ? ['쓴 곳', '아직 쓰지 못했다'] : null,
          k === '11b' ? ['쓴 곳', '(비어 있다)'] : null,                        // 끝 줄은 맺음 쪽지가 적습니다
          k === '11b' ? ['가는 길에 전한 사람', `${r.told || 0}/4`] : null,
          ['다음', c.next]
        ].filter(Boolean);
      }
    },
    final: { last: '내가 주를 보았다.' },
    plan, people, spots
  });

  const mine = () => Q.cast() === 'mary';
  Q.sub(() => { for (const f of RESET) f(); });
  function wire() {
    const g = NS.Game;
    if (!g) return false;
    g.onFloor((ctx, ox, oy) => { if (mine()) drawLinen(ctx, ox, oy); });
    g.onTick((dt, free) => {
      if (!mine() || !Q.plan()) return;
      spreadTick();
      const k = keyOf(Q.plan());
      for (const [key, f] of TICKS) if (key === k) f(dt, free, g);
    });
    return true;
  }
  if (!wire()) window.addEventListener('DOMContentLoaded', wire, { once: true });
})();
