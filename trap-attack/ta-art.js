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

  function courageMood(c) {
    if (c > 75) return { face: '😎', label: 'Cocky', col: '#3fae4f' };
    if (c > 50) return { face: '😅', label: 'Sweaty', col: '#f0c14b' };
    if (c > 25) return { face: '😬', label: 'Shaky', col: '#ff8a3d' };
    if (c > 0) return { face: '😱', label: 'Terrified', col: '#e23b3b' };
    return { face: '🏳️', label: 'Gone', col: '#8a8f98' };
  }

  function drawCourage(ctx, b) {
    const c = Math.max(0, b.courage == null ? 100 : b.courage);
    const m = courageMood(c);
    const w = 78, h = 12;
    const x = b.x - w / 2, y = b.y - 112;
    ctx.save();
    if (b.meterShake) ctx.translate(Math.sin(b.meterShake * 40) * 3, 0);
    ctx.fillStyle = 'rgba(255,255,255,.92)'; rr(ctx, x - 4, y - 16, w + 28, 32, 10); ctx.fill();
    ctx.font = '700 14px Fredoka, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#2a1840'; ctx.fillText(m.face, x, y - 4);
    ctx.fillStyle = '#5a3a22'; ctx.font = '800 10px Fredoka, sans-serif'; ctx.fillText('COURAGE', x + 18, y - 8);
    ctx.fillStyle = '#e8d8c4'; rr(ctx, x + 16, y, w - 8, h, 6); ctx.fill();
    ctx.fillStyle = m.col; rr(ctx, x + 16, y, Math.max(4, (w - 8) * (c / 100)), h, 6); ctx.fill();
    ctx.restore();
  }

  function limb(ctx, x1, y1, x2, y2, w, col) {
    ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  }

  function drawBurglar(ctx, b, t) {
    const s = b.scale || 1;
    const react = b.react || '';
    const rt = b.reactT || 0;
    const tall = b.id === 'noodle';
    let rot = b.spin || 0;
    let ox = 0, oy = 0;
    let armL = -0.4, armR = 0.4, legL = 0.15, legR = -0.15;
    let eye = 1, mouth = 'smug';
    const walk = b.state === 'walk' || b.state === 'flee' ? Math.sin(t * 10 + b.phase) : 0;

    if (b.state === 'flee') { armL = -2.4; armR = 2.4; mouth = 'scream'; eye = 1.6; }
    if (react === 'slip') {
      const p = Math.min(1, rt / 0.7);
      rot = p < 0.55 ? -p * 2.4 : -1.3 + (p - 0.55) * 0.4;
      oy = p < 0.55 ? -Math.sin(p * Math.PI) * 28 * s : 10 * s;
      legL = -1.4; legR = 1.5; armL = -2.2; armR = 2.3; mouth = 'shock'; eye = 1.7;
    } else if (react === 'splat') {
      oy = Math.min(16 * s, rt * 30 * s); rot = Math.min(0.5, rt * 0.8);
      armL = -1.8 + Math.sin(t * 18) * 0.4; armR = 1.8; mouth = 'wipe'; eye = 0.4;
    } else if (react === 'launch') {
      rot = (b.spin || 0); armL = -2.5; armR = 2.5; legL = -1.1; legR = 1.2; mouth = 'shock'; eye = 1.8;
    } else if (react === 'flail' || react === 'jump') {
      oy = react === 'jump' ? -Math.abs(Math.sin(rt * 14)) * 22 * s : Math.sin(t * 20) * 3 * s;
      armL = -2.6 + Math.sin(t * 22) * 0.5; armR = 2.6 + Math.cos(t * 20) * 0.5;
      legL = Math.sin(t * 18) * 0.8; legR = -Math.sin(t * 18) * 0.8; mouth = 'shock'; eye = 1.6;
    } else if (react === 'chicken') {
      armL = -1.2 + Math.sin(t * 16) * 0.8; armR = 1.2 - Math.sin(t * 16) * 0.8;
      oy = -Math.abs(Math.sin(t * 12)) * 8 * s; mouth = 'beak'; eye = 1.3;
    } else if (react === 'pasta') {
      armL = -2.2 + Math.sin(t * 14); armR = 2.2; rot = Math.sin(t * 8) * 0.25; mouth = 'shock'; eye = 1.5;
    } else if (react === 'float') {
      armL = -1.6; armR = 1.6; legL = 0.6; legR = -0.6; mouth = 'shock'; eye = 1.5;
    } else if (react === 'boo') {
      ox = Math.sin(t * 30) * 4 * s; armL = -2.8; armR = 2.8; mouth = 'scream'; eye = 1.9;
    } else if (b.state === 'walk') {
      legL = walk * 0.5; legR = -walk * 0.5; armL = -0.3 - walk * 0.3; armR = 0.3 + walk * 0.3;
      mouth = (b.courage || 100) > 70 ? 'smug' : 'nervous';
    }

    ctx.save(); ctx.translate(b.x + ox, b.y + oy); ctx.rotate(rot);
    if (b.faceLeft || b.state === 'flee') ctx.scale(-1, 1);
    ctx.fillStyle = 'rgba(0,0,0,.22)'; ell(ctx, 0, 42 * s, 26 * s, 7 * s); ctx.fill();
    if (b.bubble) {
      ctx.strokeStyle = 'rgba(180,230,255,.95)'; ctx.lineWidth = 3; ctx.fillStyle = 'rgba(180,230,255,.25)';
      circ(ctx, 0, -4 * s, 52 * s); ctx.fill(); ctx.stroke();
    }

    const hip = 14 * s, shoulder = -6 * s;
    limb(ctx, -7 * s, hip, -10 * s + Math.sin(legL) * 16 * s, 38 * s + Math.cos(legL) * 4 * s, (tall ? 7 : 9) * s, b.suit);
    limb(ctx, 7 * s, hip, 10 * s + Math.sin(legR) * 16 * s, 38 * s + Math.cos(legR) * 4 * s, (tall ? 7 : 9) * s, b.suit);
    ctx.fillStyle = '#2a2118';
    ell(ctx, -10 * s + Math.sin(legL) * 16 * s, 40 * s, 8 * s, 4 * s); ctx.fill();
    ell(ctx, 10 * s + Math.sin(legR) * 16 * s, 40 * s, 8 * s, 4 * s); ctx.fill();

    ctx.fillStyle = b.suit; rr(ctx, (tall ? -13 : -17) * s, -8 * s, (tall ? 26 : 34) * s, 28 * s, 10); ctx.fill();
    ctx.fillStyle = b.accent; ctx.fillRect((tall ? -13 : -17) * s, 6 * s, (tall ? 26 : 34) * s, 5 * s);

    limb(ctx, -14 * s, shoulder, -16 * s + Math.sin(armL) * 20 * s, shoulder + Math.cos(armL) * 18 * s, 7 * s, b.suit);
    limb(ctx, 14 * s, shoulder, 16 * s + Math.sin(armR) * 20 * s, shoulder + Math.cos(armR) * 18 * s, 7 * s, b.suit);
    ctx.fillStyle = b.skin;
    circ(ctx, -16 * s + Math.sin(armL) * 20 * s, shoulder + Math.cos(armL) * 18 * s, 4.5 * s); ctx.fill();
    circ(ctx, 16 * s + Math.sin(armR) * 20 * s, shoulder + Math.cos(armR) * 18 * s, 4.5 * s); ctx.fill();

    const hy = tall ? -28 * s : -24 * s;
    ctx.fillStyle = b.skin; circ(ctx, 0, hy, (tall ? 14 : 16) * s); ctx.fill();
    ctx.fillStyle = b.hat;
    ctx.beginPath(); ctx.arc(0, hy - 4 * s, (tall ? 14 : 16) * s, Math.PI, 0); ctx.fill();
    ctx.fillRect((tall ? -16 : -18) * s, hy - 4 * s, (tall ? 32 : 36) * s, 5 * s);
    if (react === 'slip' && rt > 0.4) { ctx.save(); ctx.translate(18 * s, hy - 16 * s); ctx.rotate(0.8); ctx.fillRect(-12 * s, 0, 24 * s, 5 * s); ctx.restore(); }

    ctx.fillStyle = '#fff';
    circ(ctx, -5 * s, hy, 4.4 * s * eye); ctx.fill(); circ(ctx, 6 * s, hy, 4.4 * s * eye); ctx.fill();
    ctx.fillStyle = '#222';
    circ(ctx, -5 * s, hy, 2 * s); ctx.fill(); circ(ctx, 6 * s, hy, 2 * s); ctx.fill();
    if ((b.courage || 100) < 50) {
      ctx.fillStyle = '#7ec8ff';
      circ(ctx, 12 * s, hy - 8 * s, 2.4 * s); ctx.fill();
    }

    ctx.strokeStyle = '#a05040'; ctx.fillStyle = '#a05040'; ctx.lineWidth = 2 * s;
    ctx.beginPath();
    if (mouth === 'shock' || mouth === 'scream') { ctx.arc(0, hy + 8 * s, 5 * s, 0, TAU); ctx.fill(); }
    else if (mouth === 'wipe') { ctx.arc(0, hy + 9 * s, 4 * s, 0.2, Math.PI - 0.2); ctx.stroke(); }
    else if (mouth === 'beak') { ctx.fillStyle = '#ff9f1c'; ctx.beginPath(); ctx.moveTo(-4 * s, hy + 6 * s); ctx.lineTo(8 * s, hy + 8 * s); ctx.lineTo(-4 * s, hy + 11 * s); ctx.fill(); }
    else if (mouth === 'nervous') { ctx.moveTo(-6 * s, hy + 8 * s); ctx.lineTo(6 * s, hy + 7 * s); ctx.stroke(); }
    else { ctx.arc(0, hy + 6 * s, 6 * s, 0.15, Math.PI - 0.15); ctx.stroke(); }
    ctx.stroke();

    if (b.cream) {
      ctx.fillStyle = 'rgba(255,250,240,.92)'; circ(ctx, 0, hy + 2 * s, 15 * s); ctx.fill();
      ctx.fillStyle = '#fff'; ell(ctx, -6 * s, hy + 12 * s, 4 * s, 8 * s); ctx.fill(); ell(ctx, 7 * s, hy + 14 * s, 3 * s, 7 * s); ctx.fill();
    }
    if (b.feathers) { ctx.fillStyle = '#f4e4c8'; for (let i = 0; i < 8; i++) { ell(ctx, Math.sin(i * 1.3) * 16 * s, -8 * s + i * 4 * s, 7 * s, 3 * s); ctx.fill(); } }
    if (b.spaghetti) { ctx.strokeStyle = '#f0c14b'; ctx.lineWidth = 3; for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.moveTo(-14 * s, hy + i * 4 * s); ctx.quadraticCurveTo(0, hy - 6 * s + i * 5 * s, 14 * s, hy + i * 4 * s); ctx.stroke(); } }
    if (b.slime) { ctx.fillStyle = 'rgba(125,255,106,.75)'; ell(ctx, 0, 12 * s, 20 * s, 10 * s); ctx.fill(); }
    if (b.paint) { ctx.fillStyle = b.paint; circ(ctx, 8 * s, hy, 8 * s); ctx.fill(); }
    if (react === 'slip' && rt < 0.8) {
      ctx.fillStyle = '#ffd84d'; ctx.font = `${Math.round(14 * s)}px sans-serif`;
      ctx.fillText('★', -16 * s, hy - 18 * s); ctx.fillText('★', 10 * s, hy - 22 * s);
    }
    ctx.restore();

    if (b.state === 'wave' || true) drawCourage(ctx, b);

    if (b.say) {
      ctx.save();
      ctx.font = '700 14px Fredoka, sans-serif';
      const tw = Math.min(240, ctx.measureText(b.say).width + 18);
      const viewW = ctx.canvas.clientWidth || window.innerWidth;
      const bx = Math.max(tw / 2 + 8, Math.min(viewW - tw / 2 - 8, b.x));
      const by = b.y - 118 - 10 * Math.min(s, 1.4);
      ctx.fillStyle = '#fff'; rr(ctx, bx - tw / 2, by, tw, 30, 10); ctx.fill();
      ctx.fillStyle = '#2a1840'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(b.say, bx, by + 16);
      ctx.restore();
    }
  }

  function drawBurglarOld(ctx, b, t) {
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

  function sheen(ctx, x, y, r) {
    ctx.fillStyle = 'rgba(255,255,255,.45)'; circ(ctx, x, y, r); ctx.fill();
  }

  function drawTrapIcon(ctx, id, x, y, s, t, armed, fireT) {
    ctx.save(); ctx.translate(x, y);
    const fire = fireT || 0;
    const wob = armed ? Math.sin(t * 8) * 1.5 * s : 0;
    ctx.translate(0, wob);
    ctx.fillStyle = 'rgba(40,20,10,.28)'; ell(ctx, 2 * s, 18 * s, 20 * s, 6 * s); ctx.fill();

    if (id === 'banana') {
      ctx.rotate(-0.35);
      const g = ctx.createLinearGradient(-16 * s, 0, 16 * s, 8 * s);
      g.addColorStop(0, '#ffe566'); g.addColorStop(0.5, '#f0c14b'); g.addColorStop(1, '#d4a017');
      ctx.strokeStyle = g; ctx.lineWidth = 11 * s; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-16 * s, 2 * s); ctx.quadraticCurveTo(0, 16 * s, 16 * s, -2 * s); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,220,.7)'; ctx.lineWidth = 3 * s;
      ctx.beginPath(); ctx.moveTo(-10 * s, 2 * s); ctx.quadraticCurveTo(0, 10 * s, 10 * s, 0); ctx.stroke();
      ctx.fillStyle = '#6a3a18'; circ(ctx, -16 * s, 2 * s, 3.2 * s); ctx.fill(); circ(ctx, 16 * s, -2 * s, 3.2 * s); ctx.fill();
      if (fire) { ctx.rotate(fire * 4); ctx.globalAlpha = Math.max(0, 1 - fire); }
    } else if (id === 'pie') {
      ctx.fillStyle = '#c9842a'; ell(ctx, 0, 8 * s, 18 * s, 7 * s); ctx.fill();
      ctx.fillStyle = '#e8b15a'; ell(ctx, 0, 4 * s, 17 * s, 8 * s); ctx.fill();
      ctx.fillStyle = '#fffaf0'; circ(ctx, 0, 0, 13 * s); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.moveTo(-8 * s, 2 * s); ctx.quadraticCurveTo(-2 * s, -16 * s, 4 * s, -2 * s); ctx.quadraticCurveTo(10 * s, -14 * s, 8 * s, 2 * s); ctx.fill();
      ctx.fillStyle = '#ff8fb1'; circ(ctx, 1 * s, -8 * s, 3.5 * s); ctx.fill();
      sheen(ctx, -5 * s, -3 * s, 3 * s);
      if (fire) { ctx.translate(fire * 40 * s, -fire * 50 * s); ctx.rotate(fire * 6); }
    } else if (id === 'glove') {
      const ext = fire ? Math.min(1, fire * 2) : 0.15 + (armed ? Math.sin(t * 10) * 0.05 : 0);
      ctx.strokeStyle = '#b0b6c0'; ctx.lineWidth = 4 * s;
      for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(0, 16 * s - i * 5 * s * (0.4 + ext), 7 * s, 0.2, Math.PI - 0.2); ctx.stroke(); }
      ctx.fillStyle = '#8a3a22'; rr(ctx, -10 * s, 12 * s, 20 * s, 8 * s, 3); ctx.fill();
      ctx.save(); ctx.translate(0, -10 * s - ext * 28 * s);
      ctx.fillStyle = '#e23b3b'; rr(ctx, -13 * s, -8 * s, 26 * s, 22 * s, 10); ctx.fill();
      ctx.fillStyle = '#ff6b6b'; rr(ctx, -8 * s, -14 * s, 10 * s, 12 * s, 5); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillRect(-13 * s, 10 * s, 26 * s, 6 * s);
      sheen(ctx, -4 * s, -2 * s, 4 * s);
      ctx.restore();
    } else if (id === 'balloon') {
      [['#4dc4ff', -8], ['#ff5d8f', 6], ['#ffd84d', 0]].forEach((b, i) => {
        ctx.fillStyle = b[0]; ell(ctx, b[1] * s, -2 * s - i * 2 * s, 8 * s, 10 * s); ctx.fill();
        sheen(ctx, b[1] * s - 2 * s, -6 * s, 2.4 * s);
        ctx.strokeStyle = '#fff'; ctx.beginPath(); ctx.moveTo(b[1] * s, 8 * s); ctx.lineTo(b[1] * s, 16 * s); ctx.stroke();
      });
      if (fire) { ctx.globalAlpha = Math.max(0, 1 - fire); ctx.scale(1 + fire, 1 + fire); }
    } else if (id === 'bubble') {
      ctx.fillStyle = '#c9a227'; rr(ctx, -16 * s, 2 * s, 22 * s, 14 * s, 4); ctx.fill();
      ctx.fillStyle = '#8a6a20'; ctx.fillRect(-6 * s, -2 * s, 18 * s, 8 * s);
      ctx.fillStyle = '#dfefff'; circ(ctx, 12 * s, 0, 7 * s); ctx.fill();
      ctx.strokeStyle = '#9be7ff'; ctx.lineWidth = 2;
      circ(ctx, 4 * s, -12 * s, 8 * s); ctx.stroke(); circ(ctx, 14 * s, -16 * s, 5 * s); ctx.stroke();
      if (fire) { circ(ctx, 10 * s, -20 * s - fire * 20, 10 * s + fire * 16); ctx.stroke(); }
    } else if (id === 'ball') {
      const bounce = fire ? Math.abs(Math.sin(fire * 12)) * 16 * s : 0;
      ctx.translate(fire * 30 * s, -bounce);
      ctx.fillStyle = '#ff8a3d'; circ(ctx, 0, 2 * s, 15 * s); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 2 * s, 15 * s, 0.3, 2.2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-15 * s, 2 * s); ctx.quadraticCurveTo(0, -6 * s, 15 * s, 2 * s); ctx.stroke();
      sheen(ctx, -5 * s, -4 * s, 4 * s);
    } else if (id === 'confetti') {
      ctx.fillStyle = '#ff5d8f'; rr(ctx, -10 * s, -4 * s, 20 * s, 18 * s, 4); ctx.fill();
      ctx.fillStyle = '#ffd84d'; ctx.fillRect(-10 * s, 2 * s, 20 * s, 4 * s);
      ctx.fillStyle = '#fff'; ctx.font = `800 ${Math.round(8 * s)}px Fredoka`; ctx.fillText('POP', -8 * s, 8 * s);
      if (fire) { ['#ff5d8f', '#ffd84d', '#4dc4ff', '#5fd36a'].forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect((-16 + i * 8) * s, (-20 - fire * 30 + (i % 2) * 8) * s, 5 * s, 8 * s); }); }
    } else if (id === 'feather') {
      ctx.fillStyle = '#8a6a40'; rr(ctx, -8 * s, 8 * s, 16 * s, 10 * s, 3); ctx.fill();
      for (let i = 0; i < 5; i++) {
        ctx.save(); ctx.rotate(-0.6 + i * 0.3 + (fire ? Math.sin(t * 20 + i) * 0.4 : 0));
        ctx.fillStyle = i % 2 ? '#fff6e8' : '#f0d8b0'; ell(ctx, 0, -10 * s, 5 * s, 16 * s); ctx.fill();
        ctx.strokeStyle = '#c9a227'; ctx.beginPath(); ctx.moveTo(0, -24 * s); ctx.lineTo(0, 4 * s); ctx.stroke();
        ctx.restore();
      }
    } else if (id === 'string') {
      ctx.fillStyle = '#3a8ee6'; rr(ctx, -8 * s, 0, 16 * s, 18 * s, 4); ctx.fill();
      ctx.fillStyle = '#ff5d8f'; ctx.fillRect(-8 * s, 0, 16 * s, 5 * s);
      ctx.strokeStyle = '#7dffb3'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(10 * s, -16 * s, -4 * s, -18 * s); ctx.stroke();
      if (fire) { ctx.strokeStyle = '#ff8fb1'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(24 * s, -20 * s); ctx.stroke(); }
    } else if (id === 'ducks') {
      ctx.fillStyle = '#c9842a'; rr(ctx, -16 * s, 6 * s, 32 * s, 12 * s, 3); ctx.fill();
      [[-8, 0], [4, -4], [10, 2]].forEach((d, i) => {
        const hop = fire ? Math.sin(fire * 10 + i) * 10 * s : 0;
        ctx.fillStyle = '#ffe566'; ell(ctx, d[0] * s, d[1] * s - hop, 9 * s, 6 * s); ctx.fill();
        circ(ctx, d[0] * s + 6 * s, d[1] * s - 5 * s - hop, 5 * s); ctx.fill();
        ctx.fillStyle = '#ff7a18'; ctx.fillRect(d[0] * s + 10 * s, d[1] * s - 5 * s - hop, 5 * s, 2 * s);
        ctx.fillStyle = '#222'; circ(ctx, d[0] * s + 7 * s, d[1] * s - 6 * s - hop, 1.2 * s); ctx.fill();
      });
    } else if (id === 'pillow') {
      ctx.fillStyle = '#8a6a40'; rr(ctx, -6 * s, 8 * s, 12 * s, 12 * s, 2); ctx.fill();
      ctx.save(); ctx.translate(fire * 36 * s, -fire * 20 * s); ctx.rotate(fire * 3);
      ctx.fillStyle = '#efe4ff'; rr(ctx, -16 * s, -10 * s, 32 * s, 20 * s, 8); ctx.fill();
      ctx.strokeStyle = '#c9b0ef'; ctx.strokeRect(-12 * s, -6 * s, 24 * s, 12 * s);
      ctx.restore();
    } else if (id === 'spaghetti') {
      ctx.fillStyle = '#c0c6ce'; ell(ctx, 0, 8 * s, 16 * s, 7 * s); ctx.fill();
      ctx.fillStyle = '#e85d4c'; ell(ctx, 0, 4 * s, 14 * s, 6 * s); ctx.fill();
      ctx.strokeStyle = '#f0c14b'; ctx.lineWidth = 3;
      for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-12 * s, 2 * s); ctx.quadraticCurveTo((i - 2) * 4 * s, -12 * s - (fire ? 16 * s : 0), 12 * s, 0); ctx.stroke(); }
    } else if (id === 'snowball') {
      ctx.translate(fire * 40 * s, 0);
      ctx.fillStyle = '#f4fbff'; circ(ctx, 0, 2 * s, 16 * s); ctx.fill();
      ctx.fillStyle = '#d6e8f5'; circ(ctx, 4 * s, 6 * s, 10 * s); ctx.fill();
      sheen(ctx, -5 * s, -4 * s, 4 * s);
    } else if (id === 'slime') {
      ctx.fillStyle = 'rgba(80,220,70,.35)'; ell(ctx, 0, 10 * s, 22 * s, 8 * s); ctx.fill();
      ctx.fillStyle = '#7dff6a'; ell(ctx, 0, 8 * s, 18 * s, 8 * s); ctx.fill();
      ctx.fillStyle = '#d8ffb0'; ell(ctx, -4 * s, 5 * s, 6 * s, 3 * s); ctx.fill();
      ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 4); ctx.fillStyle = '#b6ff7a'; circ(ctx, 8 * s, 4 * s, 3 * s); ctx.fill(); ctx.globalAlpha = 1;
    } else if (id === 'whoopee') {
      ctx.fillStyle = '#ff8fb1'; ell(ctx, 0, 6 * s, 18 * s, 9 * s); ctx.fill();
      ctx.fillStyle = '#ffd0e0'; ell(ctx, 0, 4 * s, 12 * s, 5 * s); ctx.fill();
      ctx.fillStyle = '#fff'; circ(ctx, 0, 4 * s, 3 * s); ctx.fill();
      if (fire) { ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.font = `800 ${Math.round(12 * s)}px Fredoka`; ctx.fillText('PFFFT', -16 * s, -12 * s); }
    } else if (id === 'snowman') {
      ctx.fillStyle = '#fff'; circ(ctx, 0, 10 * s, 12 * s); ctx.fill(); circ(ctx, 0, -4 * s, 9 * s); ctx.fill();
      ctx.fillStyle = '#222'; circ(ctx, -3 * s, -6 * s, 1.6 * s); ctx.fill(); circ(ctx, 3 * s, -6 * s, 1.6 * s); ctx.fill();
      ctx.fillStyle = '#ff7a18'; ctx.beginPath(); ctx.moveTo(0, -3 * s); ctx.lineTo(8 * s, -1 * s); ctx.lineTo(0, 1 * s); ctx.fill();
      ctx.fillStyle = '#2a2118'; ctx.fillRect(-8 * s, -14 * s, 16 * s, 4 * s); ctx.fillRect(-5 * s, -22 * s, 10 * s, 10 * s);
      ctx.fillStyle = '#d4242a'; ctx.fillRect(-6 * s, 0, 12 * s, 4 * s);
      if (fire) { ctx.rotate(Math.sin(t * 20) * 0.2); }
    } else if (id === 'popcorn') {
      ctx.fillStyle = '#e23b3b'; ctx.beginPath(); ctx.moveTo(-12 * s, 14 * s); ctx.lineTo(-8 * s, -2 * s); ctx.lineTo(8 * s, -2 * s); ctx.lineTo(12 * s, 14 * s); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillRect(-8 * s, 2 * s, 4 * s, 12 * s); ctx.fillRect(2 * s, 2 * s, 4 * s, 12 * s);
      [[-4, -8], [3, -10], [0, -4], [6, -6]].forEach(p => { ctx.fillStyle = '#fff6d0'; circ(ctx, p[0] * s, p[1] * s - (fire ? 18 * s : 0), 4 * s); ctx.fill(); });
    } else if (id === 'paint') {
      ctx.fillStyle = '#dfe7ee'; rr(ctx, -10 * s, -2 * s, 14 * s, 18 * s, 3); ctx.fill();
      ctx.fillStyle = '#5ad0ff'; ctx.fillRect(-10 * s, 4 * s, 14 * s, 8 * s);
      ctx.fillStyle = '#c9842a'; ctx.fillRect(4 * s, -10 * s, 4 * s, 22 * s);
      ctx.fillStyle = '#ff5d8f'; circ(ctx, 6 * s, -12 * s, 5 * s); ctx.fill();
      if (fire) { ctx.fillStyle = '#ffd84d'; circ(ctx, 16 * s, -8 * s, 6 * s); ctx.fill(); ctx.fillStyle = '#5fd36a'; circ(ctx, -16 * s, 0, 5 * s); ctx.fill(); }
    } else {
      ctx.fillStyle = '#ffd84d'; circ(ctx, 0, 0, 12 * s); ctx.fill();
    }
    if (armed && !fire) { ctx.strokeStyle = 'rgba(255,216,77,.9)'; ctx.lineWidth = 2; ctx.setLineDash([4, 4]); circ(ctx, 0, 0, 24 * s); ctx.stroke(); ctx.setLineDash([]); }
    ctx.restore();
  }

  const PLAN = {
    yard: [0.04, 0.16, 0.28, 0.24], porch: [0.34, 0.16, 0.30, 0.24], bath: [0.66, 0.16, 0.28, 0.24],
    living: [0.04, 0.42, 0.44, 0.26], kitchen: [0.50, 0.42, 0.44, 0.26],
    stairs: [0.04, 0.70, 0.22, 0.22], play: [0.28, 0.70, 0.32, 0.22], bedroom: [0.62, 0.70, 0.32, 0.22],
    secret: [0.36, 0.42, 0.22, 0.18],
  };

  function battleBox(W, H) {
    const top = Math.max(108, H * 0.16);
    const bot = H - Math.max(118, H * 0.2);
    return { x: W * 0.04, y: top, w: W * 0.92, h: Math.max(180, bot - top) };
  }

  function battleLayout(W, H, rooms, path, padCount) {
    padCount = padCount || (W < 560 ? 2 : 3);
    const box = battleBox(W, H);
    const out = { box, rooms: {}, pads: [] };
    (rooms || []).forEach(id => {
      const p = PLAN[id] || [0.1, 0.2, 0.3, 0.2];
      const r = { id, x: box.x + p[0] * box.w, y: box.y + p[1] * box.h, w: p[2] * box.w, h: p[3] * box.h };
      out.rooms[id] = r;
      const n = r.w < 110 ? 1 : (padCount || 2);
      for (let i = 0; i < n; i++) {
        out.pads.push({
          id: id + '_' + i, room: id, i,
          x: r.x + r.w * (n === 1 ? 0.5 : n === 2 ? (0.32 + i * 0.36) : (0.22 + i * 0.28)),
          y: r.y + r.h * 0.64,
        });
      }
    });
    out.path = path || [];
    return out;
  }

  function drawBattlePlan(ctx, W, H, t, rooms, path, placed, selectedRoom) {
    const layout = battleLayout(W, H, rooms, path, W < 560 ? 2 : 3);
    const box = layout.box;
    ctx.save();
    ctx.fillStyle = '#f3e2b8'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(90,140,190,.28)'; ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 22) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y < H; y += 22) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,248,230,.55)'; rr(ctx, box.x - 8, box.y - 8, box.w + 16, box.h + 16, 12); ctx.fill();

    ctx.save(); ctx.translate(W * 0.5, box.y - 6); ctx.rotate(-0.04);
    ctx.fillStyle = '#b4232c'; ctx.font = '900 28px Fredoka, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('BATTLE PLAN', 0, 0);
    ctx.restore();
    ctx.fillStyle = '#5a3a22'; ctx.font = '700 13px Fredoka, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('crayon map  ·  trap zones  ·  burglar route', W * 0.5, box.y + 14);

    Object.keys(layout.rooms).forEach(id => {
      const r = layout.rooms[id];
      ctx.fillStyle = id === selectedRoom ? 'rgba(255,236,170,.95)' : 'rgba(255,250,235,.88)';
      ctx.strokeStyle = '#5a3a22'; ctx.lineWidth = 3;
      rr(ctx, r.x, r.y, r.w, r.h, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#7a2a10'; ctx.font = '800 14px Fredoka, sans-serif'; ctx.textAlign = 'left';
      ctx.fillText((D.ROOMS[id] && D.ROOMS[id].name) || id, r.x + 8, r.y + 18);
      ctx.strokeStyle = '#8a5a32'; ctx.lineWidth = 2;
      ctx.strokeRect(r.x + r.w - 16, r.y + r.h * 0.45, 10, 16);
    });

    const pts = (path || []).map(id => layout.rooms[id]).filter(Boolean);
    if (pts.length) {
      ctx.setLineDash([8, 6]); ctx.lineWidth = 3;
      ctx.strokeStyle = '#d4242a';
      ctx.beginPath();
      pts.forEach((r, i) => { const x = r.x + r.w * 0.5, y = r.y + r.h * 0.5; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
      ctx.stroke();
      const tip = pts[pts.length - 1];
      ctx.fillStyle = '#d4242a';
      ctx.beginPath(); ctx.moveTo(tip.x + tip.w * 0.5, tip.y + tip.h * 0.5); ctx.lineTo(tip.x + tip.w * 0.5 - 10, tip.y + tip.h * 0.5 - 6); ctx.lineTo(tip.x + tip.w * 0.5 - 10, tip.y + tip.h * 0.5 + 6); ctx.fill();
      ctx.strokeStyle = '#2d6cdf';
      ctx.beginPath();
      pts.slice().reverse().forEach((r, i) => { const x = r.x + r.w * 0.28, y = r.y + r.h * 0.78; if (i) ctx.lineTo(x, y); else ctx.moveTo(pts[pts.length - 1].x + pts[pts.length - 1].w * 0.28, pts[pts.length - 1].y + pts[pts.length - 1].h * 0.78); });
      ctx.stroke();
      const back = pts[0];
      ctx.fillStyle = '#2d6cdf';
      ctx.beginPath(); ctx.moveTo(back.x + back.w * 0.28, back.y + back.h * 0.78); ctx.lineTo(back.x + back.w * 0.28 + 10, back.y + back.h * 0.78 - 6); ctx.lineTo(back.x + back.w * 0.28 + 10, back.y + back.h * 0.78 + 6); ctx.fill();
      ctx.setLineDash([]);
      ctx.fillStyle = '#d4242a'; ctx.font = '800 12px Fredoka'; ctx.textAlign = 'left';
      ctx.fillText('red = burglar in', box.x + 8, box.y + box.h - 8);
      ctx.fillStyle = '#2d6cdf'; ctx.fillText('blue = retreat', box.x + 120, box.y + box.h - 8);
    }

    layout.pads.forEach(p => {
      const pl = placed && placed[p.id];
      ctx.strokeStyle = '#d4242a'; ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
      circ(ctx, p.x, p.y, 16); ctx.stroke(); ctx.setLineDash([]);
      if (pl) drawTrapIcon(ctx, pl.trap, p.x, p.y - 4, 0.7, t, false, 0);
      else { ctx.fillStyle = '#7a2a10'; ctx.font = '800 14px Fredoka'; ctx.textAlign = 'center'; ctx.fillText('+', p.x, p.y + 4); }
    });
    ctx.restore();
    return layout;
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
      else if (p.kind === 'call') {
        ctx.font = '800 16px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const label = p.text || ''; const tw = ctx.measureText(label).width + 16;
        ctx.fillStyle = 'rgba(255,255,255,.94)'; rr(ctx, p.x - tw / 2, p.y - 12, tw, 24, 10); ctx.fill();
        ctx.fillStyle = '#b4232c'; ctx.fillText(label, p.x, p.y);
      }
      else if (p.kind === 'confetti') { ctx.fillRect(p.x, p.y, p.r, p.r * 0.5); }
      else { circ(ctx, p.x, p.y, p.r); ctx.fill(); }
      ctx.restore();
    });
  }

  function iconCanvas(id, size) {
    const c = document.createElement('canvas'); c.width = size; c.height = size;
    const g = c.getContext('2d');
    drawTrapIcon(g, id, size / 2, size / 2 + 2, size / 48, 0, false, 0);
    return c;
  }

  return { drawRoom, drawKid, drawBurglar, drawTrapIcon, drawPad, drawFx, snow, sky, iconCanvas, rr, drawBattlePlan, battleLayout, courageMood };
})();
