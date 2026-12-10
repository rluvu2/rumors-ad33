/* ══════════════════════════════════════════
   quest.js — 하루 할 일 (낮 · 밤)

   플레이어가 «무엇을 해야 하는지» 늘 보이게 하는 곳입니다.
   ① 시작할 때 브리핑 카드 한 장 (며칠인지 · 누구인지 · 오늘 무엇을 하는지 · 조작)
   ② 게임 중에는 화면 왼쪽 위에 «지금 할 일» 이 늘 떠 있고
   ③ 하나 끝낼 때마다 그 띠가 잠깐 «✓ 끝냈다» 로 바뀌고(주인공의 혼잣말도 그 띠에) 다음 할 일로 넘어갑니다.
      성 안은 멈추지 않습니다 — 화면을 덮는 카드는 무거운 대목에만 씁니다 (heavy)
   ④ 해가 지면(6분) 낮 할 일은 그대로 닫히고 밤 할 일로 넘어갑니다
   ⑤ 하루가 끝나면(10분) 오늘의 장부 — 세겔 · 소문 · 끝낸 일 · 놓친 일 — 를 셈합니다

   하루 한 덩이의 모양
     n      몇 일차인가. 날짜와 요일은 js/clock.js 가 숫자로 셈합니다 (1일차 = 유월절 D-8 목요일)
     day    낮(6분)에 할 일 — 해가 지면 남은 것은 «놓친 일» 로 닫힙니다
     night  밤(4분)에 할 일 — 해가 진 뒤에 열립니다
     dusk   해가 질 때 주인공의 혼잣말 · end 하루를 닫는 말

   할 일 한 줄의 모양
     goal   'look'   물건을 n개 살펴보기 (obj 를 적으면 그 물건만)
            'talk'   사람에게 n번 말 걸기
            'talkTo' at 장소의 npc 에게 말 걸기
            'visit'  at 장소로 가기
            'rumor'  소문 수첩을 n자락까지 채우기
            'game'   작은 판(js/mini.js) 한 판을 끝내기 — game 에 판 이름
     at     목표 장소(js/map.js 의 MAPS 열쇠). 지금 장소와 다르면 «→ 어디로» 가 뜹니다
     npc    목표 인물(js/map.js 의 npcs id). 머리 위에 금색 표지가 붙습니다
     title  할 일 한 줄 · how 조작 안내 · way 길 안내 · say 끝냈을 때 주인공의 혼잣말
     card   true 면 끝냈을 때 화면을 덮는 카드 한 장으로 매듭짓습니다 (sets 를 단 일도 그렇습니다).
            적지 않으면 «할 일» 띠의 ✓ 와 혼잣말로만 지나갑니다
     lab    card 로 매듭지을 때 카드 맨 위 한 줄 (적지 않으면 «낮 할 일 3/8 완료»)

   새 인물의 하루를 넣으려면 PLANS 에 인물 id(js/cast.js)로 한 덩이 더하면 됩니다.

   여러 날짜리 회차(아삽)는 하루 덩이를 배열로 늘어놓습니다 — PLANS.asaph = [1일차, 4일차, 5일차, 6일차].
     start  그날 아침에 서 있는 장소 (없으면 js/cast.js 의 start)
     gap    그날로 넘어가기 전에 뜨는 쪽지 { lab, title, say } — 건너뛴 날들에 무슨 일이 있었는지
     final  마지막 날 장부 뒤에 뜨는 맺음 쪽지 { lab, title, say } — 하루짜리 회차도 장부 뒤에 이 쪽지로 맺습니다
     dayNote 브리핑 날짜 줄 끝에 붙는 한 마디 (다른 회차와 어떻게 이어지는지)
   장부를 덮으면 gap 쪽지 → 다음 날 브리핑으로 이어지고, 어디까지 왔는지는 브라우저에 남습니다
   (localStorage 'jr.story.<id>' = { at, heard, where, days } — 마지막 날을 마치면 { at:0, done:true, cleared:true, days }).
   cleared 는 한 번이라도 끝까지 갔다는 표시라 처음부터 다시 해도 남습니다 («✓ 마침 · 이어서 N일차»).
   days 는 적을 때의 날 수 — 나중에 날이 늘어나면 예전 저장을 어디에 이을지 이 값으로 셈합니다.
   인물 고르기의 «이어서 · N일차» 꼬리표가 이 값을 읽습니다.

   할 일 한 줄에 sets:'cleansed' 를 적으면 그 일을 끝낸 순간부터 «벌어진 일» 로 남습니다.
   해가 져서 놓친 일도 마찬가지입니다 — 그 일은 성 안에서 이미 벌어졌으니까요(이어서 열었을 때와 같은 세상).
   mark:'stall' 은 같은 표시를 카드 없이 남깁니다 — 다음 장면의 사람을 «그 일 뒤에» 세울 때 씁니다(after).
   js/dialogue.js 의 소문(flag)과 js/map.js 의 사람(after · goneAfter)이 이 값을 봅니다.
   'game' 할 일에 until:'cleansed' 를 적으면 그 일이 벌어진 뒤로는 좌판이 닫힙니다 (gameOpen).
   오늘 할 일에 그 판이 없는 날(요엘의 하루 · 짐승을 들이는 날)에는 좌판을 펼치지 않습니다.

   그 밖의 할 일 모양
     'see'    npc 곁까지 가기만 하면 끝 — 말을 걸 수 없는 사람(행렬 속 나귀 탄 사람)
     'learn'  소문 한 자락(rumor)을 듣기 — npcs 에 그 소문을 쥔 사람들을 적어 두면 ▼ 가 붙습니다
     'shout'  «호산나!» 를 n번 (요엘) — by 를 적으면 그 사람이 앞을 지날 때 끝납니다(waitHow 가 그동안의 안내)
   ══════════════════════════════════════════ */
