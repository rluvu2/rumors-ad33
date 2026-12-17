/* ══════════════════════════════════════════
   player.js — 사람과 짐승의 이동·애니메이션

   주인공과 NPC 는 몸통 상자(w×h, 발치 기준)로 부딪히고,
   그림은 그 상자의 발치 중앙에 맞춰 얹습니다.
   인물 그림은 32×48 한 장짜리라, 걸을 때 한 픽셀 들썩이는 것으로 걸음을 냅니다.
   ══════════════════════════════════════════ */
(() => {
  'use strict';
  const NS = window.JR;
  const A = NS.Assets;
  const TILE = A.TILE;

  const DIR_ROW = { down: 0, left: 1, right: 2, up: 3 };   // 업로드한 4×4 시트의 줄 순서

  /* ══════════════════════════════════════════
     1. 만들기
     ══════════════════════════════════════════ */
  function createPlayer(charKey) {
    return {
      isPlayer: true, name: '나그네', char: charKey || null, sprite: null,
      x: 0, y: 0, w: 18, h: 12, drawH: 34,
      speed: 78, run: 1.9, dir: 'down', moving: false, animT: 0, frame: 0,
      pal: ['#DDD2BC', '#E2C199', '#3A3128', '#9E5B45']
    };
  }

  function createNpc(d, mapKey) {
    const sp = A.ATLAS[d.sprite || d.mount] || null;      // 짐승을 탄 사람(mount)의 몸은 그 짐승의 몸입니다
    const w = sp ? Math.max(12, sp.fw * TILE - 8) : 16;   // 짐승은 그림 발판만큼 자리를 먹는다
    const h = 12;
    const x = d.at[0] * TILE + (TILE - w) / 2;
    const y = d.at[1] * TILE + TILE - h - 6;
    const n = {
      key: mapKey + ':' + d.id, id: d.id, map: mapKey, name: d.name, lines: d.lines,
      name0: d.name,                           // 처음 이름 — 새 회차를 열 때 이 이름으로 되돌립니다 (main.js 의 resetStory)
      rumors: d.rumors || [],
      only: d.only || null, off: false,        // only:"day"|"night" — 낮에만·밤에만 나오는 사람
      who: d.who || null,                      // who:"joel" — 그 사람의 회차에만 나오는 사람
      say: d.say || null,                      // 주고받는 대사 (요엘의 조우 사다리)
      meet: d.meet || null,                    // 만나면 요엘의 수첩 몇 번 칸이 채워지나
      murmur: d.murmur || null,                // 곁을 지나가면 들리는 한 마디 (요엘의 골목)
      real: d.real || null,                    // 만나고 나면 드러나는 진짜 이름
      needs: d.needs || null,                  // needs:"branch" — 손에 가지가 있어야 말이 걸린다
      gives: !!d.gives,                        // gives:true — 가지를 받아 간다 (손에 든 가지가 하나 준다)
      reveals: d.reveals || null,              // 이 사람을 만나면 저 사람의 이름이 드러난다 (병사 → 빌라도)
      crowd: !!d.crowd,                        // 박자에 맞춰 «호산나» 를 외치는 무리
      firm: !!d.firm,                          // firm:true — 비켜 주지 않고 벽처럼 막는 사람 (창 든 열)
      mount: d.mount || null,                  // mount:"x15_donkey" — 타고 있는 짐승 (종려주일의 나귀 탄 사람)
      carry: d.carry || null,                  // carry:"x27_small_jar" — 머리에 인 짐 (물 한 동이를 가지고 가는 사람)
      sit: !!d.sit,                            // sit:true — 바닥에 앉은 사람 (걷는 동안에는 일어섭니다)
      lie: !!d.lie,                            // lie:true — 바닥에 누운 사람 (죽은 사람과 같이 된 파수꾼 — 마 28:4). dir 은 머리 쪽
      days: d.days || null,                    // days:[5,6] — 그 일차에만 나오는 사람 (아삽의 여러 날)
      story: d.story || null,                  // story:{ asaph:{ 5:{ say, lines } } } — 회차·일차마다 다른 대사
      after: d.after || null,                  // after:'cleansed' — 그 일이 벌어진 뒤에야 나오는 사람
      goneAfter: d.goneAfter || null,          // goneAfter:'cleansed' — 그 일이 벌어지면 자리를 뜨는 사람
      trigger: d.trigger || null,              // trigger:"see" — 지켜보는 할 일이 시작하면 걷는다 (main.js 가 go 를 켭니다)
      lead: d.lead || null,                    // lead:"torch8" — 앞사람이 걷기 시작하면 따라 걷는다
      goAfter: d.goAfter || null,              // goAfter:'kidran' — 그 일이 벌어지면 걷기 시작한다 (아삽 4일차의 아이)
      vanish: !!d.vanish,                      // vanish:true — 길 끝에 닿으면 자리를 뜬다
      light: d.light || false,                 // light:true — 횃불을 든 사람 (main.js 의 밤 그리기) · light:'깃발' — 그 일 뒤에만 밝다
      hush: d.hush || null,                    // hush:"sentenced" — 그 일이 벌어지면 외치기를 멈추는 무리
      go: !(d.trigger || d.lead || d.goAfter), arrived: false, vanished: false, stuckT: 0,   // 행진 — 걷는가 · 닿았나 · 떴나 · 벽에 걸린 초
      hidden: false, hideT: 0,                 // 한 방향(loop) — 길 끝에서 잠깐 숨어 있는 동안
      tied: false,                             // 묶인 사람 — 제 발로 걷지 않고 앞사람의 발자국을 밟습니다 (js/story.js 의 follow · escort)
      dir0: d.dir || 'down',                   // 비켜 섰다 돌아온 뒤 다시 볼 쪽
      pushT: 0,
      mode: d.mode || 'wander', char: d.char || null, sprite: d.sprite || null,
      x, y, w, h, drawH: sp ? sp.h : 48,
      homeX: x, homeY: y, radius: (d.radius || 3) * TILE, speed: d.speed || 24,
      path: (d.path || []).map(([c, r]) => ({
        x: c * TILE + (TILE - w) / 2, y: r * TILE + TILE - h - 6
      })),
      pathIdx: 0, dir: d.dir || 'down', vx: 0, vy: 0,
      /* 처음 쉬는 시간 — 이야기 파일의 사람은 0 으로 받아 난수를 쓰지 않습니다(js/story.js).
         그래야 이야기를 더해도 요엘 · 아삽 회차의 사람들이 예전과 똑같이 움직입니다 */
      state: 'pause', timer: d.timer != null ? d.timer : Math.random() * 1.4,
      moving: false, animT: 0, frame: 0, busy: false,
      pal: d.pal || ['#B8A487', '#E2C199', '#3A3128', '#8C6E4E']
    };
    /* 이야기 틀(js/story.js)이 붙인 새 칸(ghost · act · rename …)도 버리지 않고 넘깁니다 — 위에서 정한 칸은 그대로 */
    for (const k in d) if (!(k in n) && k !== 'at') n[k] = d[k];
    return n;
  }

  /* ══════════════════════════════════════════
     2. 이동 — 벽과 다른 인물을 함께 본다
     ══════════════════════════════════════════ */
  function hitsEntity(x, y, w, h, self, list) {
    for (const o of list) {
      if (o === self) continue;
      if (x < o.x + o.w && x + w > o.x && y < o.y + o.h && y + h > o.y) return true;
    }
    return false;
  }

  function moveEntity(world, e, dx, dy, blockers, snap) {
    const solidRect = NS.World.solidRect;
    let moved = false;
    if (dx) {
      const nx = e.x + dx;
      if (hitsEntity(nx, e.y, e.w, e.h, e, blockers)) { /* 막힘 */ }
      else if (!solidRect(world, nx, e.y, e.w, e.h)) { e.x = nx; moved = true; }
      else if (snap) {                                  // 벽에 딱 붙여 주기
        const prev = e.x;
        e.x = dx > 0 ? Math.floor((nx + e.w - 0.01) / TILE) * TILE - e.w - 0.01
                     : (Math.floor(nx / TILE) + 1) * TILE + 0.01;
        if (solidRect(world, e.x, e.y, e.w, e.h) || hitsEntity(e.x, e.y, e.w, e.h, e, blockers)) e.x = prev;
        else moved = true;
      }
    }
    if (dy) {
      const ny = e.y + dy;
      if (hitsEntity(e.x, ny, e.w, e.h, e, blockers)) { /* 막힘 */ }
      else if (!solidRect(world, e.x, ny, e.w, e.h)) { e.y = ny; moved = true; }
      else if (snap) {
        const prev = e.y;
        e.y = dy > 0 ? Math.floor((ny + e.h - 0.01) / TILE) * TILE - e.h - 0.01
                     : (Math.floor(ny / TILE) + 1) * TILE + 0.01;
        if (solidRect(world, e.x, e.y, e.w, e.h) || hitsEntity(e.x, e.y, e.w, e.h, e, blockers)) e.y = prev;
        else moved = true;
      }
    }
    return moved;
  }

  /* ══════════════════════════════════════════
     2-b. 사람 틈 비집기 — 주인공은 사람에게 막히지 않습니다

     예전에는 사람 몸통이 벽처럼 주인공을 막아서, 군중 속이나 좁은 골목에서
     어깨 하나에 걸려 제자리걸음을 했습니다. 이제는
       ① 주인공은 사람을 뚫고 지나가되, 겹쳐 있는 동안은 걸음이 조금 느려지고(SQUEEZE)
       ② 겹친 사람은 주인공이 가는 방향의 «옆으로» 비켜 줍니다(PUSH) —
          제자리에 서 있던 사람은 주인공이 지나간 뒤 천천히 제자리로 돌아갑니다(updateNpc)
     firm:true 를 단 사람만 예전처럼 벽입니다 — 행렬을 막아선 «창 든 열» 처럼
     막는 것 자체가 장면인 사람들입니다 (js/map.js)
     ══════════════════════════════════════════ */
  const SQUEEZE = 0.66;          // 사람 틈을 지날 때의 걸음 (배)
  const PUSH = 64;               // 비켜 주는 빠르기 (px/초)

  const touching = (a, b, m) => a.x < b.x + b.w + m && a.x + a.w + m > b.x &&
                                a.y < b.y + b.h + m && a.y + a.h + m > b.y;

  /* 벽에 부딪히지 않는 만큼만 민다. 다른 사람과는 잠깐 겹쳐도 된다 — 곧 풀린다 */
  function nudge(world, n, dx, dy) {
    const solidRect = NS.World.solidRect;
    let ok = false;
    if (dx && !solidRect(world, n.x + dx, n.y, n.w, n.h)) { n.x += dx; ok = true; }
    if (dy && !solidRect(world, n.x, n.y + dy, n.w, n.h)) { n.y += dy; ok = true; }
    return ok;
  }

  function makeWay(world, p, vx, vy, soft, dt) {
    const pcx = p.x + p.w / 2, pcy = p.y + p.h / 2;
    const step = PUSH * dt;
    const across = Math.abs(vx) >= Math.abs(vy);         // 주로 가로로 걷는 중이면 세로로 비켜 준다
    for (const o of soft) {
      if (o.busy || !touching(p, o, 0)) continue;
      const ocx = o.x + o.w / 2, ocy = o.y + o.h / 2;
      o.pushT = 0.9;                                     // 비켜 선 뒤 잠깐은 그 자리에 머문다
      if (across) {
        const s = Math.sign(ocy - pcy) || (o.homeY >= o.y ? 1 : -1);
        if (!nudge(world, o, 0, s * step) && !nudge(world, o, 0, -s * step)) nudge(world, o, Math.sign(vx) * step, 0);
      } else {
        const s = Math.sign(ocx - pcx) || (o.homeX >= o.x ? 1 : -1);
        if (!nudge(world, o, s * step, 0) && !nudge(world, o, -s * step, 0)) nudge(world, o, 0, Math.sign(vy) * step);
      }
    }
  }

  /* ══════════════════════════════════════════
     3. 주인공
     ══════════════════════════════════════════ */
  /* input 은 두 가지로 들어옵니다.
       열쇠판 — left·right·up·down 참거짓
       조이스틱 — ax·ay 에 길이 1로 맞춘 방향 (main.js 가 기울인 만큼 재서 넘깁니다)
     둘 다 run 으로 달립니다 (조이스틱은 끝까지 밀면 run 이 켜집니다)

     blockers 는 이 장소에 나와 있는 사람들입니다. firm 인 사람만 막고, 나머지는 비켜 줍니다 */
  /* 모서리 미끄러짐 — 두 칸 너비 골목(골목 → 성문 길목처럼)으로 꺾어 들 때
     몸이 건물 모서리에 3~4픽셀만 걸려도 제자리걸음을 했습니다. 가려는 쪽이 막혔는데
     옆으로 CORNER 픽셀 안에 트인 자리가 있으면, 그쪽으로 한 걸음만큼 비켜 줍니다.
     (sx, sy) — 가려던 방향(한 축). 비켜 줬으면 true */
  const CORNER = 10;
  function cornerSlide(world, p, sx, sy, spd, firm) {
    const solidRect = NS.World.solidRect;
    for (let k = 1; k <= CORNER; k++) {
      for (const s of [-1, 1]) {
        const ox = sy ? s * k : 0, oy = sx ? s * k : 0;
        if (solidRect(world, p.x + ox + sx, p.y + oy + sy, p.w, p.h)) continue;   // 비켜서도 막힌다
        const step = Math.min(spd, k);
        const nx = p.x + (sy ? s * step : 0), ny = p.y + (sx ? s * step : 0);
        if (solidRect(world, nx, ny, p.w, p.h) || hitsEntity(nx, ny, p.w, p.h, p, firm)) return false;
        p.x = nx; p.y = ny;
        return true;
      }
    }
    return false;
  }

  /* ── 얕은 물 (js/map.js 의 wet [c, r, 0]) — 물속에서는 걸음이 더디고(WADE), 발부터 잠깁니다(dip) ── */
  const WADE = 0.55, DIP = 13;
  function soak(world, e, dt) {
    const W = NS.World;
    const in_ = W.isShoal(world, Math.floor((e.x + e.w / 2) / TILE), Math.floor((e.y + e.h / 2) / TILE));
    const to = in_ ? DIP : 0, d = e.dip || 0;
    if (d !== to) e.dip = Math.abs(to - d) < 0.5 ? to : d + (to - d) * Math.min(1, dt * 9);
    return in_;
  }

  function updatePlayer(world, p, dt, input, blockers) {
    let vx = 0, vy = 0;
    const wade = soak(world, p, dt) ? WADE : 1;
    const stick = (input.ax || input.ay);
    if (stick) {
      vx = input.ax; vy = input.ay;
    } else {
      if (input.left)  vx -= 1;
      if (input.right) vx += 1;
      if (input.up)    vy -= 1;
      if (input.down)  vy += 1;
    }

    p.moving = (vx !== 0 || vy !== 0);
    if (!p.moving) { p.animT = 0; p.frame = 0; return false; }

    // 열쇠판의 대각선만 보정합니다 (조이스틱은 이미 길이가 1입니다)
    if (!stick && vx && vy) { const k = Math.SQRT1_2; vx *= k; vy *= k; }
    const firm = [], soft = [];
    /* 걸어오던 firm 이 나와 겹쳤으면(행렬의 나귀) 벽으로 치지 않습니다 — 그대로 두면 다 지나갈 때까지 꼼짝도 못 합니다 */
    for (const o of blockers || []) if (!o.firm) soft.push(o); else if (!touching(p, o, 0)) firm.push(o);
    const squeeze = soft.some(o => touching(p, o, 1)) ? SQUEEZE : 1;   // 사람 틈에서는 걸음이 조금 느려진다
    const spd = p.speed * (input.run ? p.run : 1) * squeeze * wade * dt;
    // 더 많이 기운 축으로 몸을 돌린다 (같으면 좌우가 이깁니다 — 열쇠판 때와 같게)
    if (Math.abs(vx) >= Math.abs(vy)) p.dir = vx < 0 ? 'left' : 'right';
    else p.dir = vy < 0 ? 'up' : 'down';

    const x0 = p.x, y0 = p.y;
    let a = moveEntity(world, p, vx * spd, 0, firm, true);
    let b = moveEntity(world, p, 0, vy * spd, firm, true);
    // 거의 한 방향으로만 걷다 벽 모서리에 몇 픽셀 걸렸으면 옆으로 살짝 비켜 준다 (cornerSlide)
    if (Math.abs(vy) > Math.abs(vx) * 2.5 && Math.abs(p.y - y0) < 0.01)
      b = cornerSlide(world, p, 0, Math.sign(vy), spd, firm) || b;
    else if (Math.abs(vx) > Math.abs(vy) * 2.5 && Math.abs(p.x - x0) < 0.01)
      a = cornerSlide(world, p, Math.sign(vx), 0, spd, firm) || a;
    makeWay(world, p, vx, vy, soft, dt);
    p.animT += dt * (input.run ? 11 : 7);
    p.frame = Math.floor(p.animT) % 4;
    return a || b;
  }

  /* ══════════════════════════════════════════
     4. NPC — 제자리 · 어슬렁 · 순찰 · 행진
     ══════════════════════════════════════════ */
  function faceFrom(n, vx, vy) {
    if (vx < 0) n.dir = 'left'; else if (vx > 0) n.dir = 'right';
    else if (vy < 0) n.dir = 'up'; else if (vy > 0) n.dir = 'down';
  }
  function pickWanderDir(n) {
    const dx = n.homeX - n.x, dy = n.homeY - n.y;
    if (Math.hypot(dx, dy) > n.radius) {                 // 너무 멀어지면 제자리로 돌아온다
      if (Math.abs(dx) > Math.abs(dy)) { n.vx = Math.sign(dx); n.vy = 0; }
      else { n.vx = 0; n.vy = Math.sign(dy); }
      return;
    }
    const o = [[1, 0], [-1, 0], [0, 1], [0, -1]][(Math.random() * 4) | 0];
    n.vx = o[0]; n.vy = o[1];
  }

  /* 제자리에 서 있던 사람이 주인공에게 비켜 섰다가 — 잠깐 뒤 제자리로 천천히 돌아간다.
     돌아가는 길에 주인공이 서 있으면 기다린다(blockers 에 주인공이 들어 있다) */
  function homeward(world, n, dt, blockers) {
    if (n.pushT > 0) { n.pushT -= dt; n.moving = false; return; }
    const dx = n.homeX - n.x, dy = n.homeY - n.y;
    if (Math.abs(dx) < 0.6 && Math.abs(dy) < 0.6) {
      if (dx || dy) { n.x = n.homeX; n.y = n.homeY; }
      if (n.dir0 && n.dir !== n.dir0) n.dir = n.dir0;    // 원래 보던 쪽으로 다시 선다
      n.moving = false; n.animT = 0; n.frame = 0;
      return;
    }
    const s = 26 * dt;
    const mx = Math.abs(dx) > 0.6 ? Math.sign(dx) * Math.min(s, Math.abs(dx)) : 0;
    const my = Math.abs(dy) > 0.6 ? Math.sign(dy) * Math.min(s, Math.abs(dy)) : 0;
    const ok = moveEntity(world, n, mx, my, blockers, false);
    n.moving = ok;
    if (ok) { n.animT += dt * 6; n.frame = Math.floor(n.animT) % 4; }
  }

  /* 행진 — 길(path)을 한 번만 걷고 끝에서 선다
     (대제사장 집에 드는 사내 · 성문을 나서는 무리 · 끌려 나가는 사람).
     go 가 켜지기 전에는 제자리에 서 있습니다 — 켜는 것은 main.js 입니다(trigger · lead).
     사람에게는 막히지 않습니다 — 행렬이 어깨 하나에 걸려 멈추면 그 장면이 영영 끝나지 않으니까요.
     벽에 MARCH_STUCK 초 넘게 막히면 가려던 자리로 건너뜁니다 — 길이 조금 어긋나도 장면이 얼어붙지 않게.
     vanish 를 단 사람은 길 끝에 닿으면 자리를 뜹니다 (off — 그날은 다시 나오지 않습니다) */
  const MARCH_STUCK = 1.2;
  function march(world, n, dt, blockers) {
    if (!n.go) { homeward(world, n, dt, blockers); return; }
    /* stall — 걷던 길 위에 그대로 서서 기다립니다 (따라가는 사람이 멀어졌을 때 · js/story.js 의 tail).
       go 를 끄면 제자리로 되돌아 걸어가 버리므로 따로 둡니다 */
    if (n.arrived || n.stall || !n.path.length) { n.moving = false; n.animT = 0; n.frame = 0; return; }
    const t = n.path[n.pathIdx];
    const dx = t.x - n.x, dy = t.y - n.y;
    if (Math.hypot(dx, dy) < 2.5) {
      n.x = t.x; n.y = t.y; n.stuckT = 0;
      if (n.pathIdx >= n.path.length - 1) {
        n.arrived = true; n.moving = false; n.animT = 0; n.frame = 0;
        if (n.vanish) { n.vanished = true; n.off = true; n.busy = false; }
        return;
      }
      n.pathIdx++;
      return;
    }
    let mx = 0, my = 0;
    if (Math.abs(dx) > 1) mx = Math.sign(dx); else if (Math.abs(dy) > 1) my = Math.sign(dy);
    const s = n.speed * dt;
    const ok = moveEntity(world, n, mx * Math.min(s, Math.abs(dx)), my * Math.min(s, Math.abs(dy)), [], false);
    faceFrom(n, mx, my);
    n.moving = ok;
    if (ok) { n.stuckT = 0; n.animT += dt * 6; n.frame = Math.floor(n.animT) % 4; }
    else {
      n.animT = 0; n.frame = 0;
      if ((n.stuckT += dt) > MARCH_STUCK) { n.x = t.x; n.y = t.y; n.stuckT = 0; }
    }
  }

  /* 한 방향 — 길(path)을 처음부터 끝까지 걷고, 끝에서 LOOP_HIDE 초 숨었다가 처음 자리에서 다시 들어옵니다.
     순찰처럼 되돌아 걷지 않습니다 — 종려주일의 행렬이 한 바퀴마다 뒤로 걸으면 안 되니까요.
     사람에게는 막히지 않고(행진과 같음), 숨어 있는 동안은 그려지지도 부딪히지도 않습니다 (main.js 의 live) */
  const LOOP_HIDE = 3;
  function loopWalk(world, n, dt) {
    if (n.hidden) {
      n.moving = false; n.animT = 0; n.frame = 0;
      if ((n.hideT -= dt) > 0) return;
      n.hidden = false; n.x = n.path[0].x; n.y = n.path[0].y; n.pathIdx = Math.min(1, n.path.length - 1);
      return;
    }
    const t = n.path[n.pathIdx];
    const dx = t.x - n.x, dy = t.y - n.y;
    if (Math.hypot(dx, dy) < 2.5) {
      n.x = t.x; n.y = t.y; n.stuckT = 0;
      if (n.pathIdx >= n.path.length - 1) { n.hidden = true; n.hideT = LOOP_HIDE; n.busy = false; return; }
      n.pathIdx++;
      return;
    }
    let mx = 0, my = 0;
    if (Math.abs(dx) > 1) mx = Math.sign(dx); else if (Math.abs(dy) > 1) my = Math.sign(dy);
    const s = n.speed * dt;
    const ok = moveEntity(world, n, mx * Math.min(s, Math.abs(dx)), my * Math.min(s, Math.abs(dy)), [], false);
    faceFrom(n, mx, my);
    n.moving = ok;
    if (ok) { n.stuckT = 0; n.animT += dt * 6; n.frame = Math.floor(n.animT) % 4; }
    else {
      n.animT = 0; n.frame = 0;
      if ((n.stuckT += dt) > MARCH_STUCK) { n.x = t.x; n.y = t.y; n.stuckT = 0; }
    }
  }

  function updateNpc(world, n, dt, blockers) {
    if (n.char && world.shoal.size) { if (n.afloat) n.dip = 0; else soak(world, n, dt); }   // afloat — 배 위에 선 사람은 물에 잠기지 않습니다
    if (n.tied) return;                                                  // 앞사람의 발자국을 밟습니다 (js/story.js)
    if (n.busy) { n.moving = false; n.animT = 0; n.frame = 0; return; }   // 말 거는 동안은 멈춘다
    if (n.mode === 'idle') { homeward(world, n, dt, blockers); return; }
    if (n.pushT > 0) { n.pushT -= dt; n.moving = false; n.animT = 0; n.frame = 0; return; }   // 비켜 선 참이다
    if (n.mode === 'march') { march(world, n, dt, blockers); return; }                          // 길을 한 번 걷고 선다
    if (n.mode === 'loop' && n.path.length) { loopWalk(world, n, dt); return; }                 // 한 방향으로 돌고 돈다
    n.timer -= dt;

    if (n.mode === 'patrol' && n.path.length) {
      const t = n.path[n.pathIdx];
      const dx = t.x - n.x, dy = t.y - n.y;
      if (Math.hypot(dx, dy) < 2.5) {
        n.x = t.x; n.y = t.y;
        n.pathIdx = (n.pathIdx + 1) % n.path.length;
        n.timer = 0.5 + Math.random() * 0.6; n.state = 'pause'; n.moving = false; return;
      }
      if (n.timer > 0 && n.state === 'pause') { n.moving = false; return; }
      n.state = 'walk';
      let mx = 0, my = 0;
      if (Math.abs(dx) > 1) mx = Math.sign(dx); else if (Math.abs(dy) > 1) my = Math.sign(dy);
      const ok = moveEntity(world, n, mx * n.speed * dt, my * n.speed * dt, blockers, false);
      faceFrom(n, mx, my);
      n.moving = ok;
      if (!ok) { n.state = 'pause'; n.timer = 0.35; }
    } else {
      if (n.timer <= 0) {
        if (n.state === 'walk') { n.state = 'pause'; n.timer = 0.5 + Math.random() * 1.7; n.vx = n.vy = 0; }
        else { n.state = 'walk'; n.timer = 0.4 + Math.random() * 1.1; pickWanderDir(n); }
      }
      if (n.state === 'walk' && (n.vx || n.vy)) {
        const ok = moveEntity(world, n, n.vx * n.speed * dt, n.vy * n.speed * dt, blockers, false);
        faceFrom(n, n.vx, n.vy);
        n.moving = ok;
        if (!ok) { n.state = 'pause'; n.timer = 0.25; }
      } else n.moving = false;
    }
    if (n.moving) { n.animT += dt * 6; n.frame = Math.floor(n.animT) % 4; }
    else { n.animT = 0; n.frame = 0; }
  }

  /* ══════════════════════════════════════════
     5. 그리기
     ══════════════════════════════════════════ */
  function shadow(ctx, footX, footY, w) {
    ctx.fillStyle = 'rgba(0,0,0,.26)';
    ctx.beginPath();
    ctx.ellipse(footX, footY - 1, w / 2 + 1, 3.5, 0, 0, 6.2832);
    ctx.fill();
  }

  /* 물에 잠긴 사람 — 그림자 대신 둘레에 물결 한 고리 */
  function ripple(ctx, footX, footY, e) {
    const k = e.moving ? (e.frame % 2) * 1.5 : 0;
    ctx.strokeStyle = 'rgba(226,240,238,.62)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(footX, footY - 1, e.w / 2 + 4 + k, 4 + k * 0.4, 0, 0, 6.2832); ctx.stroke();
  }

  /* 걸을 때 한 픽셀 들썩임 */
  const bobOf = e => (e.moving && (e.frame === 1 || e.frame === 3)) ? 1 : 0;

  /* ── 앉은 사람 · 탄 사람 · 인 사람 ──
     인물 그림은 선 모습 한 벌뿐입니다. 그래서 무릎 아래를 자르고 그만큼 내려 얹어
     바닥에 앉은 모습(sit)과 짐승 등에 오른 모습(mount)을 냅니다.
     탄 사람은 그 짝을 한 장에 그린 그림(js/assets.js 의 RIDES — 나귀 탄 예수)이 있으면 그것을 씁니다 */
  const SIT = 15;                              // 앉으면 이만큼 내려앉는다 (px)
  const RIDE = { cut: 38, up: 10, back: 4 };   // 등 위로 보이는 윗몸 · 짐승 그림 꼭대기보다 높이 · 꼬리 쪽으로
  const LOAD = { over: 3, h: 13 };             // 머리에 인 짐 — 머리와 겹치는 깊이 · 짐의 키
  const sunk = e => Math.max(e.sit && !e.moving ? SIT : 0, Math.round(e.dip || 0));

  /* 그림의 키 — 이름표와 말풍선을 얹을 높이 (main.js 의 headTop) */
  function tall(e) {
    if (e.lie) return 22;                      // 누운 사람 — 이름표는 바닥 가까이
    if (e.char) return (e.mount ? rideTall(e) : A.CHARS[e.char].h - sunk(e)) + (e.carry ? LOAD.h - LOAD.over : 0);
    return e.sprite ? A.ATLAS[e.sprite].h : 29;
  }
  /* 탄 사람을 한 장에 그린 그림 — 있고 받아 두었으면 그 키 */
  function rideArt(e) {
    const k = A.rideOf ? A.rideOf(e.char, e.mount) : null, img = k ? A.IMG[k] : null;
    return img && !img.broken ? k : null;
  }
  /* 탄 사람의 키 — 한 장 그림이면 머리(후광) 꼭대기까지, 아니면 짐승 그림 위로 RIDE.up 만큼 */
  function rideTall(e) {
    const k = rideArt(e), R = k ? A.meta(k) : null;
    return R ? R.h - R.top : A.ATLAS[e.mount].h + RIDE.up;
  }
  /* 위에서 cut 픽셀까지만 */
  function bust(ctx, e, dx, dy, cut) {
    ctx.save();
    ctx.beginPath(); ctx.rect(dx, dy, A.CHARS[e.char].w, cut); ctx.clip();
    A.drawChar(ctx, e.char, e.dir, dx, dy);
    ctx.restore();
  }
  /* 옆모습은 머리가 가운데에서 한 픽셀 뒤에 있습니다 */
  function load(ctx, e, dx, dy) {
    if (!e.carry) return;
    const m = A.ATLAS[e.carry], k = e.dir === 'right' ? -1 : e.dir === 'left' ? 1 : 0;
    A.draw(ctx, e.carry, dx + k, dy + LOAD.over - m.h);
  }

  function draw(ctx, e, sx, sy, opt) {
    const footX = sx + e.w / 2, footY = sy + e.h;
    const bob = bobOf(e);

    // 업로드한 주인공 그림이 있으면 그것부터
    if (e.isPlayer && opt && opt.heroImg) {
      shadow(ctx, footX, footY, e.w);
      const img = opt.heroImg;
      if (opt.sheetMode) {                       // 4×4 걷기 시트
        const fw = img.width / 4, fh = img.height / 4;
        const dh = e.drawH, dw = dh * (fw / fh);
        ctx.drawImage(img, e.frame * fw, DIR_ROW[e.dir] * fh, fw, fh,
                      Math.round(footX - dw / 2), Math.round(footY - dh + 2 - bob), dw, dh);
      } else {
        const dh = e.drawH, dw = dh * (img.width / img.height);
        ctx.drawImage(img, Math.round(footX - dw / 2), Math.round(footY - dh + 2 - bob), dw, dh);
      }
      return;
    }

    // assets 의 인물 그림 (32×48, 발치 중앙 기준)
    // 보는 방향에 따라 정면·측면·후면 중 한 장을 골라 준다
    if (e.char) {
      const m = A.CHARS[e.char], k = sunk(e);
      const dx = Math.round(footX - m.w / 2), dy = Math.round(footY - m.h + 2 - bob);
      /* 누운 사람 — 선 그림 한 벌을 눕혀 그립니다. 머리는 dir 쪽(left · 그 밖은 right), 몸 아래 끝이 발치 칸의 바닥에 닿게 */
      if (e.lie) {
        const left = e.dir === 'left';
        shadow(ctx, footX, footY, m.h - 10);
        ctx.save();
        ctx.translate(Math.round(footX), Math.round(footY - 11));
        ctx.rotate(left ? -Math.PI / 2 : Math.PI / 2);
        A.drawChar(ctx, e.char, 'down', -m.w / 2, -m.h / 2);
        ctx.restore();
        return;
      }
      if (e.mount) {                             // 짐승을 발치에, 사람은 그 등 위에
        /* 한 장 그림 — 방향마다 한 장(정면 · 측면 · 후면). 나귀 자리가 x15_donkey 와 같아 발치도 그대로입니다 */
        const art = rideArt(e);
        if (art) {
          const R = A.meta(art);
          const ax = Math.round(footX - R.w / 2), ay = Math.round(footY - R.h + 2 - bob);
          if (opt && opt.edge && A.drawCharEdge) A.drawCharEdge(ctx, art, e.dir, ax, ay);   // 외곽선 1px (손맛 J5)
          A.drawChar(ctx, art, e.dir, ax, ay);
          return;
        }
        const b = A.ATLAS[e.mount], left = e.dir === 'left';
        const bx = Math.round(footX - b.w / 2), by = Math.round(footY - b.h + 2 - bob);
        if (left) A.drawFlipped(ctx, e.mount, bx, by); else A.draw(ctx, e.mount, bx, by);
        const rx = dx + (left ? RIDE.back : -RIDE.back), ry = by - RIDE.up;
        bust(ctx, e, rx, ry, RIDE.cut);
        load(ctx, e, rx, ry);
        return;
      }
      if (e.dip > 2) ripple(ctx, footX, footY, e); else shadow(ctx, footX, footY, e.w + (k ? 4 : 0));
      if (k) bust(ctx, e, dx, dy + k, m.h - k);
      else {
        if (opt && opt.edge && A.drawCharEdge) A.drawCharEdge(ctx, e.char, e.dir, dx, dy);   // 외곽선 1px (손맛 J5) — 물에 잠긴 몸은 빼 둡니다
        A.drawChar(ctx, e.char, e.dir, dx, dy);
      }
      load(ctx, e, dx, dy + k);
      return;
    }

    // 짐승 등 아틀라스 그림
    if (e.sprite) {
      const m = A.ATLAS[e.sprite];
      const dx = Math.round(footX - m.w / 2), dy = Math.round(footY - m.h + 2 - bob);
      if (e.dir === 'left') A.drawFlipped(ctx, e.sprite, dx, dy);
      else A.draw(ctx, e.sprite, dx, dy);
      return;
    }

    // 그림이 아직 없을 때 쓰는 도트 대역
    shadow(ctx, footX, footY, e.w);
    const [cloth, skin, hair] = e.pal, accent = e.pal[3];
    const x = Math.round(footX - 8), y = Math.round(footY - 27 + bob);
    ctx.fillStyle = '#4A4038'; ctx.fillRect(x + 3, y + 22, 4, 4); ctx.fillRect(x + 9, y + 22, 4, 4);
    ctx.fillStyle = cloth;  ctx.fillRect(x + 2, y + 11, 12, 12);
    ctx.fillStyle = accent; ctx.fillRect(x + 2, y + 17, 12, 3);
    ctx.fillStyle = skin;   ctx.fillRect(x + 3, y + 3, 10, 9);
    ctx.fillStyle = hair;
    if (e.dir === 'up') ctx.fillRect(x + 2, y + 1, 12, 10);
    else { ctx.fillRect(x + 2, y + 1, 12, 5); ctx.fillRect(x + 1, y + 5, 2, 6); ctx.fillRect(x + 13, y + 5, 2, 6); }
    ctx.fillStyle = '#2A2723';
    if (e.dir === 'down') { ctx.fillRect(x + 5, y + 7, 2, 2); ctx.fillRect(x + 10, y + 7, 2, 2); }
    else if (e.dir === 'left') ctx.fillRect(x + 4, y + 7, 2, 2);
    else if (e.dir === 'right') ctx.fillRect(x + 11, y + 7, 2, 2);
  }

  NS.Actors = { createPlayer, createNpc, moveEntity, updatePlayer, updateNpc, draw, tall, DIR_ROW, touching };
})();
