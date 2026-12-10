/* ══════════════════════════════════════════
   map.js — 장소 데이터와 포털

   MAPS 한 칸의 뜻
     fpal/floor : 바닥 팔레트와, 팔레트 번호를 글자로 찍은 바닥 그림표
     dpal/deco  : 벽·축대 같은 붙박이 조각. [칸x, 칸y, 팔레트번호, 막힘여부]
     objs       : 건물·소품. {a:그림키, c:칸x, r:칸y, talk:[대사], to/at/dir:출입구}
     npcs       : 인물. char 는 assets 의 인물 그림, sprite 는 짐승 그림
                  only:"day" 는 해가 지면 들어가고, only:"night" 는 해가 진 뒤에만 나옵니다
                  (없으면 하루 종일 서 있습니다 — 성문 경비·짐꾼처럼)
                  주인공은 사람에게 막히지 않고 비집고 지나갑니다(js/player.js 의 makeWay).
                  firm:true 를 단 사람만 벽처럼 막습니다 — 막는 것 자체가 장면인 사람들입니다
                  days:[5,6] 은 그 일차에만 나오는 사람입니다 (아삽의 여러 날)
                  who 는 여럿일 수 있습니다 — who:["joel","asaph"] (종려주일 행렬은 두 회차가 함께 봅니다)
                  after:'cleansed' 는 그 일이 벌어진 뒤에야, goneAfter:'cleansed' 는 벌어지면 자리를 뜹니다
                  story:{ asaph:{ 5:{ say:[…], lines:[…] } } } — 그 회차 · 그 일차에만 하는 말 (js/dialogue.js)
                  t:{ lied:"…", else:"…" } — 8일차 밤의 갈림길 뒤로 대사가 한 줄씩 갈립니다.
                    { w:"아삽", t:{…} } 처럼 글만 가르거나, lines 의 한 줄을 통째로 { lied:"…", else:"…" } 로 둡니다
                    (벌어진 일(flag)의 열쇠가 있으면 그 글, 없으면 else — 빈 글이 되는 줄은 빠집니다. js/dialogue.js)
                  mode:"march" · path:[[c,r],…] — 행진. 길을 한 번 걷고 멈춥니다 (첫 점이 곧 at)
                    trigger:"see" — 지켜보는 할 일(js/quest.js 의 see · watch)이 떠 있을 때 곁에 가면 걷기 시작합니다
                    lead:"torch8" — 앞사람을 따라. 그 사람이 걷기 시작하면 함께 걷습니다
                    vanish:true — 길 끝에서 자리를 뜹니다 (그날은 다시 나오지 않습니다)
                    사람에게는 막히지 않고 벽에만 막히니, 길은 트인 바닥 위로만 긋습니다
                  light:true — 횃불. 밤에 둘레를 밝힙니다
                  hush:"sentenced" — 그 일이 벌어지면 외치기(murmur)를 멈추는 무리 (crowd 와 함께)
                  그날에만 있는 물건(화톳불 · 굴려진 돌)은 objs 가 아니라 sprite 를 단 사람으로 세웁니다 —
                    objs 에는 days · after 를 달 수 없으니까요
     portals    : 밟으면 넘어가는 칸. {c, r, to, at:[칸x,칸y], dir}

   장소를 하나 더 만들려면 MAPS 에 같은 모양으로 한 덩이 더 붙이면 됩니다.
   ══════════════════════════════════════════ */
