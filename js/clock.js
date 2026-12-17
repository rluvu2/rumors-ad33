/* ══════════════════════════════════════════
   clock.js — 날짜와 하루의 시간

   ① 달력 — 날짜를 «엿새 전» 같은 말 대신 숫자로 셉니다
        1일차 = 유월절 D-8 · 목요일 (니산 6일)
        D 는 유월절(니산 14일)까지 남은 날 수입니다. 지나가면 D+1 · D+2 …
        요일은 1일차의 목요일에서 하루씩 흘려 셈하므로 3일차는 토요일, 곧 안식일입니다.
      아래 START 한 줄만 고치면 온 게임의 날짜와 요일이 함께 움직입니다.

        일차   1    2    3    4    5    6    7    8    9   10   11   12
        D    D-8  D-7  D-6  D-5  D-4  D-3  D-2  D-1  D-0  D+1  D+2  D+3
        요일   목    금    토    일    월    화    수    목    금    토    일    월
                        안식일                              유월절        부활

   ② 시계 — 한 일차는 낮 6분 + 밤 4분 = 10분입니다 (아래 LEN)
        6분이 지나면 해가 지고(밤), 10분이 되면 하루가 끝납니다.
        해 지기 45초 전부터 하늘이 붉어집니다.
        분·초는 화면에 내보이지 않습니다 — 오른쪽 위 도넛이 하루를 한 바퀴로 보여 줄 뿐입니다.
      시간은 «성 안이 도는 동안» 만 흐릅니다 — 브리핑·완료 카드·수첩·멈춤 화면에서는
      멈춥니다(읽는 시간은 하루에 넣지 않습니다). 대사와 작은 판은 놀이이므로 흐릅니다.

   쓰는 곳
     Clock.dayOf(n)          n일차 한 덩이 { dtag:'D-8', wdName:'목요일', label … }
     Clock.begin(n)          그 일차의 시계를 0 부터 돌린다
     Clock.tick(dt, frozen, cap)  넘어가는 순간에만 'dusk' | 'night' | 'end' 를 돌려준다
                             한낮의 어둠이 있는 하루는 'eclipse'(제6시) · 'ninth'(제9시)도 한 번씩
                             cap(제몇시)을 주면 낮의 그 시 바로 앞에서 바늘이 기다린다 — 할 일의 before (js/quest.js)
     Clock.dark()            밤의 짙기 0~1 (한낮의 어둠도) — main.js 가 이 값으로 화면을 덮습니다
     Clock.eclipsed()        지금 한낮의 어둠 속인가 — 오른쪽 위 시계가 ☀ 대신 ● 를 띄웁니다
     Clock.hourText()        제3시 … 제12시 · 초경 … 사경 (유대식 시간)
   ══════════════════════════════════════════ */
