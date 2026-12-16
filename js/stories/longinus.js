/* ══════════════════════════════════════════
   stories/longinus.js — 3 · 롱기누스 — 감시 보고서 (README «사람별 기획 · 3 · 롱기누스»)

   총독부에 감시 보고를 올리는 «글씨 쓰는 군인»(지어낸 사람 · 이름은 전승). 요 19:34 의 «그 중 한 군인».
   갈릴리에서부터 몇 달째 그 사람의 뒤를 밟았고, 행적은 전부 알되 뜻은 모릅니다 — 그래서 이름표가 «감시 대상» 입니다.
   보고서의 칸은 셋 — 본 것 · 들은 말 · 뜻. 셋째 칸은 한 번도 채운 적이 없습니다.
   그는 사람을 보지 않고 목판을 봅니다. 9일차 언덕에서 창을 들려면 고개를 들어야 합니다(요 19:37).

   걷는 날  4(성문 · 하부 도시 골목) · 6(성전 뜰) · 9(새벽 병영 앞 · 성 밖 언덕) · 11(성전 뜰 · 올리브 뜰 · 성문)
   갈림길    [misfiled] 6일차 보고서의 함정 줄을 버리지 않았는가 · [wrote] 마지막 보고서의 «뜻» 칸을 채웠는가
   이 이야기에만 있는 조작  세기(count — 4일차 성문) · 보고서 쓰기(작은 판 report — 4 · 6 · 9일차 밤)
   예수의 말과 성경 서술은 개역개정 그대로만 씁니다. 롱기누스의 속말 «( … )» 은 지어낸 글입니다
   ══════════════════════════════════════════ */
