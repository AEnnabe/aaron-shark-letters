/* Trap Attack! — Web Audio SFX, world music, speech */
window.TA_AUDIO = (() => {
  'use strict';
  let ctx = null, master = null, musicGain = null, sfxGain = null;
  let muted = false, vol = 0.7, musicTimer = 0, musicOn = false, worldKey = 'xmas';
  const state = { unlocked: false };

  function ac() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = muted ? 0 : vol; master.connect(ctx.destination);
      musicGain = ctx.createGain(); musicGain.gain.value = 0.22; musicGain.connect(master);
      sfxGain = ctx.createGain(); sfxGain.gain.value = 0.9; sfxGain.connect(master);
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    state.unlocked = true;
    return ctx;
  }

  function tone(freq, dur, type, gain, slide, delay) {
    const c = ac(); if (!c) return;
    const t0 = c.currentTime + (delay || 0);
    const o = c.createOscillator(); const g = c.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t0);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, slide), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain || 0.12, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(sfxGain); o.start(t0); o.stop(t0 + dur + 0.02);
  }

  function noise(dur, gain, hp) {
    const c = ac(); if (!c) return;
    const n = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, n, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = c.createBufferSource(); src.buffer = buf;
    const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp || 400;
    const g = c.createGain(); g.gain.value = gain || 0.12;
    src.connect(f); f.connect(g); g.connect(sfxGain); src.start();
  }

  const SFX = {
    tap() { tone(660, 0.08, 'triangle', 0.08); },
    coin() { tone(988, 0.08, 'square', 0.05); tone(1318, 0.12, 'square', 0.05, 0, 0.07); },
    place() { tone(420, 0.1, 'sine', 0.1, 620); },
    slip() { tone(300, 0.25, 'sawtooth', 0.08, 80); noise(0.15, 0.08, 800); },
    splat() { noise(0.18, 0.16, 200); tone(180, 0.12, 'sine', 0.1, 80); },
    boing() { tone(220, 0.28, 'sine', 0.14, 660); tone(440, 0.18, 'triangle', 0.08, 180, 0.08); },
    pop() { tone(520, 0.08, 'square', 0.08, 180); noise(0.08, 0.1, 1000); },
    splash() { noise(0.22, 0.14, 300); tone(240, 0.16, 'sine', 0.08, 90); },
    honk() { tone(180, 0.18, 'square', 0.1); tone(140, 0.2, 'square', 0.08, 0, 0.1); },
    quack() { tone(380, 0.1, 'sawtooth', 0.08, 220); tone(300, 0.12, 'sawtooth', 0.07, 180, 0.1); },
    fart() { tone(90, 0.28, 'sawtooth', 0.1, 50); noise(0.2, 0.08, 80); },
    magic() { tone(660, 0.12, 'sine', 0.08, 1320); tone(990, 0.16, 'triangle', 0.06, 1480, 0.08); },
    win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.18, 'triangle', 0.1, 0, i * 0.12)); },
    laugh() { tone(500, 0.08, 'sine', 0.07); tone(620, 0.08, 'sine', 0.07, 0, 0.09); tone(480, 0.1, 'sine', 0.07, 0, 0.18); },
    whoosh() { noise(0.2, 0.1, 600); tone(400, 0.18, 'sine', 0.06, 120); },
    freeze() { tone(1200, 0.2, 'sine', 0.07, 400); tone(1600, 0.16, 'triangle', 0.05, 800, 0.05); },
    dance() { tone(392, 0.1, 'square', 0.06); tone(523, 0.1, 'square', 0.06, 0, 0.1); tone(659, 0.12, 'square', 0.06, 0, 0.2); },
    tickle() { for (let i = 0; i < 6; i++) tone(700 + i * 40, 0.05, 'triangle', 0.05, 0, i * 0.05); },
    portal() { tone(200, 0.3, 'sine', 0.1, 900); tone(900, 0.25, 'triangle', 0.06, 200, 0.1); },
    door() { tone(180, 0.12, 'triangle', 0.08, 120); },
    star() { tone(880, 0.1, 'sine', 0.08, 1320); },
  };

  const SCALES = {
    xmas:  [392, 440, 494, 523, 587, 659, 784],
    waltz: [349, 392, 440, 523, 587, 659],
    toys:  [523, 587, 659, 784, 880],
    hotel: [330, 392, 440, 494, 587],
    park:  [440, 554, 659, 740, 880],
    haunt: [294, 311, 349, 392, 466],
    lab:   [262, 330, 392, 494, 587, 740],
  };

  function musicTick() {
    if (!musicOn || muted) return;
    const c = ac(); if (!c) return;
    const scale = SCALES[worldKey] || SCALES.xmas;
    const f = scale[Math.floor(Math.random() * scale.length)];
    const t0 = c.currentTime;
    const o = c.createOscillator(); const g = c.createGain();
    o.type = worldKey === 'lab' ? 'square' : worldKey === 'haunt' ? 'triangle' : 'sine';
    o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.07, t0 + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.28);
    o.connect(g); g.connect(musicGain); o.start(t0); o.stop(t0 + 0.32);
    if (Math.random() < 0.35) {
      const o2 = c.createOscillator(); const g2 = c.createGain();
      o2.type = 'triangle'; o2.frequency.value = f / 2;
      g2.gain.setValueAtTime(0.04, t0); g2.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.4);
      o2.connect(g2); g2.connect(musicGain); o2.start(t0); o2.stop(t0 + 0.42);
    }
    const tempo = worldKey === 'park' ? 220 : worldKey === 'waltz' ? 360 : 280;
    musicTimer = setTimeout(musicTick, tempo);
  }

  function speak(text, opt) {
    opt = opt || {};
    try {
      if (!window.speechSynthesis) { if (opt.cb) opt.cb(); return; }
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(text));
      u.rate = opt.rate || 0.95; u.pitch = opt.pitch || 1.15; u.volume = muted ? 0 : 1;
      const voices = speechSynthesis.getVoices() || [];
      const kid = voices.find(v => /child|kid|samantha|karen|moira|female/i.test(v.name)) || voices.find(v => /en/i.test(v.lang));
      if (kid) u.voice = kid;
      u.onend = () => { if (opt.cb) opt.cb(); };
      u.onerror = () => { if (opt.cb) opt.cb(); };
      speechSynthesis.speak(u);
    } catch (_) { if (opt.cb) opt.cb(); }
  }

  function playTrap(id) {
    const map = {
      banana:'slip', pie:'splat', glove:'boing', balloon:'splash', bubble:'pop', ball:'boing',
      confetti:'pop', feather:'whoosh', string:'splat', ducks:'quack', pillow:'boing', spaghetti:'splat',
      popcorn:'pop', pudding:'splat', jelly:'boing', clown:'honk', dino:'honk', cars:'whoosh',
      snowball:'whoosh', snowman:'magic', slime:'splat', freeze:'freeze', robot:'dance', inflate:'boing',
      whoopee:'fart', ghost:'magic', toilet:'splash', sock:'whoosh', tickle:'tickle', gum:'pop',
      mallow:'boing', chicken:'honk', music:'dance', shrink:'magic', backward:'magic', hamster:'boing',
      paint:'splat', hiccup:'laugh', tornado:'whoosh', portal:'portal',
    };
    const k = map[id] || 'pop';
    if (SFX[k]) SFX[k]();
  }

  return {
    unlock: ac,
    sfx: SFX,
    playTrap,
    speak,
    startMusic(key) { worldKey = key || worldKey; if (!musicOn) { musicOn = true; musicTick(); } },
    stopMusic() { musicOn = false; clearTimeout(musicTimer); },
    setWorld(key) { worldKey = key || worldKey; },
    setMuted(v) { muted = !!v; if (master) master.gain.value = muted ? 0 : vol; if (muted) { try { speechSynthesis.cancel(); } catch (_) {} } },
    isMuted() { return muted; },
    setVol(v) { vol = Math.max(0, Math.min(1, v)); if (master && !muted) master.gain.value = vol; },
    getVol() { return vol; },
  };
})();