(() => {
  'use strict';
  const NS = window.JR = window.JR || {};

  /* ══════════════════════════════════════════
     ① 달력
     ══════════════════════════════════════════ */
  const WD = ['일', '월', '화', '수', '목', '금', '토'];
  const START = { dday: 8, wd: 4 };   // 1일차 = 유월절 D-8 · 목요일(wd 4)
  const NISAN = 14;                   // 유월절 어린양을 잡는 니산 14일 = D-0
  const SPAN = 12;                    // 달력의 열이틀 — 1일차(D-8 목) … 12일차(D+3 월)

  /* n일차(1부터)의 날짜. 숫자로만 셈하므로 어디서든 같은 답이 나옵니다 */
  function dayOf(n) {
    const i = Math.max(1, n | 0) - 1;
    const dday = START.dday - i;                       // 8 … 0 … -3
    const wd = (START.wd + i) % 7;
    const dtag = dday > 0 ? `D-${dday}` : dday === 0 ? 'D-DAY' : `D+${-dday}`;
    const wdName = WD[wd] + '요일';
    const mark = dday === 0 ? ' · 유월절' : (wd === 6 ? ' · 안식일' : '');
    return {
      n: i + 1, dday, dtag, wd, wdName,
      sabbath: wd === 6,
      passover: dday === 0,
      nisan: NISAN - dday,                             // 니산 6일 …
      label: `${i + 1}일차 · 유월절 ${dtag} · ${wdName}${mark}`,
      short: `${i + 1}일차 · ${dtag} ${WD[wd]}`
    };
  }

  /* ══════════════════════════════════════════
     ② 하루의 시계
     ══════════════════════════════════════════ */
  /* 하루의 길이는 하루 덩이(js/quest.js 의 PLANS)가 정할 수 있습니다.
     적지 않으면 아래 기본값 — 낮 6분 + 밤 4분 = 10분입니다.

     요엘의 하루(0번 튜토리얼)는 종려주일 «낮 하루» 라 밤이 없습니다.
     night: 0 을 주면 해가 지지 않고, dusk: 0 이면 노을도 뜨지 않습니다 —
     열 시간을 통째로 낮으로 씁니다.
     hold: true 를 주면 시곗바늘이 끝 바로 앞(HOLD_AT)에서 멈춰 기다립니다 — 하루를 닫는 것은
     시계가 아니라 할 일입니다(요엘의 하루는 마지막 «호산나» 가 끝나야 닫힙니다).
     처음 하는 사람이 골목에서 헤매다 행렬을 놓치는 일이 없게.

     eclipse: [6, 9] 를 주면 낮의 제6시부터 제9시까지 해가 빛을 잃습니다 (아삽의 9일차 · 막 15:33).
     밤에 가까운 어둠(ECL_A)이 FADE 초에 걸쳐 내려앉았다가 제9시부터 같은 빠르기로 걷히고,
     그 두 순간에 tick 이 'eclipse' · 'ninth' 를 한 번씩 알립니다 (main.js 가 «제9시» 를 벌어진 일로 남깁니다)

     eve: 11 을 주면 낮의 제11시에 이미 저물어 있습니다 (빌라도의 저녁 관정) — 밤 덩이를 따로 두지 않는 하루의
     마지막 장면을 등잔 불빛으로. 그 시의 12초 앞부터 내려앉고, 밤보다는 옅습니다(EVE_A)

     watch: 3 을 주면 밤이 초경이 아니라 삼경에서 시작합니다 (베드로의 8일차 깊은 밤 — 닭 울 때, 막 13:35).
     하룻밤을 여러 덩이로 나눈 날, 뒤의 덩이가 번번이 «초경» 에서 다시 시작하지 않게 */
  const DEF = { day: 360, night: 240, dusk: 45 };
  const LEN = { day: DEF.day, night: DEF.night };   // 밖으로 내보내는 칸이라 통째로 갈지 않고 안을 고칩니다
  let DUSK = DEF.dusk;                    // 해 지기 몇 초 전부터 노을이 지나
  let HOLD = false;                       // 할 일이 끝날 때까지 시곗바늘이 끝 앞에서 기다리나
  const HOLD_AT = 0.97;                   // 기다리는 자리 — 도넛이 거의 다 찬 곳
  const FADE = 12;                        // 밤이 다 내려앉기까지

  const HOURS = ['제3시', '제4시', '제5시', '제6시', '제7시',
                 '제8시', '제9시', '제10시', '제11시', '제12시'];
  const WATCH = ['초경', '이경', '삼경', '사경'];

  let dn = 1;                    // 몇 일차
  let t = 0;                     // 그 일차에서 흐른 시간(초)
  let ph = 'day';                // 'day' | 'night' | 'over'
  let run = false;
  let toldDusk = false;
  let ECL = null, toldEcl = 0;   // 한낮의 어둠 [시작, 끝](초) · 그 두 순간 가운데 몇째까지 알렸나
  const ECL_A = 0.95;            // 한낮의 어둠이 가장 짙을 때 (밤의 짙기 1 에 견줘서)
  let EVE = null;                // 낮 덩이의 저물녘(초) — len.eve
  let W0 = 0;                    // 밤이 시작하는 경(0 초경 … 3 사경) — len.watch
  const EVE_A = 0.8;
  /* 유대식 시 h(제3시 …)가 낮의 몇 초째인가 — 낮을 열 시로 고루 나눕니다 (hourText 와 같은 셈) */
  const hourAt = h => Math.max(0, h - 3) * LEN.day / HOURS.length;

  /* len — 하루 덩이가 적어 둔 마디 길이 { day, night, dusk }. 없으면 기본값 */
  function begin(n, len) {
    dn = Math.max(1, n | 0 || 1);
    LEN.day   = (len && len.day)   || DEF.day;
    LEN.night = (len && len.night  != null) ? len.night : DEF.night;
    DUSK      = (len && len.dusk   != null) ? len.dusk  : DEF.dusk;
    HOLD      = !!(len && len.hold);
    ECL       = (len && len.eclipse) ? [hourAt(len.eclipse[0]), hourAt(len.eclipse[1])] : null;   // 낮 10분이면 [180, 360]
    EVE       = (len && len.eve) ? hourAt(len.eve) - FADE : null;
    toldEcl = 0;
    W0        = (len && len.watch) ? Math.max(0, Math.min(WATCH.length, len.watch) - 1) : 0;
    t = 0; ph = 'day'; run = true; toldDusk = false;
    /* 새벽 — 낮 덩이지만 처음부터 어둡고, lift() 뒤 12초에 걸쳐 걷힙니다 (len.dawn · js/story.js 가 깃발을 보고 부릅니다) */
    DAWN = len && len.dawn ? 1 : 0; dawnGo = false;
    /* 밤에서 시작하는 하루 — 낮 덩이가 1초도 안 되면(닛시 8일차) 그 짧은 낮도 밤으로 그립니다.
       예전에는 첫 화면이 반 초 동안 한낮(☀ 제12시)이었다가 어두워졌습니다 */
    NIGHT0 = !!(len && len.day != null && len.day <= 1);
  }
  /* 밤의 바늘이 처음 놓이는 자리 (len.watch) */
  const dusk0 = () => LEN.day + LEN.night * W0 / WATCH.length;
  let NIGHT0 = false;
  let DAWN = 0, dawnGo = false;
  const DAWN_FADE = 12;
  const lift = () => { dawnGo = true; };
  const stop = () => { run = false; };

  /* 루프마다 한 번. frozen 이면 시간이 멈춥니다(읽는 화면이 떠 있을 때) */
  function tick(dt, frozen, cap) {
    if (!run || frozen || ph === 'over') return null;
    /* 새벽이 걷히기 전에는 시곗바늘이 제3시 앞에서 기다립니다 — 새벽에 오래 머물러도 낮의 시가 앞서 가지 않게 */
    if (DAWN > 0 && !dawnGo) return null;
    if (DAWN > 0) DAWN = Math.max(0, DAWN - dt / DAWN_FADE);
    t += dt;
    if (HOLD) t = Math.min(t, (LEN.day + LEN.night) * HOLD_AT);
    // 아직 남은 할 일이 시각을 붙들면(cap — js/quest.js 의 before) 낮의 그 시 바로 앞에서 기다립니다.
    // 9일차: 판결과 행렬을 보기 전에 한낮의 어둠이, 좌판을 열기 전에 제9시가 오지 않게
    if (cap && ph === 'day') t = Math.min(t, Math.max(0, hourAt(cap) - 0.05));
    if (t >= LEN.day + LEN.night) { ph = 'over'; run = false; return 'end'; }
    if (ph === 'day' && t >= LEN.day) { ph = 'night'; if (W0) t = Math.max(t, dusk0()); return 'night'; }
    // 한낮의 어둠 — 내려앉는 순간(제6시)과 걷히는 순간(제9시). 한 루프에 하나씩만 알리므로
    // 한꺼번에 둘을 지나쳐도 다음 루프가 둘째를 알립니다
    if (ECL && ph === 'day' && toldEcl < 1 && t >= ECL[0]) { toldEcl = 1; return 'eclipse'; }
    if (ECL && ph === 'day' && toldEcl < 2 && t >= ECL[1]) { toldEcl = 2; return 'ninth'; }
    if (ph === 'day' && !toldDusk && t >= LEN.day - DUSK) { toldDusk = true; return 'dusk'; }
    return null;
  }

  /* 시곗바늘을 낮의 제h시로 — 장면 넘김이 때를 옮길 때 (닛시 9일차: 병영 앞 → 제6시의 성전 뜰).
     앞으로만 옮깁니다. 한낮의 어둠 · 제9시 같은 알림은 다음 tick 이 여느 때처럼 냅니다.
     때를 «제h시» 로 못 박으면 새벽(len.dawn)도 거기서 끝납니다 — 언덕에 올랐는데 시계가 아직 «새벽» 이지 않게 */
  function jump(h) {
    if (!run || ph !== 'day') return;
    DAWN = 0; dawnGo = false;
    t = Math.max(t, Math.min(LEN.day - 0.1, hourAt(h)));
  }

  /* 낮의 시곗바늘을 몇 초 밀어 준다 — 손을 씻는 동안 시간이 간다 (js/story.js 의 act 할 일의 pass).
     새벽이 걷히기 전에는 밀리지 않습니다. 한낮의 어둠 · 제9시는 다음 tick 이 여느 때처럼 알립니다 */
  function push(sec) {
    if (!run || ph !== 'day' || DAWN > 0) return;
    t = Math.min(LEN.day - 0.1, t + Math.max(0, sec || 0));
  }

  /* 하루를 여기서 끊는다 — 밤 할 일을 일찍 다 끝냈을 때 */
  function finish() { ph = 'over'; run = false; t = LEN.day + LEN.night; }

  /* 눈을 붙여 이 마디의 남은 시간을 건너뛴다 (main.js 의 «눈 붙이기»).
     시곗바늘만 마디 끝으로 옮겨 두면, 다음 tick 이 여느 때처럼 'night' · 'end' 를 알립니다 —
     넘어가는 처리를 두 벌로 두지 않기 위해서입니다 */
  function skip() {
    if (!run || ph === 'over') return false;
    t = ph === 'day' ? LEN.day : LEN.day + LEN.night;
    return true;
  }

  const phase = () => ph;
  /* 하루가 끝난 뒤(over)도 밤이던 하루는 밤입니다. 해가 지지 않는 하루(요엘 · 아삽의 6 · 9 · 11일차)는
     끝나도 낮입니다 — 예전에는 마지막 장면이 열리자마자 시계에 ☾ 가 떴습니다 */
  const isNight = () => ph === 'night' || (ph === 'day' && NIGHT0) || (ph === 'over' && LEN.night > 0);
  const isOver = () => ph === 'over';
  const day = () => dayOf(dn);

  /* 지금 마디(낮/밤)가 끝나기까지 남은 초.
     화면에는 내보이지 않습니다 — 숫자로 재촉하지 않는 게 이 게임의 시계입니다.
     만드는 동안 확인할 때만 씁니다 (콘솔에서 JR.Clock.leftText()) */
  function left() {
    if (ph === 'over') return 0;
    return Math.max(0, (ph === 'day' ? LEN.day : LEN.day + LEN.night) - t);
  }
  function leftText() {
    const s = Math.ceil(left());
    return `${(s / 60) | 0}:${String(s % 60).padStart(2, '0')}`;
  }
  /* 지금 마디(낮/밤)를 얼마나 지나왔나 0~1 */
  function ratio() {
    if (ph === 'over') return 1;
    return ph === 'day' ? Math.min(1, t / LEN.day)
                        : Math.min(1, (t - LEN.day) / LEN.night);
  }
  /* 하루 전체를 얼마나 지나왔나 0~1 — 화면의 도넛이 이 값으로 찹니다.
     낮에서 밤으로 넘어가도 되감기지 않으므로 «하루가 이만큼 갔다» 가 한 바퀴로 보입니다 */
  const dayRatio = () => Math.min(1, (ph === 'day' && NIGHT0 && W0 ? dusk0() : t) / (LEN.day + LEN.night));

  /* 유대식 시간 — 낮은 제3시부터 제12시, 밤은 네 경(更) */
  function hourText() {
    if (ph === 'day' && DAWN > 0.05) return '새벽';
    if (ph === 'day' && NIGHT0) return WATCH[W0];
    if (ph === 'day') return HOURS[Math.min(HOURS.length - 1, (t / (LEN.day / HOURS.length)) | 0)];
    const i = Math.min(WATCH.length - 1, ((t - LEN.day) / (LEN.night / WATCH.length)) | 0);
    return WATCH[i];
  }

  /* 한낮의 어둠 0~ECL_A — 제6시부터 FADE 초에 걸쳐 내려앉았다가, 제9시부터 FADE 초에 걸쳐 걷힙니다.
     오르는 값과 걷히는 값 가운데 작은 쪽을 쓰므로 어느 순간에도 뚝 끊기지 않습니다 */
  function eclipse() {
    if (!ECL) return 0;
    return Math.max(0, Math.min(1, (t - ECL[0]) / FADE, 1 - (t - ECL[1]) / FADE)) * ECL_A;
  }

  /* 밤의 짙기 0~1 — 해가 진 뒤 FADE 초에 걸쳐 내려앉습니다.
     낮에는 한낮의 어둠이 있는 하루(len.eclipse)와 저물녘을 적어 둔 하루(len.eve)만 —
     main.js 는 밤과 같은 어둠 · 같은 불빛으로 그립니다 */
  const evening = () => (EVE === null ? 0 : Math.max(0, Math.min(1, (t - EVE) / FADE)) * EVE_A);
  function dark() {
    if (ph === 'day') return NIGHT0 ? 1 : Math.max(ECL ? eclipse() : 0, DAWN, evening());
    if (ph === 'over' && EVE !== null && !LEN.night) return EVE_A;      // 저물고 닫힌 하루 — 마지막 카드 뒤도 그 불빛으로
    return NIGHT0 ? 1 : Math.min(1, (t - LEN.day) / FADE);
  }
  /* 노을의 붉기 0~1 — 해 지기 전에 차올랐다가 밤이 되면 식습니다 */
  function warm() {
    if (!DUSK) return 0;                  // 노을이 없는 하루 (요엘의 종려주일)
    if (ph === 'day') {
      const d = t - (LEN.day - DUSK);
      return d <= 0 ? 0 : Math.min(1, d / DUSK) * 0.85;
    }
    if (ph === 'night') return Math.max(0, 1 - (t - LEN.day) / FADE) * 0.85;
    return 0;
  }
  /* 해가 곧 진다 — 남은 시간이 이 안으로 들어오면 화면이 재촉합니다 */
  const isDusk = () => ph === 'day' && left() <= DUSK;

  NS.Clock = {
    WD, START, SPAN, LEN, dayOf, dusk: () => DUSK,
    /* 밤이 없는 하루인가 — 화면이 «해 질 녘» 을 셈할 때 봅니다 */
    hasNight: () => LEN.night > 0,
    /* 한낮의 어둠 속인가 — 오른쪽 위 시계가 ☀ 대신 ● 를 띄웁니다 (main.js 의 paintClock) */
    eclipsed: () => eclipse() > 0.05,
    begin, stop, tick, finish, skip, lift, jump, push, dawn: () => DAWN > 0.05,
    phase, isNight, isOver, isDusk, day, left, leftText, ratio, dayRatio, hourText, dark, warm,
    elapsed: () => t, dayNo: () => dn
  };
})();