(() => {
  'use strict';
  const NS = window.JR, Q = NS.Quest, S = NS.Story, TILE = NS.Assets.TILE;

  const ROLE = '총독부에 감시 보고를 올리는 군인. 갈릴리에서부터 몇 달째 그 사람의 뒤를 밟았다 — 행적은 전부 안다. 뜻은 모른다.\n'
             + '보고서의 칸은 셋이다. 본 것 · 들은 말 · 뜻. 셋째 칸은 한 번도 채운 적이 없다.';

  /* 밤마다 병영으로 돌아와 보고서를 쓴다 — 장면 넘김 한 장 + 작은 판 */
  const nightReport = n => [
    { goal:'cut', to:'gate', at:[7, 10], dir:'right',
      title:'병영으로', lab:`${n}일차 · 밤`, name:'병영',
      say:'등잔 아래에서 목판의 금과 낙서를 보고서로 옮긴다.' },
    { goal:'mini', mini:'report',
      title:'감시 보고서를 쓴다',
      how:'줄마다 칸을 고릅니다 — 본 것 · 들은 말 · 버림(짐작)',
      say: n === 9 ? '보고서를 올렸다. 셋째 칸은 오늘도 비어 있다.' : '보고서를 올렸다.' }
  ];

  S.add('longinus', {
    rumors: 'off',                     // 소문을 모으는 사람이 아닙니다 — 본 것만 적는 사람입니다

    cast: {
      line: '본 것만 적는다. 뜻은 내 일이 아니다.',
      brief: '총독부에 감시 보고를 올리는 군인. 갈릴리에서부터 몇 달째 한 사람의 뒤를 밟았다. 행적은 전부 안다 — 뜻은 모른다.\n'
           + '백부장의 명령은 늘 같다 — 세고, 따라가고, 엿듣고, 본 것만 적어라.',
      span: '유월절 D-5 일요일부터 D+2 일요일까지 · 나흘 · 약 25분',
      start: 'gate',
      ready: true
    },

    /* 하루를 닫는 화면 — 장부가 아니라 감시 보고서. 칸 셋(본 것 · 들은 말 · 뜻)에 그날의 한 줄씩 */
    record: {
      title: '감시 보고서',
      close: '보고서를 덮는다',
      rows: c => {
        const n = c.plan.n, r = c.rec;
        return [
          ['본 것', n === 4 ? `나귀 새끼를 탄 사람 하나. 무기 없음. 따르는 무리 — 금 ${r.tally || 0}개.` : (c.txt(c.plan.saw) || '—')],
          ['들은 말', c.txt(c.plan.heard) || '—'],
          ['뜻', c.txt(c.plan.mean) || '(비워 둠)'],
          n !== 11 ? ['바르게 적은 줄', `${r['rep' + n] || 0} / 6`] : null,
          n === 4 ? ['금', `${r.tally || 0}개 · 헛금 ${r.extra || 0} · 놓친 머리 ${r.missed || 0}`] : null,
          ['놓친 걸음', r.lost ? `${r.lost} 번` : '한 번도 놓치지 않았다'],
          ['다음 날', c.next]
        ].filter(Boolean);
      }
    },

    final: { last: '본 것만 적는다 — 나는 그를 보았다.' },

    plan: [{
      /* ── 4일차 · 세는 날 (성문 → 하부 도시 골목) — 요 12:12–19 ── */
      n: 4, start: 'gate', at: [10, 14], dir: 'right',
      dayNote: '요엘 · 아삽 · 닛시의 4일차와 같은 날 · 같은 성문',
      who: '롱기누스 · 글씨 쓰는 군인',
      aim: '백부장의 명령 — 따르는 머릿수 · 무기 · 외치는 말. 본 것만 적어라.',
      role: ROLE,
      route: [
        ['성문', '제자리에서 문을 지나는 머릿수를 센다'],
        ['성문 · 골목', '나귀 탄 사람을 따라간다'],
        ['골목', '외치는 말을 듣는다'],
        ['병영 (밤)', '감시 보고서']
      ],
      len: { day: 360, night: 180, hold: true },
      dusk: '해가 진다. 골목 바닥에 밟힌 종려 가지가 그대로 있다.',
      saw: '나귀 새끼를 탄 사람 하나. 무기 없음.',
      heard: '«이스라엘의 왕이시여» — 외친 것은 무리다.',
      mean: '(비워 둠)',
      day: [
        { goal:'count', at:'gate', npc:'post4', r:1.4,
          title:'문을 지나는 머릿수를 센다',
          how:'금색 ▼ 제자리에 서면 무리가 내려옵니다 — 내 앞 줄을 지나는 사람마다 SPACE 로 금 하나. 둘이 나란히 오면 두 번',
          way:'성문 안쪽 왼편, 길에서 세 걸음',
          say:'나귀 탄 사람이 문을 지났다. 셈을 닫는다.' },

        { goal:'tail', legs:[{ at:'gate', npc:'rider4' }, { at:'lower', npc:'rider4l' }], far:6,
          title:'나귀 탄 사람을 따라간다',
          how:'금색 ▼ 그 사람에게서 여섯 걸음 안에 — 멀어지면 행렬이 서서 기다립니다',
          way:'성문 길을 따라 아래로 · 하부 도시 골목',
          lost:'놓쳤다. 미행에서 놓친 걸음은 보고서에 남는다.',
          say:'골목 끝에서 행렬이 멈췄다.' },

        { goal:'listen', at:'lower', npc:'rider4l', r:4, before: 12,
          title:'외치는 말을 듣는다',
          how:'금색 ▼ 그 사람 곁에 머물면 들립니다 — 멀어지면 멈춥니다',
          way:'하부 도시 골목, 시장 쪽 길',
          scene:[
            { w:'—', t:'골목 끝까지 사람이다. 종려나무 가지를 흔든다.' },
            { w:'무리', t:'호산나 찬송하리로다 주의 이름으로 오시는 이 곧 이스라엘의 왕이시여' },
            { w:'롱기누스', t:'(왕. — 들은 말 칸. 외친 것은 무리다. 그는 아무 말도 하지 않았다.)' },
            { w:'—', t:'예수는 한 어린 나귀를 보고 타시니' },
            { w:'롱기누스', t:'(무기 — 없음. 칼도 창도 없다. 나귀 새끼 하나.)' },
            { w:'바리새인', t:'볼지어다 너희 하는 일이 쓸 데 없다 보라 온 세상이 그를 따르는도다' },
            { w:'롱기누스', t:'(온 세상. 내가 센 것은 문을 지난 머릿수뿐이다.)' }
          ],
          say:'본 것 · 들은 말 — 목판에 다 적었다. 오늘 밤 보고서로 옮긴다.' }
      ],
      night: nightReport(4),
      end: { title: '첫 보고서',
             say: '감시 대상 — 나사렛 예수. 나귀 새끼. 무기 없음. 무리가 «왕» 이라 외침.\n뜻 칸은 비워 두었다. 언제나처럼.' }
    }, {
      /* ── 6일차 · 엿듣는 날 (성전 뜰) — 막 12:13–17 ── */
      n: 6, start: 'temple', at: [16, 8], dir: 'right',
      dayNote: '아삽의 6일차와 같은 날 · 같은 뜰',
      gap: { lab: '하루', title: '니산월 열하루 아침',
             say: '보고서는 위로 올라갔다. 답은 없었다.\n오늘은 성전 뜰 — 그가 가르치는 곳이다. 바리새인과 헤롯당 사람들이 그에게 간다는 말이 돌았다.' },
      who: '롱기누스 · 글씨 쓰는 군인',
      aim: '백부장의 명령 — 오늘은 엿들어라. 무엇을 묻고, 무엇이라 대답하는지.',
      role: ROLE,
      route: [
        ['성전 뜰', '회랑 기둥 곁에서 세금 물음을 엿듣는다'],
        ['성전 뜰', '제 주머니의 데나리온'],
        ['성전 뜰', '물은 사람들이 어디로 가는지 · 대리석 집에서 건네는 한 줄'],
        ['병영 (밤)', '감시 보고서']
      ],
      len: { day: 360, night: 180, hold: true },
      dusk: '해가 진다. 대리석 집 창에 먼저 불이 켜졌다.',
      saw: '데나리온 한 닢 — 가이사의 형상. 물은 자들이 대리석 집에 들어감.',
      heard: '«가이사의 것은 가이사에게, 하나님의 것은 하나님께 바치라»',
      mean: '(비워 둠)',
      day: [
        { goal:'listen', at:'temple', npc:'jesus6', r:4,
          title:'회랑 기둥 곁에서 세금 물음을 엿듣는다',
          how:'금색 ▼ 그 사람에게서 네 걸음 안에 머물면 들립니다 — 멀어지면 멈춥니다',
          way:'성전 뜰 오른편, 회랑 아래',
          scene:[
            { w:'—', t:'바리새인과 헤롯당 사람 몇이 그에게 다가선다. 웃는 얼굴로.' },
            { w:'바리새인', t:'선생님, 가이사에게 세금을 바치는 것이 옳으니이까, 옳지 아니하니이까?' },
            { w:'—', t:'뜰이 조용해진다. 어느 쪽으로 답해도 걸리는 물음이다.' },
            { w:'롱기누스', t:'(바치라 하면 무리가 등을 돌리고, 말라 하면 내가 적는다. 그래서 내가 여기 서 있다.)' },
            { w:'감시 대상', t:'데나리온 하나를 가져다가 내게 보이라.' },
            { w:'—', t:'장사꾼 하나가 저도 모르게 한 닢을 내민다.' },
            { w:'감시 대상', t:'이 형상과 이 글이 누구의 것이냐?' },
            { w:'장사꾼', t:'…가이사의 것이오.' },
            { w:'감시 대상', t:'가이사의 것은 가이사에게, 하나님의 것은 하나님께 바치라.' },
            { w:'—', t:'그들이 예수께 대하여 매우 놀랍게 여기더라' },
            { w:'롱기누스', t:'(들은 말 — «바치라». 금하지 않았다. 그대로 적는다.)' }
          ],
          say:'바치라 했다. 금하지 않았다 — 내 귀로 들었다.' },

        { goal:'decide', at:'temple',
          title:'품삯 주머니',
          lab:'감시 보고서 · 6일차',
          choice:{ q:'주머니에서 데나리온 한 닢을 꺼낸다. 형상은 가이사, 글은 «신이 된 아우구스투스의 아들».\n석 달 치 품삯이 다 이 얼굴이다.',
            opts:[
              { label:'주머니에 도로 넣는다', say:'가이사의 것은 가이사에게. 하나님의 것은 — 그건 내 칸이 아니다.' }
            ] } },

        { goal:'see', at:'temple', npc:'q6a', watch:true, mark:'l6door',
          title:'물은 사람들이 어디로 가는지 지켜본다',
          how:'금색 ▼ 그 사람들 곁에 다가가면 걷기 시작합니다 — 문에 들 때까지',
          way:'성전 뜰, 대리석 집 쪽',
          say:'물은 자들이 대리석 집으로 들어갔다. 누가 보냈는지 적어 둔다.' },

        { goal:'talkTo', at:'temple', npc:'aide6', before: 12,
          title:'대리석 집에서 나온 사람이 손짓한다',
          how:'금색 ▼ 그 사람 앞에서 SPACE',
          way:'성전 뜰, 대리석 집 문 앞',
          say:'한 줄을 받아 적었다. 어느 칸에 넣을지는 — 오늘 밤 내 손이 정한다.' }
      ],
      night: nightReport(6),
      end: { title: { misfiled: '함정 줄', else: '버린 줄' },
             say: { misfiled: '대리석 집에서 건넨 줄을 보고서에 옮겨 적었다 — «가이사에게 세금 바치는 것을 금하였다».\n내 귀로 들은 것은 그 반대였다.',
                    else: '대리석 집에서 건넨 줄은 버렸다. 내 귀로 들은 것은 «바치라» 였다.\n본 것만 적는다. 들은 것만 적는다.' } }
    }, {
      /* ── 9일차 · 새벽 병영 앞 → 성 밖 언덕 — 요 18:28 · 눅 23:2 · 막 15:1–39 · 요 19:19–37 ── */
      n: 9, start: 'gate', at: [7, 10], dir: 'right',
      dayNote: '닛시의 9일차와 같은 새벽 · 같은 병영 앞',
      gap: { lab: '이틀', title: '니산월 열나흘 새벽',
             say: '유월절의 준비일이다. 날이 밝기도 전에 병영 앞으로 불려 나왔다.\n성전 경비병이 묶인 사람 하나를 끌고 온다고 했다.' },
      who: '롱기누스 · 글씨 쓰는 군인',
      aim: '백부장의 명령 — 인수해서 적고, 언덕까지 데려가라.',
      role: ROLE,
      route: [
        ['병영 앞', '새벽 — 밧줄을 넘겨받는다 · 고발과 판결'],
        ['성문', '시골서 오는 사람을 붙든다'],
        ['성 밖 언덕', '패 · 제비 · 어둠 · 창'],
        ['병영 (밤)', '감시 보고서']
      ],
      len: { day: 600, night: 180, hold: true, eclipse: [6, 9], dawn: { until: 'l9sent' } },
      nap: '언덕 아래에서 해가 지기를 기다린다…',
      dusk: '해가 진다. 아리마대 사람 하나가 총독에게 들어가 시체를 달라 했다고 한다.',
      saw: '죄패 · 제육시부터 어둠 · 창 — 피와 물.',
      heard: '«이 사람은 진실로 하나님의 아들이었도다» — 백부장',
      mean: '(잠김 — 내 일이 아니다)',
      day: [
        { goal:'talkTo', at:'gate', npc:'nitssi9', mark:'l9got', before: 4,
          title:'성전 경비병에게서 묶인 사람을 넘겨받는다',
          how:'금색 ▼ 경비병 앞에서 SPACE',
          way:'병영 앞',
          say:'인수, 한 명. 이름 — 나사렛 예수.' },

        { goal:'listen', at:'gate', npc:'jesus9p', r:4.5, mark:'l9sent', before: 4,
          title:'고발과 판결을 듣는다',
          how:'금색 ▼ 총독 앞에 선 그 사람 곁에 머물면 들립니다',
          way:'병영 앞, 총독이 나온 자리',
          scene:[
            { w:'—', t:'빌라도가 밖으로 나가서 그들에게 말하되' },
            { w:'총독', t:'너희가 무슨 일로 이 사람을 고발하느냐' },
            { w:'대제사장', t:'우리가 이 사람을 보매 우리 백성을 미혹하고 가이사에게 세금 바치는 것을 금하며 자칭 왕 그리스도라 하더이다' },
            { w:'롱기누스', t:{ misfiled: '(…내 보고서에 그렇게 적었다. 대리석 집에서 건넨 그 줄을.)',
                              else: '(내 귀로 들은 것과 다르다. 가이사의 것은 가이사에게 — 그가 그렇게 말했다.)' } },
            { w:'총독', t:'네가 유대인의 왕이냐' },
            { w:'감시 대상', t:'네 말이 옳도다' },
            { w:'—', t:'대제사장들이 여러 가지로 고발하는지라' },
            { w:'—', t:'예수께서 다시 아무 말씀으로도 대답하지 아니하시니 빌라도가 놀랍게 여기더라' },
            { w:'총독', t:'너희는 내가 유대인의 왕을 너희에게 놓아 주기를 원하느냐', mark:'l9roar' },
            { w:'무리', t:'그를 십자가에 못 박게 하소서' },
            { w:'총독', t:'어찜이냐 무슨 악한 일을 하였느냐' },
            { w:'무리', t:'십자가에 못 박게 하소서' },
            { w:'—', t:'빌라도가 무리에게 만족을 주고자 하여 바라바는 놓아 주고 예수는 채찍질하고 십자가에 못 박히게 넘겨 주니라' },
            { w:'롱기누스', t:'(넘겨받은 지 반나절도 안 되어 다시 넘겨받는다 — 이번에는 우리에게.)' }
          ],
          say:'판결 — 십자가. 집행은 우리 몫이다.' },

        { goal:'cut', to:'gate', at:[13, 9], dir:'up',
          title:'관정 뜰', lab:'9일차 · 관정', name:'브라이도리온',
          say:'경례하여 이르되 유대인의 왕이여 평안할지어다 하고' },

        { goal:'talkTo', at:'gate', npc:'simon9', mark:'l9simon', before: 4,
          title:'시골서 오는 사람을 붙든다',
          how:'금색 ▼ 문루 아래의 그 사람 앞에서 SPACE',
          way:'문루 아래 돌계단 앞',
          say:'한 명 더. 이름은 묻지 않았다.' },

        { goal:'cut', to:'hill', at:[13, 6], dir:'up', hour:3,
          title:'성 밖 언덕으로', lab:'9일차 · 제3시', name:'성 밖 언덕',
          say:'예수를 끌고 골고다라 하는 곳(번역하면 해골의 곳)에 이르러' },

        { goal:'act', at:'hill', npc:'plaque9', before: 6,
          title:'패를 건다',
          how:'금색 ▼ 가운데 십자가 앞에서 SPACE 를 누르고 있기',
          way:'언덕 위, 가운데 십자가',
          say:'패를 걸었다. 세 가지 말로 적힌 글을 소리 내어 읽었다.' },

        { goal:'act', at:'hill', npcs:['lot1', 'lot2', 'lot3'], before: 6,
          title:'제비를 뽑는다',
          how:'금색 ▼ 병사들 사이에서 SPACE 를 누르고 있기 — 세 번',
          way:'언덕 왼편, 병사 셋이 둘러앉은 자리',
          say:'셋째 제비는 뽑지 못했다. 손이 보이지 않았다.' },

        { goal:'scene', at:'hill',
          title:'어둠',
          scene:[
            { w:'—', t:'등불 한 뼘. 그 너머는 아무것도 보이지 않는다.' },
            { w:'병사', t:'…대낮인데.' },
            { w:'—', t:'희롱하던 소리가 그쳤다. 지나가던 자들도, 대제사장들도.' },
            { w:'롱기누스', t:'(본 것 — 제육시, 어둠. …더 적을 수가 없다. 목판이 보이지 않는다.)' }
          ],
          say:'아무도 말하지 않았다.' },

        { goal:'cut', to:'hill', at:[13, 6], dir:'up', hour:9,
          title:'제9시', lab:'9일차 · 제9시', name:'골고다',
          say:'세 시간. 등불 기름이 바닥을 드러냈다.' },

        { goal:'listen', at:'hill', npc:'cross9b', r:5,
          title:'큰 소리를 듣는다',
          how:'금색 ▼ 가운데 십자가 곁에 머물면 들립니다',
          way:'언덕 위, 가운데 십자가',
          scene:[
            { w:'—', t:'제구시에 예수께서 크게 소리 지르시되' },
            { w:'감시 대상', t:'엘리 엘리 라마 사박다니' },
            { w:'—', t:'이를 번역하면 나의 하나님, 나의 하나님 어찌하여 나를 버리셨나이까 하는 뜻이라' },
            { w:'곁에 선 사람', t:'보라 엘리야를 부른다' },
            { w:'—', t:'한 사람이 달려가서 해면에 신 포도주를 적시어 갈대에 꿰어 마시게 하고' },
            { w:'곁에 선 사람', t:'가만 두라 엘리야가 와서 그를 내려 주나 보자' },
            { w:'—', t:'예수께서 큰 소리를 지르시고 숨지시니라' },
            { w:'—', t:'땅이 진동하며 바위가 터지고', fx:'quake', lock:2 },
            { w:'백부장', t:'이 사람은 진실로 하나님의 아들이었도다' },
            { w:'롱기누스', t:'(들은 말 — 백부장. 들은 말 칸에 적는다.)' },
            { w:'—', t:'이 날은 준비일이라 … 빌라도에게 그들의 다리를 꺾어 시체를 치워 달라 하니' },
            { w:'—', t:'군인들이 가서 예수와 함께 못 박힌 첫째 사람과 또 그 다른 사람의 다리를 꺾고' },
            { w:'—', t:'예수께 이르러서는 이미 죽으신 것을 보고 다리를 꺾지 아니하고' }
          ],
          say:'백부장의 말을 들은 말 칸에 적었다.' },

        { goal:'act', at:'hill', npc:'cross9b', hold:1.5, before: 12,
          title:'창',
          how:'금색 ▼ 가운데 십자가 앞에서 SPACE 를 누르고 있기',
          way:'언덕 위, 가운데 십자가',
          say:'몇 달을 뒤따르며 한 번도 보지 않은 얼굴을 보았다.' }
      ],
      night: nightReport(9),
      end: { title: '들은 말',
             say: '들은 말 칸 맨 아래 — «이 사람은 진실로 하나님의 아들이었도다». 백부장.\n뜻 칸은 잠가 두었다. 내 일이 아니다.' }
    }, {
      /* ── 11일차 · 빈칸 (성전 뜰 · 올리브 뜰 · 성문) — 마 28:11–15 · 막 16:4 · 요 20:5–7, 18 ── */
      n: 11, start: 'temple', at: [13, 3], dir: 'down',
      dayNote: '닛시 · 아삽의 11일차와 같은 아침',
      gap: { lab: '이틀', title: '니산월 열엿새 아침',
             say: '안식일에는 보고서를 쓰지 않았다. 들은 말 칸 맨 아래 줄을 몇 번이고 읽었다.\n새벽에 무덤을 지키던 자들이 성으로 뛰어 들어왔다고 한다.' },
      who: '롱기누스 · 글씨 쓰는 군인',
      aim: '백부장의 명령 — 무덤에 가서 본 것만 적어 와라.',
      role: ROLE,
      route: [
        ['성전 뜰', '경비병의 진술'],
        ['올리브 뜰', '무덤을 조사한다'],
        ['성문', '두 사람의 말 · 마지막 보고서']
      ],
      len: { day: 600, night: 0, dusk: 0, hold: true },
      saw: '봉인 끊김 · 돌 굴려짐 · 세마포 · 딴 곳에 쌌던 대로 놓인 수건',
      heard: '«내가 주를 보았다» — 막달라 여자',
      mean: { wrote: '이 사람은 진실로 하나님의 아들이었도다', else: '(비워 둠)' },
      day: [
        { goal:'talkTo', at:'temple', npc:'nitssi11',
          title:'경비병의 진술을 받는다',
          how:'금색 ▼ 경비병 앞에서 SPACE',
          way:'성전 뜰 북문 곁',
          say:{ 'x:nitssi:bribed': '경비병 진술 — «잠들었다». 잠든 자가 본 것을 적을 수는 없다.',
                else: '경비병 진술 — 무덤이 비었다. 본 대로.' } },

        { goal:'cut', to:'grove', at:[11, 4], dir:'left',
          title:'무덤으로', lab:'11일차 · 아침', name:'올리브 뜰',
          say:'새벽에 지키던 자들이 달아난 자리다. 목판을 새로 꺼낸다.' },

        { goal:'tell', at:'grove', npcs:['stone11', 'seal11', 'linen11', 'cloth11'],
          title:'무덤을 조사한다',
          how:'금색 ▼ 넷을 하나씩 살펴봅니다 (SPACE)',
          way:'올리브 뜰 왼편 위, 바위 무덤',
          say:'본 것 넷. 시체는 없다.' },

        { goal:'tell', at:'gate', npcs:['mary11', 'joel11'],
          title:'두 사람의 말을 받는다',
          how:'금색 ▼ 두 사람에게 SPACE',
          way:'성문 — 성 안으로 가는 여자 · 제자리 곁의 아이',
          say:'들은 말 둘. 한 사람은 «주» 라고 했다. 한 아이는 가지를 내밀었다.' },

        { goal:'decide', at:'gate',
          title:'마지막 보고서',
          lab:'감시 보고서 · 11일차',
          choice:{ q:'본 것 — 봉인 · 돌 · 세마포 · 수건. 들은 말 — 경비병 · 막달라 여자, 그리고 사흘 전 백부장의 말: «이 사람은 진실로 하나님의 아들이었도다».\n셋째 칸 «뜻» 은 한 번도 채운 적이 없다.',
            opts:[
              { key:'wrote', label:'«뜻» 칸에 옮겨 적는다', say:'뜻 — 이 사람은 진실로 하나님의 아들이었도다. 내 손으로 적었다.' },
              { label:'비워 둔다', say:'뜻 칸은 비워 둔다. 본 것과 들은 말만 올린다.' }
            ] } }
      ],
      night: [],
      end: { title: { wrote: '뜻', else: '빈칸' },
             say: { wrote: '감시 대상 — 나사렛 예수. 본 것: 빈 무덤. 들은 말: «내가 주를 보았다».\n뜻: 이 사람은 진실로 하나님의 아들이었도다.',
                    else: '감시 대상 — 나사렛 예수. 본 것: 빈 무덤. 들은 말: «내가 주를 보았다».\n뜻: (비워 둠).' } },
      final: {
        lab: '롱기누스 · 감시 보고서',
        title: '셋째 칸',
        say: { wrote: '뜻 칸에 처음으로 글자를 적는다. 이 보고서는 위로 올라가지 못할 것이다.\n\n본 것만 적는다 — 나는 그를 보았다.',
               else: '뜻 칸은 비워 둔다. 비워 둔 칸이 이 보고서에서 제일 크다.\n\n본 것만 적는다 — 나는 그를 보았다.' }
      }
    }],

    /* 그림 없는 칸 — 제자리 · 패 · 제비 · 무덤의 넷 */
    spots: {
      gate: [
        { id:'post4', at:[10, 14], name:'제자리', days:[4] }
      ],
      hill: [
        { id:'plaque9', at:[13, 4], name:'패 자리', days:[9],
          act:{ label:'패를 건다',
                scene:[
                  { w:'—', t:'빌라도가 패를 써서 십자가 위에 붙이니 나사렛 예수 유대인의 왕이라 기록되었더라' },
                  { w:'—', t:'히브리와 로마와 헬라 말로 기록되었더라' },
                  { w:'롱기누스', t:'(본 것 — 죄패. 소리 내어 읽었다. 읽으면서도 고개는 들지 않았다.)' },
                  { w:'병사', t:'이것을 찢지 말고 누가 얻나 제비 뽑자' }
                ] } },
        /* 제비 셋 — 한 자리에서 차례로 (첫째를 뽑아야 둘째가, 둘째를 뽑아야 셋째가 섭니다) */
        { id:'lot1', at:[6, 5], name:'첫째 제비', days:[9],
          act:{ label:'첫째 제비', mark:'l9d1',
                scene:[
                  { w:'감시 대상', t:'아버지 저들을 사하여 주옵소서 자기들이 하는 것을 알지 못함이니이다' },
                  { w:'롱기누스', t:'(들은 말 — 적는다. 목판에서 눈을 떼지 않는다.)' }
                ] } },
        { id:'lot2', at:[6, 5], name:'둘째 제비', days:[9], after:'l9d1',
          act:{ label:'둘째 제비', mark:'l9d2', say:'통으로 짠 속옷이다. 아직 아무도 얻지 못했다.' } },
        { id:'lot3', at:[6, 5], name:'셋째 제비', days:[9], after:'l9d2',
          act:{ label:'셋째 제비', mark:'l9dark',
                mid:{ at:0.55, stop:true, hour:6, mark:'l9dark', say:'셋째 제비를 쥔 손이 — 보이지 않는다.' } } }
      ],
      grove: [
        { id:'seal11', at:[6, 4], name:'끊어진 봉인', days:[11],
          story:{ 11:{ say:[
            { w:'—', t:'돌과 바위에 건너 맨 끈이 끊어져 늘어져 있다. 진흙 인은 그대로 굳어 있다 — 끈만 끊어졌다.' },
            { w:'롱기누스', t:'(본 것 — 봉인, 끊어짐.)' }
          ], lines:['(끈이 끊어져 늘어져 있다)'] } },
          lines:['(봉인한 끈이다)'] },
        { id:'linen11', at:[2, 5], name:'무덤 안', days:[11],
          story:{ 11:{ say:[
            { w:'—', t:'구부려 들여다본다. 세마포가 놓였고' },
            { w:'롱기누스', t:'(본 것 — 세마포. 시체는 없다.)' }
          ], lines:['(세마포가 놓여 있다)'] } },
          lines:['(무덤 문이다)'] },
        { id:'cloth11', at:[1, 6], name:'머리를 쌌던 수건', days:[11],
          story:{ 11:{ say:[
            { w:'—', t:'또 머리를 쌌던 수건은 세마포와 함께 놓이지 않고 딴 곳에 쌌던 대로 놓여 있더라' },
            { w:'롱기누스', t:'(훔쳐 가는 자는 수건을 개어 두지 않는다. — 이건 짐작이다. 지운다.)' }
          ], lines:['(개어 둔 수건이다)'] } },
          lines:['(수건이다)'] }
      ]
    },

    people: {
      gate: [
        /* ══ 4일차 — 문을 지나는 무리. 문루 아래(6행)에서 길(13~15열)을 따라 성 안(21행)으로 내려갑니다.
             출발 · 멈춤은 아래 «세기» 가 겁니다(trigger:'count' — 그전에는 서 있고, 숨겨 둡니다) ══ */
        ...[
          ['f1', 'g29_pilgrim_father', 14], ['f2', 'g30_pilgrim_mother', 13], ['f3', 'g08_boy', 15], ['f4', 'g31_traveler', 13],
          ['f5', 'g32_diaspora_pilgrim', 14], ['f6', 'g01_laborer', 13], ['f7', 'g03_fisherman', 14], ['f8', 'g09_girl', 15],
          ['f9', 'g05_old_man', 15], ['f10', 'g06_old_woman', 14], ['f11', 'g04_shepherd', 13], ['f12', 'g07_beggar', 15]
        ].map(([id, char, c], i) => ({
          id, name:'따르는 사람', char, at:[c, 6], mode:'march', dir:'down', speed: 36 + (i % 3) * 2,
          path:[[c, 6], [c, 21]], trigger:'count', vanish:true, days:[4], crowd:true, murmur:'호산나!',
          lines:['호산나!'] })),
        /* 나귀 탄 사람 — 셈의 끝. 셈이 닫히면 같은 걸음으로 미행(tail)의 첫 구간이 됩니다 */
        { id:'rider4', name:'감시 대상', char:'b01_jesus', at:[15, 6], mode:'march', dir:'down', speed:30, firm:true,
          path:[[15, 6], [15, 21]], trigger:'count', vanish:true, days:[4],
          lines:['(무리 사이로 천천히 나아간다)'] },
        /* 나귀의 몸은 한 칸 반이 넘습니다 — 세 칸 너비 길목(13~15열)을 지나려면 가운데 줄이어야 합니다 */
        { id:'donkey4', name:'나귀', sprite:'x15_donkey', at:[14, 7], mode:'march', dir:'down', speed:30, firm:true,
          path:[[14, 7], [14, 21]], lead:'rider4', vanish:true, days:[4],
          lines:['히힝—'] },
        /* 아이 — 셈 도중에 뛰어와 곁에 섭니다. 요엘의 회차와 한 글자도 다르지 않은 말, 이름은 모릅니다 */
        { id:'kid4', name:'가지 든 아이', char:'p0_joel', at:[19, 14], mode:'march', dir:'left', speed:70,
          path:[[19, 14], [11, 14]], after:'l4kid', goAfter:'l4kid', goneAfter:'l4kidgo', days:[4],
          lines:['(가지를 내민 채 올려다본다)'] },
        /* 대답을 듣지 못하고 무리 속으로 돌아가는 뒷모습 */
        { id:'kid4b', name:'가지 든 아이', char:'p0_joel', at:[11, 14], mode:'march', dir:'right', speed:44,
          path:[[11, 14], [12, 14], [12, 16], [13, 16], [13, 21]], after:'l4kidgo', vanish:true, days:[4],
          lines:['(가지를 안고 돌아선다)'] },

        /* ══ 9일차 새벽 — 병영 앞. 닛시의 9일차와 같은 자리 · 같은 말 ══ */
        { id:'nitssi9', name:'성전 경비병', char:'p2_nitssi', at:[9, 10], mode:'idle', dir:'left', speed:0, days:[9], goneAfter:'l9got',
          story:{ 9:{ say:[
            { w:'롱기누스', t:'대제사장 집에서 왔소? 이름.' },
            { w:'성전 경비병', t:'나사렛 예수. 갈릴리 사람.' },
            { w:'—', t:'목판에 적는다. 고개를 들지 않는다.' },
            { w:'롱기누스', t:'인수, 한 명. 밧줄은 두고 가시오.' },
            { w:'—', t:'그들은 더럽힘을 받지 아니하고 유월절 잔치를 먹고자 하여 관정에 들어가지 아니하더라' },
            { w:'롱기누스', t:'(감시 대상 — 인수. 몇 달을 따라다닌 사람을 오늘 처음 손에 쥔다. 밧줄 끝을.)' }
          ], lines:['(밧줄 끝을 내민다)'] } },
          lines:['(밧줄 끝을 쥐고 있다)'] },
        { id:'jesus9', name:'감시 대상', char:'b01_jesus', at:[10, 10], mode:'idle', dir:'left', speed:0, firm:true,
          days:[9], goneAfter:'l9got',
          lines:['(묶인 손으로 서 있다)'] },
        { id:'pilate9', name:'총독', char:'b17_pontius_pilate', at:[3, 10], mode:'idle', dir:'down', speed:0, firm:true,
          days:[9], after:'l9got', goneAfter:'l9sent',
          lines:['(무리를 내려다본다)'] },
        { id:'jesus9p', name:'감시 대상', char:'b01_jesus', at:[5, 10], mode:'idle', dir:'down', speed:0, firm:true,
          days:[9], after:'l9got', goneAfter:'l9sent',
          lines:['(아무 말씀으로도 대답하지 않는다)'] },
        { id:'barabbas9', name:'바라바', char:'b24_barabbas', at:[1, 10], mode:'idle', dir:'down', speed:0,
          days:[9], after:'l9got', goneAfter:'l9sent',
          lines:['(묶인 손으로 무리를 본다)'] },
        { id:'priest9', name:'대제사장', char:'b18_caiaphas', at:[4, 11], mode:'idle', dir:'left', speed:0,
          days:[9], after:'l9got', goneAfter:'l9sent',
          lines:['(총독을 올려다본다)'] },
        { id:'r9a', name:'외치는 사람', char:'g29_pilgrim_father', at:[3, 13], mode:'idle', dir:'up', speed:0, days:[9], after:'l9roar', crowd:true, murmur:'십자가에 못 박게 하소서!', hush:'l9sent', goneAfter:'l9simon', lines:['…'] },
        { id:'r9b', name:'외치는 사람', char:'g30_pilgrim_mother', at:[5, 13], mode:'idle', dir:'up', speed:0, days:[9], after:'l9roar', crowd:true, murmur:'십자가에 못 박게 하소서!', hush:'l9sent', goneAfter:'l9simon', lines:['…'] },
        { id:'r9c', name:'외치는 사람', char:'g31_traveler', at:[7, 13], mode:'idle', dir:'up', speed:0, days:[9], after:'l9roar', crowd:true, murmur:'십자가에 못 박게 하소서!', hush:'l9sent', goneAfter:'l9simon', lines:['…'] },
        { id:'r9d', name:'외치는 사람', char:'g01_laborer', at:[9, 13], mode:'idle', dir:'up', speed:0, days:[9], after:'l9roar', crowd:true, murmur:'십자가에 못 박게 하소서!', hush:'l9sent', goneAfter:'l9simon', lines:['…'] },
        /* 관정 뜰을 나와 성문으로 — 시골서 오는 사람 (막 15:21) */
        { id:'jesus9w', name:'감시 대상', char:'b01_jesus', at:[13, 10], mode:'idle', dir:'up', speed:0, firm:true,
          days:[9], after:'l9sent', goneAfter:'l9simon',
          lines:['(가시관을 쓴 채 서 있다)'] },
        { id:'sold9w', name:'병사', char:'g22_legionary', at:[12, 10], mode:'idle', dir:'up', speed:0,
          days:[9], after:'l9sent', goneAfter:'l9simon',
          lines:['서두르시오. 해 지기 전에 끝내야 하오.'] },
        { id:'simon9', name:'시골서 오는 사람', char:'b23_simon_cyrene', at:[14, 7], mode:'idle', dir:'down', speed:0,
          days:[9], after:'l9sent', goneAfter:'l9simon',
          story:{ 9:{ say:[
            { w:'—', t:'마침 알렉산더와 루포의 아버지인 구레네 사람 시몬이 시골로부터 와서 지나가는데' },
            { w:'롱기누스', t:'거기, 당신. 이리 오시오.' },
            { w:'시골서 오는 사람', t:'…나 말이오? 나는 방금 성에 들어온 사람이오.' },
            { w:'—', t:'그들이 그를 억지로 같이 가게 하여 예수의 십자가를 지우고' },
            { w:'롱기누스', t:'(한 명 더. 목판에 적는다. 이름은 묻지 않았다.)' }
          ], lines:['(어깨를 주무른다)'] } },
          lines:['…'] },

        /* ══ 11일차 — 성문. 성 안으로 가는 여자 · 4일차의 제자리 곁에 선 아이 ══ */
        { id:'mary11', name:'막달라 여자', char:'b03_mary_magdalene', at:[15, 9], mode:'idle', dir:'down', speed:0, days:[11],
          story:{ 11:{ say:[
            { w:'롱기누스', t:'무덤 쪽에서 오시오? 무엇을 보았소.' },
            { w:'막달라 여자', t:'내가 주를 보았다' },
            { w:'—', t:'여자는 대답을 기다리지 않고 성 안으로 간다.' },
            { w:'롱기누스', t:'(들은 말 — «내가 주를 보았다». 주. 감시 대상을, 그 여자는 그렇게 불렀다.)' }
          ], lines:['(성 안 쪽을 보고 서 있다)'] } },
          lines:['…'] },
        { id:'joel11', name:'가지 든 아이', char:'p0_joel', at:[11, 14], mode:'idle', dir:'left', speed:0, days:[11],
          story:{ 11:{ say:[
            { w:'아이', t:'아저씨, 이거…' },
            { w:'—', t:'마른 종려 가지다. 그날 성문에서 내밀던 그 아이다.' },
            { w:'롱기누스', t:'(고개를 든다. 아이의 얼굴을 처음으로 본다.)' },
            { w:'롱기누스', t:'…그날 몇 명이었는지 아니?' },
            { w:'아이', t:'몰라요. 엄청 많았어요. 다 호산나 했어요.' },
            { w:'롱기누스', t:'(가지를 받는다. 목판에는 적지 않는다.)' }
          ], lines:['(마른 가지를 쥐고 있다)'] } },
          lines:['…'] }
      ],

      lower: [
        /* ══ 4일차 — 미행의 둘째 구간. 성문에서 내려온 행렬이 골목을 지나 시장 쪽 길에서 멈춥니다 ══ */
        { id:'rider4l', name:'감시 대상', char:'b01_jesus', at:[15, 7], mode:'march', dir:'down', speed:30, firm:true,
          path:[[15, 7], [15, 12], [18, 12]], trigger:'tail', days:[4],
          lines:['(나귀 위에서 무리를 본다)'] },
        { id:'donkey4l', name:'나귀', sprite:'x15_donkey', at:[14, 8], mode:'march', dir:'down', speed:30, firm:true,
          path:[[14, 8], [14, 13], [17, 13]], lead:'rider4l', days:[4],
          lines:['히힝—'] },
        ...[
          ['c4a', 'g29_pilgrim_father', [20, 11], 'down'], ['c4b', 'g30_pilgrim_mother', [21, 11], 'down'], ['c4c', 'g08_boy', [21, 12], 'left'],
          ['c4d', 'g01_laborer', [22, 13], 'left'], ['c4e', 'g09_girl', [16, 15], 'up'], ['c4f', 'g32_diaspora_pilgrim', [18, 15], 'up'],
          ['c4g', 'g04_shepherd', [23, 12], 'left'], ['c4h', 'g06_old_woman', [14, 15], 'up']
        ].map(([id, char, at, dir]) => ({ id, name:'외치는 사람', char, at, mode:'idle', dir, speed:0, days:[4], crowd:true, murmur:'호산나!',
                                          lines:['호산나!'] })),
        { id:'ph4a', name:'바리새인', char:'g16_pharisee', at:[25, 12], mode:'idle', dir:'left', speed:0, days:[4],
          lines:['(못마땅한 얼굴로 무리를 본다)'] },
        { id:'ph4b', name:'바리새인', char:'g16_pharisee', at:[25, 13], mode:'idle', dir:'left', speed:0, days:[4],
          lines:['…쓸 데 없다.'] }
      ],

      temple: [
        /* ══ 6일차 — 세금 물음. 아삽의 6일차와 같은 자리 · 같은 말 (아삽은 이름 없는 «장사꾼») ══ */
        { id:'jesus6', name:'감시 대상', char:'b01_jesus', at:[22, 9], mode:'idle', dir:'down', speed:0, firm:true, days:[6],
          lines:['(가르치고 있다)'] },
        { id:'q6a', name:'바리새인의 제자', char:'g16_pharisee', at:[21, 11], mode:'march', dir:'up', speed:26,
          path:[[21, 11], [20, 11], [20, 16], [22, 16]], trigger:'see', vanish:true, days:[6],
          lines:['…대답을 들었소.'] },
        { id:'q6b', name:'헤롯당 사람', char:'g26_wealthy_merchant', at:[23, 11], mode:'march', dir:'up', speed:26,
          path:[[23, 11], [20, 11], [20, 16], [21, 16]], lead:'q6a', vanish:true, days:[6],
          lines:['(소매 속에서 손을 비빈다)'] },
        { id:'aide6', name:'대리석 집 사람', char:'g18_scribe', at:[23, 16], mode:'idle', dir:'down', speed:0, days:[6], after:'l6door',
          story:{ 6:{ say:[
            { w:'대리석 집 사람', t:'병영에서 보고를 올리는 분이지요. 마침 잘 되었소.' },
            { w:'대리석 집 사람', t:'한 줄만 더 적어 주시오 — «가이사에게 세금 바치는 것을 금하였다».' },
            { w:'롱기누스', t:'나는 그렇게 듣지 않았소.' },
            { w:'대리석 집 사람', t:'들었다는 사람이 여럿이오. 적어만 두시오. 고르는 것은 위에서 할 테니.' },
            { w:'롱기누스', t:'(목판 끝에 받아 적는다. 어느 칸인지는 — 아직 적지 않았다.)' }
          ], lines:['적어 두셨지요? 위에서 기다리오.'] } },
          lines:['…'] },
        { id:'asaph6', name:'장사꾼', char:'p1_asaph', at:[24, 10], mode:'idle', dir:'left', speed:0, days:[6],
          lines:['(은전을 주머니에 도로 넣는다)'] },
        { id:'crowd6a', name:'듣는 사람', char:'g30_pilgrim_mother', at:[24, 8], mode:'idle', dir:'left', speed:0, days:[6],
          lines:['저분 말씀은 끝이 없어요.'] },

        /* ══ 11일차 — 성전 뜰 북문 곁. 닛시의 11일차와 같은 말 (닛시가 은전을 받았는가는 그 회차의 기록에서) ══ */
        { id:'nitssi11', name:'성전 경비병', char:'p2_nitssi', at:[14, 5], mode:'idle', dir:'up', speed:0, days:[11],
          story:{ 11:{ say:[
            { w:'성전 경비병', t:{ 'x:nitssi:bribed': '제자들이 밤에 와서 훔쳐 갔소. 우리가 잘 때에.', else: '돌이 굴려져 있었소. 무덤은 비었소. 나는 그 앞에 있었소.' } },
            { w:'롱기누스', t:{ 'x:nitssi:bribed': '잘 때에 봤다? (목판에 적는다) «경비, 잠들었다고 진술.»',
                              else: '(목판에 적는다) «경비 진술 — 무덤 빔. 본 대로.» …본 것만 적소.' } }
          ], lines:['(먼 데를 보고 있다)'] } },
          lines:['…'] }
      ],

      hill: [
        /* ══ 9일차 — 성 밖 언덕. 십자가 셋은 그림을 단 사람으로 섭니다(나무 기둥 둘뿐 — 그 위의 몸은 그리지 않습니다).
             가운데의 이름표는 창의 고리가 반쯤 찼을 때(l9look) «나사렛 예수» 로 바뀝니다 ══ */
        { id:'cross9a', name:'강도', sprite:'x18_cross', at:[10, 3], mode:'idle', dir:'down', speed:0, firm:true, days:[9],
          lines:['(우편의 십자가)'] },
        { id:'cross9b', name:'감시 대상', sprite:'x18_cross', at:[13, 3], mode:'idle', dir:'down', speed:0, firm:true, days:[9],
          rename:{ after:'l9look', to:'나사렛 예수' },
          act:{ mid:{ at:0.5, mark:'l9look', say:'(고개를 든다.)' },
                scene:[
                  { w:'—', t:'그 중 한 군인이 창으로 옆구리를 찌르니 곧 피와 물이 나오더라' },
                  { w:'—', t:'또 다른 성경에 그들이 그 찌른 자를 보리라 하였느니라' },
                  { w:'롱기누스', t:'(보았다.)' }
                ] },
          lines:['(가운데 십자가)'] },
        { id:'cross9c', name:'강도', sprite:'x18_cross', at:[16, 3], mode:'idle', dir:'down', speed:0, firm:true, days:[9],
          lines:['(좌편의 십자가)'] },
        { id:'cent9', name:'백부장', char:'g23_centurion', at:[16, 6], mode:'idle', dir:'up', speed:0, days:[9],
          lines:['자리를 지켜라. 해 지기 전에 끝난다.'] },
        /* 제비 뽑는 병사 셋 — 그 가운데 자리(lot1~3)에서 SPACE 를 누르고 있습니다 */
        { id:'dice9a', name:'병사', char:'g22_legionary', at:[5, 5], mode:'idle', dir:'right', speed:0, days:[9],
          lines:['네 차례다.'] },
        { id:'dice9b', name:'병사', char:'g22_legionary', at:[7, 5], mode:'idle', dir:'left', speed:0, days:[9],
          lines:['속옷은 통으로 짰다. 찢기 아깝다.'] },
        { id:'dice9c', name:'병사', char:'g22_legionary', at:[6, 4], mode:'idle', dir:'down', speed:0, days:[9],
          lines:['(옷을 네 깃으로 나눈다)'] },
        /* 창 든 열 — 언덕 가운데를 가로지릅니다 */
        ...[8, 10, 12, 14, 16, 18].map((c, i) => ({ id:'line9' + i, name:'창 든 병사', char:'g22_legionary', at:[c, 8], mode:'idle', dir:'down',
                                                     speed:0, firm:true, days:[9], lines:['…'] })),
        /* 지나가는 자 · 대제사장 · 서기관 — 어둠이 내리면(l9dark) 그칩니다 (막 15:29–32) */
        { id:'mock9a', name:'지나가는 자', char:'g31_traveler', at:[9, 11], mode:'idle', dir:'up', speed:0, days:[9], goneAfter:'l9dark',
          murmur:'아하 성전을 헐고 사흘에 짓는다는 자여', lines:['…'] },
        { id:'mock9b', name:'대제사장', char:'g19_temple_priest', at:[19, 10], mode:'idle', dir:'up', speed:0, days:[9], goneAfter:'l9dark',
          murmur:'그가 남은 구원하였으되 자기는 구원할 수 없도다', lines:['…'] },
        { id:'mock9c', name:'서기관', char:'g18_scribe', at:[20, 11], mode:'idle', dir:'up', speed:0, days:[9], goneAfter:'l9dark',
          murmur:'이스라엘의 왕 그리스도가 지금 십자가에서 내려와 우리가 보고 믿게 할지어다', lines:['…'] },
        { id:'stand9', name:'곁에 선 사람', char:'g01_laborer', at:[11, 10], mode:'idle', dir:'up', speed:0, days:[9],
          lines:['…'] },
        { id:'simon9h', name:'시골서 온 사람', char:'b23_simon_cyrene', at:[15, 11], mode:'idle', dir:'up', speed:0, days:[9],
          lines:['(어깨를 주무른다. 여기까지 지고 온 어깨다)'] },
        /* 멀리서 바라보는 여자들 (막 15:40) */
        { id:'women9a', name:'멀리서 보는 여자', char:'b03_mary_magdalene', at:[4, 14], mode:'idle', dir:'up', speed:0, days:[9],
          lines:['(멀리서 바라보고 있다)'] },
        { id:'women9b', name:'멀리서 보는 여자', char:'g30_pilgrim_mother', at:[5, 14], mode:'idle', dir:'up', speed:0, days:[9],
          lines:['(멀리서 바라보고 있다)'] }
      ],

      grove: [
        /* ══ 11일차 — 굴려진 돌 (막 16:4). 닛시의 11일차와 같은 자리 ══ */
        { id:'stone11', name:'굴려진 돌', sprite:'n07_boulder', at:[4, 3], mode:'idle', dir:'down', speed:0, firm:true, days:[11],
          story:{ 11:{ say:[
            { w:'—', t:'눈을 들어본즉 벌써 돌이 굴려져 있는데 그 돌이 심히 크더라' },
            { w:'롱기누스', t:'(본 것 — 돌, 굴려짐. 혼자서 굴릴 돌이 아니다.)' }
          ], lines:['(무덤 문에서 비켜나 있다)'] } },
          lines:['(무덤 문에서 비켜나 있다)'] }
      ]
    }
  });

  /* ══════════════════════════════════════════
     세기 (count) — 4일차 성문, 이 이야기에만 있는 조작.
     제자리(npc) 곁 r 칸 안에 서면 문루 아래의 무리가 차례로 길을 내려옵니다(PASS — 몇 초 뒤 누가).
     내 앞 줄(제자리의 행)을 지나는 사람마다 SPACE 로 금을 하나 긋습니다 — 줄 위아래 WIN 안에 있는 사람 하나에 한 번.
     아무도 줄에 없을 때 그으면 «헛금», 못 긋고 보내면 «놓친 머리». 자리를 뜨면 무리도 멈춰 기다립니다.
     도중에 아이가 뛰어와 곁에 섭니다(l4kid) — 그 띠는 SPACE 로 넘길 수 없습니다(still).
     마지막에 나귀 탄 사람이 줄을 지나면 셈이 닫힙니다(l4counted). 금 · 헛금 · 놓친 머리는 기록(rec)에
     ══════════════════════════════════════════ */
  const PASS = [[0, 'f1'], [3, 'f2'], [5.5, 'f3'], [5.5, 'f4'], [9, 'f5'], [12, 'f6'], [12, 'f7'], [12, 'f8'],
                [16.5, 'f9'], [19, 'f10'], [22.5, 'f11'], [22.5, 'f12']].map(([t, id]) => [t, 'longinus.' + id]);
  const RIDER = 'longinus.rider4', DONKEY = 'longinus.donkey4', RIDER_AT = 27, KID = 'longinus.kid4', KID_AT = 7.5;
  const WIN = 1.1 * TILE;
  const KID_LINES = [
    { w:'아이', t:'아저씨, 이거…' },
    { w:'—', t:'목판에 숫자를 적는다. 고개를 들지 않는다.' },
    { w:'아이', t:'…아저씨?' }
  ];
  const cnt = { on: false, done: false, t: 0, counted: 0, extra: 0, missed: 0, st: new Map(), pops: [], kid: false, line: 0 };
  const isCount = s => !!s && s.goal === 'count';
  const gateN = id => S.npcAt('gate', id);
  function atPost(s) {
    const g = NS.Game, p = s && S.npcAt(s.at, s.npc);
    return !!(g && p && g.map() === s.at && g.distTo(p) <= (s.r || 1.4) * TILE);
  }
  const cy = n => n.y + n.h / 2;

  S.goal('count', {
    met: () => cnt.done,
    prog: () => cnt.counted,
    targets: s => (cnt.on && atPost(s) ? [] : [{ map: s.at, npc: s.npc }])
  });
  S.coach(SP => {
    const s = Q.step();
    return isCount(s) && atPost(s) ? `${SP} — 내 앞 줄을 지나는 사람마다 금 하나 (둘이 나란히 오면 두 번)` : null;
  });

  function pop(x, y, t, color) { cnt.pops.push({ x, y, t, color, life: 1.1 }); }

  function countTick(dt, free) {
    for (const p of cnt.pops) { p.life -= dt; p.y -= 14 * dt; }
    cnt.pops = cnt.pops.filter(p => p.life > 0);
    const s = Q.step(), g = NS.Game;
    if (!g) return;
    if (!isCount(s)) {
      if (Q.dayNo() !== 4 || Q.cast() !== 'longinus') return;
      /* 셈이 지난 뒤 — 아직 내려오지 않은 사람은 «이미 지나간 것» 으로.
         아침 카드가 떠 있는 동안에도 할 일(step)은 비어 있으므로, 그때는 숨겨만 둡니다 */
      const past = !!s || cnt.done;
      for (const id of [...PASS.map(p => p[1]), ...(past ? [] : [RIDER, DONKEY])]) {
        const n = gateN(id);
        if (!n || n.go || n.vanished) continue;
        if (past) { n.vanished = true; n.off = true; } else n.hidden = true;
      }
      return;
    }
    if (cnt.done) return;
    const post = S.npcAt(s.at, s.npc);
    if (post) cnt.line = post.y + post.h / 2;
    const here = atPost(s);
    if (!cnt.on) {
      for (const [, id] of PASS) { const n = gateN(id); if (n) n.hidden = true; }
      for (const id of [RIDER, DONKEY]) { const n = gateN(id); if (n) n.hidden = true; }
      if (!(here && free && !Q.queued())) return;
      cnt.on = true;
    }
    const run = here && free;
    if (run) cnt.t += dt;
    /* 내보내기 — 정해진 초가 된 사람부터 */
    for (const [at, id] of PASS) {
      const n = gateN(id);
      if (!n || cnt.st.has(id)) continue;
      if (cnt.t >= at) { cnt.st.set(id, 'walk'); n.hidden = false; n.go = true; }
      else n.hidden = true;
    }
    const r = gateN(RIDER);
    if (r) { if (cnt.t >= RIDER_AT) { r.hidden = false; r.go = true; } else r.hidden = true; }
    for (const id of [RIDER, ...PASS.map(p => p[1])]) {
      const n = gateN(id);
      if (n && n.go) { S.touch(n); n.stall = !run; }
    }
    const d = gateN(DONKEY);
    if (d) { S.touch(d); d.stall = !run; d.hidden = !!(r && r.hidden); }
    /* 아이 */
    if (!cnt.kid && cnt.t >= KID_AT) { cnt.kid = true; Q.mark('l4kid'); }
    const k = gateN(KID);
    if (k && k.arrived && !k.told && !S.playing()) { k.told = true; S.play(KID_LINES, { still: true, onEnd: () => Q.mark('l4kidgo') }); }
    /* 줄을 지나 버린 사람 — 놓친 머리 */
    for (const [, id] of PASS) {
      const n = gateN(id);
      if (!n || cnt.st.get(id) !== 'walk') continue;
      if (cy(n) > cnt.line + WIN) { cnt.st.set(id, 'miss'); cnt.missed++; pop(n.x + n.w / 2, n.y - 40, '…', '#9AA39B'); }
    }
    /* 나귀 탄 사람이 줄을 지나면 셈을 닫습니다 */
    if (r && r.go && cy(r) > cnt.line + WIN * 0.5) {
      cnt.done = true;
      for (const id of [RIDER, DONKEY, ...PASS.map(p => p[1])]) { const n = gateN(id); if (n) n.stall = false; }
      Q.rec('tally', cnt.counted + cnt.extra);
      Q.rec('extra', cnt.extra);
      Q.rec('missed', cnt.missed);
      Q.mark('l4counted');
    }
  }

  function countPress() {
    const s = Q.step(), g = NS.Game;
    if (!isCount(s) || !cnt.on || cnt.done || !atPost(s)) return false;
    let best = null, bd = WIN;
    for (const [, id] of PASS) {
      const n = gateN(id);
      if (!n || n.hidden || cnt.st.get(id) !== 'walk') continue;
      const dd = Math.abs(cy(n) - cnt.line);
      if (dd <= bd) { bd = dd; best = { n, id }; }
    }
    if (best) {
      cnt.st.set(best.id, 'got'); cnt.counted++;
      pop(best.n.x + best.n.w / 2, best.n.y - 40, '|', '#E3C273');
      if (NS.Audio) NS.Audio.play('talk', 0.35);
    } else {
      cnt.extra++;
      const p = g.player;
      pop(p.x + p.w / 2 + 14, p.y - 44, '×', '#E0807A');
    }
    return true;
  }

  /* 목판 — 머리 위에 금을 다섯씩 묶어 그립니다 · 지나는 줄을 길 위에 옅게 · 금 · 헛금 · 놓침 표시 */
  function countDraw(ctx, ox, oy) {
    const g = NS.Game;
    if (!g) return;
    ctx.save();
    for (const p of cnt.pops) {
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life / 0.5));
      ctx.font = '700 12px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(10,14,11,.85)'; ctx.fillText(p.t, Math.round(p.x - ox) + 1, Math.round(p.y - oy) + 1);
      ctx.fillStyle = p.color; ctx.fillText(p.t, Math.round(p.x - ox), Math.round(p.y - oy));
    }
    ctx.globalAlpha = 1;
    const s = Q.step();
    if (cnt.on && !cnt.done && isCount(s) && g.map() === 'gate') {
      /* 지나는 줄 — 길(13~15열) 위. 옅은 띠가 금을 그을 수 있는 폭(WIN)입니다 */
      const y = Math.round(cnt.line - oy), x0 = Math.round(13 * TILE - ox), x1 = Math.round(16 * TILE - ox);
      ctx.fillStyle = 'rgba(242,200,107,.13)'; ctx.fillRect(x0, Math.round(y - WIN), x1 - x0, Math.round(WIN * 2));
      ctx.strokeStyle = 'rgba(242,200,107,.85)'; ctx.lineWidth = 1; ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.moveTo(x0, y + 0.5); ctx.lineTo(x1, y + 0.5); ctx.stroke();
      ctx.setLineDash([]);
      /* 목판 */
      const p = g.player, n = cnt.counted + cnt.extra;
      const groups = Math.ceil(n / 5) || 1;
      const w = Math.max(54, groups * 16 + 34), h = 17;
      const bx = Math.round(p.x + p.w / 2 - ox - w / 2), by = Math.round(p.y - oy - 72);
      ctx.fillStyle = 'rgba(58,40,24,.92)'; ctx.fillRect(bx, by, w, h);
      ctx.strokeStyle = '#9B6D43'; ctx.strokeRect(bx + 0.5, by + 0.5, w - 1, h - 1);
      ctx.strokeStyle = '#EADDBB'; ctx.lineWidth = 1.2;
      for (let i = 0; i < n; i++) {
        const gi = (i / 5) | 0, k = i % 5, gx = bx + 6 + gi * 16;
        ctx.beginPath();
        if (k < 4) { ctx.moveTo(gx + k * 3 + 0.5, by + 4); ctx.lineTo(gx + k * 3 + 0.5, by + h - 4); }
        else { ctx.moveTo(gx - 1, by + h - 5); ctx.lineTo(gx + 11, by + 5); }
        ctx.stroke();
      }
      ctx.font = '600 9px "IBM Plex Sans KR", sans-serif';
      ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#F2C86B';
      ctx.fillText(`금 ${n}`, bx + w - 4, by + h / 2 + 0.5);
    }
    ctx.restore();
  }

  /* ══════════════════════════════════════════
     작은 판 «보고서 쓰기» (report) — js/mini.js 의 Mini.add 로 등록. 세겔은 얹히지 않습니다(earn 없음).
     그날 겪은 일 여섯 줄이 한 줄씩 뜨고, 칸 셋 — 본 것 / 들은 말 / 버림(짐작) — 가운데 하나로 보냅니다.
     줄마다 맞고 틀림은 알려 주지 않습니다. 여섯 줄을 다 보내면 백부장이 훑어보고, 틀리게 보낸 줄에 붉은 표와 한 마디.
     9일차에는 «뜻» 칸의 단추가 넷째로 보이지만 잠겨 있습니다(누르면 «내 일이 아니다.»).
     6일차의 함정 줄(trap)을 «버림» 밖으로 보내면 [misfiled] — 갈림길의 대답처럼 저장에 남습니다(Quest.keep)
     ══════════════════════════════════════════ */
  const COLS = [
    { k: 'saw', name: '본 것', why: '네 눈으로 본 것이다.' },
    { k: 'heard', name: '들은 말', why: '네 귀로 들은 말이다.' },
    { k: 'drop', name: '버림', sub: '짐작 · 소문', why: '본 것도 들은 말도 아니다 — 짐작이다.' },
    { k: 'mean', name: '뜻', lock: '내 일이 아니다.' }
  ];
  const ITEMS = {
    4: () => [
      { t: '나귀 새끼를 탄 사람 하나. 칼도 창도 없다.', a: 'saw' },
      { t: `문을 지난 무리 — 금 ${Q.rec('tally')}개`, a: 'saw' },
      { t: '«호산나 찬송하리로다 주의 이름으로 오시는 이 곧 이스라엘의 왕이시여» — 무리가 외친 말', a: 'heard' },
      { t: '성 밖에 칼을 숨긴 갈릴리 사람들이 더 있다더라 — 누가 한 말인지 모름', a: 'drop', why: '누가 한 말인지 모르는 말은 들은 말이 아니라 소문이다.' },
      { t: '바리새인들 — «보라 온 세상이 그를 따르는도다»', a: 'heard' },
      { t: '저 사람은 스스로 왕이 되려 한다', a: 'drop', why: '«왕» 이라 외친 것은 무리다. 그가 그렇게 말하는 것은 듣지 못했다.' }
    ],
    6: () => [
      { t: '바리새인과 헤롯당 사람들이 물었다 — «가이사에게 세금을 바치는 것이 옳으니이까, 옳지 아니하니이까?»', a: 'heard' },
      { t: '그가 데나리온을 가져오라 했다. 장사꾼 하나가 한 닢을 내밀었다.', a: 'saw' },
      { t: '«가이사의 것은 가이사에게, 하나님의 것은 하나님께 바치라»', a: 'heard' },
      { t: '«가이사에게 세금 바치는 것을 금하였다» — 대리석 집에서 온 사람이 적어 달라 한 줄', a: 'drop', trap: true,
        why: '네 귀로 들은 것은 그 반대였다 — 바치라.' },
      { t: '물은 자들이 대리석 집으로 들어갔다', a: 'saw' },
      { t: '바치라 했으니 저 사람은 가이사 편이다', a: 'drop' }
    ],
    9: () => [
      { t: '고발한 자들 — «가이사에게 세금 바치는 것을 금하며 자칭 왕 그리스도라»', a: 'heard',
        why: '그들이 그렇게 말한 것은 네가 들었다. 맞고 틀림은 따로다.' },
      { t: '죄패 — «나사렛 예수 유대인의 왕». 히브리와 로마와 헬라 말로.', a: 'saw' },
      { t: '«아버지 저들을 사하여 주옵소서 자기들이 하는 것을 알지 못함이니이다»', a: 'heard' },
      { t: '그가 숨지기 전에 엘리야를 불렀다', a: 'drop', why: '그가 부른 것은 «엘리 엘리» 였다. 엘리야는 곁에 선 자들의 짐작이다.' },
      { t: '창으로 옆구리를 찔렀다. 곧 피와 물이 나왔다.', a: 'saw' },
      { t: '백부장 — «이 사람은 진실로 하나님의 아들이었도다»', a: 'heard' }
    ]
  };
  const SAYS = {
    all: '본 것만 적었군. 이대로 올려 보낸다.',
    most: '쓸 만하다. 짐작은 빼고, 들은 말은 들은 말 칸에.',
    few: '이건 보고서가 아니라 저잣거리 소문이다. 다시는 이렇게 올리지 마라.',
    trap: '대리석 집에서 건넨 줄을 그대로 적었군. 위에서는 좋아하겠지.',
    mean: '«뜻» 칸은 비워 두었군. 그게 우리 일이다.'
  };

  const rep = { open: false, done: null, day: 0, step: null, items: [], i: 0, filed: [], sel: 0, phase: 'file', why: '', fin: false, el: {} };
  const ncols = () => (rep.day >= 9 ? 4 : 3);
  const coarse = () => matchMedia('(pointer:coarse)').matches;

  (function mount() {
    const host = (document.getElementById('mini') || {}).parentNode || document.querySelector('.well');
    if (!host) return;
    const mk = (tag, cls, id) => { const e = document.createElement(tag); if (cls) e.className = cls; if (id) e.id = id; return e; };
    const E = rep.el;
    E.root = mk('div', 'rep', 'rep');
    const box = mk('div', 'rep__box');
    const top = mk('div', 'rep__top');
    E.ttl = mk('b', 'rep__ttl'); E.ttl.textContent = '감시 보고서';
    E.day = mk('span', 'rep__day', 'repDay');
    E.n = mk('span', 'rep__n', 'repN');
    top.append(E.ttl, E.day, E.n);
    E.card = mk('div', 'rep__card', 'repCard');
    E.lab = mk('small', 'rep__lab'); E.text = mk('p', 'rep__text', 'repText');
    E.card.append(E.lab, E.text);
    E.cols = mk('div', 'rep__cols', 'repCols');
    E.colEls = COLS.map((c, i) => {
      const col = mk('div', 'rep__col');
      const b = mk('button', 'rep__b'); b.type = 'button';
      const k = mk('i'); k.textContent = String(i + 1);
      const nm = mk('b'); nm.textContent = c.name;
      b.append(k, nm);
      if (c.sub) { const sm = mk('small'); sm.textContent = c.sub; b.append(sm); }
      b.addEventListener('click', () => { if (rep.phase === 'file') { rep.sel = i; file(i); } else finish(); });
      const ol = mk('ol', 'rep__list');
      col.append(b, ol);
      E.cols.appendChild(col);
      return { col, b, ol };
    });
    E.res = mk('p', 'rep__res', 'repRes');
    E.go = mk('button', 'rep__go is-off', 'repGo'); E.go.type = 'button';
    E.go.addEventListener('click', () => finish());
    E.hint = mk('div', 'rep__hint', 'repHint');
    box.append(top, E.card, E.cols, E.res, E.hint, E.go);
    E.root.appendChild(box);
    host.appendChild(E.root);
  })();

  function repOpen(o, done) {
    const day = o.day | 0;
    rep.done = done;
    /* 도중에 닫았다가 다시 펼치면 이어서 — 같은 날 같은 할 일이면 */
    if (!(rep.step === o.step && rep.day === day && !rep.fin)) {
      Object.assign(rep, { day, step: o.step, items: (ITEMS[day] || ITEMS[4])(), i: 0, filed: [], sel: 0, phase: 'file', why: '', fin: false });
    }
    rep.open = true;
    if (rep.el.root) rep.el.root.classList.add('is-on');
    paint();
  }
  function repClose() {
    if (!rep.open) return;
    rep.open = false;
    if (rep.el.root) rep.el.root.classList.remove('is-on');
  }
  function file(ci) {
    if (rep.phase !== 'file' || ci >= ncols()) return;
    const c = COLS[ci];
    if (c.lock) { rep.why = c.lock; if (NS.Audio) NS.Audio.play('door', 0.4); paint(); return; }
    rep.filed[rep.i] = c.k;
    rep.i++; rep.why = '';
    if (NS.Audio) NS.Audio.play('talk', 0.45);
    if (rep.i >= rep.items.length) rep.phase = 'review';
    paint();
  }
  const right = () => rep.items.filter((it, i) => rep.filed[i] === it.a).length;
  function finish() {
    if (rep.phase !== 'review' || !rep.open) return;
    const n = right();
    Q.rec('rep' + rep.day, n);
    const trap = rep.items.findIndex(it => it.trap);
    if (trap >= 0 && rep.filed[trap] !== 'drop') Q.keep('misfiled');
    rep.fin = true;
    const done = rep.done; rep.done = null;
    repClose();
    if (done) done({ right: n, n: rep.items.length });
  }
  function verdict() {
    const n = right(), all = rep.items.length;
    const lines = [n === all ? SAYS.all : n >= all - 2 ? SAYS.most : SAYS.few];
    const trap = rep.items.findIndex(it => it.trap);
    if (trap >= 0 && rep.filed[trap] !== 'drop') lines.push(SAYS.trap);
    if (rep.day >= 9) lines.push(SAYS.mean);
    return `바르게 적은 줄 ${n} / ${all} — «${lines.join(' ')}»`;
  }

  function paint() {
    const E = rep.el;
    if (!E.root) return;
    const review = rep.phase === 'review', nc = ncols();
    E.day.textContent = `${rep.day}일차`;
    E.n.textContent = review ? '다 적었다' : `${rep.i + 1} / ${rep.items.length} 줄`;
    E.root.classList.toggle('is-four', nc === 4);
    E.root.classList.toggle('is-review', review);       // 적는 동안 줄은 한 줄씩 접어 두고, 훑어볼 때 다 펼칩니다
    if (review) {
      E.lab.textContent = '백부장이 훑어본다';
      E.text.textContent = verdict();
    } else {
      E.lab.textContent = `목판 ${rep.i + 1}째 줄 — 어느 칸에 적나`;
      E.text.textContent = rep.items[rep.i].t;
    }
    E.colEls.forEach(({ col, b, ol }, ci) => {
      const c = COLS[ci];
      col.hidden = ci >= nc;
      col.classList.toggle('is-lock', !!c.lock);
      b.classList.toggle('is-sel', !review && ci === rep.sel);
      b.disabled = review;
      ol.textContent = '';
      rep.items.forEach((it, i) => {
        if (rep.filed[i] !== c.k) return;
        const li = document.createElement('li');
        const bad = review && it.a !== c.k;
        li.className = bad ? 'is-bad' : (review ? 'is-ok' : '');
        li.textContent = it.t;
        if (bad) {
          const why = document.createElement('small');
          why.textContent = it.why || COLS.find(x => x.k === it.a).why;
          li.appendChild(why);
        }
        ol.appendChild(li);
      });
      if (c.lock && !ol.childNodes.length) {
        const li = document.createElement('li'); li.className = 'is-empty'; li.textContent = '한 번도 채운 적이 없다';
        ol.appendChild(li);
      }
    });
    E.res.classList.toggle('is-on', !review && !!rep.why);
    E.res.textContent = !review && rep.why ? `«뜻» — ${rep.why}` : '';
    E.go.classList.toggle('is-off', !review);
    E.go.textContent = '';
    const k = document.createElement('span'); k.className = 'k'; k.textContent = 'SPACE — ';
    E.go.append(k, '보고서를 올린다');
    E.hint.textContent = review ? (right() < rep.items.length ? '붉은 표가 붙은 줄은 칸을 잘못 고른 줄입니다' : '')
      : (coarse() ? '칸을 눌러 이 줄을 적습니다.' : '1 · 2 · 3 으로 칸을 고르거나, A/D 로 짚고 SPACE.')
        + ' 맞고 틀림은 다 적은 뒤에 백부장이 봅니다';
  }
  function repKey(k) {
    if (!rep.open) return;
    if (rep.phase === 'review') { if (k === 'Space' || /^Digit[1-4]$/.test(k)) finish(); return; }
    const nc = ncols();
    if (k === 'KeyA') { rep.sel = (rep.sel + nc - 1) % nc; paint(); return; }
    if (k === 'KeyD') { rep.sel = (rep.sel + 1) % nc; paint(); return; }
    if (k === 'Space') { file(rep.sel); return; }
    const m = /^Digit([1-4])$/.exec(k);
    if (m) { rep.sel = Math.min(nc - 1, +m[1] - 1); file(+m[1] - 1); }
  }
  NS.Mini.add('report', { open: repOpen, key: repKey, close: repClose, isOpen: () => rep.open });

  /* 자동 시험(하네스)이 들여다보는 창구 — 게임 규칙은 건드리지 않습니다 */
  NS.Longinus = {
    count: () => {
      let win = 0;
      for (const [, id] of PASS) {
        const n = gateN(id);
        if (n && !n.hidden && cnt.st.get(id) === 'walk' && Math.abs(cy(n) - cnt.line) <= WIN * 0.8) win++;
      }
      return { on: cnt.on, done: cnt.done, t: Math.round(cnt.t * 10) / 10, counted: cnt.counted, extra: cnt.extra, missed: cnt.missed, win };
    },
    report: () => rep.open ? { phase: rep.phase, i: rep.i, n: rep.items.length, day: rep.day, cols: ncols(),
                               text: rep.phase === 'file' ? rep.items[rep.i].t : '', a: rep.phase === 'file' ? COLS.findIndex(c => c.k === rep.items[rep.i].a) : -1,
                               trap: rep.phase === 'file' && !!rep.items[rep.i].trap, why: rep.why, res: rep.phase === 'review' ? verdict() : '' } : null
  };

  Q.sub(() => {
    Object.assign(cnt, { on: false, done: false, t: 0, counted: 0, extra: 0, missed: 0, kid: false, pops: [] });
    cnt.st.clear();
    const k = gateN(KID); if (k) k.told = false;
    repClose(); rep.fin = false; rep.step = null;
  });
  function wire() {
    const g = NS.Game;
    if (!g) return false;
    g.onAct(countPress);
    g.onTick((dt, free) => countTick(dt, free));
    g.onDraw(countDraw);
    return true;
  }
  if (!wire()) window.addEventListener('DOMContentLoaded', wire, { once: true });
})();
