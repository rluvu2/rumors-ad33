/* ══════════════════════════════════════════
   stories/nitssi.js — 2 · 닛시 — 성전 경비병의 명부 (README «사람별 기획 · 2 · 닛시»)

   성전 문 셋의 빗장을 맡은 경비병(지어낸 사람). 초막절에 그 갈릴리 사람을 잡으러 갔다가
   빈손으로 돌아온 아랫사람들 가운데 하나입니다(요 7:32, 45–46).
   명부 첫째~셋째 줄은 바라바와 강도 둘, 넷째 줄이 그 사람 — 그래서 이름표가 «넷째 줄» 입니다.
   손에 익은 일은 잠그기 · 묶기 · 봉하기 · 지키기, 모두 가두는 일입니다.
   그가 잠근 것은 하나도 남지 않습니다 — 묶은 사람은 «내가 그니라» 한마디에 그를 넘어뜨리고(요 18:6),
   지키던 휘장은 위로부터 찢기고(막 15:38), 봉한 돌은 굴려집니다(마 28:2).
   재판에서 들은 «사흘 동안에 지으리라»(막 14:58)와 빌라도 앞에서 들은 «내가 사흘 후에 다시 살아나리라»(마 27:63)가
   셋째 날 새벽에 하나로 맞습니다 — 그가 사흘 동안 지킨 것이 성전이었습니다(요 2:19–22).

   걷는 날  4(성문 · 밤 성전) · 5(성전) · 8(밤 — 성문 · 올리브 뜰 · 대제사장 집 뜰) · 9(성문 · 성전) · 10(성문 · 올리브 뜰 · 밤) · 11(새벽 올리브 뜰 · 성전 · 성문)
   갈림길    [struck] 그 밤에 쳤는가 · [stirred] 바라바의 이름을 퍼뜨렸는가 · [bribed] 은전을 받았는가 — 지어낸 사람의 몫이라 정말로 고릅니다
   이 이야기에만 있는 조작  잠잠케 하기(hush — 4일차, 이길 수 없는 판) · 사위는 모닥불(burn — 10일차 밤 경비)
   예수의 말과 성경 서술은 개역개정 그대로만 씁니다. 닛시의 속말 «( … )» 은 지어낸 글입니다
   ══════════════════════════════════════════ */
