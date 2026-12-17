/* ══════════════════════════════════════════
   stories/peter.js — 5 · 베드로 — 들은 말씀 (README «사람별 기획 · 5 · 베드로»)

   갈릴리의 어부, 열둘 가운데 하나. 그분이 누구이신지는 이미 제 입으로 말했습니다 — «주는 그리스도시니이다»(막 8:29).
   다만 그다음 말씀, 고난을 받고 사흘 만에 살아나신다는 말을 알아듣지 못합니다(막 8:31–33). 알아듣지 못한 말씀을
   다섯 줄 적어 두고, 그 줄들이 하나씩 «그대로 되었다» 가 되고 «이제 안다» 가 되는 이야기입니다.

   이 이야기의 모양은 거리(距離)입니다 — 그분과 나 사이가 몇 칸인가
     4일차   세 칸 안 — 금빛 동그라미. 그 안에서만 말씀이 들립니다
     8일차   세 칸 안 → 여섯 칸 밖 — 푸른 동그라미. «베드로가 멀찍이 따라가니라»(눅 22:54)
     그 뒤   다시 세 칸 안 — «나를 따르라»(요 21:19)

   걷는 날  4 · 8(덩이 넷 — 8a 준비 · 8b 다락방 · 8c 동산 · 8d 대제사장 집 뜰) · 9(다락방) · 11(덩이 둘 — 11a 새벽 · 11b 낮과 저녁)
            · 13(«그 뒤» — 디베랴 호숫가. 성경이 날을 적지 않으므로 날짜를 띄우지 않습니다)
   숫자     lost 놓친 걸음 · sent 물린 양 · awake 버틴 초 · heard 들은 기도 · seen 들킴 — 실패한 숫자도 지우지 않고 마지막 장까지 갑니다
   이 이야기에만 있는 조작  찾기(seek — 물 한 동이를 가지고 가는 사람) · 깨어 있기(wake) · 불빛 피하기(flee) · 배와 그물
   예수의 말과 성경 서술은 개역개정 그대로만 씁니다. 베드로의 속말 «( … )» 과 이름 없는 사람들의 말은 지어낸 글입니다.
   금요일의 베드로는 성경이 적지 않으므로 방 안에만 두고, 그에게 따로 보이신 일(눅 24:34)도 장면으로 적지 않습니다
   ══════════════════════════════════════════ */
