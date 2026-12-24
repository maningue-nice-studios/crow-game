// Everything you see on the beach, drawn by code. No pictures are loaded.
(function () {
  const C = CONFIG, TAU = Math.PI * 2;
  const H = 600;                                  // units of height that always fit on the screen
  const INK = '#241726';
  let cv, ctx, W = 0, Hpx = 0, dpr = 1, S = 1, offY = 0, viewW = 0;
  const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const mix = (a, b, k) => a + (b - a) * k;

  function resize(canvas) {
    cv = canvas; ctx = cv.getContext('2d');
    const w = cv.clientWidth, h = cv.clientHeight;
    const s = Math.min(h / H, w / 470);
    dpr = Math.min(window.devicePixelRatio || 1, 2, 2.6 / s);
    W = cv.width = Math.round(w * dpr); Hpx = cv.height = Math.round(h * dpr);
    S = s * dpr; viewW = W / S;
    offY = Math.max(0, Hpx / S - H) * 0.42;       // a tall phone shows more sky and more sea
    chunks.clear();
  }

  // ---------- small helpers ----------
  const poly = (g, pts, fill) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } };
  const oval = (g, x, y, rx, ry, fill, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); if (fill) { g.fillStyle = fill; g.fill(); } };
  const rr = (g, x, y, w, h, r, fill) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } };
  const line = (g, pts, w, col) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.lineWidth = w; g.strokeStyle = col; g.lineCap = g.lineJoin = 'round'; g.stroke(); };
  const SHADE = 'rgba(88,44,92,.30)';

  // ---------- the still part of the world, painted once in strips ----------
  const CH = 400, chunks = new Map();
  function chunk(i) {
    let c = chunks.get(i);
    if (c) { chunks.delete(i); chunks.set(i, c); return c; }
    c = document.createElement('canvas'); c.width = Math.ceil(CH * S) + 1; c.height = Math.ceil(560 * S);
    const g = c.getContext('2d'); g.scale(S, S); g.translate(-i * CH, 0);
    paintStrip(g, i * CH, i * CH + CH + 1);
    chunks.set(i, c);
    const keep = Math.ceil(viewW / CH) + 4;
    while (chunks.size > keep) chunks.delete(chunks.keys().next().value);
    return c;
  }

  const WALLS = ['#C0786A', '#A9657A', '#D08A62', '#97607F', '#C9927A', '#8B5B78'];
  function building(g, n) {
    const x = n * 132 + hash(n) * 26, r = hash(n * 3.3), base = 114;
    const col = WALLS[Math.floor(hash(n * 7.7) * WALLS.length)];
    const rim = '#FFE2A0';
    if (r < 0.34) {                                              // a block of flats with balconies
      const w = 62 + hash(n * 2) * 34, h = 58 + hash(n * 5) * 62;
      g.fillStyle = col; g.fillRect(x, base - h, w, h + 2);
      g.fillStyle = rim; g.fillRect(x, base - h, w, 1.6);
      for (let y = base - h + 9; y < base - 8; y += 11) {
        g.fillStyle = 'rgba(60,28,66,.38)'; g.fillRect(x + 5, y, w - 10, 5.6);
        g.fillStyle = 'rgba(255,226,170,.55)'; g.fillRect(x + 5, y + 5.6, w - 10, 1.1);
        for (let k = 0; k < 4; k++) if (hash(n * 11 + y + k) > 0.72) { g.fillStyle = '#FFD98A'; g.fillRect(x + 9 + k * (w - 18) / 4, y + 0.8, 5, 4.4); }
      }
      g.fillStyle = col; g.fillRect(x + w * 0.62, base - h - 9, 13, 9);
    } else if (r < 0.52) {                                       // a taller tower
      const w = 34 + hash(n * 2) * 14, h = 104 + hash(n * 5) * 40;
      g.fillStyle = col; g.fillRect(x + 12, base - h, w, h + 2);
      g.fillStyle = rim; g.fillRect(x + 12, base - h, w, 1.6);
      g.fillStyle = 'rgba(60,28,66,.30)';
      for (let y = base - h + 7; y < base - 6; y += 8) for (let k = 0; k < 4; k++) g.fillRect(x + 16 + k * (w - 6) / 4, y, (w - 14) / 5, 4.4);
    } else if (r < 0.78) {                                       // a house behind its garden wall
      const w = 80, h = 30;
      poly(g, [[x + 4, base - h], [x + 18, base - h - 20], [x + w - 18, base - h - 20], [x + w - 2, base - h]], '#8E4A4C');
      g.fillStyle = col; g.fillRect(x + 10, base - h, w - 18, h);
      g.fillStyle = 'rgba(60,28,66,.4)'; g.fillRect(x + 20, base - h + 7, 11, 11); g.fillRect(x + 48, base - h + 7, 11, 11);
      g.fillStyle = '#D9A583'; g.fillRect(x - 12, base - 13, w + 34, 15);
      for (let k = 0; k < 13; k++) oval(g, x - 6 + k * 8.4, base - 13 + hash(n + k) * 5, 6.4, 5, hash(n * 2 + k) > 0.5 ? '#B8375E' : '#5E7B45');
    } else {                                                     // casuarinas
      for (let k = 0; k < 4; k++) {
        const cx = x + 8 + k * 27, h = 58 + hash(n * 4 + k) * 34;
        line(g, [[cx, base + 2], [cx + 2, base - h * 0.7]], 3, '#5B3B40');
        for (let j = 0; j < 9; j++) oval(g, cx + (hash(n + k * 9 + j) - 0.5) * 24, base - h + j * h * 0.085, 6 + j * 0.9, 7, j % 2 ? '#5F6E4C' : '#4F6048');
      }
    }
  }
  function paintStrip(g, x0, x1) {
    // far city, pale in the haze
    for (let n = Math.floor(x0 / 46) - 3; n * 46 < x1 + 60; n++) {
      const h = 34 + hash(n * 1.9) * 74; g.fillStyle = n % 2 ? '#E9AE86' : '#E3A184';
      g.fillRect(n * 46, 112 - h, 34 + hash(n) * 22, h);
    }
    for (let n = Math.floor(x0 / 132) - 1; n * 132 < x1 + 140; n++) building(g, n);
    // the avenue, two ways, then the promenade and the sea wall
    const w = x1 - x0;
    g.fillStyle = '#C99C86'; g.fillRect(x0, 113, w, 6);
    g.fillStyle = '#75606C'; g.fillRect(x0, 118, w, 46);
    g.fillStyle = 'rgba(255,220,160,.12)'; g.fillRect(x0, 118, w, 9);
    g.fillStyle = '#EFD9A8'; for (let x = Math.floor(x0 / 44) * 44; x < x1; x += 44) g.fillRect(x, 140, 20, 1.8);
    g.fillStyle = '#F2D2A4'; g.fillRect(x0, 163, w, 4);
    g.fillStyle = '#DDAF8A'; g.fillRect(x0, 167, w, 27);
    for (let n = Math.floor(x0 / 20) - 1; n * 20 < x1; n++) {    // paving in a wave, calçada style
      g.strokeStyle = 'rgba(130,70,80,.34)'; g.lineWidth = 2.4; g.beginPath();
      g.arc(n * 20 + 10, 180, 10, n % 2 ? 0 : Math.PI, n % 2 ? Math.PI : TAU); g.stroke();
    }
    g.fillStyle = '#FFE7B8'; g.fillRect(x0, 192, w, 7);
    g.fillStyle = '#A9697A'; g.fillRect(x0, 199, w, 27);         // it faces east, so by now it is in shade
    g.fillStyle = '#95586F'; g.fillRect(x0, 219, w, 7);
    for (let n = Math.floor(x0 / 100); n * 100 < x1; n++) { g.fillStyle = 'rgba(60,24,60,.22)'; g.fillRect(n * 100, 199, 2, 27); }

    // sand
    const sand = g.createLinearGradient(0, 226, 0, 545);
    sand.addColorStop(0, '#EDC189'); sand.addColorStop(0.35, '#F6D79C'); sand.addColorStop(0.82, '#F0CB91'); sand.addColorStop(0.9, '#D5A67A'); sand.addColorStop(1, '#BE8F74');
    g.fillStyle = sand; g.fillRect(x0, 226, w, 334);
    poly(g, [[x0, 226], [x1, 226], [x1, 241], [x0, 241]], 'rgba(120,58,106,.34)');
    for (let i = 0; i < w * 0.9; i++) {                          // ripples, shells and footprints
      const k = Math.floor(x0) * 3.1 + i, x = x0 + hash(k) * w, y = 244 + hash(k * 1.7) * 262, t = hash(k * 2.3);
      if (t < 0.52) line(g, [[x, y], [x + 7 + t * 14, y + 1.2], [x + 16 + t * 16, y]], 1.1, 'rgba(178,112,82,.22)');
      else if (t < 0.9) { g.fillStyle = t < 0.7 ? 'rgba(255,241,205,.75)' : 'rgba(150,86,80,.34)'; g.fillRect(x, y, 1.8, 1.4); }
      else if (t < 0.93) for (let f = 0; f < 5; f++) oval(g, x + f * 11, y + (f % 2) * 5, 3.4, 1.7, 'rgba(160,96,74,.20)');
    }
    for (let n = Math.floor(x0 / 90) - 1; n * 90 < x1 + 90; n++) // the line of weed the last tide left
      for (let k = 0; k < 7; k++) { const x = n * 90 + hash(n * 9 + k) * 90, y = 488 + Math.sin(x / 130) * 7 + hash(n + k) * 6; line(g, [[x, y], [x + 5, y - 2.5], [x + 10, y + 1]], 1.6, 'rgba(96,84,60,.42)'); }

    // long afternoon shadows of the palms and lamps
    g.save(); g.beginPath(); g.rect(x0, 226, w, 300); g.clip();
    for (let i = Math.floor((x0 - 260) / 200); i * 200 < x1 + 40; i++) {
      const bx = i * 200 + (i % 2 ? 15 : 0), col = 'rgba(120,58,106,.17)';
      if (i % 2) {
        poly(g, [[bx - 6, 196], [bx + 5, 196], [bx + 106, 372], [bx + 101, 374]], col);
        for (let k = 0; k < 9; k++) { const a = k / 9 * TAU; g.beginPath(); g.moveTo(bx + 104, 372); g.quadraticCurveTo(bx + 104 + Math.cos(a) * 40, 372 + Math.sin(a) * 18 - 8, bx + 104 + Math.cos(a) * 66, 374 + Math.sin(a) * 34); g.quadraticCurveTo(bx + 104 + Math.cos(a) * 34, 378 + Math.sin(a) * 18, bx + 104, 372); g.fillStyle = col; g.fill(); }
      } else { poly(g, [[bx - 2, 196], [bx + 2, 196], [bx + 92, 352], [bx + 90, 353]], col); oval(g, bx + 92, 353, 13, 3, col, 0.3); }
    }
    g.restore();
  }

  // ---------- things standing on the beach ----------
  let palms = [];
  function palmSprite(v) {
    const c = document.createElement('canvas'); c.width = 400; c.height = 300;
    const g = c.getContext('2d'); g.scale(2, 2); g.translate(100, 62);
    for (let layer = 0; layer < 2; layer++) for (let k = 0; k < 9; k++) {
      const a = -Math.PI * 0.5 + (k - 4) * 0.52 + (hash(v * 9 + k) - 0.5) * 0.25 + layer * 0.22, L = 58 + hash(v + k * 3) * 20;
      const ex = Math.cos(a) * L, ey = Math.sin(a) * L * 0.55 + 26 + Math.abs(Math.cos(a)) * 16, mx = Math.cos(a) * L * 0.55, my = Math.sin(a) * L * 0.62 - 6;
      const col = layer ? (k < 4 ? '#8C9A4B' : '#5F7F48') : '#3F5A44';
      g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(mx, my - 5, ex, ey); g.quadraticCurveTo(mx, my + 9, 0, 3); g.fillStyle = col; g.fill();
      for (let j = 2; j < 9; j++) { const t = j / 9, u = 1 - t, qx = 2 * u * t * mx + t * t * ex, qy = 2 * u * t * my + t * t * ey; line(g, [[qx, qy], [qx + Math.cos(a) * 5, qy + 11 - t * 4]], 2, col); }
    }
    for (let k = 0; k < 4; k++) oval(g, -7 + k * 4.6, 6 + (k % 2) * 4, 4.4, 5, k % 2 ? '#7E5A33' : '#96733B');
    return c;
  }
  function palmOrLamp(i, t) {
    const x = i * 200 + (i % 2 ? 15 : 0), y = 184;
    if (i % 2) {
      const lean = (hash(i) - 0.5) * 16, topX = x, topY = y - 122;
      g2(() => { ctx.beginPath(); ctx.moveTo(x - lean - 6, y + 8); ctx.quadraticCurveTo(x - lean * 1.4 - 2, y - 60, topX - 2.5, topY + 4); ctx.lineTo(topX + 2.5, topY + 4); ctx.quadraticCurveTo(x - lean * 1.4 + 6, y - 60, x - lean + 6, y + 8); ctx.closePath(); ctx.fillStyle = '#8A5E55'; ctx.fill(); });
      for (let k = 1; k < 11; k++) line(ctx, [[x - lean * (1 - k / 12) - 3.6, y + 6 - k * 11], [x - lean * (1 - k / 12) + 3.6, y + 5 - k * 11]], 1, 'rgba(60,28,50,.35)');
      ctx.save(); ctx.translate(topX, topY); ctx.rotate(Math.sin(t * 0.9 + i) * 0.035);
      ctx.drawImage(palms[i % 3 === 0 ? 0 : i % 3], -100, -62, 200, 150); ctx.restore();
    } else {
      line(ctx, [[x, y + 6], [x, y - 128]], 3.4, '#5A4458');
      line(ctx, [[x - 24, y - 124], [x, y - 129], [x + 24, y - 124]], 2.6, '#5A4458');
      rr(ctx, x - 32, y - 126, 15, 4, 2, '#FFF0C0'); rr(ctx, x + 17, y - 126, 15, 4, 2, '#FFF0C0');
    }
  }
  const g2 = f => { ctx.save(); f(); ctx.restore(); };

  function traffic(t, cam) {
    // Mozambique drives on the left: northbound (to the right) on the far side.
    for (const lane of [0, 1]) {
      const dir = lane ? -1 : 1, v = lane ? 118 : 96, gap = 430, y = lane ? 160 : 137;
      const shift = (t * v) % gap, n0 = Math.floor((cam - 100) / gap) - 1;
      for (let n = n0; n * gap < cam + viewW + gap; n++) {
        const id = lane ? n + Math.floor(t * v / gap) : n - Math.floor(t * v / gap);
        const x = n * gap + dir * shift + hash(id * 5 + lane) * 190;
        car(x, y, dir, hash(id * 3.1 + lane * 7));
      }
    }
  }
  function car(x, y, dir, r) {
    ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1);
    oval(ctx, 0, 1, 32, 3.5, 'rgba(50,20,50,.35)');
    if (r < 0.42) {                                              // a chapa
      rr(ctx, -31, -27, 62, 24, 5, '#F7EEDD'); ctx.fillStyle = '#2C6DA3'; ctx.fillRect(-31, -13, 62, 4);
      for (let k = 0; k < 4; k++) rr(ctx, -27 + k * 14, -24, 11.5, 9, 2, '#4B3A54'); poly(ctx, [[27, -24], [31, -13], [28, -13]], '#4B3A54');
    } else {
      const col = r < 0.6 ? '#D8D2CC' : r < 0.78 ? '#B0413A' : '#5C7E94';
      rr(ctx, -25, -15, 50, 12, 4, col); poly(ctx, [[-17, -14], [-11, -24], [8, -24], [16, -14]], col); poly(ctx, [[-13, -14], [-9, -22], [-2, -22], [-2, -14]], '#4B3A54'); poly(ctx, [[0, -14], [0, -22], [7, -22], [12, -14]], '#4B3A54');
    }
    for (const w of [-17, 17]) { oval(ctx, w, -3, 5, 5, '#2B1E2E'); oval(ctx, w, -3, 2, 2, '#B9A9A6'); }
    ctx.restore();
  }

  function boat(x, y, n) {
    const cols = [['#2F6F9F', '#F2E6CC'], ['#D8542F', '#F7D25C'], ['#3C8A6B', '#F2E6CC'], ['#EFE0C0', '#2F6F9F']][n % 4];
    ctx.save(); ctx.translate(x, y); if (n % 2) ctx.scale(-1, 1);
    oval(ctx, 12, 9, 100, 19, SHADE);
    ctx.beginPath(); ctx.moveTo(-94, -24); ctx.quadraticCurveTo(-74, 14, -34, 17); ctx.lineTo(48, 16); ctx.quadraticCurveTo(80, 8, 100, -34); ctx.quadraticCurveTo(0, 0, -94, -24); ctx.fillStyle = cols[0]; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-94, -24); ctx.quadraticCurveTo(-10, -30, 100, -34); ctx.quadraticCurveTo(0, 0, -94, -24); ctx.fillStyle = '#6B3F3E'; ctx.fill();
    for (const k of [-40, 2, 44]) line(ctx, [[k - 4, -26], [k + 3, -9.5]], 5, '#B98359');
    line(ctx, [[-94, -24], [-50, -13], [2, -9], [50, -15], [100, -34]], 3.6, cols[1]);
    line(ctx, [[-72, 0], [-30, 8], [46, 7], [78, -4]], 2, 'rgba(255,255,255,.35)');
    ctx.restore();
  }

  function bin(b) {
    ctx.save(); ctx.translate(b.x, b.y);
    oval(ctx, 10, 2, 24, 7, SHADE);
    poly(ctx, [[-17, -40], [17, -40], [13.5, 2], [-13.5, 2]], b.full ? '#2C5A41' : '#2F8757');
    poly(ctx, [[5, -40], [17, -40], [13.5, 2], [5, 2]], 'rgba(20,20,50,.22)');
    for (let k = -1; k < 2; k++) line(ctx, [[k * 8, -33], [k * 6.6, -5]], 1.6, 'rgba(12,40,34,.35)');
    ctx.save(); ctx.translate(-17, -41); ctx.rotate(b.full ? -0.12 : -(b.lid || 0) * 3.2); rr(ctx, -2, -5, 38, 6, 3, '#1F6442'); ctx.restore();
    if (b.full) { for (const [k, c] of [[-8, '#FFF3E0'], [2, '#7DB9C4'], [9, '#FFF3E0']]) oval(ctx, k, -44, 7, 5.5, c); }
    for (let k = 0; k < C.BIN_HOLDS; k++) oval(ctx, -12.5 + k * 5, -54 - (b.full ? 6 : 0), 2.2, 2.2, k < b.n ? '#FFFFFF' : 'rgba(36,23,38,.6)');
    ctx.restore();
  }

  function rubbish(l, t) {
    ctx.save(); ctx.translate(l.x, l.y);
    oval(ctx, 3, 3, 14, 4.5, SHADE);
    if (l.kind === 'bottle') {
      ctx.rotate(-0.22 + (l.id % 5) * 0.12); rr(ctx, -13, -7, 19, 9.5, 3.5, '#3E9C8F'); poly(ctx, [[5, -6], [11, -4], [11, -0.6], [5, 1.6]], '#3E9C8F'); rr(ctx, 10.5, -4.6, 4, 4.6, 1, '#E4472B'); rr(ctx, -8, -7, 8, 9.5, 0, '#FFF3E0'); rr(ctx, -11, -5.5, 15, 1.8, 1, 'rgba(255,255,255,.55)');
    } else if (l.kind === 'bag') {
      const p = 1 + Math.sin(t * 7 + l.ph) * 0.09; ctx.translate(0, -Math.abs(Math.sin(t * 2.2 + l.ph)) * 2.4); ctx.scale(p, 2 - p);
      ctx.rotate(-0.16 + (l.id % 4) * 0.1);
      // a crumpled carrier bag lying open, its two handles trailing to one side
      ctx.lineWidth = 2.6; ctx.strokeStyle = '#FBF7F2'; ctx.beginPath(); ctx.ellipse(13, -9, 6.5, 3.4, 0.5, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.ellipse(13, -3, 6.5, 3, 0.1, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-17, 0); ctx.quadraticCurveTo(-20, -9, -12, -12); ctx.quadraticCurveTo(-6, -17, 1, -14); ctx.quadraticCurveTo(8, -14, 10, -9); ctx.lineTo(8, -5); ctx.lineTo(10, 1); ctx.quadraticCurveTo(-4, 5, -17, 0); ctx.closePath(); ctx.fillStyle = '#FBF7F2'; ctx.fill();
      line(ctx, [[-13, -8], [-8, -5], [-9, 0]], 1.3, 'rgba(120,90,140,.45)'); line(ctx, [[-2, -12], [1, -8]], 1.3, 'rgba(120,90,140,.45)'); line(ctx, [[4, -11], [3, -6], [6, -2]], 1.3, 'rgba(120,90,140,.45)');
      ctx.fillStyle = '#D8542F'; ctx.fillRect(-7, -9.5, 7, 1.8); ctx.fillRect(-7, -6.4, 9, 1.8);
    } else {
      poly(ctx, [[-15, -4], [15, -4], [11, 3], [-11, 3]], '#F9F0DF'); poly(ctx, [[-15, -4], [-8, -7], [19, -7], [15, -4]], '#E8D8BE');
      oval(ctx, -5, -6, 6, 3.6, '#C9792F'); oval(ctx, 5, -6.5, 5, 3.2, '#E9B949'); line(ctx, [[-2, -8], [9, -12]], 2.6, '#F4E6CE'); oval(ctx, 10, -12.4, 2.4, 1.9, '#F4E6CE');
    }
    ctx.restore();
  }

  function house(t) {
    const x = C.DOOR_X, y = C.DOOR_Y;
    ctx.save(); ctx.translate(x, y);
    poly(ctx, [[-82, 0], [110, 0], [170, 34], [-46, 34]], SHADE);
    ctx.fillStyle = '#F0B73F'; ctx.fillRect(-82, -92, 190, 94); ctx.fillStyle = 'rgba(130,52,90,.16)'; ctx.fillRect(-82, -92, 190, 94);
    ctx.fillStyle = '#C94F3A'; ctx.fillRect(-82, -14, 190, 16);
    poly(ctx, [[-96, -90], [-78, -126], [104, -126], [122, -90]], '#9A4B52'); for (let k = 0; k < 17; k++) line(ctx, [[-90 + k * 12.6, -91], [-75 + k * 10.9, -125]], 1.4, 'rgba(50,20,50,.25)');
    line(ctx, [[-78, -126], [104, -126]], 2.5, '#FFE2A0');
    // the door, with a light over the step
    const glow = ctx.createRadialGradient(0, 14, 4, 0, 14, 70); glow.addColorStop(0, `rgba(255,240,170,${0.8 + Math.sin(t * 3) * 0.15})`); glow.addColorStop(1, 'rgba(255,232,150,0)');
    ctx.fillStyle = glow; ctx.save(); ctx.scale(1, 0.6); ctx.fillRect(-90, 3, 180, 100); ctx.restore();
    rr(ctx, -23, -66, 46, 68, 3, '#FFF3D6'); rr(ctx, -18, -61, 36, 63, 2, '#2A62B0'); rr(ctx, -13, -56, 26, 22, 2, '#3B7ACB'); rr(ctx, -13, -29, 26, 24, 2, '#3B7ACB'); oval(ctx, 12, -28, 2.4, 2.4, '#FFD25E');
    rr(ctx, -22, 1, 44, 8, 2, '#B8375E');
    rr(ctx, 48, -62, 40, 32, 3, '#FFF3D6'); rr(ctx, 52, -58, 32, 24, 1, '#FFD98A'); line(ctx, [[68, -58], [68, -34]], 2, '#FFF3D6');
    if (C.DOOR === 'cafe') for (let k = 0; k < 8; k++) rr(ctx, -42 + k * 11, -74, 11, 12, [0, 0, 5, 5], k % 2 ? '#E4472B' : '#FFF3D6');
    for (let k = 0; k < 6; k++) oval(ctx, -66 + (k % 3) * 9, -8 - (k > 2 ? 8 : 0), 8, 8, k % 2 ? '#5E7B45' : '#B8375E');
    ctx.restore();
  }

  // ---------- birds ----------
  function crowShadow(c) {
    const k = 1 - Math.min(1, c.h / 160), low = c.state === 'dive';
    const r = low ? mix(17, 25, Math.min(1, c.t / C.DIVE)) : 17 - k * 3, x = low ? c.tx : c.x, y = low ? c.ty : c.y;
    ctx.save(); ctx.translate(x, y);
    const a = low ? 0.72 : c.state === 'stalk' ? 0.34 + 0.1 * Math.min(1, c.t / C.STALK) : 0.26, f = Math.sin(c.ph * 13) * 0.25;
    ctx.fillStyle = `rgba(46,14,52,${a})`;
    ctx.beginPath(); ctx.ellipse(0, 0, r * 0.95, r * 0.36, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-r * 0.4, 0); ctx.quadraticCurveTo(-r * 0.2, -r * (0.95 + f), r * 0.1, -r * (1 + f)); ctx.quadraticCurveTo(r * 0.5, -r * 0.4, r * 0.5, 0);
    ctx.quadraticCurveTo(r * 0.5, r * 0.4, r * 0.1, r * (1 + f)); ctx.quadraticCurveTo(-r * 0.2, r * (0.95 + f), -r * 0.4, 0); ctx.fill();
    if (low) {                                    // a ring closes on the exact spot
      const q = Math.min(1, c.t / C.DIVE); ctx.beginPath(); ctx.ellipse(0, 0, mix(74, 27, q), mix(42, 15, q), 0, 0, TAU);
      ctx.lineWidth = 4; ctx.strokeStyle = '#D92B1F'; ctx.stroke(); ctx.lineWidth = 1.5; ctx.strokeStyle = '#FFF4DC'; ctx.stroke();
    }
    ctx.restore();
  }
  const BLACK = '#1F1926', SHEEN = '#3A3350', GREY = '#9C95A0';
  function crowStanding(x, y, face, t, o = {}) {
    const bob = o.peck ? Math.max(0, Math.sin(t * 5)) : 0, cawing = o.caw ? 1 : 0;
    ctx.save(); ctx.translate(x, y); ctx.scale(face * (o.s || 1), o.s || 1);
    if (o.legs !== false) { line(ctx, [[-2, -7], [-3, 0], [1, 0]], 1.6, BLACK); line(ctx, [[3, -7], [3, 0], [7, 0]], 1.6, BLACK); }
    ctx.translate(0, -13); ctx.rotate(bob * 0.75);
    poly(ctx, [[-9, -4], [-26, 4], [-25, 8], [-7, 5]], BLACK);
    oval(ctx, 0, 0, 13, 7.6, BLACK, -0.32); oval(ctx, 7, -5.5, 7.4, 6.8, GREY, -0.6); oval(ctx, 11.4, -11.4, 6.2, 5.6, BLACK);
    poly(ctx, [[16, -14], [26, -10.4 - cawing * 2], [16.4, -9.4]], '#15101B'); if (cawing) poly(ctx, [[16, -10], [24.5, -5.4], [15, -7.6]], '#15101B');
    ctx.beginPath(); ctx.moveTo(5, -5); ctx.quadraticCurveTo(-6, -9, -21, 4); ctx.quadraticCurveTo(-4, 6, 5, -5); ctx.fillStyle = SHEEN; ctx.fill();
    oval(ctx, 13, -12.4, 1.5, 1.5, '#FFF4DC');
    if (o.flap) { const f = Math.sin(t * 24); poly(ctx, [[2, -4], [-9, -20 - f * 9], [-20, -13 - f * 14], [-9, 1]], SHEEN); }
    ctx.restore();
  }
  function crowFlying(c) {
    const dive = c.state === 'dive' && c.t > 0.1, f = dive ? 0.55 + Math.sin(c.ph * 9) * 0.1 : Math.sin(c.ph * (c.state === 'stalk' ? 11 : 15));
    const s = 1.12 + c.h / 480;
    ctx.save(); ctx.translate(c.x, c.y - c.h); ctx.scale(c.face * s, s); if (dive) ctx.rotate(0.5);
    const wing = (dx, col, k) => { ctx.beginPath(); ctx.moveTo(5 + dx, -3); ctx.quadraticCurveTo(0 + dx, -16 * f * k - 7, -5 + dx, -33 * f * k - 3); ctx.lineTo(-11 + dx, -30 * f * k); ctx.lineTo(-14 + dx, -25 * f * k + 1); ctx.lineTo(-18 + dx, -19 * f * k + 2); ctx.quadraticCurveTo(-12 + dx, 0, -8 + dx, 3); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); };
    wing(4, '#15101B', 0.86);
    poly(ctx, [[-10, -2], [-27, -3], [-29, 2], [-26, 6], [-9, 4]], BLACK);
    oval(ctx, 0, 0, 14, 6.6, BLACK); oval(ctx, 10, -1.6, 7, 5.6, GREY); oval(ctx, 16, -3.4, 5.6, 5, BLACK);
    poly(ctx, [[20, -5.6], [29.5, -2], [20, -0.6]], '#15101B'); oval(ctx, 17.6, -4.4, 1.4, 1.4, '#FFF4DC');
    wing(0, SHEEN, 1);
    ctx.restore();
  }

  function seabird(x, y, face, t, fly, tern) {
    ctx.save(); ctx.translate(x, y); ctx.scale(face * (tern ? 0.86 : 1), tern ? 0.86 : 1);
    const back = tern ? '#C9CBD6' : '#A9ABBA';
    if (fly) {
      const f = Math.sin(t * 9); poly(ctx, [[4, 0], [-3, -20 * f - 4], [-13, -28 * f - 3], [-8, 1]], back); oval(ctx, 0, 0, 12, 4.8, '#FFFDF6'); oval(ctx, 11, -2, 4.6, 4.2, tern ? '#2A2333' : '#B9BAC6');
      poly(ctx, [[14, -3.4], [22, -1], [14, 0]], tern ? '#EBA92E' : '#C8392B'); poly(ctx, [[-10, -2], [-22, -3], [-20, 3], [-9, 3]], '#FFFDF6'); poly(ctx, [[5, -1], [-1, -22 * f - 2], [-12, -31 * f], [-8, 3]], back);
    } else {
      oval(ctx, 5, 1, 13, 3.4, SHADE); line(ctx, [[-1, -7], [-1, 0]], 1.4, '#C8392B'); line(ctx, [[3, -7], [3, 0]], 1.4, '#C8392B');
      oval(ctx, 0, -11, 12, 6, '#FFFDF6', -0.15); ctx.beginPath(); ctx.moveTo(7, -14); ctx.quadraticCurveTo(-6, -20, -20, -9); ctx.quadraticCurveTo(-6, -6, 7, -14); ctx.fillStyle = back; ctx.fill();
      oval(ctx, 9.5, -19, 5.2, 5, tern ? '#2A2333' : '#B9BAC6'); if (tern) oval(ctx, 10, -17, 4.6, 3, '#FFFDF6'); poly(ctx, [[13.6, -21], [21, -18], [13.6, -17]], tern ? '#EBA92E' : '#C8392B'); oval(ctx, 11, -20, 1.1, 1.1, tern ? '#FFFDF6' : '#2A2333');
    }
    ctx.restore();
  }
  // Gulls and terns come back as the beach gets cleaner.
  function seabirds(s, t, cam) {
    const share = Math.max(0, 1 - s.litter.length / C.LITTER), n = s.clean ? 34 : Math.floor(share * 20);
    for (let i = 0; i < n; i++) {
      const bx = 300 + hash(i * 3.7) * (C.LENGTH - 700), tern = i % 3 === 1; let x = bx, y = 503 + hash(i * 1.3) * 20;
      const near = Math.max(0, 1 - Math.abs(s.p.x - bx) / 95) * (s.p.y > 440 ? 1 : 0);
      if (s.clean && i > 12) { const q = Math.max(0, 1 - (s.cleanT || 0) / (2 + hash(i) * 2.5)); x = s.p.x + (hash(i * 9) - 0.5) * viewW * 1.1 + q * 500; y = 330 + hash(i * 5) * 185 - q * 420; if (x < cam - 60 || x > cam + viewW + 60) continue; seabird(x, q ? y : y - Math.abs(Math.sin(t * 2 + i)) * 3, i % 2 ? -1 : 1, t + i, q > 0, tern); continue; }
      if (x < cam - 60 || x > cam + viewW + 60) continue;
      seabird(x + Math.sin(t * 0.4 + i) * 16, y - near * 70, Math.cos(t * 0.4 + i) > 0 ? 1 : -1, t + i, near > 0.05, tern);
    }
  }

  // ---------- the runner ----------
  function limb(x, y, a, b, l1, l2, w, col, foot) {
    const kx = x + Math.sin(a) * l1, ky = y + Math.cos(a) * l1, ex = kx + Math.sin(b) * l2, ey = ky + Math.cos(b) * l2;
    line(ctx, [[x, y], [kx, ky], [ex, ey]], w, col); if (foot) line(ctx, [[ex, ey], [ex + 5, ey + 0.4]], 4.4, foot); return [ex, ey];
  }
  function runner(s, t) {
    const p = s.p, R = C.RUNNER, sp = Math.min(1.3, Math.hypot(p.vx, p.vy) / C.SPEED), ph = p.step / 15, up = s.head.length > 0;
    const shk = p.shaking > 0 ? Math.sin(t * 60) * 3.4 : 0, bob = Math.abs(Math.sin(ph)) * 3.2 * sp;
    ctx.save(); ctx.translate(p.x + shk, p.y);
    oval(ctx, 9, 1, 21, 6, SHADE, 0.08);
    if (p.dash > 0) for (let k = 1; k < 4; k++) line(ctx, [[-p.dx * 18 * k, -18 - k * 9 + 9], [-p.dx * (18 * k + 24), -18 - k * 9 + 9]], 3, `rgba(255,250,230,${0.8 - k * 0.2})`);
    ctx.scale(p.face * 1.06, 1.06); ctx.translate(0, -bob);
    const legs = (o, dark) => { const a = Math.sin(ph + o) * 0.92 * sp, b = a - Math.max(0, -Math.cos(ph + o)) * 1.35 * sp; limb(o ? 2 : -1, -24, a, b, 11, 11 + (sp < 0.1 ? 1.5 : 0), 5.6, dark ? '#5E3823' : R.skin, '#FFF4DC'); };
    ctx.save(); ctx.rotate(0.13 * sp);
    // far arm, sack, far leg
    const sw = Math.sin(ph) * 0.95 * sp;
    const n = s.sack.length;
    if (up) limb(3, -43, Math.PI - 0.5 + Math.sin(t * 17) * 0.4, Math.PI + 0.35, 9, 10, 4.6, '#5E3823');
    else limb(3, -43, -sw, -sw + 1.3 * Math.min(1, sp) + 0.1, 9, 9, 4.6, '#5E3823');
    ctx.restore(); legs(Math.PI, true);
    if (n) { const r = 7 + n * 1.75, bx = -13 - n * 0.9, by = -30 + n * 0.8 + Math.sin(ph * 2) * 1.4 * sp;
      ctx.beginPath(); ctx.moveTo(-3, -43); ctx.quadraticCurveTo(bx - r, by - r * 0.8, bx - r * 0.96, by + r * 0.4); ctx.quadraticCurveTo(bx, by + r * 1.35, bx + r * 0.92, by + r * 0.3); ctx.quadraticCurveTo(bx + r * 0.7, by - r * 0.6, -3, -43); ctx.fillStyle = '#4FA0B4'; ctx.fill();
      line(ctx, [[bx - 2, by - r * 0.3], [bx - 4, by + r * 0.5]], 1.6, 'rgba(20,50,80,.35)'); line(ctx, [[bx + 4, by - r * 0.2], [bx + 3, by + r * 0.6]], 1.6, 'rgba(255,255,255,.35)'); }
    legs(0, false);
    ctx.rotate(0.13 * sp);
    rr(ctx, -8, -30, 16, 11, 4, R.shorts); rr(ctx, -8.6, -47, 17.4, 21, 6, R.shirt); rr(ctx, -8.6, -47, 5, 21, [6, 0, 0, 6], 'rgba(255,214,130,.45)');
    rr(ctx, -2.6, -51, 5.6, 7, 2, R.skin);
    if (up) limb(-3, -43, -Math.PI + 0.55 + Math.sin(t * 19) * 0.45, Math.PI - 0.3, 9, 11, 4.8, R.skin);
    else if (n) line(ctx, [[-2, -43], [5, -36], [-3, -42]], 4.8, R.skin);
    else limb(-3, -43, sw, sw + 1.35 * Math.min(1, sp) + 0.1, 9, 9, 4.8, R.skin);
    oval(ctx, 1.5, -58, 9, 9.6, R.skin); 
    ctx.beginPath(); ctx.arc(0.6, -59.6, 9.9, Math.PI * 0.86, Math.PI * 1.93); ctx.quadraticCurveTo(2, -61, -4, -56); ctx.closePath(); ctx.fillStyle = R.hair; ctx.fill();
    for (let k = 0; k < 6; k++) oval(ctx, -8.4 + k * 3.1, -65.6 - Math.sin(k / 5 * Math.PI) * 3.6, 3.1, 3.1, R.hair);
    oval(ctx, -1.6, -57, 1.9, 2.5, '#5E3823'); oval(ctx, 7, -59, 1.4, up ? 2.2 : 1.7, INK);
    if (up) oval(ctx, 7, -53.4, 1.9, 2.3, '#4A1520'); else line(ctx, [[5, -53.6], [8.4, -54]], 1.3, '#4A1520');
    ctx.restore();
    s.head.forEach((id, i) => crowStanding(p.x + shk * 1.4 + [2, -15, 17][i] * p.face, p.y - 66 - bob + [0, 17, 18][i], i === 1 ? -p.face : p.face, t + i, { flap: true, s: 1.02, legs: false }));
  }

  // ---------- one frame ----------
  let bits = [], cam = 0;
  function burst(kind, x, y, n) {
    for (let i = 0; i < n; i++) bits.push({ kind, x, y, vx: (Math.random() - 0.5) * 190, vy: -40 - Math.random() * 130, t: 0, life: kind === 'feather' ? 1.5 : 0.6, r: Math.random() * TAU });
  }
  function camera(s, dt, snap) {
    const want = Math.max(0, Math.min(C.LENGTH - viewW, s.p.x - viewW * 0.42 + Math.max(-60, Math.min(60, s.p.vx * 0.35))));
    cam = snap ? want : cam + (want - cam) * (1 - Math.exp(-dt * 5));
    return cam;
  }

  function frame(s, t, dt, opt = {}) {
    if (!palms.length) palms = [palmSprite(1), palmSprite(5), palmSprite(9)];
    if (opt.cam !== undefined) cam = opt.cam; else camera(s, dt, opt.snap);
    if (s.clean) s.cleanT = (s.cleanT || 0) + dt;
    const late = Math.min(1, s.t / C.HOUR), shake = opt.shake || 0;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const y0 = offY * S;
    const sky = ctx.createLinearGradient(0, 0, 0, y0 + 115 * S);
    sky.addColorStop(0, late > 0.5 ? '#F0A35E' : '#F6BD6B'); sky.addColorStop(0.65, '#FBD78F'); sky.addColorStop(1, '#FFE9B4');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, y0 + 120 * S);
    ctx.setTransform(S, 0, 0, S, 0, y0);
    const sunX = viewW * 0.68, sunY = mix(8, 48, late) - offY * 0.25;    // west, behind the city, sinking
    const g = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 210); g.addColorStop(0, 'rgba(255,252,226,1)'); g.addColorStop(0.13, 'rgba(255,248,208,.95)'); g.addColorStop(0.17, 'rgba(255,238,170,.5)'); g.addColorStop(1, 'rgba(255,226,140,0)');
    ctx.fillStyle = g; ctx.fillRect(0, -offY, viewW, 120 + offY);
    ctx.translate(-cam + (Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);

    // the sea, on your side of the picture
    const bottom = Hpx / S - offY + 6, sea = ctx.createLinearGradient(0, 520, 0, 760);
    sea.addColorStop(0, '#8CBDA4'); sea.addColorStop(0.3, '#4E9F9B'); sea.addColorStop(1, '#22707F');
    ctx.fillStyle = sea; ctx.fillRect(cam - 6, 540, viewW + 12, bottom - 540);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const c0 = Math.floor(cam / CH), c1 = Math.floor((cam + viewW) / CH);
    for (let i = c0; i <= c1; i++) ctx.drawImage(chunk(i), Math.round((i * CH - cam) * S), Math.round(y0));
    if (!opt.still) chunk(c1 + 1);
    ctx.setTransform(S, 0, 0, S, -cam * S + (Math.random() - 0.5) * shake * S, y0 + (Math.random() - 0.5) * shake * S);
    const edge = (x, k) => 534 + k * 13 + Math.sin(x / 74 + t * 0.7 + k * 2) * 5 + Math.sin(x / 31 - t * 0.5 + k) * 2.4 + Math.sin(t * 0.55) * 7;
    ctx.beginPath(); ctx.moveTo(cam - 10, 562); for (let x = cam - 10; x < cam + viewW + 20; x += 14) ctx.lineTo(x, edge(x, 0)); ctx.lineTo(cam + viewW + 20, 562); ctx.closePath(); ctx.fillStyle = 'rgba(140,189,164,.94)'; ctx.fill();
    for (let k = 0; k < 3; k++) { ctx.beginPath(); for (let x = cam - 10; x < cam + viewW + 20; x += 14) { const y = edge(x, k * 1.5) + k * k * 3; x < cam - 5 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.lineWidth = 4.6 - k * 1.3; ctx.strokeStyle = `rgba(255,250,232,${0.95 - k * 0.28})`; ctx.stroke(); }
    for (let n = Math.floor(cam / 60); n * 60 < cam + viewW; n++) for (let r = 0; 578 + r * 26 < bottom; r++) { const a = Math.sin(t * 1.5 + n * 2.1 + r * 1.7); if (a > 0.1) { const x = n * 60 + hash(n + r * 13) * 50, y = 578 + r * 26 + hash(n * 3 + r) * 16; line(ctx, [[x, y], [x + 13 * a, y]], 2, `rgba(255,244,205,${a * 0.6})`); } }

    traffic(t, cam);
    for (let i = Math.floor((cam - 100) / 200); i * 200 < cam + viewW + 120; i++) if (i > 0 && i * 200 < C.DOOR_X - 140) palmOrLamp(i, t);
    const inView = o => o.x > cam - 130 && o.x < cam + viewW + 130;
    seabirds(s, t, cam);
    for (const c of s.crows) if (c.y >= C.TOP - 2 && inView(c) && (SIM.attacking(c) || c.state === 'miss')) crowShadow(c);

    const things = [];
    C.BOATS.forEach(([x, y], n) => inView({ x }) && things.push([y + 8, () => boat(x, y, n)]));
    s.bins.forEach(b => inView(b) && things.push([b.y, () => bin(b)]));
    s.litter.forEach(l => inView(l) && things.push([l.y - 6, () => rubbish(l, t)]));
    if (cam + viewW > C.DOOR_X - 140) things.push([C.DOOR_Y - 1, () => house(t)]);
    for (const c of s.crows) if (inView(c)) {
      if (c.state === 'peck') things.push([c.y, () => { oval(ctx, c.x + 5, c.y + 1, 15, 4, SHADE); crowStanding(c.x, c.y, c.x < (s.litter.find(l => l.id === c.food) || c).x ? 1 : -1, t + c.id, { peck: true, s: 1.1 }); }]);
      else if (c.state === 'miss' && c.h <= 0) things.push([c.y, () => crowStanding(c.x, c.y - Math.abs(Math.sin(c.t * 9)) * 5, c.face, t, { caw: true, s: 1.1 })]);
    }
    if (!opt.hideRunner) things.push([s.p.y, () => runner(s, t)]);
    things.sort((a, b) => a[0] - b[0]).forEach(q => q[1]());

    for (const c of s.crows) if (inView(c)) {
      if (c.state === 'perch') crowStanding(c.x, c.y - c.h, c.face, t, { caw: Math.sin(t * 0.8 + c.id * 2.4) > 0.94, s: 0.95 });
      else if (SIM.attacking(c) || c.state === 'flee' || (c.state === 'miss' && c.h > 0)) crowFlying(c);
    }
    bits = bits.filter(b => (b.t += dt) < b.life);
    for (const b of bits) {
      b.x += b.vx * dt; b.y += b.vy * dt; b.vy += (b.kind === 'feather' ? 90 : 340) * dt; if (b.kind === 'feather') { b.vx *= 0.97; b.vy = Math.min(b.vy, 46); }
      const a = 1 - b.t / b.life; ctx.globalAlpha = a;
      if (b.kind === 'feather') { ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.r + Math.sin(b.t * 6)); oval(ctx, 0, 0, 7, 2.2, BLACK); ctx.restore(); }
      else if (b.kind === 'spark') { oval(ctx, b.x, b.y, 3.4 * a, 3.4 * a, '#FFFBE6'); } else oval(ctx, b.x, b.y, 3.6, 2.4, '#D9A672');
      ctx.globalAlpha = 1;
    }
    // the light turns redder as the hour goes by
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (late > 0.02) { ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgba(240,140,104,${late * 0.34})`; ctx.fillRect(0, 0, W, Hpx); ctx.globalCompositeOperation = 'source-over'; }
  }

  window.DRAW = { resize, frame, burst, viewW: () => viewW, scale: () => S / dpr, clearBits: () => { bits = []; } };
})();