(() => {
  'use strict';
  const NS = window.JR, Q = NS.Quest, S = NS.Story;

  const ROLE = '성전 문 셋의 빗장을 맡은 경비병. 초막절에 그 갈릴리 사람을 잡으러 갔다가 빈손으로 돌아온 아랫사람 가운데 하나다.\n'
             + '명부 첫째부터 셋째 줄은 바라바와 강도 둘 — 잡은 사람들이다. 넷째 줄은 그때부터 비어 있다.';

  S.add('nitssi', {
    rumors: 'off',                     // 소문을 모으는 사람이 아닙니다 — 명부를 적는 사람입니다

    cast: {
      line: '잠근 문은 열리지 않는다. 그게 내 일이다.',
      brief: '성전 문 셋의 빗장을 맡은 경비병. 초막절에 갈릴리 사람 하나를 잡으러 갔다가 빈손으로 돌아왔고, 명부 넷째 줄은 그때부터 비어 있다.\n'
           + '대장의 명령은 늘 같다 — 문을 지키고, 소리를 잠재우고, 시키는 대로 묶어라.',
      span: '유월절 D-5 일요일부터 D+2 일요일까지 · 엿새 · 약 40분',
      start: 'gate',
      ready: true
    },

    /* 하루를 닫는 화면 — 장부가 아니라 명부. 덩이마다 넷째 줄에 한 마디씩 붙습니다 (entry) */
    record: {
      title: '명부',
      close: '명부를 덮는다',
      rows: c => [
        ['넷째 줄', c.txt(c.plan.entry) || '—'],
        ['끝낸 일', `${c.done} / ${c.all} 가지`],
        ['놓친 일', c.miss ? `${c.miss} 가지` : '없음'],
        c.plan.n === 4 ? ['잠잠케 한 사람', `${c.rec.hush || 0} 번 — 무리는 그치지 않았다`] : null,
        ['자리를 뜬 횟수', c.rec.left ? `지금까지 ${c.rec.left} 번` : '한 번도 뜨지 않았다'],
        c.plan.n >= 8 ? ['놓친 걸음', c.rec.lost ? `${c.rec.lost} 번` : '한 번도 놓치지 않았다'] : null,
        c.plan.n >= 10 ? ['꺼진 불', c.rec.dark ? `${c.rec.dark} 번` : '꺼뜨리지 않았다'] : null,
        ['다음 날', c.next]
      ].filter(Boolean)
    },

    final: { last: '사흘 만에 성전이 섰다 — 나는 그 문을 지키고 있었다.' },

    plan: [{
      /* ── 4일차 · 문을 지키는 날 (성문) — 눅 19:37–40 · 요 12:12–19 · 막 11:11 ── */
      n: 4, start: 'gate', at: [16, 14], dir: 'up',
      dayNote: '요엘 · 아삽의 4일차와 같은 날 · 같은 성문',
      who: '닛시 · 성전 경비병',
      aim: '오늘은 성문을 지킨다. 대장의 명령은 둘 — 문을 지키고, 소리를 잠재워라.',
      role: ROLE,
      route: [
        ['성문', '문 앞에 선다 · 나귀 탄 사람 · 무리를 잠재운다'],
        ['성전 뜰 (해 질 녘)', '그 사람이 둘러본다 · 문 셋을 잠근다']
      ],
      len: { day: 360, night: 240, hold: true },
      entry: '나사렛 예수 — 문을 지남. 무리를 잠재우지 못함.',
      day: [
        { goal:'post', at:'gate', npc:'post4',
          title:'성문 앞에 선다',
          how:'금색 ▼ 자리에 서 있으면 일이 지나갑니다 — 자리를 뜨면 멈춥니다. SPACE 로 한 줄씩 당겨 넘길 수 있습니다',
          way:'성문 안쪽, 길 가운데',
          leave:'자리를 뜨면 안 된다. 대장이 보고 있다.',
          scene:[
            { w:'경비대장', t:'오늘은 무리가 많다. 문을 지키고, 소리를 잠재워라.' },
            { w:'—', t:'성 밖에서 노랫소리가 밀려온다. 사람들이 종려 가지를 꺾어 들고 있다.' },
            { w:'—', t:'가지를 든 아이 하나가 길을 가로질러 뛰어온다.', mark:'n4kid' },
            { w:'닛시', t:'뛰지 마라, 꼬맹아.' },
            { w:'아이', t:'아저씨도 하나 가지실래요?' },
            { w:'닛시', t:'…뛰지 말라니까.' },
            { w:'—', t:'가지가 손에 쥐어져 있다. 돌려줄 틈이 없었다.', mark:'n4branch' }
          ],
          say:'종려 가지 하나. 창 든 손에 쥐고 서 있다.' },

        { goal:'see', at:'gate', npc:'rider4a', watch:true,
          title:'나귀 탄 사람이 문을 지난다 — 지켜본다',
          how:'성문 아래로 들어오는 그 사람이 다 지나갈 때까지',
          way:'문루 아래 길',
          say:'호산나 찬송하리로다 주의 이름으로 오시는 이 곧 이스라엘의 왕이시여 — 무리가 외친다. 초막절의 그 갈릴리 사람이다.' },

        { goal:'hush', at:'gate', npcs:['crowd4a', 'crowd4b', 'crowd4c', 'crowd4d'], t:20,
          title:'무리를 잠잠케 하라',
          how:'외치는 사람 곁에서 SPACE — 하나를 다물게 하면 다른 하나가 다시 외칩니다 (대장은 끝내 될 거라 믿었다)',
          way:'문루 아래 길 양옆',
          say0:['경비대장', '조용히 시켜라. 한 사람도 빠짐없이.'],
          say:'하나를 다물게 하면 하나가 열렸다. 둘도 잠잠케 하지 못했다.' },

        { goal:'listen', at:'gate', npc:'rider4a', r:4,
          title:'바리새인들이 그 사람에게 청한다 — 곁에서 듣는다',
          how:'금색 ▼ 그 사람 곁에 머물면 들립니다 — 멀어지면 멈춥니다',
          way:'문루 아래',
          scene:[
            { w:'—', t:'무리 중 어떤 바리새인들이 말하되' },
            { w:'바리새인', t:'선생이여 당신의 제자들을 책망하소서' },
            { w:'넷째 줄', t:'내가 너희에게 말하노니 만일 이 사람들이 침묵하면 돌들이 소리 지르리라' },
            { w:'닛시', t:'(돌들이. 이 문은 돌로 쌓았다.)' },
            { w:'바리새인', t:'볼지어다 너희 하는 일이 쓸 데 없다 보라 온 세상이 그를 따르는도다' },
            { w:'—', t:'나귀가 다시 걷는다. 문루 그늘을 지나 성 안으로.' }
          ],
          /* n4stones 는 할 일이 끝날 때 섭니다 — 마지막 줄에 달면 그 줄이 뜨자마자 그 사람이 사라져 듣기가 멈춥니다 */
          mark:'n4stones',
          say:'만일 이 사람들이 침묵하면 돌들이 소리 지르리라 — 잠재우라는 명령이 그 한마디에 닿지 않았다.' }
      ],
      night: [
        { goal:'cut', to:'temple', at:[14, 4], dir:'down', mark:'n4dusk',
          title:'성전 뜰로', lab:'4일차 · 해 질 녘', name:'성전 뜰',
          say:'때가 이미 저물매 — 문을 잠글 시각이다.' },

        { goal:'see', at:'temple', npc:'jesus4n', watch:true,
          title:'그 사람이 성전을 둘러본다 — 지켜본다',
          how:'그 사람이 뜰을 다 돌아 나갈 때까지',
          way:'성전 뜰 가운데',
          say:'예수께서 예루살렘에 이르러 성전에 들어가사 모든 것을 둘러 보시고 … 나가시니라\n나가는 길에, 빗장을 쥔 내 손을 한 번 보았다.' },

        { goal:'act', at:'temple', npcs:['boltN', 'boltW', 'boltE'],
          title:'문 셋을 잠근다',
          how:'금색 ▼ 빗장 앞에서 SPACE 를 누르고 있기 — 고리가 다 차면 잠깁니다',
          way:'북문(시장 쪽 길 곁) · 서쪽 끝 · 동쪽 끝',
          say:'문 셋을 다 잠갔다. 그가 나간 뒤에.' }
      ],
      end: { title: '문은 잠겼다',
             say: '명부 넷째 줄 — 나사렛 예수. 문을 지남.\n무리는 잠잠해지지 않았다. 만일 이 사람들이 침묵하면 돌들이 소리 지르리라 — 그가 그렇게 말했다.' }
    }, {
      /* ── 5일차 · 서 있기만 한 날 (일부러 짧은 날) — 막 11:15–18 · 마 21:14–16 ── */
      n: 5, start: 'temple',
      dayNote: '아삽의 5일차와 같은 날 · 같은 뜰',
      gap: { lab: '하룻밤', title: '니산월 열흘 아침',
             say: '종려 가지는 초소 벽에 기대 두었다. 버리지 못했다.\n오늘은 성전 뜰 초소다.' },
      who: '닛시 · 성전 경비병',
      aim: '오늘은 이방인의 뜰 초소에 선다. 대장의 명령은 하나 — 서 있어라.',
      role: ROLE,
      route: [
        ['성전 뜰', '초소에 선다'],
        ['성전 뜰', '좌판 주인의 항의'],
        ['성전 뜰', '아이들의 외침']
      ],
      len: { day: 600, night: 0, dusk: 0, hold: true },
      entry: '나사렛 예수 — 잡지 않음. 뜰의 상을 엎음. 나는 서 있었다.',
      day: [
        { goal:'post', at:'temple', npc:'post5',
          title:'이방인의 뜰 초소에 선다',
          how:'금색 ▼ 자리에 서 있으면 일이 지나갑니다 — 자리를 뜨면 멈춥니다. SPACE 로 한 줄씩 당겨 넘길 수 있습니다',
          way:'성전 뜰 가운데, 환전 탁자 위쪽',
          leave:'자리를 뜨면 안 된다. 대장이 보고 있다.',
          scene:[
            { w:'경비대장', t:'오늘도 무리가 많다. 서 있어라. 무슨 일이 있어도.' },
            { w:'—', t:'갈릴리 말씨의 사람이 뜰에 들어선다. 어제 나귀를 타고 성문을 지난 그 사람이다.', mark:'n5in' },
            { w:'—', t:'그 사람이 환전 탁자 앞에 선다.' },
            { w:'—', t:'탁자가 뒤집힌다. 은전이 돌바닥에 쏟아져 구른다.' },
            { w:'—', t:'비둘기 파는 의자들이 넘어간다. 새장 문이 열린다.' },
            { w:'—', t:'그릇을 들고 뜰을 질러가던 사내가 그 손에 막혀 선다. 뜰을 질러 물건을 나르지 못하게 하는 것 — 그건 내 일이다.' },
            { w:'넷째 줄', t:'기록된 바 내 집은 만민이 기도하는 집이라 칭함을 받으리라고 하지 아니하였느냐' },
            { w:'넷째 줄', t:'너희는 강도의 소굴을 만들었도다' }
          ],
          say:'아무도 그를 막지 않는다. 경비도, 제사장도.' },

        { goal:'decide', at:'temple',
          title:'뜰이 뒤집혔다 — 경비병은 무엇을 하나',
          lab:'명부 · 5일차',
          choice:{ q:'창을 쥔 손에 힘이 들어간다. 대장은 저쪽에서 이쪽을 보고 있다.',
            opts:[
              { label:'막아선다', lock:true, why:'대장이 손을 든다 — 서 있어라. 무리가 보고 있다.' },
              { label:'선다', say:'서 있었다. 그가 뜰을 질러가는 그릇을 막아 세웠다 — 내가 하던 일을, 내 앞에서.' }
            ] } },

        { goal:'talkTo', at:'temple', npc:'asaph5', mark:'n5kids',
          title:'좌판 주인이 경비를 부른다',
          how:'금색 ▼ 좌판 주인 앞에서 SPACE',
          way:'비둘기장 곁',
          say:'성전 경비가 성전에서 서 있기만 했다. 대장이 그러라 했다.' },

        { goal:'listen', at:'temple', npc:'joel5', mark:'n5quiet',
          title:'뜰에서 아이들이 외친다 — 곁에서 듣는다',
          how:'금색 ▼ 아이들 곁에 머물면 들립니다 — 멀어지면 멈춥니다',
          way:'뜰 가운데, 그 사람 곁',
          scene:[
            { w:'아이들', t:'호산나 다윗의 자손이여!' },
            { w:'—', t:'눈먼 사람들과 저는 사람들이 그 사람에게 나아온다. 그가 고친다.' },
            { w:'—', t:'대제사장들과 서기관들이 얼굴을 붉힌다.' },
            { w:'서기관', t:'그들이 하는 말을 듣느냐' },
            { w:'넷째 줄', t:'그렇다 어린 아기와 젖먹이들의 입에서 나오는 찬미를 온전하게 하셨나이다 함을 너희가 읽어 본 일이 없느냐' },
            { w:'아이', t:'아저씨! 어제 성문에 있던 아저씨죠? 호산나가 무슨 뜻인지 아세요?' },
            { w:'닛시', t:'…이제 구원하소서. 시편에 있는 노래다.' },
            { w:'아이', t:'맞아요! 어제 옆에 선 할아버지가 그랬어요. 그런데 누가 구원해요?' },
            { w:'닛시', t:'…' },
            { w:'아이', t:'저 사람이요. 어제 나귀 타고 온 사람.' }
          ],
          say:'누가 구원하느냐고. 아이가 묻는 말에 나는 대답하지 못했다.' }
      ],
      night: [],
      end: { title: '넷째 줄은 비어 있다',
             say: '명부 넷째 줄 — 나사렛 예수. 잡지 않음.\n그는 오늘 성전에서 내 일을 했다. 뜰을 질러 물건을 나르지 못하게.' }
    }, {
      /* ── 8일차 · 밤에서 시작 — 동산 · 대제사장 집 뜰 — 요 18:3–23 · 막 14:43–64 · 눅 22:51 ── */
      n: 8, start: 'gate', at: [16, 14], dir: 'up',
      dayNote: '아삽의 8일차 밤과 같은 밤',
      who: '닛시 · 성전 경비병',
      aim: '오늘 밤은 횃불을 들고 대장을 따른다. 명령은 하나 — 그 사람을 잡아 묶어 와라.',
      role: ROLE,
      route: [
        ['성문 → 올리브 뜰', '대장을 따라간다'],
        ['올리브 뜰', '잡는다 · 묶는다 · 끌고 간다'],
        ['대제사장 집 뜰', '숯불을 피운다 · 심문 · 공회']
      ],
      gap: { lab: '5일차 밤 → 8일차', title: '대장이 옮긴 말',
             say: '«한 사람이 백성을 위하여 죽어서 온 민족이 망하지 않게 되는 것이 너희에게 유익한 줄을 생각하지 아니하는도다»\n'
                + '그 해의 대제사장 가야바의 말이다. 대장은 그 말을 옮기고 창을 닦았다.\n사흘 뒤 밤, 성문 앞에 모이라고 했다.' },
      len: { day: 0.5, night: 900, dusk: 0, hold: true },
      entry: { struck: '나사렛 예수 — 잡음. 묶음. 쳤음.', else: '나사렛 예수 — 잡음. 묶음.' },
      day: [],
      night: [
        { goal:'tail', legs:[{ at:'gate', npc:'captain8a' }, { at:'grove', npc:'captain8b' }], far:5,
          title:'횃불을 들고 대장을 따라간다',
          how:'대장 곁 다섯 칸 안에서 따라가면 대장이 걷습니다 — 멀어지면 서서 기다립니다',
          way:'성문 → 문루 → 올리브 뜰',
          lost:'대장이 안 보인다. 횃불을 따라가야 한다.',
          say:'올리브 뜰. 횃불이 한곳에 모인다.' },

        { goal:'listen', at:'grove', npc:'jesus8n', r:4,
          title:'«너희가 누구를 찾느냐»',
          how:'금색 ▼ 그 사람 곁에 머물면 들립니다',
          way:'올리브 뜰 가운데, 무화과나무 아래',
          scene:[
            { w:'—', t:'유다가 군대와 대제사장들과 바리새인들에게서 얻은 아랫사람들을 데리고 등과 횃불과 무기를 가지고 그리로 오는지라' },
            { w:'—', t:'이에 와서 곧 예수께 나아와 랍비여 하고 입을 맞추니' },
            { w:'넷째 줄', t:'너희가 누구를 찾느냐' },
            { w:'경비대장', t:'나사렛 예수라' },
            { w:'넷째 줄', t:'내가 그니라', fx:'flash', lock:2.4 },
            { w:'—', t:'그들이 물러가서 땅에 엎드러지는지라', fx:'shake', lock:1.6 },
            { w:'닛시', t:'(무릎이 흙에 닿아 있다. 넘어진 줄도 몰랐다. 아무도 나를 밀지 않았다.)' },
            { w:'넷째 줄', t:'누구를 찾느냐' },
            { w:'경비대장', t:'나사렛 예수라' },
            { w:'넷째 줄', t:'너희에게 내가 그니라 하였으니 나를 찾거든 이 사람들이 가는 것은 용납하라' },
            { w:'—', t:'이에 시몬 베드로가 칼을 가졌는데 그것을 빼어 대제사장의 종을 쳐서 오른편 귀를 베어버리니 그 종의 이름은 말고라' },
            { w:'넷째 줄', t:'이것까지 참으라' },
            { w:'—', t:'그 귀를 만져 낫게 하시더라' },
            { w:'넷째 줄', t:'칼을 칼집에 꽂으라 아버지께서 주신 잔을 내가 마시지 아니하겠느냐' },
            { w:'경비대장', t:'묶어라, 닛시.' }
          ],
          say:'내가 그니라. 그 한마디에 나는 땅에 엎드러졌다. 그는 스스로 걸어 나왔다.' },

        { goal:'act', at:'grove', npc:'jesus8n',
          title:'결박한다',
          how:'그 사람 앞에서 SPACE 를 누르고 있기 — 고리가 다 차면 묶입니다',
          way:'무화과나무 아래',
          say:'이에 군대와 천부장과 유대인의 아랫사람들이 예수를 잡아 결박하여' },

        { goal:'follow', at:'grove', npc:'jesus8n', dest:'out8', r:1.3,
          title:'끌고 간다',
          how:'그가 내 뒤를 따라옵니다 — 금색 ▼ 뜰 어귀까지 걸어가면 됩니다',
          way:'올리브 뜰 위쪽 어귀, 성문 가는 길',
          scene:[
            { w:'넷째 줄', t:'너희가 강도를 잡는 것 같이 검과 몽치를 가지고 나를 잡으러 나왔느냐' },
            { w:'넷째 줄', t:'내가 날마다 너희와 함께 성전에 있으면서 가르쳤으되 너희가 나를 잡지 아니하였도다' },
            { w:'넷째 줄', t:'그러나 이는 성경을 이루려 함이니라' },
            { w:'—', t:'제자들이 다 예수를 버리고 도망하니라', mark:'n8fled' },
            { w:'닛시', t:'(날마다 성전에. 나도 날마다 그 문에 서 있었다. 잡으라는 말이 없었다.)' }
          ],
          say:'밧줄 끝이 가볍다. 끌려오는 사람이 끄는 사람보다 걸음이 고르다.' },

        { goal:'cut', to:'temple', at:[19, 17], dir:'right', mark:'n8in',
          title:'대제사장의 집으로', lab:'8일차 · 밤',
          name:'대제사장 집 뜰',
          say:'먼저 안나스에게로 끌고 가니 안나스는 그 해의 대제사장인 가야바의 장인이라' },

        { goal:'act', at:'temple', npc:'fire8n',
          title:'숯불을 피운다',
          how:'숯불 자리 앞에서 SPACE 를 누르고 있기',
          way:'대제사장 집 앞마당',
          say:'그 때가 추운 고로 종과 아랫사람들이 불을 피우고 서서 쬐니 — 낯선 사람 하나가 끼어 불을 쬔다.' },

        { goal:'listen', at:'temple', npc:'jesus8t', r:3, mark:'n8hit',
          title:'심문 자리 곁에 선다',
          how:'금색 ▼ 그 사람 곁에 머물면 들립니다',
          way:'대제사장 집 문 앞',
          scene:[
            { w:'—', t:'대제사장이 예수에게 그의 제자들과 그의 교훈에 대하여 물으니' },
            { w:'넷째 줄', t:'내가 드러내 놓고 세상에 말하였노라 모든 유대인들이 모이는 회당과 성전에서 항상 가르쳤고 은밀하게는 아무 것도 말하지 아니하였거늘' },
            { w:'넷째 줄', t:'어찌하여 내게 묻느냐 내가 무슨 말을 하였는지 들은 자들에게 물어 보라 그들이 내가 하던 말을 아느니라' },
            { w:'—', t:'경비대장이 나를 본다. 턱이 그 사람 쪽으로 한 번 움직인다.' }
          ],
          lab:'명부 · 8일차',
          choice:{ q:'대장의 턱짓. 손바닥이 차갑다.',
            opts:[
              { key:'struck', label:'친다',
                say:'손이 먼저 나갔다. 손바닥이 얼얼하다.\n«네가 대제사장에게 이같이 대답하느냐»\n그가 나를 본다.\n«내가 말을 잘못하였으면 그 잘못한 것을 증언하라 바른 말을 하였으면 네가 어찌하여 나를 치느냐»' },
              { label:'손을 내린다',
                say:'손을 내렸다. 곁에 섰던 아랫사람 하나가 대신 손을 들었다.\n«네가 대제사장에게 이같이 대답하느냐»\n그가 그 사람을 본다.\n«내가 말을 잘못하였으면 그 잘못한 것을 증언하라 바른 말을 하였으면 네가 어찌하여 나를 치느냐»' }
            ] } },

        { goal:'listen', at:'temple', npc:'door8', r:2.5,
          title:'문틈으로 공회를 듣는다',
          how:'금색 ▼ 문 곁에 머물면 들립니다',
          way:'대제사장 집 문 앞',
          scene:[
            { w:'—', t:'대제사장들과 온 공회가 예수를 죽이려고 그를 칠 증거를 찾되 얻지 못하니' },
            { w:'—', t:'이는 예수를 쳐서 거짓 증언 하는 자가 많으나 그 증언이 서로 일치하지 못함이라' },
            { w:'증인', t:'우리가 그의 말을 들으니 손으로 지은 이 성전을 내가 헐고 손으로 짓지 아니한 다른 성전을 사흘 동안에 지으리라 하더라' },
            { w:'닛시', t:'(성전을 헌다고. 성전 문은 내가 잠근다. 사흘이라니.)' },
            { w:'대제사장', t:'네가 찬송 받을 이의 아들 그리스도냐' },
            { w:'넷째 줄', t:'내가 그니라', fx:'flash', lock:1.6 },
            { w:'넷째 줄', t:'인자가 권능자의 우편에 앉은 것과 하늘 구름을 타고 오는 것을 너희가 보리라' },
            { w:'—', t:'대제사장이 자기 옷을 찢으며 이르되 우리가 어찌 더 증인을 요구하리요' },
            { w:'닛시', t:'(동산에서도 그 말이었다 — 내가 그니라. 그때 나는 땅에 엎드러져 있었다.)' }
          ],
          say:'그들이 다 예수를 사형에 해당한 자로 정죄하고 — 새벽까지 그를 지키라는 명령이 떨어졌다.' }
      ],
      end: { title: '잡았다',
             say: { struck: '명부 넷째 줄 — 나사렛 예수. 잡음. 묶음.\n손바닥이 아직 얼얼하다. 바른 말을 하였으면 네가 어찌하여 나를 치느냐 — 그 말이 떨어지지 않는다.',
                    else: '명부 넷째 줄 — 나사렛 예수. 잡음. 묶음.\n동산에서 나는 땅에 엎드러져 있었다. 내가 그니라 — 그 한마디에.' } }
    }, {
      /* ── 9일차 · 넘긴 날 — 요 18:28 · 막 15:6–15 · 눅 23:18–23 · 막 15:33, 38 · 마 27:51 ── */
      n: 9, start: 'gate', at: [24, 13], dir: 'left',
      dayNote: '아삽의 9일차와 같은 날',
      who: '닛시 · 성전 경비병',
      aim: '새벽에 그 사람을 로마 병영으로 끌고 가 넘긴다. 그다음은 성전 — 오늘 밤은 유월절이다.',
      role: ROLE,
      route: [
        ['성문 · 병영 앞', '밧줄을 넘긴다 · 무리 속에서 · 총독의 판결'],
        ['성전 뜰', '어둠 속의 등잔 · 제9시']
      ],
      gap: { lab: '9일차', title: '새벽', say: '그들이 예수를 가야바에게서 관정으로 끌고 가니 새벽이라' },
      len: { day: 600, night: 0, dusk: 0, hold: true, eclipse: [6, 9] },
      unlit: [['temple', 12, 7], ['temple', 17, 7]],
      entry: { stirred: '나사렛 예수 — 넘김. 첫째 줄 바라바 — 놓임. 그 이름은 내 입에서도 나왔다.',
               else: '나사렛 예수 — 넘김. 첫째 줄 바라바 — 놓임.' },
      day: [
        { goal:'follow', at:'gate', npc:'jesus9n', dest:'hand9', r:1.2,
          title:'병영 앞까지 끌고 간다',
          how:'그가 내 뒤를 따라옵니다 — 금색 ▼ 자리까지 걸어가면 됩니다',
          way:'성문 왼쪽, 로마 병영 앞',
          scene:[
            { w:'—', t:'그들이 예수를 가야바에게서 관정으로 끌고 가니 새벽이라' },
            { w:'닛시', t:'(밤새 한숨도 자지 않았다. 그도 자지 않았다. 걸음이 나보다 고르다.)' }
          ] },

        { goal:'talkTo', at:'gate', npc:'longinus9', mark:'n9handed',
          title:'밧줄을 넘긴다',
          how:'금색 ▼ 목판 든 군인 앞에서 SPACE',
          way:'병영 앞',
          lab:'명부 · 9일차',
          choice:{ q:'대장이 귓속말을 한다. «무리 속에 들어가 바라바를 달라고 하게 해라. 제사장들의 뜻이다.»',
            opts:[
              { key:'stirred', label:'퍼뜨린다', say:'무리 속으로 들어간다. 입이 그 이름을 먼저 안다.' },
              { label:'입을 다문다', say:'창을 세우고 섰다. 입을 다물었다. 대장이 혀를 찬다.' }
            ] } },

        { goal:'meetSet', at:'gate', npcs:['q9a', 'q9b', 'q9c'], if:'stirred', mark:'n9roar',
          title:'무리 속 세 사람에게 «바라바»',
          how:'금색 ▼ 무리 속 세 사람에게 SPACE',
          way:'병영 앞 마당',
          say:'세 사람에게 말했을 뿐이다. 뜰 전체가 그 이름을 외친다 — 나흘 전에는 둘도 잠잠케 못 했는데.' },

        { goal:'listen', at:'gate', npc:'q9b', r:4, unless:'stirred', mark:'n9roar',
          title:'무리 속에 선다',
          how:'금색 ▼ 무리 곁에 머물면 들립니다',
          way:'병영 앞 마당',
          scene:[
            { w:'—', t:'그러나 대제사장들이 무리를 충동하여 도리어 바라바를 놓아 달라 하게 하니' },
            { w:'무리', t:'이 사람을 없이하고 바라바를 우리에게 놓아 주소서' },
            { w:'닛시', t:'(나는 입을 다물었다. 내가 아니어도 누군가 그 이름을 퍼뜨렸다.)' }
          ],
          say:'입을 다물어도 소리는 이겼다.' },

        { goal:'listen', at:'gate', npc:'pilate9n', r:4.5, mark:'n9sent',
          title:'총독이 무리에게 묻는다',
          how:'금색 ▼ 총독 곁에 머물면 들립니다',
          way:'병영 앞',
          scene:[
            { w:'총독', t:'그러면 너희가 유대인의 왕이라 하는 이를 내가 어떻게 하랴' },
            { w:'무리', t:'그를 십자가에 못 박게 하소서' },
            { w:'총독', t:'어찜이냐 무슨 악한 일을 하였느냐' },
            { w:'무리', t:'십자가에 못 박게 하소서' },
            { w:'—', t:'그들이 큰 소리로 재촉하여 십자가에 못 박기를 구하니 그들의 소리가 이긴지라' },
            { w:'닛시', t:{ stirred: '(그 소리에 내 목소리가 섞여 있다.)', else: '(나는 입을 다물었다. 소리는 나 없이도 이겼다.)' } },
            { w:'—', t:'빌라도가 무리에게 만족을 주고자 하여 바라바는 놓아 주고 예수는 채찍질하고 십자가에 못 박히게 넘겨 주니라' }
          ],
          say:'명부 첫째 줄 — 바라바, 놓임. 넷째 줄 — 넘김.' },

        /* hour:6 — 넘어가면서 시계도 제6시로 옮깁니다. 레위인이 «제육시가 되매 온 땅에 어둠이» 를 말할 때 정말 어둡게 */
        { goal:'cut', to:'temple', at:[14, 10], dir:'up', before:6, hour:6,
          title:'성전으로 돌아간다', lab:'9일차 · 제6시',
          name:'성전 뜰',
          say:'대장이 나를 성전으로 돌려보낸다. 오늘 해가 지면 유월절이다. 등잔을 지켜라.' },

        { goal:'listen', at:'temple', npc:'levite9', r:3,
          title:'어둠 속의 레위인',
          how:'금색 ▼ 레위인 곁에 머물면 들립니다',
          way:'회랑 앞',
          scene:[
            { w:'—', t:'제육시가 되매 온 땅에 어둠이 임하여' },
            { w:'레위인', t:'불, 불이… 손이 떨려서 심지가 안 붙소.' },
            { w:'레위인', t:'경비! 회랑 앞 등잔 둘 — 저녁 제사 전에 꺼지면 안 되오.' }
          ] },

        { goal:'act', at:'temple', npcs:['lamp9a', 'lamp9b'],
          title:'회랑 앞 등잔 둘에 불을 붙인다',
          how:'꺼진 등잔대 앞에서 SPACE 를 누르고 있기',
          way:'회랑 앞, 왼쪽과 오른쪽',
          say:'등잔 둘이 탄다. 한낮인데 등잔 빛이 뜰에서 가장 밝다.' },

        { goal:'wait', flag:'ninth', at:'temple',
          title:'제9시를 기다린다',
          how:'등잔 곁에서 — 어둠이 걷히기를',
          way:'성전 뜰' },

        { goal:'scene', at:'temple',
          title:'제9시',
          scene:[
            { w:'—', t:'땅이 흔들린다.', fx:'quake', lock:2.5 },
            { w:'—', t:'성소 쪽에서 무엇이 찢어지는 소리.', fx:'shake' },
            { w:'레위인', t:'휘장이… 휘장이 찢어졌소! 위에서부터 아래까지!' },
            { w:'—', t:'이에 성소 휘장이 위로부터 아래까지 찢어져 둘이 되고 땅이 진동하며 바위가 터지고' },
            { w:'닛시', t:'(등잔은 켜 두었다. 그런데 휘장이 — 지키던 것이 위에서부터 찢겼다. 사람의 손이 닿지 않는 높이에서.)' }
          ],
          say:'휘장이 위로부터 아래까지. 그 시각에 언덕에서 그가 숨졌다고, 해 질 녘에 들었다.' }
      ],
      night: [],
      end: { title: '넘겼다',
             say: { stirred: '명부 첫째 줄 — 바라바. 놓임. 그 이름은 내 입에서도 나왔다.\n넷째 줄 — 나사렛 예수. 넘김.\n제구시에 휘장이 위로부터 아래까지 찢어졌다.',
                    else: '명부 첫째 줄 — 바라바. 놓임.\n넷째 줄 — 나사렛 예수. 넘김.\n제구시에 휘장이 위로부터 아래까지 찢어졌다.' } }
    }, {
      /* ── 10일차 · 봉한 날 · 밤 경비 — 마 27:62–66 · 마 28:2–4 ── */
      n: 10, start: 'gate', at: [14, 12], dir: 'left',
      dayNote: '안식일',
      who: '닛시 · 성전 경비병',
      aim: '대제사장들을 따라 총독에게 간다. 그다음은 무덤 — 사흘까지 굳게 지킨다.',
      role: ROLE,
      route: [
        ['성문 · 병영 앞', '대제사장들과 총독'],
        ['올리브 뜰 (무덤)', '돌을 봉한다 · 밤 경비 — 네 경']
      ],
      gap: { lab: '10일차', title: '안식일',
             say: '이 날은 준비일이요 안식일이 거의 되었더라\n해 지기 전에, 그를 동산의 바위 무덤에 두었다고 했다.' },
      len: { day: 360, night: 300, hold: true },
      entry: '나사렛 예수 — 봉함. 지킴.',
      day: [
        { goal:'listen', at:'gate', npc:'pilate10', r:4,
          title:'대제사장들이 총독에게 청한다 — 곁에서 듣는다',
          how:'금색 ▼ 총독 곁에 머물면 들립니다',
          way:'병영 앞',
          scene:[
            { w:'—', t:'그 이튿날은 준비일 다음 날이라 대제사장들과 바리새인들이 함께 빌라도에게 모여 이르되' },
            { w:'대제사장', t:'주여 저 속이던 자가 살아 있을 때에 말하되 내가 사흘 후에 다시 살아나리라 한 것을 우리가 기억하노니' },
            { w:'대제사장', t:'그러므로 명령하여 그 무덤을 사흘까지 굳게 지키게 하소서' },
            { w:'바리새인', t:'그의 제자들이 와서 시체를 도둑질하여 가고 백성에게 말하되 그가 죽은 자 가운데서 살아났다 하면 후의 속임이 전보다 더 클까 하나이다' },
            { w:'총독', t:'너희에게 경비병이 있으니 가서 힘대로 굳게 지키라' },
            { w:'닛시', t:'(내가 사흘 후에 다시 살아나리라. 공회 문틈으로 들은 말은 — 사흘 동안에 성전을 짓는다고.)' }
          ],
          say:'힘대로 굳게 지키라. 경비병 — 나다.' },

        { goal:'act', at:'grove', npc:'stone10',
          title:'무덤 돌을 봉한다',
          how:'무덤 돌 앞에서 SPACE 를 누르고 있기',
          way:'올리브 뜰 왼쪽 위, 큰 바위 앞',
          say:'그들이 경비병과 함께 가서 돌을 인봉하고 무덤을 굳게 지키니라' }
      ],
      night: [
        { goal:'post', at:'grove', npc:'post10', burn:true,
          title:'초경 — 초소를 지킨다',
          how:'금색 ▼ 초소에 서 있으면 밤이 지나갑니다 — 모닥불 둘이 사위어 갑니다',
          way:'무덤 오른쪽, 모닥불 사이',
          leave:'자리를 뜨면 안 된다. 사흘까지 굳게 지키라 했다.',
          scene:[
            { w:'로마 병사', t:'유대인 경비라. 무덤 하나에 장정이 여럿이군.' },
            { w:'닛시', t:'대제사장들의 명령이오. 사흘까지.' },
            { w:'로마 병사', t:'죽은 사람이 어디로 간다고.' },
            { w:'—', t:'첫째 경이 지난다. 불이 낮아진다.' }
          ] },
        { goal:'act', at:'grove', npcs:['fire10a', 'fire10b'], n:1, burn:true,
          title:'불을 살린다',
          how:'사위어 가는 모닥불 앞에서 SPACE 를 누르고 있기 — 둘 가운데 하나',
          way:'초소 양옆' },
        { goal:'post', at:'grove', npc:'post10', burn:true,
          title:'둘째 경',
          how:'초소에 서 있기',
          way:'무덤 오른쪽, 모닥불 사이',
          leave:'자리를 뜨면 안 된다.',
          scene:[
            { w:'다른 병사', t:'그 언덕에 나도 있었소. 백부장이 그러더군 — 이는 진실로 하나님의 아들이었도다.' },
            { w:'로마 병사', t:'백부장은 지진에 놀란 거요.' },
            { w:'닛시', t:'(그 시각에 나는 성전에서 등잔을 지키고 있었다. 휘장이 찢어졌다.)' },
            { w:'—', t:'둘째 경이 지난다.' }
          ] },
        { goal:'act', at:'grove', npcs:['fire10a', 'fire10b'], n:1, burn:true,
          title:'불을 살린다',
          how:'사위어 가는 모닥불 앞에서 SPACE 를 누르고 있기',
          way:'초소 양옆' },
        { goal:'post', at:'grove', npc:'post10', burn:true,
          title:'셋째 경',
          how:'초소에 서 있기',
          way:'무덤 오른쪽, 모닥불 사이',
          leave:'자리를 뜨면 안 된다.',
          scene:[
            { w:'로마 병사', t:'저 사람이 사흘 후에 살아난다고 했다지?' },
            { w:'닛시', t:'제사장들이 그렇게 말했소. 그래서 우리가 여기 있는 거요.' },
            { w:'닛시', t:'(손으로 지은 이 성전을 내가 헐고 … 사흘 동안에 — 공회에서 들은 말이다.)' },
            { w:'—', t:'셋째 경이 지난다. 별이 기운다.' }
          ] },
        { goal:'act', at:'grove', npcs:['fire10a', 'fire10b'], n:1, burn:true,
          title:'불을 살린다',
          how:'사위어 가는 모닥불 앞에서 SPACE 를 누르고 있기',
          way:'초소 양옆' },
        { goal:'post', at:'grove', npc:'post10', burn:true,
          title:'넷째 경',
          how:'초소에 서 있기',
          way:'무덤 오른쪽, 모닥불 사이',
          leave:'자리를 뜨면 안 된다.',
          scene:[
            { w:'로마 병사', t:'…조용하군.' },
            { w:'닛시', t:'(봉인은 그대로다. 돌도 그대로다. 내가 잠근 것은 열리지 않는다.)' },
            { w:'—', t:'넷째 경. 동쪽 하늘이 아직 검다.' }
          ] },
        { goal:'scene', at:'grove',
          title:'새벽이 되려는 때',
          scene:[
            { w:'—', t:'땅이 흔들린다.', fx:'quake', lock:2.5 },
            { w:'—', t:'큰 지진이 나며 주의 천사가 하늘로부터 내려와 돌을 굴려 내고 그 위에 앉았는데', fx:'flash', lock:2.2, mark:'n10rolled' },
            { w:'—', t:'그 형상이 번개 같고 그 옷은 눈 같이 희거늘' },
            { w:'—', t:'지키던 자들이 그를 무서워하여 떨며 죽은 사람과 같이 되었더라', lock:3 }
          ] }
      ],
      end: { title: '봉했다',
             say: '명부 넷째 줄 — 나사렛 예수. 봉함. 지킴.\n넷째 경에 땅이 흔들렸다. 그다음은 기억나지 않는다.' }
    }, {
      /* ── 11일차 · 연 날 (새벽) — 마 28:5–6 · 마 28:11–15 · 요 2:19–22 ── */
      n: 11, start: 'grove', at: [6, 4], dir: 'left',
      dayNote: '안식 후 첫날',
      who: '닛시 · 성전 경비병',
      aim: '몸이 움직이지 않는다. 날이 새면 — 본 것을 말해야 한다. 누구에게, 무엇이라고.',
      role: ROLE,
      route: [
        ['올리브 뜰 (무덤)', '목소리 · 무덤 안'],
        ['성전 뜰', '대제사장들 · 은전 · 세 사람에게 말한다']
      ],
      gap: { lab: '11일차', title: '안식 후 첫날', say: '안식일이 다 지나고 안식 후 첫날이 되려는 새벽에' },
      len: { day: 600, night: 0, dusk: 0, hold: true, dawn: { until: 'n11saw' } },
      entry: { bribed: '나사렛 예수 — «제자들이 훔쳐 갔다».', else: '나사렛 예수 — 빈 무덤. 내가 봤다.' },
      day: [
        { goal:'scene', at:'grove',
          title:'목소리만 들린다',
          scene:[
            { w:'—', t:'몸이 움직이지 않는다. 눈만 뜨여 있다.', lock:3.5 },
            { w:'—', t:'어둠 속에서 여자들의 발소리. 그리고 목소리.', lock:3.5 },
            { w:'천사', t:'너희는 무서워하지 말라 십자가에 못 박히신 예수를 너희가 찾는 줄을 내가 아노라', lock:5 },
            { w:'천사', t:'그가 여기 계시지 않고 그가 말씀 하시던 대로 살아나셨느니라 와서 그가 누우셨던 곳을 보라', lock:5 },
            { w:'—', t:'발소리가 멀어진다. 손가락이 움직인다.' }
          ] },

        { goal:'talkTo', at:'grove', npc:'tomb11', mark:'n11saw',
          title:'일어나 무덤 안을 본다',
          how:'금색 ▼ 무덤 문 앞에서 SPACE',
          way:'큰 바위 앞',
          say:'와서 그가 누우셨던 곳을 보라 — 보았다. 날이 샌다.' },

        { goal:'cut', to:'temple', at:[20, 17], dir:'right',
          title:'성으로 달려간다', lab:'11일차 · 아침', name:'성전 뜰',
          say:'여자들이 갈 때 경비병 중 몇이 성에 들어가 모든 된 일을 대제사장들에게 알리니' },

        { goal:'talkTo', at:'temple', npc:'priests11', mark:'n11paid',
          title:'대제사장들에게 알린다',
          how:'금색 ▼ 대제사장 앞에서 SPACE',
          way:'성전 뜰, 대제사장 집 앞',
          lab:'명부 · 11일차',
          choice:{ q:'은전 주머니가 탁자 위에 놓인다. 무겁다.',
            opts:[
              { key:'bribed', label:'받는다', say:'주머니를 받았다. 가르친 대로 말하기로 했다 — 제자들이 밤에 와서, 우리가 잘 때에.' },
              { label:'받지 않는다', say:'주머니를 밀어 두었다. 본 대로 말할 것이다. 내일 문에 설 자리는 없을 것이다.' }
            ] } },

        { goal:'tell', npcs:['joel11', 'asaph11', 'longinus11'],
          title:'세 사람에게 말한다',
          how:{ bribed: '금색 ▼ 세 사람에게 SPACE — 가르친 대로', else: '금색 ▼ 세 사람에게 SPACE — 본 대로' },
          at:'temple',
          way:'성전 뜰 — 뜰 가운데의 아이 · 비둘기장 곁의 좌판 주인 · 북문 곁의 목판 든 군인',
          say:{ bribed: '세 사람에게 가르친 대로 말했다. 아이의 물음이 남는다 — 자고 있었는데 어떻게 봤어요?',
                else: '세 사람에게 본 대로 말했다. 돌이 굴려져 있었다. 무덤은 비었다.' } }
      ],
      night: [],
      end: { title: { bribed: '가르친 대로', else: '본 대로' },
             say: { bribed: '명부 넷째 줄 — 나사렛 예수. «제자들이 훔쳐 갔다».\n자고 있었는데 어떻게 봤어요 — 아이가 물었다. 대답하지 못했다.',
                    else: '명부 넷째 줄 — 나사렛 예수. 빈 무덤. 내가 봤다.\n돌이 굴려져 있었다. 그가 말씀하시던 대로.' } },
      final: {
        lab: '닛시 · 명부',
        title: '넷째 줄',
        say: { bribed: '은전 주머니가 무겁다.\n명부 넷째 줄 — 나사렛 예수. «제자들이 훔쳐 갔다» 고 적었다.\n그 밑에, 아무도 보지 않을 줄을 하나 더 적는다.\n\n'
                     + '사흘 만에 성전이 섰다 — 나는 그 문을 지키고 있었다.',
               else: '주머니는 비었다. 내일부터 문에 설 자리도 없다.\n명부 넷째 줄 — 나사렛 예수. 잡았다. 묶었다. 넘겼다. 봉했다.\n그 밑에 한 줄을 더 적는다.\n\n'
                   + '사흘 만에 성전이 섰다 — 나는 그 문을 지키고 있었다.' }
      }
    }],

    /* 그림 없는 칸 — 초소 · 빗장 · 등잔 앞 · 무덤 문 */
    spots: {
      gate: [
        { id:'post4', at:[16, 13], name:'성문 앞', days:[4] },
        { id:'hand9', at:[8, 10], name:'병영 앞', days:[9] }
      ],
      temple: [
        { id:'boltN', at:[17, 1], name:'북문 빗장', days:[4], only:'night',
          act:{ label:'북문 빗장', say:'빗장을 지른다. 그가 나간 문이다.' } },
        { id:'boltW', at:[1, 9], name:'서문 빗장', days:[4], only:'night',
          act:{ label:'서문 빗장', say:'빗장을 지른다. 쇠가 무겁게 걸린다.' } },
        { id:'boltE', at:[28, 9], name:'동문 빗장', days:[4], only:'night',
          act:{ label:'동문 빗장', say:'빗장을 지른다. 잠근 문은 열리지 않는다.' } },
        { id:'post5', at:[12, 12], name:'초소', days:[5] },
        { id:'door8', at:[23, 16], name:'대제사장 집 문', days:[8] },
        { id:'lamp9a', at:[12, 8], name:'왼쪽 등잔', days:[9],
          act:{ label:'등잔에 불을', lit:['temple', 12, 7], say:'심지에 불이 붙는다.' } },
        { id:'lamp9b', at:[17, 8], name:'오른쪽 등잔', days:[9],
          act:{ label:'등잔에 불을', lit:['temple', 17, 7], say:'심지에 불이 붙는다.' } }
      ],
      grove: [
        { id:'out8', at:[16, 5], name:'뜰 어귀', days:[8] },
        { id:'post10', at:[6, 4], name:'초소', days:[10] },
        { id:'tomb11', at:[2, 5], name:'무덤 문', days:[11],
          story:{ 11:{ say:[
            { w:'—', t:'돌이 비켜나 있다. 봉인한 끈이 끊어져 늘어져 있다.' },
            { w:'—', t:'안은 비어 있다. 세마포가 놓여 있다.' },
            { w:'닛시', t:'(내가 봉했다. 밤새 지켰다. 아무도 오지 않았다 — 사람은.)' },
            { w:'닛시', t:'(손으로 지은 이 성전을 내가 헐고 … 사흘 동안에 지으리라.)' },
            { w:'닛시', t:'(내가 사흘 후에 다시 살아나리라.)' },
            { w:'닛시', t:'(사흘. 그가 말한 성전은 돌로 쌓은 집이 아니었다. 내가 사흘 동안 지킨 것이 — 성전이었다.)' }
          ], lines:['(무덤은 비어 있다. 세마포가 놓여 있다)'] } },
          lines:['(무덤 문이다)'] }
      ]
    },

    people: {
      gate: [
        /* ══ 4일차 — 요엘 · 아삽과 같은 성문. 행렬은 문루(위)에서 성 안(아래)으로 지나갑니다 ══ */
        { id:'captain4', name:'경비대장', char:'g20_levite', at:[13, 13], mode:'idle', dir:'right', speed:0, days:[4],
          lines:['소리를 잠재워라. 오늘은 성 안이 시끄러우면 안 된다.'] },
        /* 아이 — 초소의 자막 띠(n4kid)에 뛰어와 문 앞에 섭니다. 요엘의 회차와 같은 말, 이름은 모릅니다 */
        { id:'kid4', name:'가지 든 아이', char:'p0_joel', at:[21, 13], mode:'march', dir:'left', speed:70,
          path:[[21, 13], [17, 13]], goAfter:'n4kid', days:[4],
          lines:['(가지를 흔들며 문루 쪽을 본다)'] },
        { id:'asaph4', name:'짐승 파는 사람', char:'p1_asaph', at:[23, 13], mode:'idle', dir:'left', speed:0, days:[4],
          lines:['문 옆으로 붙이겠소. 오늘은 짐승이 지나갈 틈이 없구려.'] },
        { id:'sheep4', name:'어린양', sprite:'x16_sheep', at:[24, 14], mode:'wander', dir:'down', radius:1, speed:12, days:[4],
          lines:['매에—'] },
        { id:'longinus4', name:'목판 든 군인', char:'p3_longinus', at:[10, 14], mode:'idle', dir:'down', speed:0, days:[4],
          lines:['(목판에 숫자를 적는다. 고개를 들지 않는다)'] },
        { id:'pharisee4', name:'바리새인', char:'g16_pharisee', at:[12, 12], mode:'idle', dir:'up', speed:0, days:[4],
          lines:['(못마땅한 얼굴로 무리를 본다)'] },
        /* 외치는 무리 — 잠잠케 하기의 상대. hushed 가 서면 그 사람만 그칩니다 (main.js 의 무리 박자) */
        { id:'crowd4a', name:'외치는 사람', char:'g29_pilgrim_father', at:[12, 8], mode:'idle', dir:'right', speed:0, days:[4], crowd:true,
          lines:['호산나! 찬송하리로다 주의 이름으로 오시는 이여!'] },
        { id:'crowd4b', name:'외치는 사람', char:'g30_pilgrim_mother', at:[12, 10], mode:'idle', dir:'right', speed:0, days:[4], crowd:true,
          lines:['호산나!'] },
        { id:'crowd4c', name:'외치는 사람', char:'g08_boy', at:[16, 8], mode:'idle', dir:'left', speed:0, days:[4], crowd:true,
          lines:['호산나 다윗의 자손이여!'] },
        { id:'crowd4d', name:'외치는 사람', char:'g31_traveler', at:[16, 10], mode:'idle', dir:'left', speed:0, days:[4], crowd:true,
          lines:['호산나!'] },
        /* 나귀 탄 사람 — 가지를 받고 나면(n4branch) 문루에서 내려와 문 앞에 섭니다.
           바리새인들의 청과 대답이 끝나면(n4stones) 다른 사람(rider4b)이 그 자리에서 성 안으로 걸어 들어갑니다.
           나귀는 탄 사람을 따라 걷습니다(lead) — 길 끝에서 함께 자리를 뜨도록 with 로 묶지 않습니다 */
        { id:'rider4a', name:'넷째 줄', char:'b01_jesus', at:[14, 5], mode:'march', dir:'down', speed:16, firm:true,
          path:[[14, 5], [14, 11]], goAfter:'n4branch', goneAfter:'n4stones', days:[4],
          lines:['(무리 사이로 천천히 나아간다)'] },
        { id:'donkey4a', name:'나귀', sprite:'x15_donkey', at:[13, 6], mode:'march', dir:'down', speed:16, firm:true,
          path:[[13, 6], [13, 12]], lead:'rider4a', goneAfter:'n4stones', days:[4],
          lines:['히힝—'] },
        { id:'rider4b', name:'넷째 줄', char:'b01_jesus', at:[14, 11], mode:'march', dir:'down', speed:18, firm:true,
          path:[[14, 11], [14, 20]], after:'n4stones', vanish:true, days:[4],
          lines:['…'] },
        { id:'donkey4b', name:'나귀', sprite:'x15_donkey', at:[13, 12], mode:'march', dir:'down', speed:18, firm:true,
          path:[[13, 12], [13, 21]], after:'n4stones', lead:'rider4b', vanish:true, days:[4],
          lines:['히힝—'] },

        /* ══ 8일차 밤 — 성문을 나서는 무리 (요 18:3). 대장을 따라가는 동안만 걷습니다 (js/story.js 의 tail) ══ */
        { id:'captain8a', name:'경비대장', char:'g20_levite', at:[14, 13], mode:'march', dir:'up', speed:30, light:true,
          path:[[14, 13], [14, 6]], trigger:'tail', vanish:true, days:[8],
          lines:['따라와라. 횃불을 낮추지 마라.'] },
        { id:'judas8a', name:'앞장선 사내', char:'b16_judas_iscariot', at:[14, 12], mode:'march', dir:'up', speed:30,
          path:[[14, 12], [14, 5]], lead:'captain8a', vanish:true, days:[8],
          lines:['…'] },
        { id:'mob8a', name:'검을 든 사람', char:'g25_praetorium_guard', at:[13, 14], mode:'march', dir:'up', speed:30, light:true,
          path:[[13, 14], [13, 7]], lead:'captain8a', vanish:true, days:[8],
          lines:['…'] },
        { id:'mob8b', name:'몽치를 든 사람', char:'g01_laborer', at:[15, 14], mode:'march', dir:'up', speed:30,
          path:[[15, 14], [15, 7]], lead:'captain8a', vanish:true, days:[8],
          lines:['…'] },

        /* ══ 9일차 — 병영 앞. 넘기면(n9handed) 총독이 나오고, 무리가 외치고(n9roar), 판결(n9sent) ══ */
        { id:'jesus9n', name:'넷째 줄', char:'b01_jesus', at:[25, 13], mode:'idle', dir:'left', speed:0, firm:true,
          days:[9], goneAfter:'n9handed',
          lines:['(묶인 손으로 서 있다)'] },
        { id:'longinus9', name:'목판 든 군인', char:'p3_longinus', at:[7, 10], mode:'idle', dir:'right', speed:0, days:[9],
          story:{ 9:{ say:[
            { w:'목판 든 군인', t:'대제사장 집에서 왔소? 이름.' },
            { w:'닛시', t:'나사렛 예수. 갈릴리 사람.' },
            { w:'—', t:'군인이 목판에 적는다. 고개를 들지 않는다.' },
            { w:'목판 든 군인', t:'인수, 한 명. 밧줄은 두고 가시오.' },
            { w:'—', t:'그들은 더럽힘을 받지 아니하고 유월절 잔치를 먹고자 하여 관정에 들어가지 아니하더라' },
            { w:'닛시', t:'(명부 넷째 줄 — 넘김. 문지방 밖에서 넘겼다. 우리는 안에 들어가지 않는다.)' }
          ], lines:['(목판에 적고 있다)'] } },
          lines:['(목판에 적고 있다)'] },
        { id:'pilate9n', name:'총독', char:'b17_pontius_pilate', at:[3, 10], mode:'idle', dir:'down', speed:0, firm:true,
          days:[9], after:'n9handed',
          lines:['(무리를 내려다본다)'] },
        { id:'jesus9p', name:'넷째 줄', char:'b01_jesus', at:[5, 10], mode:'idle', dir:'down', speed:0, firm:true,
          days:[9], after:'n9handed', goneAfter:'n9sent',
          lines:['(아무 말씀으로도 대답하지 않는다)'] },
        { id:'barabbas9n', name:'바라바', char:'b24_barabbas', at:[1, 10], mode:'idle', dir:'down', speed:0,
          days:[9], after:'n9handed', goneAfter:'n9sent',
          lines:['(묶인 손으로 무리를 본다)'] },
        { id:'captain9', name:'경비대장', char:'g20_levite', at:[11, 12], mode:'idle', dir:'left', speed:0, days:[9],
          lines:['넘겼으면 됐다. 이제부터는 무리다.'] },
        /* 아직 외치지 않는 무리 — 퍼뜨린 회차에는 이 셋에게 그 이름을 건넵니다 */
        { id:'q9a', name:'무리', char:'g29_pilgrim_father', at:[3, 13], mode:'idle', dir:'up', speed:0, days:[9], goneAfter:'n9roar',
          story:{ 9:{ say:[
            { w:'닛시', t:{ stirred: '해마다 한 사람을 놓아 주지 않소. 바라바를 달라 하시오.', else: '…' } },
            { w:'무리', t:{ stirred: '바라바? …그래, 바라바!', else: '총독이 한 사람을 놓아 준다지요? 해마다 그랬다던데.' } }
          ], lines:['…'] } },
          lines:['…'] },
        { id:'q9b', name:'무리', char:'g30_pilgrim_mother', at:[6, 13], mode:'idle', dir:'up', speed:0, days:[9], goneAfter:'n9roar',
          story:{ 9:{ say:[
            { w:'닛시', t:{ stirred: '바라바요. 그 이름을 외치시오.', else: '…' } },
            { w:'무리', t:{ stirred: '민란 때 그 바라바? 제사장들도 그러라 했다고?', else: '저 사람이 정말 왕이라 했다오?' } }
          ], lines:['…'] } },
          lines:['…'] },
        { id:'q9c', name:'무리', char:'g31_traveler', at:[9, 13], mode:'idle', dir:'up', speed:0, days:[9], goneAfter:'n9roar',
          story:{ 9:{ say:[
            { w:'닛시', t:{ stirred: '바라바를 놓아 달라 하시오. 다들 그러고 있소.', else: '…' } },
            { w:'무리', t:{ stirred: '다들? …바라바!', else: '나는 구경 왔소.' } }
          ], lines:['…'] } },
          lines:['…'] },
        /* 외치는 무리 — 퍼뜨렸든 다물었든 그 이름은 이깁니다(눅 23:23). 판결이 나면(n9sent) 그칩니다 */
        { id:'r9a', name:'외치는 사람', char:'g29_pilgrim_father', at:[3, 13], mode:'idle', dir:'up', speed:0, days:[9], after:'n9roar', crowd:true, murmur:'바라바!', hush:'n9sent', lines:['바라바!'] },
        { id:'r9b', name:'외치는 사람', char:'g30_pilgrim_mother', at:[6, 13], mode:'idle', dir:'up', speed:0, days:[9], after:'n9roar', crowd:true, murmur:'바라바!', hush:'n9sent', lines:['바라바!'] },
        { id:'r9c', name:'외치는 사람', char:'g31_traveler', at:[9, 13], mode:'idle', dir:'up', speed:0, days:[9], after:'n9roar', crowd:true, murmur:'바라바를!', hush:'n9sent', lines:['바라바!'] },
        { id:'r9d', name:'외치는 사람', char:'g01_laborer', at:[2, 12], mode:'idle', dir:'up', speed:0, days:[9], after:'n9roar', crowd:true, murmur:'바라바!', hush:'n9sent', lines:['바라바!'] },
        { id:'r9e', name:'외치는 사람', char:'g06_old_woman', at:[5, 12], mode:'idle', dir:'up', speed:0, days:[9], after:'n9roar', crowd:true, murmur:'바라바를 놓아 주소서!', hush:'n9sent', lines:['바라바!'] },
        { id:'r9f', name:'외치는 사람', char:'g03_fisherman', at:[8, 12], mode:'idle', dir:'up', speed:0, days:[9], after:'n9roar', crowd:true, murmur:'바라바!', hush:'n9sent', lines:['바라바!'] },

        /* ══ 10일차 — 병영 앞. 대제사장들이 총독에게 (마 27:62–65) ══ */
        { id:'pilate10', name:'총독', char:'b17_pontius_pilate', at:[3, 10], mode:'idle', dir:'right', speed:0, firm:true, days:[10],
          lines:['(귀찮다는 듯 손을 젓는다)'] },
        { id:'priest10', name:'대제사장', char:'b18_caiaphas', at:[5, 10], mode:'idle', dir:'left', speed:0, days:[10],
          lines:['경비병, 듣고 있느냐.'] },
        { id:'pharisee10', name:'바리새인', char:'g16_pharisee', at:[5, 11], mode:'idle', dir:'left', speed:0, days:[10],
          lines:['사흘까지다.'] },

      ],

      temple: [
        /* ══ 4일차 해 질 녘 — 그 사람이 성전에 들어가 모든 것을 둘러보고 나갑니다 (막 11:11) ══ */
        { id:'captain4n', name:'경비대장', char:'g20_levite', at:[12, 3], mode:'idle', dir:'down', speed:0, days:[4], only:'night',
          lines:['문 셋을 잠가라. 오늘은 무리가 많았다.'] },
        { id:'jesus4n', name:'넷째 줄', char:'b01_jesus', at:[10, 13], mode:'march', dir:'right', speed:26, firm:true,
          path:[[10, 13], [19, 13], [19, 10], [14, 10], [15, 1]], goAfter:'n4dusk', vanish:true, days:[4], only:'night',
          lines:['(뜰을 둘러보고 있다)'] },

        /* ══ 5일차 — 경비대장 · 그 사람 · 좌판 주인 · 아이들 ══ */
        { id:'captain5', name:'경비대장', char:'g20_levite', at:[9, 12], mode:'idle', dir:'right', speed:0, days:[5],
          lines:['서 있어라. 무리가 보고 있다.', '(팔짱을 끼고 뜰을 본다)'] },
        /* 그 사람 — 초소의 자막 띠 둘째 줄(n5in)에 들어와 뜰에 남습니다 */
        { id:'jesus5', name:'넷째 줄', char:'b01_jesus', at:[15, 14], mode:'idle', dir:'down', speed:0, days:[5],
          after:'n5in', firm:true,
          lines:['(뜰을 둘러보고 있다)'] },
        /* 좌판 주인(아삽) — 상이 엎어지기 전과 뒤가 다른 사람처럼 */
        { id:'asaph5a', name:'좌판 주인', char:'p1_asaph', at:[18, 15], mode:'idle', dir:'down', speed:0, days:[5],
          goneAfter:'n5in',
          lines:['비둘기 사시오? 흠 없는 것만 들였소.', '(새장을 손질하고 있다)'] },
        { id:'asaph5', name:'좌판 주인', char:'p1_asaph', at:[18, 15], mode:'idle', dir:'left', speed:0, days:[5],
          after:'n5in',
          story:{ 5:{ say:[
            { w:'좌판 주인', t:'경비! 경비 양반! 저 사람을 왜 안 막았소?' },
            { w:'좌판 주인', t:'비둘기 열둘 중에 셋 남았소. 의자는 부러졌고.' },
            { w:'닛시',     t:'…대장이 서 있으라 했소.' },
            { w:'좌판 주인', t:'서 있으라? 성전 경비가 성전에서 서 있기만 하면 누가 성전을 지키오?' },
            { w:'—',        t:'좌판 주인이 혀를 차며 흩어진 깃털을 줍는다.' }
          ], lines:['비둘기 열둘 중에 셋. 장부에 뭐라고 적나.'] } },
          lines:['…'] },
        /* 아이들 — 좌판 주인과 이야기를 나눈 뒤(n5kids) 그 사람 곁에 모여 외칩니다. 다 듣고 나면(n5quiet) 그칩니다 */
        { id:'joel5', name:'어제 그 아이', char:'p0_joel', at:[16, 12], mode:'idle', dir:'down', speed:0, days:[5],
          after:'n5kids',
          lines:['호산나가 무슨 뜻인지 이제 나는 알아요.'] },
        { id:'kid5a', name:'아이', char:'g08_boy', at:[17, 12], mode:'idle', dir:'down', speed:0, days:[5],
          after:'n5kids', crowd:true, murmur:'호산나!', hush:'n5quiet',
          lines:['호산나!'] },
        { id:'kid5b', name:'아이', char:'g09_girl', at:[14, 12], mode:'idle', dir:'down', speed:0, days:[5],
          after:'n5kids', crowd:true, murmur:'다윗의 자손이여!', hush:'n5quiet',
          lines:['호산나!'] },

        /* ══ 8일차 밤 — 대제사장 집 뜰. 장면 넘김(n8in)으로 들어오면 그 사람이 문 앞에 서 있습니다 ══ */
        { id:'annas8', name:'대제사장', char:'b19_annas', at:[22, 16], mode:'idle', dir:'down', speed:0, firm:true,
          days:[8], goneAfter:'n8hit',
          lines:['(묶인 사람을 내려다본다)'] },
        { id:'jesus8t', name:'넷째 줄', char:'b01_jesus', at:[22, 17], mode:'idle', dir:'up', speed:0, firm:true,
          days:[8], after:'n8in', goneAfter:'n8hit',
          lines:['(묶인 채 서 있다)'] },
        { id:'officer8', name:'아랫사람', char:'g25_praetorium_guard', at:[24, 17], mode:'idle', dir:'left', speed:0, days:[8],
          lines:['밤이 길겠소.'] },
        /* 숯불 — 피우기 전에는 어둡고(light:'n8fire'), 피우면 낯선 사람이 와서 불을 쬡니다 */
        { id:'fire8n', name:'숯불 자리', sprite:'x07_campfire', at:[20, 18], mode:'idle', dir:'down', speed:0, firm:true,
          days:[8], light:'n8fire',
          act:{ label:'숯불을 피운다', mark:'n8fire', say:'불이 붙는다. 추운 밤이다.' },
          lines:['(숯이 쌓여 있다)'] },
        { id:'peter8', name:'불 쬐는 사람', char:'b05_peter', at:[21, 18], mode:'idle', dir:'left', speed:0,
          days:[8], after:'n8fire',
          story:{ 8:{ say:[
            { w:'불 쬐는 사람', t:'…불이 좋군요.' },
            { w:'닛시', t:'(갈릴리 말씨다. 동산에서 칼을 휘두른 자와 키가 비슷하다.)' },
            { w:'—', t:'그 사람이 얼굴을 불 쪽으로 돌린다.' }
          ], lines:['(손을 불에 쬐고 있다)'] } },
          lines:['(손을 불에 쬐고 있다)'] },

        /* ══ 9일차 — 성전 뜰. 제6시의 어둠 속, 손이 떨리는 레위인 ══ */
        { id:'levite9', name:'레위인', char:'g19_temple_priest', at:[14, 8], mode:'idle', dir:'down', speed:0, days:[9],
          lines:['(떨리는 손으로 심지를 만지작거린다)'] },

        /* ══ 11일차 — 대제사장들 (마 28:11–15) ══ */
        { id:'priests11', name:'대제사장', char:'b18_caiaphas', at:[22, 16], mode:'idle', dir:'down', speed:0, firm:true, days:[11],
          story:{ 11:{ say:[
            { w:'닛시', t:'돌이 굴려져 있었습니다. 무덤은 비었습니다.' },
            { w:'—', t:'그들이 장로들과 함께 모여 의논하고 군인들에게 돈을 많이 주며' },
            { w:'대제사장', t:'너희는 말하기를 그의 제자들이 밤에 와서 우리가 잘 때에 그를 도둑질하여 갔다 하라' },
            { w:'대제사장', t:'만일 이 말이 총독에게 들리면 우리가 권하여 너희로 근심하지 않게 하리라' }
          ], lines:['가르친 대로 하라.'] } },
          lines:['…'] },
        { id:'elder11', name:'장로', char:'g27_sanhedrin_member', at:[23, 17], mode:'idle', dir:'left', speed:0, days:[11],
          lines:['(은전 주머니를 만지작거린다)'] },
        /* 세 사람 (tell) — 은전을 받았는가(bribed)에 따라 말이 갈립니다. 대제사장들을 만난 뒤에(n11paid) 뜰에 섭니다 */
        { id:'asaph11', name:'좌판 주인', char:'p1_asaph', at:[18, 15], mode:'idle', dir:'left', speed:0, days:[11], after:'n11paid',
          story:{ 11:{ say:[
            { w:'닛시', t:{ bribed: '…제자들이 밤에 와서 훔쳐 갔소. 우리가 잘 때에.', else: '무덤이 비었소. 돌이 굴려져 있었소. 나는 그 앞에 있었소.' } },
            { w:'좌판 주인', t:{ bribed: '경비 양반, 그 말 누가 가르쳐 줬소? 장부를 속일 때 내 얼굴이 꼭 그렇소.',
                                   else: '…새벽에 무덤 쪽에서 여자들이 뛰어나왔소. 떨기만 하고 아무 말도 못 하더이다.' } }
          ], lines:['(먼 데를 보고 있다)'] } },
          lines:['…'] },
        { id:'longinus11', name:'목판 든 군인', char:'p3_longinus', at:[13, 3], mode:'idle', dir:'down', speed:0, days:[11], after:'n11paid',
          story:{ 11:{ say:[
            { w:'닛시', t:{ bribed: '제자들이 밤에 와서 훔쳐 갔소. 우리가 잘 때에.', else: '돌이 굴려져 있었소. 무덤은 비었소. 나는 그 앞에 있었소.' } },
            { w:'목판 든 군인', t:{ bribed: '잘 때에 봤다? (목판에 적는다) «경비, 잠들었다고 진술.»',
                                  else: '(목판에 적는다) «경비 진술 — 무덤 빔. 본 대로.» …본 것만 적소.' } }
          ], lines:['(목판에 적고 있다)'] } },
          lines:['…'] },
        { id:'joel11', name:'가지 든 아이', char:'p0_joel', at:[16, 12], mode:'idle', dir:'down', speed:0, days:[11], after:'n11paid',
          story:{ 11:{ say:[
            { w:'닛시', t:{ bribed: '제자들이 밤에 와서 훔쳐 갔다. 우리가 잘 때에.', else: '무덤이 비었다. 돌이 굴려져 있었다. 나는 거기 있었다.' } },
            { w:'아이', t:{ bribed: '아저씨, 자고 있었는데 어떻게 봤어요?', else: '그 사람이요? 나귀 타고 온 사람?' } },
            { w:'닛시', t:{ bribed: '…', else: '…그래. 그 사람.' } },
            { w:'아이', t:{ bribed: '(아이가 고개를 갸웃한다. 마른 종려 가지를 쥐고 있다)', else: '그럼 호산나네요. 이제 구원하소서 — 아저씨가 가르쳐 줬잖아요.' } }
          ], lines:['(마른 종려 가지를 쥐고 있다)'] } },
          lines:['…'] }
      ],

      grove: [
        /* ══ 8일차 밤 — 올리브 뜰. 두 번째 구간의 대장(tail), 그리고 그 사람 (요 18:4–12) ══ */
        { id:'captain8b', name:'경비대장', char:'g20_levite', at:[15, 6], mode:'march', dir:'down', speed:30, light:true,
          path:[[15, 6], [15, 9]], trigger:'tail', days:[8],
          lines:['…'] },
        { id:'judas8b', name:'앞장선 사내', char:'b16_judas_iscariot', at:[17, 7], mode:'march', dir:'down', speed:30,
          path:[[17, 7], [17, 9]], lead:'captain8b', days:[8], goneAfter:'n8fled',
          lines:['…'] },
        { id:'mob8c', name:'검을 든 사람', char:'g25_praetorium_guard', at:[14, 7], mode:'march', dir:'down', speed:30, light:true,
          path:[[14, 7], [14, 10]], lead:'captain8b', days:[8],
          lines:['…'] },
        { id:'jesus8n', name:'넷째 줄', char:'b01_jesus', at:[16, 10], mode:'idle', dir:'up', speed:0, firm:true, days:[8],
          act:{ label:'결박한다', mark:'n8bound', say:'밧줄을 감는다. 손목이 따뜻하다. 그는 손을 빼지 않는다.' },
          lines:['…'] },
        { id:'peter8g', name:'칼 든 사람', char:'b05_peter', at:[17, 11], mode:'idle', dir:'left', speed:0, days:[8], goneAfter:'n8fled',
          lines:['(칼자루를 쥐고 있다)'] },
        { id:'malchus8', name:'대제사장의 종', char:'g01_laborer', at:[15, 11], mode:'idle', dir:'right', speed:0, days:[8], goneAfter:'n8fled',
          lines:['(귀를 감싸 쥔다. 피가 멎어 있다)'] },

        /* ══ 10일차 — 무덤. 돌(봉함) · 모닥불 둘 · 로마 병사 둘 ══ */
        { id:'stone10', name:'무덤 돌', sprite:'n07_boulder', at:[2, 5], mode:'idle', dir:'down', speed:0, firm:true,
          days:[10], goneAfter:'n10rolled',
          act:{ label:'봉한다', mark:'n10sealed', say:'끈을 돌과 바위에 건너 매고, 진흙을 눌러 인을 친다.' },
          lines:['(무덤 문을 막은 큰 돌이다)'] },
        { id:'stone10r', name:'굴려진 돌', sprite:'n07_boulder', at:[4, 3], mode:'idle', dir:'down', speed:0, firm:true,
          days:[10], after:'n10rolled',
          lines:['(무덤 문에서 비켜나 있다)'] },
        { id:'fire10a', name:'모닥불', sprite:'x07_campfire', at:[5, 3], mode:'idle', dir:'down', speed:0, firm:true,
          days:[10], only:'night', light:true, lightR:64,
          act:{ label:'불을 살린다', lightR:64, say:'마른 가지를 넣는다. 불이 다시 일어난다.' },
          lines:['(불이 탄다)'] },
        { id:'fire10b', name:'모닥불', sprite:'x07_campfire', at:[8, 4], mode:'idle', dir:'down', speed:0, firm:true,
          days:[10], only:'night', light:true, lightR:64,
          act:{ label:'불을 살린다', lightR:64, say:'마른 가지를 넣는다. 불이 다시 일어난다.' },
          lines:['(불이 탄다)'] },
        { id:'sold10a', name:'로마 병사', char:'g22_legionary', at:[7, 2], mode:'idle', dir:'down', speed:0, days:[10], only:'night',
          lines:['유대인 무덤을 로마 병사가 지키다니.'] },
        { id:'sold10b', name:'다른 병사', char:'g22_legionary', at:[9, 3], mode:'idle', dir:'left', speed:0, days:[10], only:'night',
          lines:['(창에 기대어 하품을 한다)'] },

        /* ══ 11일차 — 굴려진 돌 (마 28:2) ══ */
        { id:'stone11n', name:'굴려진 돌', sprite:'n07_boulder', at:[4, 3], mode:'idle', dir:'down', speed:0, firm:true, days:[11],
          lines:['(무덤 문에서 비켜나 있다)'] }
      ]
    }
  });

  /* ══════════════════════════════════════════
     잠잠케 하기 (hush) — 4일차, 이 이야기에만 있는 조작.
     외치는 사람 곁에서 SPACE 를 누르면 그 사람은 입을 다물지만(hushed), 그사이 다물게 했던 사람은 다시 외칩니다.
     이길 수 없는 판입니다 — 처음부터 그렇다고 한 줄 밝히고(how), t 초(기본 20)를 겪으면 끝.
       할 일 { goal:'hush', at, npcs, t, say0:[머리글, 한 줄] — 차례가 올 때 띄우는 쪽지 }
     ══════════════════════════════════════════ */
  const hush = { t: 0, told: false, n: 0, said: -9 };
  const crowdOf = s => (s.npcs || []).map(id => S.npcAt(s.at, id)).filter(n => n && !n.off);
  S.goal('hush', {
    met: s => hush.t >= (s.t || 20),
    prog: () => 0,
    targets: s => crowdOf(s).filter(n => !n.hushed).map(n => ({ map: s.at, npc: n.id }))
  });
  /* 처음 하는 사람에게 — 외치는 사람 곁에서는 «말 걸기» 가 아니라 «조용히 하시오» */
  S.coach(SP => {
    const s = Q.step(), g = NS.Game;
    if (!s || s.goal !== 'hush' || !g || g.map() !== s.at) return null;
    return crowdOf(s).some(n => g.distTo(n) < 46) ? `${SP} — «조용히 하시오» (하나를 다물게 하면 다른 하나가 다시 외칩니다)` : null;
  });
  const SHH = ['쉿 — 조용히 하시오.', '그만 외치시오!', '…저쪽이 또 외친다.', '이쪽을 다물게 하면 저쪽이 연다.'];
  function hushTick(dt, free) {
    const s = Q.step(), g = NS.Game;
    if (!s || s.goal !== 'hush' || !g || g.map() !== s.at || !free) return;
    if (!hush.told) { hush.told = true; if (s.say0) g.toast(s.say0[0], s.say0[1]); }
    hush.t += dt;
  }
  function hushPress() {
    const s = Q.step(), g = NS.Game;
    if (!s || s.goal !== 'hush' || !g || g.map() !== s.at) return false;
    let best = null, bd = 46;
    for (const n of crowdOf(s)) { const d = g.distTo(n); if (d < bd) { bd = d; best = n; } }
    if (!best) return false;
    for (const n of crowdOf(s)) { S.touch(n); n.hushed = false; }
    best.hushed = true;
    /* 쪽지는 5초에 한 번 — 누를 때마다 줄을 세우면 판이 끝난 뒤에도 «쉿» 이 다음 할 일까지 따라옵니다 */
    if (hush.t - hush.said >= 5) { hush.said = hush.t; g.toast(null, SHH[hush.n++ % SHH.length]); }
    Q.rec('hush', 1);
    return true;
  }

  /* ══════════════════════════════════════════
     사위는 모닥불 (burn) — 10일차 밤 경비. burn 을 단 할 일이 떠 있는 동안 모닥불 둘의 불빛(lightR)이 줄어듭니다.
     길게 누르기(act 의 lightR)로 되살리고, 다 꺼져 가면 «꺼진 불» 이 기록(rec.dark)에 하나 붙습니다
     ══════════════════════════════════════════ */
  const FIRES = ['nitssi.fire10a', 'nitssi.fire10b'];
  const BURN = { rate: 2.2, min: 6, out: 14, full: 64 };
  function burnTick(dt) {
    const s = Q.step(), g = NS.Game;
    if (!s || !s.burn || !g) return;
    for (const id of FIRES) {
      const n = S.npcAt('grove', id);
      if (!n) continue;
      S.touch(n);
      n.lightR = Math.max(BURN.min, (n.lightR == null ? BURN.full : n.lightR) - BURN.rate * dt);
      if (n.lightR <= BURN.out && !n.outTold) {
        n.outTold = true;
        Q.rec('dark', 1);
        if (g.map() === 'grove') g.toast(null, '불 하나가 꺼져 간다.');
      }
      if (n.lightR > BURN.out + 6) n.outTold = false;
    }
  }

  Q.sub(() => {
    hush.t = 0; hush.told = false; hush.n = 0; hush.said = -9;
    for (const id of FIRES) { const n = S.npcAt('grove', id); if (n) n.outTold = false; }
  });
  function wire() {
    const g = NS.Game;
    if (!g) return false;
    g.onAct(hushPress);
    g.onTick((dt, free) => { hushTick(dt, free); burnTick(dt); });
    return true;
  }
  if (!wire()) window.addEventListener('DOMContentLoaded', wire, { once: true });
})();
