// node --test tests/
const test = require('node:test'), assert = require('node:assert');
const C = require('../js/config.js'), SIM = require('../js/sim.js'), { playGame, PLAYERS } = require('./players.js');
const still = { x: 0, y: 0, action: false };
const run = (s, input, secs) => { for (let i = 0; i < secs * 60 && !s.end; i++) SIM.step(s, typeof input === 'function' ? input(s, i) : input, 1 / 60); return s; };

test('the beach starts with an equal share of the three kinds of rubbish', () => {
  const g = SIM.newGame(5);
  for (const k of SIM.KINDS) assert.equal(g.litter.filter(l => l.kind === k).length, C.LITTER / 3);
});
test("Carlos's test: nobody wins by only running for the door", () => {
  for (const seed of [17, 34, 51]) assert.equal(playGame(seed, PLAYERS['runs, average'], 8).g.won, false);
});
test('someone who cleans wins in a few afternoons', () => {
  for (const seed of [17, 34, 51]) { const { g } = playGame(seed, PLAYERS['cleans, good'], 8); assert.ok(g.won); assert.ok(g.day >= 2 && g.day <= 5); }
});
test('standing still ends with three crows', () => assert.equal(run(SIM.newRun(SIM.newGame(3)), still, 120).end, 'caught'));
test('seven taps shake off one crow', () => {
  const s = SIM.newRun(SIM.newGame(3));
  for (let i = 0; i < 7200 && !s.head.length; i++) SIM.step(s, still, 1 / 60);
  assert.equal(s.head.length, 1); s.next = 99; s.crows = s.crows.filter(c => c.state === 'head');
  for (let i = 0; i < C.SHAKES; i++) SIM.step(s, { x: 0, y: 0, action: true }, 1 / 60);
  assert.equal(s.head.length, 0);
});
test('a full bin sends three crows away for good', () => {
  const s = SIM.newRun(SIM.newGame(3)), before = s.crows.length;
  s.sack = Array(6).fill('bottle'); s.p.x = C.BINS[0][0]; s.p.y = C.BINS[0][1] + 20;
  run(s, still, 4);
  assert.ok(s.bins[0].full); assert.equal(s.crows.filter(c => !c.gone).length, before - 3);
});
test('caught: the sack goes back on the sand; home: it is thrown away', () => {
  const g = SIM.newGame(3), base = { litter: g.litter.slice(0, 10), sack: ['bag', 'food'], binned: 0 };
  assert.equal(SIM.nextDay(g, { ...base, end: 'caught' }).litter.length, 14);
  assert.equal(SIM.nextDay(g, { ...base, end: 'home' }).litter.length, 12);
});
test('fewer crows come when there is less rubbish, and none to a clean beach', () => {
  assert.ok(SIM.crowsFor(70) > SIM.crowsFor(20)); assert.equal(SIM.crowsFor(0), 0);
});
test('picking up the last piece wins on reaching the door', () => {
  const g = SIM.newGame(3); g.litter = [{ kind: 'bottle', x: 5380, y: 420 }];
  const s = SIM.newRun(g); s.p.x = 5380; s.p.y = 420;
  run(s, s => ({ x: C.DOOR_X - s.p.x, y: s.p.x > 5470 ? -1 : 0 }), 10);
  assert.equal(s.end, 'home'); assert.equal(SIM.nextDay(g, s).won, true);
});