(() => {
  'use strict';
  const NS = window.JR = window.JR || {};

  const PLANS = {
    /* ══════════════════════════════════════════
       1번 이야기 — 아삽 벤 요아스 · 성전 제물 상인 (여러 날)

       1일차(D-8 목) → [금 · 안식일] → 4일차(종려주일) → 5일차(성전 뜰이 뒤집힌 날) → 6일차(그 사람을 찾아간다)
       결말은 적지 않습니다(js/cast.js 의 ★). 6일차 장부에서 이야기가 잠시 멈춥니다 — 그다음 날들은 준비 중.
       예수의 말은 개역개정 마가복음 그대로만 씁니다 (막 11:17 · 12:15–17 · 12:43–44)
       ══════════════════════════════════════════ */
    asaph: [{
      n: 1, start: 'temple',                   // 1일차 = 유월절 D-8 · 목요일
      dayNote: '요엘의 종려주일 사흘 전',       // 요엘의 하루를 막 마치고 온 사람에게 — 사흘을 거슬러 올라간다
      who: '아삽 벤 요아스 · 34 · 성전 제물 상인',
      aim: '오늘은 성전 뜰과 시장을 돌며 소문을 모은다.',

      /* 왜 이 사람이 소문을 모으는가 — 인물의 목소리로.
         결말은 적지 않습니다(js/cast.js 의 ★). 지금 지고 있는 것만 적습니다 */
      role: '이방인의 뜰에서 제물을 파는 장사꾼. 아버지가 남긴 조합 빚 4,200 세겔이 내 몫이다.\n'
          + '값은 소문보다 늦게 움직인다 — 순례객이 몰린다는 말이 돌면 제물 값이 오르고,\n'
          + '성전이 시끄럽다는 말이 돌면 내린다. 그러니 남보다 먼저 들어야 한다.',

      /* 플레이어에게 «앞으로 무엇을 반복하게 되는가» 를 미리 알려 준다 */
      loop: '그래서 이 열이틀 동안 할 일은 대개 «사람에게 말을 거는 것» 입니다.\n'
          + '머리 위에 노란 « ! » 이 뜬 사람이 아직 못 들은 소문을 쥔 사람입니다 — 들은 것은 수첩(N)에 쌓입니다.',

      /* ── 낮 · 여섯 분 ── */
      day: [
        { goal:'look', obj:'x10_money_table', at:'temple',
          title:'환전 탁자를 살펴본다',
          how:'물건 바로 앞에 붙어 서서 SPACE (금색 표지가 붙어 있습니다)',
          way:'성전 뜰 아래쪽 좌판 줄',
          say:'성전세는 두로 은전으로만 받는다. 그 환전 수수료가 누구 몫인지는 다들 안다.' },

        { goal:'game', game:'blemish', obj:'x11_dove_cage', at:'temple',
          title:'좌판에 들일 제물을 흠 검사한다',
          how:'비둘기장 앞에서 SPACE — 다섯 마리. 그림에서 흠을 눈으로 찾고, 살펴보기 두 번으로 확인합니다',
          way:'환전 탁자 오른쪽 비둘기장',
          say:'흠 없는 것으로 드릴지니. 그 말대로면 이 성에 바칠 수 있는 건 몇 마리 안 된다.' },

        { goal:'talk', n:1, at:'temple',
          title:'성전 뜰에서 누구에게든 말을 건다',
          how:'사람 앞에 서면 머리 위에 말풍선이 뜹니다 — 그때 SPACE',
          way:'뜰 안 아무나 — 서기관 · 순례자 · 성전 경비',
          say:'말은 공짜다. 그래서 값보다 늘 먼저 움직인다.' },

        { goal:'rumor', n:3,
          title:'소문 세 자락을 듣는다',
          how:'머리 위에 노란 « ! » 이 뜬 사람에게 말을 걸면 그 사람이 아는 소문이 수첩에 붙습니다',
          say:'세 자락. 아직 값을 움직일 만큼은 아니다.' },

        { goal:'visit', at:'market',
          title:'시장 광장으로 나간다',
          how:'길 끝으로 걸어 들어가면 저절로 넘어갑니다',
          way:'성전 뜰 위쪽 끝 길',
          say:'여기서 값이 정해진다. 성전이 아니라.' },

        { goal:'talkTo', at:'market', npc:'changer',
          title:'시장의 환전상을 만난다',
          how:'머리 위에 금색 표지가 붙은 사람입니다',
          way:'시장 광장 한가운데 탁자',
          say:'그 선생 있는 곳을 대라는 명령이라. 사람 하나에도 값이 매겨지는 철이다.' },

        { goal:'talkTo', at:'gate', npc:'gatekeep',
          title:'성문 문지기에게 총독 소식을 묻는다',
          how:'머리 위에 금색 표지가 붙은 사람입니다',
          way:'시장 서쪽 → 하부 도시 골목 → 골목 위쪽 끝이 성문',
          say:'총독이 올라왔다. 병력이 늘면 값도 오른다. 늘 그랬다.' },

        { goal:'rumor', n:7,
          title:'해 지기 전에 소문 일곱 자락을 모은다',
          how:'아직 못 들은 소문을 쥔 사람은 « ! » 로 표시됩니다',
          say:'일곱. 이제 무언가 그려진다. 값이 어느 쪽으로 기우는지.' }
      ],

      /* ── 밤 · 네 분 ── */
      night: [
        { goal:'visit', at:'market',
          title:'파장한 시장을 지나간다',
          how:'밤에는 좌판이 걷히고 사람이 바뀝니다',
          way:'성전 뜰 위쪽 끝 길 → 시장 광장',
          say:'낮에 값을 부르던 자리에 아무도 없다. 값은 이런 데서 조용히 정해진다.' },

        { goal:'talkTo', at:'market', npc:'sweeper',
          title:'파장 청소꾼에게 오늘 값을 묻는다',
          how:'밤에만 나와 있는 사람입니다 — 금색 표지를 따라가세요',
          way:'낮에 천 장수가 앉던 좌판 자리',
          say:'쓸어 담은 지푸라기 값까지 안다. 하루 장사가 어땠는지는 이 사람이 제일 잘 안다.' },

        { goal:'talkTo', at:'roof', npc:'host2',
          title:'다락방 주인에게 방값을 묻는다',
          how:'골목의 다세대 주택 앞에서 SPACE — 공용 계단이 옥상으로 이어집니다',
          way:'시장 서쪽 → 하부 도시 골목 위쪽 다세대 주택',
          say:'방값이 두 배. 성이 몇 배로 부푼 것이다. 값은 사람 수를 먼저 따라간다.' },

        { goal:'visit', at:'grove',
          title:'성 밖 올리브 뜰까지 나가 본다',
          how:'성문 문루 아래 돌계단으로 걸어 들어가면 문 밖 — 올리브 뜰입니다',
          way:'골목 위쪽 끝 → 성문 → 문루',
          say:'밤마다 사람이 모인다는 곳. 장부에 적어 둘 만하다.' },

        { goal:'talkTo', at:'grove', npc:'torch',
          title:'횃불 든 사내에게 말을 건다',
          how:'불빛 가까이 가야 보입니다 — 밤에는 등불 둘레만 밝습니다',
          way:'올리브 뜰 동쪽, 불빛이 어른거리는 자리',
          say:'기드론 건너에서 밤을 새운다. 무리가 커지면 성이 조용할 리 없다.' },

        { goal:'rumor', n:10,
          title:'수첩을 다 채운다 — 열 자락',
          how:'밤에는 낮에 없던 사람이 나옵니다. 등불 있는 곳을 훑으세요',
          say:'열. 값이 어디로 갈지 이제 셈이 선다. 그리고 그 갈릴리 선생 — 올라올까, 안 올까.' }
      ],

      dusk: '해가 진다. 좌판을 걷을 때다.',
      end: {
        title: '첫날의 장부를 덮는다',
        say: '값은 아직 그대로다. 소문만 앞서 간다.'
      }
    },

    /* ── 4일차 · 니산월 9일 · 종려주일 (D-5 일) — 요엘의 하루와 같은 날, 같은 성문 ──
       요엘이 가지를 내밀던 그 장면을 이번에는 반대편에서 봅니다 */
    {
      n: 4, start: 'gate',
      gap: { lab: '2일차 금요일 · 3일차 안식일', title: '이틀이 지나간다',
             say: '금요일, 값은 제자리였다.\n안식일, 좌판도 쉬고 장부도 쉬었다.\n'
                + '그 사이 소문 하나가 성을 돌았다 — 그 갈릴리 선생이 베다니에 와 있다고.' },
      who: '아삽 벤 요아스 · 34 · 성전 제물 상인',
      aim: '대목 전날. 성 밖에서 짐승을 들여 좌판을 채운다.',
      role: '내일은 니산월 열흘 — 집집마다 유월절 어린양을 고르는 날이다.\n'
          + '오늘 들인 짐승이 내일의 값이 된다. 성문이 막히면 대목도 막힌다.',
      route: [
        ['성문',        '몰이꾼에게서 짐승을 넘겨받는다'],
        ['성문',        '가지를 든 아이'],
        ['대로',        '길이 막혔다 — 무슨 행렬인가'],
        ['성전 뜰 · 밤', '짐승을 들이고 그날 일을 듣는다']
      ],
      stall: '— 짐승을 들이는 날',
      day: [
        { goal:'talkTo', at:'gate', npc:'drover', mark:'drove',   // 아이는 짐승을 넘겨받은 뒤에 길을 막습니다
          title:'성문 안쪽 몰이꾼에게서 짐승을 넘겨받는다',
          how:'금색 ▼ 가 붙은 양 떼 몰이꾼 앞에서 SPACE',
          way:'성문 안쪽 오른편, 양 떼 곁',
          say:'어린양 열둘, 비둘기 두 장. 내일이면 값이 두 배다.' },

        { goal:'talkTo', at:'gate', npc:'joelkid', sets:'kidran',
          title:'가지를 든 아이가 길을 막는다',
          how:'금색 ▼ 아이 앞에서 SPACE',
          way:'성문 한가운데',
          say:'종려 가지를 내밀었다. 짐승이 놀라서 쫓아 보냈다. 저 애는 왜 저렇게 신이 났을까.' },

        { goal:'visit', at:'market',
          title:'대로가 막혔다 — 무슨 일인지 보러 간다',
          how:'성문 아래 골목으로 내려가 오른쪽 끝까지 가면 대로입니다',
          way:'금색 «→» 표지를 따라가세요',
          say:'사람이 길을 메웠다. 짐승을 끌고는 한 발짝도 못 간다.' },

        { goal:'talkTo', at:'market', npc:'oldman4',
          title:'앞줄의 노인에게 누가 오는지 묻는다',
          how:'금색 ▼ 노인 앞에서 SPACE — 사람 사이는 비집고 지나가면 됩니다',
          way:'앞줄 한가운데',
          say:'나사렛 예수. 처음 듣는 이름은 아니다 — 베다니 일로 성이 떠들썩했으니.' },

        { goal:'see', at:'market', npc:'jesus', near: 212,   // 행렬은 7·8줄 — 앞줄 뒤(13줄)에서도 닿게
          title:'행렬을 지켜본다 — 나귀 탄 사람',
          how:'앞줄에 서서 나귀 탄 사람이 가까이 지나가기를 기다리세요',
          way:'대로 위쪽 길을 왼쪽에서 오른쪽으로 지나갑니다',
          say:'왕처럼 들어오는데, 나귀다. 값으로 치면 짐수레 한 대만도 못한 행렬이다.' },

        { goal:'rumor', n:2,
          title:'저 사람에 대해 소문 두 자락을 듣는다',
          how:'머리 위에 노란 « ! » 이 뜬 사람에게 말을 거세요 — 대로와 성문에 있습니다',
          say:'겉옷을 길에 깔았단다. 왕을 맞듯이. 그런데 병사들은 그냥 두었다.' }
      ],
      night: [
        { goal:'visit', at:'temple',
          title:'짐승을 성전 뜰 좌판으로 들인다',
          how:'대로 아래쪽 끝 길로 내려가면 성전 뜰입니다',
          way:'대로 → 성전 뜰',
          say:'좌판은 그대로다. 내일 아침이면 줄이 설 것이다.' },

        { goal:'talkTo', at:'temple', npc:'lamplit',
          title:'밤 당번 레위인에게 오늘 뜰에 무슨 일이 있었는지 묻는다',
          how:'금색 ▼ 레위인 앞에서 SPACE',
          way:'뜰 가운데 등불 곁',
          say:'그 사람이 해 질 녘에 뜰에 들어와 다 둘러보고 나갔단다. 아무것도 사지 않고, 아무 말도 없이.' }
      ],
      dusk: '해가 진다. 성 밖으로 나가는 무리가 보인다 — 베다니 쪽이다.',
      end: {
        title: '종려주일의 장부를 덮는다',
        say: '짐승은 다 들였다. 내일은 니산월 열흘, 어린양을 고르는 날이다.'
      }
    },

    /* ── 5일차 · 니산월 10일 (D-4 월) — 성전 뜰이 뒤집힌 날 (막 11:15–19) ──
       아삽의 비둘기 의자가 엎어집니다. 이름과 원한 — 장부 맨 끝 줄에 이름 하나 */
    {
      n: 5, start: 'temple',
      gap: { lab: '하룻밤', title: '니산월 열흘 아침',
             say: '어린양을 고르는 날. 집집마다 흠 없는 한 마리를 골라 나흘을 둔다.\n'
                + '성전 뜰 문이 열리기 전부터 줄이 섰다.' },
      who: '아삽 벤 요아스 · 34 · 성전 제물 상인',
      aim: '대목 중의 대목 — 좌판을 열고 흠 없는 것만 판다.',
      role: '오늘 하루 팔리는 것이 이 명절 장사의 절반이다.\n'
          + '흠을 잘못 보면 제사장이 퇴짜를 놓고, 퇴짜는 곧 손해다.',
      route: [
        ['성전 뜰', '좌판을 연다 — 흠 검사'],
        ['성전 뜰', '뜰 한가운데가 술렁인다'],
        ['성전 뜰', '남은 것을 센다 · 그 사람이 누구인지'],
        ['시장',    '조합 빚쟁이'],
        ['밤',      '성 밖으로 나가는 무리']
      ],
      lost: '비둘기 아홉 마리 · 의자 하나',
      day: [
        { goal:'game', game:'blemish', obj:'x11_dove_cage', at:'temple', mark:'stall', until:'cleansed',
          title:'좌판을 연다 — 줄 선 사람들에게 팔 제물을 흠 검사한다',
          how:'비둘기장 앞에서 SPACE — 다섯 마리. 그림에서 흠을 찾고, 살펴보기 두 번으로 확인합니다',
          way:'환전 탁자 오른쪽 비둘기장',
          say:'오늘은 줄이 길다. 값은 내가 부르는 대로다.' },

        { goal:'talkTo', at:'temple', npc:'jesus5', sets:'cleansed',
          title:'뜰 한가운데가 술렁인다 — 가 본다',
          how:'금색 ▼ 가 붙은 사람 앞에서 SPACE',
          way:'환전 탁자 앞',
          say:'탁자가 엎어졌다. 비둘기장이 넘어졌다. 내 의자도.' },

        { goal:'talkTo', at:'temple', npc:'tchanger',
          title:'은전을 줍는 환전상에게 간다',
          how:'금색 ▼ 환전상 앞에서 SPACE',
          way:'엎어진 환전 탁자 곁',
          say:'환전상은 은전을 다 주웠다. 나는 날아간 새를 주울 수 없다.' },

        { goal:'rumor', n:3,
          title:'그 사람이 누구인지 소문 세 자락을 듣는다',
          how:'« ! » 이 뜬 사람에게 말을 거세요 — 오늘은 다들 그 얘기뿐입니다',
          way:'성전 뜰 · 시장',
          say:'대제사장들도 그를 어쩌지 못한다. 무리가 그를 둘러싸고 있으니까.' },

        { goal:'talkTo', at:'market', npc:'collector',
          title:'조합 빚쟁이가 시장에서 기다린다',
          how:'금색 ▼ 빚쟁이 앞에서 SPACE',
          way:'성전 뜰 위쪽 끝 길 → 시장 광장',
          say:'명절이 끝나기 전에 사백 세겔. 장부 맨 끝 줄에 이름 하나를 적는다 — 값이 아니라 빚으로.' }
      ],
      night: [
        { goal:'talkTo', at:'temple', npc:'lamplit',
          title:'밤 당번 레위인에게 내일도 좌판을 펼 수 있는지 묻는다',
          how:'금색 ▼ 레위인 앞에서 SPACE',
          way:'성전 뜰 가운데 등불 곁',
          say:'좌판은 내일도 편다. 다만 그 사람이 또 오면.' },

        { goal:'visit', at:'grove',
          title:'성 밖으로 나가는 무리를 따라가 본다',
          how:'성문 문루 아래 돌계단으로 걸어 들어가면 문 밖 — 올리브 뜰입니다',
          way:'시장 서쪽 → 하부 도시 골목 → 성문 → 문루',
          say:'올리브 뜰 너머로 불빛이 몇 개. 저 중 하나가 그 사람일 것이다. 오늘은 여기까지만.' }
      ],
      dusk: '해가 진다. 뜰 바닥에는 아직 깃털이 굴러다닌다.',
      end: {
        title: '니산월 열흘의 장부',
        say: '손실이 장부 한 장을 넘어갔다. 맨 끝 줄에 이름 하나 — 나사렛 예수.'
      }
    },

    /* ── 6일차 · 니산월 11일 (D-3 화) — 그 사람을 찾아간다 (막 12:13–17, 41–44) ──
       밤이 없는 하루입니다. 시계는 기다려 주고(hold), 마지막 할 일이 이야기를 잠시 멈춥니다 */
    {
      n: 6, start: 'market',
      len: { day: 600, night: 0, dusk: 0, hold: true },
      gap: { lab: '하룻밤', title: '니산월 열하루 아침',
             say: '장부 맨 끝 줄의 이름을 다시 읽는다.\n오늘은 그 사람을 찾아간다. 따질 것이 있다.' },
      who: '아삽 벤 요아스 · 34 · 성전 제물 상인',
      aim: '그 사람을 찾아간다. 비둘기 아홉 마리와 의자 하나 — 따질 것이 있다.',
      role: '손해를 본 자리에 서서 값을 따지는 것이 장사꾼의 일이다.\n'
          + '그 사람이 어디 있는지는 소문이 안다 — 소문을 따라가면 그 사람이 있다.',
      route: [
        ['시장',          '그 사람이 어디 있는지 묻는다'],
        ['성전 뜰',       '무리 앞쪽 — 바리새인들의 물음'],
        ['헌금함 앞',     '과부의 두 렙돈'],
        ['헌금함 맞은편', '그 사람']
      ],
      stall: '— 좌판을 열지 않았다',
      day: [
        { goal:'learn', rumor:'r21', at:'market', npcs:['merchant', 'crier'],
          title:'그 사람이 오늘 어디 있는지 소문을 좇는다',
          how:'금색 ▼ 가 붙은 장사꾼들에게 말을 거세요 — 시장 사람들은 다 압니다',
          way:'시장 광장의 천 장수 · 호객꾼',
          say:'헌금함 맞은편. 성전 뜰 안쪽이다.' },

        { goal:'visit', at:'temple',
          title:'성전 뜰로 간다',
          how:'시장 아래쪽 끝 길로 내려가면 성전 뜰입니다',
          way:'금색 «→ 성전 뜰» 표지를 따라가세요',
          say:'뜰이 어제보다 붐빈다. 다들 한쪽을 보고 서 있다.' },

        { goal:'talkTo', at:'temple', npc:'pharisee6',
          title:'무리 앞쪽 — 바리새인들이 그에게 묻는다',
          how:'금색 ▼ 가 붙은 바리새인 앞에서 SPACE',
          way:'뜰 오른편, 사람들이 둘러선 자리',
          say:'그는 내 은전을 들어 보였다. 값을 묻지 않고, 누구의 얼굴이냐고 물었다.' },

        { goal:'talkTo', at:'temple', npc:'widow',
          title:'헌금함 앞의 과부',
          how:'금색 ▼ 가 붙은 사람 앞에서 SPACE',
          way:'뜰 오른쪽 끝, 헌금함 곁',
          say:'두 렙돈. 한 고드란트. 내 장부로는 비둘기 한 마리 값도 안 된다.' },

        { goal:'talkTo', at:'temple', npc:'jesus6',
          title:'그 사람에게 따지러 간다',
          how:'금색 ▼ 가 붙은 사람 앞에서 SPACE',
          way:'헌금함 맞은편',
          say:'따지러 왔는데, 셈을 놓쳤다.' }
      ],
      night: [],
      end: {
        title: '니산월 열하루의 장부',
        say: '장부를 편다. 오늘 날짜 밑에 적을 것이 없다.'
      },
      final: {
        lab: '니산월 11일 · 화요일',
        title: '이 값은 적을 수가 없다',
        say: '두 렙돈 — 생활비 전부.\n그 값을 적을 칸이 장부에 없다.\n\n'
           + '아삽 벤 요아스의 이야기는 여기서 잠시 멈춥니다.\n그다음 날들은 아직 준비 중입니다.'
      }
    }],

    /* ══════════════════════════════════════════
       0번 이야기 — 요엘 · 아홉 살 · 종려주일 하루 (튜토리얼)

       니산월 9일. 아삽의 4일차와 같은 날이고, 두 사람은 성문 앞에서 스칩니다.
       심부름 하나로 조작 여섯 가지를 가르칩니다 —
         이동·카메라 / 대화 / 채집 / 건네기 / 소문 노출 / 군중 속 이동

       동선은 되돌아오지 않는 한 줄입니다.
         집 → 골목 → 성문 → 성벽 밖 → 성문 → 골목 → 대로

       만나는 차례가 곧 인물 고르기 화면의 차례입니다(js/joel.js 의 SHEET).
       거절 → 무시 → 불가 → 받아줌 → 봄 으로 반응이 한 계단씩 좋아집니다.
       실패할 수 있는 구간은 하나도 없습니다 — 가지를 덜 꺾어도 하루는 그대로 굴러갑니다
       ══════════════════════════════════════════ */
    joel: {
      n: 4,                                  // 4일차 = 니산월 9일 · D-5 · 일요일(종려주일)
      /* 처음 하는 사람이 여는 하루인데 «4일차» 로 적으면 1~3일차를 건너뛴 줄 안다 —
         요엘의 하루는 일차 대신 그날의 이름으로 적습니다 (브리핑 · 오른쪽 위 시계) */
      dayName: '종려주일',
      /* 처음 하는 사람이 가장 먼저 보는 카드라 짧게 — 누구 · 무엇을 · 첫 할 일 · 두 열쇠만.
         «내 몫 · 하루의 흐름» 은 수첩(T)의 «오늘 할 일» 맨 위로 옮겨 둡니다 (openBrief · paintAbout) */
      brief: 'short',
      /* 이 하루에는 밤이 없습니다. 낮 열 분 하나로 끝납니다 (js/clock.js 의 begin).
         hold — 시계가 다 돌아도 하루를 닫지 않고, 마지막 «호산나» 까지 기다립니다 */
      len: { day: 600, night: 0, dusk: 0, hold: true },
      who: '요엘 · 9 · 하부 도시에 사는 아이',
      aim: '어머니 심부름 — 종려 가지를 다섯 개 꺾어 오고, 오는 길에 만나는 사람한테 나눠 준다.',

      role: '아홉 살. 직업도 없고 아는 것도 없다.\n'
          + '오늘 성 안이 왜 이렇게 시끄러운지 모르고, 어른들이 무슨 말을 하는지도 모른다.\n'
          + '아는 것은 어머니가 시킨 것 하나뿐이다 — 가지 다섯 개.',

      loop: '그래서 오늘 할 일은 대개 «걷고, 말을 걸고, 가지를 건네는 것» 입니다.\n'
          + '틀릴 수 있는 것이 하나도 없습니다. 가지를 덜 꺾어도, 누가 안 받아 줘도 하루는 그대로 갑니다.',

      /* 브리핑 카드의 «하루의 흐름» — 오늘 어디를 거쳐 무엇을 하는지 한눈에.
         할 일 한 줄 한 줄(day)보다 굵게, 장(章) 단위로 적습니다 */
      route: [
        ['집 (옥상)',   '어머니께 심부름을 듣는다'],
        ['성 밖',       '종려 가지 다섯 개를 꺾는다'],
        ['돌아오는 길', '만나는 사람에게 가지를 건넨다 — 수첩에 적힌다'],
        ['대로',        '행렬을 맞으며 «호산나» 를 외친다']
      ],

      /* ── 낮 · 열 분. 기획안 4절의 비트 시트 그대로입니다 ──
         (돌아오는 길의 만남은 장소마다 한 묶음입니다. 누구부터 만나든 괜찮고,
          수첩에는 언제나 1 → 6 차례로 적힙니다 — 사다리는 수첩과 엔딩에서 읽힙니다)

         골목의 수군거림은 할 일 한 줄이 아닙니다. 세 사람이 옥상 계단 → 성문 길목에 서 있어서
         성문으로 가는 길에 저절로 들립니다 (js/map.js 의 gossip · main.js 의 hearAround).
         «시스템이 있다는 사실조차 알려 주지 않는 첫 노출» 이라는 이 장면의 몫이 그래야 지켜집니다 —
         ▼ 를 달아 찾아다니게 하면 그 순간 할 일이 되어 버립니다. 셋을 다 들으면 혼잣말이 쪽지로 뜹니다.

         card:true — 무거운 대목이라 화면을 덮는 카드 한 장으로 매듭짓습니다 (성 밖에 처음 선 순간 ·
         그 사람이 지나가며 본 순간). 나머지 할 일은 «할 일» 띠와 쪽지로만 지나갑니다 (cheer) */
      day: [
        { goal:'talkTo', at:'roof', npc:'mother',
          title:'어머니께 심부름 이야기를 듣는다',
          how:'금색 ▼ 가 붙은 어머니 앞에 서서 SPACE — 대사를 넘길 때도 SPACE',
          way:'옥상. 바로 곁에 서 계신다',
          say:'가지 다섯 개. 오는 길에 나눠 주기.' },

        { goal:'visit', at:'grove', card:true,
          title:'성문을 지나 성 밖으로 나간다',
          how:'골목 위쪽 끝이 성문 — 문루 아래 돌계단으로 걸어 들어가면 문 밖입니다',
          way:'금색 «→ 성문» 표지를 따라가세요',
          say:'성 밖은 처음이다.' },

        { goal:'gather', n:5, at:'grove',
          title:'종려 가지를 다섯 개 꺾는다',
          how:'금색 ▼ 종려나무 앞에 서서 SPACE. 너무 높은 가지는 무언가를 던져서 떨어뜨려야 합니다',
          way:'올리브 뜰 아래쪽 왼편, 종려나무 세 그루',
          say:'다섯 개. 손에 다 안 잡힌다.' },

        /* ── 돌아오는 길 · 조우 사다리 ──
           손에 가지가 들어온 뒤에야 열립니다. 건넬 것이 있어야 건네는 장면이 되니까요.
           거절 → 야단 → 무시 → 불가 → 받아줌 으로 반응이 한 계단씩 좋아집니다 */
        { goal:'meetSet', at:'gate', npcs:['asaph', 'nitssi', 'longinus'],
          title:'성문 — 만나는 사람에게 가지를 건넨다',
          how:'금색 ▼ 가 붙은 사람 앞에서 SPACE. 누구부터 만나도 괜찮습니다',
          way:'성문 안쪽 세 사람 — 짐승 파는 사람 · 문 지키는 사람 · 글씨 쓰는 군인',
          say:'바쁘대. 뛰지 말래. 나를 안 봤다.\n가지는 한 사람만 받았다.' },

        { goal:'meetSet', at:'lower', npcs:['pguard', 'peter'],
          title:'골목 — 두 사람에게 가지를 건넨다',
          how:'금색 ▼ 가 붙은 사람 앞에서 SPACE. 창 든 병사 너머의 사람에게는 닿을 수 없습니다',
          way:'골목 오른쪽 위 행렬 앞 병사 · 골목 한가운데 덩치 큰 사람',
          say:'창 든 사람들이 못 가게 했다.\n큰 아저씨는 떨어뜨린 가지를 주워서 같이 흔들자고 했다.' },

        { goal:'visit', at:'market',
          title:'대로로 나가 앞줄을 잡는다',
          how:'사람 사이를 비집고 걸어 들어가면 됩니다 — 다들 비켜 줍니다',
          way:'골목 오른쪽 끝이 대로',
          say:'앞줄. 다 보인다.' },

        { goal:'talkTo', at:'market', npc:'hosanna',
          title:'옆에 선 노인에게 묻는다',
          how:'금색 ▼ 노인 앞에 서서 SPACE — 다들 뭐라고 외치는지 물어봅니다',
          way:'앞줄에 같이 서 있는 노인',
          say:'호산나. 구원해 달라는 말이래.' },

        { goal:'shout', n:6, at:'market', card:true, by:'jesus', lab:'니산월 9일 · 종려주일',
          title:'박자에 맞춰 «호산나!» 를 외친다',
          how:'화면 아래 두 고리가 겹치는 순간에 SPACE (H 도 됩니다)',
          waitHow:'행렬이 다가온다 — 나귀 탄 사람이 앞을 지날 때까지 함께 외친다 (그쪽으로 걸어가도 됩니다)',
          way:'빗나가도 잃는 것은 없습니다 — 세 번 빗나가면 사람들이 한 번 메워 줍니다',
          say:'지나가면서 나를 봤다. 진짜로 봤다.' }
      ],

      night: [],                             // 밤이 없는 하루입니다

      dusk: '',
      end: {
        title: '니산월 9일 · 종려주일',
        say: '엄마, 그 사람이 나 봤어.'
      }
    }
  };

  const Clock = () => NS.Clock;

  let plan = null;          // 지금 하루
  let ph = 'day';           // 'day' | 'night'
  let idx = 0;              // 몇 번째 할 일
  let prog = 0;             // 그 할 일의 진행 수
  let here = null;          // 지금 있는 장소
  let brief = false;        // 브리핑 카드가 떠 있나
  let over = false;         // 하루가 끝났나
  let pend = [];            // 아직 보여 주지 않은 카드 차례
  let now = null;           // 지금 떠 있는 카드 { kind, step }
  let cardT = 0;            // 저절로 넘어가기까지 남은 시간(초)
  /* 카드가 막 떴을 때는 손으로 못 닫습니다 — «호산나» 박자를 치던 SPACE, 대사를 넘기던 SPACE 가
     그대로 들어와 장부 · 맺음 쪽지 · 다음 날 브리핑을 읽기도 전에 지워 버리지 않게 (ARM_MS) */
  const ARM_MS = 700;
  let shownAt = 0;          // 지금 카드(또는 브리핑)가 뜬 때 (performance.now)
  const stamp = () => { shownAt = performance.now(); };
  const armed = () => performance.now() - shownAt >= ARM_MS;
  const stat = new Map();   // 할 일 → 'done' | 'miss'
  const talked = new Set(); // 오늘 말을 건 사람 (npc id)
  const flags = new Set();  // 이 회차에서 벌어진 일 (할 일의 sets)
  let castNow = null;       // 지금 누구의 회차인가
  let dayAt = 0;            // 여러 날짜리 회차에서 몇 번째 날인가 (PLANS 배열의 자리)
  let rumorBase = 0;        // 오늘 아침 수첩에 이미 있던 소문 수 — «오늘 들은 소문» 은 여기서부터 셉니다
  let hooks = {};           // main.js 가 거는 고리 { onDay, onFinish, onFlag }
  const purse = { coin: 0, games: 0 };   // 좌판에서 번 세겔
  let el = {};

  const rd = id => document.getElementById(id);
  const list = () => (plan ? (ph === 'night' ? plan.night : plan.day) : []);
  const step = () => { const L = list(); return idx < L.length ? L[idx] : null; };
  const rumors = () => (NS.Dialogue ? NS.Dialogue.count() : 0) - rumorBase;   // 오늘 들은 소문

  /* 여러 날짜리 회차 — 하루 덩이 배열. 하루짜리는 한 칸짜리 배열로 봅니다 */
  const daysOf = id => { const p = PLANS[id]; return Array.isArray(p) ? p : (p ? [p] : []); };
  /* 할 일이 남기는 «벌어진 일» — sets(카드로 매듭) 또는 mark(조용히) */
  const flagOf = s => (s && (s.sets || s.mark)) || null;
  function raise(f) {
    if (!f || flags.has(f)) return;
    flags.add(f);
    if (hooks.onFlag) hooks.onFlag(f);
  }
  const SAVE = id => 'jr.story.' + id;
  function loadSave(id) {
    try { return JSON.parse(localStorage.getItem(SAVE(id))) || null; } catch (e) { return null; }
  }
  function writeSave(id, v) {
    try { localStorage.setItem(SAVE(id), JSON.stringify(v)); } catch (e) { /* 못 적으면 처음부터 할 뿐 */ }
  }
  /* 이어서 할 날의 자리 — 다 마쳤으면 처음부터 */
  function resumeAt(id) {
    const L = daysOf(id);
    if (L.length < 2) return 0;
    const v = loadSave(id);
    return (v && !v.done) ? Math.max(0, Math.min(L.length - 1, v.at | 0)) : 0;
  }
  /* 인물 고르기의 꼬리표가 묻습니다 — 어디까지 왔나 { day, done } (처음이면 null) */
  function savedDay(id) {
    const L = daysOf(id);
    if (!L.length) return null;
    const v = loadSave(id);
    if (!v) return null;
    const cleared = !!(v.done || v.cleared);          // 한 번이라도 끝까지 갔나 — 다시 해도 남습니다
    const at = resumeAt(id);
    if (!v.done && at > 0) return { day: L[at].n, done: false, cleared };
    return cleared ? { day: L[L.length - 1].n, done: true, cleared } : null;
  }
  /* 이 회차를 열면 아침에 서 있을 장소 */
  function dayStart(id) {
    const L = daysOf(id);
    return L.length ? (L[resumeAt(id)].start || null) : null;
  }

  function init() {
    el = {
      goal: rd('goal'), no: rd('goalNo'), title: rd('goalTitle'),
      how: rd('goalHow'), way: rd('goalWay'),
      bag: rd('goalBag'), pips: rd('goalPips'), bagN: rd('goalBagN'),
      brief: rd('brief'), bDay: rd('briefDay'), bWho: rd('briefWho'),
      bAim: rd('briefAim'), bRole: rd('briefRole'), bLoop: rd('briefLoop'),
      bFirst: rd('briefFirst'), bClock: rd('briefClock'),
      bFlow: rd('briefFlow'), bRoute: rd('briefRoute'), bCols: rd('briefCols'),
      card: rd('questCard'), qLab: rd('qcDoneLab'), qT: rd('qcDoneT'), qS: rd('qcDoneS'),
      night: rd('nightCard'), ncS: rd('ncSay'), ncMiss: rd('ncMiss'),
      dayC: rd('dayCard'), dcLab: rd('dcLab'), dcT: rd('dcT'), dcS: rd('dcS'), dcL: rd('dcLedger'),
      list: rd('questList'), count: rd('questCount'),
      about: rd('questAbout'), aRole: rd('aboutRole'), aRoute: rd('aboutRoute'), aClock: rd('aboutClock'),
      bw: rd('betweenCard'), bwLab: rd('bwLab'), bwT: rd('bwT'), bwS: rd('bwS'), bwGo: rd('bwGo')
    };
    if (el.brief) el.brief.addEventListener('click', userCloseBrief);
    for (const k of CARDS)
      if (el[k]) el[k].addEventListener('click', userCloseCard);
  }
  const CARDS = ['card', 'night', 'dayC', 'bw'];     // 화면을 덮는 카드들 (index.html 의 .qcard)

  /* 인물을 고르고 게임이 열릴 때 — js/cast.js 의 id 로 하루를 집는다.
     여러 날짜리 회차는 남겨 둔 자리(이어서 할 날)부터 엽니다 */
  function begin(castId, mapId) {
    castNow = castId || null;
    const L = daysOf(castId);
    dayAt = resumeAt(castId);
    /* 건너온 날들에 벌어진 일은 이미 벌어진 것으로 — 이어서 열었을 때 소문·사람이 그날에 맞게 */
    flags.clear();
    for (let i = 0; i < dayAt; i++)
      for (const s of [...(L[i].day || []), ...(L[i].night || [])]) { const f = flagOf(s); if (f) flags.add(f); }
    if (NS.Dialogue && NS.Dialogue.reset) NS.Dialogue.reset();   // 새 회차 — 수첩을 비운다
    /* 이어서 열면 — 전날까지 수첩에 적어 둔 소문을 다시 펴 둡니다 */
    const v = dayAt > 0 ? loadSave(castId) : null;
    if (v && Array.isArray(v.heard) && NS.Dialogue)
      v.heard.filter(id => NS.Dialogue.RUMORS[id]).forEach(id => NS.Dialogue.learn(id, v.where && v.where[id]));
    beginDay(L[dayAt] || null, mapId);
  }

  /* 하루를 연다 — 첫날이든, 장부를 덮고 넘어온 다음 날이든 */
  function beginDay(p, mapId) {
    plan = p || null;
    ph = 'day'; idx = 0; prog = 0; here = mapId || null; sig = '';
    pend = []; now = null; cardT = 0; over = false;
    stat.clear(); talked.clear(); purse.coin = 0; purse.games = 0;
    joelDone = false; cheer = null; cheerT = 0;
    rumorBase = NS.Dialogue ? NS.Dialogue.count() : 0;
    if (!plan) { hideAll(); return; }
    if (Clock()) Clock().begin(plan.n, plan.len);   // len 을 적어 둔 하루는 마디 길이가 다릅니다
    if (NS.Dialogue && NS.Dialogue.renderNotes) NS.Dialogue.renderNotes();   // 수첩의 분모가 날마다 늘어난다
    buildList();
    paintAbout();
    openBrief();
    paint();
  }
  let joelDone = false;                             // 요엘의 엔딩을 이미 띄웠나

  /* ── 브리핑 카드 ──
     brief:'short' 인 하루(요엘 — 처음 하는 사람이 여는 하루)는 짧게 엽니다.
     누구 · 무엇을 · 첫 할 일 · 걷기와 SPACE 두 열쇠만 남기고(한글 80자 안팎),
     «내 몫 · 하루의 흐름 · 시계» 는 수첩의 «오늘 할 일» 맨 위로 옮겨 둡니다 (paintAbout).
     첫 걸음까지 읽을 것이 적어야 첫 걸음이 빨라집니다 */
  const dayLine = d => (d ? (plan.dayName ? `니산월 ${d.nisan}일 · ${plan.dayName} · 유월절 ${d.dtag}` : d.label)
                          : `${plan.n}일차`) + (plan.dayNote ? ` — ${plan.dayNote}` : '');
  function openBrief() {
    if (!el.brief || !plan) return;
    brief = true; stamp();
    const d = Clock() ? Clock().day() : null;
    el.brief.classList.toggle('is-short', plan.brief === 'short');
    el.bDay.textContent = dayLine(d);
    el.bWho.textContent = plan.who;
    el.bAim.textContent = plan.aim;
    if (el.bRole) el.bRole.textContent = plan.role || '';
    /* 하루의 흐름(route)이 있으면 그것이 «무엇을 반복하나» 를 대신합니다 — 같은 말을 두 번 읽히지 않게 */
    const route = plan.route || [];
    if (el.bLoop) el.bLoop.textContent = route.length ? '' : (plan.loop || '');
    if (el.bRoute) {
      el.bRoute.innerHTML = '';
      for (const [where, what] of route) {
        const li = document.createElement('li');
        const b = document.createElement('b'); b.textContent = where;
        const p = document.createElement('span'); p.textContent = what;
        li.append(b, p);
        el.bRoute.appendChild(li);
      }
      if (el.bFlow) el.bFlow.hidden = !route.length;
    }
    if (el.bCols) el.bCols.classList.toggle('is-one', !route.length);
    el.bFirst.textContent = plan.day.length ? plan.day[0].title : '—';
    if (el.bClock) el.bClock.textContent = clockNote();
    el.brief.classList.add('is-on');
  }
  /* 시계 한 줄 — 브리핑과 수첩의 «내 몫» 이 같이 씁니다 */
  function clockNote() {
    return (plan.len && plan.len.hold)
      ? '오늘은 해가 지지 않습니다. 할 일을 다 마칠 때까지 하루가 기다려 줍니다 — '
        + '서두를 것도, 틀릴 것도 없습니다.'
      : (plan.len && plan.len.night === 0)
      ? '오른쪽 위 도넛이 한 바퀴 차면 하루가 끝납니다. 오늘은 해가 지지 않습니다 — '
        + '틀릴 수 있는 것도, 놓쳐서 닫히는 일도 없습니다.'
      : '하루는 해가 있는 동안과 해가 진 뒤로 나뉩니다. 오른쪽 위 도넛이 한 바퀴 차면 하루가 끝납니다. '
        + '해가 지면 낮에 못 한 일은 그대로 닫힙니다.';
  }

  /* 수첩 «오늘 할 일» 맨 위의 접이식 칸 — 내 몫 · 하루의 흐름 · 시계.
     짧은 브리핑에서 뺀 것이 여기 남습니다. 긴 브리핑을 본 사람에게도 «다시 보기» 로 쓰입니다 */
  function paintAbout() {
    if (!el.about) return;
    const route = (plan && plan.route) || [];
    el.about.hidden = !plan || !(plan.role || route.length);
    if (el.about.hidden) return;
    el.about.open = false;
    el.aRole.textContent = [plan.role, route.length ? '' : plan.loop].filter(Boolean).join('\n');
    el.aRoute.innerHTML = '';
    for (const [where, what] of route) {
      const li = document.createElement('li');
      const b = document.createElement('b'); b.textContent = where;
      const p = document.createElement('span'); p.textContent = what;
      li.append(b, p);
      el.aRoute.appendChild(li);
    }
    el.aRoute.hidden = !route.length;
    el.aClock.textContent = clockNote();
  }
  function closeBrief() {
    if (!brief) return;
    brief = false;
    el.brief.classList.remove('is-on');
    check();                                   // 카드를 보는 동안 이미 채워진 게 있으면 바로 넘긴다
  }
  /* 손(SPACE · 탭)으로 닫을 때 — 막 뜬 카드는 ARM_MS 동안 닫히지 않습니다. 닫았으면 true */
  function userCloseBrief() {
    if (!brief || !armed()) return false;
    closeBrief();
    return true;
  }
  function userCloseCard() {
    if (!now || !armed()) return false;
    closeCard();
    return true;
  }

  /* ══════════════════════════════════════════
     알림 — main.js 가 무슨 일이 있었는지 알려 준다
     ══════════════════════════════════════════ */
  function on(kind, data) {
    if (kind === 'visit') here = data;
    /* 오늘 말을 건 사람은 모두 적어 둡니다 — 차례가 오기 전에 미리 만난 사람도
       그 차례가 되면 곧바로 «끝낸 일» 로 넘어갑니다 (같은 사람에게 두 번 말 걸게 하지 않기) */
    if (kind === 'talk' && data && data.id) talked.add(data.id);
    const s = step();
    if (!s || brief || over) { paint(); return; }

    if (kind === 'talk') {
      if (s.goal === 'talk') prog++;
      else if (s.goal === 'talkTo' && data && data.id === s.npc && here === s.at) prog = 1;
    } else if (kind === 'look') {
      if (s.goal === 'look' && (!s.obj || (data && data.a === s.obj))) prog++;
    } else if (kind === 'game') {
      if (s.goal === 'game' && (!s.game || data === s.game)) prog = 1;
    } else if (kind === 'visit') {
      if (s.goal === 'visit' && data === s.at) prog = 1;
    } else if (kind === 'see') {
      if (s.goal === 'see' && data === s.npc && here === s.at) prog = 1;
    }
    check();
  }

  /* 작은 판에서 번 세겔 — 하루 장부에 얹힌다 */
  function earn(res) {
    if (!res) return;
    purse.coin += res.coin || 0;
    purse.games++;
  }

  /* 루프마다 불립니다.
     busy — 대사창이 열려 있거나 장소를 넘어가는 중. 그동안은 카드를 띄우지 않고 기다립니다
            (대화 도중에 카드가 덮이면 하던 이야기를 못 읽으니까) */
  function tick(dt, busy) {
    if (now) {                                 // 카드가 떠 있는 동안은 판정을 멈춘다
      if (cardT > 0) { cardT -= dt; if (cardT <= 0) closeCard(); }
      return;
    }
    if (brief) return;
    /* «✓ 끝냈다» 띠 — 성 안은 그대로 돌고, 띠만 잠깐 머뭅니다. 대화·수첩을 보는 동안은 시계를 세지 않습니다 */
    if (cheer) { if (!busy) cheerT -= dt; if (cheerT <= 0) endCheer(); }
    if (!over) check();                        // 소문은 대사를 넘기는 사이에 늘어난다
    if (pend.length && !busy && !cheer) {
      if (pend[0].wait > 0) pend[0].wait -= dt;   // 그 사람이 멈춰 서서 보는 동안은 카드를 미룹니다
      else openCard(pend.shift());
    }
  }

  /* 이 할 일이 얼마나 찼나. 대개는 prog 가 세지만,
     소문과 요엘의 하루(가지·들은 말·외침)는 딴 곳에 쌓이므로 그쪽을 읽어 옵니다 */
  function progOf(s) {
    const J = NS.Joel;
    switch (s.goal) {
      case 'rumor':  return rumors();
      case 'gather': return J ? J.branches() : 0;      // 꺾은 종려 가지
      case 'hear':   return J ? J.heardCount() : 0;    // 골목에서 지나가며 들은 말
      case 'meet':   return J ? J.metCount() : 0;      // 수첩에 오른 사람
      case 'shout':  return J ? J.shoutCount() : 0;    // «호산나!»
      case 'meetSet': return (s.npcs || []).filter(id => talked.has(id)).length;   // 순서 없이 만나기
      case 'learn':  return (NS.Dialogue && NS.Dialogue.has(s.rumor)) ? 1 : 0;      // 소문 한 자락
      default:       return prog;
    }
  }

  function met(s) {
    if (!s) return false;
    switch (s.goal) {
      case 'gather': case 'hear': case 'meet':
        return progOf(s) >= (s.n || 1);
      /* 여섯 번을 채워도 그 사람이 앞을 지나야 끝납니다 — «지나가면서 나를 봤다» 가 화면에서 벌어지게 */
      case 'shout':  return progOf(s) >= (s.n || 1) && passing(s);
      case 'meetSet': return progOf(s) >= (s.n || (s.npcs || []).length);
      case 'learn':  return progOf(s) >= 1;
      case 'see':    return prog >= 1;
      case 'rumor':  return rumors() >= (s.n || 1);
      /* 이미 그 장소에 서 있으면 «가기» 는 끝난 것으로 봅니다 —
         해가 질 때 마침 그 장소에 있었다면 밖으로 나갔다 올 까닭이 없으니까 */
      case 'visit':  return prog >= 1 || here === s.at;
      case 'talkTo': return prog >= 1 || talked.has(s.npc);
      case 'game':   return prog >= 1;
      default:       return prog >= (s.n || 1);
    }
  }

  /* by 를 단 할 일 — 그 사람이 지금 내 앞(가로 두 칸 안)을 지나는가. main.js 가 셈합니다.
     그 사람이 이 장소에 없으면 기다리지 않습니다 (멈춰 서는 하루가 되면 안 되니까) */
  const passing = s => !s.by || !hooks.passing || hooks.passing(s.by);

  /* 할 일을 다 했다고 마디가 저절로 끝나지는 않습니다.
     남은 시간은 «소문을 마저 줍는 시간» 이고, 접는 것은 플레이어의 몫입니다 —
     눈을 붙이거나(R) 시계가 다 돌거나 둘 중 하나입니다 */
  function check() {
    let s = step();
    while (s && met(s)) { finish(s); s = step(); }
    paint();
    /* 요엘의 하루는 밤도 장부도 없습니다 — 마지막 할 일이 끝나면 그대로 엔딩입니다 */
    if (!s && !joelDone && NS.Joel && NS.Joel.isRun()) {
      joelDone = true;
      pend.push({ kind: 'joelEnd' });
    }
    /* 시계가 기다려 주는 하루(len.hold · 밤 없음)도 마지막 할 일이 하루를 닫습니다 — 곧장 장부로 */
    else if (!s && !over && !joelDone && plan && plan.len && plan.len.hold && !(plan.night || []).length) {
      joelDone = true;
      /* 하루를 닫는 것(over · 시계)은 장부가 뜰 때입니다 (openCard) — 마지막 장면은 대사창이 열리는
         순간에 끝난 것으로 치므로, 여기서 닫으면 그 장면을 읽는 내내 시계가 «하루 끝 ☾» 이었습니다 */
      pend.push({ kind: 'ledger' });
    }
  }

  function finish(s) {
    idx++; prog = 0;
    stat.set(s, 'done');
    /* 벌어진 일로 남긴다 — 소문이 돌기 시작하고, 사람이 들고 납니다 */
    raise(flagOf(s));
    /* 외치는 사이에 그 사람이 지나가며 본다 — 1.5초. 수첩 여섯째 칸이 여기서 찹니다.
       줌인도 음악 정지도 없습니다. 무게는 나중에 플레이어가 알아서 얹습니다.
       그 1.5초(멈춰 서서 이쪽을 보는 것)는 main.js 가 그립니다 (hooks.onGlance 가 그 길이를 돌려줍니다) —
       카드는 그만큼 기다렸다 뜹니다 (wait) */
    const c = { kind: 'done', step: s };       // 띠의 ✓ (또는 카드)는 대화가 끝난 뒤 tick 이 띄웁니다
    if (s.goal === 'shout' && NS.Joel) {
      NS.Joel.look();
      if (s.by && hooks.onGlance) c.wait = hooks.onGlance(s.by) || 0;
    }
    pend.push(c);
    buildList();
  }

  /* ══════════════════════════════════════════
     해가 진다 — 낮 할 일을 닫고 밤 할 일로 넘어간다 (js/clock.js 가 알려 줍니다)
     ══════════════════════════════════════════ */
  /* 놓친 할 일 — 해에 걸려 닫혀도 그 일은 성 안에서 이미 벌어졌습니다(탁자는 엎어졌고 무리는 지나갔다).
     이어서 열 때 begin() 이 지나간 날들에 하는 셈을 그날 안에서도 똑같이 해 둡니다 —
     새로 고친 뒤의 성 안과 그대로 이어 한 성 안이 같아야 합니다 */
  function miss(steps) {
    for (const s of steps) { stat.set(s, 'miss'); raise(flagOf(s)); }
  }

  function nightfall() {
    if (!plan || ph === 'night' || over) return;
    const missed = list().slice(idx);
    miss(missed);
    ph = 'night'; idx = 0; prog = 0;
    /* 해 지기 직전에 끝낸 일은 접지 않습니다 — 그 혼잣말은 해 질 녘 카드 앞에 카드로 뜹니다(heavy).
       띠에 떠 있던 «✓» 는 해 질 녘 카드를 덮은 뒤 마저 머뭅니다 */
    buildList();
    pend.push({ kind: 'night', missed });
    paint();
  }

  /* 하루가 끝난다 — 시계가 10분을 다 돌았을 때(main.js 의 'end').
     잠자리에 들어 끝낸 경우도 시곗바늘을 끝으로 옮긴 것이라 같은 길로 들어옵니다 */
  function endDay() {
    if (!plan || over) return;
    /* 요엘의 하루는 시간이 다 되어도 «놓친 일» 로 닫지 않습니다 — 실패 판정이 없는 하루입니다 */
    if (NS.Joel && NS.Joel.isRun()) {
      if (joelDone) return;
      joelDone = true;
      pend = [{ kind: 'joelEnd' }];
      return;
    }
    over = true;
    if (Clock()) Clock().finish();
    miss(list().slice(idx));                   // 밤에 못 한 일은 여기서 닫힌다
    /* 막 끝낸 일의 혼잣말은 장부 앞에 카드로 — 띠는 이제 «하루가 끝났습니다» 라 거기 둘 수 없습니다 */
    if (cheer && cheer.say) pend.unshift({ kind: 'done', step: cheer });
    cheer = null; cheerT = 0;
    if (el.goal) el.goal.classList.remove('is-done');
    pend = pend.filter(c => c.kind === 'night' || c.kind === 'done');
    pend.push({ kind: 'ledger' });
    buildList();
    paint();
  }

  /* ══════════════════════════════════════════
     끝냈다 — 띠의 ✓ (여느 할 일) · 카드 한 장 (무거운 대목) · 해 질 녘 · 하루 결산

     예전에는 할 일 하나를 끝낼 때마다 «끝냈다» 카드와 «그다음 할 일» 카드 두 장이
     차례로 화면을 덮고, 그동안 성 안이 멈췄습니다. 요엘의 하루면 카드가 열일곱 장(끝냈다 아홉 · 다음 여덟)이었습니다.
     이제 여느 할 일은 띠 하나로 지나갑니다 —
       «할 일» 띠가 CHEER_T 초 동안 «✓ 끝냈다» 로 바뀌고(혼잣말은 화면 아래 쪽지로, hooks.onSay),
       그다음 띠가 한 번 번쩍이며 새 할 일로 넘어갑니다. 그동안에도 걷고 말을 걸 수 있습니다.
     화면을 덮는 카드는 무거운 대목에만 씁니다 (heavy) —
       card:true 를 단 일 · 벌어진 일을 남기는 일(sets) · 바로 뒤에 해 질 녘이나 하루 결산이 오는 일
       (덮이는 카드 뒤에서 띠가 바뀌면 혼잣말이 묻히므로 그때는 카드로 한 번에 매듭짓습니다)
     ══════════════════════════════════════════ */
  const CHEER_T = 1.7;
  /* 혼잣말이 있으면 읽을 만큼 — 글자 수를 따라 6초까지 (대화·수첩을 보는 동안은 세지 않습니다) */
  const cheerFor = s => (s && s.say ? Math.min(6, 2.2 + s.say.length * 0.06) : CHEER_T);
  let cheer = null, cheerT = 0;               // 지금 띠에 «✓ 끝냈다» 로 떠 있는 할 일

  const heavy = s => !!(s && (s.card || s.sets)) || over ||
    pend.some(c => c.kind === 'night' || c.kind === 'ledger' || c.kind === 'joelEnd');

  function openCard(c) {
    if (!plan) return;
    if (c.kind === 'done') return heavy(c.step) ? openDoneCard(c.step) : startCheer(c.step);
    if (c.kind === 'night') return openNightCard(c.missed);
    if (c.kind === 'ledger') {
      /* 시계가 기다려 주는 하루(hold)는 여기서 닫습니다 — 마지막 장면을 다 읽은 뒤 */
      if (!over) { over = true; if (Clock()) Clock().finish(); buildList(); paint(); }
      return openLedger();
    }
    if (c.kind === 'between' || c.kind === 'final') return openBetween(c);
    /* 요엘의 엔딩 — 장부 대신 수첩을 펼칩니다 (js/joel.js) */
    if (c.kind === 'joelEnd') {
      over = true;
      if (Clock()) Clock().finish();
      paint();
      if (NS.Joel) NS.Joel.openEnd();
      return;
    }
  }

  /* 몇 번째 할 일을 끝냈나 — «낮 할 일 2/8 완료» */
  function doneLab(s) {
    /* 해가 진 뒤에 띄우는 낮 일의 카드도 있으므로 지금 마디가 아니라 그 일이 든 목록으로 셉니다 */
    const night = (plan.night || []).includes(s);
    const L = night ? plan.night : plan.day;
    return `${night ? '밤' : '낮'} 할 일 ${L.indexOf(s) + 1}/${L.length} 완료`;
  }

  /* 여느 할 일 — 띠가 잠깐 «✓ 끝냈다» 가 된다. 화면은 덮지 않습니다 */
  function startCheer(s) {
    cheer = s; cheerT = cheerFor(s);
    sig = '';
    paint();
    if (el.goal) { el.goal.classList.remove('is-done'); void el.goal.offsetWidth; el.goal.classList.add('is-done'); }
    if (NS.Audio) NS.Audio.play('quest', 0.7);
  }
  function endCheer() {
    cheer = null; cheerT = 0;
    if (el.goal) el.goal.classList.remove('is-done');
    sig = '';
    paint();
    // 줄줄이 끝난 것이 더 남았으면 그것부터 — 새 할 일의 번쩍임은 마지막에 한 번만.
    // 곧 카드(해 질 녘 · 장부)가 덮을 띠라면 번쩍이지 않습니다
    if (!over && !pend.some(c => c.kind === 'done' || c.kind === 'night' || c.kind === 'ledger' || c.kind === 'joelEnd'))
      flashGoal();
  }

  /* 무거운 대목 — 끝낸 일과 주인공의 혼잣말을 카드 한 장으로 */
  function openDoneCard(s) {
    if (!el.card) return;
    now = { kind: 'done' }; cardT = s.say ? Math.max(6, cheerFor(s) + 2) : 6; stamp();
    el.qLab.textContent = s.lab || doneLab(s);
    el.qT.textContent = s.title;
    el.qS.textContent = s.say || '';
    el.card.classList.add('is-on');
    if (NS.Audio) NS.Audio.play('quest', 0.9);
  }

  /* 해 질 녘 — 낮에 놓친 일을 보여 준다 (밤의 첫 할 일은 카드를 닫으면 «할 일» 띠가 번쩍이며 짚습니다) */
  function openNightCard(missed) {
    if (!el.night) return;
    now = { kind: 'night' }; cardT = 11; stamp();
    el.ncS.textContent = plan.dusk || '해가 진다.';
    el.ncMiss.textContent = (missed && missed.length)
      ? `해에 걸려 닫힌 낮 일 ${missed.length}가지 — ${missed.map(s => s.title).join(' · ')}`
      : '낮 몫은 모두 마쳤습니다.';
    el.ncMiss.className = 'qcard__miss' + (missed && missed.length ? ' is-miss' : '');
    el.night.classList.add('is-on');
    if (NS.Audio) NS.Audio.play('door', 0.8);
  }

  /* 하루 결산 — 상인의 장부 */
  function openLedger() {
    if (!el.dayC) return;
    now = { kind: 'ledger' }; cardT = 0; stamp();   // 저절로 닫히지 않습니다
    const d = Clock() ? Clock().day() : null;
    const all = plan.day.length + plan.night.length;
    let done = 0, miss = 0;
    for (const v of stat.values()) { if (v === 'done') done++; else miss++; }
    const total = NS.Dialogue ? NS.Dialogue.total() : 12;
    const L = daysOf(castNow), next = L.length > 1 ? L[dayAt + 1] : null;
    /* 1일차 다음이 4일차면 «다음 날 4일차» 가 셈이 안 맞아 보인다 — 건너뛰는 날을 적어 둔다
       (어떻게 지나갔는지는 장부를 덮은 뒤 날과 날 사이 쪽지가 들려줍니다) */
    const gap = (next && d && next.n > d.n + 1)
      ? ` (${Array.from({ length: next.n - d.n - 1 }, (_, i) => d.n + 1 + i).join('·')}일차는 건너뜁니다)` : '';

    el.dcLab.textContent = d ? `${d.label} — 장부를 덮는다` : '장부를 덮는다';
    el.dcT.textContent = plan.end ? plan.end.title : '오늘의 장부';
    el.dcS.textContent = plan.end ? plan.end.say : '';

    const rows = [
      ['좌판 셈', purse.games ? `${purse.coin >= 0 ? '+' : ''}${purse.coin} 세겔` : (plan.stall || '— (흠 검사를 못 했다)')],
      ...(plan.lost ? [['잃은 것', plan.lost]] : []),
      ['들은 소문', L.length > 1 ? `오늘 ${rumors()} 자락 · 수첩 ${NS.Dialogue.count()} / ${total}` : `${rumors()} / ${total} 자락`],
      ['끝낸 일', `${done} / ${all} 가지`],
      ['놓친 일', miss ? `${miss} 가지` : '없음'],
      ['다음 날', next ? Clock().dayOf(next.n).label + gap : (L.length > 1 ? '— 이야기가 잠시 멈춥니다' : '—')]
    ];
    el.dcL.innerHTML = '';
    for (const [k, v] of rows) {
      const dt = document.createElement('dt'); dt.textContent = k;
      const dd = document.createElement('dd'); dd.textContent = v;
      el.dcL.appendChild(dt); el.dcL.appendChild(dd);
    }
    el.dayC.classList.add('is-on');
    if (NS.Audio) NS.Audio.play('quest', 0.9);
  }

  function closeCard() {
    if (!now) return;
    const kind = now.kind;
    now = null; cardT = 0;
    for (const k of CARDS) if (el[k]) el[k].classList.remove('is-on');

    /* 끝냈다 · 해가 졌다 카드를 덮으면 «할 일» 띠가 번쩍이며 새 할 일을 짚습니다.
       한꺼번에 여러 가지가 끝났으면 마지막 것을 덮은 뒤에 한 번만 */
    if ((kind === 'done' || kind === 'night') && !over &&
        !pend.some(c => c.kind === 'done' || c.kind === 'night' || c.kind === 'ledger' || c.kind === 'joelEnd'))
      flashGoal();
    if (kind === 'ledger') afterLedger();       // 여러 날짜리 회차 — 다음 날로, 또는 맺음으로
    if (kind === 'between') toNextDay();
    if (kind === 'final' && hooks.onFinish) hooks.onFinish();
    paint();
  }

  /* 장부를 덮은 뒤 — 다음 날이 있으면 건너뛴 날들의 쪽지를, 없으면 맺음 쪽지를 띄운다.
     어디까지 왔는지는 여기서 남깁니다 (장부를 덮어야 그날을 마친 것으로 칩니다) */
  function afterLedger() {
    const L = daysOf(castNow);
    if (!L.length) return;
    /* 처음부터 다시 해도 한 번 끝까지 간 표시(cleared)는 남깁니다 — 인물 고르기의 «✓ 마침» */
    const prev = loadSave(castNow) || {};
    const cleared = !!(prev.cleared || prev.done);
    if (dayAt + 1 < L.length) {
      const heard = NS.Dialogue ? NS.Dialogue.learned.slice() : [];
      const where = NS.Dialogue && NS.Dialogue.where ? NS.Dialogue.where() : {};
      const v = { at: dayAt + 1, heard, where, days: L.length };   // 어느 날 아침부터 · 수첩에 무엇이 · 어디서 적혔나
      if (cleared) v.cleared = true;
      writeSave(castNow, v);
      pend.push({ kind: 'between', next: L[dayAt + 1] });
    } else {
      /* 마지막 날 — 하루짜리 회차도 여기로 옵니다(맺음 쪽지 뒤 인물 고르기로) */
      writeSave(castNow, { at: 0, done: true, cleared: true, days: L.length });
      pend.push({ kind: 'final' });
    }
  }
  function toNextDay() {
    const L = daysOf(castNow);
    if (dayAt + 1 >= L.length) return;
    dayAt++;
    if (hooks.onDay) hooks.onDay(L[dayAt]);    // main.js 가 그날 아침 장소로 옮기고 beginDay 를 부릅니다
    else beginDay(L[dayAt], here);
  }

  /* 날과 날 사이 · 맺음 — 한 장짜리 쪽지 (index.html 의 #betweenCard) */
  function openBetween(c) {
    if (!el.bw) { if (c.kind === 'between') toNextDay(); return; }
    /* 맺음 쪽지를 따로 적지 않은 마지막 날 — 장부 제목에 «잠시 멈춤» 한 줄 */
    const g = c.kind === 'final'
      ? (plan.final || { title: (plan.end && plan.end.title) || '',
                         say: '이 사람의 이야기는 여기서 잠시 멈춥니다.\n그다음 날들은 아직 준비 중입니다.' })
      : (c.next.gap || {});
    now = { kind: c.kind }; cardT = 0; stamp();  // 저절로 닫히지 않습니다
    const label = c.kind === 'between' && Clock() ? Clock().dayOf(c.next.n).label : '';
    el.bwLab.textContent = g.lab || label || '';
    el.bwT.textContent = g.title || label || '';
    el.bwS.textContent = g.say || '';
    goText(el.bwGo, c.kind === 'final' ? '인물 고르기로' : '그날 아침으로');
    el.bw.classList.toggle('is-final', c.kind === 'final');
    el.bw.classList.add('is-on');
    if (NS.Audio) NS.Audio.play(c.kind === 'final' ? 'quest' : 'door', 0.8);
  }

  /* 단추 글씨 — 앞의 «SPACE — » 는 손가락 기기에서 숨깁니다 (style.css 의 .k · 휴대폰에는 SPACE 가 없습니다) */
  function goText(b, text) {
    b.textContent = '';
    const k = document.createElement('span');
    k.className = 'k'; k.textContent = 'SPACE — ';
    b.append(k, text);
  }

  function flashGoal() {
    if (!el.goal) return;
    el.goal.classList.remove('is-new');
    void el.goal.offsetWidth;        // 애니메이션을 처음부터 다시 틀기 위해
    el.goal.classList.add('is-new');
  }

  /* ══════════════════════════════════════════
     화면에 그리기
     ══════════════════════════════════════════ */
  /* 루프마다 불리므로, 글이 그대로면 화면을 건드리지 않는다 */
  let sig = '';
  function paint() {
    if (!el.goal) return;
    if (!plan) { hideAll(); return; }
    const s = step();
    const L = list();
    let no, title, how, way;
    /* 방금 끝낸 일 — 띠가 «✓ 끝냈다» 로 머무는 동안(cheer), 그리고 대화가 끝나기를 기다리는 동안에도
       띠는 끝낸 일을 붙들고 있습니다. 말을 거는 사이에 띠가 먼저 다음 일로 넘어가 버리면
       무엇을 끝냈는지 못 보고 지나칩니다 */
    const shown = cheer || (!over && (pend.find(c => c.kind === 'done') || {}).step) || null;

    /* 시계가 기다려 주는 하루 — 마지막 장면이 끝나고 장부를 기다리는 동안도 «하루 끝» 으로 적습니다 */
    const ending = over || (!s && pend.some(c => c.kind === 'ledger'));

    if (shown && !over) {
      no = `✓ ${doneLab(shown)}`;
      title = shown.title;
      /* 주인공의 혼잣말 — 띠가 «✓» 로 머무는 동안(cheer) 그 밑에 적습니다.
         대화가 끝나기를 기다리는 동안(pend)은 비워 둡니다 — 아직 말하는 사람이 있는데
         혼잣말이 먼저 뜨면 그 대화를 가로챕니다 */
      how = (shown === cheer && shown.say) || '';
      way = '';
    } else if (ending) {
      no = '오늘 몫 · 하루가 끝났습니다';
      title = plan.end ? plan.end.title : '오늘의 장부';
      how = '';
      way = '';
    } else if (!s) {                            // 이 마디 할 일을 다 했다 — 남은 시간은 소문 몫
      const w = waitText();
      no = `${ph === 'night' ? '밤' : '낮'} 할 일 ${L.length}/${L.length} — ${w.no}`;
      title = w.title;
      how = w.how;
      way = w.way;
    } else {
      const n = s.n || (s.npcs && s.goal === 'meetSet' ? s.npcs.length : 1);
      const cur = Math.min(progOf(s), n);
      no = `${ph === 'night' ? '밤' : '낮'} 할 일 ${idx + 1}/${L.length}`;
      title = n > 1 ? `${s.title}  (${cur}/${n})` : s.title;
      how = (s.waitHow && progOf(s) >= n) ? s.waitHow : (s.how || '');   // 다 채웠는데 아직 끝나지 않았으면 왜인지
      way = wayText(s);
    }

    const bag = bagOf();
    const line = [no, title, how, way, bag ? bag.join(',') : ''].join('|');
    if (line === sig) return;
    sig = line;
    el.goal.classList.add('is-on');
    el.goal.classList.toggle('is-night', ph === 'night');
    el.goal.classList.toggle('is-cheer', !!(shown && !over));
    el.no.textContent = no;
    el.title.textContent = title;
    el.how.textContent = how;
    el.way.textContent = way;
    paintBag(bag);
    paintList();
  }

  /* ══════════════════════════════════════════
     요엘의 손 — «할 일» 띠 아래 종려 가지 다섯 칸

     어머니께 심부름을 들은 뒤부터 늘 보입니다. 건넬 것이 있어야 건네는 하루라서,
     손에 무엇이 남았는지를 글이 아니라 칸으로 봅니다.
       채운 칸 — 손에 든 가지     빈 테두리 — 건네준 가지     흐린 칸 — 아직 못 꺾은 가지
     ══════════════════════════════════════════ */
  function bagOf() {
    const J = NS.Joel;
    if (!J || !J.isRun() || !plan || over) return null;
    if (ph === 'day' && idx < 1 && !cheer) return null;      // 심부름을 듣기 전에는 손이 비어 있다
    const got = J.branches(), hand = J.inHand();
    return [J.BRANCH, got, hand];
  }
  function paintBag(bag) {
    if (!el.bag) return;
    el.bag.hidden = !bag;
    if (!bag) return;
    const [n, got, hand] = bag;
    el.pips.innerHTML = '';
    for (let i = 0; i < n; i++) {
      const p = document.createElement('i');
      p.className = i < hand ? 'is-hand' : i < got ? 'is-given' : '';
      el.pips.appendChild(p);
    }
    const given = got - hand;
    el.bagN.textContent = given > 0 ? `손에 ${hand} · 건넴 ${given}` : `${got}/${n}`;
  }

  /* 이 마디 할 일을 다 했을 때 — 남은 시간은 소문을 마저 줍는 시간입니다.
     접는 것은 플레이어의 몫이라, 어떻게 접는지를 늘 함께 적어 둡니다 */
  function waitText() {
    return ph === 'night'
      ? { no: '밤 몫을 다 했습니다',
          title: '잠자리에 들 수 있다',
          how: '남은 밤 동안 소문을 더 주울 수 있습니다',
          way: 'R · 오른쪽 위 «잠자리» 를 누르면 하루를 접습니다' }
      : { no: '낮 몫을 다 했습니다',
          title: '해가 지기를 기다린다',
          how: '남은 낮 동안 소문을 더 들어 둘 수 있습니다',
          way: 'R · 오른쪽 위 «눈 붙이기» 를 누르면 해 질 때까지 건너뜁니다' };
  }

  const mapName = id => (NS.World && NS.World.MAPS[id]) ? NS.World.MAPS[id].name : id;

  /* 다른 장소면 «→ 장소이름» 을 앞에 붙이고, 같은 장소면 길 안내만 보여 준다 */
  function wayText(s) {
    const far = (s.at && s.at !== here) ? mapName(s.at) : '';
    if (far) return `→ ${far}${s.way ? ' · ' + s.way : ''}`;
    return s.way ? `→ ${s.way}` : '';
  }

  /* 수첩의 «오늘 할 일» — 낮과 밤을 한 목록에 이어 붙입니다 */
  function buildList() {
    if (!el.list) return;
    el.list.innerHTML = '';
    if (!plan) return;
    const hold = !(plan.night || []).length;
    for (const [key, label] of [['day', hold ? '오늘 · 다 마칠 때까지 해가 기다려 줍니다' : '낮 · 해 지기 전'],
                                ['night', '밤 · 해가 진 뒤']]) {
      if (!(plan[key] || []).length) continue;
      const sep = document.createElement('li');
      sep.className = 'quest__sep';
      sep.textContent = label;
      el.list.appendChild(sep);
      for (const s of plan[key]) {
        const li = document.createElement('li');
        li.dataset.ph = key;
        li.textContent = s.title;
        el.list.appendChild(li);
      }
    }
    paintList();
  }

  function statusOf(s, key) {
    const v = stat.get(s);
    if (v === 'done') return 'is-done';
    if (v === 'miss') return 'is-miss';
    if (!over && key === ph && s === step()) return 'is-now';
    if (key === 'night' && ph === 'day') return 'is-later';
    return '';
  }

  function paintList() {
    if (!el.count || !plan) return;
    let done = 0;
    for (const v of stat.values()) if (v === 'done') done++;
    const all = plan.day.length + plan.night.length;
    el.count.textContent = `${done}/${all}`;
    if (!el.list) return;
    let i = 0;
    for (const li of el.list.children) {
      if (li.className === 'quest__sep') { i = 0; continue; }
      const key = li.dataset.ph;
      li.className = statusOf(plan[key][i], key);
      i++;
    }
  }

  function hideAll() {
    brief = false; now = null; pend = []; cheer = null; cheerT = 0;
    if (el.goal) el.goal.classList.remove('is-on');
    for (const k of [...CARDS, 'brief'])
      if (el[k]) el[k].classList.remove('is-on');
  }

  /* 지금 찾아가야 할 것들 — 사람·물건이 여럿일 수 있습니다.
     main.js 는 이 목록의 모든 자리 위에 금색 ▼ 를 붙이고, 작은 지도는 가장 가까운 곳을 짚습니다.
       npc  — js/map.js 의 npcs id        obj — 그림 열쇠 (그 그림의 첫 물건)
       ref  — 물건 그 자체 (종려나무처럼 같은 그림이 여럿일 때)
     · hear    : 아직 못 지나간 수군거리는 사람들 (s.npcs)
     · gather  : 가지가 남은 종려나무 — 높은 가지가 남았고 손에 돌이 없으면 돌무더기도
     · meetSet : 아직 못 만난 사람들 (s.npcs) */
  function targets() {
    const s = step();
    if (!s || brief || over) return [];
    const J = NS.Joel;
    if (s.goal === 'hear' && s.npcs)
      return s.npcs.filter(id => !(J && J.heard(id))).map(id => ({ map: s.at, npc: id }));
    if (s.goal === 'gather' && J) return J.pickTargets(s.at);
    if (s.goal === 'meetSet' && s.npcs)
      return s.npcs.filter(id => !talked.has(id)).map(id => ({ map: s.at, npc: id }));
    if (s.goal === 'learn' && s.npcs)          // 그 소문을 쥔 사람들 — 아무에게서나 들으면 끝
      return s.npcs.map(id => ({ map: s.at, npc: id }));
    if (s.goal === 'rumor') return newsTargets();
    if (s.npc) return [{ map: s.at, npc: s.npc }];
    if (s.obj) return [{ map: s.at, obj: s.obj }];
    return [];
  }
  /* 소문 모으기의 표적 — 아직 못 들은 소문을 쥔 사람(머리 위 « ! »)이 곧 갈 곳입니다.
     장소를 가리지 않고 다 짚습니다. 이 판에 없으면 main.js 와 작은 지도가 가장 가까운 장소로 길을 냅니다
     (밤에만 나오는 사람에게 남은 한 자락을 몰라 «아홉에서 막혔다» 가 없게) */
  function newsTargets() {
    const W = NS.World, D = NS.Dialogue;
    if (!W || !W.worlds || !D) return [];
    const out = [];
    for (const id in W.worlds)
      for (const n of W.worlds[id].npcs)
        if (!n.off && D.hasNews(n)) out.push({ map: id, npc: n.id });
    return out;
  }

  /* 예전 창구 — 첫 표적 하나만 */
  function target() {
    const t = targets()[0];
    return t ? { map: t.map, npc: t.npc || null, obj: t.obj || null, ref: t.ref || null } : null;
  }

  /* ══════════════════════════════════════════
     개발용 건너뛰기 — debug.html 오른쪽 계기판의 «건너뛰기» 단추가 부릅니다.
     판정을 흉내 내지 않고 «끝난 것으로 적어» 넘깁니다.
     게임 규칙(met·check)은 하나도 건드리지 않으므로, 이 함수를 지워도 게임은 그대로 돕니다
     ══════════════════════════════════════════ */
  const dev = {
    /* 지금 할 일 하나를 끝낸 것으로 친다 — 카드도 여느 때처럼 뜹니다 */
    step() {
      const s = step();
      if (!s || over) return false;
      finish(s);
      return true;
    },
    /* 이 마디(낮·밤) 남은 할 일을 모두 끝낸 것으로 친다 — 카드는 띄우지 않습니다 */
    phase() {
      if (!plan || over) return false;
      for (const s of list().slice(idx)) stat.set(s, 'done');
      idx = list().length; prog = 0;
      pend = pend.filter(c => c.kind !== 'done');
      cheer = null; cheerT = 0;
      buildList(); paint();
      return true;
    }
  };

  /* 좌판의 작은 판을 지금 펼칠 수 있나 — 오늘 할 일에 그 판이 있는 날만, until 의 일이 벌어지기 전까지.
     요엘의 하루(셈이 없는 하루)나 짐승을 들이는 날에 «좌판 셈» 이 장부에 끼어들지 않게 */
  function gameOpen(g) {
    if (!plan || over) return false;
    return [...(plan.day || []), ...(plan.night || [])].some(s =>
      s.goal === 'game' && (!s.game || s.game === g) && !(s.until && flags.has(s.until)));
  }

  /* 지금 «눈을 붙여» 남은 시간을 건너뛸 수 있나 —
     이 마디 할 일을 다 했을 때만입니다. 그래야 건너뛰어도 잃는 것이 없습니다 */
  /* 요엘의 하루는 열 분이 통째로 낮이라 «눈 붙이기» 가 없습니다 */
  const canRest = () => !!plan && !(plan.len && plan.len.night === 0)
                     && !over && !brief && !now && idx >= list().length;

  NS.Quest = { init, begin, beginDay, on, tick, target, targets, paint, earn, nightfall, endDay, canRest, dev,
               /* 여러 날 — main.js 가 고리를 겁니다 · 인물 고르기가 어디까지 왔는지 묻습니다 */
               hook: h => { hooks = h || {}; },
               flag: id => flags.has(id),
               gameOpen,
               savedDay, dayStart,
               dayNo: () => (plan ? plan.n : 0),
               dayName: () => (plan && plan.dayName) || '',
               /* 지금 할 일 한 줄 그대로 — 작은 지도(js/minimap.js)가 «어느 장소인가 · 무엇을 하나» 를 읽습니다 */
               step: () => (brief || over ? null : step()),
               /* main.js 의 SPACE · R 은 손으로 닫는 쪽을 씁니다 (막 뜬 카드는 ARM_MS 동안 버팁니다) */
               isBrief: () => brief, closeBrief: userCloseBrief,
               isCard: () => !!now, closeCard: userCloseCard,
               cardKind: () => (now ? now.kind : null),
               busy: () => brief || !!now,          // 이게 참이면 성 안은 잠깐 멈춥니다
               phase: () => ph,
               isOver: () => over,
               active: () => !!plan };
})();
