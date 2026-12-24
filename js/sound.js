// All sound is made by code: waves, crows, steps and a small guitar tune.
(function () {
  let ac, out, music, noise, on = true, ready = false, timer, bar = 0, nextAt = 0, tense = 0;
  const strings = {};
  function start() {
    if (ready) { if (ac.state === 'suspended') ac.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    try { ac = new A(); } catch { return; }
    ready = true;
    const lim = ac.createDynamicsCompressor(); lim.threshold.value = -10; lim.ratio.value = 8; lim.connect(ac.destination);
    out = ac.createGain(); out.gain.value = on ? 0.8 : 0; out.connect(lim);
    music = ac.createGain(); music.gain.value = 0.2; music.connect(out);
    noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const sea = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), lfo = ac.createOscillator(), depth = ac.createGain();
    sea.buffer = noise; sea.loop = true; f.type = 'lowpass'; f.frequency.value = 520; g.gain.value = 0.075; lfo.frequency.value = 0.11; depth.gain.value = 0.045;
    lfo.connect(depth).connect(g.gain); sea.connect(f).connect(g).connect(out); sea.start(); lfo.start();
    nextAt = ac.currentTime + 0.2; timer = setInterval(tune, 120);
  }
  // A plucked string (Karplus-Strong), worked out once for each note.
  function pluck(midi) {
    if (strings[midi]) return strings[midi];
    const sr = ac.sampleRate, n = Math.round(sr / (440 * 2 ** ((midi - 69) / 12))), b = ac.createBuffer(1, Math.floor(sr * 0.9), sr), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    for (let i = n; i < d.length; i++) d[i] = (d[i - n] + d[i - n + (i > n ? -1 : 0)]) * 0.4965;
    for (let i = 0; i < d.length; i++) d[i] *= Math.min(1, (d.length - i) / 3000);
    return strings[midi] = b;
  }
  function play(buf, at, vol, to) { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf; g.gain.value = vol; s.connect(g).connect(to); s.start(at); }
  // A bright two-guitar pattern on three chords, in the spirit of marrabenta.
  const CHORDS = [[55, 59, 62, 67], [60, 64, 67, 72], [62, 66, 69, 74], [55, 59, 62, 67]];
  const LEAD = [[79, 0, 78, 79, 0, 74, 76, 0], [76, 0, 79, 76, 0, 72, 74, 0], [78, 0, 76, 74, 0, 72, 69, 0], [71, 0, 74, 79, 0, 74, 71, 0]];
  function tune() {
    if (!on || ac.state !== 'running') { nextAt = Math.max(nextAt, ac.currentTime + 0.1); return; }
    while (nextAt < ac.currentTime + 0.4) {
      const e = 60 / (138 + tense * 22) / 2, c = CHORDS[bar % 4], l = LEAD[bar % 4], rest = Math.floor(bar / 8) % 3 === 2;
      [0, 2, 1, 3, 2, 1, 3, 2].forEach((k, i) => play(pluck(c[k]), nextAt + i * e, i % 4 === 0 ? 0.5 : 0.32, music));
      play(pluck(c[0] - 12), nextAt, 0.8, music); play(pluck(c[2] - 12), nextAt + e * 3, 0.55, music); play(pluck(c[0] - 12), nextAt + e * 6, 0.6, music);
      if (!rest) l.forEach((m, i) => m && play(pluck(m), nextAt + i * e, 0.42, music));
      for (let i = 0; i < 8; i++) hiss(nextAt + i * e, 0.035, 7000, i % 2 ? 0.10 : 0.05, music);
      nextAt += e * 8; bar++;
    }
  }
  function hiss(at, len, freq, vol, to = out, q = 1) {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noise; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.0008, at + len);
    s.connect(f).connect(g).connect(to); s.start(at, Math.random() * 1.5, len + 0.02);
  }
  function tone(at, f0, f1, len, vol, type = 'triangle') {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, at); o.frequency.exponentialRampToValueAtTime(f1, at + len);
    g.gain.setValueAtTime(0.0008, at); g.gain.exponentialRampToValueAtTime(vol, at + 0.008); g.gain.exponentialRampToValueAtTime(0.0008, at + len);
    o.connect(g).connect(out); o.start(at); o.stop(at + len + 0.03);
  }
  // The house crow: a nasal, shrill "kaan", two or three times.
  function caw(times = 2, pitch = 1, vol = 0.2) {
    for (let i = 0; i < times; i++) {
      const at = ac.currentTime + i * 0.23 + Math.random() * 0.02, len = 0.17, o = ac.createOscillator(), rough = ac.createOscillator(), rg = ac.createGain(), g = ac.createGain();
      o.type = 'sawtooth'; const f = 560 * pitch * (1 + Math.random() * 0.06); o.frequency.setValueAtTime(f * 0.86, at); o.frequency.linearRampToValueAtTime(f * 1.08, at + 0.05); o.frequency.linearRampToValueAtTime(f * 0.8, at + len);
      rough.frequency.value = 74; rg.gain.value = 60; rough.connect(rg).connect(o.frequency);
      g.gain.setValueAtTime(0.0008, at); g.gain.exponentialRampToValueAtTime(vol, at + 0.025); g.gain.setValueAtTime(vol, at + len * 0.6); g.gain.exponentialRampToValueAtTime(0.0008, at + len);
      for (const [fr, q, v] of [[1350, 5, 1], [2300, 6, 0.7]]) { const b = ac.createBiquadFilter(), bg = ac.createGain(); b.type = 'bandpass'; b.frequency.value = fr * pitch; b.Q.value = q; bg.gain.value = v * 2; o.connect(b).connect(bg).connect(g); }
      g.connect(out); o.start(at); rough.start(at); o.stop(at + len + 0.02); rough.stop(at + len + 0.02);
    }
  }
  const FX = {
    call: () => caw(2, 0.95 + Math.random() * 0.15, 0.10), dive: () => caw(1, 1.25, 0.22), hit: () => { tone(ac.currentTime, 210, 90, 0.16, 0.5); caw(3, 1.1, 0.26); },
    shake: () => hiss(ac.currentTime, 0.07, 1700, 0.35), off: () => { hiss(ac.currentTime, 0.28, 1100, 0.4); caw(1, 0.8, 0.14); }, miss: () => hiss(ac.currentTime, 0.12, 420, 0.5), dash: () => hiss(ac.currentTime, 0.2, 760, 0.35),
    pick: e => { const f = { bottle: 1250, bag: 620, food: 440 }[e.kind]; tone(ac.currentTime, f, f * 1.5, 0.09, 0.22); if (e.kind === 'bag') hiss(ac.currentTime, 0.12, 4200, 0.2); },
    bin: () => tone(ac.currentTime, 320 + Math.random() * 60, 190, 0.09, 0.3, 'square'), binfull: () => [67, 71, 74, 79].forEach((m, i) => play(pluck(m), ac.currentTime + i * 0.07, 0.6, out)),
    sackfull: () => tone(ac.currentTime, 240, 180, 0.16, 0.25), five: () => { caw(3, 0.9, 0.24); setTimeout(() => on && caw(3, 1.2, 0.2), 350); },
    clean: () => [67, 71, 74, 79, 83, 86].forEach((m, i) => play(pluck(m), ac.currentTime + i * 0.1, 0.6, out)), home: () => { tone(ac.currentTime, 150, 80, 0.14, 0.6); [67, 74, 79].forEach((m, i) => play(pluck(m), ac.currentTime + 0.15 + i * 0.09, 0.5, out)); },
    caught: () => { caw(3, 1, 0.26); [62, 59, 55].forEach((m, i) => play(pluck(m), ac.currentTime + 0.5 + i * 0.2, 0.6, out)); }, step: () => hiss(ac.currentTime, 0.05, 900, 0.07)
  };
  window.SOUND = {
    start, fx: (n, e) => { if (ready && on && ac.state === 'running' && FX[n]) FX[n](e || {}); },
    set: v => { on = v; if (ready) out.gain.setTargetAtTime(on ? 0.8 : 0, ac.currentTime, 0.03); }, isOn: () => on, tense: v => { tense = v; },
    sleep: v => { if (ready) v ? ac.suspend() : ac.resume(); }
  };
})();
