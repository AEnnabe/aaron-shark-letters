/* Trap Attack! — adaptive education challenges, tracing, parent analytics */
window.TA_EDU = (() => {
  'use strict';
  const D = window.TA_DATA;

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  function levelOf(profile, key) {
    const s = profile.settings || {};
    const base = s.learnLevel || 1;
    if (key === 'reading') return clamp(s.reading || base, 1, 5);
    if (key === 'math') return clamp(s.math || base, 1, 5);
    if (key === 'writing') return clamp(s.writing || base, 1, 5);
    return base;
  }

  function shouldAsk(profile, mode) {
    if (mode === 'sandbox') return false;
    const freq = (profile.settings && profile.settings.eduFreq);
    const f = freq == null ? 2 : freq;
    if (f <= 0) return false;
    const n = (profile.rounds || 0) + 1;
    if (f === 1) return n % 3 === 0;
    if (f === 2) return n % 2 === 0;
    return true;
  }

  function adapt(profile) {
    const a = profile.adaptive || (profile.adaptive = { streak: 0, miss: 0, ease: 0 });
    return a;
  }

  function record(profile, subject, ok, detail) {
    const an = profile.analytics || (profile.analytics = blankAnalytics());
    const bucket = an[subject] || (an[subject] = { asked: 0, correct: 0, items: {} });
    bucket.asked++; if (ok) bucket.correct++;
    if (detail) {
      const it = bucket.items[detail] || (bucket.items[detail] = { a: 0, c: 0 });
      it.a++; if (ok) it.c++;
    }
    an.history = an.history || [];
    an.history.push({ t: Date.now(), subject, ok: !!ok, detail: detail || '' });
    if (an.history.length > 200) an.history.splice(0, an.history.length - 200);
    const ad = adapt(profile);
    if (ok) { ad.streak++; ad.miss = 0; if (ad.streak >= 3) { ad.ease = Math.max(-1, ad.ease - 1); ad.streak = 0; bump(profile, subject, 1); } }
    else { ad.miss++; ad.streak = 0; if (ad.miss >= 2) { ad.ease = Math.min(2, ad.ease + 1); } }
  }

  function bump(profile, subject, dir) {
    const s = profile.settings;
    const key = subject === 'math' ? 'math' : subject === 'writing' ? 'writing' : 'reading';
    s[key] = clamp((s[key] || s.learnLevel || 1) + dir, 1, 5);
  }

  function blankAnalytics() {
    return {
      letters: { asked: 0, correct: 0, items: {} },
      words: { asked: 0, correct: 0, items: {} },
      spelling: { asked: 0, correct: 0, items: {} },
      writing: { asked: 0, correct: 0, items: {} },
      math: { asked: 0, correct: 0, items: {} },
      logic: { asked: 0, correct: 0, items: {} },
      timeMs: 0, sessions: 0, history: [],
    };
  }

  function customWords(profile, kind) {
    const c = profile.customWords || {};
    return (c[kind] || []).map(w => String(w).toUpperCase().replace(/[^A-Z]/g, '')).filter(Boolean);
  }

  function wordPool(profile, lv) {
    const pool = (D.WORDS[lv] || D.WORDS[3]).slice();
    customWords(profile, 'spelling').forEach(w => pool.push(w));
    customWords(profile, 'reading').forEach(w => pool.push(w));
    return pool;
  }

  function trapSelect(profile, trap, others) {
    const ad = adapt(profile);
    const ease = ad.ease || 0;
    const lv = levelOf(profile, 'reading');
    const mathLv = levelOf(profile, 'math');
    const pool = (others && others.length ? others : D.TRAPS.filter(t => t.playable && t.id !== trap.id));
    const n = ease >= 2 ? 2 : 3;
    const distract = shuffle(pool.filter(t => t.id !== trap.id)).slice(0, n - 1);
    const options = shuffle([trap].concat(distract));
    const customLetters = ((profile.customWords && profile.customWords.letters) || []).map(x => String(x).toUpperCase()).filter(Boolean);
    const customVocab = customWords(profile, 'reading').concat(customWords(profile, 'spelling'));
    const customMath = (profile.customWords && profile.customWords.math) || [];

    if (lv <= 1) {
      return {
        kind: 'pick', mode: 1, subject: 'letters', trapId: trap.id, answer: trap.id,
        prompt: `Find the ${trap.name}!`, speak: `Find the ${trap.name}! Tap the picture.`,
        options: options.map(t => ({ id: t.id, pic: t.id, letter: '', word: '', label: '' })),
        pictureOnly: true, speaker: true,
      };
    }
    const wLv = levelOf(profile, 'writing');
    if (wLv >= 2 && Math.random() < (wLv >= 4 ? 0.28 : 0.18)) {
      const target = wLv >= 4 && Math.random() < 0.4 ? trap.word.slice(0, 3) : (Math.random() < 0.5 ? trap.letter : String(2 + Math.floor(Math.random() * 6)));
      return {
        kind: 'writing', mode: wLv, subject: 'writing', trapId: trap.id, answer: target,
        prompt: `Trace ${target} to unlock the ${trap.name}!`,
        speak: `Trace ${target}!`,
        forgive: wLv <= 2 || ease >= 1 ? 0.4 : 0.52,
        speaker: true, picture: trap.id,
      };
    }
    if (lv === 2) {
      const letter = (customLetters.length && Math.random() < 0.25) ? pick(customLetters) : trap.letter;
      const useLetter = letter === trap.letter;
      return {
        kind: 'pick', mode: 2, subject: 'letters', trapId: trap.id, answer: useLetter ? trap.id : trap.id,
        prompt: `Find the letter ${trap.letter}!`, speak: `Find the letter ${trap.letter} for ${trap.name}!`,
        options: options.map(t => ({ id: t.id, pic: t.id, letter: t.letter, word: '', label: t.letter })),
        pictureOnly: false, speaker: true, hintPic: ease >= 1,
      };
    }
    if (lv === 3) {
      const word = (customVocab.length && Math.random() < 0.3) ? pick(customVocab) : trap.word;
      const target = word === trap.word ? trap : trap;
      const opts = options.map(t => ({ id: t.id, pic: ease >= 1 ? t.id : '', letter: '', word: t.id === trap.id ? target.word : t.word, label: t.id === trap.id ? titleCase(target.word) : titleCase(t.word) }));
      return {
        kind: 'pick', mode: 3, subject: 'words', trapId: trap.id, answer: trap.id,
        prompt: `Find the word ${titleCase(trap.word)}!`, speak: `Find the word ${trap.word}!`,
        options: opts, pictureOnly: false, speaker: true, wordsOnly: ease < 1,
      };
    }
    if (lv === 4) {
      const word = (customVocab.length && Math.random() < 0.35) ? pick(customVocab) : trap.word;
      const chars = word.split('');
      const hideN = ease >= 2 ? 1 : (word.length > 5 ? 2 : 1);
      const idxs = shuffle(chars.map((_, i) => i)).slice(0, hideN);
      const mask = chars.map((ch, i) => idxs.indexOf(i) >= 0 ? '_' : ch);
      const missing = idxs.map(i => chars[i]);
      const extras = shuffle('AEIOUBCDFGLMNPRST'.split('').filter(c => missing.indexOf(c) < 0)).slice(0, ease >= 2 ? 1 : 2);
      return {
        kind: 'spelling', mode: 4, subject: 'spelling', trapId: trap.id, answer: word,
        mask, missing, letters: shuffle(missing.concat(extras)),
        prompt: `Spell ${titleCase(word)} to unlock the trap!`,
        speak: `Finish the word ${word}!`,
        picture: ease >= 1 ? trap.id : '', speaker: true, word,
      };
    }
    // Level 5: trap-economy math, or a parent custom problem
    if (customMath.length && Math.random() < 0.4) {
      const m = pick(customMath);
      const ans = String(m.answer != null ? m.answer : m.a);
      const choices = (m.choices && m.choices.length) ? m.choices.map(String) : shuffle([ans, String(+ans + 1), String(Math.max(0, +ans - 2))]);
      return {
        kind: 'math', mode: 5, subject: 'math', trapId: trap.id, answer: ans,
        prompt: m.prompt || m.q || 'Solve the trap math!', speak: m.prompt || m.q || 'Solve the trap math!',
        choices: shuffle(choices), speaker: true, picture: trap.id,
      };
    }
    const unit = Math.max(2, Math.round(trap.cost / 3) || 3);
    let a, b, ans, prompt, speak;
    if (mathLv >= 5 || Math.random() < 0.55) {
      a = unit; b = 2 + Math.floor(Math.random() * 4);
      ans = a * b;
      prompt = `Each ${trap.name} costs ${a} coins. How many coins for ${b} traps?`;
      speak = `Each trap costs ${a} coins. How many coins for ${b} traps?`;
    } else {
      a = unit; b = unit + 1 + Math.floor(Math.random() * 3);
      ans = a + b;
      prompt = `A ${trap.name} costs ${a} coins and a snack costs ${b}. How many coins altogether?`;
      speak = `What is ${a} plus ${b}?`;
    }
    const set = new Set([String(ans)]);
    while (set.size < (ease >= 2 ? 2 : 3)) set.add(String(Math.max(1, ans + pick([-4, -2, -1, 1, 2, 3, 5]))));
    return {
      kind: 'math', mode: 5, subject: 'math', trapId: trap.id, answer: String(ans),
      prompt, speak, choices: shuffle([...set]), speaker: true, picture: ease >= 1 ? trap.id : '',
      formula: (mathLv >= 5 ? `${a} × ${b} = ?` : `${a} + ${b} = ?`),
    };
  }

  function titleCase(w) {
    w = String(w || '').toLowerCase();
    return w ? w[0].toUpperCase() + w.slice(1) : '';
  }

  function makeChallenge(profile, hintTrap) {
    const ad = adapt(profile);
    const ease = ad.ease || 0;
    const rLv = levelOf(profile, 'reading');
    const mLv = levelOf(profile, 'math');
    const wLv = levelOf(profile, 'writing');
    const kinds = [];
    kinds.push('letters');
    if (rLv >= 3) kinds.push('reading');
    if (rLv >= 3) kinds.push('spelling');
    if (wLv >= 2) kinds.push('writing');
    kinds.push('math');
    if (rLv >= 4) kinds.push('logic');
    const kind = pick(kinds);
    if (kind === 'letters') return letterQ(profile, rLv, ease, hintTrap);
    if (kind === 'reading') return readQ(profile, rLv, ease, hintTrap);
    if (kind === 'spelling') return spellQ(profile, rLv, ease, hintTrap);
    if (kind === 'writing') return writeQ(profile, wLv, ease, hintTrap);
    if (kind === 'logic') return logicQ(profile, ease);
    return mathQ(profile, mLv, ease);
  }

  function letterQ(profile, lv, ease, hintTrap) {
    const trap = hintTrap || pick(D.TRAPS);
    const letter = trap.letter;
    const n = ease >= 2 ? 2 : lv <= 1 ? 3 : 4;
    const opts = shuffle([letter].concat(shuffle('ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').filter(c => c !== letter)).slice(0, n - 1)));
    const showPic = lv <= 2 || ease >= 1;
    return {
      kind: 'letters', subject: 'letters', answer: letter, choices: opts,
      prompt: lv <= 1 ? `Find the letter ${letter}!` : `Find ${letter} for ${trap.name}!`,
      speak: `Find the letter ${letter}!`,
      picture: showPic ? trap.name : '',
      trapId: trap.id,
    };
  }

  function readQ(profile, lv, ease, hintTrap) {
    const trap = hintTrap || pick(D.TRAPS);
    const word = trap.word;
    const pool = wordPool(profile, lv).filter(w => w !== word);
    const n = ease >= 2 ? 2 : 3;
    const opts = shuffle([word].concat(shuffle(pool).slice(0, n - 1)));
    return {
      kind: 'reading', subject: 'words', answer: word, choices: opts,
      prompt: lv >= 4 ? `Tap the word that names this trap: ${trap.name}` : `Find the word ${word}!`,
      speak: `Find the word ${word}!`,
      picture: lv <= 3 || ease >= 1 ? trap.name : '',
      speaker: true, trapId: trap.id,
    };
  }

  function spellQ(profile, lv, ease, hintTrap) {
    const custom = customWords(profile, 'spelling');
    const trap = hintTrap || pick(D.TRAPS);
    const word = (custom.length && Math.random() < 0.45) ? pick(custom) : (lv >= 5 ? trap.word : trap.word.slice(0, Math.min(trap.word.length, lv >= 4 ? 8 : 5)));
    const chars = word.split('');
    let hide = 1;
    if (lv >= 4 && word.length > 4) hide = 2;
    if (ease >= 2) hide = 1;
    const idxs = shuffle(chars.map((_, i) => i).filter(i => chars[i] !== ' ')).slice(0, hide);
    const mask = chars.map((ch, i) => idxs.includes(i) ? '_' : ch);
    const missing = idxs.map(i => chars[i]);
    const extras = shuffle('ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').filter(c => !missing.includes(c))).slice(0, ease >= 2 ? 1 : 3);
    return {
      kind: 'spelling', subject: 'spelling', answer: word, mask, missing, letters: shuffle(missing.concat(extras)),
      prompt: `Finish the word: ${mask.join(' ')}`,
      speak: `Can you finish the word ${word}?`,
      picture: ease >= 1 || lv <= 3 ? trap.name : '',
      trapId: trap.id,
    };
  }

  function writeQ(profile, lv, ease, hintTrap) {
    const trap = hintTrap || pick(D.TRAPS);
    let target = trap.letter;
    if (lv >= 3 && Math.random() < 0.4) target = String(1 + Math.floor(Math.random() * (lv >= 4 ? 9 : 5)));
    if (lv >= 4 && Math.random() < 0.35) target = trap.word.slice(0, 3);
    return {
      kind: 'writing', subject: 'writing', answer: target,
      prompt: `Trace ${target} to power up the ${trap.name}!`,
      speak: `Trace ${target}!`,
      forgive: lv <= 2 || ease >= 1 ? 0.42 : 0.55,
      trapId: trap.id,
    };
  }

  function mathQ(profile, lv, ease) {
    const max = (D.LEARN[lv - 1] || D.LEARN[0]).mathMax;
    let a, b, ans, prompt, speak;
    if (lv >= 5 && Math.random() < 0.4) {
      a = 2 + Math.floor(Math.random() * 4); b = 2 + Math.floor(Math.random() * 4);
      ans = a * b; prompt = `${a} × ${b} = ?`; speak = `What is ${a} times ${b}?`;
    } else if (lv >= 3 && Math.random() < 0.5) {
      a = 2 + Math.floor(Math.random() * Math.min(10, max)); b = 1 + Math.floor(Math.random() * Math.min(a, 9));
      ans = a - b; prompt = `${a} − ${b} = ?`; speak = `What is ${a} take away ${b}?`;
    } else if (Math.random() < 0.35) {
      ans = 2 + Math.floor(Math.random() * Math.min(8, max));
      prompt = `How many burglars? Count them!`; speak = `Count the burglars. How many?`;
      return { kind: 'math', subject: 'math', answer: String(ans), choices: countChoices(ans, ease), prompt, speak, count: ans, picture: 'count' };
    } else {
      a = 1 + Math.floor(Math.random() * Math.min(9, max)); b = 1 + Math.floor(Math.random() * Math.min(9, max - a + 1));
      if (a + b > max) b = Math.max(1, max - a);
      ans = a + b; prompt = `${a} + ${b} = ?`; speak = `What is ${a} plus ${b}?`;
    }
    const n = ease >= 2 ? 2 : 3;
    const set = new Set([ans]);
    while (set.size < n) set.add(Math.max(0, ans + pick([-3, -2, -1, 1, 2, 3])));
    return { kind: 'math', subject: 'math', answer: String(ans), choices: shuffle([...set].map(String)), prompt, speak };
  }

  function countChoices(ans, ease) {
    const n = ease >= 2 ? 2 : 3;
    const set = new Set([ans]);
    while (set.size < n) set.add(Math.max(1, ans + pick([-2, -1, 1, 2])));
    return shuffle([...set].map(String));
  }

  function logicQ(profile, ease) {
    const seq = [2, 4, 6, 8];
    const ans = 10;
    const choices = ease >= 2 ? ['10', '9'] : ['10', '9', '12'];
    return {
      kind: 'logic', subject: 'logic', answer: '10', choices: shuffle(choices),
      prompt: 'What comes next? 2, 4, 6, 8, …',
      speak: 'What number comes next? Two, four, six, eight...',
      picture: 'pattern',
    };
  }

  /* Forgiving tracing: sample the guide glyph and the user's ink. */
  const GLYPHS = {
    A: [[[0.2,0.9],[0.5,0.1],[0.8,0.9]], [[0.32,0.55],[0.68,0.55]]],
    B: [[[0.25,0.1],[0.25,0.9]], [[0.25,0.1],[0.7,0.22],[0.7,0.42],[0.25,0.5]], [[0.25,0.5],[0.75,0.62],[0.75,0.82],[0.25,0.9]]],
    C: [[[0.75,0.25],[0.45,0.12],[0.22,0.35],[0.22,0.65],[0.45,0.88],[0.75,0.75]]],
    D: [[[0.25,0.1],[0.25,0.9]], [[0.25,0.1],[0.72,0.28],[0.72,0.72],[0.25,0.9]]],
    E: [[[0.7,0.12],[0.28,0.12],[0.28,0.88],[0.7,0.88]], [[0.28,0.5],[0.62,0.5]]],
    F: [[[0.28,0.9],[0.28,0.12],[0.72,0.12]], [[0.28,0.48],[0.62,0.48]]],
    G: [[[0.75,0.28],[0.45,0.12],[0.22,0.35],[0.22,0.68],[0.48,0.88],[0.75,0.7],[0.75,0.52],[0.52,0.52]]],
    H: [[[0.25,0.1],[0.25,0.9]], [[0.75,0.1],[0.75,0.9]], [[0.25,0.5],[0.75,0.5]]],
    I: [[[0.5,0.12],[0.5,0.88]], [[0.32,0.12],[0.68,0.12]], [[0.32,0.88],[0.68,0.88]]],
    J: [[[0.62,0.12],[0.62,0.7],[0.45,0.88],[0.28,0.72]]],
    K: [[[0.28,0.1],[0.28,0.9]], [[0.72,0.12],[0.28,0.5],[0.74,0.9]]],
    L: [[[0.3,0.1],[0.3,0.88],[0.72,0.88]]],
    M: [[[0.18,0.9],[0.18,0.12],[0.5,0.55],[0.82,0.12],[0.82,0.9]]],
    N: [[[0.22,0.9],[0.22,0.12],[0.78,0.9],[0.78,0.12]]],
    O: [[[0.5,0.12],[0.22,0.35],[0.22,0.65],[0.5,0.88],[0.78,0.65],[0.78,0.35],[0.5,0.12]]],
    P: [[[0.28,0.9],[0.28,0.12],[0.7,0.22],[0.7,0.45],[0.28,0.52]]],
    Q: [[[0.5,0.12],[0.22,0.35],[0.22,0.65],[0.5,0.88],[0.78,0.65],[0.78,0.35],[0.5,0.12]], [[0.58,0.68],[0.8,0.9]]],
    R: [[[0.28,0.9],[0.28,0.12],[0.7,0.22],[0.7,0.45],[0.28,0.52]], [[0.4,0.52],[0.74,0.9]]],
    S: [[[0.72,0.22],[0.4,0.12],[0.25,0.3],[0.5,0.5],[0.75,0.68],[0.55,0.88],[0.25,0.78]]],
    T: [[[0.22,0.14],[0.78,0.14]], [[0.5,0.14],[0.5,0.9]]],
    U: [[[0.25,0.12],[0.25,0.65],[0.5,0.88],[0.75,0.65],[0.75,0.12]]],
    V: [[[0.2,0.12],[0.5,0.9],[0.8,0.12]]],
    W: [[[0.12,0.12],[0.3,0.9],[0.5,0.4],[0.7,0.9],[0.88,0.12]]],
    X: [[[0.22,0.12],[0.78,0.9]], [[0.78,0.12],[0.22,0.9]]],
    Y: [[[0.22,0.12],[0.5,0.5],[0.78,0.12]], [[0.5,0.5],[0.5,0.9]]],
    Z: [[[0.22,0.14],[0.78,0.14],[0.22,0.88],[0.78,0.88]]],
    0: [[[0.5,0.12],[0.25,0.35],[0.25,0.65],[0.5,0.88],[0.75,0.65],[0.75,0.35],[0.5,0.12]]],
    1: [[[0.35,0.28],[0.52,0.12],[0.52,0.88]], [[0.32,0.88],[0.7,0.88]]],
    2: [[[0.25,0.28],[0.5,0.12],[0.75,0.3],[0.25,0.88],[0.78,0.88]]],
    3: [[[0.28,0.18],[0.7,0.18],[0.45,0.48],[0.72,0.62],[0.5,0.88],[0.25,0.78]]],
    4: [[[0.62,0.88],[0.62,0.12],[0.22,0.62],[0.8,0.62]]],
    5: [[[0.72,0.14],[0.3,0.14],[0.28,0.48],[0.62,0.48],[0.75,0.68],[0.5,0.88],[0.25,0.78]]],
    6: [[[0.7,0.18],[0.35,0.28],[0.25,0.6],[0.45,0.88],[0.72,0.7],[0.55,0.5],[0.28,0.55]]],
    7: [[[0.22,0.14],[0.78,0.14],[0.4,0.9]]],
    8: [[[0.5,0.12],[0.28,0.28],[0.5,0.48],[0.72,0.28],[0.5,0.12]], [[0.5,0.48],[0.25,0.68],[0.5,0.9],[0.75,0.68],[0.5,0.48]]],
    9: [[[0.7,0.55],[0.45,0.5],[0.28,0.32],[0.5,0.12],[0.72,0.32],[0.62,0.88]]],
  };

  function samplePoly(strokes, n) {
    const pts = [];
    strokes.forEach(st => {
      for (let i = 0; i < st.length - 1; i++) {
        const a = st[i], b = st[i + 1];
        const steps = 8;
        for (let s = 0; s < steps; s++) {
          const t = s / steps;
          pts.push({ x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t });
        }
      }
    });
    return pts;
  }

  function scoreTrace(target, ink, w, h) {
    const chars = String(target).toUpperCase().split('');
    if (!ink.length) return 0;
    const cw = w / chars.length;
    let total = 0;
    chars.forEach((ch, ci) => {
      const g = GLYPHS[ch] || GLYPHS.O;
      const guide = samplePoly(g, 40).map(p => ({ x: ci * cw + p.x * cw, y: p.y * h }));
      let hit = 0;
      guide.forEach(gp => {
        let best = 1e9;
        ink.forEach(ip => { const d = Math.hypot(ip.x - gp.x, ip.y - gp.y); if (d < best) best = d; });
        if (best < Math.min(cw, h) * 0.22) hit++;
      });
      total += hit / Math.max(1, guide.length);
    });
    return total / chars.length;
  }

  function drawGuide(ctx, target, w, h) {
    const chars = String(target).toUpperCase().split('');
    const cw = w / chars.length;
    ctx.save();
    ctx.strokeStyle = 'rgba(240,165,0,.55)'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    chars.forEach((ch, ci) => {
      const g = GLYPHS[ch] || GLYPHS.O;
      g.forEach(st => {
        ctx.beginPath();
        st.forEach((p, i) => { const x = ci * cw + p[0] * cw, y = p[1] * h; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
        ctx.stroke();
      });
    });
    ctx.restore();
  }

  return { shouldAsk, makeChallenge, trapSelect, record, blankAnalytics, scoreTrace, drawGuide, levelOf, adapt, titleCase };
})();
