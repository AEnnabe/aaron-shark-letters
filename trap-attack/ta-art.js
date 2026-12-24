/* Trap Attack! — Canvas 2D cartoon renderer: rooms, kid, burglars, traps, particles */
window.TA_ART = (() => {
  'use strict';
  const D = window.TA_DATA;
  const TAU = Math.PI * 2;

  function rr(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function circ(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); }
  function ell(ctx, x, y, rx, ry) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); }

  function sky(ctx, W, H, t) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#14284f'); g.addColorStop(0.45, '#3d6ea8'); g.addColorStop(1, '#f0c9a0');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    circ(ctx, W * 0.82, H * 0.14, Math.min(W, H) * 0.045); ctx.fill();
    ctx.fillStyle = 'rgba(255,240,200,.25)';
    circ(ctx, W * 0.82, H * 0.14, Math.min(W, H) * 0.07); ctx.fill();
  }

  function snow(ctx, flakes, W, H) {
    ctx.fillStyle = 'rgba(255,255,255,.9)';
    flakes.forEach(f => { circ(ctx, f.x, f.y, f.r); ctx.fill(); });
  }

  function lights(ctx, x, y, w, t) {
    const n = Math.max(8, Math.floor(w / 28));
    for (let i = 0; i < n; i++) {
      const px = x + (i + 0.5) * (w / n);
      const py = y + Math.sin(i * 0.9) * 6;
      const cols = ['#ff4d6d', '#ffd84d', '#5fd36a', '#4dc4ff', '#ff8fb1'];
      ctx.fillStyle = cols[i % cols.length];
      const glow = 0.55 + 0.45 * Math.sin(t * 4 + i);
      ctx.globalAlpha = glow;
      circ(ctx, px, py, 5); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = '#2f7d3a'; ctx.lineWidth = 2;
      if (i) { ctx.beginPath(); ctx.moveTo(x + (i - 0.5) * (w / n), y + Math.sin((i - 1) * 0.9) * 6); ctx.lineTo(px, py); ctx.stroke(); }
    }
  }

  function floorboards(ctx, x, y, w, h, col) {
    ctx.fillStyle = col; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(80,40,10,.18)'; ctx.lineWidth = 2;
    for (let i = 0; i < 10; i++) {
      const yy = y + (i + 1) * (h / 10);
      ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + w, yy); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,.08)';
    ctx.fillRect(x, y, w, 8);
  }

  function windowPane(ctx, x, y, w, h, t) {
    rr(ctx, x, y, w, h, 10); ctx.fillStyle = '#9fd4ff'; ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    for (let i = 0; i < 6; i++) { circ(ctx, x + 12 + (i * 17 + t * 20) % (w - 20), y + 10 + (i * 13) % (h - 16), 2); ctx.fill(); }
  }

  function tree(ctx, x, y, s, t) {
    ctx.fillStyle = '#6a3a18'; ctx.fillRect(x - 8 * s, y, 16 * s, 28 * s);
    ctx.fillStyle = '#1f7a3a';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(x, y - 70 * s + i * 22 * s); ctx.lineTo(x - 38 * s + i * 6 * s, y - 18 * s + i * 16 * s); ctx.lineTo(x + 38 * s - i * 6 * s, y - 18 * s + i * 16 * s); ctx.closePath(); ctx.fill();
    }
    const cols = ['#ff4d6d', '#ffd84d', '#4dc4ff', '#ff8fb1'];
    for (let i = 0; i < 10; i++) {
      ctx.fillStyle = cols[i % 4];
      circ(ctx, x + Math.sin(i * 1.7) * 22 * s, y - 20 * s - (i % 5) * 10 * s, 4 * s); ctx.fill();
    }
    ctx.fillStyle = '#ffd84d';
    ctx.beginPath(); ctx.moveTo(x, y - 82 * s); ctx.lineTo(x + 8 * s, y - 68 * s); ctx.lineTo(x - 8 * s, y - 68 * s); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 5); circ(ctx, x, y - 78 * s, 6 * s); ctx.fill(); ctx.globalAlpha = 1;
  }

  function sofa(ctx, x, y, s) {
    ctx.fillStyle = '#c4453a'; rr(ctx, x, y, 150 * s, 54 * s, 16); ctx.fill();
    ctx.fillStyle = '#e25a4c'; rr(ctx, x + 8 * s, y - 22 * s, 134 * s, 36 * s, 12); ctx.fill();
    ctx.fillStyle = '#f0c14b'; rr(ctx, x + 18 * s, y - 8 * s, 28 * s, 22 * s, 8); ctx.fill();
    rr(ctx, x + 104 * s, y - 8 * s, 28 * s, 22 * s, 8); ctx.fill();
  }

  function drawRoom(ctx, roomId, W, H, t, deco) {
    const outdoor = roomId === 'porch' || roomId === 'yard';
    sky(ctx, W, H, t);
    if (!outdoor) {
      ctx.fillStyle = roomId === 'kitchen' ? '#f7ead2' : roomId === 'bath' ? '#d8f0ff' : roomId === 'play' ? '#ffe6f2' : roomId === 'secret' ? '#e8d8ff' : roomId === 'bedroom' ? '#f3e4ff' : '#f4e2c8';
      ctx.fillRect(0, H * 0.18, W, H * 0.5);
      ctx.fillStyle = 'rgba(180,80,40,.08)';
      for (let i = 0; i < 8; i++) ctx.fillRect(0, H * 0.18 + i * 28, W, 10);
      floorboards(ctx, 0, H * 0.66, W, H * 0.34, roomId === 'bath' ? '#d0e4f0' : '#c48a4a');
      lights(ctx, 20, H * 0.2, W - 40, t);
      windowPane(ctx, W * 0.72, H * 0.26, W * 0.2, H * 0.22, t);
    } else {
      ctx.fillStyle = '#dfefff'; ctx.fillRect(0, H * 0.62, W, H * 0.38);
      ctx.fillStyle = '#f4fbff';
      ctx.beginPath(); ctx.moveTo(0, H * 0.62); ctx.quadraticCurveTo(W * 0.3, H * 0.56, W * 0.55, H * 0.63); ctx.quadraticCurveTo(W * 0.8, H * 0.68, W, H * 0.6); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
    }

    const s = Math.min(W, H) / 720;
    if (roomId === 'porch') {
      ctx.fillStyle = '#6b2a22';
      ctx.beginPath(); ctx.moveTo(W * 0.04, H * 0.34); ctx.lineTo(W * 0.28, H * 0.16); ctx.lineTo(W * 0.52, H * 0.34); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f3e0c4'; rr(ctx, W * 0.06, H * 0.34, W * 0.44, H * 0.34, 6); ctx.fill();
      ctx.fillStyle = '#c9a27a'; ctx.fillRect(W * 0.06, H * 0.62, W * 0.44, H * 0.06);
      ctx.fillStyle = '#b4232c'; rr(ctx, W * 0.22, H * 0.42, W * 0.12, H * 0.26, 8); ctx.fill();
      ctx.fillStyle = '#ffd84d'; circ(ctx, W * 0.32, H * 0.55, 5 * s); ctx.fill();
      windowPane(ctx, W * 0.1, H * 0.4, W * 0.09, H * 0.12, t);
      windowPane(ctx, W * 0.37, H * 0.4, W * 0.09, H * 0.12, t);
      ctx.fillStyle = '#2f7d3a'; circ(ctx, W * 0.28, H * 0.44, 20 * s); ctx.fill();
      ctx.fillStyle = '#d4242a'; circ(ctx, W * 0.28, H * 0.44, 7 * s); ctx.fill();
      lights(ctx, W * 0.07, H * 0.35, W * 0.42, t);
      ctx.fillStyle = '#5a3a22'; rr(ctx, W * 0.56, H * 0.5, 54 * s, 78 * s, 6); ctx.fill();
      ctx.fillStyle = '#c9a227'; ctx.fillRect(W * 0.575, H * 0.54, 42 * s, 8 * s);
      ctx.fillStyle = '#3a2a22'; rr(ctx, W * 0.64, H * 0.64, 30 * s, 18 * s, 5); ctx.fill();
      rr(ctx, W * 0.71, H * 0.64, 30 * s, 18 * s, 5); ctx.fill();
      ctx.fillStyle = '#d4242a'; rr(ctx, W * 0.78, H * 0.58, 36 * s, 28 * s, 4); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = `700 ${Math.round(16 * s)}px Fredoka, sans-serif`; ctx.fillText('HOME', W * 0.24, H * 0.32);
      tree(ctx, W * 0.88, H * 0.64, 0.9 * s, t);
    }
    if (roomId === 'living') {
      tree(ctx, W * 0.18, H * 0.66, 1.15 * s, t);
      sofa(ctx, W * 0.42, H * 0.58, 1.1 * s);
      ctx.fillStyle = '#6a3a18'; rr(ctx, W * 0.78, H * 0.42, 70 * s, 90 * s, 6); ctx.fill();
      ctx.fillStyle = '#ffb066'; ctx.globalAlpha = 0.7 + 0.3 * Math.sin(t * 8); rr(ctx, W * 0.8, H * 0.5, 50 * s, 50 * s, 8); ctx.fill(); ctx.globalAlpha = 1;
      ctx.fillStyle = '#d4242a'; rr(ctx, W * 0.3, H * 0.62, 28 * s, 22 * s, 4); ctx.fill();
      ctx.fillStyle = '#3a8ee6'; rr(ctx, W * 0.34, H * 0.58, 22 * s, 18 * s, 4); ctx.fill();
      ctx.fillStyle = '#f5a623'; rr(ctx, W * 0.7, H * 0.34, 10 * s, 50 * s, 4); ctx.fill();
      ctx.fillStyle = '#fff4c8'; circ(ctx, W * 0.705, H * 0.32, 16 * s); ctx.fill();
    }
    if (roomId === 'kitchen') {
      ctx.fillStyle = '#e8eef4'; rr(ctx, W * 0.08, H * 0.32, 90 * s, 160 * s, 8); ctx.fill();
      ctx.fillStyle = '#cfd8e0'; ctx.fillRect(W * 0.08, H * 0.48, 90 * s, 6);
      ctx.fillStyle = '#ffd84d'; circ(ctx, W * 0.14, H * 0.4, 6 * s); ctx.fill();
      ctx.fillStyle = '#8a8f98'; rr(ctx, W * 0.4, H * 0.5, 160 * s, 70 * s, 8); ctx.fill();
      ctx.fillStyle = '#333'; rr(ctx, W * 0.46, H * 0.54, 50 * s, 36 * s, 6); ctx.fill();
      ctx.fillStyle = '#f0c14b'; circ(ctx, W * 0.62, H * 0.46, 16 * s); ctx.fill();
      ctx.fillStyle = '#fff'; rr(ctx, W * 0.72, H * 0.52, 70 * s, 28 * s, 10); ctx.fill();
      ctx.fillStyle = '#4dc4ff'; circ(ctx, W * 0.78, H * 0.5, 8 * s); ctx.fill();
    }
    if (roomId === 'stairs') {
      for (let i = 0; i < 7; i++) {
        ctx.fillStyle = i % 2 ? '#b87a3a' : '#c98a48';
        ctx.fillRect(W * 0.28 + i * 28 * s, H * 0.62 - i * 22 * s, 90 * s, 22 * s);
      }
      ctx.strokeStyle = '#6a3a18'; ctx.lineWidth = 8 * s;
      ctx.beginPath(); ctx.moveTo(W * 0.26, H * 0.62); ctx.lineTo(W * 0.26 + 7 * 28 * s, H * 0.62 - 7 * 22 * s); ctx.stroke();
      ctx.fillStyle = '#fff'; rr(ctx, W * 0.1, H * 0.3, 70 * s, 54 * s, 6); ctx.fill();
      ctx.fillStyle = '#3a8ee6'; ctx.fillRect(W * 0.12, H * 0.34, 54 * s, 36 * s);
      ctx.fillStyle = '#2f7d3a'; circ(ctx, W * 0.78, H * 0.58, 18 * s); ctx.fill();
    }
    if (roomId === 'bedroom') {
      ctx.fillStyle = '#7a4ad0'; rr(ctx, W * 0.28, H * 0.5, 200 * s, 70 * s, 12); ctx.fill();
      ctx.fillStyle = '#f4e8ff'; rr(ctx, W * 0.32, H * 0.46, 80 * s, 28 * s, 10); ctx.fill();
      ctx.fillStyle = '#c9a0ff'; rr(ctx, W * 0.12, H * 0.34, 70 * s, 140 * s, 6); ctx.fill();
      ctx.fillStyle = '#f0c8a0'; circ(ctx, W * 0.62, H * 0.5, 16 * s); ctx.fill();
      ctx.fillStyle = '#3a2a22'; circ(ctx, W * 0.58, H * 0.48, 3); ctx.fill(); circ(ctx, W * 0.66, H * 0.48, 3); ctx.fill();
    }
    if (roomId === 'play') {
      ctx.fillStyle = '#ff8fb1'; rr(ctx, W * 0.12, H * 0.56, 40 * s, 40 * s, 6); ctx.fill();
      ctx.fillStyle = '#4dc4ff'; rr(ctx, W * 0.2, H * 0.52, 40 * s, 40 * s, 6); ctx.fill();
      ctx.fillStyle = '#ffd84d'; rr(ctx, W * 0.16, H * 0.46, 40 * s, 40 * s, 6); ctx.fill();
      ctx.fillStyle = '#3a8ee6'; rr(ctx, W * 0.4, H * 0.58, 90 * s, 28 * s, 8); ctx.fill();
      ctx.fillStyle = '#ff5d8f'; circ(ctx, W * 0.46, H * 0.64, 10 * s); ctx.fill(); circ(ctx, W * 0.62, H * 0.64, 10 * s); ctx.fill();
      ctx.fillStyle = '#d4242a'; ctx.beginPath(); ctx.moveTo(W * 0.72, H * 0.62); ctx.lineTo(W * 0.82, H * 0.42); ctx.lineTo(W * 0.92, H * 0.62); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f0c14b'; circ(ctx, W * 0.55, H * 0.48, 18 * s); ctx.fill();
    }
    if (roomId === 'bath') {
      ctx.fillStyle = '#fff'; rr(ctx, W * 0.18, H * 0.5, 180 * s, 70 * s, 24); ctx.fill();
      ctx.fillStyle = '#9be7ff'; rr(ctx, W * 0.22, H * 0.54, 160 * s, 40 * s, 16); ctx.fill();
      ctx.fillStyle = '#ffe566'; ell(ctx, W * 0.4, H * 0.56, 16 * s, 10 * s); ctx.fill();
      ctx.fillStyle = '#dfefff'; rr(ctx, W * 0.62, H * 0.48, 50 * s, 70 * s, 10); ctx.fill();
      ctx.fillStyle = '#cfe8ff'; rr(ctx, W * 0.72, H * 0.3, 60 * s, 70 * s, 8); ctx.fill();
    }
    if (roomId === 'yard') {
      tree(ctx, W * 0.2, H * 0.64, 1.3 * s, t);
      ctx.fillStyle = '#fff'; circ(ctx, W * 0.55, H * 0.58, 28 * s); ctx.fill(); circ(ctx, W * 0.55, H * 0.48, 20 * s); ctx.fill();
      ctx.fillStyle = '#222'; circ(ctx, W * 0.5, H * 0.46, 3); ctx.fill(); circ(ctx, W * 0.6, H * 0.46, 3); ctx.fill();
      ctx.fillStyle = '#ff7a18'; ctx.beginPath(); ctx.moveTo(W * 0.55, H * 0.49); ctx.lineTo(W * 0.62, H * 0.51); ctx.lineTo(W * 0.55, H * 0.53); ctx.fill();
      ctx.fillStyle = '#6a3a18'; ctx.fillRect(W * 0.72, H * 0.4, 8 * s, 80 * s);
      ctx.strokeStyle = '#6a3a18'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(W * 0.72, H * 0.42); ctx.lineTo(W * 0.84, H * 0.42); ctx.stroke();
      ctx.strokeStyle = '#c9a227'; ctx.beginPath(); ctx.moveTo(W * 0.8, H * 0.42); ctx.lineTo(W * 0.8, H * 0.58); ctx.stroke();
    }
    if (roomId === 'secret') {
      ctx.fillStyle = '#5a3a78'; rr(ctx, W * 0.12, H * 0.34, W * 0.76, H * 0.28, 12); ctx.fill();
      ctx.fillStyle = '#f0c14b'; rr(ctx, W * 0.4, H * 0.5, 80 * s, 50 * s, 8); ctx.fill();
      ctx.fillStyle = '#7a5cff'; circ(ctx, W * 0.22, H * 0.46, 16 * s); ctx.fill();
      ctx.fillStyle = '#3dffd4'; circ(ctx, W * 0.78, H * 0.44, 12 * s); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = `700 ${Math.round(16 * s)}px Fredoka, sans-serif`; ctx.fillText('SECRET SOCKS', W * 0.38, H * 0.4);
    }

    if (deco) {
      if (deco.lights) lights(ctx, 10, H * 0.16, W - 20, t + 1);
      if (deco.garland) { ctx.strokeStyle = '#2f7d3a'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(0, H * 0.24); ctx.quadraticCurveTo(W / 2, H * 0.3, W, H * 0.24); ctx.stroke(); }
      if (deco.rug) { ctx.fillStyle = 'rgba(212,36,42,.55)'; ell(ctx, W * 0.5, H * 0.78, W * 0.18, 18 * s); ctx.fill(); }
      if (deco.trophy) { ctx.fillStyle = '#ffd84d'; rr(ctx, W * 0.86, H * 0.58, 28 * s, 22 * s, 4); ctx.fill(); }
    }
  }

  function drawKid(ctx, x, y, s, look, t, walk) {
    look = look || {};
    const bob = Math.sin(t * 3) * 2 * s;
    const leg = walk ? Math.sin(t * 10) * 8 * s : 0;
    ctx.save(); ctx.translate(x, y + bob);
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ell(ctx, 0, 38 * s, 22 * s, 7 * s); ctx.fill();
    ctx.strokeStyle = look.color || '#3a8ee6'; ctx.lineWidth = 8 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-8 * s, 18 * s); ctx.lineTo(-10 * s + leg, 36 * s); ctx.moveTo(8 * s, 18 * s); ctx.lineTo(10 * s - leg, 36 * s); ctx.stroke();
    const costume = look.costume || 'pjs';
    ctx.fillStyle = costume === 'hero' ? '#e23b3b' : costume === 'elf' ? '#2f7d3a' : costume === 'astro' ? '#dfefff' : costume === 'wizard' ? '#7a5cff' : (look.color || '#3a8ee6');
    rr(ctx, -16 * s, -2 * s, 32 * s, 26 * s, 10); ctx.fill();
    if (costume === 'hero') { ctx.fillStyle = '#ffd84d'; ctx.fillRect(-16 * s, 8 * s, 32 * s, 5 * s); }
    ctx.fillStyle = '#f0c8a0'; circ(ctx, 0, -16 * s, 16 * s); ctx.fill();
    ctx.fillStyle = look.hairColor || '#3a2414';
    const hair = look.hair || 'short';
    if (hair === 'puffs') { circ(ctx, -14 * s, -22 * s, 8 * s); ctx.fill(); circ(ctx, 14 * s, -22 * s, 8 * s); ctx.fill(); }
    else if (hair === 'spikes') { ctx.beginPath(); ctx.moveTo(-14 * s, -18 * s); ctx.lineTo(-8 * s, -34 * s); ctx.lineTo(-2 * s, -18 * s); ctx.lineTo(4 * s, -36 * s); ctx.lineTo(10 * s, -18 * s); ctx.lineTo(16 * s, -30 * s); ctx.lineTo(14 * s, -14 * s); ctx.fill(); }
    else if (hair === 'bob') { ctx.beginPath(); ctx.arc(0, -18 * s, 17 * s, Math.PI, 0); ctx.fill(); ctx.fillRect(-17 * s, -18 * s, 8 * s, 16 * s); ctx.fillRect(9 * s, -18 * s, 8 * s, 16 * s); }
    else if (hair === 'curls') { for (let i = 0; i < 6; i++) { circ(ctx, -12 * s + i * 5 * s, -28 * s + (i % 2) * 3 * s, 6 * s); ctx.fill(); } }
    else { ctx.beginPath(); ctx.arc(0, -18 * s, 16 * s, Math.PI, 0); ctx.fill(); }
    ctx.fillStyle = '#222'; circ(ctx, -6 * s, -16 * s, 2.2 * s); ctx.fill(); circ(ctx, 6 * s, -16 * s, 2.2 * s); ctx.fill();
    ctx.strokeStyle = '#c45a4a'; ctx.lineWidth = 2 * s; ctx.beginPath(); ctx.arc(0, -12 * s, 6 * s, 0.15, Math.PI - 0.15); ctx.stroke();
    ctx.fillStyle = 'rgba(255,120,120,.35)'; circ(ctx, -10 * s, -12 * s, 3 * s); ctx.fill(); circ(ctx, 10 * s, -12 * s, 3 * s); ctx.fill();
    if (look.pet && look.pet !== 'none') {
      ctx.font = `${Math.round(22 * s)}px sans-serif`; ctx.fillText(look.pet === 'pup' ? '🐶' : look.pet === 'cat' ? '🐱' : look.pet === 'duck' ? '🦆' : '🦉', 22 * s, 20 * s);
    }
    ctx.restore();
  }

  function drawBurglar(ctx, b, t) {
    const s = b.scale || 1;
    const x = b.x, y = b.y;
    const walk = b.state === 'walk' ? Math.sin(t * 9 + b.phase) : 0;
    ctx.save(); ctx.translate(x, y);
    if (b.faceLeft) ctx.scale(-1, 1);
    if (b.spin) ctx.rotate(b.spin);
    if (b.shrink) ctx.scale(0.55, 0.55);
    ctx.fillStyle = 'rgba(0,0,0,.2)'; ell(ctx, 0, 40 * s, 24 * s, 7 * s); ctx.fill();

    if (b.bubble) {
      ctx.strokeStyle = 'rgba(180,230,255,.9)'; ctx.lineWidth = 3; ctx.fillStyle = 'rgba(180,230,255,.22)';
      circ(ctx, 0, 0, 48 * s); ctx.fill(); ctx.stroke();
    }

    const tall = b.id === 'noodle';
    const bodyH = tall ? 40 : 30;
    ctx.strokeStyle = b.suit; ctx.lineWidth = (tall ? 7 : 9) * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-8 * s, 16 * s); ctx.lineTo(-10 * s + walk * 8 * s, 38 * s);
    ctx.moveTo(8 * s, 16 * s); ctx.lineTo(10 * s - walk * 8 * s, 38 * s); ctx.stroke();
    ctx.fillStyle = b.suit; rr(ctx, (tall ? -12 : -16) * s, -bodyH * 0.15 * s, (tall ? 24 : 32) * s, bodyH * s, 10); ctx.fill();
    ctx.fillStyle = b.accent; ctx.fillRect((tall ? -12 : -16) * s, 6 * s, (tall ? 24 : 32) * s, 5 * s);
    ctx.fillStyle = b.skin; circ(ctx, 0, tall ? -28 * s : -22 * s, (tall ? 14 : 16) * s); ctx.fill();
    ctx.fillStyle = b.hat; ctx.beginPath(); ctx.arc(0, tall ? -32 * s : -26 * s, (tall ? 14 : 16) * s, Math.PI, 0); ctx.fill();
    ctx.fillRect((tall ? -16 : -18) * s, tall ? -32 * s : -26 * s, (tall ? 32 : 36) * s, 5 * s);

    const eyeY = tall ? -28 * s : -22 * s;
    ctx.fillStyle = '#fff'; circ(ctx, -5 * s, eyeY, 4.2 * s); ctx.fill(); circ(ctx, 6 * s, eyeY, 4.2 * s); ctx.fill();
    ctx.fillStyle = '#222';
    const look = b.lookX || 0;
    circ(ctx, -5 * s + look, eyeY, 2 * s); ctx.fill(); circ(ctx, 6 * s + look, eyeY, 2 * s); ctx.fill();

    ctx.strokeStyle = '#a05040'; ctx.lineWidth = 2 * s;
    ctx.beginPath();
    if (b.mood === 'shock' || b.mood === 'hit') { ctx.arc(0, eyeY + 10 * s, 5 * s, 0, TAU); }
    else if (b.mood === 'laugh' || b.mood === 'dance') { ctx.arc(0, eyeY + 6 * s, 7 * s, 0.15, Math.PI - 0.15); }
    else if (b.mood === 'sad') { ctx.arc(0, eyeY + 14 * s, 6 * s, Math.PI + 0.2, -0.2); }
    else { ctx.arc(0, eyeY + 7 * s, 6 * s, 0.2, Math.PI - 0.2); }
    ctx.stroke();

    if (b.cream) { ctx.fillStyle = 'rgba(255,250,240,.9)'; circ(ctx, 0, eyeY + 2 * s, 14 * s); ctx.fill(); }
    if (b.feathers) { ctx.fillStyle = '#f4e4c8'; for (let i = 0; i < 7; i++) { ell(ctx, Math.sin(i) * 16 * s, -10 * s + i * 4 * s, 6 * s, 3 * s); ctx.fill(); } }
    if (b.spaghetti) { ctx.strokeStyle = '#f0c14b'; ctx.lineWidth = 3; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-12 * s, -8 * s + i * 5 * s); ctx.quadraticCurveTo(0, -4 * s + i * 6 * s, 14 * s, -10 * s + i * 5 * s); ctx.stroke(); } }
    if (b.slime) { ctx.fillStyle = 'rgba(125,255,106,.7)'; ell(ctx, 0, 10 * s, 18 * s, 10 * s); ctx.fill(); }
    if (b.paint) { ctx.fillStyle = b.paint; circ(ctx, 8 * s, eyeY, 7 * s); ctx.fill(); }
    if (b.frozen) { ctx.strokeStyle = 'rgba(180,230,255,.9)'; ctx.lineWidth = 3; rr(ctx, -22 * s, -40 * s, 44 * s, 80 * s, 8); ctx.stroke(); }
    ctx.restore();

    if (b.say) {
      ctx.save();
      ctx.font = '700 14px Fredoka, sans-serif';
      const tw = Math.min(240, ctx.measureText(b.say).width + 18);
      const viewW = ctx.canvas.clientWidth || window.innerWidth;
      const bx = Math.max(tw / 2 + 8, Math.min(viewW - tw / 2 - 8, b.x));
      const by = b.y - 78 - 18 * Math.min(s, 1.4);
      ctx.fillStyle = '#fff'; rr(ctx, bx - tw / 2, by, tw, 30, 10); ctx.fill();
      ctx.fillStyle = '#2a1840'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(b.say, bx, by + 16);
      ctx.restore();
    }
  }

  function drawTrapIcon(ctx, id, x, y, s, t, armed) {
    ctx.save(); ctx.translate(x, y);
    const trap = D.TRAPS.find(z => z.id === id) || { color: '#ffd84d' };
    ctx.fillStyle = 'rgba(0,0,0,.12)'; ell(ctx, 0, 16 * s, 16 * s, 5 * s); ctx.fill();
    if (id === 'banana') { ctx.strokeStyle = '#f0c14b'; ctx.lineWidth = 8 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 4 * s, 14 * s, 0.2, Math.PI - 0.2); ctx.stroke(); ctx.fillStyle = '#6a3a18'; circ(ctx, -12 * s, 2 * s, 3 * s); ctx.fill(); }
    else if (id === 'pie') { ctx.fillStyle = '#f0c14b'; circ(ctx, 0, 4 * s, 14 * s); ctx.fill(); ctx.fillStyle = '#fff'; circ(ctx, 0, 2 * s, 10 * s); ctx.fill(); ctx.fillStyle = '#ff8fb1'; circ(ctx, 0, 2 * s, 4 * s); ctx.fill(); }
    else if (id === 'glove') { ctx.fillStyle = '#ff4d6d'; rr(ctx, -12 * s, -8 * s, 24 * s, 22 * s, 8); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(-12 * s, 8 * s, 24 * s, 6 * s); }
    else if (id === 'balloon') { ctx.fillStyle = '#4dc4ff'; circ(ctx, -6 * s, -2 * s, 9 * s); ctx.fill(); ctx.fillStyle = '#ff5d8f'; circ(ctx, 7 * s, 0, 8 * s); ctx.fill(); }
    else if (id === 'bubble') { ctx.strokeStyle = '#9be7ff'; ctx.lineWidth = 3; circ(ctx, 0, 0, 14 * s); ctx.stroke(); ctx.fillStyle = 'rgba(180,230,255,.35)'; ctx.fill(); }
    else if (id === 'ball') { ctx.fillStyle = '#ff8a3d'; circ(ctx, 0, 2 * s, 13 * s); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 2 * s, 13 * s, 0.4, 2); ctx.stroke(); }
    else if (id === 'confetti') { ['#ff5d8f', '#ffd84d', '#4dc4ff', '#5fd36a'].forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(-10 * s + i * 6 * s, -6 * s + (i % 2) * 8 * s, 5 * s, 8 * s); }); }
    else if (id === 'feather') { ctx.fillStyle = '#f4e4c8'; ell(ctx, 0, 0, 8 * s, 16 * s); ctx.fill(); ctx.strokeStyle = '#c9a227'; ctx.beginPath(); ctx.moveTo(0, -16 * s); ctx.lineTo(0, 16 * s); ctx.stroke(); }
    else if (id === 'string') { ctx.strokeStyle = '#7dffb3'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-12 * s, 8 * s); ctx.quadraticCurveTo(0, -12 * s, 12 * s, 6 * s); ctx.stroke(); }
    else if (id === 'ducks') { ctx.fillStyle = '#ffe566'; ell(ctx, 0, 4 * s, 12 * s, 8 * s); ctx.fill(); circ(ctx, 8 * s, -2 * s, 6 * s); ctx.fill(); ctx.fillStyle = '#ff7a18'; ctx.fillRect(12 * s, -2 * s, 6 * s, 3 * s); }
    else if (id === 'pillow') { ctx.fillStyle = '#d9c4ff'; rr(ctx, -14 * s, -8 * s, 28 * s, 18 * s, 8); ctx.fill(); }
    else if (id === 'spaghetti') { ctx.strokeStyle = '#f0c14b'; ctx.lineWidth = 3; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-12 * s, -6 * s + i * 5 * s); ctx.quadraticCurveTo(0, -10 * s + i * 5 * s, 12 * s, -4 * s + i * 5 * s); ctx.stroke(); } }
    else if (id === 'snowball') { ctx.fillStyle = '#fff'; circ(ctx, 0, 2 * s, 13 * s); ctx.fill(); ctx.strokeStyle = '#cfe8ff'; ctx.stroke(); }
    else if (id === 'slime') { ctx.fillStyle = '#7dff6a'; ell(ctx, 0, 8 * s, 16 * s, 7 * s); ctx.fill(); }
    else if (id === 'whoopee') { ctx.fillStyle = '#ff8fb1'; ell(ctx, 0, 6 * s, 16 * s, 8 * s); ctx.fill(); ctx.fillStyle = '#fff'; circ(ctx, 0, 4 * s, 4 * s); ctx.fill(); }
    else if (id === 'snowman') { ctx.fillStyle = '#fff'; circ(ctx, 0, 8 * s, 10 * s); ctx.fill(); circ(ctx, 0, -4 * s, 7 * s); ctx.fill(); }
    else if (id === 'popcorn') { ctx.fillStyle = '#fff3b0'; circ(ctx, -4 * s, 2 * s, 6 * s); ctx.fill(); circ(ctx, 5 * s, 0, 5 * s); ctx.fill(); circ(ctx, 0, -6 * s, 5 * s); ctx.fill(); }
    else if (id === 'paint') { ctx.fillStyle = '#5ad0ff'; circ(ctx, -6 * s, 2 * s, 7 * s); ctx.fill(); ctx.fillStyle = '#ff5d8f'; circ(ctx, 6 * s, 0, 6 * s); ctx.fill(); }
    else { ctx.fillStyle = trap.color; circ(ctx, 0, 0, 12 * s); ctx.fill(); }
    if (armed) { ctx.strokeStyle = '#ffd84d'; ctx.lineWidth = 2; circ(ctx, 0, 0, 18 * s); ctx.stroke(); }
    ctx.restore();
  }

  function drawPad(ctx, p, t, highlight) {
    ctx.save();
    ctx.fillStyle = highlight ? 'rgba(255,216,77,.55)' : 'rgba(255,180,40,.42)';
    circ(ctx, p.x, p.y, 32); ctx.fill();
    ctx.strokeStyle = highlight ? '#fff4b0' : '#c47f00';
    ctx.lineWidth = highlight ? 5 : 4;
    ctx.setLineDash([8, 6]);
    circ(ctx, p.x, p.y, 34); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#7a2a10'; ctx.font = '800 22px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('+', p.x, p.y + 1);
    ctx.restore();
  }

  function drawFx(ctx, fx) {
    fx.forEach(p => {
      ctx.save(); ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color || '#fff';
      if (p.kind === 'star') { ctx.font = `${Math.round(p.r)}px sans-serif`; ctx.fillText('⭐', p.x, p.y); }
      else if (p.kind === 'confetti') { ctx.fillRect(p.x, p.y, p.r, p.r * 0.5); }
      else { circ(ctx, p.x, p.y, p.r); ctx.fill(); }
      ctx.restore();
    });
  }

  function iconCanvas(id, size) {
    const c = document.createElement('canvas'); c.width = size; c.height = size;
    const g = c.getContext('2d');
    drawTrapIcon(g, id, size / 2, size / 2 + 4, size / 42, 0, false);
    return c;
  }

  return { drawRoom, drawKid, drawBurglar, drawTrapIcon, drawPad, drawFx, snow, sky, iconCanvas, rr };
})();
