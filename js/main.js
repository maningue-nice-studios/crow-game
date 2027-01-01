// Screens, controls and the game loop.
(function () {
  const C = CONFIG, $ = id => document.getElementById(id), KEY = 'mns-crow-game';
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let touch = matchMedia('(pointer: coarse)').matches;
  let store = {}; try { store = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* no saved game */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* play without saving */ } };
  if (store.game && (store.game.v !== 1 || !Array.isArray(store.game.litter))) delete store.game;

  let lang = store.lang || (C.FIRST_LANGUAGE !== 'auto' ? C.FIRST_LANGUAGE : /^pt/i.test(navigator.language) ? 'pt' : 'en');
  const T = (k, n) => { let s = TEXT[lang][k]; if (n === 1 && TEXT[lang][k + '1']) s = TEXT[lang][k + '1']; return n === undefined ? s : s.replace('{n}', n); };
  let demo, screen = 'title', game = store.game || SIM.newGame(1 + Math.floor(Math.random() * 1e6)), run = SIM.newRun(game), result = null;
  let clock = 0, acc = 0, last = 0, shake = 0, hintT = 0, endT = 0, told = {}, steps = 0;

  // Counted by /visits.js on the studio's page, when it is there.
  const tellVisits = what => { (window.VISITS = window.VISITS || []).push(what); };

  // ---------- words ----------
  function words() {
    document.documentElement.lang = lang === 'pt' ? 'pt-MZ' : 'en'; document.title = C.NAME[lang];
    document.querySelectorAll('[data-t]').forEach(e => { e.textContent = T(e.dataset.t); });
    document.querySelectorAll('[data-name]').forEach(e => { e.textContent = C.NAME[lang]; });
    document.querySelectorAll('.lang').forEach(b => { b.textContent = T('other'); b.setAttribute('aria-label', T('otherLabel')); b.lang = lang === 'pt' ? 'en' : 'pt'; });
    $('pauseBtn').setAttribute('aria-label', T('pause')); $('sack').setAttribute('aria-label', T('sack')); $('heads').setAttribute('aria-label', T('heads'));
    const saved = store.game && store.game.day > 1 && !store.game.won;
    $('playBtn').textContent = saved ? T('carryOn', store.game.day) : T('play'); $('newBtn').hidden = !saved; $('newBtn').textContent = T('restart'); $('sure').textContent = '';
    soundLabel(); if (result) showResult(); hud(true);
  }
  function soundLabel() { document.querySelectorAll('.sound').forEach(b => { b.setAttribute('aria-label', T(SOUND.isOn() ? 'soundOff' : 'soundOn')); b.classList.toggle('off', !SOUND.isOn()); }); }
  const setLang = () => { lang = store.lang = lang === 'pt' ? 'en' : 'pt'; save(); words(); };
  const setSound = () => { SOUND.set(!SOUND.isOn()); store.mute = !SOUND.isOn(); save(); soundLabel(); };

  // ---------- screens ----------
  function show(name) {
    screen = name; document.body.dataset.screen = name;
    for (const id of ['title', 'how', 'pause', 'result']) $(id).hidden = id !== name;
    const b = document.querySelector(`#${name} .main`); if (b && !touch) b.focus({ preventScroll: true });
    if (name !== 'run') { stick.on = false; hint(''); }
  }
  let howFrom = 'title';
  function startRun() {
    tellVisits('play');
    SOUND.start(); SOUND.sleep(false); store.game = game; save();
    run = SIM.newRun(game); result = null; told = {}; acc = 0; shake = 0; endT = 0; steps = 0; DRAW.clearBits(); snap = true;
    show('run'); hud(true);
    if (game.day === 1) hint(T(touch ? 'hMoveTouch' : 'hMove'), 5);
  }
  let snap = true;
  function finish() {
    tellVisits('finish');
    const before = SIM.crowsFor(run.startLeft), tidied = run.binned + (run.end === 'home' ? run.sack.length : 0);
    const stay = run.litter.length + (run.end === 'caught' ? run.sack.length : 0);
    game = SIM.nextDay(game, run); store.game = game;
    if (game.won) { result = { won: true, days: game.day, pieces: game.binned, caught: game.caught, best: !store.best || game.day < store.best }; if (result.best) store.best = game.day; delete store.game; }
    else result = { end: run.end, tidied, left: game.litter.length, night: game.litter.length - stay, before, after: SIM.crowsFor(game.litter.length), day: game.day };
    save(); show('result'); showResult();
  }
  function showResult() {
    const r = result, cell = (label, value, small) => { const d = document.createElement('div'), b = document.createElement('b'), s = document.createElement('span'); b.textContent = value; s.textContent = label; d.append(b, s); if (small) { const i = document.createElement('small'); i.textContent = small; d.append(i); } return d; };
    $('result').className = 'panel ' + (r.won ? 'won' : r.end);
    $('rTitle').textContent = r.won ? T('winTitle') : r.end === 'home' ? T('homeTitle')[C.DOOR] : T('caughtTitle');
    $('rSub').textContent = r.won ? T('winSub') : r.end === 'caught' ? T('caughtSub') : r.tidied ? T('homeSub') : T('homeNone');
    $('rStats').replaceChildren(...(r.won ? [cell(T('wDays'), r.days), cell(T('wPieces'), r.pieces), cell(T('wCaught'), r.caught)]
      : [cell(T('rTidied'), r.tidied), cell(T('rLeft'), r.left), cell(T('rCrows'), r.after, T('was', r.before))]));
    $('rNight').textContent = r.won ? (r.best ? T('newBest') : T('best', store.best)) : r.night > 0 ? T('night', r.night) : '';
    const facts = T('facts'), n = r.won ? 2 : (r.day - 2) % facts.length;
    $('rFact').textContent = facts[n]; $('nextBtn').textContent = r.won ? T('restart') : T('next');
  }
  function hint(text, secs = 3) { $('hint').textContent = text; $('hint').classList.toggle('on', !!text); hintT = secs; }
  const once = (k, text, secs) => { if (told[k] || (store.seen && store.seen[k] >= 2)) return; told[k] = 1; store.seen = store.seen || {}; store.seen[k] = (store.seen[k] || 0) + 1; hint(text, secs); };

  // ---------- the numbers on the screen ----------
  const seen = {};
  function put(k, v, f) { if (seen[k] !== v) { seen[k] = v; f(v); } }
  function hud(all) {
    if (all) for (const k in seen) delete seen[k];
    const m = Math.floor(Math.min(run.t / C.HOUR, 1.98) * 60), h = 16 + Math.floor(m / 60), mm = String(m % 60).padStart(2, '0');
    put('clock', lang === 'pt' ? `${h}h${mm}` : `${h - 12}:${mm} PM`, v => { $('clock').textContent = v; });
    put('day', game.day, v => { $('day').textContent = T('afternoon', v); });
    put('left', run.litter.length, v => { $('left').textContent = v ? T('left', v) : T('none'); });
    put('sack', run.sack.join(), () => { [...$('sack').children].forEach((e, i) => { e.className = run.sack[i] || ''; }); });
    put('heads', run.head.length, v => { [...$('heads').children].forEach((e, i) => e.classList.toggle('on', i < v)); $('act').textContent = T(v ? 'shake' : 'dash'); $('act').classList.toggle('shake', v > 0); });
    put('shake', run.head.length ? Math.round(run.p.shake / C.SHAKES * 20) : 0, v => { $('act').style.setProperty('--fill', v * 5 + '%'); });
    put('wait', !run.head.length && run.p.wait > 0, v => $('act').classList.toggle('wait', v));
  }
  function strip() {                                 // the whole beach in one line: rubbish, bins, you and the door
    const c = $('strip'), r = Math.min(2, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight; if (!w) return;
    if (c.width !== Math.round(w * r)) { c.width = Math.round(w * r); c.height = Math.round(h * r); }
    const g = c.getContext('2d'), X = x => 8 + x / C.LENGTH * (w - 16), Y = y => 6 + (y - C.TOP) / (C.BOTTOM - C.TOP) * (h - 12);
    g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h);
    g.fillStyle = '#F6D79C'; g.beginPath(); g.roundRect(0, 0, w, h, 8); g.fill(); g.fillStyle = '#4E9F9B'; g.beginPath(); g.roundRect(0, h - 5, w, 5, [0, 0, 8, 8]); g.fill();
    for (const l of run.litter) { g.fillStyle = l.kind === 'bottle' ? '#2D7F74' : l.kind === 'bag' ? '#FFFFFF' : '#B65F1C'; g.beginPath(); g.arc(X(l.x), Y(l.y), 1.9, 0, 7); g.fill(); }
    for (const b of run.bins) { g.fillStyle = b.full ? '#8FA08F' : '#1F6442'; g.fillRect(X(b.x) - 2.5, 2, 5, 8); }
    g.fillStyle = '#2A62B0'; g.fillRect(X(C.DOOR_X) - 3, 1, 7, 11);
    g.fillStyle = '#E4472B'; g.strokeStyle = '#FFF4DC'; g.lineWidth = 2; g.beginPath(); g.arc(X(run.p.x), Y(run.p.y), 5, 0, 7); g.fill(); g.stroke();
  }

  // ---------- controls ----------
  const keys = {}, stick = { on: false, id: 0, x0: 0, y0: 0, x: 0, y: 0 }; let action = false;
  const MOVE = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] };
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'KeyM' && !e.repeat) setSound();
    if (screen === 'run') {
      if (MOVE[e.code]) { keys[e.code] = true; touch = false; e.preventDefault(); }
      if (e.code === 'Space') { if (!e.repeat) action = true; e.preventDefault(); }
      if ((e.code === 'KeyP' || e.code === 'Escape') && !e.repeat) pause();
    } else if (screen === 'pause' && (e.code === 'KeyP' || e.code === 'Escape') && !e.repeat) resume();
    else if (screen === 'how' && e.code === 'Escape') show(howFrom);
  });
  addEventListener('keyup', e => { delete keys[e.code]; });
  const pad = $('pad'), knob = $('knob');
  pad.addEventListener('pointerdown', e => { if (stick.on) return; touch = e.pointerType !== 'mouse'; Object.assign(stick, { on: true, id: e.pointerId, x0: e.clientX, y0: e.clientY, x: 0, y: 0 }); try { pad.setPointerCapture(e.pointerId); } catch { /* gone */ } base(); e.preventDefault(); });
  pad.addEventListener('pointermove', e => {
    if (!stick.on || e.pointerId !== stick.id) return; const R = 46; let dx = e.clientX - stick.x0, dy = e.clientY - stick.y0; const d = Math.hypot(dx, dy);
    if (d > R * 1.5) { stick.x0 += dx * (1 - R * 1.5 / d); stick.y0 += dy * (1 - R * 1.5 / d); dx *= R * 1.5 / d; dy *= R * 1.5 / d; }
    stick.x = Math.max(-1, Math.min(1, dx / R)); stick.y = Math.max(-1, Math.min(1, dy / R)); base();
  });
  const lift = e => { if (e.pointerId === stick.id) { stick.on = false; stick.x = stick.y = 0; base(); } };
  pad.addEventListener('pointerup', lift); pad.addEventListener('pointercancel', lift);
  function base() { knob.classList.toggle('on', stick.on); knob.style.transform = `translate(${stick.x0}px,${stick.y0}px)`; knob.firstElementChild.style.transform = `translate(${stick.x * 30}px,${stick.y * 30}px)`; }
  $('act').addEventListener('pointerdown', e => { action = true; e.preventDefault(); });
  document.addEventListener('contextmenu', e => { if (screen === 'run') e.preventDefault(); });

  function pause() { if (screen === 'run' && !run.end) { show('pause'); SOUND.sleep(true); } }
  function resume() { for (const k in keys) delete keys[k]; SOUND.sleep(false); show('run'); }
  document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); SOUND.sleep(true); } else if (screen !== 'pause') SOUND.sleep(false); });
  addEventListener('blur', () => { for (const k in keys) delete keys[k]; });

  $('playBtn').onclick = startRun; $('pauseBtn').onclick = pause; $('resumeBtn').onclick = resume;
  $('newBtn').onclick = () => { if (!$('sure').textContent) { $('sure').textContent = T('sure'); return; } game = SIM.newGame(1 + Math.floor(Math.random() * 1e6)); startRun(); };
  $('nextBtn').onclick = () => { if (result.won) game = SIM.newGame(1 + Math.floor(Math.random() * 1e6)); startRun(); };
  document.querySelectorAll('.quit').forEach(b => { b.onclick = () => { SOUND.sleep(false); if (result && result.won) game = SIM.newGame(1 + Math.floor(Math.random() * 1e6)); result = null; run = SIM.newRun(game); demo = null; show('title'); words(); }; });
  document.querySelectorAll('.howBtn').forEach(b => { b.onclick = () => { howFrom = screen; show('how'); }; }); $('howClose').onclick = () => show(howFrom);
  document.querySelectorAll('.lang').forEach(b => { b.onclick = setLang; }); document.querySelectorAll('.sound').forEach(b => { b.onclick = setSound; });

  // ---------- what happens when something happens ----------
  function react(e) {
    SOUND.fx(e.type, e); const p = run.p, buzz = ms => { if (touch && navigator.vibrate) try { navigator.vibrate(ms); } catch { /* fine */ } };
    if (e.type === 'stalk') once('stalk', T('hStalk'), 2.4);
    if (e.type === 'dive') once('dive', T('hDive'), 2);
    if (e.type === 'hit') { shake = calm ? 0 : 7; buzz(60); DRAW.burst('feather', p.x, p.y - 62, 7); once('hit', T(touch ? 'hHitTouch' : 'hHit'), 3.5); }
    if (e.type === 'off') DRAW.burst('feather', p.x, p.y - 62, 6);
    if (e.type === 'miss') DRAW.burst('sand', e.x, e.y, 9);
    if (e.type === 'dash') DRAW.burst('sand', p.x, p.y, 7);
    if (e.type === 'pick') { DRAW.burst('spark', e.x, e.y - 8, 6); if (e.kind === 'food') once('food', T('hFood'), 3); else once('pick', T('hPick'), 3); }
    if (e.type === 'sackfull') hint(T('hSack'), 2.4);
    if (e.type === 'binfull') { DRAW.burst('spark', e.x, e.y - 40, 16); buzz(30); hint(e.sent ? T('hBinfull', e.sent) : '', 2.8); }
    if (e.type === 'five') hint(T('hFive'), 4);
    if (e.type === 'clean') { DRAW.burst('spark', p.x, p.y - 40, 26); hint(T('hClean'), 6); }
    if (e.type === 'caught') { shake = calm ? 0 : 12; buzz([80, 60, 160]); }
  }
  function input() {
    let x = stick.x, y = stick.y;
    for (const k in keys) { x += MOVE[k][0]; y += MOVE[k][1]; }
    const i = { x, y, action }; action = false; return i;
  }
  function advance(dt) {
    acc = Math.min(acc + dt, 0.1);
    while (acc >= 1 / 60) {
      acc -= 1 / 60; if (run.end) { acc = 0; break; }
      SIM.step(run, input(), 1 / 60); run.events.slice().forEach(react);
      const n = Math.floor(run.p.step / 47); if (n !== steps) { steps = n; SOUND.fx('step'); }
    }
  }
  // Behind the title someone is running up and down the beach with a crow on their head and two more on the way.
  function titleScene(dt) {
    if (!demo) { demo = SIM.newRun(game); demo.crows = demo.crows.slice(0, 9); demo.crows.forEach((c, i) => { if (i < 3) { c.state = i ? 'stalk' : 'head'; c.t = 1; } }); demo.head = [demo.crows[0].id]; }
    const p = demo.p, v = DRAW.viewW(), span = 3300, u = calm ? 520 : (clock * 150) % (span * 2), back = u > span, Y = v < 620 ? 322 : 500; // a tall phone shows the words lower down
    p.x = 1250 + (back ? span * 2 - u : u); p.y = Y; p.vx = calm ? 0 : back ? -170 : 170; p.face = back ? -1 : 1; p.step += Math.abs(p.vx) * dt;
    demo.crows.forEach((c, i) => { c.ph += dt; if (i === 1 || i === 2) { c.x = p.x - p.face * (i * 74 - 12) + Math.sin(clock * 1.7 + i) * 16; c.y = Y - i * 22; c.h = 88 + i * 26 + Math.sin(clock * 2.3 + i) * 9; c.face = p.face; } });
    DRAW.frame(demo, clock, dt, { cam: p.x - v * (v < 620 ? 0.5 : 0.8) });
  }
  function tick(now) {
    requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
    if (screen === 'pause' || (screen === 'how' && howFrom === 'pause')) return;
    clock += dt; shake = Math.max(0, shake - dt * 26);
    if (screen === 'run') {
      advance(dt); SOUND.tense(run.clean ? 0 : run.heat || 0); hud(); strip();
      if (hintT > 0 && (hintT -= dt) <= 0) hint('');
      if (run.end && (endT += dt) > (run.end === 'caught' ? 1.3 : 0.7)) finish();
      DRAW.frame(run, clock, dt, { shake, snap, hideRunner: run.end === 'home' }); snap = false;
    } else if (screen === 'result') DRAW.frame(run, clock, dt, { hideRunner: run.end === 'home' });
    else titleScene(dt);
  }

  SOUND.set(!store.mute);
  $('sack').innerHTML = '<i></i>'.repeat(C.SACK_HOLDS);
  const fit = () => DRAW.resize($('beach')); fit(); addEventListener('resize', () => { fit(); snap = true; });
  words(); show('title'); requestAnimationFrame(tick);
  // For testing by hand in the browser console: CROW.run is the afternoon being played.
  window.CROW = { get run() { return run; }, get game() { return game; }, set game(g) { game = g; }, get screen() { return screen; }, startRun, advance };
})();