(() => {
  'use strict';
  const NS = window.JR;
  const { TILE, ATLAS } = NS.Assets;

  /* 바닥 그림표에 쓰는 글자 — 0,1,2… 순서대로 fpal 번호 */
  const CH = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

  const MAPS = {
    lower: {
      name: "하부 도시 골목", w: 30, h: 22, dark: 0, spawn: [14, 12],

      fpal: ["f01_packed_dirt", "f02_dirt_gravel", "f03_mud_puddle", "f04_straw_dirt", "f15_stone_step"],
      floor: [
        "000000000000000000000000000000",
        "000000000000000000000000000000",
        "000000000000000000000000000000",
        "000000000000004400000000000000",
        "000000000000001100000000000000",
        "000000000000001100000000000000",
        "000000000000001100000000000000",
        "111111111111111111111111111111",
        "111111111111111111121111111111",
        "000000000000001100000000000000",
        "000000000000001100000000000000",
        "000000000000001100000000000000",
        "111111111111111111111111111111",
        "111111211111111111111111111111",
        "000000000000001100000000000000",
        "000000000000001100000000000000",
        "000000000000001100000000000000",
        "000000000000001100000000000000",
        "000000000000001100000333333330",
        "000200000000001100000333333330",
        "000000000000001100000333332330",
        "000000000000001100000333333330",
      ],

      dpal: [
        "tr_cap_mid", "tr_face_left", "tr_face_mid", "tr_face_right",
        "tr_stair_cap", "tr_stair_mid", "w_m_alley_gap", "w_m_base_left",
        "w_m_base_mid", "w_m_base_right", "w_m_cap_left", "w_m_cap_mid",
        "w_m_cap_right", "w_m_corner_inner_l", "w_m_corner_inner_r", "w_m_door",
        "w_m_side_cap_l", "w_m_side_cap_r", "w_m_side_face_l", "w_m_side_face_r",
        "w_m_wall_left", "w_m_wall_mid", "w_m_wall_right", "w_m_window",
      ],
      deco: [
        [0, 0, 0, 1], [1, 0, 0, 1], [2, 0, 0, 1], [3, 0, 0, 1], [4, 0, 0, 1], [5, 0, 0, 1], [6, 0, 0, 1], [7, 0, 0, 1],
        [8, 0, 0, 1], [9, 0, 0, 1], [10, 0, 0, 1], [11, 0, 0, 1], [12, 0, 0, 1], [13, 0, 0, 1], [14, 0, 4, 0], [15, 0, 4, 0],
        [16, 0, 0, 1], [17, 0, 0, 1], [18, 0, 0, 1], [19, 0, 0, 1], [20, 0, 0, 1], [21, 0, 0, 1], [22, 0, 0, 1], [23, 0, 0, 1],
        [24, 0, 0, 1], [25, 0, 0, 1], [26, 0, 0, 1], [27, 0, 0, 1], [28, 0, 0, 1], [29, 0, 0, 1], [0, 1, 1, 1], [1, 1, 2, 1],
        [2, 1, 2, 1], [3, 1, 2, 1], [4, 1, 2, 1], [5, 1, 2, 1], [6, 1, 2, 1], [7, 1, 2, 1], [8, 1, 2, 1], [9, 1, 2, 1],
        [10, 1, 2, 1], [11, 1, 2, 1], [12, 1, 2, 1], [13, 1, 2, 1], [14, 1, 5, 0], [15, 1, 5, 0], [16, 1, 2, 1], [17, 1, 2, 1],
        [18, 1, 2, 1], [19, 1, 2, 1], [20, 1, 2, 1], [21, 1, 2, 1], [22, 1, 2, 1], [23, 1, 2, 1], [24, 1, 2, 1], [25, 1, 2, 1],
        [26, 1, 2, 1], [27, 1, 2, 1], [28, 1, 2, 1], [29, 1, 3, 1], [0, 2, 1, 1], [1, 2, 2, 1], [2, 2, 2, 1], [3, 2, 2, 1],
        [4, 2, 2, 1], [5, 2, 2, 1], [6, 2, 2, 1], [7, 2, 2, 1], [8, 2, 2, 1], [9, 2, 2, 1], [10, 2, 2, 1], [11, 2, 2, 1],
        [12, 2, 2, 1], [13, 2, 2, 1], [14, 2, 5, 0], [15, 2, 5, 0], [16, 2, 2, 1], [17, 2, 2, 1], [18, 2, 2, 1], [19, 2, 2, 1],
        [20, 2, 2, 1], [21, 2, 2, 1], [22, 2, 2, 1], [23, 2, 2, 1], [24, 2, 2, 1], [25, 2, 2, 1], [26, 2, 2, 1], [27, 2, 2, 1],
        [28, 2, 2, 1], [29, 2, 3, 1], [1, 14, 10, 1], [2, 14, 11, 1], [3, 14, 11, 1], [4, 14, 11, 1], [5, 14, 11, 1], [6, 14, 11, 1],
        [7, 14, 11, 1], [8, 14, 12, 1], [9, 14, 6, 1], [10, 14, 13, 1], [11, 14, 11, 1], [12, 14, 11, 1], [13, 14, 17, 1], [20, 14, 16, 1],
        [21, 14, 11, 1], [22, 14, 11, 1], [23, 14, 14, 1], [1, 15, 20, 1], [2, 15, 21, 1], [3, 15, 23, 1], [4, 15, 21, 1], [5, 15, 21, 1],
        [6, 15, 23, 1], [7, 15, 21, 1], [8, 15, 22, 1], [9, 15, 6, 1], [10, 15, 18, 1], [11, 15, 21, 1], [12, 15, 21, 1], [13, 15, 19, 1],
        [20, 15, 18, 1], [21, 15, 21, 1], [22, 15, 21, 1], [23, 15, 19, 1], [1, 16, 20, 1], [2, 16, 21, 1], [3, 16, 21, 1], [4, 16, 21, 1],
        [5, 16, 21, 1], [6, 16, 21, 1], [7, 16, 21, 1], [8, 16, 22, 1], [9, 16, 6, 1], [10, 16, 18, 1], [11, 16, 21, 1], [12, 16, 21, 1],
        [13, 16, 19, 1], [20, 16, 18, 1], [21, 16, 21, 1], [22, 16, 21, 1], [23, 16, 19, 1], [1, 17, 7, 1], [2, 17, 8, 1], [3, 17, 15, 1],
        [4, 17, 8, 1], [5, 17, 8, 1], [6, 17, 15, 1], [7, 17, 8, 1], [8, 17, 9, 1], [9, 17, 6, 1], [10, 17, 7, 1], [11, 17, 8, 1],
        [12, 17, 8, 1], [13, 17, 9, 1], [20, 17, 7, 1], [21, 17, 8, 1], [22, 17, 8, 1], [23, 17, 9, 1],
      ],
      wet: [],

      objs: [
        { a:"01_basic_mudbrick_house", c:1, r:4 },
        { a:"03_awning_house", c:3, r:4 },
        { a:"01_basic_mudbrick_house", c:5, r:4 },
        { a:"03_awning_house", c:7, r:4 },
        { a:"01_basic_mudbrick_house", c:16, r:4 },
        { a:"03_awning_house", c:18, r:4 },
        { a:"01_basic_mudbrick_house", c:20, r:4 },
        { a:"03_awning_house", c:24, r:4 },
        { a:"01_basic_mudbrick_house", c:26, r:4 },
        { a:"03_awning_house", c:28, r:4 },
        { a:"02_tenement_block", c:10, r:3, talk:["공용 계단이 옥상으로 이어진다."], to:"roof", at:[8, 9], dir:"down" },
        { a:"03_awning_house", c:1, r:9 },
        { a:"01_basic_mudbrick_house", c:3, r:9 },
        { a:"01_basic_mudbrick_house", c:11, r:9 },
        { a:"03_awning_house", c:16, r:9 },
        { a:"01_basic_mudbrick_house", c:18, r:9 },
        { a:"03_awning_house", c:22, r:9 },
        { a:"01_basic_mudbrick_house", c:24, r:9 },
        { a:"03_awning_house", c:26, r:9 },
        { a:"02_tenement_block", c:7, r:8, talk:["위층 창에서 아이 우는 소리가 난다."] },
        { a:"x02_alley_arch", c:13, r:18, talk:["아치 아래는 한낮에도 서늘하다."] },
        { a:"x09_laundry_line", c:4, r:7 },
        { a:"x09_laundry_line", c:25, r:12 },
        { a:"x09_laundry_line", c:18, r:7 },
        { a:"x06_water_jar", c:6, r:8, talk:["빗물을 받아 둔 항아리다."] },
        { a:"x06_water_jar", c:19, r:13 },
        { a:"x06_water_jar", c:2, r:21 },
        { a:"x08_oil_lamp_stand", c:12, r:13, talk:["해가 지면 이 등에 불을 켠다."] },
        { a:"x08_oil_lamp_stand", c:17, r:8 },
        { a:"x07_campfire", c:9, r:19, talk:["잉걸불이 아직 남아 있다."] },
        { a:"x05_basket_pile", c:5, r:20 },
        { a:"x05_basket_pile", c:22, r:8 },
        { a:"n11_jar_cluster", c:3, r:12, talk:["기름 항아리가 쌓여 있다."] },
        { a:"n11_jar_cluster", c:27, r:13 },
        { a:"n05_shrub", c:29, r:19 },
        { a:"n05_shrub", c:1, r:13 },
        { a:"n06_dry_thistle", c:7, r:21 },
        { a:"n06_dry_thistle", c:28, r:8 },
        { a:"n08_rock_cluster", c:11, r:20 },
        { a:"n08_rock_cluster", c:24, r:21 },
      ],

      npcs: [
        /* ══ 요엘의 골목 — 기획안 5절 «골목» ══
           멈춰 서서 말을 걸 것 없이 «지나가면 들립니다». 소문 수첩도 열리지 않습니다 —
           시스템이 있다는 사실조차 알려 주지 않는 첫 노출입니다 (murmur, js/main.js 가 띄웁니다).
           셋은 옥상 계단에서 내려와 성문으로 올라가는 길목(7행 → 14·15열 골목)에 서 있습니다.
           찾아다닐 것 없이 성문으로 가는 길에 저절로 들리게 — 어느 쪽 줄로 걸어도 닿는 자리입니다 */
        { id:"gossip1", name:"물동이 인 여인", char:"g30_pilgrim_mother", at:[13, 8], mode:"idle", dir:"up", speed:18, who:"joel",
          murmur:"감람산 쪽에서 무리가 온대.",
          lines:["감람산 쪽에서 무리가 온다지 뭐예요."] },
        { id:"gossip2", name:"빵 굽는 아낙", char:"g10_bread_seller", at:[16, 7], mode:"idle", dir:"left", speed:16, who:"joel",
          murmur:"갈릴리 그 사람이래.",
          lines:["갈릴리에서 왔다는 그 사람이라던데."] },
        { id:"gossip3", name:"골목 노파", char:"g06_old_woman", at:[16, 3], mode:"idle", dir:"left", speed:14, who:"joel",
          murmur:"나사로 살렸다는?",
          lines:["나사로를 살렸다는 그 사람 말이지."] },

        /* ④ 빌라도 — 저 멀리 총독 행렬. «창을 든 열» 이 막아선다.
             요엘이 가지를 건넬 수 없는 유일한 사람입니다. 4번 이야기의 고립감을 여기서 미리 심습니다.

             셋 다 큰길(7줄) 위에 나란히 둡니다 — 병사 둘이 늘어서고 그 너머에 빌라도가 서 있어야,
             병사가 «무엇을» 막고 있는지가 한눈에 보입니다.
             말이 걸리는 것은 앞의 병사뿐이고, 그 장면이 끝나면 뒤에 선 사람의 이름이 드러납니다 */
        { id:"pilate", name:"제일 높은 사람", real:"본디오 빌라도", char:"b17_pontius_pilate", at:[23, 7], mode:"idle", dir:"left", speed:0, who:"joel", firm:true,
          lines:["(멀어서 얼굴이 보이지 않는다)"] },
        { id:"pguard2", name:"창 든 병사", char:"g22_legionary", at:[21, 8], mode:"idle", dir:"left", speed:0, who:"joel", firm:true,
          lines:["…"] },
        { id:"pguard", name:"창 든 병사", char:"g22_legionary", at:[21, 7], mode:"idle", dir:"left", speed:0, firm:true,
          who:"joel", meet:4, needs:"branch", reveals:"pilate",
          say:[
            { w:"—",    t:"창을 든 열이 막아선다." },
            { w:"병사", t:"물러서라." },
            { w:"요엘", t:"저 사람 누구예요?" },
            { w:"병사", t:"네가 알 사람 아니다." },
          ],
          lines:["물러서라."] },

        /* ⑤ 베드로 — 던진 가지를 주워서 웃으며 함께 흔든다. 사다리에서 처음으로 받아 주는 사람 */
        { id:"peter", name:"제일 큰 아저씨", real:"시몬 베드로", char:"b05_peter", at:[17, 13], mode:"idle", dir:"down", speed:20,
          who:"joel", meet:5, needs:"branch", gives:true,
          say:[
            { w:"—",      t:"요엘이 가지를 떨어뜨린다. 큰 남자가 주워 준다." },
            { w:"베드로", t:"이거 네 거냐?" },
            { w:"요엘",   t:"네. …아저씨 하나 드릴까요?" },
            { w:"베드로", t:"같이 흔들자." },
          ],
          lines:["같이 흔들자."] },

        /* [선택] 동선 위 배경 사람 셋 — 그냥 지나쳐도 무방합니다. 만나면 수첩 뒷줄에 붙습니다 */
        { id:"simon", name:"먼 데서 온 아저씨", real:"구레네 시몬", char:"b23_simon_cyrene", at:[8, 13], mode:"wander", dir:"down", radius:2, speed:18,
          who:"joel", meet:7, needs:"branch",
          say:[
            { w:"요엘", t:"아저씨, 짐 무거워요?" },
            { w:"시몬", t:"구레네에서 걸어왔단다. 이만하면 가볍지." },
          ],
          lines:["구레네에서 걸어왔단다."] },
        { id:"michal", name:"손 없는 아주머니", real:"미갈", char:"g06_old_woman", at:[6, 20], mode:"idle", dir:"right", speed:14,
          who:"joel", meet:8, needs:"branch", gives:true,
          say:[
            { w:"요엘", t:"아주머니, 가지 하나 드릴까요?" },
            { w:"—",    t:"두 손이 다 찼다. 요엘이 짐 위에 얹어 준다." },
          ],
          lines:["고맙구나."] },
        { id:"hanan", name:"양 세는 아저씨", real:"하난", char:"g04_shepherd", at:[26, 19], mode:"wander", dir:"down", radius:2, speed:18,
          who:"joel", meet:9, needs:"branch",
          say:[
            { w:"하난", t:"스물셋… 스물셋이 맞는데." },
            { w:"요엘", t:"스물넷인데요." },
            { w:"하난", t:"…다시 세 봐야겠구나." },
          ],
          lines:["스물셋… 아니 스물넷인가."] },

        /* ══ 아삽의 8일차 — 물 한 동이를 가지고 가는 사람 (막 14:13–16) ══
             사내가 앞서고 두 사람이 뒤따라 다세대 주택(옥상에 다락방이 있는 집) 문으로 듭니다.
             사내 곁에 다가가면 걷기 시작하고(trigger), 둘은 그를 따라 걷습니다(lead). 문 앞에 닿으면 자리를 뜹니다 */
        { id:"water8", name:"물동이를 진 사내", char:"g01_laborer", at:[21, 12], mode:"march", dir:"left", speed:30,
          path:[[21, 12], [15, 12], [15, 7], [12, 7]], trigger:"see", vanish:true,
          who:"asaph", days:[8], only:"day",
          lines:["(물동이를 지고 말없이 걷는다)"] },
        { id:"disc8a", name:"뒤따르는 사람", char:"b08_john_apostle", at:[23, 12], mode:"march", dir:"left", speed:30,
          path:[[23, 12], [15, 12], [15, 8], [13, 8]], lead:"water8", vanish:true,
          who:"asaph", days:[8], only:"day",
          lines:["…"] },
        { id:"disc8b", name:"뒤따르는 사람", char:"g03_fisherman", at:[25, 12], mode:"march", dir:"left", speed:30,
          path:[[25, 12], [15, 12], [15, 8], [14, 8]], lead:"water8", vanish:true,
          who:"asaph", days:[8], only:"day",
          lines:["…"] },

        { id:"woman", name:"물 긷는 여인", char:"g02_housewife", at:[12, 12], mode:"wander", dir:"down", radius:4, speed:24, rumors:["r24", "r08", "r04", "r27"], only:"day",
          lines:[
            "우물은 성문 밖 올리브 뜰에 있어요.",
            "해 뜨기 전에 다녀와야 덜 붐빕니다.",
          ] },
        { id:"boy", name:"골목 아이", char:"g08_boy", at:[20, 12], mode:"wander", dir:"down", radius:5, speed:40, rumors:["r04", "r27"], only:"day",
          lines:[
            "동쪽으로 가면 빵 굽는 냄새가 나!",
          ] },
        /* 밤에만 — 아이가 들어간 자리에 순찰이 선다 (소문 r04 «밤 순찰이 두 배») */
        { id:"patrol", name:"야경 순찰", char:"g22_legionary", at:[18, 12], mode:"patrol", dir:"down", speed:30, path:[[18, 12], [18, 19], [14, 19], [14, 12]], rumors:["r04", "r11"], only:"night",
          lines:[
            "등 없이 다니지 마라. 밤에는 다 수상하다.",
            "명절엔 늘 이렇다. 우리도 자고 싶다.",
          ] },
        { id:"elder", name:"노인", char:"g05_old_man", at:[5, 7], mode:"idle", dir:"right", speed:24, rumors:["r02", "r28"],
          lines:[
            "유월절이 코앞이라 사람이 몰리는군.",
            "옥상까지 손님을 받는 집이 있다네.",
          ] },
        { id:"carrier", name:"짐꾼", char:"g01_laborer", at:[15, 8], mode:"patrol", dir:"down", speed:30, path:[[15, 8], [15, 20], [23, 20], [23, 18]], rumors:["r01", "r27"],
          lines:[
            "비켜 주시오, 무거워서.",
          ] },
        { id:"goat1", name:"염소", sprite:"x17_goat", at:[25, 19], mode:"wander", dir:"down", radius:3, speed:20,
          lines:[
            "메에—",
          ] },
        { id:"goat2", name:"염소", sprite:"x17_goat", at:[27, 20], mode:"wander", dir:"down", radius:3, speed:18,
          lines:[
            "메에—",
          ] },
      ],

      portals: [
        { c:14, r:0, to:"gate", at:[14, 20], dir:"up" },
        { c:15, r:0, to:"gate", at:[15, 20], dir:"up" },
        { c:29, r:12, to:"market", at:[1, 11], dir:"right" },
        { c:29, r:13, to:"market", at:[1, 12], dir:"right" },
      ]
    },

    market: {
      name: "시장 광장", w: 32, h: 22, dark: 0, spawn: [2, 11],

      fpal: ["f01_packed_dirt", "f05_rough_cobble", "f06_cobble_worn", "f07_drain_channel", "f08_market_spill", "f09_limestone_slab"],
      floor: [
        "11111111111111111111111111111111",
        "11111111111111111111111111111111",
        "11111111111111111111111111111111",
        "11111111111111111111111111111111",
        "11111111111111111111111111111111",
        "11111111111111111111111111111111",
        "11112222222222222222222222221111",
        "11112222222222222222222222221111",
        "11112222222222222222222222221111",
        "00011111111111111114111111111111",
        "00011111111111111111111111111111",
        "33333333333333333333333333333333",
        "00011111111111111111111111111111",
        "00011144444411111111111114115555",
        "00011144444411111111111111115555",
        "11111111111111111111114111115555",
        "11122222222222222222222222225555",
        "11122222222222222222222222225555",
        "11122222222222422222222222225555",
        "11122222222222222222222222225555",
        "11122222222222222222222222225555",
        "11111111111111111111111111115555",
      ],

      dpal: [

      ],
      deco: [

      ],
      wet: [],

      objs: [
        { a:"04_bakery_with_oven", c:2, r:2, talk:["갓 구운 납작빵 냄새가 난다."] },
        { a:"05_open_workshop", c:4, r:2, talk:["대패밥이 발밑에 쌓여 있다."] },
        { a:"06_arched_warehouse", c:7, r:2, talk:["자물쇠가 걸려 있다."] },
        { a:"01_basic_mudbrick_house", c:9, r:2 },
        { a:"02_tenement_block", c:11, r:1, talk:["위층 창에 빨래가 널려 있다."] },
        { a:"03_awning_house", c:15, r:2, talk:["차양 아래가 시원하다."] },
        { a:"01_basic_mudbrick_house", c:19, r:2 },
        { a:"06_arched_warehouse", c:21, r:2, talk:["향신료 자루 냄새가 배어 있다."] },
        { a:"05_open_workshop", c:23, r:2, talk:["망치 소리가 끊이지 않는다."] },
        { a:"09_watchtower", c:27, r:1, talk:["로마 병사가 광장을 내려다본다."] },
        { a:"x03_market_stall", c:4, r:13, talk:["천막 그늘 아래 자리가 좋다."] },
        { a:"x03_market_stall", c:12, r:13 },
        { a:"x03_market_stall", c:20, r:13 },
        { a:"x04_fruit_table", c:5, r:16, talk:["무화과와 대추가 소쿠리에 담겨 있다."] },
        { a:"x04_fruit_table", c:13, r:16 },
        { a:"x04_fruit_table", c:21, r:16 },
        { a:"x10_money_table", c:17, r:9, talk:["환전상이 저울을 만지작거린다."] },
        { a:"x10_money_table", c:8, r:19, talk:["성전세를 바꾸는 탁자다."] },
        { a:"x11_dove_cage", c:24, r:18, talk:["비둘기 두 마리가 파닥인다."] },
        { a:"x11_dove_cage", c:25, r:18 },
        { a:"x13_grain_sacks", c:10, r:9, talk:["밀 자루가 무겁게 놓여 있다."] },
        { a:"x13_grain_sacks", c:18, r:19 },
        { a:"x05_basket_pile", c:7, r:9 },
        { a:"x05_basket_pile", c:16, r:16 },
        { a:"x05_basket_pile", c:26, r:15 },
        { a:"x12_cart", c:24, r:9, talk:["짐수레 바퀴가 닳아 있다."] },
        { a:"x12_cart", c:11, r:19 },
        { a:"x07_campfire", c:29, r:17 },
        { a:"x08_oil_lamp_stand", c:14, r:9 },
        { a:"x06_water_jar", c:2, r:8 },
        { a:"x06_water_jar", c:30, r:12 },
        { a:"n11_jar_cluster", c:25, r:6 },
        { a:"n05_shrub", c:1, r:20 },
        { a:"n08_rock_cluster", c:30, r:20 },
      ],

      npcs: [
        /* ══ 요엘의 대로 — 기획안 5절 «호산나가 무슨 뜻이에요?» ══
           앞줄에 서서 기다리는 동안 요엘이 «먼저» 말을 겁니다.
           노인의 «그럼. 외치렴» 에서 외치기가 열립니다 — 뜻을 배우는 것이 곧 조작 해금입니다.
           침묵 한 번(…글쎄다)은 반드시 있어야 합니다 */
        { id:"hosanna", name:"옆에 선 노인", char:"g05_old_man", at:[15, 12], mode:"idle", dir:"down", speed:14, who:"joel",
          say:[
            { w:"요엘", t:"아저씨, 다들 뭐라고 외치는 거예요?" },
            { w:"노인", t:"호산나. 구원해 주소서, 라는 뜻이란다." },
            { w:"요엘", t:"호…산나. 구원이 뭐예요?" },
            { w:"노인", t:"큰일 났을 때 살려달라고 하는 거지." },
            { w:"요엘", t:"우리 지금 큰일 났어요?" },
            { w:"노인", t:"…글쎄다." },
            { w:"요엘", t:"그럼 나도 외쳐도 돼요?" },
            { w:"노인", t:"그럼. 외치렴." },
          ],
          lines:["외치렴. 목청껏."] },

        /* ⑥ 그 사람 — 대사 없음. 지나가며 본다, 1.5초.
           줌인도 음악 정지도 없습니다 (기획안 «입성 컷 과장 연출 금지»).
           이름표는 끝까지 «나귀 탄 사람» 입니다 — 요엘은 이름을 모릅니다.
           행렬은 7 · 8줄로 지나갑니다 — 9줄에는 좌판 소품(바구니 · 밀 자루 · 등잔대 · 환전 탁자 · 짐수레)이
           늘어서 있어서, 예전처럼 나귀를 9줄에 세우면 첫 바구니에 막혀 제자리에 선 채
           나귀 탄 사람 혼자 대로를 걸어갔습니다 */
        { id:"jesus", name:"나귀 탄 사람", char:"b01_jesus", at:[6, 7], mode:"patrol", dir:"right", speed:15,
          path:[[6, 7], [28, 7]], who:["joel", "asaph"], days:[4], only:"day", firm:true, with:"donkeyj",
          lines:["…"] },
        { id:"donkeyj", name:"나귀", sprite:"x15_donkey", at:[5, 8], mode:"patrol", dir:"right", speed:15,
          path:[[5, 8], [27, 8]], who:["joel", "asaph"], days:[4], only:"day", firm:true,
          lines:["히힝—"] },

        /* ── 대로에 모인 사람들 — 앞줄에 늘어서서 박자에 맞춰 «호산나» 를 외칩니다.
             crowd 를 단 사람은 js/joel.js 의 박자에 맞춰 머리 위로 한 마디씩 터집니다.
             요엘이 박자를 맞추면 함께 외친 것으로 칩니다 (js/main.js 의 박자 판) ── */
        { id:"cr01", name:"환호하는 사람", char:"g29_pilgrim_father",  at:[9, 11],  mode:"idle", dir:"up", speed:0, who:["joel", "asaph"], days:[4], only:"day", crowd:true, lines:["호산나!"] },
        { id:"cr02", name:"환호하는 사람", char:"g30_pilgrim_mother",  at:[12, 11], mode:"idle", dir:"up", speed:0, who:["joel", "asaph"], days:[4], only:"day", crowd:true, lines:["호산나!"] },
        { id:"cr03", name:"환호하는 아이", char:"g08_boy",             at:[14, 11], mode:"idle", dir:"up", speed:0, who:["joel", "asaph"], days:[4], only:"day", crowd:true, lines:["호산나!"] },
        { id:"cr04", name:"환호하는 사람", char:"g01_laborer",         at:[18, 11], mode:"idle", dir:"up", speed:0, who:["joel", "asaph"], days:[4], only:"day", crowd:true, lines:["호산나!"] },
        { id:"cr05", name:"환호하는 사람", char:"g32_diaspora_pilgrim",at:[21, 11], mode:"idle", dir:"up", speed:0, who:["joel", "asaph"], days:[4], only:"day", crowd:true, lines:["호산나!"] },
        { id:"cr06", name:"환호하는 사람", char:"g06_old_woman",       at:[24, 11], mode:"idle", dir:"up", speed:0, who:["joel", "asaph"], days:[4], only:"day", crowd:true, lines:["호산나!"] },
        { id:"cr07", name:"환호하는 사람", char:"g03_fisherman",       at:[10, 13], mode:"idle", dir:"up", speed:0, who:["joel", "asaph"], days:[4], only:"day", crowd:true, lines:["호산나!"] },
        { id:"cr08", name:"환호하는 아이", char:"g09_girl",            at:[13, 13], mode:"idle", dir:"up", speed:0, who:["joel", "asaph"], days:[4], only:"day", crowd:true, lines:["호산나!"] },
        { id:"cr09", name:"환호하는 사람", char:"g31_traveler",        at:[19, 13], mode:"idle", dir:"up", speed:0, who:["joel", "asaph"], days:[4], only:"day", crowd:true, lines:["호산나!"] },
        { id:"cr10", name:"환호하는 사람", char:"g05_old_man",         at:[22, 13], mode:"idle", dir:"up", speed:0, who:["joel", "asaph"], days:[4], only:"day", crowd:true, lines:["호산나!"] },
        { id:"cr11", name:"환호하는 사람", char:"g07_beggar",          at:[7, 13],  mode:"idle", dir:"up", speed:0, who:["joel", "asaph"], days:[4], only:"day", crowd:true, lines:["호산나!"] },
        { id:"cr12", name:"환호하는 사람", char:"g20_levite",          at:[26, 12], mode:"idle", dir:"up", speed:0, who:["joel", "asaph"], days:[4], only:"day", crowd:true, lines:["호산나!"] },

        /* 아삽의 4일차 — 요엘에게 «호산나» 를 가르친 그 노인 자리. 아삽에게는 이름을 알려 줍니다 */
        { id:"oldman4", name:"앞줄의 노인", char:"g05_old_man", at:[15, 12], mode:"idle", dir:"down", speed:14,
          who:"asaph", days:[4], only:"day",
          story:{ asaph:{ 4:{ say:[
            { w:"아삽", t:"어르신, 누가 오길래 이 난리요? 짐승을 끌고 지나가야 하는데." },
            { w:"노인", t:"나사렛 예수라오. 갈릴리 선생." },
            { w:"아삽", t:"베다니에서 죽은 사람을 불러냈다는 그 사람?" },
            { w:"노인", t:"그렇다더군. 저기 보시오 — 나귀를 탔소." },
            { w:"노인", t:"시온의 딸아, 네 왕이 나귀를 타고 오신다 하지 않았소." },
            { w:"아삽", t:"…왕이 나귀를 타면 나귀 값이 오르겠군." },
          ], lines:["저기 보시오. 나귀를 탔소."] } } },
          lines:["…"] },
        /* 아삽의 5일차 — 조합 빚쟁이. 장부 맨 끝 줄에 이름 하나가 적히는 자리
           11일차(안식 후 첫날)에는 같은 자리에서 명절 셈을 맞춥니다 — 8일차 밤의 대답(lied)에 따라 셈이 갈립니다 */
        { id:"collector", name:"조합 빚쟁이", char:"g26_wealthy_merchant", at:[10, 17], mode:"idle", dir:"down", speed:0,
          who:"asaph", days:[5, 11], only:"day",
          story:{ asaph:{
            5:{ say:[
              { w:"빚쟁이", t:"아삽 벤 요아스. 오늘 장사는 잘 됐소?" },
              { w:"아삽",   t:"…봤으면서 묻는 거요." },
              { w:"빚쟁이", t:"조합은 비둘기가 날아간 사정까지는 셈하지 않소." },
              { w:"빚쟁이", t:"명절이 끝나기 전에 이번 몫 사백 세겔. 못 내면 좌판 자리를 내놓으시오." },
              { w:"—",      t:"장부 맨 끝 줄에 이름 하나를 적는다. 값이 아니라 빚으로 — 나사렛 예수." },
            ], lines:["사백 세겔. 명절이 끝나기 전에."] },
            11:{ say:[
              { w:"빚쟁이", t:"아삽 벤 요아스. 명절 셈을 맞추러 왔소." },
              { w:"빚쟁이", t:{ lied:"당신 몫 사백 세겔은 장부에서 지웠소. 대제사장 댁 셈이오. 받을 것도 줄 것도 없소.",
                                else:"사백 세겔. 명절이 다 가오. 못 내면 좌판 자리를 내놓기로 했지요." } },
              { w:"아삽",   t:{ lied:"…지웠으면 됐소.", else:"자리를 내놓겠소." } },
              { w:"빚쟁이", t:{ lied:"그런데 얼굴이 왜 그렇소? 빚을 덜었는데.",
                                else:"3대째 자리를? …이상한 사람이군. 그날 밤 말 한마디면 됐을 것을." } },
            ], lines:[{ lied:"이번 셈은 깨끗하오.", else:"자리는 내일 비워 주시오." }] } } },
          lines:["…"] },
        /* 아삽의 7일차 — 베다니에서 온 나그네. 나병환자 시몬의 집에서 있었던 일 (막 14:3–9)
           예수의 말(«» 안)은 개역개정 그대로만 씁니다 */
        { id:"bethany7", name:"베다니에서 온 나그네", char:"g31_traveler", at:[20, 10], mode:"idle", dir:"down", speed:0,
          who:"asaph", days:[7], only:"day",
          story:{ asaph:{ 7:{ say:[
            { w:"나그네", t:"베다니에서 오는 길이오. 나병환자 시몬의 집에서 그 선생이 식사를 했소." },
            { w:"나그네", t:"한 여자가 순전한 나드 한 옥합을 가지고 와서, 그 옥합을 깨뜨려 그의 머리에 부었소." },
            { w:"나그네", t:"곁에 있던 사람들이 화를 냈지. 삼백 데나리온 이상에 팔아 가난한 자들에게 줄 수 있었겠다고." },
            { w:"나그네", t:"그런데 그 선생이 이렇게 말했소." },
            { w:"나그네", t:"«가만 두라 너희가 어찌하여 그를 괴롭게 하느냐 그가 내게 좋은 일을 하였느니라»" },
            { w:"나그네", t:"«가난한 자들은 항상 너희와 함께 있으니 아무 때라도 원하는 대로 도울 수 있거니와 나는 너희와 항상 함께 있지 아니하리라»" },
            { w:"나그네", t:"«그는 힘을 다하여 내 몸에 향유를 부어 내 장례를 미리 준비하였느니라»" },
            { w:"아삽",   t:"장례? 살아 있는 사람이?" },
            { w:"나그네", t:"«내가 진실로 너희에게 이르노니 온 천하에 어디서든지 복음이 전파되는 곳에는 이 여자가 행한 일도 말하여 그를 기억하리라»" },
            { w:"아삽",   t:"(삼백 데나리온을 쏟고 이름을 얻었다. 그런 셈도 있나.)" },
          ], lines:["그 향 냄새가 아직 옷에 배어 있소."] } } },
          lines:["…"] },

        { id:"merchant", name:"천 장수", char:"g12_cloth_merchant", at:[8, 14], mode:"wander", dir:"down", radius:2, speed:18, rumors:["r21", "r16", "r09", "r01", "r34"], only:"day",
          lines:[
            "두로에서 온 아마포입니다. 만져 보세요.",
            "값은… 오늘은 좀 깎아 드리죠.",
          ],
          /* 아삽의 9일차 해 질 녘 — 세마포를 사 간 공회원 (막 15:42–46) */
          story:{ asaph:{ 9:{ say:[
            { w:"천 장수", t:"해 지기 전에 다 팔렸소. 세마포 한 필 남김없이." },
            { w:"천 장수", t:"아리마대 사람 요셉 — 존경 받는 공회원이 — 값도 안 깎고 사 갔소." },
            { w:"천 장수", t:"총독한테 당돌히 들어가 시체를 달라 했다더군. 안식일 전날이니 저물기 전에 묻어야 한다고." },
            { w:"—",       t:"요셉이 세마포를 사서 예수를 내려다가 그것으로 싸서 바위 속에 판 무덤에 넣어 두고 돌을 굴려 무덤 문에 놓으매" },
            { w:"아삽",    t:"(공회원이. 어젯밤 그 공회에.)" },
          ], lines:["세마포는 다 나갔소."] } } } },
        /* 밤에만 — 좌판이 걷힌 자리를 쓸어 담는다. 하루 값이 어땠는지는 이 사람이 안다 */
        { id:"sweeper", name:"파장 청소꾼", char:"g01_laborer", at:[8, 14], mode:"wander", dir:"down", radius:2, speed:20, rumors:["r03", "r09", "r25"], only:"night",
          lines:[
            "좌판이 다 걷혔습니다. 오늘은 일찍들 접었어요.",
            "쓸어 담은 지푸라기만 봐도 오늘 뭐가 팔렸는지 압니다.",
          ] },
        { id:"changer", name:"환전상", char:"g13_money_changer", at:[17, 10], mode:"idle", dir:"down", speed:24, rumors:["r20", "r15", "r10", "r33"], only:"day",
          lines:[
            "성전에 바칠 돈은 여기서 바꾸셔야 합니다.",
          ] },
        { id:"soldier", name:"로마 병사", char:"g22_legionary", at:[27, 12], mode:"patrol", dir:"down", speed:26, path:[[27, 12], [27, 20], [19, 20], [19, 12]], rumors:["r02", "r11", "r33"],
          lines:[
            "지나가라. 여기 서 있지 말고.",
          ] },
        { id:"kid2", name:"심부름꾼", char:"g09_girl", at:[15, 20], mode:"wander", dir:"down", radius:6, speed:42, rumors:["r07", "r04", "r25", "r33", "r34"], only:"day",
          lines:[
            "빵집 심부름 가는 길이에요!",
          ] },
        { id:"crier", name:"호객꾼", char:"g11_spice_merchant", at:[6, 10], mode:"wander", dir:"down", radius:3, speed:20, rumors:["r21", "r22", "r03", "r14", "r09", "r25"], only:"day",
          lines:[
            "오늘 들어온 물건입니다, 보고 가세요!",
          ],
          /* 아삽의 7일차 — 나드 한 옥합 값 (막 14:5) · 11일차 — 안식일이 지나자 향품을 사 간 여인들 (막 16:1) */
          story:{ asaph:{
            7:{ say:[
              { w:"호객꾼", t:"나드? 인도에서 오는 순전한 나드 말이오? 옥합 하나면…" },
              { w:"호객꾼", t:"삼백 데나리온은 넘소. 품꾼 한 해 품삯이지." },
              { w:"호객꾼", t:"왜, 누가 사 간답디까? 어제 베다니에서 그걸 한 번에 다 부었다는 말이 돌던데." },
            ], lines:["향품은 안식일 지나고 또 들어올 거요."] },
            11:{ say:[
              { w:"호객꾼", t:"어젯밤 해 지자마자 — 안식일이 지나자마자 — 여인 셋이 와서 향품을 사 갔소." },
              { w:"호객꾼", t:"막달라 마리아, 야고보의 어머니 마리아, 그리고 살로메. 그 사람 몸에 바른다고." },
              { w:"아삽",   t:"무덤 문은 큰 돌로 막았다던데." },
              { w:"호객꾼", t:"그 생각은 못 했나 보오. 아니면, 하고도 갔거나." },
            ], lines:["향품은 다 나갔소. 바르러 간다고."] } } } },
        { id:"donkey", name:"당나귀", sprite:"x15_donkey", at:[21, 20], mode:"wander", dir:"down", radius:3, speed:16, only:"day",
          lines:[
            "히힝—",
          ] },
        { id:"sheep1", name:"양", sprite:"x16_sheep", at:[2, 18], mode:"wander", dir:"down", radius:3, speed:18, only:"day",
          lines:[
            "음메—",
          ] },
      ],

      portals: [
        { c:0, r:11, to:"lower", at:[28, 12], dir:"left" },
        { c:0, r:12, to:"lower", at:[28, 13], dir:"left" },
        { c:17, r:21, to:"temple", at:[14, 1], dir:"down" },
        { c:18, r:21, to:"temple", at:[15, 1], dir:"down" },
      ]
    },

    temple: {
      name: "성전 뜰", w: 30, h: 20, dark: 0, spawn: [14, 4],

      fpal: ["f10_roman_flagstone", "f11_marble_checker", "f12_mosaic_geometric", "f13_temple_white_slab", "f14_temple_border", "f15_stone_step", "f17_cistern_water", "f19_temple_court_dirt"],
      floor: [
        "000077777777777777777777777777",
        "000077777777755557777777777777",
        "000077777777755557777777777777",
        "000077777777755557777777777777",
        "000044444444444444444444447777",
        "000033333333333333333333337777",
        "000033333333333333333333337777",
        "000033333333333333333333337777",
        "000033333331111111133333337777",
        "000033333331111111133333337777",
        "000033333331122221133333337777",
        "000033333331122221133333337777",
        "000033333331111111133333337777",
        "000033333331111111133333337777",
        "006633333333333333333333337777",
        "006633333333333333333333337777",
        "006633333333333333333333337777",
        "000044444444444444444444447777",
        "000077777777777777777777777777",
        "000077777777777777777777777777",
      ],

      dpal: [

      ],
      deco: [

      ],
      wet: [[2, 14], [2, 15], [2, 16], [3, 14], [3, 15], [3, 16]],

      objs: [
        { a:"11_temple_colonnade", c:5, r:4 },
        { a:"11_temple_colonnade", c:9, r:4 },
        { a:"11_temple_colonnade", c:17, r:4 },
        { a:"11_temple_colonnade", c:21, r:4 },
        { a:"10_synagogue", c:5, r:13, talk:["안에서 낭독 소리가 새어 나온다."] },
        { a:"07_noble_marble_mansion", c:21, r:12, talk:["대제사장 쪽 사람이 드나든다."] },
        { a:"x14_scroll_shelf", c:9, r:16, talk:["두루마리가 가지런히 꽂혀 있다."] },
        { a:"x14_scroll_shelf", c:10, r:16 },
        { a:"x08_oil_lamp_stand", c:12, r:7 },
        { a:"x08_oil_lamp_stand", c:17, r:7 },
        // game 을 적어 두면 그 앞에서 SPACE 를 눌렀을 때 작은 판(js/mini.js)이 열립니다
        { a:"x11_dove_cage", c:18, r:16, talk:["제물로 바칠 비둘기다."], game:"blemish" },
        { a:"x11_dove_cage", c:19, r:16 },
        { a:"x10_money_table", c:15, r:16, talk:["성전세를 바꾸는 탁자다."] },
        { a:"x06_water_jar", c:26, r:8, talk:["헌금함이다. 은전이 떨어질 때마다 소리가 난다."] },   // 아삽 6일차의 헌금함
        { a:"n11_jar_cluster", c:26, r:16 },
        { a:"n04_cypress", c:27, r:4 },
        { a:"n04_cypress", c:27, r:11 },
        { a:"x05_basket_pile", c:8, r:8 },
      ],

      npcs: [
        { id:"scribe", name:"서기관", char:"g18_scribe", at:[12, 15], mode:"idle", dir:"up", speed:24, rumors:["r18", "r14", "r06", "r03", "r26", "r29"], only:"day",
          lines:[
            "두루마리를 함부로 만지지 마시오.",
            "오늘은 순례자가 유독 많군.",
          ] },
        { id:"pilgrim1", name:"순례자", char:"g29_pilgrim_father", at:[14, 13], mode:"wander", dir:"down", radius:4, speed:22, rumors:["r03", "r13", "r32"], only:"day",
          lines:[
            "갈릴리에서 사흘을 걸어왔습니다.",
          ] },
        { id:"pilgrim2", name:"순례자", char:"g30_pilgrim_mother", at:[20, 9], mode:"wander", dir:"down", radius:5, speed:26, rumors:["r21", "r17", "r05", "r29", "r32"], only:"day",
          lines:[
            "이런 뜰은 처음 봅니다.",
          ] },
        /* 밤에만 — 뜰 문을 닫고 등을 켜는 당번. 낮 순례자가 섰던 자리에 선다 */
        { id:"lamplit", name:"밤 당번 레위인", char:"g20_levite", at:[14, 13], mode:"idle", dir:"down", speed:20, rumors:["r05", "r06", "r26", "r10"], only:"night",
          lines:[
            "뜰은 닫았습니다. 등만 켜 두는 중입니다.",
          ],
          /* 아삽의 4일차 밤 — 그 사람이 뜰을 둘러보고 나갔다 (막 11:11)
             아삽의 5일차 밤 — 탁자가 엎어진 뒤, 대제사장들이 모였다 (막 11:18) */
          story:{ asaph:{
            4:{ say:[
              { w:"레위인", t:"짐승을 들이시오? 늦었구려." },
              { w:"레위인", t:"해 질 녘에 그 갈릴리 사람이 제자들을 데리고 뜰에 들어왔었소." },
              { w:"레위인", t:"이것저것 다 둘러보더니, 아무것도 사지 않고 아무 말도 없이 나갔소." },
              { w:"아삽",   t:"둘러만 보고?" },
              { w:"레위인", t:"날이 저물었으니까. 베다니로 간다더군." },
            ], lines:["뜰은 닫았습니다. 등만 켜 두는 중입니다."] },
            5:{ say:[
              { w:"레위인", t:"낮에 탁자가 엎어진 자리, 아직 저 모양이오." },
              { w:"레위인", t:"대제사장들과 서기관들이 늦게까지 모여 있소. 그 사람 일로." },
              { w:"레위인", t:"없애고 싶어도 손을 못 댄다더군. 무리가 다 그 사람 가르침에 놀라고 있으니." },
              { w:"아삽",   t:"내일 좌판은 펼 수 있소?" },
              { w:"레위인", t:"펴시오. 다만 그 사람이 또 오면… 나도 모르겠소." },
            ], lines:["내일도 그 사람이 오면… 나도 모르겠소."] } } } },
        /* ══ 아삽의 5일차 — 성전 뜰이 뒤집힌 날 (막 11:15–17) ══
             예수의 말은 개역개정 그대로만 씁니다. 장면이 끝나면(sets:'cleansed') 자리를 뜹니다 */
        { id:"jesus5", name:"나사렛 예수", char:"b01_jesus", at:[15, 15], mode:"idle", dir:"down", speed:0,
          who:"asaph", days:[5], after:"stall", goneAfter:"cleansed", firm:true,   // 좌판을 연 뒤에 들어옵니다 (js/quest.js 의 mark)
          story:{ asaph:{ 5:{ say:[
            { w:"—",           t:"갈릴리 말씨의 사람이 환전 탁자 앞에 선다." },
            { w:"—",           t:"탁자가 뒤집힌다. 은전이 돌바닥에 쏟아져 구른다." },
            { w:"—",           t:"비둘기 파는 의자들이 넘어간다 — 내 의자도. 새장 문이 열린다." },
            { w:"나사렛 예수", t:"기록된 바 내 집은 만민이 기도하는 집이라 칭함을 받으리라고 하지 아니하였느냐." },
            { w:"나사렛 예수", t:"너희는 강도의 소굴을 만들었도다." },
            { w:"—",           t:"아무도 그를 막지 않는다. 경비도, 제사장도." },
            { w:"아삽",        t:"…강도라니. 저 비둘기 값이 얼마인 줄 알고." },
          ] } } },
          lines:["…"] },
        /* 탁자가 엎어진 뒤에 나와서 은전을 줍는 환전상 — 6일차에도 그 자리 */
        { id:"tchanger", name:"뜰의 환전상", char:"g13_money_changer", at:[17, 15], mode:"idle", dir:"left", speed:0,
          who:"asaph", days:[5, 6], after:"cleansed",
          story:{ asaph:{
            5:{ say:[
              { w:"환전상", t:"봤소? 봤지. 탁자째로." },
              { w:"환전상", t:"은전은 굴러가 봐야 돌바닥이오. 주우면 그만이지." },
              { w:"환전상", t:"당신 비둘기는… 저기 지붕 위에 앉았구려." },
              { w:"아삽",   t:"비둘기 열둘 중에 셋 남았소." },
              { w:"환전상", t:"어제 나귀 타고 들어온 그 사람이오. 나사렛 예수." },
            ], lines:["은전은 다 주웠소. 셈은 맞소."] },
            6:{ lines:["오늘은 탁자를 조금 물려 놓았소.", "그 사람? 오늘도 뜰에 있소. 헌금함 맞은편."] } } },
          lines:["은전 바꾸시오?"] },

        /* ══ 아삽의 6일차 — 헌금함 맞은편 (막 12:13–17, 41–44) ══
             뜰 오른편 물동이가 헌금함 자리입니다. 예수의 말은 개역개정 그대로만 씁니다 */
        { id:"jesus6", name:"나사렛 예수", char:"b01_jesus", at:[22, 9], mode:"idle", dir:"right", speed:0,
          who:"asaph", days:[6], firm:true,
          story:{ asaph:{ 6:{ say:[
            { w:"—",    t:"헌금함 맞은편. 그 사람이 앉아 있다. 어제 탁자를 엎은 그 손이다." },
            { w:"아삽", t:"(비둘기 아홉 마리. 의자 하나. 하루 장사.)" },
            { w:"—",    t:"따질 것을 장부처럼 줄줄이 셈해 왔다. 입이 열리지 않는다." },
            { w:"—",    t:"그 사람이 고개를 든다. 무엇을 사지도, 팔지도 않는 눈이다." },
            { w:"아삽", t:"…" },
          ], lines:["(헌금함 쪽을 보고 있다)"] } } },
          lines:["…"] },
        { id:"widow", name:"가난한 과부", char:"g06_old_woman", at:[25, 9], mode:"idle", dir:"right", speed:0,
          who:"asaph", days:[6],
          story:{ asaph:{ 6:{ say:[
            { w:"—",           t:"부자들이 헌금함에 은전을 쏟아 넣는다. 소리가 크다." },
            { w:"—",           t:"한 가난한 과부가 와서 두 렙돈을 넣는다. 소리가 나지 않는다." },
            { w:"아삽",        t:"(두 렙돈 — 한 고드란트. 비둘기 한 마리 값의 반의반도 안 된다.)" },
            { w:"—",           t:"맞은편에 앉은 그 사람이 제자들을 불러 말한다." },
            { w:"나사렛 예수", t:"내가 진실로 너희에게 이르노니 이 가난한 과부는 헌금함에 넣는 모든 사람보다 많이 넣었도다." },
            { w:"나사렛 예수", t:"그들은 다 그 풍족한 중에서 넣었거니와 이 과부는 그 가난한 중에서 자기의 모든 소유 곧 생활비 전부를 넣었느니라." },
          ], lines:["(빈손으로 뜰을 나선다)"] } } },
          lines:["…"] },
        { id:"pharisee6", name:"바리새인", char:"g16_pharisee", at:[21, 11], mode:"idle", dir:"up", speed:0,
          who:"asaph", days:[6],
          story:{ asaph:{ 6:{ say:[
            { w:"바리새인",    t:"선생님, 가이사에게 세금을 바치는 것이 옳으니이까, 옳지 아니하니이까?" },
            { w:"—",           t:"뜰이 조용해진다. 어느 쪽으로 답해도 걸리는 물음이다." },
            { w:"나사렛 예수", t:"데나리온 하나를 가져다가 내게 보이라." },
            { w:"—",           t:"장사꾼 주머니에는 늘 은전이 있다. 아삽이 저도 모르게 한 닢을 내민다." },
            { w:"나사렛 예수", t:"이 형상과 이 글이 누구의 것이냐?" },
            { w:"아삽",        t:"…가이사의 것이오." },
            { w:"나사렛 예수", t:"가이사의 것은 가이사에게, 하나님의 것은 하나님께 바치라." },
            { w:"—",           t:"은전이 손바닥으로 돌아온다. 어제 일은 한마디도 없다. 나를 알아보기는 했을까." },
          ], lines:["…대답을 들었으니 됐소."] } } },
          lines:["…"] },
        { id:"listen1", name:"듣는 사람", char:"g29_pilgrim_father", at:[21, 10], mode:"idle", dir:"right", speed:0,
          who:"asaph", days:[6], lines:["쉿, 들어 봅시다."] },
        { id:"listen2", name:"듣는 사람", char:"g30_pilgrim_mother", at:[23, 11], mode:"idle", dir:"up", speed:0,
          who:"asaph", days:[6], lines:["저분 말씀은 끝이 없어요."] },

        /* ══ 아삽의 7일차 — 이틀이 지나면 유월절 (막 14:1–2, 10–11) ══
             낮 — 갈릴리 말씨의 사내가 대리석 집(대제사장 쪽)으로 듭니다. 곁에 다가가면 걷기 시작해서
             문 앞에 닿으면 자리를 뜹니다 (js/quest.js 의 see · watch).
             밤 — 그 문 앞에 조합 빚쟁이가 섭니다. 내일 밤의 갈림길이 여기서 놓입니다 */
        { id:"judas7", name:"갈릴리 말씨의 사내", char:"b16_judas_iscariot", at:[16, 11], mode:"march", dir:"right", speed:28,
          path:[[16, 11], [20, 11], [20, 16], [22, 16]], trigger:"see", vanish:true,
          who:"asaph", days:[7], only:"day",
          lines:["(대리석 집 쪽을 보고 있다)"] },
        { id:"collector7", name:"조합 빚쟁이", char:"g26_wealthy_merchant", at:[24, 16], mode:"idle", dir:"left", speed:0,
          who:"asaph", days:[7], only:"night",
          story:{ asaph:{ 7:{ say:[
            { w:"빚쟁이", t:"아삽 벤 요아스. 장사는 좀 됐소?" },
            { w:"아삽",   t:"사백의 반의반도 못 됐소." },
            { w:"빚쟁이", t:"그럴 테지. 그래서 하는 말인데 — 대제사장 댁에서 그 갈릴리 사람을 두고 말해 줄 사람을 찾소." },
            { w:"빚쟁이", t:"당신은 그 사람 때문에 손해 본 사람이니, 할 말이 있을 것 아니오." },
            { w:"빚쟁이", t:"말 한마디면 이번 몫 사백 세겔을 장부에서 지워 준다더군. 내일 밤, 이 집 뜰로 오시오." },
            { w:"—",      t:"대답하지 않았다. 대답하지 않은 것을 그도 셈했을 것이다." },
          ], lines:["내일 밤, 이 집 뜰로."] } } },
          lines:["…"] },

        /* ══ 아삽의 8일차 밤 — 대제사장 집 뜰 (막 14:53–72) ══
             올리브 뜰에서 그 사람이 잡혀 온 뒤(after:'arrested')에야 뜰에 불을 피우고 사람들이 모입니다.
             화톳불은 그날 밤에만 있어야 해서 물건(objs)이 아니라 사람처럼 세웁니다 — 물건은 날을 가리지 않으니까요.
             증언을 마치면(mark:'testified') 문틈으로 공회가 보입니다. 성경 구절과 예수의 말은 개역개정 그대로만 씁니다 */
        { id:"fire8", name:"화톳불", sprite:"x07_campfire", at:[20, 17], mode:"idle", dir:"down", speed:0, firm:true, light:true,
          who:"asaph", days:[8], only:"night", after:"arrested",
          lines:["대제사장 집 아랫사람들이 쬐는 불이다."] },
        { id:"peter8", name:"불 쬐는 사람", char:"b05_peter", at:[19, 17], mode:"idle", dir:"right", speed:0,
          who:"asaph", days:[8], only:"night", after:"arrested",
          story:{ asaph:{ 8:{ say:[
            { w:"—",            t:"대제사장 집 아랫사람들이 불을 쬔다. 그 틈에 낯선 사내 하나가 섞여 앉았다." },
            { w:"—",            t:"대제사장의 여종 하나가 와서" },
            { w:"여종",         t:"너도 나사렛 예수와 함께 있었도다." },
            { w:"불 쬐는 사람", t:"나는 네가 말하는 것이 무엇인지 알지도 못하고 깨닫지도 못하겠노라." },
            { w:"—",            t:"갈릴리 말씨다. 올리브 뜰에서 흩어져 달아난 사람들 가운데 있던 얼굴이다." },
          ], lines:["(불만 보고 있다)"] } } },
          lines:["…"] },
        { id:"maid8", name:"대제사장의 여종", char:"g02_housewife", at:[20, 18], mode:"idle", dir:"up", speed:0,
          who:"asaph", days:[8], only:"night", after:"arrested",
          lines:["이 사람은 그 도당이라니까."] },
        { id:"servant8", name:"대제사장 집 사람", char:"g18_scribe", at:[22, 16], mode:"idle", dir:"down", speed:0,
          who:"asaph", days:[8], only:"night", after:"arrested",
          story:{ asaph:{ 8:{ say:[
            { w:"대제사장 집 사람", t:"아삽 벤 요아스. 왔구려." },
            { w:"—",                t:"안에서 증인들이 차례로 불려 들어갔다 나온다. 나오는 얼굴마다 셈이 안 맞는다는 표정이다." },
            { w:"—",                t:"조합 빚쟁이가 문 곁에 서 있다. 눈이 마주친다." },
            { w:"대제사장 집 사람", t:"당신 차례요." },
          ], lines:["안에서 부르면 들어가시오."] } } },
          lines:["…"] },
        { id:"jesus8b", name:"나사렛 예수", char:"b01_jesus", at:[23, 16], mode:"idle", dir:"down", speed:0, firm:true,
          who:"asaph", days:[8], only:"night", after:"testified",
          story:{ asaph:{ 8:{ say:[
            { w:"—",           t:"문이 반쯤 열려 있다. 공회가 둘러앉았고, 가운데 그 사람이 서 있다." },
            { w:"—",           t:"그 증언도 서로 일치하지 않더라" },
            { w:"대제사장",    t:"너는 아무 대답도 없느냐 이 사람들이 너를 치는 증거가 어떠하냐." },
            { w:"—",           t:"침묵하고 아무 대답도 아니하시거늘" },
            { w:"대제사장",    t:"네가 찬송 받을 이의 아들 그리스도냐." },
            { w:"나사렛 예수", t:"내가 그니라 인자가 권능자의 우편에 앉은 것과 하늘 구름을 타고 오는 것을 너희가 보리라." },
            { w:"—",           t:"대제사장이 자기 옷을 찢으며 이르되" },
            { w:"대제사장",    t:"우리가 어찌 더 증인을 요구하리요." },
            { w:"아삽",        t:{ lied:"(내 말도 그 일치하지 않는 증언 가운데 하나였다. 판결은 증언에서 나지 않았다.)",
                                   else:"(나는 아무 말도 보태지 않았다. 판결은 증언에서 나지 않았다.)" } },
            { w:"—",           t:"그들이 다 예수를 사형에 해당한 자로 정죄하고" },
          ], lines:["(문틈 너머, 서 있다)"] } } },
          lines:["…"] },
        { id:"collector8", name:"조합 빚쟁이", char:"g26_wealthy_merchant", at:[24, 16], mode:"idle", dir:"left", speed:0,
          who:"asaph", days:[8], only:"night", after:"arrested",
          lines:["(문 곁에서 기다린다)"] },

        /* ══ 아삽의 9일차 — 제9시, 성소 휘장 (막 15:33–38) ══
             아삽은 처형 장소에 가지 않습니다. 어둠이 걷힌 뒤(after:'ninth') 성소에서 레위인이 나오고,
             성 밖에서 돌아온 사람이 그 시각의 일을 전합니다 — 십자가는 말로만 전해집니다 */
        { id:"levite9", name:"성소에서 나온 레위인", char:"g20_levite", at:[14, 10], mode:"idle", dir:"down", speed:0,
          who:"asaph", days:[9], after:"ninth",
          story:{ asaph:{ 9:{ say:[
            { w:"레위인", t:"…봤소? 아니, 못 봤겠지. 여기서는 안 보이니." },
            { w:"레위인", t:"제9시에 — 어둠이 걷히던 그때 — 성소 안에서 소리가 났소." },
            { w:"—",      t:"이에 성소 휘장이 위로부터 아래까지 찢어져 둘이 되니라" },
            { w:"레위인", t:"위로부터 아래까지. 사람 손이 닿지 않는 데서부터." },
            { w:"아삽",   t:"…" },
          ], lines:["(떨리는 손으로 등잔을 다시 켠다)"] } } },
          lines:["…"] },
        /* 이 사람은 story 를 두지 않습니다 — say 가 있으면 소문(r31)이 두 번째 말 걸기로 밀리니까요 */
        { id:"pilgrim9", name:"성 밖에서 돌아온 사람", char:"g03_fisherman", at:[12, 3], mode:"idle", dir:"down", speed:0,
          who:"asaph", days:[9], after:"ninth", rumors:["r31"],
          lines:[
            "성 밖 언덕에서 오는 길이오.",
            "제9시에 그 사람이 크게 소리 질렀소. «엘리 엘리 라마 사박다니»",
            "나의 하나님, 나의 하나님 어찌하여 나를 버리셨나이까 — 그런 뜻이라더군.",
          ] },

        { id:"guard2", name:"성전 경비", char:"g20_levite", at:[8, 9], mode:"patrol", dir:"down", speed:24, path:[[8, 9], [19, 9], [19, 14], [8, 14]], rumors:["r17", "r15", "r06", "r26", "r29", "r32"],
          lines:[
            "안뜰은 이쪽이 아닙니다.",
          ] },
      ],

      /* 계단 네 줄(13~16) 어느 줄로 올라가도 시장으로 — 가장자리 줄만 막혀 있었습니다 */
      portals: [
        { c:13, r:0, to:"market", at:[17, 20], dir:"up" },
        { c:14, r:0, to:"market", at:[17, 20], dir:"up" },
        { c:15, r:0, to:"market", at:[18, 20], dir:"up" },
        { c:16, r:0, to:"market", at:[18, 20], dir:"up" },
      ]
    },

    gate: {
      name: "성문", w: 30, h: 22, dark: 0, spawn: [14, 8],

      fpal: ["f01_packed_dirt", "f02_dirt_gravel", "f09_limestone_slab", "f10_roman_flagstone", "f15_stone_step"],
      floor: [
        "222222222222222222222222222222",
        "222222222222222222222222222222",
        "222222222222222222222222222222",
        "222222222222222222222222222222",
        "222222222222222222222222222222",
        "333333333333344433333333333333",
        "333333333333311133333333333333",
        "333333333333311133333333333333",
        "333333333333311133333333333333",
        "333333333333311133333333333333",
        "333333333333311133333333333333",
        "333333333333311133333333333333",
        "333333333333311133333333333333",
        "333333333333311133333333333333",
        "333333333333311133333333333333",
        "333333333333311133333333333333",
        "333333333333311133333333333333",
        "333333333333311133333333333333",
        "333333333333311133333333333333",
        "333333333333311133333333333333",
        "000000000000011100000000000000",
        "000000000000011100000000000000",
      ],

      dpal: [
        "cw_base_mid", "cw_cap_left", "cw_cap_mid", "cw_cap_right",
        "cw_wall_left", "cw_wall_mid", "cw_wall_right", "tr_cap_mid",
        "tr_face_left", "tr_face_mid", "tr_face_right", "tr_stair_cap",
        "tr_stair_mid",
      ],
      deco: [
        [0, 2, 1, 1], [1, 2, 2, 1], [2, 2, 2, 1], [3, 2, 2, 1], [4, 2, 2, 1], [5, 2, 2, 1], [6, 2, 2, 1], [7, 2, 2, 1],
        [8, 2, 2, 1], [9, 2, 2, 1], [10, 2, 2, 1], [11, 2, 2, 1], [12, 2, 2, 1], [13, 2, 2, 1], [14, 2, 2, 1], [15, 2, 2, 1],
        [16, 2, 2, 1], [17, 2, 2, 1], [18, 2, 2, 1], [19, 2, 2, 1], [20, 2, 2, 1], [21, 2, 2, 1], [22, 2, 2, 1], [23, 2, 2, 1],
        [24, 2, 2, 1], [25, 2, 2, 1], [26, 2, 2, 1], [27, 2, 2, 1], [28, 2, 2, 1], [29, 2, 3, 1], [0, 3, 4, 1], [1, 3, 5, 1],
        [2, 3, 5, 1], [3, 3, 5, 1], [4, 3, 5, 1], [5, 3, 5, 1], [6, 3, 5, 1], [7, 3, 5, 1], [8, 3, 5, 1], [9, 3, 5, 1],
        [10, 3, 5, 1], [11, 3, 5, 1], [12, 3, 5, 1], [13, 3, 5, 1], [14, 3, 5, 1], [15, 3, 5, 1], [16, 3, 5, 1], [17, 3, 5, 1],
        [18, 3, 5, 1], [19, 3, 5, 1], [20, 3, 5, 1], [21, 3, 5, 1], [22, 3, 5, 1], [23, 3, 5, 1], [24, 3, 5, 1], [25, 3, 5, 1],
        [26, 3, 5, 1], [27, 3, 5, 1], [28, 3, 5, 1], [29, 3, 6, 1], [0, 4, 0, 1], [1, 4, 0, 1], [2, 4, 0, 1], [3, 4, 0, 1],
        [4, 4, 0, 1], [5, 4, 0, 1], [6, 4, 0, 1], [7, 4, 0, 1], [8, 4, 0, 1], [9, 4, 0, 1], [10, 4, 0, 1], [11, 4, 0, 1],
        [12, 4, 0, 1], [13, 4, 0, 1], [14, 4, 0, 1], [15, 4, 0, 1], [16, 4, 0, 1], [17, 4, 0, 1], [18, 4, 0, 1], [19, 4, 0, 1],
        [20, 4, 0, 1], [21, 4, 0, 1], [22, 4, 0, 1], [23, 4, 0, 1], [24, 4, 0, 1], [25, 4, 0, 1], [26, 4, 0, 1], [27, 4, 0, 1],
        [28, 4, 0, 1], [29, 4, 0, 1], [0, 17, 7, 1], [1, 17, 7, 1], [2, 17, 7, 1], [3, 17, 7, 1], [4, 17, 7, 1], [5, 17, 7, 1],
        [6, 17, 7, 1], [7, 17, 7, 1], [8, 17, 7, 1], [9, 17, 7, 1], [10, 17, 7, 1], [11, 17, 7, 1], [12, 17, 7, 1], [13, 17, 11, 0],
        [14, 17, 11, 0], [15, 17, 11, 0], [16, 17, 7, 1], [17, 17, 7, 1], [18, 17, 7, 1], [19, 17, 7, 1], [20, 17, 7, 1], [21, 17, 7, 1],
        [22, 17, 7, 1], [23, 17, 7, 1], [24, 17, 7, 1], [25, 17, 7, 1], [26, 17, 7, 1], [27, 17, 7, 1], [28, 17, 7, 1], [29, 17, 7, 1],
        [0, 18, 8, 1], [1, 18, 9, 1], [2, 18, 9, 1], [3, 18, 9, 1], [4, 18, 9, 1], [5, 18, 9, 1], [6, 18, 9, 1], [7, 18, 9, 1],
        [8, 18, 9, 1], [9, 18, 9, 1], [10, 18, 9, 1], [11, 18, 9, 1], [12, 18, 10, 1], [13, 18, 12, 0], [14, 18, 12, 0], [15, 18, 12, 0],
        [16, 18, 8, 1], [17, 18, 9, 1], [18, 18, 9, 1], [19, 18, 9, 1], [20, 18, 9, 1], [21, 18, 9, 1], [22, 18, 9, 1], [23, 18, 9, 1],
        [24, 18, 9, 1], [25, 18, 9, 1], [26, 18, 9, 1], [27, 18, 9, 1], [28, 18, 9, 1], [29, 18, 10, 1], [0, 19, 8, 1], [1, 19, 9, 1],
        [2, 19, 9, 1], [3, 19, 9, 1], [4, 19, 9, 1], [5, 19, 9, 1], [6, 19, 9, 1], [7, 19, 9, 1], [8, 19, 9, 1], [9, 19, 9, 1],
        [10, 19, 9, 1], [11, 19, 9, 1], [12, 19, 10, 1], [13, 19, 12, 0], [14, 19, 12, 0], [15, 19, 12, 0], [16, 19, 8, 1], [17, 19, 9, 1],
        [18, 19, 9, 1], [19, 19, 9, 1], [20, 19, 9, 1], [21, 19, 9, 1], [22, 19, 9, 1], [23, 19, 9, 1], [24, 19, 9, 1], [25, 19, 9, 1],
        [26, 19, 9, 1], [27, 19, 9, 1], [28, 19, 9, 1], [29, 19, 10, 1],
      ],
      wet: [],

      objs: [
        { a:"x01_city_gate", c:12, r:0, talk:["이중 문루가 성벽을 뚫고 서 있다.", "문 밖은 올리브 뜰이다."], to:"grove", at:[16, 3], dir:"down" },
        { a:"08_roman_barracks", c:2, r:6, talk:["병사들의 숙소다. 함부로 들어갈 수 없다."] },
        { a:"09_watchtower", c:7, r:5, talk:["망루 위에서 성문을 내려다본다."] },
        { a:"01_basic_mudbrick_house", c:24, r:6, talk:["성문 옆 문지기의 집이다."] },
        { a:"03_awning_house", c:26, r:6 },
        { a:"06_arched_warehouse", c:20, r:6, talk:["성 안으로 들일 짐을 쟁여 두는 곳이다."] },
        { a:"x12_cart", c:5, r:12, talk:["성 안으로 들일 짐이 실려 있다."] },
        { a:"x12_cart", c:22, r:14 },
        { a:"x13_grain_sacks", c:7, r:12 },
        { a:"x13_grain_sacks", c:8, r:12 },
        { a:"x07_campfire", c:18, r:12, talk:["보초가 쬐는 불이다."] },
        { a:"x05_basket_pile", c:17, r:15 },
        { a:"x05_basket_pile", c:4, r:15 },
        { a:"x06_water_jar", c:25, r:12 },
        { a:"x06_water_jar", c:10, r:15 },
        { a:"x08_oil_lamp_stand", c:11, r:9 },
        { a:"n08_rock_cluster", c:28, r:10 },
        { a:"n08_rock_cluster", c:2, r:16 },
        { a:"n06_dry_thistle", c:6, r:21 },
        { a:"n06_dry_thistle", c:26, r:21 },
        { a:"n11_jar_cluster", c:20, r:10 },
        { a:"n05_shrub", c:29, r:15 },
      ],

      npcs: [
        /* ══ 요엘의 조우 사다리 — 기획안 5절 «돌아오는 길» ══
           만나는 차례가 곧 캐릭터 고르기 화면의 차례입니다.
           거절 → 무시 → 불가 → 받아줌 → 봄 으로 반응이 한 계단씩 좋아집니다.
           meet 는 요엘의 수첩 몇 번 칸이 채워지는가 (js/joel.js 의 SHEET)

           needs:"branch" — 손에 가지가 있어야 말이 걸립니다. 건넬 것이 있어야 건네는 장면이 되니까요.
           real — 만나고 나면 머리 위 이름표가 «요엘이 붙인 이름» 에서 진짜 이름으로 바뀝니다.
                  수첩에는 아이가 붙인 이름 그대로 남습니다 (그게 아이가 기억하는 방식이라서)

           ② 닛시 — 야단치면서도 받아 줍니다 */
        { id:"nitssi", name:"문 지키는 사람", real:"닛시", char:"p2_nitssi", at:[16, 13], mode:"idle", dir:"down", speed:22,
          who:"joel", meet:2, needs:"branch", gives:true,
          say:[
            { w:"닛시", t:"뛰지 마라, 꼬맹아." },
            { w:"요엘", t:"아저씨도 하나 가지실래요?" },
            { w:"닛시", t:"…뛰지 말라니까." },
          ],
          lines:["뛰지 말라니까."] },

        /* ① 아삽 — 돌아오는 길 첫 사람. 귀찮아한다 (본편 1번 이야기의 주인공 · 그의 회차에서도 같은 이름) */
        { id:"asaph", name:"짐승 파는 사람", real:"아삽", char:"p1_asaph", at:[22, 13], mode:"idle", dir:"left", speed:20,
          who:"joel", meet:1, needs:"branch",
          say:[
            { w:"요엘",   t:"아저씨, 이거 하나 드려요?" },
            { w:"아삽",   t:"얘, 비켜라. 짐승이 놀란다." },
            { w:"요엘",   t:"…네." },
          ],
          lines:["비켜라. 짐승이 놀란다."] },

        /* ③ 롱기누스 — 인파를 세며 목판에 적는다. 요엘을 보지 않는다 */
        { id:"longinus", name:"글씨 쓰는 군인", real:"롱기누스", char:"p3_longinus", at:[10, 14], mode:"idle", dir:"down", speed:20,
          who:"joel", meet:3, needs:"branch",
          say:[
            { w:"요엘", t:"아저씨, 이거…" },
            { w:"—",    t:"목판에 숫자를 적는다. 고개를 들지 않는다." },
            { w:"요엘", t:"…아저씨?" },
          ],
          lines:["(목판에 숫자를 적고 있다)"] },

        /* ══ 아삽의 4일차(종려주일) — 요엘의 하루와 같은 날, 같은 성문 ══
             요엘이 가지를 내밀던 장면을 이번에는 짐승 파는 사람 쪽에서 봅니다 */
        { id:"drover", name:"양 떼 몰이꾼", char:"g04_shepherd", at:[22, 13], mode:"idle", dir:"left", speed:18,
          who:"asaph", days:[4],
          story:{ asaph:{ 4:{ say:[
            { w:"몰이꾼", t:"아삽 형님, 약조한 대로요. 어린양 열둘, 비둘기 두 장." },
            { w:"아삽",   t:"흠은?" },
            { w:"몰이꾼", t:"제가 다 봤지요. 내일이면 값이 두 배라던데요." },
            { w:"아삽",   t:"내일 값은 내일 매긴다. 오늘은 성문이나 빠져나가자." },
            { w:"몰이꾼", t:"그게… 오늘은 어려울 겁니다. 성 밖에서 무리가 몰려와요. 다들 가지를 꺾어 들고." },
          ], lines:["성 밖에서 무리가 몰려와요. 다들 가지를 꺾어 들고."] } } },
          lines:["양은 제가 몰지요."] },
        { id:"dsheep1", name:"어린양", sprite:"x16_sheep", at:[24, 14], mode:"wander", dir:"down", radius:1, speed:14,
          who:"asaph", days:[4], lines:["매에—"] },
        { id:"dsheep2", name:"어린양", sprite:"x16_sheep", at:[24, 13], mode:"wander", dir:"down", radius:1, speed:12,
          who:"asaph", days:[4], lines:["매에—"] },
        { id:"joelkid", name:"가지 든 아이", char:"p0_joel", at:[18, 13], mode:"idle", dir:"right", speed:30,
          who:"asaph", days:[4], after:"drove", goneAfter:"kidran",   // 짐승을 넘겨받은 뒤에 길을 막습니다
          story:{ asaph:{ 4:{ say:[
            { w:"아이", t:"아저씨, 가지 하나 드릴까요?" },
            { w:"아삽", t:"얘, 비켜라. 짐승이 놀란다." },
            { w:"아이", t:"…네." },
            { w:"—",    t:"아이가 가지를 거두고 문 지키는 사람 쪽으로 뛰어간다." },
          ], lines:["(가지를 꼭 쥐고 문 쪽을 보고 있다)"] } } },
          lines:["…"] },

        /* ══ 아삽의 8일차 밤 — 검과 몽치를 가진 무리 (막 14:43) ══
             횃불을 든 앞장선 사내 뒤로 무리가 성문을 나섭니다. 앞장선 사내 곁에 다가가면 걷기 시작하고(trigger),
             나머지는 그를 따라(lead) 문루 아래까지 걸어가 성 밖으로 사라집니다(vanish) */
        { id:"torch8", name:"앞장선 사내", char:"b16_judas_iscariot", at:[14, 13], mode:"march", dir:"up", speed:30, light:true,
          path:[[14, 13], [14, 6]], trigger:"see", vanish:true,
          who:"asaph", days:[8], only:"night",
          lines:["…"] },
        { id:"mob8a", name:"검을 든 사람", char:"g20_levite", at:[13, 14], mode:"march", dir:"up", speed:30, light:true,
          path:[[13, 14], [13, 7]], lead:"torch8", vanish:true,
          who:"asaph", days:[8], only:"night",
          lines:["비켜라."] },
        { id:"mob8b", name:"몽치를 든 사람", char:"g01_laborer", at:[15, 14], mode:"march", dir:"up", speed:30,
          path:[[15, 14], [15, 7]], lead:"torch8", vanish:true,
          who:"asaph", days:[8], only:"night",
          lines:["비켜라."] },
        { id:"mob8c", name:"검을 든 사람", char:"g20_levite", at:[14, 15], mode:"march", dir:"up", speed:30, light:true,
          path:[[14, 15], [14, 8]], lead:"torch8", vanish:true,
          who:"asaph", days:[8], only:"night",
          lines:["비켜라."] },

        /* ══ 아삽의 9일차 — 병영 뜰, 총독이 무리에게 묻는다 (막 15:1–15) ══
             판결이 나면(sets:'sentenced') 결박된 사람과 바라바는 자리를 뜨고, 끌려 나가는 행렬이 문루로 나갑니다 (막 15:20–21).
             빚쟁이는 그날 밤 거짓 증언을 한 회차(after:'lied')에만 곁에 섭니다. 성경 구절과 예수의 말은 개역개정 그대로만 씁니다 */
        { id:"pilate9", name:"총독", char:"b17_pontius_pilate", at:[3, 9], mode:"idle", dir:"down", speed:0, firm:true,
          who:"asaph", days:[9], goneAfter:"ninth",
          story:{ asaph:{ 9:{ say:[
            { w:"—",           t:"병영 뜰. 결박된 사람이 총독 앞에 서 있다. 대제사장들이 곁에서 여러 가지로 고발한다." },
            { w:"총독",        t:"네가 유대인의 왕이냐." },
            { w:"나사렛 예수", t:"네 말이 옳도다." },
            { w:"총독",        t:"아무 대답도 없느냐 그들이 얼마나 많은 것으로 너를 고발하는가 보라." },
            { w:"—",           t:"예수께서 다시 아무 말씀으로도 대답하지 아니하시니 빌라도가 놀랍게 여기더라" },
            { w:"—",           t:"명절이 되면 백성들이 요구하는 대로 죄수 한 사람을 놓아 주는 전례가 있더니" },
            { w:"—",           t:"민란을 꾸미고 그 민란중에 살인하고 체포된 자 중에 바라바라 하는 자가 있는지라" },
            { w:"총독",        t:"너희는 내가 유대인의 왕을 너희에게 놓아 주기를 원하느냐." },
            { w:"—",           t:"그러나 대제사장들이 무리를 충동하여 도리어 바라바를 놓아 달라 하게 하니" },
            { w:"총독",        t:"그러면 너희가 유대인의 왕이라 하는 이를 내가 어떻게 하랴." },
            { w:"무리",        t:"그를 십자가에 못 박게 하소서!" },
            { w:"총독",        t:"어찜이냐 무슨 악한 일을 하였느냐." },
            { w:"무리",        t:"십자가에 못 박게 하소서!" },
            { w:"아삽",        t:{ lied:"(곁에서 빚쟁이가 어깨를 친다. 목이 먼저 움직인다 — 십자가에 못 박게 하소서.)",
                                   else:"(입이 열리지 않는다. 아무도 내 입을 보지 않는다.)" } },
            { w:"—",           t:"빌라도가 무리에게 만족을 주고자 하여 바라바는 놓아 주고 예수는 채찍질하고 십자가에 못 박히게 넘겨 주니라" },
          ], lines:["(무리를 내려다본다)"] } } },
          lines:["…"] },
        { id:"jesus9a", name:"결박된 사람", char:"b01_jesus", at:[5, 9], mode:"idle", dir:"down", speed:0, firm:true,
          who:"asaph", days:[9], goneAfter:"sentenced",
          lines:["(아무 말씀으로도 대답하지 않는다)"] },
        { id:"barabbas9", name:"바라바", char:"b24_barabbas", at:[1, 9], mode:"idle", dir:"down", speed:0,
          who:"asaph", days:[9], goneAfter:"sentenced",
          lines:["(묶인 손으로 무리를 본다)"] },
        { id:"jesus9", name:"나사렛 예수", char:"b01_jesus", at:[9, 10], mode:"march", dir:"right", speed:22, firm:true,
          path:[[9, 10], [13, 10], [13, 6]], trigger:"see", vanish:true,
          who:"asaph", days:[9], after:"sentenced",
          lines:["…"] },
        { id:"simon9", name:"구레네 사람", char:"b23_simon_cyrene", at:[8, 10], mode:"march", dir:"right", speed:22,
          path:[[8, 10], [12, 10], [12, 7]], lead:"jesus9", vanish:true,
          who:"asaph", days:[9], after:"sentenced",
          lines:["(무거운 나무를 지고 간다)"] },
        { id:"sold9", name:"로마 병사", char:"g22_legionary", at:[10, 10], mode:"march", dir:"right", speed:22, firm:true,
          path:[[10, 10], [14, 10], [14, 7]], lead:"jesus9", vanish:true,
          who:"asaph", days:[9], after:"sentenced",
          lines:["물러서라."] },
        { id:"collector9", name:"조합 빚쟁이", char:"g26_wealthy_merchant", at:[6, 11], mode:"idle", dir:"up", speed:0,
          who:"asaph", days:[9], after:"lied", goneAfter:"ninth",
          lines:["간밤에 한 말이 있잖소. 오늘은 목소리만 보태면 되오."] },
        /* 외치는 무리 — 판결이 날 때까지 «십자가에 못 박게 하소서!» 를 외치고(hush), 제9시에 흩어집니다 */
        { id:"cr9a", name:"외치는 사람", char:"g29_pilgrim_father",  at:[1, 11],  mode:"idle", dir:"up", speed:0, who:"asaph", days:[9], crowd:true, murmur:"십자가에 못 박게 하소서!", hush:"sentenced", goneAfter:"ninth", lines:["…"] },
        { id:"cr9b", name:"외치는 사람", char:"g30_pilgrim_mother",  at:[2, 11],  mode:"idle", dir:"up", speed:0, who:"asaph", days:[9], crowd:true, murmur:"십자가에 못 박게 하소서!", hush:"sentenced", goneAfter:"ninth", lines:["…"] },
        { id:"cr9c", name:"외치는 사람", char:"g08_boy",             at:[3, 11],  mode:"idle", dir:"up", speed:0, who:"asaph", days:[9], crowd:true, murmur:"십자가에 못 박게 하소서!", hush:"sentenced", goneAfter:"ninth", lines:["…"] },
        { id:"cr9d", name:"외치는 사람", char:"g01_laborer",         at:[4, 11],  mode:"idle", dir:"up", speed:0, who:"asaph", days:[9], crowd:true, murmur:"십자가에 못 박게 하소서!", hush:"sentenced", goneAfter:"ninth", lines:["…"] },
        { id:"cr9e", name:"외치는 사람", char:"g32_diaspora_pilgrim",at:[7, 11],  mode:"idle", dir:"up", speed:0, who:"asaph", days:[9], crowd:true, murmur:"십자가에 못 박게 하소서!", hush:"sentenced", goneAfter:"ninth", lines:["…"] },
        { id:"cr9f", name:"외치는 사람", char:"g06_old_woman",       at:[8, 11],  mode:"idle", dir:"up", speed:0, who:"asaph", days:[9], crowd:true, murmur:"십자가에 못 박게 하소서!", hush:"sentenced", goneAfter:"ninth", lines:["…"] },
        { id:"cr9g", name:"외치는 사람", char:"g03_fisherman",       at:[9, 11],  mode:"idle", dir:"up", speed:0, who:"asaph", days:[9], crowd:true, murmur:"십자가에 못 박게 하소서!", hush:"sentenced", goneAfter:"ninth", lines:["…"] },
        { id:"cr9h", name:"외치는 사람", char:"g09_girl",            at:[10, 11], mode:"idle", dir:"up", speed:0, who:"asaph", days:[9], crowd:true, murmur:"십자가에 못 박게 하소서!", hush:"sentenced", goneAfter:"ninth", lines:["…"] },
        { id:"cr9i", name:"외치는 사람", char:"g31_traveler",        at:[2, 13],  mode:"idle", dir:"up", speed:0, who:"asaph", days:[9], crowd:true, murmur:"십자가에 못 박게 하소서!", hush:"sentenced", goneAfter:"ninth", lines:["…"] },
        { id:"cr9j", name:"외치는 사람", char:"g05_old_man",         at:[9, 13],  mode:"idle", dir:"up", speed:0, who:"asaph", days:[9], crowd:true, murmur:"십자가에 못 박게 하소서!", hush:"sentenced", goneAfter:"ninth", lines:["…"] },

        { id:"gatekeep", name:"문지기", char:"g23_centurion", at:[17, 7], mode:"idle", dir:"left", speed:24, rumors:["r23", "r02", "r07", "r30", "r35"],
          lines:[
            "해 지기 전에 돌아오시오.",
            "밤에는 문을 닫습니다.",
          ] },
        { id:"legion", name:"로마 군단병", char:"g22_legionary", at:[11, 11], mode:"patrol", dir:"down", speed:28, path:[[11, 11], [20, 11], [20, 16], [11, 16]], rumors:["r11", "r30"],
          lines:[
            "통행증은 있소?",
          ] },
        { id:"trader", name:"대상 상인", char:"g26_wealthy_merchant", at:[24, 16], mode:"wander", dir:"down", radius:4, speed:20, rumors:["r16", "r07", "r01", "r30", "r31"],
          lines:[
            "낙타는 성 밖에 두고 왔습니다.",
          ] },
        { id:"porter", name:"문지기 조수", char:"g01_laborer", at:[6, 9], mode:"wander", dir:"down", radius:3, speed:24, rumors:["r22", "r11", "r02", "r30", "r35"],
          lines:[
            "짐은 저쪽에 부리세요.",
          ] },
        { id:"donkey2", name:"당나귀", sprite:"x15_donkey", at:[21, 20], mode:"wander", dir:"down", radius:4, speed:15,
          lines:[
            "히힝—",
          ] },
      ],

      portals: [
        { c:13, r:21, to:"lower", at:[14, 3], dir:"down" },
        { c:14, r:21, to:"lower", at:[15, 3], dir:"down" },
        { c:15, r:21, to:"lower", at:[15, 3], dir:"down" },   // 성벽 틈(13~15) 오른쪽 줄도
        /* 문루 아래 돌계단 — 걸어 들어가면 문 밖(올리브 뜰)입니다.
           다른 길목은 다 걸어서 넘어가는데 여기만 SPACE 를 눌러야 해서, 처음 하는 사람이
           문루 앞에서 위로만 밀다 멈춰 서곤 했습니다. 문루 앞 SPACE 도 그대로 됩니다.
           올리브 뜰에서 돌아오면 바로 아래 칸(6행)에 서므로, 키를 누른 채 되튕기지 않게
           main.js 의 portalArm 이 한 번 발을 떼거나 조금 걸어 나간 뒤에야 길목을 엽니다 */
        { c:13, r:5, to:"grove", at:[16, 3], dir:"down" },
        { c:14, r:5, to:"grove", at:[16, 3], dir:"down" },
        { c:15, r:5, to:"grove", at:[16, 3], dir:"down" },
      ]
    },

    grove: {
      name: "올리브 뜰", w: 32, h: 24, dark: 0, spawn: [16, 4],

      fpal: ["f01_packed_dirt", "f02_dirt_gravel", "f03_mud_puddle", "f17_cistern_water", "f18_dry_grass", "f19_temple_court_dirt"],
      floor: [
        "44444444444444444444444444444444",
        "44444444444444444444444444444444",
        "44444444444444400044444444444444",
        "44444444444444400044444444444444",
        "44444444444444400044444444444444",
        "44433334444444400044444444444444",
        "44433334444444400044444444444444",
        "44433334444444400044444444444444",
        "44444444444444400044444444444444",
        "44444444444444400044444444444444",
        "44444444444444400044444444444444",
        "44444444444444400044444444244444",
        "44444444444444400044444444444444",
        "11111111111111111111111111111111",
        "11111111111111111111111111111111",
        "44444444444444400044444444444444",
        "44444444244444400044444444444444",
        "44444444444444400044455555555554",
        "44444444444444400044455555555554",
        "44444444444444400044455555555554",
        "44444444444444400044455555555554",
        "44442444444444400044455555555554",
        "44444444444444400044455555555554",
        "44444444444444400044444444444444",
      ],

      dpal: [
        "cw_base_mid", "cw_wall_left", "cw_wall_mid", "cw_wall_right",
      ],
      deco: [
        [0, 0, 1, 1], [1, 0, 2, 1], [2, 0, 2, 1], [3, 0, 2, 1], [4, 0, 2, 1], [5, 0, 2, 1], [6, 0, 2, 1], [7, 0, 2, 1],
        [8, 0, 2, 1], [9, 0, 2, 1], [10, 0, 2, 1], [11, 0, 2, 1], [12, 0, 2, 1], [13, 0, 2, 1], [14, 0, 2, 1], [15, 0, 2, 1],
        [16, 0, 2, 1], [17, 0, 2, 1], [18, 0, 2, 1], [19, 0, 2, 1], [20, 0, 2, 1], [21, 0, 2, 1], [22, 0, 2, 1], [23, 0, 2, 1],
        [24, 0, 2, 1], [25, 0, 2, 1], [26, 0, 2, 1], [27, 0, 2, 1], [28, 0, 2, 1], [29, 0, 2, 1], [30, 0, 2, 1], [31, 0, 3, 1],
        [0, 1, 0, 1], [1, 1, 0, 1], [2, 1, 0, 1], [3, 1, 0, 1], [4, 1, 0, 1], [5, 1, 0, 1], [6, 1, 0, 1], [7, 1, 0, 1],
        [8, 1, 0, 1], [9, 1, 0, 1], [10, 1, 0, 1], [11, 1, 0, 1], [12, 1, 0, 1], [13, 1, 0, 1], [14, 1, 0, 1], [15, 1, 0, 0],
        [16, 1, 0, 0], [17, 1, 0, 0], [18, 1, 0, 1], [19, 1, 0, 1], [20, 1, 0, 1], [21, 1, 0, 1], [22, 1, 0, 1], [23, 1, 0, 1],
        [24, 1, 0, 1], [25, 1, 0, 1], [26, 1, 0, 1], [27, 1, 0, 1], [28, 1, 0, 1], [29, 1, 0, 1], [30, 1, 0, 1], [31, 1, 0, 1],
      ],
      wet: [[3, 5], [3, 6], [3, 7], [4, 5], [4, 6], [4, 7], [5, 5], [5, 6], [5, 7], [6, 5], [6, 6], [6, 7]],

      objs: [
        { a:"n01_olive_tree", c:1, r:8, talk:["옹이가 굵은 늙은 올리브다."] },
        { a:"n01_olive_tree", c:5, r:9 },
        { a:"n01_olive_tree", c:9, r:8 },
        { a:"n01_olive_tree", c:24, r:4 },
        { a:"n01_olive_tree", c:28, r:8 },
        { a:"n03_fig_tree", c:19, r:7, talk:["잎이 무성한데 열매는 없다."] },
        { a:"n03_fig_tree", c:12, r:4 },
        { a:"n03_fig_tree", c:27, r:20 },
        /* ── 종려나무 세 그루 — 요엘의 하루에서 가지를 꺾는 나무입니다 (js/joel.js).
             pick 은 이 나무에서 몇 개나 꺾이는지, high 는 «안 닿는 가지» 입니다.
             다른 회차에서는 pick 이 그냥 무시되고 여느 나무처럼 살펴보기만 됩니다 ── */
        { a:"n02_date_palm", c:5, r:18, pick:2, talk:["대추야자가 높이 매달려 있다."] },
        { a:"n02_date_palm", c:10, r:19, pick:2, talk:["잎이 넓게 늘어진 종려나무다."] },
        { a:"n02_date_palm", c:1, r:20, pick:1, high:true, talk:["가지가 높다. 손이 안 닿는다."] },
        { a:"n08_rock_cluster", c:3, r:21, stone:true, talk:["주먹만 한 돌이 굴러 있다."] },
        { a:"n04_cypress", c:30, r:3 },
        { a:"n04_cypress", c:30, r:12 },
        { a:"n09_vine_trellis", c:21, r:11, talk:["포도 시렁 아래가 서늘하다."] },
        { a:"n10_stone_well", c:9, r:11, talk:["두레박이 걸려 있다. 물이 맑다."] },
        { a:"n12_olive_press", c:25, r:19, talk:["올리브를 눌러 기름을 짜는 틀이다."] },
        { a:"n07_boulder", c:2, r:3, talk:["바위 그늘에 누가 쉬었던 자국이 있다."] },
        { a:"n07_boulder", c:12, r:21 },
        { a:"n08_rock_cluster", c:16, r:6 },
        { a:"n08_rock_cluster", c:29, r:15 },
        { a:"n08_rock_cluster", c:7, r:3 },
        { a:"n05_shrub", c:8, r:5 },
        { a:"n05_shrub", c:27, r:23 },
        { a:"n05_shrub", c:19, r:16 },
        { a:"n05_shrub", c:3, r:12 },
        { a:"n06_dry_thistle", c:12, r:2 },
        { a:"n06_dry_thistle", c:20, r:22 },
        { a:"n06_dry_thistle", c:24, r:15 },
        { a:"x07_campfire", c:18, r:18, talk:["밤새 지킨 불이다."] },
        { a:"x06_water_jar", c:11, r:12 },
        { a:"x05_basket_pile", c:23, r:21 },
        { a:"n11_jar_cluster", c:24, r:22 },
        { a:"x13_grain_sacks", c:22, r:20 },
      ],

      npcs: [
        /* ══ 아삽의 8일차 밤 — 올리브 뜰 (막 14:43–50) ══
             횃불이 한곳에 모여 있습니다. 장면이 끝나면(sets:'arrested') 모두 자리를 뜹니다 —
             잡혀 간 사람은 그 밤 성전 뜰의 대리석 집 앞(대제사장 집 뜰)에서 다시 보입니다. 예수의 말은 개역개정 그대로만 씁니다 */
        { id:"jesus8", name:"나사렛 예수", char:"b01_jesus", at:[16, 10], mode:"idle", dir:"down", speed:0, firm:true,
          who:"asaph", days:[8], only:"night", goneAfter:"arrested",
          story:{ asaph:{ 8:{ say:[
            { w:"—",           t:"올리브 뜰. 횃불이 한곳에 모여 있다." },
            { w:"—",           t:"이에 와서 곧 예수께 나아와 랍비여 하고 입을 맞추니" },
            { w:"—",           t:"그들이 예수께 손을 대어 잡거늘" },
            { w:"나사렛 예수", t:"너희가 강도를 잡는 것 같이 검과 몽치를 가지고 나를 잡으러 나왔느냐." },
            { w:"나사렛 예수", t:"내가 날마다 너희와 함께 성전에 있으면서 가르쳤으되 너희가 나를 잡지 아니하였도다 그러나 이는 성경을 이루려 함이니라." },
            { w:"—",           t:"제자들이 다 예수를 버리고 도망하니라" },
            { w:"아삽",        t:"(날마다 성전에. 나도 그 뜰에 날마다 있었다.)" },
          ] } } },
          lines:["…"] },
        { id:"judas8", name:"앞장선 사내", char:"b16_judas_iscariot", at:[17, 10], mode:"idle", dir:"left", speed:0, light:true,
          who:"asaph", days:[8], only:"night", goneAfter:"arrested",
          lines:["…"] },
        { id:"mob8d", name:"검을 든 사람", char:"g20_levite", at:[15, 11], mode:"idle", dir:"up", speed:0, light:true,
          who:"asaph", days:[8], only:"night", goneAfter:"arrested",
          lines:["물러서시오."] },
        { id:"mob8e", name:"몽치를 든 사람", char:"g01_laborer", at:[17, 11], mode:"idle", dir:"up", speed:0,
          who:"asaph", days:[8], only:"night", goneAfter:"arrested",
          lines:["물러서시오."] },

        /* ══ 아삽의 11일차 — 안식 후 첫날 (막 16:1–8) ══
             바위(무덤) 곁에 굴려진 돌이 비켜나 있습니다. 돌도 그날에만 있어야 해서 sprite 를 단 사람처럼 세웁니다.
             여인들은 무서워 아무에게 아무 말도 하지 못합니다 — 그래서 대사도 거기서 멈춥니다 */
        { id:"stone11", name:"굴려진 돌", sprite:"n07_boulder", at:[4, 3], mode:"idle", dir:"down", speed:0, firm:true,
          who:"asaph", days:[11],
          story:{ asaph:{ 11:{ say:[
            { w:"—",    t:"바위 곁에 큰 돌 하나가 비켜나 있다. 무덤 문을 막았던 돌이다." },
            { w:"—",    t:"눈을 들어본즉 벌써 돌이 굴려져 있는데 그 돌이 심히 크더라" },
            { w:"아삽", t:"(여인 셋이서는 못 굴린다. 장정 넷이라도 품삯을 넉넉히 줘야 한다.)" },
          ], lines:["(무덤 문에서 비켜나 있다)"] } } },
          // sprite 를 단 것은 이야기를 들은 뒤 머리 위 한 마디로만 답합니다(main.js 의 barks) — 그 한 마디는 이 lines 에서 옵니다
          lines:["(무덤 문에서 비켜나 있다)"] },
        { id:"woman11", name:"떨고 있는 여인", char:"b03_mary_magdalene", at:[6, 4], mode:"idle", dir:"right", speed:0,
          who:"asaph", days:[11],
          story:{ asaph:{ 11:{ say:[
            { w:"—",    t:"여인 하나가 무덤 쪽에서 뛰어나온다. 둘이 뒤따른다. 손에 향품을 그대로 들었다." },
            { w:"아삽", t:"…무슨 일이오?" },
            { w:"—",    t:"여자들이 몹시 놀라 떨며 나와 무덤에서 도망하고 무서워하여 아무에게 아무 말도 하지 못하더라" },
            { w:"—",    t:"어젯밤 향품 장수에게서 향품을 사 간 그 여인들이다." },
          ], lines:["(떨며 아무 말도 하지 않는다)"] } } },
          lines:["…"] },
        { id:"woman11b", name:"함께 온 여인", char:"g30_pilgrim_mother", at:[8, 4], mode:"idle", dir:"left", speed:0,
          who:"asaph", days:[11],
          lines:["(떨며 아무 말도 하지 않는다)"] },
        { id:"woman11c", name:"함께 온 여인", char:"g02_housewife", at:[9, 4], mode:"idle", dir:"left", speed:0,
          who:"asaph", days:[11],
          lines:["(떨며 아무 말도 하지 않는다)"] },

        { id:"farmer", name:"올리브 농부", char:"g01_laborer", at:[23, 16], mode:"wander", dir:"down", radius:3, speed:20, rumors:["r19", "r24", "r05", "r13", "r12", "r35"], only:"day",
          lines:[
            "압착기는 수확철에만 돌립니다.",
            "올해는 비가 적어 열매가 작아요.",
          ] },
        /* 밤에만 — 골짜기 건너에서 밤을 새우는 무리. 농부가 들어간 자리에 선다. 든 횃불이 둘레를 밝힌다(light) */
        { id:"torch", name:"횃불 든 사내", char:"g32_diaspora_pilgrim", at:[23, 16], mode:"idle", dir:"down", speed:20, light:true, rumors:["r12", "r13", "r05"], only:"night",
          lines:[
            "불을 좀 멀리 두시오. 여기서는 눈이 밝으면 손해요.",
            "밤마다 사람이 늘어요. 성 안에서는 못 하는 말들을 여기서 합니다.",
          ] },
        { id:"shepherd", name:"목자", char:"g04_shepherd", at:[6, 22], mode:"patrol", dir:"down", speed:22, path:[[6, 22], [8, 22], [8, 16], [6, 16]], rumors:["r19", "r12"], only:"day",
          lines:[
            "해 지기 전에 우리로 몰아야 합니다.",
          ] },
        { id:"sheep2", name:"양", sprite:"x16_sheep", at:[7, 20], mode:"wander", dir:"down", radius:4, speed:20,
          lines:[
            "음메—",
          ] },
        { id:"sheep3", name:"양", sprite:"x16_sheep", at:[9, 22], mode:"wander", dir:"down", radius:4, speed:17,
          lines:[
            "음메—",
          ] },
        { id:"sheep4", name:"양", sprite:"x16_sheep", at:[3, 19], mode:"wander", dir:"down", radius:4, speed:19,
          lines:[
            "음메—",
          ] },
        { id:"goat3", name:"염소", sprite:"x17_goat", at:[28, 12], mode:"wander", dir:"down", radius:4, speed:22,
          lines:[
            "메에—",
          ] },
        { id:"woman2", name:"물 긷는 여인", char:"g02_housewife", at:[11, 10], mode:"wander", dir:"down", radius:3, speed:18, rumors:["r13", "r05", "r35"], only:"day",
          lines:[
            "이 우물 물이 제일 답니다.",
          ] },
      ],

      portals: [
        { c:15, r:2, to:"gate", at:[13, 6], dir:"up" },
        { c:16, r:2, to:"gate", at:[14, 6], dir:"up" },
        { c:17, r:2, to:"gate", at:[15, 6], dir:"up" },
      ]
    },

    roof: {
      name: "옥상", w: 16, h: 12, dark: 0, spawn: [8, 9],

      fpal: ["f04_straw_dirt", "f15_stone_step", "f16_rooftop_clay"],
      floor: [
        "2222222222222222",
        "2222222222222222",
        "2222222222222222",
        "2222222222222222",
        "2222222222222222",
        "2222222222222222",
        "2222222222222222",
        "2222222222222222",
        "2222220000222222",
        "2222220000222222",
        "2222222112222222",
        "2222222222222222",
      ],

      dpal: [
        "w_m_cap_left", "w_m_cap_mid", "w_m_cap_right", "w_m_side_cap_l",
        "w_m_side_cap_r",
      ],
      deco: [
        [0, 0, 0, 1], [1, 0, 1, 1], [2, 0, 1, 1], [3, 0, 1, 1], [4, 0, 1, 1], [5, 0, 1, 1], [6, 0, 1, 1], [7, 0, 1, 1],
        [8, 0, 1, 1], [9, 0, 1, 1], [10, 0, 1, 1], [11, 0, 1, 1], [12, 0, 1, 1], [13, 0, 1, 1], [14, 0, 1, 1], [15, 0, 2, 1],
        [0, 1, 3, 1], [15, 1, 4, 1], [0, 2, 3, 1], [15, 2, 4, 1], [0, 3, 3, 1], [15, 3, 4, 1], [0, 4, 3, 1], [15, 4, 4, 1],
        [0, 5, 3, 1], [15, 5, 4, 1], [0, 6, 3, 1], [15, 6, 4, 1], [0, 7, 3, 1], [15, 7, 4, 1], [0, 8, 3, 1], [15, 8, 4, 1],
        [0, 9, 3, 1], [15, 9, 4, 1], [0, 10, 0, 1], [1, 10, 1, 1], [2, 10, 1, 1], [3, 10, 1, 1], [4, 10, 1, 1], [5, 10, 1, 1],
        [6, 10, 2, 1], [9, 10, 0, 1], [10, 10, 1, 1], [11, 10, 1, 1], [12, 10, 1, 1], [13, 10, 1, 1], [14, 10, 1, 1], [15, 10, 2, 1],
      ],
      wet: [],

      objs: [
        { a:"x09_laundry_line", c:2, r:3, talk:["아마포가 마르고 있다."] },
        { a:"x09_laundry_line", c:11, r:3 },
        { a:"x06_water_jar", c:2, r:7, talk:["빗물 항아리다."] },
        { a:"n11_jar_cluster", c:13, r:7 },
        { a:"x08_oil_lamp_stand", c:8, r:2, talk:["밤에 여기 불을 켠다."] },
        { a:"x05_basket_pile", c:12, r:5 },
        { a:"x03_market_stall", c:4, r:5, talk:["순례객을 재우려 쳐 둔 천막이다."] },
      ],

      npcs: [
        /* ── 요엘의 어머니 — 두 줄로 오늘 할 일 둘이 한꺼번에 열립니다 (기획안 5절 «집») ── */
        { id:"mother", name:"어머니", char:"g02_housewife", at:[6, 8], mode:"idle", dir:"down", speed:16, who:"joel",
          say:[
            { w:"어머니", t:"종려나무 가지 좀 꺾어오렴. 다섯 개면 돼." },
            { w:"어머니", t:"오는 길에 사람들한테도 나눠주고. 오늘은 다들 기분 좋을 게다." },
            { w:"요엘",   t:"누구한테 줘요?" },
            { w:"어머니", t:"만나는 사람한테." },
          ],
          lines:[
            "가지는 성 안에 없단다. 성문 밖으로 나가야 해.",
            "다섯 개면 된다니까.",
          ] },

        { id:"host2", name:"집주인", char:"g21_synagogue_leader", at:[11, 8], mode:"wander", dir:"down", radius:2, speed:16, rumors:["r20", "r08", "r14", "r10"],
          lines:[
            "유월절이라 옥상까지 손님을 받습니다.",
            "아래 골목은 발 디딜 틈도 없어요.",
          ],
          /* 아삽의 8일차 — 물동이를 진 사내를 따라온 두 사람이 이 집 다락방을 얻었습니다 (막 14:14–15) */
          story:{ asaph:{ 8:{ say:[
            { w:"집주인", t:"아삽 아니오. 방값 물으러 왔소? 그 방은 나갔소." },
            { w:"—",      t:"아까 물동이를 진 사내 뒤를 따라온 두 사람이 이 집 주인에게 말을 전했다고 한다." },
            { w:"집주인", t:"«선생님의 말씀이 내가 내 제자들과 함께 유월절 음식을 먹을 나의 객실이 어디 있느냐 하시더라» — 그렇게 묻더이다." },
            { w:"집주인", t:"그래서 보여 줬소. 자리를 펴고 준비한 큰 다락방을." },
            { w:"아삽",   t:"방값은? 두 배라더니." },
            { w:"집주인", t:"…묻지 않았소. 이상하지, 묻고 싶지가 않았소." },
          ], lines:["오늘 밤 그 방은 손님이 있소."] } } } },
      ],

      portals: [
        { c:7, r:11, to:"lower", at:[11, 7], dir:"down" },
        { c:8, r:11, to:"lower", at:[12, 7], dir:"down" },
      ]
    }
  };

  /* 스프라이트 칸 안에서 실제로 막히는 발판 칸 (규격서의 초록 칸) */
  function footOf(o) {
    const a = ATLAS[o.a];
    if (!a || !a.fw || !a.fh) return null;
    return {
      c: o.c + ((a.cols - a.fw) >> 1),
      r: o.r + a.rows - a.fh,
      w: a.fw, h: a.fh
    };
  }

  /* ══════════════════════════════════════════
     장소 굽기 — 충돌 격자와 상호작용 칸을 미리 만들어 둔다
     ══════════════════════════════════════════ */
  const worlds = {};

  function bake(key) {
    const m = MAPS[key];
    const N = m.w * m.h;
    const solid = new Uint8Array(N);
    const floor = m.floor.map(row => [...row].map(c => m.fpal[CH.indexOf(c)]));
    const deco = new Array(N).fill(null);

    for (const [c, r, i, s] of m.deco) {
      deco[r * m.w + c] = m.dpal[i];
      if (s) solid[r * m.w + c] = 1;
    }
    const wet = new Set();
    for (const [c, r] of m.wet) { solid[r * m.w + c] = 1; wet.add(r * m.w + c); }

    const inter = new Map();
    for (const o of m.objs) {
      const a = ATLAS[o.a];
      o.base = (o.r + a.rows) * TILE;            // 규격서의 빨간 기준선
      const f = footOf(o);
      if (!f) continue;
      for (let j = 0; j < f.h; j++)
        for (let i = 0; i < f.w; i++)
          solid[(f.r + j) * m.w + f.c + i] = 1;
      if (o.talk || o.to) {
        // 건물은 규격서가 정한 앞줄 칸만, 소품은 앞줄 전체
        const list = (a.kind === 'building') ? a.front
                   : Array.from({ length: f.w }, (_, i) => i);
        const fr = f.r + f.h - 1;
        for (const i of list) inter.set(fr * m.w + f.c + i, o);
      }
    }

    return {
      id: key, def: m, w: m.w, h: m.h, W: m.w * TILE, H: m.h * TILE,
      solid, floor, deco, wet, inter,
      npcs: m.npcs.map(d => NS.Actors.createNpc(d, key)),
      objs: m.objs.slice().sort((a, b) => a.base - b.base)
    };
  }

  function buildAll() {
    for (const key in MAPS) worlds[key] = bake(key);
    return worlds;
  }
  const get = id => worlds[id];

  /* ══════════════════════════════════════════
     충돌 조회
     ══════════════════════════════════════════ */
  function isSolid(w, c, r) {
    if (c < 0 || r < 0 || c >= w.w || r >= w.h) return true;   // 맵 밖은 벽으로 친다
    return !!w.solid[r * w.w + c];
  }
  const solidPt = (w, x, y) => isSolid(w, Math.floor(x / TILE), Math.floor(y / TILE));

  function solidRect(w, x, y, bw, bh) {
    const x1 = x + bw - 0.01, y1 = y + bh - 0.01;
    if (solidPt(w, x, y) || solidPt(w, x1, y) || solidPt(w, x, y1) || solidPt(w, x1, y1)) return true;
    if (bw > TILE) {                                 // 폭이 한 칸보다 크면 중간도 본다
      for (let px = x + TILE; px < x1; px += TILE)
        if (solidPt(w, px, y) || solidPt(w, px, y1)) return true;
    }
    return false;
  }

  const inBounds = (w, c, r) => c >= 0 && r >= 0 && c < w.w && r < w.h;
  const interactAt = (w, c, r) => (inBounds(w, c, r) ? w.inter.get(r * w.w + c) || null : null);
  const isWet = (w, c, r) => inBounds(w, c, r) && w.wet.has(r * w.w + c);
  const floorAt = (w, c, r) => (inBounds(w, c, r) ? w.floor[r][c] : null);

  /* ══════════════════════════════════════════
     포털 — 밟은 칸이 출구인지 본다
     ══════════════════════════════════════════ */
  const portalAt = (w, c, r) => w.def.portals.find(p => p.c === c && p.r === r) || null;

  /* 맵들이 쓰는 그림 키를 모아 준다 — 로더가 이 목록만 받으면 된다 */
  function usedKeys() {
    const keys = new Set();
    for (const id in MAPS) {
      const m = MAPS[id];
      m.fpal.forEach(k => keys.add(k));
      m.dpal.forEach(k => keys.add(k));
      m.objs.forEach(o => keys.add(o.a));
      m.npcs.forEach(n => { if (n.char) keys.add(n.char); if (n.sprite) keys.add(n.sprite); });
    }
    return [...keys];
  }

  NS.World = {
    MAPS, worlds, buildAll, get, footOf, usedKeys,
    isSolid, solidPt, solidRect, inBounds, interactAt, isWet, floorAt, portalAt
  };
})();
