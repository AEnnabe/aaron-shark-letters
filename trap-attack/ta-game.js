/* Trap Attack! — game loop, screens, profiles, parent dashboard */
(() => {
  'use strict';
  const D = window.TA_DATA, A = window.TA_AUDIO, Art = window.TA_ART, E = window.TA_EDU;
  const KEY = 'trapAttack_v1';
  const cv = document.getElementById('cv');
  const ctx = cv.getContext('2d');
  const ui = document.getElementById('ui');
  const $ = (s, r) => (r || document).querySelector(s);

  let W = 0, H = 0, DPR = 1, t0 = performance.now(), last = t0;
  const flakes = [];
  const G = {
    screen: 'title', paused: false, profile: null, save: null,
    mode: 'story', level: 1, stage: 'explore', room: 'porch',
    placed: {}, coinsRun: 0, stars: 0, found: {},
    burglars: [], fx: [], prints: [], pathI: 0,
    pick: null, pendingPad: null, selectedTrap: null,
    waveT: 0, chains: 0, manuals: 0, scareNeed: 3, shots: [], plan: null,
    toast: '', toastT: 0, speakHint: '',
    sandbox: false, siblingTurn: 0, timeAcc: 0,
  };

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }

  function blankProfile(name) {
    return {
      id: 'p' + Date.now() + Math.floor(Math.random() * 99),
      name: name || 'Kid',
      hair: 'short', hairColor: '#3a2414', color: '#3a8ee6', costume: 'pjs', pet: 'none',
      coins: 40, stars: 0, unlockedLevel: 1, unlockedTraps: D.PLAYABLE.slice(0, 8),
      costumes: ['pjs'], decor: {}, collectibles: [], abilities: [],
      settings: { learnLevel: 1, reading: 1, math: 1, writing: 1, gameplay: 1, eduFreq: 2 },
      customWords: { spelling: [], reading: [], letters: [], math: [] },
      analytics: E.blankAnalytics(), adaptive: { streak: 0, miss: 0, ease: 0 },
      rounds: 0, best: {},
    };
  }
  function load() {
    try { G.save = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (_) { G.save = null; }
    if (!G.save || !Array.isArray(G.save.profiles)) G.save = { profiles: [blankProfile('Aaron')], active: null, muted: false, vol: 0.7, music: true };
    if (!G.save.profiles.length) G.save.profiles.push(blankProfile('Aaron'));
    G.save.profiles.forEach(p => {
      p.settings = Object.assign({ learnLevel: 1, reading: 1, math: 1, writing: 1, gameplay: 1, eduFreq: 2 }, p.settings || {});
      p.customWords = Object.assign({ spelling: [], reading: [], letters: [], math: [] }, p.customWords || {});
      p.analytics = p.analytics || E.blankAnalytics();
      p.unlockedTraps = p.unlockedTraps || D.PLAYABLE.slice(0, 8);
      p.decor = p.decor || {};
    });
    G.profile = G.save.profiles.find(p => p.id === G.save.active) || G.save.profiles[0];
    G.save.active = G.profile.id;
    A.setMuted(!!G.save.muted); A.setVol(G.save.vol == null ? 0.7 : G.save.vol);
  }
  function persist() {
    G.profile.analytics.timeMs = (G.profile.analytics.timeMs || 0) + G.timeAcc;
    G.timeAcc = 0;
    try { localStorage.setItem(KEY, JSON.stringify(G.save)); } catch (_) {}
  }

  function resize() {
    DPR = Math.min(2, window.devicePixelRatio || 1);
    W = innerWidth; H = innerHeight;
    cv.width = Math.floor(W * DPR); cv.height = Math.floor(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  addEventListener('resize', resize); resize();
  for (let i = 0; i < 70; i++) flakes.push({ x: Math.random() * 1200, y: Math.random() * 800, r: 1 + Math.random() * 2.4, v: 18 + Math.random() * 30 });

  function toast(msg, speak) {
    G.toast = msg; G.toastT = 2.4;
    if (speak) A.speak(speak);
  }

  function levelDef() { return D.LEVELS[clamp(G.level, 1, 10) - 1]; }
  function roomsNow() { return G.sandbox ? D.HOUSE : levelDef().rooms; }
  function pathNow() { return G.sandbox ? ['porch', 'living', 'kitchen', 'stairs'] : (levelDef().path || levelDef().rooms); }
  function padCount() { return W < 560 ? 2 : 3; }
  function padsFor(room) {
    if (G.stage === 'prepare' && Art.battleLayout) {
      return Art.battleLayout(W, H, roomsNow(), pathNow(), padCount()).pads.filter(p => p.room === room);
    }
    const n = padCount();
    const pads = [];
    const py = 0.74 * H;
    const start = W < 520 ? 0.18 : 0.28;
    const step = W < 520 ? 0.22 : 0.16;
    for (let i = 0; i < n; i++) pads.push({ id: room + '_' + i, room, x: W * (start + i * step), y: py, i });
    return pads;
  }
  function roomPadPos(pl) {
    const n = padCount();
    const i = +(String(pl.pad).split('_').pop()) || 0;
    const start = W < 520 ? 0.18 : 0.28;
    const step = W < 520 ? 0.22 : 0.16;
    return { x: W * (start + Math.min(i, n - 1) * step), y: 0.74 * H };
  }
  function allPads() { return roomsNow().flatMap(padsFor); }

  function burglarDef(id) { return D.BURGLARS.find(b => b.id === id) || D.BURGLARS[0]; }

  /* ---------- UI helpers ---------- */
  function clearUI() { ui.innerHTML = ''; }
  function el(html) { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstElementChild; }
  function on(node, ev, fn) { node.addEventListener(ev, fn); }

  function hudBar(extra) {
    const p = G.profile;
    return `<div class="hud hit">
      <button class="iconbtn" id="btnPause" aria-label="Pause">⏸</button>
      <div class="chip">⭐ ${p.stars}</div>
      <div class="chip">🪙 ${p.coins}</div>
      <div class="chip">${p.name}</div>
      <span class="sp"></span>
      <button class="iconbtn" id="btnMute" aria-label="Sound">${A.isMuted() ? '🔇' : '🔊'}</button>
      <button class="iconbtn" id="btnFull" aria-label="Full screen">⛶</button>
      ${extra || ''}
    </div>`;
  }
  function bindHud() {
    const p = $('#btnPause'); if (p) on(p, 'click', () => { A.sfx.tap(); togglePause(); });
    const m = $('#btnMute'); if (m) on(m, 'click', () => { A.unlock(); G.save.muted = !G.save.muted; A.setMuted(G.save.muted); persist(); render(); });
    const f = $('#btnFull'); if (f) on(f, 'click', () => { const d = document.documentElement; if (!document.fullscreenElement) d.requestFullscreen && d.requestFullscreen().catch(() => {}); else document.exitFullscreen && document.exitFullscreen(); });
  }

  function togglePause() {
    G.paused = !G.paused;
    render();
  }

  /* ---------- screens ---------- */
  function render() {
    clearUI();
    if (G.screen === 'title') return screenTitle();
    if (G.screen === 'profiles') return screenProfiles();
    if (G.screen === 'customize') return screenCustomize();
    if (G.screen === 'modes') return screenModes();
    if (G.screen === 'levels') return screenLevels();
    if (G.screen === 'shop') return screenShop();
    if (G.screen === 'parentgate') return screenParentGate();
    if (G.screen === 'parent') return screenParent();
    if (G.screen === 'play') return screenPlay();
    if (G.screen === 'win') return screenWin();
  }

  function screenTitle() {
    ui.appendChild(el(`<div class="panel solid hit">
      <h1>Trap <span class="bang">Attack!</span></h1>
      <p class="sub">Defend the Christmas house with silly cartoon traps.</p>
      <div class="row">
        <button class="btn g wide" id="goPlay">▶ Play</button>
        <button class="btn b" id="goWho">👧 Profiles</button>
        <button class="btn p" id="goLook">🎨 Dress Up</button>
      </div>
      <div class="row" style="margin-top:12px">
        <button class="btn ghost" id="goParent">Parent Dashboard</button>
        <a class="btn ghost" href="../index.html" style="text-decoration:none;display:inline-flex;align-items:center">🏠 Home Games</a>
      </div>
      <p class="sub">Original characters. Harmless slapstick. No ads.</p>
    </div>`));
    on($('#goPlay'), 'click', () => { A.unlock(); A.sfx.tap(); A.startMusic('xmas'); G.screen = 'modes'; A.speak('Pick a way to play!'); render(); });
    on($('#goWho'), 'click', () => { A.unlock(); G.screen = 'profiles'; render(); });
    on($('#goLook'), 'click', () => { A.unlock(); G.screen = 'customize'; render(); });
    on($('#goParent'), 'click', () => { G.screen = 'parentgate'; render(); });
  }

  function screenProfiles() {
    const cards = G.save.profiles.map(p => `<button class="card" data-id="${p.id}"><span class="ico">🧒</span>${p.name}<small>Level ${p.unlockedLevel} · ${p.coins} coins</small></button>`).join('');
    ui.appendChild(el(`<div class="panel solid hit"><h2>Who is playing?</h2>
      <div class="grid two">${cards}</div>
      <div class="row" style="margin-top:14px">
        <button class="btn g" id="addP">＋ New kid</button>
        <button class="btn ghost" id="backT">Back</button>
      </div></div>`));
    ui.querySelectorAll('[data-id]').forEach(b => on(b, 'click', () => {
      G.profile = G.save.profiles.find(p => p.id === b.dataset.id); G.save.active = G.profile.id; persist();
      A.speak('Hi ' + G.profile.name + '!'); G.screen = 'title'; render();
    }));
    on($('#addP'), 'click', () => {
      const name = 'Kid ' + (G.save.profiles.length + 1);
      const p = blankProfile(name); G.save.profiles.push(p); G.profile = p; G.save.active = p.id; persist();
      G.screen = 'customize'; render();
    });
    on($('#backT'), 'click', () => { G.screen = 'title'; render(); });
  }

  function screenCustomize() {
    const p = G.profile;
    ui.appendChild(el(`<div class="panel solid hit"><h2>Dress up ${p.name}</h2>
      <div class="form">
        <label>Name <input id="nm" maxlength="12" value="${p.name.replace(/"/g, '')}"></label>
        <label>Hair <select id="hair">${D.HAIRS.map(h => `<option ${p.hair === h ? 'selected' : ''}>${h}</option>`).join('')}</select></label>
        <label>Costume <select id="cos">${D.COSTUMES.filter(c => p.costumes.indexOf(c.id) >= 0 || c.unlock <= p.unlockedLevel).map(c => `<option value="${c.id}" ${p.costume === c.id ? 'selected' : ''}>${c.name}</option>`).join('')}</select></label>
        <label>Pet <select id="pet">${D.PETS.map(x => `<option value="${x.id}" ${p.pet === x.id ? 'selected' : ''}>${x.name}</option>`).join('')}</select></label>
        <div class="row" id="cols">${D.COLORS.map(c => `<button class="swatch" data-c="${c}" style="background:${c}"></button>`).join('')}</div>
      </div>
      <div class="row" style="margin-top:12px"><button class="btn g" id="saveC">Save</button><button class="btn ghost" id="backT">Back</button></div>
    </div>`));
    ui.querySelectorAll('.swatch').forEach(b => on(b, 'click', () => { p.color = b.dataset.c; }));
    on($('#saveC'), 'click', () => {
      p.name = ($('#nm').value || 'Kid').slice(0, 12);
      p.hair = $('#hair').value; p.costume = $('#cos').value; p.pet = $('#pet').value;
      persist(); A.speak('Looking sharp, ' + p.name + '!'); G.screen = 'title'; render();
    });
    on($('#backT'), 'click', () => { G.screen = 'title'; render(); });
  }

  function screenModes() {
    ui.appendChild(el(`<div class="panel solid hit"><h2>Pick a game</h2>
      <div class="grid modes">
        <button class="card" data-m="story"><span class="ico">🎄</span>Story<small>10 Christmas levels</small></button>
        <button class="card" data-m="sandbox"><span class="ico">🧪</span>Sandbox<small>All traps, no quizzes</small></button>
        <button class="card" data-m="shop"><span class="ico">🎁</span>Rewards<small>Costumes and decor</small></button>
        <button class="card soon" data-m="soon"><span class="ico">🏰</span>More worlds<small>Coming soon</small></button>
      </div>
      <div class="row" style="margin-top:14px"><button class="btn ghost" id="backT">Back</button></div>
    </div>`));
    ui.querySelectorAll('[data-m]').forEach(b => on(b, 'click', () => {
      A.sfx.tap();
      if (b.dataset.m === 'soon') { toast('The mansion, toy store, and more are coming soon!', 'More worlds are coming soon!'); return; }
      if (b.dataset.m === 'shop') { G.screen = 'shop'; render(); return; }
      G.mode = b.dataset.m; G.sandbox = G.mode === 'sandbox';
      if (G.sandbox) { startRound(1); }
      else { G.screen = 'levels'; A.speak('Pick a level!'); render(); }
    }));
    on($('#backT'), 'click', () => { G.screen = 'title'; render(); });
  }

  function screenLevels() {
    const cards = D.LEVELS.map(lv => {
      const lock = lv.id > G.profile.unlockedLevel;
      return `<button class="card ${lock ? 'lock' : ''}" data-lv="${lv.id}"><span class="ico">${lock ? '🔒' : '⭐'}</span>${lv.id}. ${lv.name}<small>${lock ? 'Keep playing!' : lv.rooms.length + ' rooms'}</small></button>`;
    }).join('');
    ui.appendChild(el(`<div class="panel solid hit"><h2>Christmas House</h2><p class="sub">${D.STORIES[1]}</p>
      <div class="grid worlds">${cards}</div>
      <div class="row" style="margin-top:12px"><button class="btn ghost" id="backT">Back</button></div></div>`));
    ui.querySelectorAll('[data-lv]').forEach(b => on(b, 'click', () => {
      const n = +b.dataset.lv; if (n > G.profile.unlockedLevel) { A.speak('That level is still locked. You can do it!'); return; }
      startRound(n);
    }));
    on($('#backT'), 'click', () => { G.screen = 'modes'; render(); });
  }

  function screenShop() {
    const p = G.profile;
    ui.appendChild(el(`<div class="panel solid hit"><h2>Reward shop</h2><p class="sub">Coins: ${p.coins}</p>
      <div class="grid two">
        ${D.DECOR.map(d => `<button class="card" data-d="${d.id}"><span class="ico">🎀</span>${d.name}<small>${p.decor[d.id] ? 'Owned' : d.cost + ' coins'}</small></button>`).join('')}
        ${D.COSTUMES.map(c => `<button class="card" data-c="${c.id}"><span class="ico">👕</span>${c.name}<small>${p.costumes.indexOf(c.id) >= 0 ? 'Owned' : 'Play more!'}</small></button>`).join('')}
      </div>
      <p class="sub">Collectibles: ${(p.collectibles || []).join(', ') || 'Explore rooms to find silly treasures!'}</p>
      <div class="row"><button class="btn ghost" id="backT">Back</button></div></div>`));
    ui.querySelectorAll('[data-d]').forEach(b => on(b, 'click', () => {
      const d = D.DECOR.find(x => x.id === b.dataset.d);
      if (p.decor[d.id]) return;
      if (p.coins < d.cost) { A.speak('You need more coins. Go trap some giggles!'); return; }
      p.coins -= d.cost; p.decor[d.id] = true; persist(); A.sfx.coin(); render();
    }));
    on($('#backT'), 'click', () => { G.screen = 'modes'; render(); });
  }

  function screenParentGate() {
    const a = 7 + Math.floor(Math.random() * 8), b = 6 + Math.floor(Math.random() * 7);
    G._gate = a + b;
    ui.appendChild(el(`<div class="panel solid hit"><h2>Parent check</h2>
      <p class="sub">Grown-ups only. What is ${a} + ${b}?</p>
      <div class="form"><input id="gate" inputmode="numeric" placeholder="Answer"></div>
      <div class="row" style="margin-top:12px"><button class="btn g" id="gateGo">Open</button><button class="btn ghost" id="backT">Back</button></div>
      <p class="sub">Or press and hold the button for 3 seconds.</p>
      <button class="btn b" id="hold">Hold to open</button>
    </div>`));
    on($('#gateGo'), 'click', () => { if (+$('#gate').value === G._gate) { G.screen = 'parent'; render(); } else toast('Ask a grown-up!'); });
    let ht = 0;
    const hold = $('#hold');
    on(hold, 'pointerdown', () => { ht = setTimeout(() => { G.screen = 'parent'; render(); }, 3000); });
    on(hold, 'pointerup', () => clearTimeout(ht));
    on(hold, 'pointerleave', () => clearTimeout(ht));
    on($('#backT'), 'click', () => { G.screen = 'title'; render(); });
  }

  function screenParent() {
    const p = G.profile;
    const an = p.analytics;
    const pct = b => b && b.asked ? Math.round(100 * b.correct / b.asked) : 0;
    const subj = ['letters', 'words', 'spelling', 'writing', 'math', 'logic'];
    ui.appendChild(el(`<div class="panel solid hit"><h2>Parent Dashboard</h2>
      <p class="sub">Private. Children never see scores or comparisons.</p>
      <div class="form">
        <label>Child <select id="who">${G.save.profiles.map(x => `<option value="${x.id}" ${x.id === p.id ? 'selected' : ''}>${x.name}</option>`).join('')}</select></label>
        <label>Learning level <select id="learn">${D.LEARN.map(l => `<option value="${l.id}" ${p.settings.learnLevel == l.id ? 'selected' : ''}>${l.name} (${l.ages})</option>`).join('')}</select></label>
        <label>Reading <input id="reading" type="range" min="1" max="5" value="${p.settings.reading}"></label>
        <label>Math <input id="math" type="range" min="1" max="5" value="${p.settings.math}"></label>
        <label>Writing <input id="writing" type="range" min="1" max="5" value="${p.settings.writing}"></label>
        <label>Gameplay <input id="gameplay" type="range" min="1" max="5" value="${p.settings.gameplay}"></label>
        <label>Learning frequency <input id="freq" type="range" min="0" max="3" value="${p.settings.eduFreq}"></label>
        <label>Sound volume <input id="vol" class="vol" type="range" min="0" max="1" step="0.05" value="${G.save.vol}"></label>
        <label>Custom spelling words <textarea id="spell" rows="2" placeholder="cookie, star, trap">${(p.customWords.spelling || []).join(', ')}</textarea></label>
        <label>Custom letters <input id="lets" value="${(p.customWords.letters || []).join(', ')}" placeholder="B, P, S"></label>
        <label>Custom vocabulary <textarea id="vocab" rows="2">${(p.customWords.reading || []).join(', ')}</textarea></label>
        <label>Custom math (one per line: prompt = answer) <textarea id="cmath" rows="3" placeholder="3 x 4 = ? = 12">${(p.customWords.math || []).map(m => (m.prompt || '') + ' = ' + m.answer).join('\n')}</textarea></label>
      </div>
      <div class="dash" style="margin-top:12px">
        ${subj.map(s => `<div class="stat"><b>${s}</b> · ${an[s] ? an[s].correct : 0}/${an[s] ? an[s].asked : 0} · ${pct(an[s])}%<div class="bar"><i style="width:${pct(an[s])}%"></i></div></div>`).join('')}
        <div class="stat">Time played: ${Math.round((an.timeMs || 0) / 60000)} min · Sessions: ${an.sessions || 0}</div>
        <div class="stat">Practice ideas: ${practiceHint(an)}</div>
      </div>
      <div class="row" style="margin-top:12px"><button class="btn g" id="savePar">Save</button><button class="btn ghost" id="backT">Close</button></div>
    </div>`));
    on($('#who'), 'change', () => { G.profile = G.save.profiles.find(x => x.id === $('#who').value); G.save.active = G.profile.id; persist(); render(); });
    on($('#vol'), 'input', () => { G.save.vol = +$('#vol').value; A.setVol(G.save.vol); });
    on($('#savePar'), 'click', () => {
      p.settings.learnLevel = +$('#learn').value;
      p.settings.reading = +$('#reading').value; p.settings.math = +$('#math').value;
      p.settings.writing = +$('#writing').value; p.settings.gameplay = +$('#gameplay').value;
      p.settings.eduFreq = +$('#freq').value;
      p.customWords.spelling = $('#spell').value.split(/[,\n]/).map(s => s.trim()).filter(Boolean);
      p.customWords.letters = $('#lets').value.split(/[,\s]/).map(s => s.trim()).filter(Boolean);
      p.customWords.reading = $('#vocab').value.split(/[,\n]/).map(s => s.trim()).filter(Boolean);
      p.customWords.math = $('#cmath').value.split('\n').map(line => {
        const i = line.lastIndexOf('='); if (i < 0) return null;
        return { prompt: line.slice(0, i).trim(), answer: line.slice(i + 1).trim() };
      }).filter(Boolean);
      persist(); toast('Saved for ' + p.name); render();
    });
    on($('#backT'), 'click', () => { persist(); G.screen = 'title'; render(); });
  }
  function practiceHint(an) {
    const weak = ['letters', 'words', 'spelling', 'writing', 'math'].filter(s => an[s] && an[s].asked >= 3 && an[s].correct / an[s].asked < 0.6);
    return weak.length ? weak.join(', ') : 'Looking steady. Keep the giggles going.';
  }

  function startRound(n) {
    A.unlock(); A.startMusic('xmas');
    G.level = n; G.screen = 'play'; G.paused = false; G.stage = 'explore';
    G.room = roomsNow()[0]; G.placed = {}; G.found = {}; G.fx = []; G.prints = []; G.shots = [];
    G.burglars = []; G.pick = null; G.selectedTrap = null; G.chains = 0; G.manuals = 0;
    G.profile.rounds = (G.profile.rounds || 0) + 1;
    G.profile.analytics.sessions = (G.profile.analytics.sessions || 0) + 1;
    persist();
    const story = G.sandbox ? 'Sandbox! Place any trap and watch the chaos.' : levelDef().story;
    A.speak(story);
    toast(G.sandbox ? 'Sandbox mode' : ('Level ' + n + ': ' + levelDef().name), story);
    render();
  }

  function screenPlay() {
    const rooms = roomsNow();
    ui.insertAdjacentHTML('beforeend', hudBar());
    ui.insertAdjacentHTML('beforeend', `<div class="stagebar">${stageLabel()}</div>`);
    if (G.stage !== 'prepare') ui.insertAdjacentHTML('beforeend', `<div class="rooms hit">${rooms.map(r => `<button data-r="${r}" class="${G.room === r ? 'on' : ''}" title="${D.ROOMS[r].name}">${D.ROOMS[r].icon}</button>`).join('')}</div>`);
    if (G.stage === 'explore') {
      ui.insertAdjacentHTML('beforeend', `<div class="row hit" style="position:absolute;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 12px)"><button class="btn g" id="toPrep">Set traps ▶</button></div>`);
      on($('#toPrep'), 'click', () => { G.stage = 'prepare'; A.speak('This is the battle plan! Pick a trap, then tap a circled spot!'); render(); });
    }
    if (G.stage === 'prepare') {
      const traps = availableTraps();
      ui.insertAdjacentHTML('beforeend', `<div class="tray hit" id="tray">${traps.map(t => `<button class="trapbtn ${G.selectedTrap === t.id ? 'sel' : ''}" data-t="${t.id}"><span class="pic"></span>${trayLabel(t)}</button>`).join('')}</div>`);
      ui.querySelectorAll('.trapbtn').forEach(b => {
        const t = D.TRAPS.find(x => x.id === b.dataset.t);
        b.querySelector('.pic').appendChild(Art.iconCanvas(t.id, 112));
        on(b, 'click', () => chooseTrap(t));
      });
      ui.insertAdjacentHTML('beforeend', `<div class="row hit" style="position:absolute;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 112px);z-index:5"><button class="btn p" id="goWave">Burglars incoming!</button></div>`);
      on($('#goWave'), 'click', startWave);
    }
    if (G.stage === 'wave') {
      const live = G.burglars.filter(b => !b.gone);
      if (live.length) {
        ui.insertAdjacentHTML('beforeend', `<div class="couragehud hit">${live.map(b => {
          const m = Art.courageMood(b.courage);
          return `<div class="cbar"><b>${m.face} ${b.name}</b><span>Courage</span><i style="width:${Math.max(4, b.courage)}%;background:${m.col}"></i><em>${Math.round(b.courage)}</em></div>`;
        }).join('')}</div>`);
      }
      const mans = Object.values(G.placed).filter(p => {
        const tr = D.TRAPS.find(x => x.id === p.trap); return tr && tr.manual && !p.used && p.room === G.room;
      });
      if (mans.length) {
        ui.insertAdjacentHTML('beforeend', `<div class="manuals hit">${mans.map(p => `<button data-pad="${p.pad}">TAP ${D.TRAPS.find(t => t.id === p.trap).name.split(' ')[0]}!</button>`).join('')}</div>`);
        ui.querySelectorAll('[data-pad]').forEach(b => on(b, 'click', () => firePad(b.dataset.pad, true)));
      }
    }
    if (G.pick) { const roomsEl = ui.querySelector('.rooms'); if (roomsEl) roomsEl.style.display = 'none'; drawPicker(); }
    if (G.paused) {
      ui.insertAdjacentHTML('beforeend', `<div class="pause hit"><div class="sheet"><h3>Paused</h3>
        <div class="row"><button class="btn g" id="resume">Resume</button><button class="btn b" id="quit">Menu</button></div>
        <label class="sub" style="color:#2a1840">Music <input id="mvol" type="range" min="0" max="1" step="0.05" value="${G.save.vol}"></label>
      </div></div>`);
      on($('#resume'), 'click', () => { G.paused = false; render(); });
      on($('#quit'), 'click', () => { persist(); G.screen = 'modes'; G.paused = false; render(); });
      on($('#mvol'), 'input', () => { G.save.vol = +$('#mvol').value; A.setVol(G.save.vol); persist(); });
    }
    if (G.toastT > 0) ui.insertAdjacentHTML('beforeend', `<div class="toast">${G.toast}</div>`);
    bindHud();
    ui.querySelectorAll('[data-r]').forEach(b => on(b, 'click', () => { G.room = b.dataset.r; A.sfx.door(); render(); }));
  }

  function stageLabel() {
    return G.stage === 'explore' ? '1 · Explore the house' : G.stage === 'prepare' ? '2 · Battle Plan' : G.stage === 'wave' ? '3 · Here they come!' : '4 · Celebrate!';
  }
  function trayLabel(t) {
    if (G.sandbox) return t.name.split(' ')[0];
    const lv = E.levelOf(G.profile, 'reading');
    if (lv <= 1) return '';
    if (lv === 2) return t.letter;
    return E.titleCase(t.word);
  }
  function availableTraps() {
    if (G.sandbox) return D.TRAPS.filter(t => t.playable);
    const allow = levelDef().traps;
    return D.TRAPS.filter(t => t.playable && allow.indexOf(t.id) >= 0 && (G.profile.unlockedTraps.indexOf(t.id) >= 0 || G.level <= 2));
  }

  function chooseTrap(trap) {
    A.sfx.tap();
    G.selectedTrap = trap.id;
    const edu = !G.sandbox && E.shouldAsk(G.profile, G.mode);
    if (!edu) { toast('Tap a glowing spot to place ' + trap.name); render(); return; }
    const others = availableTraps();
    G.pick = E.trapSelect(G.profile, trap, others);
    G.pick._trap = trap;
    A.speak(G.pick.speak);
    render();
  }

  function drawPicker() {
    const q = G.pick;
    let body = '';
    if (q.kind === 'pick') {
      body = `<div class="pickrow">${q.options.map(o => `<button class="pickopt" data-ans="${o.id}">
        ${o.pic ? `<span class="pico" data-pic="${o.pic}"></span>` : ''}
        ${o.letter ? `<span class="let">${o.letter}</span>` : ''}
        ${o.word ? `<span class="wd">${o.label}</span>` : ''}
      </button>`).join('')}</div>`;
    } else if (q.kind === 'spelling') {
      body = `<div class="wd" style="text-align:center;font-size:28px;letter-spacing:4px">${q.mask.join(' ')}</div>
        <div class="letters">${q.letters.map(L => `<button data-let="${L}">${L}</button>`).join('')}</div>`;
    } else if (q.kind === 'math') {
      body = `${q.formula ? `<div class="wd" style="text-align:center;font-size:26px">${q.formula}</div>` : ''}
        <div class="choices">${q.choices.map(c => `<button data-ans="${c}">${c}</button>`).join('')}</div>`;
    } else if (q.kind === 'writing') {
      body = `<canvas class="trace" id="trace"></canvas><div class="row"><button class="btn g" id="traceOk">Done</button></div>`;
    }
    ui.insertAdjacentHTML('beforeend', `<div class="picker hit"><h3>${q.prompt}</h3>
      <div class="row"><button class="iconbtn" id="sayQ" aria-label="Read aloud">🔊</button>
      ${E.adapt(G.profile).ease >= 1 ? '<span>Hint: look and try again!</span>' : ''}</div>
      ${body}</div>`);
    ui.querySelectorAll('[data-pic]').forEach(sp => sp.appendChild(Art.iconCanvas(sp.dataset.pic, 96)));
    on($('#sayQ'), 'click', () => A.speak(q.speak));
    ui.querySelectorAll('[data-ans]').forEach(b => on(b, 'click', () => answerPick(b.dataset.ans)));
    ui.querySelectorAll('[data-let]').forEach(b => on(b, 'click', () => spellTap(b.dataset.let)));
    if (q.kind === 'writing') setupTrace();
  }

  function answerPick(val) {
    const q = G.pick; const ok = String(val) === String(q.answer);
    E.record(G.profile, q.subject, ok, q.trapId);
    persist();
    if (ok) {
      A.sfx.star(); A.speak('Yes! Place the trap!');
      G.selectedTrap = q.trapId; G.pick = null; toast('Now tap a glowing spot!');
    } else {
      A.speak('Almost! Try again. You can do it!');
      const ad = E.adapt(G.profile); ad.ease = Math.min(2, (ad.ease || 0) + 1);
      G.pick = E.trapSelect(G.profile, q._trap, availableTraps()); G.pick._trap = q._trap;
    }
    render();
  }
  function spellTap(L) {
    const q = G.pick;
    const i = q.mask.indexOf('_');
    if (i < 0) return;
    if (q.missing.indexOf(L) >= 0 && q.word[i] === L) {
      q.mask[i] = L; A.sfx.tap();
      if (q.mask.indexOf('_') < 0) answerPick(q.word);
      else render();
    } else {
      A.speak('Try another letter!');
      E.record(G.profile, 'spelling', false, q.word); persist(); render();
    }
  }
  function setupTrace() {
    const c = $('#trace'); if (!c) return;
    const r = c.getBoundingClientRect(); c.width = r.width * DPR; c.height = r.height * DPR;
    const g = c.getContext('2d'); g.setTransform(DPR, 0, 0, DPR, 0, 0);
    const ink = [];
    const redraw = () => {
      g.clearRect(0, 0, r.width, r.height);
      E.drawGuide(g, G.pick.answer, r.width, r.height);
      g.strokeStyle = '#e23b3b'; g.lineWidth = 8; g.lineCap = 'round';
      g.beginPath(); ink.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); g.stroke();
    };
    redraw();
    let down = false;
    const pos = e => { const b = c.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
    c.addEventListener('pointerdown', e => { down = true; ink.push(pos(e)); redraw(); });
    c.addEventListener('pointermove', e => { if (!down) return; ink.push(pos(e)); redraw(); });
    c.addEventListener('pointerup', () => { down = false; });
    on($('#traceOk'), 'click', () => {
      const score = E.scoreTrace(G.pick.answer, ink, r.width, r.height);
      const ok = score >= (G.pick.forgive || 0.45);
      E.record(G.profile, 'writing', ok, G.pick.answer); persist();
      if (ok) {
        E.record(G.profile, 'writing', true, G.pick.answer); persist();
        A.sfx.star(); A.speak('Yes! Place the trap!');
        G.selectedTrap = G.pick.trapId; G.pick = null; toast('Now tap a glowing spot!'); render();
      } else { A.speak('Nice try! Trace it one more time.'); E.record(G.profile, 'writing', false, G.pick.answer); ink.length = 0; redraw(); }
    });
  }

  function startWave() {
    if (!Object.keys(G.placed).length && !G.sandbox) { A.speak('Place at least one trap first!'); toast('Place a trap on a glowing spot.'); return; }
    G.stage = 'wave'; G.waveT = 0; G.pathI = 0; G.shots = []; G.toastT = 0;
    Object.values(G.placed).forEach(pl => { const p = roomPadPos(pl); pl.x = p.x; pl.y = p.y; pl.fireT = 0; });
    G.room = pathNow()[0];
    const ids = G.sandbox ? ['wobble', 'noodle'] : levelDef().burglars;
    const spd = (G.sandbox ? 0.8 : levelDef().speed) * (0.85 + 0.08 * (G.profile.settings.gameplay || 1));
    G.burglars = ids.map((id, i) => {
      const d = burglarDef(id);
      return {
        id, name: d.name, skin: d.skin, suit: d.suit, hat: d.hat, accent: d.accent, voice: d.voice,
        x: 78 - i * 64, y: 0.72 * H, vx: 70 * spd, vy: 0, scare: 0, courage: 100, state: 'walk',
        roomI: 0, mood: 'sneak', phase: i, say: '', sayT: 0, hit: {}, scale: Math.min(W, H) / 420,
        loot: false, gone: false, spin: 0, bubble: false, react: '', reactT: 0, meterShake: 0,
      };
    });
    A.speak(ids.length > 1 ? 'Wobble and Noodle are here! Tap the traps!' : 'Wobble is tiptoeing in!');
    sayBurglar(G.burglars[0], G.burglars[0].id === 'wobble' ? 'Shh. Cookies this way.' : 'I am a professional sneaker.');
    render();
  }

  function sayBurglar(b, text) {
    b.say = text; b.sayT = 2.2;
    A.speak(text, { pitch: b.voice, rate: 1.05 });
  }

  function firePad(padId, manual) {
    const pl = G.placed[padId]; if (!pl || pl.used) return;
    const trap = D.TRAPS.find(t => t.id === pl.trap); if (!trap) return;
    pl.used = true; pl.fireT = 0.01; if (manual) G.manuals++;
    const pos = roomPadPos(pl);
    pl.x = pos.x; pl.y = pos.y;
    A.playTrap(trap.id);
    burst(pl.x, pl.y, trap.color, 18);
    G.shots.push({ id: trap.id, x: pl.x, y: pl.y - 10, vx: 160, vy: -180, life: 0.7, s: Math.min(W, H) / 420 });
    G.burglars.forEach(b => {
      if (b.gone || b.roomI !== pathNow().indexOf(pl.room)) return;
      if (Math.abs(b.x - pl.x) < 120 || manual) hitBurglar(b, trap, pl);
    });
    render();
  }

  function hitBurglar(b, trap, pl) {
    if (b.hit[trap.id] && trap.effect !== 'launch') return;
    b.hit[trap.id] = true;
    const drain = trap.courage || 22;
    b.courage = Math.max(0, (b.courage == null ? 100 : b.courage) - drain);
    b.meterShake = 0.45;
    b.mood = 'hit';
    b.react = trap.react || 'flail';
    b.reactT = 0;
    G.fx.push({ x: Math.max(70, Math.min(W - 70, b.x)), y: b.y - 130, vx: 0, vy: -28, r: 16, life: 1.2, color: '#e23b3b', kind: 'call', text: '-' + drain + ' Courage!' });
    const lines = D.REACTIONS[trap.id] || ['Yikes!', 'Not the face!', 'I regret this plan!'];
    sayBurglar(b, pick(lines));
    if (trap.id === 'feather') { b.feathers = true; }
    if (trap.id === 'bubble') { b.bubble = true; b.vy = -50; b.state = 'float'; }
    if (trap.id === 'spaghetti') { b.spaghetti = true; }
    if (trap.id === 'slime' || trap.id === 'banana' || trap.id === 'whoopee') { b.slime = trap.id === 'slime' || b.slime; G.prints.push({ x: b.x, y: b.y + 30, life: 6 }); }
    if (trap.id === 'paint') b.paint = pick(['#ff5d8f', '#4dc4ff', '#ffd84d', '#5fd36a']);
    if (trap.id === 'pie') b.cream = true;
    if (b.react === 'slip' || b.react === 'splat' || b.react === 'flail' || b.react === 'chicken' || b.react === 'pasta' || b.react === 'jump' || b.react === 'boo') {
      b.vx *= 0.15; b.state = 'daze';
    }
    if (b.react === 'launch') {
      b.vy = -260; b.vx = -160; b.state = 'air'; b.spin = 0; G.chains++;
    }
    if (b.courage <= 0) {
      b.courage = 0; b.state = 'flee'; b.vx = -170; b.react = ''; b.faceLeft = true;
      sayBurglar(b, pick(D.REACTIONS.retreat));
    }
    if (G.burglars.filter(x => !x.gone).length > 1 && Math.random() < 0.35) {
      const other = G.burglars.find(x => x !== b && !x.gone);
      if (other) sayBurglar(other, pick(D.REACTIONS.argue));
    }
    burst(b.x, b.y, trap.color, 10);
  }

  function burst(x, y, color, n) {
    for (let i = 0; i < n; i++) G.fx.push({ x, y, vx: (Math.random() - 0.5) * 220, vy: -Math.random() * 180, r: 3 + Math.random() * 4, life: 1, color, kind: Math.random() < 0.3 ? 'confetti' : 'dot' });
  }

  function screenWin() {
    const stars = G.stars;
    ui.appendChild(el(`<div class="panel solid hit"><h1>You did it!</h1>
      <p class="sub">${'⭐'.repeat(stars)}  ·  +${G.coinsRun} coins</p>
      <p class="sub">The house is safe. The burglars are covered in giggles.</p>
      <div class="row">
        <button class="btn g" id="again">Play again</button>
        <button class="btn b" id="next">${G.sandbox ? 'Sandbox again' : 'Next level'}</button>
        <button class="btn ghost" id="menu">Menu</button>
      </div></div>`));
    on($('#again'), 'click', () => startRound(G.level));
    on($('#next'), 'click', () => {
      if (G.sandbox) return startRound(1);
      const n = Math.min(10, G.level + 1); startRound(n);
    });
    on($('#menu'), 'click', () => { G.screen = 'modes'; render(); });
  }

  function finishWave(won) {
    const p = G.profile;
    G.stars = won ? (G.chains >= 2 ? 3 : 2) : 1;
    G.coinsRun = 12 + G.stars * 6 + G.chains * 3 + (p.abilities.indexOf('double') >= 0 ? 10 : 0);
    p.coins += G.coinsRun; p.stars += G.stars;
    if (!G.sandbox && won && G.level >= p.unlockedLevel) p.unlockedLevel = Math.min(10, G.level + 1);
    const nextTrap = D.PLAYABLE.find(id => p.unlockedTraps.indexOf(id) < 0);
    if (nextTrap && won) p.unlockedTraps.push(nextTrap);
    if (won && G.level >= 2 && p.costumes.indexOf('hero') < 0) p.costumes.push('hero');
    if (won && G.level >= 5 && p.costumes.indexOf('elf') < 0) p.costumes.push('elf');
    persist();
    A.sfx.win(); A.speak(won ? 'Hooray! The house is safe!' : 'Good try! Want to set new traps?');
    for (let i = 0; i < 40; i++) G.fx.push({ x: Math.random() * W, y: -10, vx: 0, vy: 80 + Math.random() * 80, r: 6, life: 1.4, color: pick(['#ffd84d', '#ff5d8f', '#4dc4ff']), kind: 'confetti' });
    G.screen = 'win'; render();
  }

  /* ---------- pointer: explore + place ---------- */
  function canvasPos(e) { return { x: e.clientX, y: e.clientY }; }
  cv.addEventListener('pointerdown', e => {
    if (G.screen !== 'play' || G.paused || G.pick) return;
    A.unlock();
    const p = canvasPos(e);
    if (G.stage === 'explore') {
      const objs = objectSpots(G.room);
      const hit = objs.find(o => dist(p, o) < 44);
      if (hit) {
        A.sfx.coin();
        const key = G.room + ':' + hit.id;
        if (!G.found[key]) { G.found[key] = true; G.profile.coins += 2; persist(); }
        const msg = D.OBJECT_FUN[hit.id] || 'A silly surprise!';
        toast(msg, msg); burst(hit.x, hit.y, '#ffd84d', 12);
        if (Math.random() < 0.25 && G.profile.collectibles.indexOf(hit.id) < 0) G.profile.collectibles.push(hit.id);
      }
    }
    if (G.stage === 'prepare') {
      const layout = Art.battleLayout(W, H, roomsNow(), pathNow(), padCount());
      const roomHit = Object.keys(layout.rooms).map(id => layout.rooms[id]).find(r => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h);
      if (roomHit) G.room = roomHit.id;
      if (G.selectedTrap) {
        const pad = layout.pads.find(pd => dist(p, pd) < 20);
        if (pad) {
          const floor = roomPadPos({ pad: pad.id });
          G.placed[pad.id] = { pad: pad.id, room: pad.room, trap: G.selectedTrap, x: floor.x, y: floor.y, used: false, fireT: 0 };
          G.room = pad.room;
          A.sfx.place(); toast('Trap marked on the battle plan!');
          G.selectedTrap = null; render();
          return;
        }
      }
      render();
    }
    if (G.stage === 'wave') {
      const pad = Object.values(G.placed).find(pl => pl.room === G.room && dist(p, pl) < 44);
      if (pad) firePad(pad.pad, true);
    }
  });

  function objectSpots(room) {
    const ids = (D.ROOMS[room] && D.ROOMS[room].objects) || [];
    return ids.map((id, i) => ({ id, x: W * (0.18 + (i % 4) * 0.2), y: H * (0.42 + Math.floor(i / 4) * 0.16) }));
  }

  /* ---------- loop ---------- */
  function update(dt, t) {
    flakes.forEach(f => { f.y += f.v * dt; f.x += Math.sin(t + f.y * 0.01) * 10 * dt; if (f.y > H) { f.y = -8; f.x = Math.random() * W; } });
    G.fx.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; if (p.kind !== 'call') p.vy += 240 * dt; p.life -= dt; });
    G.shots.forEach(s => { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 280 * dt; s.life -= dt; });
    G.shots = G.shots.filter(s => s.life > 0);
    Object.values(G.placed).forEach(pl => { if (pl.fireT) pl.fireT += dt; });
    G.fx = G.fx.filter(p => p.life > 0);
    G.prints.forEach(p => p.life -= dt); G.prints = G.prints.filter(p => p.life > 0);
    if (G.toastT > 0) { G.toastT -= dt; if (G.toastT <= 0 && G.screen === 'play') render(); }
    if (G.screen !== 'play' || G.paused) return;
    G.timeAcc += dt * 1000;
    if (G.stage !== 'wave') return;
    G.waveT += dt;
    const rooms = pathNow();
    G.burglars.forEach(b => {
      if (b.gone) return;
      if (b.sayT > 0) { b.sayT -= dt; if (b.sayT <= 0) b.say = ''; }
      if (b.reactT != null && b.react) b.reactT += dt;
      if (b.meterShake > 0) b.meterShake -= dt;
      if (b.state === 'daze' && b.reactT > 1.15) {
        if (b.courage <= 0) { b.state = 'flee'; b.vx = -170; }
        else { b.state = 'walk'; b.vx = 70; b.react = ''; }
      }
      if (b.state === 'float') { b.y += b.vy * dt; b.vy -= 10 * dt; if (b.y < H * 0.2) { b.gone = true; b.courage = 0; } return; }
      if (b.state === 'air') { const ground = 0.72 * H; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 520 * dt; b.spin += dt * 10; if (b.y >= ground) { b.y = ground; b.vy = 0; b.spin = 0; if (b.courage <= 0) { b.state = 'flee'; b.vx = -170; } else { b.state = 'daze'; b.react = 'slip'; b.reactT = 0.5; b.vx = 20; } } }
      else { b.x += b.vx * dt; b.y = 0.72 * H; if (b.state !== 'flee') b.x = Math.max(64, b.x); }
      if (b.slime) G.prints.push({ x: b.x, y: b.y + 28, life: 4 });
      const room = rooms[b.roomI];
      if (room) {
        Object.values(G.placed).forEach(pl => {
          if (pl.used || pl.room !== room) return;
          const trap = D.TRAPS.find(x => x.id === pl.trap);
          if (trap && !trap.manual && Math.abs(b.x - pl.x) < 36 && b.state !== 'flee') firePad(pl.pad, false);
          if (trap && trap.manual && Math.abs(b.x - pl.x) < 30 && b.state !== 'flee') firePad(pl.pad, false);
        });
      }
      if (b.state !== 'flee' && b.x > W * 0.92) {
        if (b.roomI < rooms.length - 1) { b.roomI++; b.x = 20; if (rooms[b.roomI]) { G.room = rooms[b.roomI]; render(); } }
        else { b.loot = true; b.state = 'flee'; b.vx = -130; sayBurglar(b, 'I got the cookies! Wait, why am I sticky?'); }
      }
      if (b.state === 'flee' && b.x < -50) b.gone = true;
      if (b.x > W + 80) b.gone = true;
    });
    const live = G.burglars.filter(b => !b.gone);
    if (!live.length && G.waveT > 1.2) {
      const escaped = G.burglars.some(b => b.loot && b.courage > 0);
      finishWave(!escaped || G.burglars.every(b => b.courage <= 0));
    }
  }

  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    if (G.screen !== 'play' && G.screen !== 'win') {
      Art.sky(ctx, W, H, t);
      Art.drawRoom(ctx, 'living', W, H, t, G.profile && G.profile.decor);
      Art.snow(ctx, flakes, W, H);
      if (G.profile) Art.drawKid(ctx, W * 0.5, H * 0.7, Math.min(W, H) / 520, G.profile, t, false);
      return;
    }
    if (G.stage === 'prepare') {
      G.plan = Art.drawBattlePlan(ctx, W, H, t, roomsNow(), pathNow(), G.placed, G.room);
      Art.drawFx(ctx, G.fx);
      return;
    }
    Art.drawRoom(ctx, G.room, W, H, t, G.profile.decor);
    Art.snow(ctx, flakes, W, H);
    G.prints.forEach(p => { ctx.fillStyle = 'rgba(125,255,106,.55)'; ctx.beginPath(); ctx.ellipse(p.x, p.y, 10, 5, 0, 0, Math.PI * 2); ctx.fill(); });
    if (G.stage === 'explore') {
      objectSpots(G.room).forEach(o => {
        ctx.fillStyle = 'rgba(255,255,255,.2)'; ctx.beginPath(); ctx.arc(o.x, o.y, 22, 0, Math.PI * 2); ctx.fill();
      });
      Art.drawKid(ctx, W * 0.12, 0.72 * H, Math.min(W, H) / 420, G.profile, t, false);
    }
    if (G.stage === 'prepare' || G.stage === 'wave' || G.stage === 'explore') {
      padsFor(G.room).forEach(pd => {
        if (G.stage === 'prepare' && !G.placed[pd.id]) Art.drawPad(ctx, pd, t, !!G.selectedTrap);
        const pl = G.placed[pd.id];
        if (pl) {
          const pos = roomPadPos(pl);
          Art.drawTrapIcon(ctx, pl.trap, pos.x, pos.y - 10, Math.min(W, H) / 380, t, G.stage === 'wave' && !pl.used, pl.fireT || 0);
        }
      });
    }
    G.burglars.forEach(b => {
      if (b.gone) return;
      if (pathNow()[b.roomI] !== G.room) return;
      Art.drawBurglar(ctx, b, t);
    });
    G.shots.forEach(s => Art.drawTrapIcon(ctx, s.id, s.x, s.y, s.s, t, false, 1 - s.life));
    Art.drawFx(ctx, G.fx);
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const t = (now - t0) / 1000;
    update(dt, t); draw(t);
    requestAnimationFrame(frame);
  }

  load();
  render();
  requestAnimationFrame(frame);
  addEventListener('beforeunload', persist);
  document.addEventListener('visibilitychange', () => { if (document.hidden) persist(); });

  window.TrapAttack = { G, startRound, persist };
})();
