// The rules of the game. No drawing, no sound, no browser: tests/ plays this file on its own.
(function (root) {
  const C = root.CONFIG || require('./config.js');
  const KINDS = ['bottle', 'bag', 'food'];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);

  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function freeSpot(rand, litter) {
    for (let i = 0; i < 80; i++) {
      const x = 430 + rand() * (C.DOOR_X - 250 - 430), y = C.TOP + 34 + rand() * (C.BOTTOM - C.TOP - 44);
      if (C.BOATS.some(b => dist(x, y * 1.6, b[0], b[1] * 1.6) < 115)) continue;
      if (C.BINS.some(b => dist(x, y, b[0], b[1]) < 60)) continue;
      if (i < 50 && litter.some(l => dist(x, y, l.x, l.y) < 60)) continue;
      return { x, y };
    }
    return { x: 2000 + rand() * 200, y: 400 };
  }
  function addLitter(litter, n, rand) {
    for (let i = 0; i < n && litter.length < C.LITTER_MAX; i++)
      litter.push({ kind: KINDS[i % 3], ...freeSpot(rand, litter) });
  }

  // ---------- Between afternoons ----------
  function newGame(seed) {
    const rand = rng(seed), litter = [];
    addLitter(litter, C.LITTER, rand);
    return { v: 1, seed, day: 1, litter, binned: 0, caught: 0, won: false };
  }
  const crowsFor = left => left ? Math.round(C.CROWS_MIN + C.CROWS_DIRT * left / C.LITTER) : 0;

  // What the beach looks like tomorrow, after a run that ended 'home' or 'caught'.
  function nextDay(game, run) {
    const rand = rng(game.seed + game.day * 7919);
    const litter = run.litter.map(l => ({ kind: l.kind, x: Math.round(l.x), y: Math.round(l.y) }));
    // Caught: what was in the sack is back on the sand. Home: it goes in the bin indoors.
    if (run.end === 'caught') run.sack.forEach(kind => litter.push({ kind, ...freeSpot(rand, litter) }));
    const left = litter.length, won = left === 0 && run.end === 'home';
    if (!won && left) addLitter(litter, Math.max(1, Math.round(left * C.OVERNIGHT)), rand);
    return {
      v: 1, seed: game.seed, day: won ? game.day : game.day + 1, litter, won,
      binned: game.binned + run.binned + (run.end === 'home' ? run.sack.length : 0),
      caught: game.caught + (run.end === 'caught' ? 1 : 0)
    };
  }

  // ---------- One afternoon ----------
  function newRun(game) {
    const rand = rng(game.seed * 31 + game.day * 104729);
    const s = {
      rand, day: game.day, t: 0, end: null, events: [],
      p: { x: C.START_X, y: 380, vx: 0, vy: 0, face: 1, step: 0, dash: 0, wait: 0, dx: 1, dy: 0, safe: 0, shake: 0, wig: 0, wigT: 0 },
      sack: [], head: [], binned: 0, startLeft: game.litter.length,
      litter: game.litter.map((l, i) => ({ ...l, hx: l.x, hy: l.y, id: i, ph: rand() * 6.28 })),
      bins: C.BINS.map(([x, y]) => ({ x, y, n: 0, full: false })),
      crows: [], next: 4.5, gust: 0, clean: false, warned: false
    };
    const n = crowsFor(s.litter.length), food = s.litter.filter(l => l.kind === 'food');
    for (let i = 0; i < n; i++) {
      const c = { id: i, state: 'perch', t: rand() * 5, x: 0, y: 0, h: 0, face: rand() < 0.5 ? -1 : 1, ph: rand() * 6.28 };
      const f = food[Math.floor(i / 2)];
      if (i % 2 && f && f.x > 800) { c.state = 'peck'; c.food = f.id; c.x = f.x + (rand() < 0.5 ? -20 : 20); c.y = f.y + 3; }
      else perch(s, c, 500 + (i + rand()) / n * (C.LENGTH - 700));
      s.crows.push(c);
    }
    return s;
  }
  // Crows sit on the sea wall, the palms and the lamp posts, which stand every 200 units.
  function perch(s, c, x) {
    x = clamp(x, 60, C.LENGTH - 260);
    const kind = Math.floor(s.rand() * 3);
    if (kind === 0) { c.px = x; c.py = 196; c.ph0 = 0; }
    else { const i = Math.round(x / 200); c.px = i * 200 + (i % 2 ? 15 : 0); c.py = 184; c.ph0 = i % 2 ? 118 : 128; c.px += (s.rand() - 0.5) * (i % 2 ? 22 : 40); }
    c.state = 'perch'; c.x = c.px; c.y = c.py; c.h = c.ph0; c.t = 0;
  }

  const awake = c => c.state === 'perch' || c.state === 'peck' || c.state === 'stand';
  const attacking = c => c.state === 'rise' || c.state === 'stalk' || c.state === 'dive';
  const say = (s, type, data) => s.events.push({ type, ...data });

  function launch(s, c) {
    c.state = 'rise'; c.t = 0; c.food = undefined; c.x0 = c.x; c.y0 = c.y; c.h0 = c.h;
    say(s, 'call', { x: c.x });
  }
  function flee(s, c, forGood) {
    c.state = 'flee'; c.t = 0; c.gone = !!forGood; c.food = undefined;
    c.vx = (c.x < s.p.x ? -1 : 1) * (150 + s.rand() * 120); c.vy = -30 - s.rand() * 50;
  }
  function crowdOf(s) { return s.crows.filter(c => !c.gone).length; }

  function step(s, input, dt) {
    s.events.length = 0;
    if (s.end) return s;
    s.t += dt;
    movePlayer(s, input, dt);
    litterAndBins(s, dt);
    direct(s, dt);
    for (const c of s.crows) crow(s, c, dt);
    s.crows = s.crows.filter(c => !(c.gone && c.state === 'away'));
    const p = s.p;
    if (!s.end && Math.abs(p.x - C.DOOR_X) < 30 && p.y < C.DOOR_Y + 34) { s.end = 'home'; say(s, 'home'); }
    if (!s.warned && s.t > C.HOUR) { s.warned = true; say(s, 'five'); }
    return s;
  }

  function movePlayer(s, input, dt) {
    const p = s.p;
    let mx = input.x || 0, my = input.y || 0;
    const m = Math.hypot(mx, my);
    if (m > 1) { mx /= m; my /= m; }
    if (m > 0.15) { p.dx = mx / Math.min(1, m); p.dy = my / Math.min(1, m); }
    p.wait -= dt; p.safe -= dt; p.dash -= dt; p.wigT -= dt;
    p.shake = Math.max(0, p.shake - dt * 0.5);

    if (s.head.length) {
      // Shake: tap the button, or change direction quickly from side to side.
      let add = input.action ? 1 : 0;
      const side = mx > 0.4 ? 1 : mx < -0.4 ? -1 : 0;
      if (side && side !== p.wig) { if (p.wig && p.wigT > 0) add += 1.4; p.wig = side; p.wigT = 0.45; }
      if (add) {
        p.shake += add; p.shaking = 0.18; say(s, 'shake');
        if (p.shake > C.SHAKES - 0.7) {
          p.shake = 0; p.safe = 0.7;
          const c = s.crows.find(k => k.id === s.head[s.head.length - 1]);
          s.head.pop(); if (c) { c.x = p.x; c.y = p.y; c.h = 62; flee(s, c); }
          say(s, 'off');
        }
      }
    } else if (input.action && p.wait <= 0) {
      p.dash = C.DASH_TIME; p.wait = C.DASH_WAIT; say(s, 'dash');
    }
    p.shaking = Math.max(0, (p.shaking || 0) - dt);

    let v = C.SPEED * C.SLOW[Math.min(2, s.head.length)] * (1 - C.SACK_WEIGHT * s.sack.length);
    let ux = mx * v, uy = my * v * 0.86;
    if (p.dash > 0) { ux = p.dx * C.SPEED * C.DASH; uy = p.dy * C.SPEED * C.DASH * 0.86; }
    const k = 1 - Math.exp(-dt * (p.dash > 0 ? 40 : 14));
    p.vx += (ux - p.vx) * k; p.vy += (uy - p.vy) * k;
    p.x += p.vx * dt; p.y += p.vy * dt;
    if (Math.abs(p.vx) > 12) p.face = p.vx > 0 ? 1 : -1;
    p.step += Math.hypot(p.vx, p.vy) * dt;

    roundBoats(p);
    p.x = clamp(p.x, 40, C.LENGTH - 60);
    p.y = clamp(p.y, C.TOP, C.BOTTOM);
    if (p.x > C.DOOR_X - 85 && p.y < C.DOOR_Y) {       // the house, with its door facing the sea
      if (p.x - p.vx * dt <= C.DOOR_X - 85) p.x = C.DOOR_X - 85; else p.y = C.DOOR_Y;
    }
  }

  function roundBoats(o) {                     // boats: flat ellipses that people and bags go round
    for (const [bx, by] of C.BOATS) {
      const ex = (o.x - bx) / 98, ey = (o.y - by) / 30, d = Math.hypot(ex, ey);
      if (d < 1) { const q = 1 / (d || 0.01); o.x = bx + ex * q * 98; o.y = by + (ey || 0.01) * q * 30; }
    }
  }

  function litterAndBins(s, dt) {
    const p = s.p;
    s.gust = Math.max(0, Math.sin(s.t * 0.9) * Math.sin(s.t * 0.37 + 1)) ;
    const dir = Math.sin(s.t * 0.21) >= 0 ? 1 : -1;
    s.wind = s.gust * dir;
    for (const l of s.litter) if (l.kind === 'bag') {   // bags blow about, but stay in their part of the beach
      l.x += (s.wind * 95 + (l.hx - l.x) * 0.25) * dt;
      l.y += (Math.sin(s.t * 1.3 + l.ph) * 34 * s.gust + (l.hy - l.y) * 0.25) * dt;
      l.y = clamp(l.y, C.TOP + 14, C.BOTTOM); roundBoats(l);
    }
    if (s.sack.length < C.SACK_HOLDS) {
      const i = s.litter.findIndex(l => dist(l.x, l.y, p.x, p.y) < 30);
      if (i >= 0) {
        const [l] = s.litter.splice(i, 1);
        s.sack.push(l.kind); say(s, 'pick', { kind: l.kind, x: l.x, y: l.y });
        if (!s.litter.length) allClean(s);
      }
    } else if (!s.fullSaid && s.litter.some(l => dist(l.x, l.y, p.x, p.y) < 30)) { s.fullSaid = true; say(s, 'sackfull'); }
    for (const b of s.bins) {
      b.lid = Math.max(0, (b.lid || 0) - dt);
      if (b.full || !s.sack.length || dist(b.x, b.y, p.x, p.y) > 52) continue;
      s.tick = (s.tick || 0) - dt;
      if (s.tick > 0) continue;
      s.tick = 0.11; s.sack.pop(); b.n++; b.lid = 0.3; s.binned++; s.fullSaid = false;
      say(s, 'bin', { x: b.x, y: b.y });
      if (b.n >= C.BIN_HOLDS) {
        b.full = true;
        const near = s.crows.filter(c => !c.gone && c.state !== 'head')
          .sort((a, c) => Math.abs(a.x - b.x) - Math.abs(c.x - b.x));
        near.forEach((c, i) => { if (i < C.BIN_SCARES) flee(s, c, true); else if (Math.abs(c.x - b.x) < 700 && attacking(c)) flee(s, c); });
        s.next = Math.max(s.next, 3.5);
        say(s, 'binfull', { x: b.x, y: b.y, sent: Math.min(near.length, C.BIN_SCARES) });
      }
    }
  }
  function allClean(s) {
    s.clean = true; s.head.length = 0;
    s.crows.forEach(c => { if (c.state === 'head') { c.x = s.p.x; c.y = s.p.y; c.h = 62; } flee(s, c, true); });
    say(s, 'clean');
  }

  // Decides when the next crow comes. More crows, a later hour and food in the sack all bring it sooner.
  function direct(s, dt) {
    if (s.clean) return;
    const crowd = crowdOf(s), late = clamp(s.t / C.HOUR, 0, 1), five = s.t > C.HOUR;
    const heat = clamp((crowd - 3) / 16 * 0.75 + late * 0.45, 0, 1.15);
    const food = s.sack.filter(k => k === 'food').length;
    const most = 1 + Math.floor(heat * 3.6) + (five ? 2 : 0);
    s.heat = heat; s.next -= dt * (1 + food * 0.16) * (five ? 1.8 : 1);
    // A crow at its food will not share it.
    for (const c of s.crows) if (c.state === 'peck' && dist(c.x, c.y, s.p.x, s.p.y) < 105) {
      if (s.crows.filter(attacking).length <= most && s.rand() < 0.6) launch(s, c); else flee(s, c);
    }
    if (s.next > 0 || s.head.length + s.crows.filter(attacking).length >= Math.max(most, 1)) return;
    const c = s.crows.filter(awake).sort((a, b) => Math.abs(a.x - s.p.x) - Math.abs(b.x - s.p.x))[0];
    if (!c) return;
    if (Math.abs(c.x - s.p.x) > 620) { c.x = s.p.x + (s.rand() < 0.7 ? 1 : -1) * 560; c.y = 184; c.h = 120; }
    launch(s, c);
    s.next = (C.GAP_SLOW + (C.GAP_FAST - C.GAP_SLOW) * Math.min(1, heat)) * (0.75 + s.rand() * 0.5) * (s.day === 1 ? C.FIRST_DAY : 1);
  }

  function crow(s, c, dt) {
    const p = s.p; c.t += dt; c.ph += dt;
    if (c.state === 'rise') {                       // off the perch and up
      const k = clamp(c.t / 0.55, 0, 1), e = k * k * (3 - 2 * k);
      c.h = c.h0 + (150 - c.h0) * e; c.y = c.y0 + (Math.max(c.y0, C.TOP + 10) - c.y0) * e;
      c.face = p.x > c.x ? 1 : -1;
      if (k === 1) { c.state = 'stalk'; c.t = 0; say(s, 'stalk', { x: c.x }); }
    } else if (c.state === 'stalk') {               // its shadow follows you over the sand
      const dx = p.x - c.x, dy = p.y - c.y, d = Math.hypot(dx, dy) || 1, v = Math.min(C.STALK_SPEED, d * 5);
      c.x += dx / d * v * dt; c.y += dy / d * v * dt; c.h = 150 - 25 * Math.min(1, c.t / C.STALK);
      c.face = dx > 0 ? 1 : -1;
      if (c.t > 6) flee(s, c);
      else if (c.t > C.STALK && d < 130 && !s.crows.some(o => o !== c && o.state === 'dive' && o.t < 0.28)) {
        // It aims where you will be if you keep going the same way.
        c.state = 'dive'; c.t = 0; c.x0 = c.x; c.y0 = c.y; c.h0 = c.h;
        c.tx = clamp(p.x + p.vx * C.DIVE * C.LEAD, 40, C.LENGTH - 60);
        c.ty = clamp(p.y + p.vy * C.DIVE * C.LEAD, C.TOP, C.BOTTOM);
        say(s, 'dive', { x: c.x });
      }
    } else if (c.state === 'dive') {
      const k = clamp(c.t / C.DIVE, 0, 1), e = Math.min(1, k * 2.2);
      c.x = c.x0 + (c.tx - c.x0) * e; c.y = c.y0 + (c.ty - c.y0) * e;
      c.h = c.h0 * (1 - k * k) + 50 * k * k;
      c.face = c.tx > c.x0 ? 1 : -1;
      if (k === 1) {
        if (p.safe <= 0 && dist(c.x, c.y, p.x, p.y) < C.HIT) {
          c.state = 'head'; s.head.push(c.id); p.safe = 0.5; p.shake = 0;
          say(s, 'hit', { n: s.head.length });
          if (s.head.length >= 3) { s.end = 'caught'; say(s, 'caught'); }
        } else { c.state = 'miss'; c.t = 0; say(s, 'miss', { x: c.x, y: c.y }); }
      }
    } else if (c.state === 'miss') {                // lands on the sand, looks silly, goes away
      c.h = Math.max(0, 50 - c.t * 260);
      if (c.t > 1.1) flee(s, c);
    } else if (c.state === 'flee') {
      c.x += c.vx * dt; c.y = Math.max(184, c.y + c.vy * dt); c.h += 135 * dt; c.face = c.vx > 0 ? 1 : -1;
      if (c.t > 2.4) { if (c.gone) c.state = 'away'; else perch(s, c, p.x + (s.rand() * 900 - 150) + (s.rand() < 0.5 ? 380 : 0)); }
    } else if (c.state === 'peck') {
      const f = s.litter.find(l => l.id === c.food);
      if (!f) flee(s, c);
    } else if (c.state === 'head') { c.x = p.x; c.y = p.y; c.h = 58; }
  }

  root.SIM = { newGame, nextDay, newRun, step, crowsFor, attacking, KINDS, rng };
  if (typeof module !== 'undefined') module.exports = root.SIM;
})(typeof window !== 'undefined' ? window : globalThis);