(() => {
  'use strict';
  const NS = window.JR, Q = NS.Quest, S = NS.Story, TILE = NS.Assets.TILE;

  const ROLE = '갈릴리에서 고기를 잡던 사람이다. 그물을 버려두고 선생님을 따라나선 지 3년이다.\n'
             + '그분이 누구이신지는 이미 내 입으로 말했다 — 주는 그리스도시니이다.\n'
             + '다만 그다음에 하신 말씀을 알아듣지 못한다. 알아듣지 못한 말씀은 들은 그대로 적어 둔다.';

  /* ══════════════════════════════════════════
     들은 말씀 — 받아 적어 둔 다섯 줄. 덩이를 덮을 때마다 적어 둔 줄이 다 뜨고, 꼬리표가 바뀐 줄만 밝습니다
     ══════════════════════════════════════════ */
  const LINE = {
    a: '«…죽일 것이나 그는 삼 일 만에 살아나리라»',                                  // 막 10:34
    b: '«내가 하는 것을 네가 지금은 알지 못하나 이 후에는 알리라»',                    // 요 13:7
    c: '«너희가 다 나를 버리리라 … 내가 살아난 후에 너희보다 먼저 갈릴리로 가리라»',    // 막 14:27–28
    d: '«닭이 두 번 울기 전에 네가 세 번 나를 부인하리라»',                            // 막 14:30
    e: '«내가 가는 곳에 네가 지금은 따라올 수 없으나 후에는 따라오리라»'               // 요 13:36
  };
  const NO = '모르겠다', NOT = '아니라고 했다', SO = '그대로 되었다', KNOW = '이제 안다';
  /* 꼬리표가 바뀌는 덩이 — [줄: [꼬리표, (그 줄 대신 적을 글)]] */
  const TURN = {
    '4':   { a: [NO] },
    '8b':  { b: [NO], e: [NO] },
    '8c':  { c: [SO, '«너희가 다 나를 버리리라 …» — 여기까지'], d: [NOT] },
    '8d':  { d: [SO] },
    '9':   { a: [SO, '«…채찍질하고 죽일 것이나 …» — 여기까지'] },
    '11b': { a: [KNOW], b: [KNOW], c: [KNOW] },
    '13':  { d: [KNOW], e: [KNOW] }
  };
  const keyOf = p => String(p.key || p.n);
  function page(key) {
    const got = {};
    for (const p of plan) {                        // 첫 덩이부터 지금 덩이까지 차례대로 덮어 씁니다
      const k = keyOf(p), ch = TURN[k] || {};
      for (const id in ch) got[id] = [ch[id][0], ch[id][1] || LINE[id], k === key ? 'is-hi' : 'is-old'];
      if (k === key) break;
    }
    return Object.keys(LINE).filter(id => got[id]).map(id => got[id]);
  }
  const times = n => (n ? `${n} 번` : '없음');

  /* 덩이 하나 = 하루 + 그 덩이에만 서는 사람들(who) · 그림 없는 자리들(at).
     days 를 여기서 한 번에 붙이고, 사람의 say 는 그날의 첫 대사(story)로 옮깁니다 */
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
  const LORD = { name: '선생님', char: 'b01_jesus', firm: true };
  const RIDER = Object.assign({ mount: 'x15_donkey', mode: 'march', trigger: 'tail' }, LORD);
  /* 하루 종일 해가 기다려 주는 낮 · 밤에서 시작하는 덩이 */
  const DAY = { day: 600, night: 0, dusk: 0, hold: true };
  const NIGHT = { day: 0.5, night: 900, dusk: 0, hold: true };
  /* 길가의 무리 — [id, 그림, 칸, 보는 쪽] */
  const crowd = list => list.map(([id, char, at, dir]) =>
    ({ id, name: '무리', char, at, dir, crowd: true, murmur: '호산나!', lines: ['호산나!'] }));
  const cloaks = (id, list) => list.map((at, i) =>
    ({ id: id + i, name: '겉옷', sprite: i % 2 ? 'x23_cloak_palm' : 'x24_cloak_road', at, dir: i % 3 ? 'right' : 'left', flat: true, lines: null }));

  /* ══════════════════════════════════════════
     4일차 · 바로 뒤에서 (올리브 뜰 → 성문 → 골목) — 막 11:7–11 · 막 8:29–33 · 막 10:33–34
     요엘의 하루와 같은 날입니다. 골목 한가운데에서 그 아이가 가지를 떨어뜨립니다(js/map.js 의 peter — 같은 자리, 같은 말)
     ══════════════════════════════════════════ */
  chunk({
    n: 4, start: 'grove', at: [20, 13], dir: 'left',
    dayNote: '요엘의 종려주일과 같은 날 — 나귀 바로 뒤에서',
    who: '시몬 베드로 · 갈릴리의 어부',
    aim: '선생님이 성으로 들어가신다. 오늘은 바로 뒤에서 걷는다.',
    role: ROLE,
    route: [
      ['올리브 뜰', '나귀 새끼 위에 겉옷을 얹는다'],
      ['올리브 뜰 → 성문', '바로 뒤에서 따른다 — 곁에서만 말씀이 들린다'],
      ['하부 도시 골목', '떨어진 가지 하나']
    ],
    len: DAY,
    pen: { maps: ['grove', 'gate', 'lower'], say: '오늘은 그분 곁을 떠나지 않는다.' },
    away: ['porter', 'legion', 'trader', 'gatekeep', 'carrier', 'woman', 'boy'],   // 행렬이 지나는 길을 비워 둡니다
    day: [
      { goal: 'act', at: 'grove', npc: 'colt4', hold: 1.2,
        title: '나귀 새끼 위에 겉옷을 얹는다',
        how: '금색 ▼ 나귀 새끼 앞에서 SPACE 를 누르고 있기 — 고리가 다 차면 얹힙니다',
        way: '올리브 뜰 가운데',
        say: '보내신 두 사람 말로는, 문 앞 거리에 매여 있더라고 한다. 하신 말씀 그대로다.' },

      { goal: 'tail', at: 'grove', legs: [{ at: 'grove', npc: 'rider4g' }, { at: 'gate', npc: 'rider4t' }], far: 3, ring: true,
        title: '바로 뒤에서 따른다',
        how: '금빛 동그라미 — 세 칸 안에 있는 동안에만 말씀이 들립니다. 벗어나면 서서 기다리십니다',
        way: '올리브 뜰 위쪽 끝 → 성문',
        lost: '무리에 가려 등이 안 보인다. 세 칸 안으로.',
        scene: [
          { w: '—', t: '앞에서 가고 뒤에서 따르는 자들이 소리 지르되 호산나 찬송하리로다 주의 이름으로 오시는 이여' },
          { w: '베드로', t: '(빌립보 가이사랴로 가던 길에서도 이렇게 뒤를 따랐다. 그때 물으셨다.)' },
          { w: '선생님', t: '너희는 나를 누구라 하느냐' },
          { w: '베드로', t: '주는 그리스도시니이다' },
          { w: '베드로', t: '(맞게 대답했다. 그런데 그다음 말씀에서 —)' },
          { w: '—', t: '인자가 많은 고난을 받고 장로들과 대제사장들과 서기관들에게 버린 바 되어 죽임을 당하고 사흘 만에 살아나야 할 것을 비로소 그들에게 가르치시되' },
          { w: '—', t: '드러내 놓고 이 말씀을 하시니 베드로가 예수를 붙들고 항변하매' },
          { w: '선생님', t: '사탄아 내 뒤로 물러가라 네가 하나님의 일을 생각하지 아니하고 도리어 사람의 일을 생각하는도다' },
          { w: '베드로', t: '(그래서 오늘은 바로 뒤에서 걷는다.)' }
        ],
        say: '무리가 앞뒤로 밀려든다. 떠밀려서 내가 먼저 골목에 들어선다.' },

      { goal: 'act', at: 'lower', npc: 'branch4', hold: 0.8, mark: 'pt4pick',
        title: '떨어진 가지를 줍는다',
        how: '금색 ▼ 가지 앞에서 SPACE 를 누르고 있기',
        way: '성문을 지나 골목 한가운데',
        say: '아이 손에서 떨어진 종려 가지다.' },

      { goal: 'talkTo', at: 'lower', npc: 'joel4',
        title: '가지를 떨어뜨린 아이에게 돌려준다',
        how: '금색 ▼ 아이 앞에서 SPACE',
        way: '골목 한가운데' },

      { goal: 'act', at: 'lower', npc: 'joel4', times: 3, hold: 0.7, wave: true, mark: 'pt4wave',
        title: '아이와 같이 가지를 흔든다',
        how: '아이 곁에서 SPACE 를 누르고 있기 — 세 번',
        way: '골목 한가운데',
        say: '호산나 — 이제 구원하소서.\n무엇에서 구원해 달라는 말인지는 생각하지 않았다.' },

      { goal: 'tail', at: 'lower', npc: 'rider4l', far: 3, ring: true,
        title: '다시 바로 뒤에서 따른다',
        how: '금빛 동그라미 — 세 칸 안에서만 말씀이 들립니다',
        way: '성문에서 내려오는 길 → 골목 큰길 오른쪽 끝',
        lost: '무리에 가려 등이 안 보인다. 세 칸 안으로.',
        scene: [
          { w: '베드로', t: '(올라오는 길에 또 같은 말씀을 하셨다. 그때도 이만큼 뒤에 있었다.)' },
          { w: '선생님', t: '보라 우리가 예루살렘에 올라가노니 인자가 대제사장들과 서기관들에게 넘겨지매 그들이 죽이기로 결의하고 이방인들에게 넘겨 주겠고' },
          { w: '선생님', t: '그들은 능욕하며 침 뱉으며 채찍질하고 죽일 것이나 그는 삼 일 만에 살아나리라' },
          { w: '베드로', t: '(깨닫지 못했다. 묻기도 두려웠다. 들은 그대로 적어만 둔다.)' }
        ] }
    ],
    night: [],
    end: { title: '바로 뒤에서',
           say: '예수께서 예루살렘에 이르러 성전에 들어가사 모든 것을 둘러 보시고 때가 이미 저물매 열두 제자를 데리시고 베다니에 나가시니라' }
  }, {
    grove: [
      { id: 'colt4', name: '나귀 새끼', sprite: 'x15_donkey', at: [18, 12], dir: 'right', firm: true, goneAfter: 'pt4cloak',
        act: { label: '겉옷을 얹는다', say: '겉옷을 벗어 등에 얹는다. 아직 아무도 타 보지 않은 나귀 새끼다.',
               scene: [{ w: '—', t: '나귀 새끼를 예수께로 끌고 와서 자기들의 겉옷을 그 위에 얹어 놓으매 예수께서 타시니', mark: 'pt4cloak' }] },
        lines: ['…'] },
      Object.assign({ id: 'jesus4', at: [15, 11], dir: 'right', goneAfter: 'pt4cloak', lines: ['(성 쪽을 보고 계신다)'] }, LORD),
      Object.assign({ id: 'rider4g', at: [18, 12], dir: 'up', speed: 20, after: 'pt4cloak', vanish: true,
        path: [[18, 12], [18, 4], [16, 4], [16, 3]] }, RIDER),
      { id: 'james4g', name: '야고보', char: 'b07_james_zebedee', at: [17, 14], dir: 'up', mode: 'march', speed: 21, lead: 'rider4g', vanish: true,
        path: [[17, 14], [17, 5], [15, 5], [15, 3]], lines: ['(겉옷을 벗어 들고 있다)'] },
      { id: 'john4g', name: '요한', char: 'b08_john_apostle', at: [19, 14], dir: 'up', mode: 'march', speed: 21, lead: 'rider4g', vanish: true,
        path: [[19, 14], [19, 5], [17, 5], [17, 3]], lines: ['(성 쪽을 본다. 아직 문은 보이지 않는다)'] },
      ...crowd([
        ['w4a', 'g29_pilgrim_father', [16, 9], 'right'], ['w4b', 'g09_girl', [16, 8], 'right'], ['w4c', 'g30_pilgrim_mother', [20, 7], 'left'],
        ['w4d', 'g01_laborer', [20, 5], 'left'], ['w4e', 'g31_traveler', [14, 4], 'right'], ['w4f', 'g08_boy', [19, 3], 'left']
      ]),
      ...cloaks('cl4g', [[18, 10], [18, 8], [18, 6], [17, 4]])
    ],
    gate: [
      Object.assign({ id: 'rider4t', at: [14, 8], speed: 20, goneAfter: 'pt4wave', path: [[14, 8], [14, 15]] }, RIDER),
      { id: 'james4t', name: '야고보', char: 'b07_james_zebedee', at: [13, 6], mode: 'march', speed: 21, lead: 'rider4t', goneAfter: 'pt4wave',
        path: [[13, 6], [13, 13.4]], lines: ['(무리를 헤치며 걷는다)'] },
      { id: 'john4t', name: '요한', char: 'b08_john_apostle', at: [15, 6], mode: 'march', speed: 21, lead: 'rider4t', goneAfter: 'pt4wave',
        path: [[15, 6], [15, 13.4]], lines: ['(무리를 헤치며 걷는다)'] },
      /* 앞선 이야기의 사람들 — 요엘이 가지를 건네던 그 자리에 그대로 서 있습니다 */
      { id: 'nitssi4', name: '문 지키는 사람', char: 'p2_nitssi', at: [17, 13], dir: 'left', lines: ['밀지 마시오. 문은 넓소.'] },
      { id: 'longinus4', name: '글씨 쓰는 군인', char: 'p3_longinus', at: [10, 14], lines: ['(목판에 숫자를 적고 있다)'] },
      { id: 'asaph4', name: '짐승 파는 사람', char: 'p1_asaph', at: [22, 13], dir: 'left', lines: ['비켜라. 짐승이 놀란다.'] },
      ...crowd([
        ['t4a', 'g29_pilgrim_father', [12, 7], 'right'], ['t4b', 'g30_pilgrim_mother', [16, 7], 'left'], ['t4c', 'g08_boy', [16, 9], 'left'],
        ['t4d', 'g01_laborer', [12, 9], 'right'], ['t4e', 'g04_shepherd', [12, 11], 'right'], ['t4f', 'g32_diaspora_pilgrim', [16, 11], 'left'],
        ['t4g', 'g09_girl', [12, 14], 'right'], ['t4h', 'g06_old_woman', [16, 15], 'left'], ['t4i', 'g31_traveler', [12, 16], 'right'],
        ['t4j', 'g03_fisherman', [14, 17], 'up']
      ]),
      ...cloaks('cl4t', [[14, 7], [14, 9], [14, 11], [14, 13], [14, 15]])
    ],
    lower: [
      { id: 'branch4', name: '종려 가지', sprite: 'x25_palm_branch', at: [17, 13], flat: true, goneAfter: 'pt4pick', lines: null,
        act: { label: '줍는다' } },
      { id: 'joel4', name: '가지 든 아이', char: 'p0_joel', at: [18, 13], dir: 'left',
        act: { label: '같이 흔든다', say: ['호산나!', '찬송하리로다 주의 이름으로 오시는 이여', '호산나!'] },
        say: [
          { w: '베드로', t: '이거 네 거냐?' },
          { w: '아이', t: '네. …아저씨 하나 드릴까요?' },
          { w: '베드로', t: '같이 흔들자.' }
        ], lines: ['호산나!'] },
      Object.assign({ id: 'rider4l', at: [14.5, 6], speed: 26, after: 'pt4wave', vanish: true,
        path: [[14.5, 6], [14.5, 12], [28, 12]] }, RIDER),
      { id: 'james4l', name: '야고보', char: 'b07_james_zebedee', at: [14, 4], mode: 'march', speed: 27, lead: 'rider4l', after: 'pt4wave', vanish: true,
        path: [[14, 4], [14, 12.1], [27, 12.1]], lines: ['…'] },
      { id: 'john4l', name: '요한', char: 'b08_john_apostle', at: [15, 4], mode: 'march', speed: 27, lead: 'rider4l', after: 'pt4wave', vanish: true,
        path: [[15, 4], [15, 11.6], [27, 11.8]], lines: ['…'] },
      ...crowd([
        ['l4a', 'g29_pilgrim_father', [20, 11], 'down'], ['l4b', 'g30_pilgrim_mother', [21, 11], 'down'], ['l4c', 'g08_boy', [16, 14], 'up'],
        ['l4d', 'g01_laborer', [22, 13], 'up'], ['l4e', 'g09_girl', [18, 14], 'up'], ['l4f', 'g32_diaspora_pilgrim', [24, 13], 'up'],
        ['l4g', 'g06_old_woman', [26, 14], 'up'], ['l4h', 'g04_shepherd', [13, 12], 'right']
      ]),
      ...cloaks('cl4l', [[14, 9], [15, 11], [17, 12], [20, 12], [23, 12], [26, 12]])
    ]
  });

  /* ══════════════════════════════════════════
     8일차 낮 · 심부름 (시장 → 골목 → 옥상 → 다락방 → 성전 뜰 → 다락방) — 눅 22:8–13 · 막 14:13–16 · 출 12:5–6
     하신 말씀대로 되는 일이 여기서는 물동이 하나만큼 작습니다. 골목 길은 아삽이 8일차에 지켜본 그 길입니다(js/map.js 의 water8)
     ══════════════════════════════════════════ */
  chunk({
    n: 8, key: '8a', start: 'market', at: [2, 11], dir: 'right', dayName: '8일차 · 낮',
    dayNote: '아삽이 물동이 진 사내를 본 날',
    gap: { lab: '사흘', title: '심부름',
           say: '낮에는 성전에서 가르치셨다. 물으러 온 사람들이 할 말을 잃고 돌아가는 것을 사흘 동안 보았다.\n'
              + '그리고 오늘, 요한과 나를 보내시며 —\n«가서 우리를 위하여 유월절을 준비하여 우리로 먹게 하라»\n'
              + '«보라 너희가 성내로 들어가면 물 한 동이를 가지고 가는 사람을 만나리니 그가 들어가는 집으로 따라 들어가서 …»' },
    who: '시몬 베드로 · 요한과 함께',
    aim: '물 한 동이를 가지고 가는 사람을 찾아, 그가 들어가는 집으로 따라 들어간다.',
    role: ROLE,
    route: [
      ['시장 → 골목', '물 한 동이를 가지고 가는 사람'],
      ['옥상 · 다락방', '시키신 말씀을 그대로 전한다'],
      ['성전 뜰', '흠 없는 양 한 마리'],
      ['다락방', '저녁 자리를 차린다']
    ],
    len: DAY,
    pen: { maps: ['market', 'lower', 'roof', 'upper', 'temple'], say: '시키신 일이 먼저다.' },
    away: ['host2', 'woman', 'boy', 'carrier'],
    escort: { market: ['john8m'], lower: ['john8l'], roof: ['john8r'], upper: ['john8u'], temple: ['john8t'] },
    unlit: [['upper', 1, 3]],
    day: [
      { goal: 'seek', at: 'market', npc: 'man8', npcs: ['jar8a', 'jar8b', 'jar8c'], mark: 'pt8found',
        title: '물 한 동이를 가지고 가는 사람을 찾는다',
        how: '물동이를 나르는 사람에게 다가가 SPACE — 여럿입니다. 누구부터 보아도 괜찮습니다',
        way: '시장 안, 물동이를 나르는 사람들',
        say: '저 사람이다. 걷기 시작한다 — 따라 들어가라 하셨다.' },

      { goal: 'tail', at: 'market', legs: [{ at: 'market', npc: 'man8' }, { at: 'lower', npc: 'man8l' }], far: 5,
        title: '물동이를 따라간다',
        how: '다섯 칸 안에서 따라가면 됩니다 — 멀어지면 그 사람이 길가에 서서 물동이를 고쳐 멥니다',
        way: '시장 왼쪽 끝 → 골목',
        lost: '물동이가 사람들 사이로 사라졌다. 서둘러야 한다.',
        scene: [
          { w: '요한', t: '이름도, 어느 집인지도 말씀하지 않으셨지.' },
          { w: '선생님', t: '성내로 들어가라 그리하면 물 한 동이를 가지고 가는 사람을 만나리니 그를 따라가서' },
          { w: '선생님', t: '어디든지 그가 들어가는 그 집 주인에게 이르되' },
          { w: '베드로', t: '(말씀하신 것은 물동이 하나뿐이다. 그 물동이가 앞에서 간다.)' }
        ],
        say: '골목 안 다세대 주택이다. 그 사람은 계단으로 올라갔다.' },

      { goal: 'talkTo', at: 'roof', npc: 'host8', mark: 'pt8room',
        title: '집주인에게 시키신 말씀을 그대로 전한다',
        how: '금색 ▼ 집주인 앞에서 SPACE',
        way: '그 사람이 들어간 집의 계단을 오르면 옥상',
        say: '빗장 여는 소리. 옥상 구석의 문이 열렸다.' },

      { goal: 'visit', at: 'upper',
        title: '열린 문으로 들어가 본다',
        how: '집주인이 연 문으로 걸어 들어갑니다',
        way: '옥상 오른쪽 위, 다락방 문',
        say: '자리를 펴고 준비한 큰 다락방.\n물동이도, 주인도, 자리도 — 하신 말씀 그대로다. 놀라지도 않았다. 늘 그랬으니까.' },

      { goal: 'cut', to: 'temple', at: [16, 13], dir: 'down',
        title: '유월절 양을 사러 간다', lab: '8일차 · 낮', name: '성전 뜰',
        say: '너희 어린 양은 흠 없고 일 년 된 수컷으로 하되' },

      { goal: 'talkTo', at: 'temple', npc: 'asaph8',
        title: '양을 파는 좌판 앞에 선다',
        how: '금색 ▼ 좌판 주인 앞에서 SPACE',
        way: '성전 뜰 아래쪽 좌판 줄' },

      { goal: 'mini', mini: 'blemish', opts: { side: 'buy' },
        title: '흠 없는 양을 고른다',
        how: '살펴보고 «이 양으로 한다» — 흠이 하나라도 있으면 유월절 양이 되지 못합니다',
        say: '열나흗날까지 간직하였다가 해 질 때에 … 그 양을 잡고 — 그렇게 적혀 있다. 내일이다.' },

      { goal: 'cut', to: 'upper', at: [5, 8], dir: 'up',
        title: '다락방으로 돌아간다', lab: '8일차 · 해 질 무렵', name: '큰 다락방',
        say: '거기서 우리를 위하여 준비하라' },

      { goal: 'act', at: 'upper', npcs: ['lamp8', 'table8', 'basin8'], hold: 1.2,
        title: '저녁 자리를 차린다',
        how: '금색 ▼ 세 곳 — 등잔 · 상 · 대야. 앞에서 SPACE 를 누르고 있기',
        way: '다락방 안',
        say: '차려 놓고 보니 상이 길다. 누가 어디 앉을지를 두고 또 다투겠지. 나는 안 다툰다.' }
    ],
    night: [],
    end: { title: '준비되었다',
           say: '제자들이 나가 성내로 들어가서 예수께서 하시던 말씀대로 만나 유월절 음식을 준비하니라' }
  }, {
    market: [
      { id: 'john8m', name: '요한', char: 'b08_john_apostle', at: [1, 12], dir: 'right', lines: ['(물동이를 인 사람마다 얼굴을 본다)'] },
      { id: 'jar8a', name: '물 긷는 여인', char: 'g02_housewife', carry: 'x27_small_jar', at: [8, 11], mode: 'patrol', speed: 22,
        path: [[8, 11], [12, 11]], lines: ['줄이 길어요. 지금 가 봐야 늦어요.'],
        say: [
          { w: '물 긷는 여인', t: '우물에서 반나절을 섰어요. 빵집까지만 가면 돼요.' },
          { w: '요한', t: '(가만히 고개를 젓는다.)' }
        ] },
      { id: 'jar8b', name: '물 긷는 여인', char: 'g30_pilgrim_mother', carry: 'x27_small_jar', at: [15, 12], mode: 'patrol', speed: 20,
        path: [[15, 12], [19, 12]], lines: ['저기 오른쪽 끝에요. 물동이를 진 사내.'],
        say: [
          { w: '물 긷는 여인', t: '명절엔 물이 곱절로 들어요. 다들 씻으니까.' },
          { w: '물 긷는 여인', t: '저기 좀 봐요. 사내가 물동이를 다 지고 가네.' }
        ] },
      { id: 'jar8c', name: '물 긷는 아이', char: 'g09_girl', carry: 'x27_small_jar', at: [21, 11], mode: 'patrol', speed: 24,
        path: [[21, 11], [24, 11]], lines: ['또 쏟을 뻔했잖아요.'],
        say: [
          { w: '물 긷는 아이', t: '엄마 심부름이에요. 반은 쏟았어요.' },
          { w: '베드로', t: '(우리도 심부름이다.)' }
        ] },
      { id: 'man8', name: '사람', char: 'g01_laborer', carry: 'x27_small_jar', at: [26, 11], mode: 'patrol', speed: 18, vanish: true,
        path: [[26, 11], [29, 11]], moves: [{ on: 'pt8found', path: [[1, 12]], speed: 54 }],
        lines: ['(물동이를 지고 말없이 걷는다)'],
        say: [
          { w: '—', t: '어깨에 물동이를 진 사람이다. 걸을 때마다 물이 찰랑거린다.' },
          { w: '베드로', t: '(이 사람이다. 물 한 동이를 가지고 가는 사람.)' }
        ] }
    ],
    lower: [
      { id: 'john8l', name: '요한', char: 'b08_john_apostle', at: [28.4, 13], dir: 'left', lines: ['(물동이에서 눈을 떼지 않는다)'] },
      { id: 'man8l', name: '사람', char: 'g01_laborer', carry: 'x27_small_jar', at: [26, 12], mode: 'march', dir: 'left', speed: 50, trigger: 'tail', vanish: true,
        path: [[26, 12], [15, 12], [15, 7], [12, 7]], lines: ['(물동이를 지고 말없이 걷는다)'] },
      { id: 'asaph8l', name: '길가의 장사꾼', char: 'p1_asaph', at: [18, 14], dir: 'up', lines: ['(물동이를 진 사내를 눈으로 쫓고 있다)'] }
    ],
    roof: [
      { id: 'john8r', name: '요한', char: 'b08_john_apostle', at: [7, 9], dir: 'up', lines: ['(물동이가 놓인 자리를 본다)'] },
      { id: 'jar8r', name: '물동이', sprite: 'x27_small_jar', at: [9, 6], thru: true, lines: null },
      { id: 'host8', name: '집주인', char: 'g21_synagogue_leader', at: [11, 8], moves: [{ on: 'pt8room', path: [[11, 4]], dir: 'right', speed: 46 }],
        lines: ['저 문이오. 열어 두었소.'],
        say: [
          { w: '베드로', t: '선생님의 말씀이 내가 내 제자들과 함께 유월절 음식을 먹을 나의 객실이 어디 있느냐 하시더라' },
          { w: '—', t: '집주인은 누구의 말이냐고 묻지 않는다. 방값도 말하지 않는다.' },
          { w: '집주인', t: '…자리는 펴 두었소. 큰 방이오.' }
        ] }
    ],
    upper: [
      { id: 'john8u', name: '요한', char: 'b08_john_apostle', at: [9, 9], dir: 'up', lines: ['열셋이 둘러앉겠군.'] },
      { id: 'basin8', name: '대야', sprite: 'x20_basin', at: [13, 8], firm: true,
        act: { label: '물을 떠 둔다', say: '(발 씻는 물이다. 누가 씻길지는 생각하지 않았다.)' }, lines: null }
    ],
    temple: [
      { id: 'john8t', name: '요한', char: 'b08_john_apostle', at: [15, 13], dir: 'down', lines: ['찬찬히 보게.'] },
      { id: 'asaph8', name: '좌판 주인', char: 'p1_asaph', at: [18, 15], dir: 'left', lines: ['(셈을 하고 있다)'],
        say: [
          { w: '베드로', t: '유월절 양을 사러 왔소.' },
          { w: '좌판 주인', t: '흠 없는 것으로, 그 말씀이시겠지. 다들 그렇게 말하고 대충 보고 가오.' },
          { w: '좌판 주인', t: '직접 고르시오. 오늘은 사는 사람 눈에 맡기오.' }
        ] },
      ...[[20, 14], [19, 14], [20, 15]].map((at, i) => ({ id: 'lamb8' + i, name: '양', sprite: 'x16_sheep', at, dir: i % 2 ? 'left' : 'right', lines: ['매에—'] }))
    ]
  }, {
    upper: [
      { id: 'lamp8', at: [1, 3], name: '등잔', act: { label: '등잔에 불을 켠다', lit: ['upper', 1, 3], say: '방이 환해진다. 열셋이 앉을 자리다.' } },
      { id: 'table8', at: [7.5, 6.2], name: '상', act: { label: '떡과 잔을 놓는다', say: '떡과 잔. 내일이면 유월절이다.' } }
    ]
  });

  /* ══════════════════════════════════════════
     8일차 저녁 · 지금은 알지 못하나 (큰 다락방) — 요 13:1–38 · 막 14:18–25 · 눅 22:31–32
     아무도 나서지 않은 일(발 씻기는 일)을 그분이 하십니다. 씻겨 드릴 수는 없고, 씻기는 것만 할 수 있습니다.
     걸어 다니시는 길은 깃발(pt8rise · pt8w1–w4 · pt8back)마다 한 토막씩 — 사람의 moves
     ══════════════════════════════════════════ */
  const FEAST = { mode: 'idle', sit: true };
  chunk({
    n: 8, key: '8b', start: 'upper', at: [5, 7], dir: 'up', dayName: '8일차 · 저녁',
    dayNote: '낮에 차려 둔 그 자리에서',
    gap: { lab: '8일차 · 저물 때', title: '자리에 앉다',
           say: '때가 이르매 예수께서 사도들과 함께 앉으사\n이르시되 내가 고난을 받기 전에 너희와 함께 이 유월절 먹기를 원하고 원하였노라' },
    who: '시몬 베드로 · 상의 왼쪽 끝자리',
    aim: '자리를 지키며 하시는 말씀을 듣는다.',
    role: ROLE,
    route: [
      ['큰 다락방', '발을 씻기러 오신다'],
      ['큰 다락방', '떡과 잔, 그리고 «지금은»']
    ],
    len: NIGHT, lamp: false,
    pen: { maps: ['upper'], say: '아직 식사가 끝나지 않았다.' },
    sitAt: { upper: [5, 7] },
    day: [],
    night: [
      { goal: 'post', at: 'upper', npc: 'seat8',
        title: '내 자리에 앉아 있는다',
        how: '자리에 서면 앉습니다. 앉아 있는 동안 저녁이 흘러갑니다',
        way: '상 아래쪽, 왼쪽 첫 자리',
        leave: '식사 중이다. 자리로 돌아간다.',
        scene: [
          { w: '—', t: '예수께서 자기가 세상을 떠나 아버지께로 돌아가실 때가 이른 줄 아시고 세상에 있는 자기 사람들을 사랑하시되 끝까지 사랑하시니라' },
          { w: '—', t: '저녁 잡수시던 자리에서 일어나 겉옷을 벗고 수건을 가져다가 허리에 두르시고', mark: 'pt8rise', lock: 4 },
          { w: '—', t: '이에 대야에 물을 떠서 제자들의 발을 씻으시고 그 두르신 수건으로 닦기를 시작하여', mark: 'pt8w1' },
          { w: '베드로', t: '(낮에 내가 떠 둔 그 물이다. 남의 발을 씻기는 것은 종이 하는 일이다. 우리 가운데 아무도 나서지 않았다.)', mark: 'pt8w2' },
          { w: '베드로', t: '(한 사람씩, 내 쪽으로 오신다.)', mark: 'pt8w3' },
          { w: '베드로', t: '(내 차례다.)', mark: 'pt8w4' },
          { w: '베드로', t: '주여 주께서 내 발을 씻으시나이까' },
          { w: '선생님', t: '내가 하는 것을 네가 지금은 알지 못하나 이 후에는 알리라' }
        ] },

      { goal: 'decide', title: '대야 앞에서', lab: '내 차례',
        choice: { q: '선생님이 내 발 앞에 무릎을 꿇으셨다.\n대야의 물이 흔들린다.',
          opts: [
            { label: '가만히 발을 내민다', lock: true, why: '발이 나가지 않는다. 이분이 하실 일이 아니다.' },
            { label: '내 발을 절대로 씻지 못하시리이다',
              say: '선생님 — «내가 너를 씻어 주지 아니하면 네가 나와 상관이 없느니라»' }
          ] } },

      { goal: 'decide', title: '상관이 없느니라', lab: '대야 앞에서',
        choice: { q: '씻어 주지 아니하면 상관이 없다고 하셨다.',
          opts: [
            { label: '발을 거둔다', lock: true, why: '«상관이 없느니라» 가 먼저 걸린다. 거둘 수 없다.' },
            { label: '주여 내 발뿐 아니라 손과 머리도 씻어 주옵소서',
              say: '선생님 — «이미 목욕한 자는 발밖에 씻을 필요가 없느니라 온 몸이 깨끗하니라 너희가 깨끗하나 다는 아니니라»' }
          ] } },

      { goal: 'act', at: 'upper', npc: 'basin8b', hold: 1.2,
        title: '발을 내민다',
        how: '대야 앞에서 SPACE 를 누르고 있기',
        way: '내 자리 바로 아래' },

      { goal: 'post', at: 'upper', npc: 'seat8',
        title: '자리에 앉아 듣는다',
        how: '내 자리에 앉아 있으면 이어집니다',
        way: '상 아래쪽, 왼쪽 첫 자리',
        lab: '하나씩 하나씩',
        scene: [
          { w: '선생님', t: '내가 진실로 너희에게 이르노니 너희 중의 한 사람 곧 나와 함께 먹는 자가 나를 팔리라' },
          { w: '—', t: '그들이 근심하며 하나씩 하나씩 나는 아니지요 하고 말하기 시작하니', each: '나는 아니지요', hold: 1.35 }
        ],
        choice: { q: '한 사람씩 여쭙는다. 내 차례가 왔다.',
          opts: [
            { label: '나는 아니지요',
              say: '선생님 — «열둘 중의 하나 곧 나와 함께 그릇에 손을 넣는 자니라»\n같은 그릇에 손을 넣지 않은 사람은 하나도 없다.' }
          ] } },

      { goal: 'act', at: 'upper', npc: 'nod8', hold: 0.8,
        title: '요한에게 머릿짓을 한다',
        how: '내 자리에서 SPACE 를 누르고 있기 — 요한은 선생님 곁에 앉아 있습니다',
        way: '내 자리' },

      { goal: 'post', at: 'upper', npc: 'seat8',
        title: '떡을 떼시는 것을 본다',
        how: '내 자리에 앉아 있으면 이어집니다',
        way: '상 아래쪽, 왼쪽 첫 자리',
        scene: [
          { w: '—', t: '그들이 먹을 때에 예수께서 떡을 가지사 축복하시고 떼어 제자들에게 주시며 이르시되', mark: 'pt8bread' },
          { w: '선생님', t: '받으라 이것은 내 몸이니라' }
        ] },

      { goal: 'act', at: 'upper', npc: 'bread8', hold: 1,
        title: '떡을 받는다',
        how: '상 앞에서 SPACE 를 누르고 있기',
        way: '내 자리 앞, 상 위' },

      { goal: 'act', at: 'upper', npc: 'cup8', hold: 1,
        title: '잔을 받는다',
        how: '상 앞에서 SPACE 를 누르고 있기',
        way: '내 자리 앞, 상 위' },

      { goal: 'post', at: 'upper', npc: 'seat8',
        title: '내 이름을 부르신다',
        how: '내 자리에 앉아 있으면 이어집니다',
        way: '상 아래쪽, 왼쪽 첫 자리',
        lab: '지금은, 그리고 후에는',
        scene: [
          { w: '선생님', t: '시몬아, 시몬아, 보라 사탄이 너희를 밀 까부르듯 하려고 요구하였으나' },
          { w: '선생님', t: '그러나 내가 너를 위하여 네 믿음이 떨어지지 않기를 기도하였노니 너는 돌이킨 후에 네 형제를 굳게 하라' },
          { w: '베드로', t: '(«돌이킨 후에» 라고 하셨다. 내가 어디로 간 적도 없는데.)' },
          { w: '베드로', t: '주여 어디로 가시나이까' },
          { w: '선생님', t: '내가 가는 곳에 네가 지금은 따라올 수 없으나 후에는 따라오리라' }
        ],
        choice: { q: '«지금은» 이라고 하셨다. 3년을 하루도 빠짐없이 따랐는데.',
          opts: [
            { label: '기다린다', lock: true, why: '«지금은» 이라는 말을 견디지 못하겠다.' },
            { label: '주를 위하여 내 목숨을 버리겠나이다',
              say: '선생님 — «네가 나를 위하여 네 목숨을 버리겠느냐»' }
          ] } }
    ],
    end: { title: '지금은, 그리고 후에는',
           say: '이에 그들이 찬미하고 감람 산으로 가니라' }
  }, {
    upper: [
      Object.assign({ id: 'jesus8b', at: [7.5, 5], sit: true, lines: ['(둘러앉은 사람들을 한 사람씩 보신다)'],
        moves: [
          { on: 'pt8rise', path: [[7.5, 4], [13.9, 4], [13.9, 8]], dir: 'left', speed: 100 },
          { on: 'pt8w1', path: [[11.6, 8]], dir: 'up', speed: 64 },
          { on: 'pt8w2', path: [[9.6, 8]], dir: 'up', speed: 64 },
          { on: 'pt8w3', path: [[7.6, 8]], dir: 'up', speed: 64 },
          { on: 'pt8w4', path: [[6, 8]], dir: 'left', speed: 64 },
          { on: 'pt8back', path: [[1.5, 8], [1.5, 4], [7.5, 4], [7.5, 5]], dir: 'down', speed: 116 }
        ] }, LORD),
      { id: 'basin8b', name: '대야', sprite: 'x20_basin', at: [13, 8], goneAfter: 'pt8back', lines: null,
        moves: [
          { on: 'pt8w1', path: [[10.9, 8]], speed: 64 }, { on: 'pt8w2', path: [[8.9, 8]], speed: 64 },
          { on: 'pt8w3', path: [[6.9, 8]], speed: 64 }, { on: 'pt8w4', path: [[5.1, 8]], speed: 64 }
        ],
        act: { label: '발을 내민다', scene: [
          { w: '—', t: '그들의 발을 씻으신 후에 옷을 입으시고 다시 앉아 그들에게 이르시되', mark: 'pt8back', lock: 4.2, hold: 1.1 },
          { w: '선생님', t: '내가 너희에게 행한 것을 너희가 아느냐' },
          { w: '선생님', t: '내가 주와 또는 선생이 되어 너희 발을 씻었으니 너희도 서로 발을 씻어 주는 것이 옳으니라' },
          { w: '베드로', t: '(모르겠다. 이 후에는 알리라 하셨다. 들은 그대로 적어 둔다.)' }
        ] } },
      { id: 'basin8c', name: '대야', sprite: 'x20_basin', at: [13, 8], after: 'pt8back', lines: null },
      Object.assign({ id: 'andrew8', name: '안드레', char: 'b06_andrew', at: [3, 5], lines: ['(내 쪽을 보다가 눈을 내린다)'] }, FEAST),
      Object.assign({ id: 'james8', name: '야고보', char: 'b07_james_zebedee', at: [4.5, 5], lines: ['(잔을 만지작거린다)'] }, FEAST),
      Object.assign({ id: 'john8', name: '요한', char: 'b08_john_apostle', at: [6, 5], dir: 'right', lines: ['(선생님 쪽으로 기대어 앉아 있다)'] }, FEAST),
      Object.assign({ id: 'judas8', name: '유다', char: 'b16_judas_iscariot', at: [9, 5], goneAfter: 'pt8bread', lines: ['(떡 그릇을 보고 있다)'],
        moves: [{ on: 'pt8judas', path: [[9, 4], [13.9, 4], [13.9, 8], [8, 8], [8, 9.6]], speed: 96 }] }, FEAST),
      Object.assign({ id: 'matthew8', name: '마태', char: 'b12_matthew', at: [10.5, 5], lines: ['(셈을 놓은 손이 무릎 위에 있다)'] }, FEAST),
      Object.assign({ id: 'philip8', name: '빌립', char: 'b09_philip', at: [12, 5], lines: ['(말이 없다)'] }, FEAST),
      Object.assign({ id: 'thomas8', name: '도마', char: 'b11_thomas', at: [7, 7], dir: 'up', lines: ['(고개를 갸웃한다)'] }, FEAST),
      Object.assign({ id: 'bart8', name: '바돌로매', char: 'b10_bartholomew', at: [9, 7], dir: 'up', lines: ['(제 발을 내려다본다)'] }, FEAST),
      Object.assign({ id: 'jamesa8', name: '알패오의 아들', char: 'b13_james_alphaeus', at: [11, 7], dir: 'up', lines: ['(말이 없다)'] }, FEAST),
      Object.assign({ id: 'thadd8', name: '다대오', char: 'b14_thaddaeus', at: [2, 6], dir: 'right', lines: ['(문 쪽을 한 번 본다)'] }, FEAST),
      Object.assign({ id: 'simonz8', name: '셀롯이라는 시몬', char: 'b15_simon_zealot', at: [13, 6], dir: 'left', lines: ['(팔짱을 끼고 있다)'] }, FEAST),
      { id: 'bread8', name: '떡', sprite: 'x29_bread_cup', at: [4.9, 6.35], after: 'pt8bread', thru: true, lines: null,
        act: { label: '떡을 받는다', scene: [
          { w: '—', t: '또 잔을 가지사 감사 기도 하시고 그들에게 주시니' }
        ] } }
    ]
  }, {
    upper: [
      { id: 'seat8', at: [5, 7], name: '내 자리' },
      { id: 'glow8', at: [7.5, 6], light: true, lightR: 168 },
      { id: 'nod8', at: [5.4, 6.3], name: '요한', act: { label: '머릿짓을 한다', scene: [
        { w: '—', t: '시몬 베드로가 머릿짓을 하여 말하되 말씀하신 자가 누구인지 말하라 하니' },
        { w: '요한', t: '주여 누구니이까' },
        { w: '베드로', t: '(대답은 내 자리까지 들리지 않았다.)' },
        { w: '—', t: '곧 한 조각을 적셔서 가룟 시몬의 아들 유다에게 주시니' },
        { w: '선생님', t: '네가 하는 일을 속히 하라' },
        { w: '—', t: '유다가 그 조각을 받고 곧 나가니 밤이러라', mark: 'pt8judas' },
        { w: '베드로', t: '(유다는 돈궤를 맡은 사람이다. 명절에 쓸 물건을 사러 가는 줄 알았다.)' }
      ] } },
      { id: 'cup8', at: [5.3, 6.4], name: '잔', after: 'pt8bread', act: { label: '잔을 받는다', scene: [
        { w: '—', t: '다 이를 마시매' },
        { w: '선생님', t: '이것은 많은 사람을 위하여 흘리는 나의 피 곧 언약의 피니라' },
        { w: '베드로', t: '(«흘리는» 이라 하셨다. 왜 피를 흘리셔야 하는지, 묻지 못했다.)' }
      ] } }
    ]
  });

  /* ══════════════════════════════════════════
     8일차 밤 · 다 버릴지라도 (올리브 뜰) — 막 14:27–50 · 마 26:42–44 · 요 18:1–11 · 눅 22:51
     세 번 졸고, 한 번 칼을 빼고, 한 번 달아납니다. 깨어 있기(wake)는 이길 수 없고 버틴 초만 적힙니다.
     붙잡히시는 장면은 닛시의 8일차 밤과 같은 자리 · 같은 말입니다 (js/stories/nitssi.js)
     ══════════════════════════════════════════ */
  const RUN = 130;
  /* 여덟 — 뜰 어귀까지 같이 걷고, 앉으라 하신 곳에 앉고, 나중에 달아납니다 [id, 이름, 그림, 떠나는 칸, 길, 달아나는 길] */
  const EIGHT = [
    ['andrew8g', '안드레', 'b06_andrew', [16, 3], [[17, 4], [17, 8], [12, 8], [12, 14]], [[12, 20], [4, 20]]],
    ['philip8g', '빌립', 'b09_philip', [18, 3], [[18, 8.5], [13, 8.5], [13, 15.2]], [[13, 21], [6, 21]]],
    ['bart8g', '바돌로매', 'b10_bartholomew', [15, 3], [[15, 8], [12.5, 8], [12.5, 16.5]], [[12.5, 21], [22, 21]]],
    ['thomas8g', '도마', 'b11_thomas', [19, 4], [[18.4, 7.5], [15.6, 7.5], [15.6, 15]], [[15.6, 17], [31, 17]]],
    ['matthew8g', '마태', 'b12_matthew', [14, 4], [[14.8, 9.5], [14.8, 16.4]], [[14.8, 23], [26, 23]]],
    ['jamesa8g', '알패오의 아들', 'b13_james_alphaeus', [19, 3], [[18, 3], [18, 9], [13.8, 9], [13.8, 17.4]], [[13.8, 18], [0, 18]]],
    ['thadd8g', '다대오', 'b14_thaddaeus', [13, 4], [[14.6, 4], [14.6, 8.8], [12, 8.8], [12, 15.6]], [[12, 19], [2, 19]]],
    ['simonz8g', '셀롯이라는 시몬', 'b15_simon_zealot', [20, 4], [[18, 4], [18, 9], [16, 9], [16, 16.8]], [[16, 19], [30, 19]]]
  ];
  chunk({
    n: 8, key: '8c', start: 'grove', at: [16, 4], dir: 'down', dayName: '8일차 · 밤',
    dayNote: '닛시가 횃불을 들고 온 그 밤',
    gap: { lab: '8일차 · 밤', title: '기드론 시내 건너편',
           say: '예수께서 이 말씀을 하시고 제자들과 함께 기드론 시내 건너편으로 나가시니 그 곳에 동산이 있는데 제자들과 함께 들어가시니라' },
    who: '시몬 베드로 · 허리에 칼 하나',
    aim: '곁에서 걷는다. 깨어 있으라 하신 곳에서 깨어 있는다.',
    role: ROLE,
    route: [
      ['올리브 뜰 어귀', '바로 뒤에서 걷는다'],
      ['올리브 뜰 안쪽', '깨어 있는다'],
      ['올리브 뜰', '횃불이 온다']
    ],
    len: Object.assign({ watch: 2 }, NIGHT), lamp: false,
    pen: { maps: ['grove'], say: '이 밤에 이 동산을 두고 갈 수 없다.' },
    away: ['torch'],
    day: [],
    night: [
      { goal: 'tail', at: 'grove', npc: 'jesus8g', far: 3, ring: true,
        title: '동산으로 드시는 길을 바로 뒤에서 따른다',
        how: '금빛 동그라미 — 세 칸 안에서만 말씀이 들립니다',
        way: '올리브 뜰 어귀',
        lost: '어둠에 가려 뒷모습이 안 보인다. 세 칸 안으로.',
        lab: '너희가 다',
        scene: [
          { w: '선생님', t: '너희가 다 나를 버리리라 이는 기록된 바 내가 목자를 치리니 양들이 흩어지리라 하였음이니라' },
          { w: '선생님', t: '그러나 내가 살아난 후에 너희보다 먼저 갈릴리로 가리라' },
          { w: '베드로', t: '(앞 말씀에 걸려서, 뒤 말씀은 흘려들었다.)' }
        ],
        choice: { q: '«너희가 다» 라고 하셨다.',
          opts: [
            { label: '잠자코 걷는다', lock: true, why: '입이 먼저 열린다.' },
            { label: '다 버릴지라도 나는 그리하지 않겠나이다',
              say: '선생님 — «내가 진실로 네게 이르노니 오늘 이 밤 닭이 두 번 울기 전에 네가 세 번 나를 부인하리라»' }
          ] } },

      { goal: 'decide', title: '닭이 두 번 울기 전에', lab: '동산 어귀', mark: 'pt8vow',
        choice: { q: '«오늘 이 밤» 이라고 하셨다. 세 번. 내가.',
          opts: [
            { label: '고개를 숙인다', lock: true, why: '숙여지지 않는다. 더 힘있게 말하게 된다.' },
            { label: '내가 주와 함께 죽을지언정 주를 부인하지 않겠나이다',
              say: '모든 제자도 이와 같이 말하니라' }
          ] } },

      { goal: 'tail', at: 'grove', npc: 'jesus8g', far: 3, ring: true, mark: 'pt8stay',
        title: '야고보 · 요한과 함께 더 들어간다',
        how: '금빛 동그라미 — 세 칸 안에서만 말씀이 들립니다',
        way: '우물을 지나 모닥불 쪽',
        lost: '어둠에 가려 뒷모습이 안 보인다. 세 칸 안으로.',
        scene: [
          { w: '선생님', t: '내가 기도할 동안에 너희는 여기 앉아 있으라', mark: 'pt8sit' },
          { w: '—', t: '베드로와 야고보와 요한을 데리고 가실새 심히 놀라시며 슬퍼하사', mark: 'pt8go', hold: 1.5 },
          { w: '선생님', t: '내 마음이 심히 고민하여 죽게 되었으니 너희는 여기 머물러 깨어 있으라' }
        ] },

      { goal: 'wake', at: 'grove', npc: 'seat8g', T: 14, near: 'pt8n1',
        title: '깨어 있는다',
        how: 'SPACE 를 누르고 있으면 눈이 떠집니다. 계속 누르면 힘이 빠지니, 놓았다가 다시 누르세요. 이길 수 없습니다 — 버틴 시간만 적힙니다',
        way: '모닥불 곁',
        pre: [{ w: '—', t: '조금 나아가사 땅에 엎드리어 될 수 있는 대로 이 때가 자기에게서 지나가기를 구하여' }],
        pray: [[1.0, '아빠 아버지여 아버지께는 모든 것이 가능하오니'], [5.4, '이 잔을 내게서 옮기시옵소서', 'pt8cup'],
               [9.8, '그러나 나의 원대로 마시옵고 아버지의 원대로 하옵소서']],
        woke: [
          { w: '—', t: '돌아오사 제자들이 자는 것을 보시고 베드로에게 말씀하시되' },
          { w: '선생님', t: '시몬아 자느냐 네가 한 시간도 깨어 있을 수 없더냐' },
          { w: '선생님', t: '시험에 들지 않게 깨어 있어 기도하라 마음에는 원이로되 육신이 약하도다' }
        ] },

      { goal: 'wake', at: 'grove', npc: 'seat8g', T: 10, start: 'pt8p2', near: 'pt8n2',
        title: '이번에는 깨어 있는다',
        how: 'SPACE 를 눌러 눈을 뜹니다 — 놓았다가 다시. 눈꺼풀이 더 무겁습니다',
        way: '모닥불 곁',
        pre: [{ w: '—', t: '다시 나아가 동일한 말씀으로 기도하시고' }],
        pray: [[1.0, '내 아버지여 만일 내가 마시지 않고는 이 잔이 내게서 지나갈 수 없거든', 'pt8cup'], [6.0, '아버지의 원대로 되기를 원하나이다']],
        woke: [
          { w: '—', t: '다시 오사 보신즉 그들이 자니 이는 그들의 눈이 심히 피곤함이라 그들이 예수께 무엇으로 대답할 줄을 알지 못하더라' }
        ] },

      { goal: 'wake', at: 'grove', npc: 'seat8g', T: 6, start: 'pt8p3', near: 'pt8n3', mark: 'pt8up',
        title: '한 번만 더',
        how: 'SPACE 를 눌러 눈을 뜹니다 — 놓았다가 다시',
        way: '모닥불 곁',
        pre: [{ w: '—', t: '또 그들을 두시고 나아가 세 번째 같은 말씀으로 기도하신 후' }],
        pray: [[0.8, '아버지의 원대로 되기를 원하나이다']],
        woke: [
          { w: '선생님', t: '이제는 자고 쉬라 그만 되었다 때가 왔도다 보라 인자가 죄인의 손에 팔리느니라' },
          { w: '선생님', t: '일어나라 함께 가자 보라 나를 파는 자가 가까이 왔느니라' }
        ] },

      { goal: 'tail', at: 'grove', npc: 'jesus8p', far: 3, ring: true,
        title: '일어나 함께 간다',
        how: '금빛 동그라미 — 세 칸 안에서 따릅니다',
        way: '뜰 어귀 쪽, 횃불이 보이는 곳',
        lost: '앞서가신다. 세 칸 안으로.',
        scene: [{ w: '베드로', t: '(«함께 가자» 하셨다. 졸음이 아직 눈에 붙어 있다.)' }],
        say: '횃불이다. 한둘이 아니다.' },

      { goal: 'listen', at: 'grove', npc: 'jesus8p', r: 3.5,
        title: '선생님 곁을 떠나지 않는다',
        how: '금색 ▼ 곁에 머물면 이어집니다',
        way: '뜰 어귀',
        scene: [
          { w: '—', t: '유다가 군대와 대제사장들과 바리새인들에게서 얻은 아랫사람들을 데리고 등과 횃불과 무기를 가지고 그리로 오는지라', mark: 'pt8come' },
          { w: '—', t: '이에 와서 곧 예수께 나아와 랍비여 하고 입을 맞추니' },
          { w: '선생님', t: '너희가 누구를 찾느냐' },
          { w: '경비대장', t: '나사렛 예수라' },
          { w: '선생님', t: '내가 그니라', fx: 'flash', lock: 2.4 },
          { w: '—', t: '그들이 물러가서 땅에 엎드러지는지라', fx: 'shake', lock: 1.6, mark: 'pt8fall' },
          { w: '베드로', t: '(칼도 횃불도 없는 한 사람 앞에서, 말 한마디에.)' },
          { w: '선생님', t: '누구를 찾느냐', mark: 'pt8stand' },
          { w: '경비대장', t: '나사렛 예수라' },
          { w: '선생님', t: '너희에게 내가 그니라 하였으니 나를 찾거든 이 사람들이 가는 것은 용납하라', mark: 'pt8grab' }
        ] },

      { goal: 'act', at: 'grove', npc: 'sword8', hold: 0.5,
        title: '칼을 뺀다',
        how: '금색 ▼ 자리에서 SPACE 를 누르고 있기',
        way: '선생님 바로 곁' },

      { goal: 'act', at: 'grove', npc: 'sheath8', hold: 1.4, mark: 'pt8gone',
        title: '칼을 칼집에 꽂는다',
        how: '같은 자리에서 SPACE 를 누르고 있기',
        way: '선생님 바로 곁' },

      { goal: 'flee', at: 'grove', npcs: ['shade8a', 'shade8b', 'shade8c'], n: 3, torch: ['torch8a', 'torch8b', 'torch8c'],
        title: '불빛을 피해 달아난다',
        how: '점선으로 두른 나무 그늘은 안전합니다. 횃불이 지나간 뒤 다음 그늘로 가세요 — 불빛에 걸리면 방금 있던 그늘로 되돌아갑니다',
        way: '올리브 뜰 왼쪽, 나무 그늘 셋' }
    ],
    end: { title: '다 버릴지라도',
           say: '너희가 다 나를 버리리라 — 말씀하신 대로 되었다.\n한 사람도 남지 않았다. 나도.' }
  }, {
    grove: [
      Object.assign({ id: 'jesus8g', at: [17, 5], mode: 'march', trigger: 'tail', speed: 30, goneAfter: 'pt8stay',
        path: [[17, 5], [17, 9], [14, 9], [14, 13]], moves: [{ on: 'pt8go', path: [[14, 15], [20, 15], [20, 16.6]], dir: 'right', speed: 34 }],
        lines: ['(말없이 걸으신다)'] }, LORD),
      /* 나아가 기도하시고(무릎을 꿇으십니다 — kneel), 세 번 돌아오시고, 함께 일어나 가십니다 */
      Object.assign({ id: 'jesus8p', at: [20, 16.6], mode: 'march', speed: 46, after: 'pt8stay', goneAfter: 'pt8fled', kneel: [25, 15],
        path: [[20, 16.6], [20, 15], [25, 15]],
        moves: [
          { on: 'pt8n1', path: [[21, 17]], dir: 'left', speed: 6000 }, { on: 'pt8p2', path: [[21, 15], [25, 15]], speed: 52 },
          { on: 'pt8n2', path: [[21, 17]], dir: 'left', speed: 6000 }, { on: 'pt8p3', path: [[21, 15], [25, 15]], speed: 52 },
          { on: 'pt8n3', path: [[21, 17]], dir: 'left', speed: 6000 },
          { on: 'pt8up', path: [[21, 15], [16, 15], [16, 10]], dir: 'up', speed: 52 }
        ], lines: ['(문 쪽을 보고 서 계신다)'] }, LORD),
      { id: 'john8g', name: '요한', char: 'b08_john_apostle', at: [18, 5], mode: 'march', speed: 31, lead: 'jesus8g', goneAfter: 'pt8gone',
        path: [[18, 5], [18, 8.4], [15, 8.4], [15, 12.4]], sitAfter: 'pt8stay', riseAfter: 'pt8up',
        moves: [{ on: 'pt8go', path: [[15, 14.4], [21.2, 14.4], [21.2, 18.6]], dir: 'left', speed: 46 }, { on: 'pt8up', path: [[21.2, 17], [17.4, 17], [17.4, 13]], dir: 'up', speed: 52 },
                { on: 'pt8fled', path: [[22, 13], [22, 19], [31, 19]], speed: RUN }], lines: ['(고개가 떨어져 있다)'] },
      { id: 'james8g', name: '야고보', char: 'b07_james_zebedee', at: [15, 5], mode: 'march', speed: 31, lead: 'jesus8g', goneAfter: 'pt8gone',
        path: [[15, 5], [15, 8], [13, 8], [13, 12.4]], sitAfter: 'pt8stay', riseAfter: 'pt8up',
        moves: [{ on: 'pt8go', path: [[13, 15], [17, 15], [17, 19], [19, 19]], dir: 'right', speed: 46 }, { on: 'pt8up', path: [[17, 19], [17, 16], [15.4, 16], [15.4, 13]], dir: 'up', speed: 56 },
                { on: 'pt8fled', path: [[15.4, 21], [21.8, 21]], speed: RUN }], lines: ['(고개가 떨어져 있다)'] },
      ...EIGHT.map(([id, name, char, at, path, run], i) => ({ id, name, char, at, mode: 'march', speed: 33 + i % 3, lead: 'jesus8g', goneAfter: 'pt8gone',
        path: [at, ...path], sitAfter: 'pt8sit', riseAfter: 'pt8fled', moves: [{ on: 'pt8fled', path: run, speed: RUN + i * 4 }], lines: ['(기대어 잠들어 있다)'] })),

      /* 횃불과 무기 — 닛시의 이야기와 같은 자리에 섭니다 */
      { id: 'cap8g', name: '경비대장', char: 'g20_levite', at: [15, 3], mode: 'march', speed: 44, light: true, after: 'pt8come', goneAfter: 'pt8fled',
        path: [[15, 3], [15, 9]], sitAfter: 'pt8fall', riseAfter: 'pt8stand', lines: ['나사렛 예수라.'] },
      { id: 'judas8g', name: '유다', char: 'b16_judas_iscariot', at: [17, 3], mode: 'march', speed: 46, after: 'pt8come', goneAfter: 'pt8fled',
        path: [[17, 3], [17, 9]], sitAfter: 'pt8fall', riseAfter: 'pt8stand', lines: ['…'] },
      { id: 'nitssi8g', name: '성전 경비병', char: 'p2_nitssi', at: [16, 3], mode: 'march', speed: 40, after: 'pt8come', goneAfter: 'pt8fled',
        path: [[16, 3], [15.2, 3], [15.2, 7.4], [16, 7.4], [16, 8]], sitAfter: 'pt8fall', riseAfter: 'pt8stand', lines: ['…'] },
      { id: 'mob8g', name: '횃불 든 사람', char: 'g25_praetorium_guard', at: [14, 3], mode: 'march', speed: 46, light: true, after: 'pt8come', goneAfter: 'pt8fled',
        path: [[14, 3], [14, 10]], sitAfter: 'pt8fall', riseAfter: 'pt8stand', lines: ['…'] },
      { id: 'mob8h', name: '횃불 든 사람', char: 'g25_praetorium_guard', at: [18, 3], mode: 'march', speed: 42, light: true, after: 'pt8come', goneAfter: 'pt8fled',
        path: [[18, 3], [18, 8.6]], sitAfter: 'pt8fall', riseAfter: 'pt8stand', lines: ['…'] },
      { id: 'mob8i', name: '몽치 든 사람', char: 'g01_laborer', at: [13, 4], mode: 'march', speed: 42, after: 'pt8come', goneAfter: 'pt8fled',
        path: [[14.6, 4], [14.6, 7.4], [13.4, 7.4], [13.4, 8.6]], sitAfter: 'pt8fall', riseAfter: 'pt8stand', lines: ['…'] },
      { id: 'malchus8', name: '대제사장의 종', char: 'g01_laborer', at: [15, 4], mode: 'march', speed: 50, after: 'pt8come', goneAfter: 'pt8fled',
        path: [[15, 4], [15, 11]], sitAfter: 'pt8fall', riseAfter: 'pt8stand',
        moves: [{ on: 'pt8grab', path: [[16, 11]], dir: 'right', speed: 40 }, { on: 'pt8ear', path: [[15, 11]], dir: 'right', speed: 60 }], lines: ['…'] },

      /* 끌고 가는 줄 */
      Object.assign({ id: 'jesus8q', at: [16, 10], mode: 'march', speed: 46, after: 'pt8fled', vanish: true, path: [[16, 10], [17, 10], [17, 3]], lines: ['…'] }, LORD),
      { id: 'cap8q', name: '경비대장', char: 'g20_levite', at: [15, 9], mode: 'march', speed: 50, light: true, after: 'pt8fled', vanish: true, path: [[15, 9], [17, 9], [17, 3]], lines: ['…'] },
      { id: 'nitssi8q', name: '성전 경비병', char: 'p2_nitssi', at: [16, 8], mode: 'march', speed: 46, after: 'pt8fled', vanish: true, path: [[16, 8], [17.6, 8], [17.6, 3]], lines: ['…'] },
      { id: 'judas8q', name: '유다', char: 'b16_judas_iscariot', at: [17, 9], mode: 'march', speed: 56, after: 'pt8fled', vanish: true, path: [[17, 9], [17, 3]], lines: ['…'] },
      { id: 'malchus8q', name: '대제사장의 종', char: 'g01_laborer', at: [15, 11], mode: 'march', speed: 46, after: 'pt8fled', vanish: true, path: [[15, 11], [15, 3]], lines: ['…'] },
      { id: 'mob8q', name: '횃불 든 사람', char: 'g25_praetorium_guard', at: [18, 8.6], mode: 'march', speed: 46, light: true, after: 'pt8fled', vanish: true, path: [[18, 8.6], [18, 3]], lines: ['…'] },

      /* 흩어진 사람들을 찾는 횃불 셋 — 불빛 피하기(flee) */
      { id: 'torch8a', name: '횃불', char: 'g25_praetorium_guard', at: [13.6, 8], mode: 'patrol', speed: 44, light: true, lightR: 70, after: 'pt8gone', path: [[13.6, 8], [13.6, 16]], lines: ['…'] },
      { id: 'torch8b', name: '횃불', char: 'g25_praetorium_guard', at: [8, 15], mode: 'patrol', speed: 40, light: true, lightR: 70, after: 'pt8gone', path: [[8, 15], [8, 7]], lines: ['…'] },
      { id: 'torch8c', name: '횃불', char: 'g25_praetorium_guard', at: [4.4, 9], mode: 'patrol', speed: 44, light: true, lightR: 70, after: 'pt8gone', path: [[4.4, 9], [4.4, 16]], lines: ['…'] }
    ]
  }, {
    grove: [
      { id: 'seat8g', at: [20, 18], name: '모닥불 곁' },
      { id: 'moon8a', at: [16, 8], light: true, lightR: 120 },
      { id: 'moon8b', at: [25, 15], light: true, lightR: 84, after: 'pt8stay', goneAfter: 'pt8up' },
      { id: 'sword8', at: [17, 11], name: '칼', act: { label: '칼을 뺀다', scene: [
        { w: '—', t: '이에 시몬 베드로가 칼을 가졌는데 그것을 빼어 대제사장의 종을 쳐서 오른편 귀를 베어버리니 그 종의 이름은 말고라', fx: 'shake', lock: 1.2, mark: 'pt8ear' },
        { w: '선생님', t: '이것까지 참으라' },
        { w: '—', t: '그 귀를 만져 낫게 하시더라' },
        { w: '선생님', t: '칼을 칼집에 꽂으라 아버지께서 주신 잔을 내가 마시지 아니하겠느냐' }
      ] } },
      { id: 'sheath8', at: [17, 11], name: '칼집', act: { label: '칼을 꽂는다', scene: [
        { w: '베드로', t: { pt8cup: '(잔. 아까 그 기도에서 들은 말씀이다. 옮겨 달라 하시던 그 잔을, 마시겠다고 하신다.)',
                           else: '(잔이라 하셨다. 무슨 잔인지 모른다. 기도하실 때, 나는 자고 있었다.)' } },
        { w: '경비대장', t: '묶어라, 닛시.' },
        { w: '선생님', t: '너희가 강도를 잡는 것 같이 검과 몽치를 가지고 나를 잡으러 나왔느냐' },
        { w: '선생님', t: '내가 날마다 너희와 함께 성전에 있으면서 가르쳤으되 너희가 나를 잡지 아니하였도다' },
        { w: '선생님', t: '그러나 이는 성경을 이루려 함이니라' },
        { w: '—', t: '제자들이 다 예수를 버리고 도망하니라', mark: 'pt8fled', lock: 2 }
      ] } },
      { id: 'shade8a', at: [10, 9], name: '나무 그늘' },
      { id: 'shade8b', at: [6, 10], name: '나무 그늘' },
      { id: 'shade8c', at: [2, 9], name: '나무 그늘' }
    ]
  });

  /* ══════════════════════════════════════════
     8일차 깊은 밤 · 멀찍이 (시장 → 성전 뜰, 대제사장의 집) — 눅 22:54–62 · 요 18:15–27 · 막 14:60–72 · 마 26:73
     세 번의 물음에 고를 수 있는 대답은 하나씩뿐입니다 — «그렇다» 는 잠겨 있습니다.
     불 곁의 자리와 오가는 말은 닛시 · 아삽의 8일차 밤과 같습니다
     ══════════════════════════════════════════ */
  const REAR = { mode: 'march', speed: 36, vanish: true };
  chunk({
    n: 8, key: '8d', start: 'market', at: [2, 12], dir: 'right', dayName: '8일차 · 깊은 밤',
    dayNote: '닛시와 아삽이 같은 불을 쬔 밤',
    gap: { lab: '8일차 · 깊은 밤', title: '멀찍이',
           say: '달아나다가 멈췄다. 횃불 줄이 기드론을 건너 성으로 들어간다.\n요한도 돌아섰다. 둘이서, 멀찍이.' },
    who: '시몬 베드로 · 갈릴리 말씨를 쓰는 사람',
    aim: '들키지 않을 만큼 떨어져서 따라간다.',
    role: ROLE,
    route: [
      ['시장 → 성전 뜰', '횃불에서 여섯 칸 밖으로 멀찍이'],
      ['대제사장 집 뜰', '불을 쬔다']
    ],
    len: Object.assign({ watch: 3 }, NIGHT), lamp: false,      // 닭 울 때 (막 13:35)
    pen: { maps: ['market', 'temple'], say: '돌아설 수는 없다. 다가갈 수도 없다.' },
    away: ['soldier', 'sweeper', 'lamplit', 'guard2'],
    day: [],
    night: [
      { goal: 'tail', at: 'market', legs: [{ at: 'market', npc: 'torch8m' }, { at: 'temple', npc: 'torch8t' }], far: 11, min: 6, ring: true, mark: 'pt8yard',
        title: '멀찍이 따라간다',
        how: '푸른 동그라미 밖에서 — 여섯 칸 안으로 다가서면 횃불이 돌아봅니다. 너무 처지면 놓칩니다',
        way: '시장 큰길 → 성전 뜰, 대제사장의 집',
        lost: '횃불이 안 보인다. 조금만 더 가까이.',
        seen: '횃불이 이쪽으로 돌아선다. 물러서야 한다.',
        scene: [
          { w: '—', t: '예수를 잡아 끌고 대제사장의 집으로 들어갈새 베드로가 멀찍이 따라가니라' },
          { w: '선생님', t: '…' },
          { w: '베드로', t: '(무슨 말씀을 하시는데 들리지 않는다. 세 칸이면 들리던 말씀이다.)' },
          { w: '선생님', t: '…' },
          { w: '베드로', t: '(버리지는 않았다. 따라가고 있다. 다만, 멀찍이.)' }
        ],
        say: '큰 대문이 닫힌다. 요한이 먼저 들어갔다.' },

      { goal: 'talkTo', at: 'temple', npc: 'maid8d',
        title: '문 앞에 선다',
        how: '금색 ▼ 문 지키는 여종 앞에서 SPACE',
        way: '성전 뜰 아래쪽, 대제사장의 집 대문',
        lab: '첫 번째 물음',
        choice: { q: '문 지키는 여종 — «너도 이 사람의 제자 중 하나가 아니냐»',
          opts: [
            { label: '그렇다', lock: true, why: '혀가 떨어지지 않는다.' },
            { label: '나는 아니라', say: '말이 나간 다음에야, 내가 무슨 말을 했는지 들었다.' }
          ] } },

      { goal: 'post', at: 'temple', npc: 'seat8d',
        title: '불 곁에 선다',
        how: '금색 ▼ 불 곁 자리에 서 있으면 이어집니다',
        way: '대제사장 집 뜰 가운데, 숯불',
        leave: '추운 밤이다. 불 곁이 아니면 더 눈에 띈다.',
        lab: '두 번째 물음',
        scene: [
          { w: '—', t: '그 때가 추운 고로 종과 아랫사람들이 불을 피우고 서서 쬐니 베드로도 함께 서서 쬐더라' },
          { w: '베드로', t: '…불이 좋군요.' },
          { w: '—', t: '말하고 나서 얼굴을 불 쪽으로 돌린다. 등 뒤에서는 묻는 소리가 이어진다.' },
          { w: { 'x:nitssi:struck': '불 곁에 있던 경비병', else: '곁에 섰던 아랫사람' }, t: '네가 대제사장에게 이같이 대답하느냐', fx: 'shake', lock: 0.8 },
          { w: '선생님', t: '내가 말을 잘못하였으면 그 잘못한 것을 증언하라 바른 말을 하였으면 네가 어찌하여 나를 치느냐' },
          { w: '베드로', t: '(한 칸 뒤다. 돌아보지 않았다.)', mark: 'pt8in' },
          { w: '증인', t: { 'x:asaph:lied': '손으로 지은 이 성전을 헐겠다 했소.', else: '탁자를 엎는 것밖에 못 봤소.' } },
          { w: '대제사장', t: '너는 아무 대답도 없느냐 이 사람들이 너를 치는 증거가 어떠하냐' },
          { w: '—', t: '침묵하고 아무 대답도 아니하시거늘' },
          { w: '베드로', t: '(낮에 고른 그 양도 소리를 내지 않았다.)', mark: 'pt8maid' }
        ],
        choice: { q: '여종 — «너도 나사렛 예수와 함께 있었도다»',
          opts: [
            { label: '그렇다', lock: true, why: '불빛이 내 얼굴에 닿아 있다. 다들 나를 본다.' },
            { label: '나는 네가 말하는 것이 무엇인지 알지도 못하고 깨닫지도 못하겠노라', say: '여종은 고개를 돌렸다. 다른 얼굴들은 돌리지 않았다.' }
          ] } },

      { goal: 'reach', at: 'temple', npc: 'front8',
        title: '앞뜰로 나간다',
        how: '금색 ▼ 불빛이 닿지 않는 곳까지 걸어갑니다',
        way: '대문 쪽, 어두운 데',
        scene: [
          { w: '—', t: '멀리서 닭이 한 번 운다.', crow: true },
          { w: '베드로', t: '(무언가 걸리는데, 생각나지 않는다.)' }
        ] },

      { goal: 'listen', at: 'temple', npc: 'kin8', r: 2.4,
        title: '곁에 섰던 사람들이 다가온다',
        how: '금색 ▼ 곁에 머물면 이어집니다',
        way: '앞뜰',
        lab: '세 번째 물음',
        scene: [
          { w: '—', t: '대제사장의 종 하나는 베드로에게 귀를 잘린 사람의 친척이라' },
          { w: '대제사장의 종', t: '네가 그 사람과 함께 동산에 있는 것을 내가 보지 아니하였느냐' }
        ],
        choice: { q: '곁에 섰던 사람들 — «너도 진실로 그 도당이라 네 말소리가 너를 표명한다»',
          opts: [
            { label: '그렇다', lock: true, why: '이미 두 번 말했다. 이제 와서는.' },
            { label: '나는 너희가 말하는 이 사람을 알지 못하노라', say: '맹세까지 했다.' }
          ] } },

      { goal: 'scene', at: 'temple',
        title: '닭이 운다',
        scene: [
          { w: '—', t: '닭이 곧 두 번째 울더라', mark: 'pt8look', crow: true, lock: 2.4 },
          { w: '—', t: '주께서 돌이켜 베드로를 보시니', look: 'peter.jesus8o', lock: 3 },
          { w: '—', t: '베드로가 주의 말씀 곧 오늘 닭 울기 전에 네가 세 번 나를 부인하리라 하심이 생각나서' }
        ] },

      { goal: 'reach', at: 'temple', npc: 'out8', mark: 'pt8wept', tears: true,
        title: '밖으로',
        how: '금색 ▼ 성전 뜰 위쪽 문까지 걸어갑니다',
        way: '성전 뜰 위쪽 끝' }
    ],
    end: { title: '닭이 울었다',
           say: '밖에 나가서 심히 통곡하니라' }
  }, {
    market: [
      Object.assign({ id: 'torch8m', name: '횃불', char: 'g25_praetorium_guard', at: [9.5, 12], light: true, trigger: 'tail', path: [[9.5, 12], [17, 12], [17, 20]], lines: ['…'] }, REAR),
      Object.assign({ id: 'jesus8m', at: [12.4, 12], lead: 'torch8m', path: [[12.4, 12], [17, 12], [17, 20]], lines: ['…'] }, LORD, REAR),
      Object.assign({ id: 'nitssi8m', name: '성전 경비병', char: 'p2_nitssi', at: [11.2, 11.6], lead: 'torch8m', path: [[11.2, 11.6], [17, 11.6], [17, 20]], lines: ['…'] }, REAR),
      Object.assign({ id: 'cap8m', name: '경비대장', char: 'g20_levite', at: [13.8, 12], light: true, lead: 'torch8m', path: [[13.8, 12], [17, 12], [17, 20]], lines: ['…'] }, REAR),
      Object.assign({ id: 'mob8m', name: '몽치 든 사람', char: 'g01_laborer', at: [12.8, 10.8], lead: 'torch8m', path: [[12.8, 10.8], [17, 10.8], [17, 20]], lines: ['…'] }, REAR),
      Object.assign({ id: 'john8n', name: '요한', char: 'b08_john_apostle', at: [5, 11], lead: 'torch8m', path: [[5, 11], [17, 11], [17, 20]], lines: ['(횃불에서 눈을 떼지 않는다)'] }, REAR)
    ],
    temple: [
      Object.assign({ id: 'torch8t', name: '횃불', char: 'g25_praetorium_guard', at: [14, 8], light: true, path: [[14, 8], [14, 11], [20, 11], [20, 16], [22, 16]], trigger: 'tail', lines: ['…'] }, REAR),
      Object.assign({ id: 'jesus8t', at: [16, 11], lead: 'torch8t', path: [[16, 11], [20, 11], [20, 16], [22, 16]], lines: ['…'] }, LORD, REAR),
      Object.assign({ id: 'nitssi8t', name: '성전 경비병', char: 'p2_nitssi', at: [14.6, 10.6], lead: 'torch8t', path: [[14.6, 10.6], [20, 10.6], [20, 16], [22, 16]], lines: ['…'] }, REAR),
      Object.assign({ id: 'cap8t', name: '경비대장', char: 'g20_levite', at: [18, 11], light: true, lead: 'torch8t', path: [[18, 11], [20, 11], [20, 16], [22, 16]], lines: ['…'] }, REAR),
      Object.assign({ id: 'john8t2', name: '요한', char: 'b08_john_apostle', at: [14, 5], lead: 'torch8t', path: [[14, 5], [14, 10], [20, 10], [20, 16], [21.6, 16]], lines: ['…'] }, REAR),

      /* 대제사장 집 뜰 */
      { id: 'fire8d', name: '숯불', sprite: 'x07_campfire', at: [20, 18], light: true, lightR: 68, firm: true, lines: null },
      { id: 'maid8d', name: '문 지키는 여종', char: 'g02_housewife', at: [17, 17], dir: 'up',
        say: [{ w: '—', t: '베드로는 문 밖에 서 있는지라 대제사장을 아는 그 다른 제자가 나가서 문 지키는 여자에게 말하여 베드로를 데리고 들어오니' }],
        lines: ['(등을 들어 얼굴을 비춰 본다)'] },
      { id: 'john8d', name: '요한', char: 'b08_john_apostle', at: [18, 17], dir: 'left', after: 'pt8yard', goneAfter: 'pt8in', lines: ['(여종에게 무어라 말한다)'] },
      { id: 'nitssi8d', name: '불 쬐는 경비병', char: 'p2_nitssi', at: [19, 18], dir: 'right', after: 'pt8yard', vanish: true,
        moves: [{ on: 'pt8in', path: [[19, 17], [22, 17], [22, 16]], speed: 60 }], lines: ['(내 말씨를 듣는 눈치다)'] },
      { id: 'asaph8d', name: '불 쬐는 장사꾼', char: 'p1_asaph', at: [19, 19], dir: 'right', lines: ['(손만 쬐고 있다)'] },
      { id: 'serv8d', name: '종', char: 'g01_laborer', at: [20, 19.1], dir: 'up', lines: ['춥소. 이리 와서 쬐시오.'] },
      { id: 'maid8e', name: '여종', char: 'g02_housewife', at: [23, 19], dir: 'left', moves: [{ on: 'pt8maid', path: [[21.6, 19]], dir: 'up', speed: 60 }], lines: ['(나를 빤히 본다)'] },
      { id: 'annas8', name: '안나스', char: 'b19_annas', at: [22, 16], after: 'pt8yard', vanish: true, moves: [{ on: 'pt8in', path: [[23, 16]], speed: 50 }], lines: ['…'] },
      Object.assign({ id: 'jesus8d', at: [22, 17], dir: 'up', after: 'pt8yard', vanish: true, moves: [{ on: 'pt8in', path: [[22, 16]], speed: 44 }], lines: ['(결박되어 서 계신다)'] }, LORD),
      { id: 'offi8d', name: '아랫사람', char: 'g25_praetorium_guard', at: [24, 17], dir: 'left', after: 'pt8yard', vanish: true, moves: [{ on: 'pt8in', path: [[23, 17], [23, 16]], speed: 50 }], lines: ['…'] },
      { id: 'kin8', name: '대제사장의 종', char: 'g01_laborer', at: [15, 18], dir: 'right', lines: ['(내 얼굴을 살핀다)'] },
      { id: 'by8a', name: '곁에 섰던 사람', char: 'g18_scribe', at: [14, 17], dir: 'right', lines: ['갈릴리 말씨로군.'] },
      { id: 'by8b', name: '곁에 섰던 사람', char: 'g31_traveler', at: [14.4, 19], dir: 'right', lines: ['…'] },
      Object.assign({ id: 'jesus8o', at: [22, 17], dir: 'down', after: 'pt8look', light: true, lightR: 64, lines: ['…'] }, LORD)
    ]
  }, {
    temple: [
      { id: 'seat8d', at: [21, 18], name: '불 곁' },
      { id: 'front8', at: [17, 18], name: '앞뜰' },
      { id: 'out8', at: [14, 2], name: '밖' }
    ]
  });

  /* ══════════════════════════════════════════
     9일차 · 적혀 있지 않은 날 (큰 다락방) — 눅 23:26 · 막 15:33 · 마 27:51 · 요 19:30 · 막 15:46
     성경은 금요일의 베드로를 적지 않습니다. 이 이야기도 그를 언덕에 보내지 않고, 만난 사람을 지어내지도 않습니다 —
     창 밑을 지나가는 말과, 저물어 돌아온 요한이 옮긴 말만 듣습니다
     ══════════════════════════════════════════ */
  chunk({
    n: 9, start: 'upper', at: [6, 8], dir: 'up',
    dayNote: '한낮에 해가 빛을 잃은 날',
    gap: { lab: '9일차', title: '적혀 있지 않은 날',
           say: '이날 베드로가 어디 있었는지, 성경은 적지 않았다.\n이 이야기에서는 문을 걸어 닫은 다락방에 있다.' },
    who: '시몬 베드로 · 혼자',
    aim: '문을 걸어 닫고 있다. 창 밑으로 사람들의 말이 지나간다.',
    role: ROLE,
    route: [
      ['큰 다락방', '창 밑의 말소리 · 걸어 둔 빗장'],
      ['큰 다락방', '한낮의 어둠'],
      ['큰 다락방', '저물어 돌아온 요한']
    ],
    len: { day: 600, night: 0, dusk: 0, hold: true, eclipse: [6, 9], eve: 11 }, lamp: false,
    unlit: [['upper', 1, 3], ['upper', 14, 3]],
    pen: { maps: ['upper'], say: '문고리에 손이 가지 않는다.' },
    day: [
      { goal: 'listen', at: 'upper', npc: 'window9', r: 2,
        title: '창 밑의 말소리를 듣는다',
        how: '금색 ▼ 창 곁에 머물면 이어집니다',
        way: '방 위쪽, 왼쪽 창',
        away: '창에서 떨어졌다 — 다가가면 이어집니다',
        scene: [
          { w: '—', t: '창 밑 골목으로 사람들이 몰려 지나간다. 창을 열지는 않는다.' },
          { w: '지나가는 사람', t: '총독이 그 나사렛 사람을 십자가에 못 박게 넘겨주었대. 지금 성 밖 언덕으로 끌고 간다던데.' },
          { w: '지나가는 사람', t: '시골에서 올라오던 사람을 붙들어 그 십자가를 지웠고. 시몬이라던데.' },
          { w: '베드로', t: '(시몬. 같은 이름이다.)' },
          { w: '—', t: '그들이 예수를 끌고 갈 때에 시몬이라는 구레네 사람이 시골에서 오는 것을 붙들어 그에게 십자가를 지워 예수를 따르게 하더라' },
          { w: '베드로', t: '(그 뒤를 따라간 시몬은, 내가 아니었다.)' },
          { w: '지나가는 사람', t: { 'x:pilate': '패에는 세 가지 말로 썼더군. «나사렛 예수 유대인의 왕» 이라고. 총독이 고쳐 주지도 않았대.',
                                     else: '머리 위에 패를 달았다던데. 사람에 밀려서 글자는 못 읽었어.' } },
          { w: '베드로', t: { 'x:pilate': '(이방 사람의 손도 그렇게 썼다. 나는 그리스도시라고 말해 놓고, 모른다고 했다.)',
                              else: '(무어라 쓰여 있더냐고, 창을 열고 묻지 못했다.)' } }
        ] },

      { goal: 'act', at: 'upper', npc: 'bolt9', hold: 0.9,
        title: '빗장에 손을 얹는다',
        how: '금색 ▼ 문 앞에서 SPACE 를 누르고 있기',
        way: '방 아래쪽, 문',
        lab: '빗장 앞에서',
        choice: { q: '이 문을 열면 계단이고, 골목이고, 그 끝이 언덕이다.',
          opts: [
            { label: '언덕으로 간다', lock: true, why: '빗장을 잡은 손이 움직이지 않는다.' },
            { label: '손을 내린다', say: '«다 버릴지라도 나는» — 그렇게 말한 입이다.' }
          ] } },

      { goal: 'cut', to: 'upper', at: [6, 8], dir: 'up', hour: 6,
        title: '한낮', lab: '9일차 · 한낮', name: '제6시',
        say: '제육시가 되매 온 땅에 어둠이 임하여 제구시까지 계속하더니' },

      { goal: 'act', at: 'upper', npc: 'lamp9', hold: 1.2,
        title: '한낮에 등잔을 켠다',
        how: '금색 ▼ 등잔 앞에서 SPACE 를 누르고 있기',
        way: '방 왼쪽 위 구석',
        say: '밤이 아니다. 정오다. 어둠 속을 더듬어 등잔을 켰다.' },

      { goal: 'act', at: 'upper', npcs: ['branch9', 'basin9'], hold: 0.9,
        title: '방에 남은 것을 들여다본다',
        how: '금색 ▼ 두 곳 — 마른 가지 · 대야. 앞에서 SPACE 를 누르고 있기',
        way: '다락방 안, 상 왼쪽 아래와 오른쪽 구석' },

      { goal: 'scene', at: 'upper',
        title: '땅이 흔들린다',
        scene: [
          { w: '—', t: '땅이 진동하며 바위가 터지고', fx: 'quake', lock: 2.4, mark: 'pt9nine' },
          { w: '—', t: '대야의 물이 넘친다. 한참 만에, 창틈으로 빛이 돌아온다.' },
          { w: '베드로', t: '(무언가 끝났다. 무엇이 끝났는지는 아무도 말해 주지 않는다.)' }
        ] },

      { goal: 'cut', to: 'upper', at: [6, 8], dir: 'right', hour: 11, mark: 'pt9eve',
        title: '저물 때', lab: '9일차', name: '저물 때',
        say: '이 날은 준비일이요 안식일이 거의 되었더라' },

      { goal: 'talkTo', at: 'upper', npc: 'john9',
        title: '돌아온 요한에게서 듣는다',
        how: '금색 ▼ 요한 앞에서 SPACE',
        way: '방 아래쪽, 문 앞' }
    ],
    night: [],
    end: { title: '읽지 않은 말씀',
           say: '다섯 줄 가운데 셋은 하신 말씀대로 되었다.\n그다음 말씀은 읽지 않았다.' }
  }, {
    upper: [
      { id: 'branch9', name: '마른 종려 가지', sprite: 'x26_dry_branch', at: [3, 8], flat: true, lines: null,
        act: { label: '마른 가지를 집는다', scene: [
          { w: '—', t: '닷새 전에 그 아이와 흔들던 가지다. 잎이 말라 손에서 부스러진다.' },
          { w: '베드로', t: '(호산나 — 이제 구원하소서. 그때는 무엇에서 구원해 달라는 말인지 생각하지 않았다.)' }
        ] } },
      { id: 'basin9', name: '대야', sprite: 'x20_basin', at: [13, 8], firm: true, lines: null,
        act: { label: '대야를 들여다본다', scene: [
          { w: '—', t: '물이 그대로 남아 있다. 등잔 불빛이 물 위에서 떨린다.' },
          { w: '베드로', t: '(«내가 너를 씻어 주지 아니하면 네가 나와 상관이 없느니라» 하시며 씻어 주셨다.)' },
          { w: '베드로', t: '(그렇게 씻어 주신 발로 나가서, 나는 그 사람을 알지 못한다고 했다.)' }
        ] } },
      { id: 'john9', name: '요한', char: 'b08_john_apostle', at: [8, 8], dir: 'left', after: 'pt9eve', lines: ['(더 말하지 않는다)'],
        say: [
          { w: '—', t: '빗장을 열어 주자 요한이 들어온다. 문가에 선 채로, 한참 말이 없다.' },
          { w: '요한', t: '십자가 곁에 서 있었네. 마지막에 하신 말씀을 전하지.' },
          { w: '—', t: '예수께서 신 포도주를 받으신 후에 이르시되 다 이루었다 하시고 머리를 숙이니 영혼이 떠나가시니라' },
          { w: '베드로', t: '(«다 이루었다». 무엇을 이루셨느냐고, 묻지 못했다.)' },
          { w: '—', t: '아리마대 사람 요셉이 와서 당돌히 빌라도에게 들어가 예수의 시체를 달라 하니' },
          { w: '—', t: '요셉이 세마포를 사서 예수를 내려다가 그것으로 싸서 바위 속에 판 무덤에 넣어 두고 돌을 굴려 무덤 문에 놓으매' },
          { w: '베드로', t: '(적어 둔 첫 줄을 편다. «채찍질하고 죽일 것이나». 여기까지, 하신 말씀대로다.)' },
          { w: '베드로', t: '(그다음 말씀은, 소리 내어 읽지 못했다.)' }
        ] }
    ]
  }, {
    upper: [
      { id: 'window9', at: [4, 3], name: '창' },
      { id: 'bolt9', at: [7.5, 9], name: '문빗장', act: { label: '빗장에 손을 얹는다' } },
      { id: 'lamp9', at: [1, 3], name: '등잔', act: { label: '등잔에 불을 켠다', lit: ['upper', 1, 3] } }
    ]
  });

  /* ══════════════════════════════════════════
     11일차 새벽 · 달음질 (다락방 → 옥상 → 골목 → 성문 → 올리브 뜰의 무덤) — 요 20:1–10 · 눅 24:12
     8일차 밤에 달아나던 길을 거꾸로 달립니다. 등불을 든 요한이 늘 조금 더 빠르고, 들어가는 것은 내가 먼저입니다.
     무덤 안의 두 자리는 롱기누스 · 닛시가 본 그 자리입니다
     ══════════════════════════════════════════ */
  const DASH = { name: '요한', char: 'b08_john_apostle', mode: 'march', speed: 152, light: true, lightR: 96, lines: ['(숨이 턱에 닿아 있다)'] };
  chunk({
    n: 11, key: '11a', start: 'upper', at: [6, 8], dir: 'right', dayName: '11일차 · 새벽',
    dayNote: '안식 후 첫날 — 닛시가 무덤 앞에 쓰러져 있던 새벽',
    gap: { lab: '안식일', title: '접은 데까지',
           say: '안식일 하루, 아무도 문을 열지 않았다.\n적어 둔 말씀을 폈다가, 번번이 같은 데서 접었다.\n그리고 아직 어두울 때 — 누가 문을 두드린다.' },
    who: '시몬 베드로 · 요한과 함께',
    aim: '무덤으로 달려간다. 내 눈으로 본다.',
    role: ROLE,
    route: [
      ['큰 다락방', '문을 두드리는 사람'],
      ['골목 → 성문 → 올리브 뜰', '요한의 등불을 따라 달린다'],
      ['올리브 뜰 (무덤)', '먼저 들어간다']
    ],
    len: { day: 600, night: 0, dusk: 0, hold: true, dawn: { until: 'pt11out' } },
    pen: { maps: ['upper', 'roof', 'lower', 'gate', 'grove'], say: '지금은 무덤으로 간다.' },
    away: ['host2', 'woman', 'boy', 'patrol', 'carrier', 'gatekeep', 'legion', 'trader', 'porter', 'farmer', 'torch', 'shepherd', 'woman2'],
    day: [
      { goal: 'talkTo', at: 'upper', npc: 'mary11a', mark: 'pt11run',
        title: '문을 두드린 사람에게 묻는다',
        how: '금색 ▼ 막달라 마리아 앞에서 SPACE',
        way: '방 아래쪽, 문 앞',
        say: '베드로와 그 다른 제자가 나가서 무덤으로 갈새' },

      { goal: 'tail', at: 'upper', far: 12, lose: 6,
        legs: [{ at: 'upper', npc: 'john11u' }, { at: 'roof', npc: 'john11r' }, { at: 'lower', npc: 'john11l' }, { at: 'gate', npc: 'john11t' }, { at: 'grove', npc: 'john11g' }],
        title: '요한과 함께 달린다',
        how: 'SHIFT 로 달립니다 — 요한의 등불이 앞에서 길을 밝힙니다. 뒤처지면 서서 기다립니다',
        way: '옥상 → 골목 → 성문 → 올리브 뜰 왼쪽 위',
        lost: '등불이 보이지 않는다. 숨이 찬다.',
        scene: [
          { w: '베드로', t: '(그 밤에 달아나던 길이다. 지금은 거꾸로 달린다.)' },
          { w: '베드로', t: '(누가 가져갔단 말인가. 무덤에서까지.)' },
          { w: '—', t: '둘이 같이 달음질하더니 그 다른 제자가 베드로보다 더 빨리 달려가서 먼저 무덤에 이르러' }
        ] },

      { goal: 'reach', at: 'grove', npc: 'tomb11', r: 1.25,
        title: '무덤에 먼저 들어간다',
        how: '금색 ▼ 무덤 문까지 걸어갑니다',
        way: '굴려진 돌 왼쪽, 바위 밑',
        scene: [
          { w: '—', t: '구부려 세마포 놓인 것을 보았으나 들어가지는 아니하였더니' },
          { w: '베드로', t: '(요한은 문 앞에 서 있다. 나는 멈추지 않는다.)' }
        ] },

      { goal: 'act', at: 'grove', npcs: ['linen11', 'cloth11'], hold: 1,
        title: '무덤 안을 본다',
        how: '금색 ▼ 두 곳 — 세마포 · 머리를 쌌던 수건. 앞에서 SPACE 를 누르고 있기',
        way: '무덤 안' },

      { goal: 'scene', at: 'grove',
        title: '날이 샌다',
        scene: [
          { w: '—', t: '그 때에야 무덤에 먼저 갔던 그 다른 제자도 들어가 보고 믿더라', mark: 'pt11out', hold: 1.2 },
          { w: '베드로', t: '(요한의 얼굴이 바뀐다. 나도 같은 것을 보았는데.)' },
          { w: '—', t: '(그들은 성경에 그가 죽은 자 가운데서 다시 살아나야 하리라 하신 말씀을 아직 알지 못하더라)' }
        ] }
    ],
    night: [],
    end: { title: '세마포만', say: '그 된 일을 놀랍게 여기며 집으로 돌아가니라' }
  }, {
    upper: [
      { id: 'mary11a', name: '막달라 마리아', char: 'b03_mary_magdalene', at: [8, 8], dir: 'left', lines: ['(문설주를 짚고 숨을 고른다)'],
        say: [
          { w: '—', t: '안식 후 첫날 일찍이 아직 어두울 때에 막달라 마리아가 무덤에 와서 돌이 무덤에서 옮겨진 것을 보고' },
          { w: '막달라 마리아', t: '사람들이 주님을 무덤에서 가져다가 어디 두었는지 우리가 알지 못하겠다' }
        ] },
      { id: 'john11w', name: '요한', char: 'b08_john_apostle', at: [9, 7], dir: 'left', goneAfter: 'pt11run', lines: ['(벌써 신을 신고 있다)'] },
      Object.assign({}, DASH, { id: 'john11u', at: [9, 7], after: 'pt11run', trigger: 'tail', vanish: true, path: [[9, 7], [9, 9], [8, 9], [8, 10]] })
    ],
    roof: [
      Object.assign({}, DASH, { id: 'john11r', at: [11, 5], trigger: 'tail', vanish: true, path: [[11, 5], [8, 5], [8, 10]] })
    ],
    lower: [
      Object.assign({}, DASH, { id: 'john11l', at: [13, 7], trigger: 'tail', vanish: true, path: [[13, 7], [14.5, 7], [14.5, 1]] })
    ],
    gate: [
      Object.assign({}, DASH, { id: 'john11t', at: [14, 17], dir: 'up', trigger: 'tail', vanish: true, path: [[14, 17], [14, 6]] })
    ],
    grove: [
      Object.assign({}, DASH, { id: 'john11g', at: [16, 5], dir: 'left', trigger: 'tail', path: [[16, 5], [10, 5], [10, 2], [0, 2], [0, 3]],
        moves: [{ on: 'pt11out', path: [[0, 4], [1, 4]], dir: 'down', speed: 46 }], lines: ['(아무 말도 하지 않는다)'] }),
      { id: 'stone11p', name: '굴려진 돌', sprite: 'n07_boulder', at: [4, 3], firm: true, lines: ['(무덤 문에서 비켜나 있다)'] }
    ]
  }, {
    grove: [
      { id: 'tomb11', at: [2, 5], name: '무덤 문' },
      { id: 'linen11', at: [2, 5], name: '세마포', act: { label: '세마포', scene: [
        { w: '—', t: '시몬 베드로는 따라와서 무덤에 들어가 보니 세마포가 놓였고' },
        { w: '베드로', t: '(세마포만 있다. 그 안에 싸여 계시던 분이 안 계신다.)' }
      ] } },
      { id: 'cloth11', at: [1, 6], name: '머리를 쌌던 수건', act: { label: '머리를 쌌던 수건', scene: [
        { w: '—', t: '또 머리를 쌌던 수건은 세마포와 함께 놓이지 않고 딴 곳에 쌌던 대로 놓여 있더라' },
        { w: '베드로', t: '(가져가는 손이, 수건을 따로 두고 갈까.)' }
      ] } }
    ]
  });

  /* ══════════════════════════════════════════
     11일차 낮 · 저녁 · 문들을 닫고 (큰 다락방) — 요 20:17–20 · 막 16:5–7 · 눅 24:11, 34–48
     세 번 모른다고 한 사람의 이름을 따로 부르십니다 — «그의 제자들과 베드로에게». 적어 둔 줄을 펴서 맞춰 보는 카드가 셋 있고,
     잘못 짚으면 왜 아닌지 한 줄이 뜰 뿐입니다(대답의 miss). 낮에 따로 보이신 일(눅 24:34)은 장면으로 적지 않습니다
     ══════════════════════════════════════════ */
  /* 저녁 자리 — 목요일 저녁과 같은 자리입니다. 도마와 유다의 자리가 비어 있습니다 (요 20:24) */
  const ROOM = [
    ['andrew11', '안드레', 'b06_andrew', [3, 5], 'down', [3, 4.4], ['(내 얼굴빛을 살핀다)']],
    ['james11', '야고보', 'b07_james_zebedee', [4.5, 5], 'down', [4.1, 4.4], ['(말이 없다)']],
    ['john11', '요한', 'b08_john_apostle', [6, 5], 'right', null, ['나는 믿네. 보고 믿었네.']],
    ['matthew11', '마태', 'b12_matthew', [10.5, 5], 'down', [11, 4.4], ['(«세마포, 수건» 하며 손가락을 꼽아 본다)']],
    ['philip11', '빌립', 'b09_philip', [12, 5], 'down', [12.6, 4.4], ['(문 쪽을 본다)']],
    ['bart11', '바돌로매', 'b10_bartholomew', [9.6, 7], 'up', [9.8, 8], ['(무릎을 세우고 앉아 있다)']],
    ['jamesa11', '알패오의 아들', 'b13_james_alphaeus', [11.4, 7], 'up', [11.8, 8], ['(말이 없다)']],
    ['thadd11', '다대오', 'b14_thaddaeus', [2, 6], 'right', [1.4, 6], ['(발소리에 귀를 세운다)']],
    ['simonz11', '셀롯이라는 시몬', 'b15_simon_zealot', [13, 6], 'left', [13.6, 6], ['(문 가까이 앉으려다 만다)']]
  ];
  chunk({
    n: 11, key: '11b', start: 'upper', at: [5, 8], dir: 'right', dayName: '11일차 · 저녁까지',
    dayNote: '아삽이 좌판을 걷고, 롱기누스가 보고서를 닫은 날',
    gap: { lab: '11일차 · 아침', title: '다시 문을 두드린다',
           say: '날이 밝고, 다시 문 두드리는 소리가 났다.\n막달라 마리아와 여자들이다. 이번에는 얼굴이 달랐다.' },
    who: '시몬 베드로 · 열 사람과 함께',
    aim: '여자들이 옮기는 말을 듣는다. 적어 둔 말씀을 다시 편다.',
    role: ROLE,
    route: [
      ['큰 다락방 · 아침', '여자들이 옮기는 말 둘'],
      ['큰 다락방 · 저녁', '문들을 닫는다'],
      ['큰 다락방 · 저녁', '적어 둔 줄을 편다']
    ],
    len: { day: 600, night: 0, dusk: 0, hold: true, eve: 10 }, lamp: false,
    pen: { maps: ['upper'], say: '나가기가 무섭다.' },
    day: [
      { goal: 'tell', at: 'upper', npcs: ['mary11b', 'women11'],
        title: '여자들이 옮기는 말을 듣는다',
        how: '금색 ▼ 두 사람에게 SPACE',
        way: '방 아래쪽, 문 앞',
        lab: '적어 둔 줄을 편다',
        choice: { q: '사도들은 그들의 말이 허탄한 듯이 들려 믿지 아니하나 — 한마디가 걸린다.\n«전에 너희에게 말씀하신 대로». 적어 둔 어느 줄인가.',
          opts: [
            { label: '«…채찍질하고 죽일 것이나 그는 삼 일 만에 살아나리라»', miss: true, why: '올라오는 길에 하신 말씀이다. 갈릴리라는 말은 없었다.' },
            { label: '«내가 가는 곳에 네가 지금은 따라올 수 없으나 …»', miss: true, why: '상 앞에서 하신 말씀이다. 어디로 가시는지는 말씀하지 않으셨다.' },
            { label: '«그러나 내가 살아난 후에 너희보다 먼저 갈릴리로 가리라»',
              say: '동산으로 가던 길이었다. 앞 말씀에 걸려서, 뒤 말씀은 흘려들었다.\n«살아난 후에» 라고 하셨다.' }
          ] } },

      { goal: 'cut', to: 'upper', at: [7, 8], dir: 'down', hour: 10, mark: 'pt11eve',
        title: '그날 저녁', lab: '11일차', name: '그날 저녁',
        say: '그날 낮에 있었던 일은 짧게만 전해진다 — «주께서 과연 살아나시고 시몬에게 보이셨다»' },

      { goal: 'act', at: 'upper', npcs: ['bolt11', 'shut11'], hold: 1.1,
        title: '문들을 닫는다',
        how: '금색 ▼ 두 곳 — 문빗장 · 창의 덧문. 앞에서 SPACE 를 누르고 있기',
        way: '방 아래쪽 문과 위쪽 오른쪽 창',
        say: '다 닫았다. 이 방에 들어올 길은 없다.' },

      { goal: 'scene', at: 'upper',
        title: '가운데 서서',
        scene: [
          { w: '—', t: '이 날 곧 안식 후 첫날 저녁 때에 제자들이 … 모인 곳의 문들을 닫았더니 예수께서 오사 가운데 서서 이르시되', mark: 'pt11in', lock: 1.6 },
          { w: '선생님', t: '너희에게 평강이 있을지어다', lock: 1.4, hold: 1.2 },
          { w: '—', t: '그들이 놀라고 무서워하여 그 보는 것을 영으로 생각하는지라', mark: 'pt11fear' },
          { w: '베드로', t: '(빗장은 걸린 그대로다.)' },
          { w: '선생님', t: '어찌하여 두려워하며 어찌하여 마음에 의심이 일어나느냐' },
          { w: '—', t: '이 말씀을 하시고 손과 옆구리를 보이시니 제자들이 주를 보고 기뻐하더라', mark: 'pt11joy' },
          { w: '—', t: '그들이 너무 기쁘므로 아직도 믿지 못하고 놀랍게 여길 때에 이르시되' },
          { w: '선생님', t: '여기 무슨 먹을 것이 있느냐' }
        ] },

      { goal: 'act', at: 'upper', npc: 'fish11', hold: 1.1,
        title: '구운 생선 한 토막을 드린다',
        how: '금색 ▼ 상 앞에서 SPACE 를 누르고 있기',
        way: '상 가운데' },

      { goal: 'listen', at: 'upper', npc: 'jesus11', r: 4,
        title: '하시는 말씀을 듣는다',
        how: '금색 ▼ 곁에 머물면 이어집니다',
        way: '상 가운데',
        lab: '적어 둔 줄을 편다',
        scene: [
          { w: '선생님', t: '내가 너희와 함께 있을 때에 너희에게 말한 바 곧 모세의 율법과 선지자의 글과 시편에 나를 가리켜 기록된 모든 것이 이루어져야 하리라 한 말이 이것이라' },
          { w: '—', t: '이에 그들의 마음을 열어 성경을 깨닫게 하시고' },
          { w: '선생님', t: '이같이 그리스도가 고난을 받고 제삼일에 죽은 자 가운데서 살아날 것과' },
          { w: '선생님', t: '또 그의 이름으로 죄 사함을 받게 하는 회개가 예루살렘에서 시작하여 모든 족속에게 전파될 것이 기록되었으니' }
        ],
        choice: { q: '«그리스도가 고난을 받고 제삼일에» — 이 말씀을, 나는 전에 들었다.',
          opts: [
            { label: '«닭이 두 번 울기 전에 네가 세 번 나를 부인하리라»', miss: true, why: '그 밤에 이미, 그대로 되었다.' },
            { label: '«…채찍질하고 죽일 것이나 그는 삼 일 만에 살아나리라»',
              say: '붙들고 말렸던 바로 그 말씀이다.\n«주는 그리스도시니이다» 하고 대답해 놓고, 그리스도가 하실 일은 듣지 않으려 했다.' },
            { label: '«내가 가는 곳에 네가 지금은 따라올 수 없으나 …»', miss: true, why: '이 줄은 나를 두고 하신 말씀이다. 아직 모르겠다.' }
          ] } },

      { goal: 'decide', title: '마음을 열어', lab: '적어 둔 줄을 편다',
        choice: { q: '방 구석에 그 대야가 그대로 있다.\n이제야 열리는 줄이 하나 더 있다.',
          opts: [
            { label: '«내가 하는 것을 네가 지금은 알지 못하나 이 후에는 알리라»',
              say: '«이 후» 가 지금이다.\n대야 앞에 무릎을 꿇으신 것도, 그 잔을 마다하지 않으신 것도, 끝까지 사랑하신 것이었다.' },
            { label: '«내가 가는 곳에 네가 지금은 따라올 수 없으나 …»', miss: true, why: '«후에는» 이라고 하셨다. 아직 그때가 아니다.' },
            { label: '«닭이 두 번 울기 전에 네가 세 번 나를 부인하리라»', miss: true, why: '대야 앞에서 하신 말씀이 아니다.' }
          ] } }
    ],
    night: [],
    end: { title: '이 후에는 알리라',
           say: '너희는 이 모든 일의 증인이라\n세 줄을 알았다. 두 줄이 남았다.' }
  }, {
    upper: [
      { id: 'mary11b', name: '막달라 마리아', char: 'b03_mary_magdalene', at: [7, 9], dir: 'up', goneAfter: 'pt11eve', lines: ['내가 주를 보았다.'],
        say: [
          { w: '막달라 마리아', t: '내가 주를 보았다' },
          { w: '막달라 마리아', t: '«너는 내 형제들에게 가서 이르되 내가 내 아버지 곧 너희 아버지, 내 하나님 곧 너희 하나님께로 올라간다 하라»' },
          { w: '베드로', t: '(«내 형제들» 이라고 하셨단다. 다 버리고 달아난 우리를.)' }
        ] },
      { id: 'women11', name: '함께 갔던 여인', char: 'g30_pilgrim_mother', at: [9, 9], dir: 'up', goneAfter: 'pt11eve', lines: ['무서워서, 한동안은 말도 못 했어요.'],
        say: [
          { w: '—', t: '무덤에 들어가서 흰 옷을 입은 한 청년이 우편에 앉은 것을 보고 놀라매 청년이 이르되' },
          { w: '함께 갔던 여인', t: '«가서 그의 제자들과 베드로에게 이르기를 예수께서 너희보다 먼저 갈릴리로 가시나니 전에 너희에게 말씀하신 대로 너희가 거기서 뵈오리라 하라»' },
          { w: '베드로', t: '(제자들과, 베드로에게. 내 이름을 따로 부르셨다.)' },
          { w: '베드로', t: '(세 번 모른다고 한 사람의 이름을.)' }
        ] },
      { id: 'thomas11', name: '도마', char: 'b11_thomas', at: [6.6, 7], dir: 'up', sit: true, goneAfter: 'pt11eve', lines: ['(고개를 젓는다)'] },
      { id: 'basin11', name: '대야', sprite: 'x20_basin', at: [13, 8], firm: true, lines: null },
      { id: 'fish11', name: '구운 생선', sprite: 'x37_fish_dish', at: [7.5, 6.35], after: 'pt11eve', goneAfter: 'pt11ate', thru: true, lines: null,
        act: { label: '구운 생선 한 토막을 드린다', scene: [
          { w: '—', t: '이에 구운 생선 한 토막을 드리니', mark: 'pt11ate' },
          { w: '—', t: '받으사 그 앞에서 잡수시더라' },
          { w: '베드로', t: '(사흘 전 저녁에도 이 상 앞이었다.)' }
        ] } },
      Object.assign({ id: 'jesus11', at: [7.5, 5], after: 'pt11in', lines: ['너희에게 평강이 있을지어다'] }, LORD),
      ...ROOM.map(([id, name, char, at, dir, back, lines]) => ({ id, name, char, at, dir, sit: true, lines,
        moves: back ? [{ on: 'pt11fear', path: [back], dir, speed: 60 }, { on: 'pt11joy', path: [at], dir, speed: 46 }] : null }))
    ]
  }, {
    upper: [
      { id: 'bolt11', at: [7.5, 9], name: '문빗장', act: { label: '빗장을 지른다', say: '빗장을 지른다. 쇠가 끝까지 들어간다.' } },
      { id: 'shut11', at: [11, 3], name: '창', act: { label: '덧문을 닫는다', say: '덧문을 닫는다. 골목 불빛이 끊긴다.' } },
      { id: 'glow11', at: [7.5, 6], light: true, lightR: 168, after: 'pt11in' }
    ]
  });

  /* ══════════════════════════════════════════
     그 뒤 · 나를 따르라 (디베랴 호숫가) — 요 21:1–22 · 벧전 1:18–19
     성경이 날을 적지 않으므로 날짜를 띄우지 않습니다(noDate). 밤새 빈 그물 → 말씀 한마디 → 오른편.
     숯불과 내 자리는 대제사장 집 뜰의 그 불 · 그 자리와 같은 모양이고, 이번에는 잠긴 대답이 뒤집혀 있습니다.
     배는 떠 있는 동안 갑판이고(js/places.js 의 얕은 물 · 갑판 칸), 내가 뛰어내리면 사람들을 실은 채 뭍으로 옵니다(boatTick)
     ══════════════════════════════════════════ */
  const ABOARD = { boat: true, afloat: true };
  const ashore = (path, dir) => [{ on: 'pt13land', path, dir, speed: 58 }];
  const KNOWN = '알지 못하노라';
  chunk({
    n: 13, start: 'shore', at: [4, 5], dir: 'up', noDate: true, dayName: '그 뒤',
    dayNote: '성경이 날을 적지 않은 아침',
    gap: { lab: '그 뒤', title: '갈릴리, 디베랴 호수',
           say: '시몬 베드로가 나는 물고기 잡으러 가노라 하니 그들이 우리도 함께 가겠다 하고\n나가서 배에 올랐으나 그 날 밤에 아무 것도 잡지 못하였더니' },
    who: '시몬 베드로 · 다시 배 위에',
    aim: '밤새 던진 그물을 한 번 더 던진다.',
    role: '갈릴리에서 고기를 잡던 사람이다. 3년 전에 버려둔 그물을 다시 잡았다.\n'
        + '붙들고 말렸던 말씀을 이제는 안다.\n'
        + '다만 적어 둔 다섯 줄 가운데 두 줄이 아직 남았다.',
    route: [
      ['디베랴 호수 · 배 위', '그물을 던진다'],
      ['디베랴 호숫가', '뛰어내려 뭍으로'],
      ['디베랴 호숫가 · 숯불 곁', '세 번의 물음'],
      ['디베랴 호숫가', '바로 뒤에서 따른다']
    ],
    len: { day: 600, night: 0, dusk: 0, hold: true, dawn: { until: 'pt13dawn' } }, lamp: false,
    pen: { maps: ['shore'], say: '여기가 그 물가다.' },
    sitAt: { shore: [18, 7] },
    day: [
      { goal: 'act', at: 'shore', npc: 'netL', times: 2, hold: 1.1,
        title: '그물을 던진다',
        how: '금색 ▼ 배 왼편에서 SPACE 를 누르고 있기 — 두 번',
        way: '배 위, 왼편(위쪽) 뱃전' },

      { goal: 'scene', at: 'shore',
        title: '물가에 한 사람이 서 있다',
        scene: [
          { w: '—', t: '날이 새어 간다. 물가에 한 사람이 서 있다.', mark: 'pt13dawn', hold: 1.2 },
          { w: '물가에 선 사람', t: '얘들아 너희에게 고기가 있느냐' },
          { w: '베드로', t: '없나이다' },
          { w: '물가에 선 사람', t: '그물을 배 오른편에 던지라 그리하면 잡으리라' }
        ] },

      { goal: 'act', at: 'shore', npc: 'netR', hold: 1.2,
        title: '오른편에 던진다',
        how: '금색 ▼ 배 오른편에서 SPACE 를 누르고 있기',
        way: '배 위, 오른편(아래쪽) 뱃전' },

      { goal: 'scene', at: 'shore',
        title: '요한이 먼저 알아본다',
        scene: [
          { w: '—', t: '예수께서 사랑하시는 그 제자가 베드로에게 이르되' },
          { w: '요한', t: '주님이시라', mark: 'pt13lord', hold: 1.3 },
          { w: '베드로', t: '(갈릴리다. 너희보다 먼저 가리라 하신 그곳에, 먼저 와 계셨다.)' }
        ] },

      { goal: 'act', at: 'shore', npc: 'bow13', hold: 0.7, mark: 'pt13wade',
        title: '겉옷을 두르고 뛰어내린다',
        how: '금색 ▼ 뱃머리에서 SPACE 를 누르고 있기',
        way: '배 오른쪽 끝, 뱃머리' },

      { goal: 'reach', at: 'shore', npc: 'land13', r: 1.6,
        title: '물을 헤치고 뭍으로 간다',
        how: '금색 ▼ 숯불 쪽으로 — 물속에서는 걸음이 더딥니다',
        way: '물가 오른쪽, 숯불',
        scene: [
          { w: '—', t: '다른 제자들은 육지에서 거리가 불과 한 오십 칸쯤 되므로 작은 배를 타고 물고기 든 그물을 끌고 와서' },
          { w: '—', t: '육지에 올라보니 숯불이 있는데 그 위에 생선이 놓였고 떡도 있더라' },
          { w: '주님', t: '지금 잡은 생선을 좀 가져오라' }
        ] },

      { goal: 'act', at: 'shore', npc: 'net13', times: 3, hold: 1.1, mark: 'pt13meal',
        title: '그물을 뭍으로 끌어 올린다',
        how: '금색 ▼ 그물 앞에서 SPACE 를 누르고 있기 — 세 번. 그물이 뭍 쪽으로 끌려오면 따라가서 다시 잡습니다',
        way: '배 곁, 얕은 물' },

      { goal: 'post', at: 'shore', npc: 'seat13',
        title: '숯불 곁에 앉는다',
        how: '금색 ▼ 불 곁 자리에 앉아 있으면 이어집니다',
        way: '숯불 오른쪽',
        leave: '조반이 아직 끝나지 않았다.',
        lab: '첫 번째 물음',
        scene: [
          { w: '주님', t: '와서 조반을 먹으라' },
          { w: '—', t: '제자들이 주님이신 줄 아는 고로 당신이 누구냐 감히 묻는 자가 없더라' },
          { w: '—', t: '예수께서 가셔서 떡을 가져다가 그들에게 주시고 생선도 그와 같이 하시니라' },
          { w: '베드로', t: '(숯불이다. 그 밤에도 이렇게, 불 이쪽에 있었다.)' },
          { w: '—', t: '그들이 조반 먹은 후에 예수께서 시몬 베드로에게 이르시되' }
        ],
        choice: { q: '주님 — «요한의 아들 시몬아 네가 이 사람들보다 나를 더 사랑하느냐»',
          opts: [
            { label: KNOWN, lock: true, why: '그 말은 이제 나오지 않는다.' },
            { label: '주님 그러하나이다 내가 주님을 사랑하는 줄 주님께서 아시나이다',
              say: '주님 — «내 어린 양을 먹이라»\n«이 사람들보다» 에는 대답하지 못했다. «다 버릴지라도 나는» 하던 입이다.' }
          ] } },

      { goal: 'decide', title: '다시 물으신다', lab: '두 번째 물음',
        choice: { q: '주님 — «요한의 아들 시몬아 네가 나를 사랑하느냐»',
          opts: [
            { label: KNOWN, lock: true, why: '불빛이 내 얼굴에 닿아 있다. 이번에는 얼굴을 돌리지 않는다.' },
            { label: '주님 그러하나이다 내가 주님을 사랑하는 줄 주님께서 아시나이다', say: '주님 — «내 양을 치라»' }
          ] } },

      { goal: 'decide', title: '또 물으신다', lab: '세 번째 물음', mark: 'pt13follow',
        choice: { q: '주께서 세 번째 네가 나를 사랑하느냐 하시므로 베드로가 근심하여\n(숯불 곁에서, 세 번째다.)',
          opts: [
            { label: KNOWN, lock: true, why: '닭이 울던 그 밤을, 주님께서는 다 아신다.' },
            { label: '주님 모든 것을 아시오매 내가 주님을 사랑하는 줄을 주님께서 아시나이다',
              say: '주님 — «내 양을 먹이라»\n세 번 물으시고, 세 번 맡기셨다.' }
          ] } },

      { goal: 'tail', at: 'shore', npc: 'jesus13', far: 3, ring: true,
        title: '바로 뒤에서 따른다',
        how: '금빛 동그라미 — 세 칸 안에서만 말씀이 들립니다',
        way: '물가를 따라 오른쪽으로',
        lost: '앞서가신다. 세 칸 안으로.',
        lab: '너희는 나를 누구라 하느냐',
        scene: [
          { w: '주님', t: '내가 진실로 진실로 네게 이르노니 네가 젊어서는 스스로 띠 띠고 원하는 곳으로 다녔거니와' },
          { w: '주님', t: '늙어서는 네 팔을 벌리리니 남이 네게 띠 띠우고 원하지 아니하는 곳으로 데려가리라' },
          { w: '—', t: '이 말씀을 하심은 베드로가 어떠한 죽음으로 하나님께 영광을 돌릴 것을 가리키심이러라' },
          { w: '베드로', t: '(«지금은 따라올 수 없으나 후에는 따라오리라». 그 «후에» 가 이것이었다.)' },
          { w: '주님', t: '나를 따르라' },
          { w: '—', t: '베드로가 돌이켜 예수께서 사랑하시는 그 제자가 따르는 것을 보니', mark: 'pt13john' },
          { w: '베드로', t: '주님 이 사람은 어떻게 되겠사옵나이까' },
          { w: '주님', t: '내가 올 때까지 그를 머물게 하고자 할지라도 네게 무슨 상관이냐 너는 나를 따르라' }
        ],
        choice: { q: '앞서 걸으신다. 빌립보 가이사랴로 가던 길에서도 이렇게 걷다가 물으셨다 —\n«너희는 나를 누구라 하느냐»',
          opts: [
            { label: '주는 그리스도시니이다',
              say: '같은 대답이다. 그때는 그다음 말씀에서 붙들고 말렸다.\n고난을 받고, 버린 바 되고, 죽임을 당하고 — 사흘 만에 살아나신 그리스도.' }
          ] } }
    ],
    night: [],
    end: { title: '나를 따르라', say: '바로 뒤에서 걷는다. 세 칸.\n하시는 말씀이 다 들린다.' },
    final: {
      lab: '베드로 · 들은 말씀',
      title: '마지막 장',
      say: '다섯 줄을 다 알았다. 그대로 되지 않은 말씀은 한 줄도 없었다.\n훗날 이 사람은 편지를 쓴다 —\n\n'
         + '«너희가 알거니와 너희 조상이 물려 준 헛된 행실에서 대속함을 받은 것은 은이나 금 같이 없어질 것으로 된 것이 아니요 '
         + '오직 흠 없고 점 없는 어린 양 같은 그리스도의 보배로운 피로 된 것이니라»\n\n'
         + '주는 그리스도시니이다 — 이제 알고 말한다.'
    }
  }, {
    shore: [
      { id: 'boat13', name: '배', sprite: 'x31_boat', at: [4.5, 7.125], flat: true, boat: true, lines: null },
      { id: 'side13', name: '뱃전', sprite: 'x32_boat_side', at: [4.5, 7.125], thru: true, boat: true, lines: null },
      { id: 'net13', name: '고기 든 그물', sprite: 'x33_net_fish', at: [5.6, 8], thru: true, boat: true, after: 'pt13full', lines: null,
        moves: [{ on: 'pt13p1', path: [[10.9, 8]], speed: 44 }, { on: 'pt13p2', path: [[12.7, 8]], speed: 44 }, { on: 'pt13p3', path: [[14.5, 8.4]], speed: 44 }],
        act: { label: ['그물을 끌어당긴다', '한 번 더', '마지막으로'], say: ['무겁다. 물속에서 은빛이 들끓는다.', '그물이 모래에 닿는다.', null],
               marks: ['pt13p1', 'pt13p2', 'pt13p3'], scene: [
          { w: '—', t: '시몬 베드로가 올라가서 그물을 육지에 끌어 올리니 가득히 찬 큰 물고기가 백쉰세 마리라 이같이 많으나 그물이 찢어지지 아니하였더라' }
        ] } },
      Object.assign({ id: 'john13', name: '요한', char: 'b08_john_apostle', at: [6, 5], dir: 'right', sitAfter: 'pt13meal', riseAfter: 'pt13follow',
        moves: [...ashore([[12, 6.6], [17, 5.6]], 'down'), { on: 'pt13john', path: [[24.4, 5.6], [24.4, 8.6]], dir: 'down', speed: 46 }],
        lines: ['(물가를 보고 있다)'] }, ABOARD),
      Object.assign({ id: 'james13', name: '야고보', char: 'b07_james_zebedee', at: [5.9, 6], dir: 'down',
        moves: ashore([[12, 7.4], [18.4, 8.6]], 'up'), sitAfter: 'pt13meal', riseAfter: 'pt13follow', lines: ['밤새 한 마리도 없었네.'] }, ABOARD),
      Object.assign({ id: 'thomas13', name: '도마', char: 'b11_thomas', at: [2.3, 5], dir: 'up',
        moves: ashore([[12, 6], [15.4, 5.8]], 'right'), sitAfter: 'pt13meal', riseAfter: 'pt13follow', lines: ['(빈 그물을 개킨다)'] }, ABOARD),
      Object.assign({ id: 'nathan13', name: '나다나엘', char: 'g31_traveler', at: [2.2, 6], dir: 'right',
        moves: ashore([[12, 7], [15.2, 7.6]], 'right'), sitAfter: 'pt13meal', riseAfter: 'pt13follow', lines: ['(하품을 참는다)'] }, ABOARD),
      Object.assign({ id: 'other13a', name: '다른 제자', char: 'g03_fisherman', at: [3.1, 6.1], dir: 'down',
        moves: ashore([[12, 8], [16.2, 8.8]], 'up'), sitAfter: 'pt13meal', riseAfter: 'pt13follow', lines: ['(노를 쥐고 있다)'] }, ABOARD),
      Object.assign({ id: 'other13b', name: '다른 제자', char: 'g01_laborer', at: [3.2, 5], dir: 'up',
        moves: ashore([[12, 5.4], [18.8, 5.4]], 'down'), sitAfter: 'pt13meal', riseAfter: 'pt13follow', lines: ['(손바닥을 문지른다)'] }, ABOARD),
      { id: 'fire13', name: '숯불', sprite: 'x30_coals_fish', at: [17, 7], firm: true, light: true, lightR: 68, after: 'pt13dawn', lines: ['(생선이 익고 있다. 떡도 있다)'] },
      Object.assign({ id: 'jesus13', at: [14, 7], dir: 'left', after: 'pt13dawn', rename: { after: 'pt13lord', to: '주님' },
        moves: [{ on: 'pt13wade', path: [[14, 6.6], [16, 6.6], [16, 7]], dir: 'right', speed: 40 },
                { on: 'pt13follow', path: [[16, 4.6], [26, 4.6], [26, 10.4], [19, 10.4]], dir: 'left', speed: 24 }],
        sitAfter: 'pt13meal', riseAfter: 'pt13follow', lines: ['와서 조반을 먹으라'] }, LORD, { name: '물가에 선 사람' })
    ]
  }, {
    shore: [
      { id: 'lamp13', at: [4.6, 5.4], light: true, lightR: 150, goneAfter: 'pt13jump' },      // 밤새 배에 켜 둔 등불
      { id: 'netL', at: [4, 4], name: '배 왼편', act: { label: ['그물을 던진다', '한 번 더 던진다'], marks: ['pt13n1', 'pt13n2'],
        say: ['빈 그물이 올라온다.', '또 비었다. 밤새 이랬다.'] } },
      { id: 'netR', at: [4, 7], name: '배 오른편', act: { label: '오른편에 던진다', mark: 'pt13n3', scene: [
        { w: '—', t: '이에 던졌더니 물고기가 많아 그물을 들 수 없더라', hold: 1.2 },
        { w: '베드로', t: '(밤새 비어 있던 그물이, 말 한마디에. 처음 따라나서던 때에도 이런 아침이 있었다.)' }
      ] } },
      { id: 'bow13', at: [7, 5], name: '뱃머리', act: { label: '겉옷을 두르고 뛰어내린다', go: [9, 6, 'right'], mark: 'pt13jump', scene: [
        { w: '—', t: '시몬 베드로가 벗고 있다가 주님이라 하는 말을 듣고 겉옷을 두른 후에 바다로 뛰어 내리더라' }
      ] } },
      { id: 'land13', at: [17, 7], name: '숯불' },
      { id: 'seat13', at: [18, 7], name: '불 곁' }
    ]
  });

  /* ══════════════════════════════════════════
     싣기 — 인물 카드 · 하루를 닫는 화면(들은 말씀) · 마지막 줄
     ══════════════════════════════════════════ */
  S.add('peter', {
    rumors: 'off',                     // 이 이야기가 모으는 것은 소문이 아니라 말씀입니다
    cast: {
      line: '다 버릴지라도 나는 그리하지 않겠나이다.',
      brief: '갈릴리의 어부였다. 그물을 버려두고 선생님을 따라나선 지 3년, 열둘 가운데 하나다.\n'
           + '그분이 누구이신지는 이미 제 입으로 말했다. 다만 그다음에 하신 말씀을 알아듣지 못한다.',
      span: '유월절 D-5 일요일부터 «그 뒤» 까지 · 닷새 · 약 45분',
      start: 'grove',
      ready: true
    },
    record: {
      title: '들은 말씀',
      close: '적어 둔 말씀을 접는다',
      rows: c => {
        const k = keyOf(c.plan), r = c.rec, last = k === '13';
        return [
          ['내가 한 말', '«주는 그리스도시니이다»', last ? 'is-hi' : 'is-old'],
          k === '8a' ? [SO, '«물 한 동이를 가지고 가는 사람을 만나리니 …»', 'is-hi'] : null,
          k === '11a' ? ['본 것', '세마포, 그리고 딴 곳에 쌌던 대로 놓인 수건', 'is-hi'] : null,
          ...page(k),
          k === '4' || k === '11a' ? ['놓친 걸음', times(r.lost)] : null,
          k === '8a' ? ['돌려보낸 양', r.sent ? `${r.sent} 마리` : '없음'] : null,
          k === '8c' ? ['깨어 있기', `버틴 시간 ${r.awake || 0}초 · 들은 기도 ${r.heard || 0}/6`] : null,
          k === '8c' || k === '8d' ? ['들킴', times(r.seen)] : null,
          last ? ['남긴 숫자', `놓친 걸음 ${r.lost || 0} · 돌려보낸 양 ${r.sent || 0} · 버틴 시간 ${r.awake || 0}초 · 들은 기도 ${r.heard || 0}/6 · 들킴 ${r.seen || 0}`] : null,
          ['다음', c.next]
        ].filter(Boolean);
      }
    },
    final: { last: '주는 그리스도시니이다 — 이제 알고 말한다.' },
    plan, people, spots
  });

  const mine = () => Q.cast() === 'peter';
  const nOf = (map, id) => S.npcAt(map, 'peter.' + id);

  /* ══════════════════════════════════════════
     찾기 (seek) — 8일차 낮. 물동이를 인 사람이 여럿입니다. 말을 걸어 보면 누구인지 압니다.
     틀려도 세지 않고, 아직 말을 걸지 않은 사람 위에만 ▼ 가 남습니다
       할 일 { goal:'seek', at, npc(찾는 사람), npcs(아닌 사람들) }
     ══════════════════════════════════════════ */
  S.goal('seek', {
    met: (s, api) => api.talked(s.npc),
    prog: (s, api) => (api.talked(s.npc) ? 1 : 0),
    targets: (s, api) => [...(s.npcs || []), s.npc].filter(id => !api.talked(id)).map(id => ({ map: s.at, npc: id }))
  });

  /* ══════════════════════════════════════════
     깨어 있기 (wake) — 8일차 밤의 동산. 자리에 닿으면 앉고, 눈꺼풀이 화면 위아래에서 내려옵니다.
     SPACE 를 누르고 있는 동안 눈이 떠지지만, 쥐고만 있으면 힘(grip)이 빠집니다 — 놓았다가 다시.
     T 초가 지나면 견딜 수 없이 무거워져 반드시 잠듭니다. 버틴 초(rec.awake)와, 깨어 있는 동안 들은 기도(rec.heard)만 적힙니다.
       할 일 { goal:'wake', at, npc(자리), T, pre(기도하러 나아가실 때의 띠), pray:[[초, '기도', '들으면 세울 깃발'], …],
               woke(돌아오셨을 때의 띠), start(나아가실 때 세울 깃발), near(잠든 사이 돌아오신 깃발) }
     ══════════════════════════════════════════ */
  const wk = { s: null, ph: '', t: 0, lid: 0, grip: 1, i: 0, line: null };
  const wakeDone = new Set();
  S.goal('wake', {
    met: s => wakeDone.has(s),
    prog: s => (wakeDone.has(s) ? 1 : 0),
    targets: s => (wk.s === s && wk.ph !== 'go' ? [] : [{ map: s.at, npc: s.npc }])
  });
  const dozing = () => wk.s && (wk.ph === 'watch' || wk.ph === 'sleep');
  function wakeTick(dt, free) {
    const s = Q.step(), g = NS.Game;
    if (!s || s.goal !== 'wake' || wakeDone.has(s)) {
      wk.s = null; wk.ph = '';
      wk.lid = Math.max(0, wk.lid - dt * 1.2);
      return;
    }
    if (wk.s !== s) Object.assign(wk, { s, ph: 'go', t: 0, grip: 1, i: 0, line: null });
    const seat = S.npcAt(s.at, s.npc), p = g.player;
    if (!seat || g.map() !== s.at) return;
    if (wk.ph === 'go') {
      wk.lid = Math.max(0, wk.lid - dt * 1.2);
      if (!free || S.sceneLine() || Q.queued() || g.distTo(seat) > TILE) return;
      wk.ph = 'pre';
      if (s.start) Q.mark(s.start);
      S.play(s.pre, { owner: wk, onEnd: () => { Object.assign(wk, { ph: 'watch', t: 0, lid: 0.15, grip: 1 }); } });
    }
    /* 자리에 앉아 있는 동안 — 걸음이 자리를 벗어나지 않게 (조작을 잠그면 누르고 있던 SPACE 까지 풀립니다) */
    const k = Math.min(1, dt * 8);
    p.x += (seat.x + (seat.w - p.w) / 2 - p.x) * k; p.y += (seat.y - p.y) * k;
    p.moving = false; p.animT = 0; p.frame = 0; p.sit = true; p.dir = 'right';
    if (!free) return;
    if (wk.ph === 'watch') {
      const hold = g.held('Space'), late = wk.t - s.T;
      wk.t += dt;
      wk.grip = Math.max(0, Math.min(1, wk.grip + (hold ? -0.75 : 2.4) * dt));
      const drift = 0.34 + 0.25 * Math.min(1, wk.t / s.T) + (late > 0 ? 0.9 + late * 0.8 : 0);
      wk.lid = Math.max(0, wk.lid + (drift - (hold ? 1.15 * wk.grip : 0)) * dt);
      const next = (s.pray || [])[wk.i];
      if (next && wk.t >= next[0]) {
        wk.i++; wk.line = { t: 0, flag: next[2] };
        S.play([{ w: '선생님', t: next[1], hold: 1.1 }], { owner: wk, still: true });
      }
      if (wk.line && (wk.line.t += dt) >= 1.2 && wk.lid < 1) {       // 깨어서 들은 기도
        Q.rec('heard', 1);
        if (wk.line.flag) Q.mark(wk.line.flag);
        wk.line = null;
      }
      if (wk.lid >= 1) {
        S.stop();
        Q.rec('awake', Math.max(1, Math.round(wk.t)));
        Object.assign(wk, { ph: 'sleep', t: 0, lid: 1, line: null });
        if (s.near) Q.mark(s.near);                                  // 눈을 감은 사이에 돌아와 곁에 서십니다
      }
    } else if (wk.ph === 'sleep') {
      wk.t += dt; wk.lid = 1;
      if (wk.t > 1.7) {
        wk.ph = 'woke';
        S.play(s.woke, { owner: wk, onEnd: () => { wakeDone.add(s); Q.on('wake', s.npc); } });
      }
    } else if (wk.ph === 'woke') wk.lid = Math.max(0.12, wk.lid - dt * 0.9);
  }
  /* 눈꺼풀 — 위아래에서 덮이는 어둠. 머리 위의 고리는 남은 힘 */
  function drawLids(ctx, ox, oy) {
    if (wk.lid <= 0.02 && !dozing()) return;
    const a = ctx.getTransform().a || 1, w = ctx.canvas.width / a, h = ctx.canvas.height / a;
    const open = Math.max(0, 1 - wk.lid), half = open * h * 0.64, side = half * (0.12 + 0.88 * open * open), cy = h * 0.52;
    ctx.save();
    if (wk.lid > 0.02) for (const [pad, al] of [[10, 0.4], [0, 0.97]]) {        // 흐린 속눈썹 · 눈꺼풀
      ctx.fillStyle = `rgba(7,8,10,${al})`;
      const m = Math.max(0, half - pad), e = Math.max(0, side - pad);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w, 0); ctx.lineTo(w, cy - e); ctx.quadraticCurveTo(w / 2, cy - 2 * m + e, 0, cy - e); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(w, h); ctx.lineTo(w, cy + e); ctx.quadraticCurveTo(w / 2, cy + 2 * m - e, 0, cy + e); ctx.closePath(); ctx.fill();
    }
    if (wk.ph === 'watch') {
      const p = NS.Game.player, x = Math.round(p.x + p.w / 2 - ox), y = Math.round(p.y - oy - 40);
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(10,14,11,.8)'; ctx.beginPath(); ctx.arc(x, y, 9, 0, 6.2832); ctx.stroke();
      ctx.strokeStyle = wk.grip > 0.35 ? '#E3C273' : '#E0665A';
      ctx.beginPath(); ctx.arc(x, y, 9, -Math.PI / 2, -Math.PI / 2 + 6.2832 * Math.max(0.02, wk.grip)); ctx.stroke();
    }
    ctx.restore();
  }

  /* ══════════════════════════════════════════
     불빛 피하기 (flee) — 횃불이 오가는 뜰을 그늘에서 그늘로 건너갑니다.
     그늘(점선) 안은 안전하고, 불빛 안에 반 초 머물면 «저기다!» — 앞 그늘로 되돌아갑니다(rec.seen)
       할 일 { goal:'flee', at, npcs:[그늘, …] 차례대로, n, torch:[횃불 든 사람, …] }
     ══════════════════════════════════════════ */
  const SHADE_R = 1.15, HOT = 0.5, GRACE = 1.5;
  const fl = { s: null, i: 0, t: 0, hot: 0, at: null };
  S.goal('flee', {
    met: s => fl.s === s && fl.i >= s.npcs.length,
    prog: s => (fl.s === s ? fl.i : 0),
    targets: s => { const id = s.npcs[fl.s === s ? fl.i : 0]; return id ? [{ map: s.at, npc: id }] : []; }
  });
  const cellOf = n => [(n.x + n.w / 2) / TILE - 0.5, (n.y + n.h + 6) / TILE - 1];
  function fleeTick(dt, free) {
    const s = Q.step(), g = NS.Game;
    if (!s || s.goal !== 'flee') { if (fl.s && fl.s !== s) fl.hot = 0; return; }
    if (fl.s !== s) Object.assign(fl, { s, i: 0, t: 0, hot: 0, at: cellOf(g.player) });
    if (!free || g.map() !== s.at) return;
    fl.t += dt;
    let safe = false;
    s.npcs.forEach((id, i) => {
      const n = S.npcAt(s.at, id);
      if (!n || g.distTo(n) > SHADE_R * TILE) return;
      safe = true;
      fl.at = cellOf(n);
      if (i === fl.i) { fl.i++; if (NS.Audio) NS.Audio.play('quest', 0.35); Q.on('flee', id); }
    });
    if (safe || fl.t < GRACE) { fl.hot = Math.max(0, fl.hot - dt * 2); return; }
    let lit = null;
    for (const id of s.torch) { const n = nOf(s.at, id); if (n && !n.off && g.distTo(n) < (n.lightR || 56) - 4) lit = n; }
    fl.hot = Math.max(0, Math.min(1, fl.hot + (lit ? dt / HOT : -dt)));
    if (lit && fl.hot >= 1) {
      Q.rec('seen', 1);
      g.bark(lit, '저기다!', 1.6);
      if (NS.Audio) NS.Audio.play('door', 0.8);
      g.toast(null, '불빛에 걸렸다. 그늘로 되돌아가 몸을 낮춘다.', null, true);
      g.lock(0.5);
      g.place(fl.at, 'left');
      fl.hot = 0; fl.t = GRACE - 1;
    }
  }
  function drawFlee(ctx, ox, oy, t) {
    const s = Q.step(), g = NS.Game;
    if (!s || s.goal !== 'flee' || fl.s !== s || g.map() !== s.at) return;
    ctx.save();
    ctx.lineWidth = 2; ctx.setLineDash([6, 5]);
    s.npcs.forEach((id, i) => {
      const n = S.npcAt(s.at, id);
      if (!n) return;
      ctx.lineDashOffset = i === fl.i ? -t * 9 : 0;
      ctx.strokeStyle = i === fl.i ? 'rgba(150,200,160,.95)' : 'rgba(150,200,160,.45)';
      ctx.fillStyle = 'rgba(20,40,28,.35)';
      ctx.beginPath(); ctx.ellipse(n.x + n.w / 2 - ox, n.y + n.h - 4 - oy, SHADE_R * TILE, SHADE_R * TILE * 0.72, 0, 0, 6.2832); ctx.fill(); ctx.stroke();
    });
    ctx.setLineDash([]);
    if (fl.hot > 0.02) {
      const p = g.player, x = Math.round(p.x + p.w / 2 - ox), y = Math.round(p.y - oy - 44);
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(10,14,11,.8)'; ctx.beginPath(); ctx.arc(x, y, 8, 0, 6.2832); ctx.stroke();
      ctx.strokeStyle = '#E0665A'; ctx.beginPath(); ctx.arc(x, y, 8, -Math.PI / 2, -Math.PI / 2 + 6.2832 * fl.hot); ctx.stroke();
    }
    ctx.restore();
  }

  /* ══════════════════════════════════════════
     사람들 — 그 일 뒤에 앉고(sitAfter) 일어서는(riseAfter) 사람 · 그 자리에서만 무릎을 꿇는 사람(kneel) ·
     상에 둘러앉은 이들이 하나씩 하는 말(줄의 each) · 닭 우는 소리(줄의 crow)
     ══════════════════════════════════════════ */
  const ROUND = ['andrew8', 'james8', 'john8', 'judas8', 'matthew8', 'philip8', 'simonz8', 'jamesa8', 'bart8', 'thomas8', 'thadd8'];
  const say = { line: null, q: [], t: 0 };
  function peopleTick(dt, free) {
    const g = NS.Game, w = g.world();
    if (w) for (const n of w.npcs) {
      if (n.who !== 'peter') continue;
      if (n.sitAfter) n.sit = Q.flag(n.sitAfter) && !(n.riseAfter && Q.flag(n.riseAfter));
      if (n.kneel) n.sit = Math.hypot(n.x + n.w / 2 - (n.kneel[0] + 0.5) * TILE, n.y + n.h / 2 - ((n.kneel[1] + 1) * TILE - 12)) < 16;
    }
    const l = S.sceneLine(), key = l ? l.t : null;
    if (key !== say.line) {
      say.line = key;
      if (l && l.each) { say.q = ROUND.map(id => [id, l.each]); say.t = 0.5; }
      if (l && l.crow && NS.Audio) NS.Audio.play('cock', l.lock ? 1 : 0.6);
    }
    if (say.q.length && free && (say.t -= dt) <= 0) {
      const [id, t] = say.q.shift(), n = nOf(g.map(), id);
      if (n && !n.off) g.bark(n, t, 1.1);
      say.t = 0.4;
    }
  }

  /* ══════════════════════════════════════════
     덧그리기 — 머리 위에서 흔들리는 가지(4일차)
     ══════════════════════════════════════════ */
  const A = NS.Assets;
  let waveT = 0;                                 // 가지를 흔드는 세기 (0~1) — 손을 떼면 천천히 가라앉습니다
  function waveTick(dt) {
    const s = Q.step(), on = s && s.wave && S.peek().act && NS.Game.held('Space');
    waveT = Math.max(0, Math.min(1, waveT + (on ? 4 : -1.6) * dt));
  }
  function drawWave(ctx, ox, oy, t) {
    const s = Q.step(), g = NS.Game;
    if (!(s && s.wave) && waveT <= 0) return;
    if (g.map() !== 'lower') return;
    const a = Math.sin(t * 9) * 0.55 * waveT;
    for (const e of [g.player, nOf('lower', 'joel4')]) {
      if (!e) continue;
      ctx.save();
      ctx.translate(Math.round(e.x + e.w / 2 - ox + (e === g.player ? 7 : -7)), Math.round(e.y - oy - 24));
      ctx.rotate((e === g.player ? 1 : -1) * a - 0.5);
      A.draw(ctx, 'x25_palm_branch', -16, -24);
      ctx.restore();
    }
  }

  /* ══════════════════════════════════════════
     배와 그물 («그 뒤») — 던진 그물은 활짝 퍼졌다가 가라앉습니다(왼편 둘은 비고, 오른편 하나는 찹니다 — pt13full).
     내가 뛰어내린 뒤(pt13wade) 배와 그 위의 사람들과 그물(사람의 boat)이 한 덩어리로 뭍으로 밀려오고,
     뱃머리가 얕은 물에 닿으면(pt13land) 한 사람씩 뱃머리로 걸어 나와 내립니다. 물에서는 내 걸음이 더디지만 배보다는 빠릅니다
     ══════════════════════════════════════════ */
  const CASTS = [['pt13n1', -1], ['pt13n2', -1], ['pt13n3', 1]], CAST_T = 1.8;
  const BOAT_V = 22, BOAT_GO = 3.5 * TILE, STEP_OFF = 10.7 * TILE;
  const bt = { i: 0, t: 0, side: 0, dx: 0, splash: 0, jumped: false, off: new Set() };
  function boatTick(dt, free) {
    const g = NS.Game, w = g.world();
    if (g.map() !== 'shore' || !w) return;
    if (bt.t > 0) {
      bt.t = Math.max(0, bt.t - dt);
      if (bt.side > 0 && bt.t < CAST_T * 0.4) Q.mark('pt13full');
    }
    while (bt.i < CASTS.length && Q.flag(CASTS[bt.i][0])) {
      bt.side = CASTS[bt.i++][1]; bt.t = CAST_T;
      if (NS.Audio) NS.Audio.play('door', 0.4);
    }
    if (!bt.jumped && Q.flag('pt13jump')) { bt.jumped = true; bt.splash = 0.9; g.shake(0.25, 2); if (NS.Audio) NS.Audio.play('door', 0.9); }
    bt.splash = Math.max(0, bt.splash - dt);
    if (!Q.flag('pt13wade') || !free) return;
    const d = Math.min(BOAT_V * dt, BOAT_GO - bt.dx), land = d <= 0;
    bt.dx += Math.max(0, d);
    if (land) Q.mark('pt13land');
    for (const n of w.npcs) {
      if (n.who !== 'peter' || !n.boat || bt.off.has(n.id)) continue;
      S.touch(n); n.tied = true; n.tiedBy = true;
      if (!land) { n.x += d; continue; }
      if (n.char && n.x + n.w / 2 < STEP_OFF) {          // 갑판을 걸어 뱃머리로
        n.x += 62 * dt; n.dir = 'right';
        n.moving = true; n.animT += dt * 6; n.frame = Math.floor(n.animT) % 4;
        continue;
      }
      n.moving = false; n.frame = 0;
      if (n.sprite && n.id !== 'peter.net13') continue;   // 배는 거기 그대로
      bt.off.add(n.id); n.tied = false; n.tiedBy = false; n.afloat = false;
    }
  }
  /* 그물 — 손에서 둥글게 퍼져 물에 닿고, 왼편은 빈 채로 끌려 돌아옵니다. 뛰어내린 자리의 물결 */
  function drawCast(ctx, ox, oy) {
    if (NS.Game.map() !== 'shore') return;
    if (bt.t > 0) {
      const k = 1 - bt.t / CAST_T, out = Math.min(1, k / 0.35), back = Math.max(0, (k - 0.55) / 0.45);
      const y0 = (bt.side < 0 ? 4.9 : 6.6) * TILE, y1 = (bt.side < 0 ? 2.7 : 8.6) * TILE;
      const fly = out - (bt.side < 0 ? back * 0.8 : 0);
      const x = 4.6 * TILE - ox, y = y0 + (y1 - y0) * fly - Math.sin(out * Math.PI) * 12 - oy;
      const r = 8 + 42 * out * (1 - back * 0.65), ry = r * 0.55;
      ctx.save();
      ctx.globalAlpha = bt.side < 0 ? 1 - back * 0.85 : 1 - back * 0.5;
      ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(226,216,188,.9)';
      for (const q of [1, 0.66, 0.33]) { ctx.beginPath(); ctx.ellipse(x, y, r * q, ry * q, 0, 0, 6.2832); ctx.stroke(); }
      ctx.beginPath();
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.2; ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * ry); }
      ctx.stroke();
      ctx.fillStyle = '#8A7A52';
      for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; ctx.fillRect(Math.round(x + Math.cos(a) * r) - 1, Math.round(y + Math.sin(a) * ry) - 1, 2, 2); }
      ctx.restore();
    }
    if (bt.splash > 0) {
      const k = 1 - bt.splash / 0.9, x = 9.5 * TILE - ox, y = 6.8 * TILE - oy;
      ctx.save();
      ctx.lineWidth = 2; ctx.strokeStyle = `rgba(232,244,242,${(0.85 * (1 - k)).toFixed(2)})`;
      for (const q of [1, 0.6]) { ctx.beginPath(); ctx.ellipse(x, y, (10 + 34 * k) * q, (5 + 15 * k) * q, 0, 0, 6.2832); ctx.stroke(); }
      ctx.restore();
    }
  }

  /* 제9시 — 땅이 흔들리는 그 줄에서 한낮의 어둠이 걷히기 시작합니다 (js/clock.js 의 jump) */
  let nine = false;                              // 깃발은 다음 날에도 서 있으므로 그날에만 봅니다 — 새벽(len.dawn)까지 걷어 버리지 않게
  function nineTick() { if (!nine && Q.dayNo() === 9 && Q.flag('pt9nine')) { nine = true; NS.Clock.jump(9); } }

  /* 자동 시험(하네스)이 들여다보는 창구 — 게임 규칙은 건드리지 않습니다 */
  NS.Peter = {
    peek: () => ({ wake: wk.s ? { ph: wk.ph, t: +wk.t.toFixed(2), T: wk.s.T, lid: +wk.lid.toFixed(2), grip: +wk.grip.toFixed(2) } : null,
                   flee: fl.s && Q.step() === fl.s ? { i: fl.i, hot: +fl.hot.toFixed(2), n: fl.s.npcs.length } : null, wave: +waveT.toFixed(2),
                   boat: { cast: bt.i, dx: +(bt.dx / TILE).toFixed(2), off: bt.off.size } })
  };

  Q.sub(() => {
    waveT = 0;
    wakeDone.clear(); Object.assign(wk, { s: null, ph: '', lid: 0, line: null });
    Object.assign(fl, { s: null, i: 0, hot: 0 });
    say.line = null; say.q = [];
    nine = false;
    Object.assign(bt, { i: 0, t: 0, side: 0, dx: 0, splash: 0, jumped: false }); bt.off.clear();
    for (const n of (NS.World.get('shore') || { npcs: [] }).npcs) if (n.boat) n.afloat = !!n.char;
  });
  S.grab(() => mine() && !!dozing());
  S.coach(SP => (mine() && wk.ph === 'watch' ? `${SP} 를 눌러 눈을 뜬다 — 힘이 빠지면 놓았다가 다시` : null));
  function wire() {
    const g = NS.Game;
    if (!g) return false;
    g.onAct(() => mine() && !!dozing());         // 눈꺼풀과 씨름하는 동안 SPACE 는 말 걸기가 아닙니다
    g.onTick((dt, free) => {
      if (!mine()) return;
      waveTick(dt); wakeTick(dt, free); fleeTick(dt, free); boatTick(dt, free); nineTick(); peopleTick(dt, free);
    });
    g.onFloor((ctx, ox, oy) => { if (mine()) drawCast(ctx, ox, oy); });
    g.onDraw((ctx, ox, oy, t) => {
      if (!mine()) return;
      drawWave(ctx, ox, oy, t); drawFlee(ctx, ox, oy, t); drawLids(ctx, ox, oy);
    });
    return true;
  }
  if (!wire()) window.addEventListener('DOMContentLoaded', wire, { once: true });
})();
