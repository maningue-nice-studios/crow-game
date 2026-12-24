// Two pretend players: one only runs for the door, one cleans. Both dodge, but not perfectly.
const C = require('../js/config.js'), SIM = require('../js/sim.js');
const D = Math.hypot;

function player({ clean, react = 0.3, skill = 0.8, tap = 0.16, stay = 185 }) {
  let tapT = 0, mind = new Map(), giveUp = false;
  return (s, dt) => {
    const p = s.p; let tx = C.DOOR_X, ty = C.DOOR_Y + 12, action = false;
    if (p.x < C.DOOR_X - 90) ty = Math.max(p.y, C.DOOR_Y + 14);
    if (s.t > stay) giveUp = true;
    if (clean && !s.clean && !giveUp) {
      const bins = s.bins.filter(b => !b.full);
      const near = (a) => a.slice().sort((q, r) => D(q.x - p.x, q.y - p.y) - D(r.x - p.x, r.y - p.y))[0];
      const l = bins.length && near(s.litter), b = near(bins);
      if (s.sack.length >= C.SACK_HOLDS && b) { tx = b.x; ty = b.y + 14; }
      else if (l && (!s.sack.length || D(l.x - p.x, l.y - p.y) < 420 || !b)) { tx = l.x; ty = l.y; }
      else if (b && s.sack.length) { tx = b.x; ty = b.y + 14; }
    }
    let x = tx - p.x, y = ty - p.y; const m = D(x, y) || 1; x /= m; y /= m;
    for (const [bx, by] of C.BOATS) if (Math.abs(bx - p.x) < 150 && Math.abs(by - p.y) < 36 && (bx - p.x) * x > 0) y = p.y > by ? 1 : -1;
    for (const c of s.crows) if (c.state === 'dive') {
      if (!mind.has(c)) mind.set(c, s.rand() < skill);
      if (c.t > react && mind.get(c) && D(c.tx - p.x - p.vx * (C.DIVE - c.t), c.ty - p.y - p.vy * (C.DIVE - c.t)) < 45) {
        const nx = -y, ny = x, up = p.y > (C.TOP + C.BOTTOM) / 2 ? -1 : 1;
        [x, y] = Math.abs(ny) > 0.4 ? [nx * Math.sign(ny) * up, Math.abs(ny) * up] : [-x, up * 0.5];
        if (!s.head.length && p.wait <= 0) action = true;
      }
    } else mind.delete(c);
    tapT -= dt;
    if (s.head.length && tapT <= 0) { action = true; tapT = tap; }
    return { x, y, action };
  };
}
function playRun(game, opts) {
  const s = SIM.newRun(game), think = player(opts), dt = 1 / 60;
  let hits = 0;
  while (!s.end && s.t < 600) { SIM.step(s, think(s, dt), dt); hits += s.events.filter(e => e.type === 'hit').length; }
  s.hits = hits; return s;
}
function playGame(seed, opts, days = 12) {
  let g = SIM.newGame(seed); const log = [];
  while (!g.won && g.day <= days) {
    const d = g.day, s = playRun(g, opts); g = SIM.nextDay(g, s);
    log.push({ d, end: s.end, t: Math.round(s.t), hits: s.hits, left: g.litter.length });
    if (g.won) break;
  }
  return { g, log };
}
module.exports = { playRun, playGame };
const PLAYERS = {
  'runs, average': { clean: false, skill: 0.7 }, 'runs, never dodges': { clean: false, skill: 0 },
  'cleans, beginner': { clean: true, skill: 0.5, react: 0.36, tap: 0.24 }, 'cleans, average': { clean: true, skill: 0.75 },
  'cleans, good': { clean: true, skill: 0.93, react: 0.2, tap: 0.12 }
};
module.exports.PLAYERS = PLAYERS;
// node tests/players.js 2   plays 12 games as player number 2 and prints how it went
if (require.main === module) {
  const name = Object.keys(PLAYERS)[+process.argv[2] || 0], N = 12;
  let won = 0, days = 0, hits = 0, runs = 0, caught = 0, time = 0, one = 0, first = '';
  for (let i = 1; i <= N; i++) {
    const r = playGame(i * 17, PLAYERS[name], 8);
    if (r.g.won) { won++; days += r.g.day; }
    if (r.log[0].end === 'caught') one++;
    for (const l of r.log) { runs++; hits += l.hits; time += l.t; caught += l.end === 'caught'; }
    if (i === 1) first = r.log.map(l => `${l.end} ${l.t}s ${l.hits}hits left${l.left}`).join(' | ');
  }
  console.log(`${name.padEnd(20)} won ${won}/${N} in ${won ? (days / won).toFixed(1) : '-'} afternoons; caught ${Math.round(100 * caught / runs)}% (first afternoon ${one}/${N}); ${Math.round(time / runs)}s and ${(hits / runs).toFixed(1)} hits a run\n   ${first}`);
}
