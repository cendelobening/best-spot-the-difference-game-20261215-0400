// paint.js — procedural postcard painters for Twin Postcards: The Lantern Atlas.
// Every scene is painted twice (variant 0 = Postcard A, variant 1 = Postcard B);
// the branch points inside each painter are exactly the catalogued differences.
export const PW = 572;
export const PH = 470;

export function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function circ(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
function ell(c, x, y, rx, ry, col, rot = 0) {
  c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 7); c.fill();
}
function poly(c, pts, col) {
  c.fillStyle = col; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); c.fill();
}
function line(c, x1, y1, x2, y2, col, w = 2) {
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
}
function sky(c, stops) {
  const g = c.createLinearGradient(0, 0, 0, PH);
  for (const [p, col] of stops) g.addColorStop(p, col);
  c.fillStyle = g; c.fillRect(0, 0, PW, PH);
}
function glow(c, x, y, r, col) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
}
function cloud(c, x, y, s, col) {
  ell(c, x, y, 34 * s, 13 * s, col); ell(c, x - 24 * s, y + 4 * s, 22 * s, 10 * s, col);
  ell(c, x + 26 * s, y + 4 * s, 24 * s, 11 * s, col); ell(c, x + 2 * s, y - 9 * s, 20 * s, 12 * s, col);
}
function bird(c, x, y, s, col) {
  c.strokeStyle = col; c.lineWidth = 2.2 * s; c.lineCap = 'round';
  c.beginPath(); c.arc(x - 7 * s, y, 7 * s, Math.PI * 1.15, Math.PI * 1.95); c.stroke();
  c.beginPath(); c.arc(x + 7 * s, y, 7 * s, Math.PI * 1.05, Math.PI * 1.85); c.stroke();
}
function sparkle(c, x, y, r, col) {
  poly(c, [[x, y - r], [x + r * 0.28, y - r * 0.28], [x + r, y], [x + r * 0.28, y + r * 0.28],
           [x, y + r], [x - r * 0.28, y + r * 0.28], [x - r, y], [x - r * 0.28, y - r * 0.28]], col);
}
function grain(c, seed, n = 700, alpha = 0.05) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    c.fillStyle = r() > 0.5 ? `rgba(255,250,235,${alpha})` : `rgba(20,16,40,${alpha})`;
    c.fillRect(r() * PW, r() * PH, 1.6, 1.6);
  }
}
function vignette(c, strength = 0.22) {
  const g = c.createRadialGradient(PW / 2, PH / 2, PH * 0.42, PW / 2, PH / 2, PH * 0.95);
  g.addColorStop(0, 'rgba(10,8,30,0)'); g.addColorStop(1, `rgba(10,8,30,${strength})`);
  c.fillStyle = g; c.fillRect(0, 0, PW, PH);
}
function lantern(c, x, y, r, col) {
  glow(c, x, y, r * 3.1, 'rgba(255,190,90,0.35)');
  ell(c, x, y, r * 0.82, r, col);
  c.strokeStyle = 'rgba(90,40,20,0.35)'; c.lineWidth = 1.2;
  for (const k of [-0.45, 0, 0.45]) {
    c.beginPath(); c.ellipse(x, y, Math.abs(r * 0.82 * Math.cos(k * 1.9)) + 1, r, 0, 0, 7); c.stroke();
  }
  rr(c, x - r * 0.4, y - r - 3, r * 0.8, 5, 2); c.fillStyle = '#5a3a22'; c.fill();
  line(c, x, y + r, x, y + r + 7, '#c94f38', 2);
  circ(c, x, y + r + 9, 2.4, '#e8b13c');
}
function stringLights(c, x1, y1, x2, y2, sag, n, cols, opts = {}) {
  c.strokeStyle = 'rgba(40,30,50,0.55)'; c.lineWidth = 1.6;
  c.beginPath(); c.moveTo(x1, y1);
  c.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag * 2, x2, y2); c.stroke();
  for (let i = 0; i < n; i++) {
    if (i === opts.skip) continue;
    const t = (i + 0.5) / n;
    const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag * 2) + t * t * y2;
    const col = i === opts.swap ? opts.swapCol : cols[i % cols.length];
    line(c, x, y, x, y + 6, 'rgba(40,30,50,0.6)', 1.4);
    lantern(c, x, y + 15, opts.r || 9, col);
  }
}
function house(c, x, y, w, h, wall, roof, litSeed = 1, litCount = 99) {
  c.fillStyle = wall; c.fillRect(x, y, w, h);
  c.fillStyle = 'rgba(0,0,0,0.08)'; c.fillRect(x + w - 9, y, 9, h);
  poly(c, [[x - 6, y + 2], [x + w / 2, y - h * 0.42], [x + w + 6, y + 2]], roof);
  const r = rng(litSeed);
  let lit = 0;
  for (let wy = y + 16; wy < y + h - 18; wy += 34) {
    for (let wx = x + 12; wx < x + w - 16; wx += 30) {
      const on = r() > 0.28 && lit < litCount;
      if (on) lit++;
      rr(c, wx, wy, 15, 20, 3);
      c.fillStyle = on ? '#ffd97a' : '#33455e'; c.fill();
      c.strokeStyle = 'rgba(60,40,30,0.5)'; c.lineWidth = 1.4; c.stroke();
      line(c, wx + 7.5, wy, wx + 7.5, wy + 20, 'rgba(60,40,30,0.45)', 1.2);
    }
  }
}
function person(c, x, y, s, shirt, hat, skin = '#e8b58c') {
  ell(c, x, y + 34 * s, 15 * s, 4.5 * s, 'rgba(20,16,40,0.25)');
  poly(c, [[x - 11 * s, y + 34 * s], [x - 8 * s, y + 6 * s], [x + 8 * s, y + 6 * s], [x + 11 * s, y + 34 * s]], shirt);
  circ(c, x, y - 2 * s, 8.5 * s, skin);
  if (hat) {
    ell(c, x, y - 8 * s, 13 * s, 3.4 * s, hat);
    rr(c, x - 7.5 * s, y - 17 * s, 15 * s, 10 * s, 3 * s); c.fillStyle = hat; c.fill();
  }
}
function cat(c, x, y, s, col, flip = 1, stripes = false) {
  ell(c, x, y, 17 * s, 10 * s, col);
  circ(c, x + 15 * s * flip, y - 8 * s, 8.5 * s, col);
  poly(c, [[x + 9 * s * flip, y - 14 * s], [x + 11 * s * flip, y - 22 * s], [x + 15 * s * flip, y - 15 * s]], col);
  poly(c, [[x + 16 * s * flip, y - 15 * s], [x + 20 * s * flip, y - 22 * s], [x + 22 * s * flip, y - 13 * s]], col);
  c.strokeStyle = col; c.lineWidth = 4.5 * s; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - 15 * s * flip, y - 2 * s);
  c.quadraticCurveTo(x - 26 * s * flip, y - 14 * s, x - 20 * s * flip, y - 24 * s); c.stroke();
  if (stripes) for (let i = 0; i < 3; i++) line(c, x - 6 * s + i * 7 * s, y - 9 * s, x - 4 * s + i * 7 * s, y + 2 * s, 'rgba(60,40,30,0.55)', 2.4 * s);
  circ(c, x + 18 * s * flip, y - 9 * s, 1.5 * s, '#223');
}
function pine(c, x, y, s, col, snow = false) {
  c.fillStyle = '#4a3220'; c.fillRect(x - 3 * s, y - 12 * s, 6 * s, 12 * s);
  for (let i = 0; i < 3; i++) {
    const w = (30 - i * 7) * s, top = y - (34 + i * 24) * s;
    poly(c, [[x - w, y - 8 * s - i * 22 * s], [x, top], [x + w, y - 8 * s - i * 22 * s]], col);
    if (snow) poly(c, [[x - w * 0.45, top + 13 * s], [x, top], [x + w * 0.45, top + 13 * s]], 'rgba(240,246,255,0.9)');
  }
}
function flag(c, x, y, col, dir = 1) {
  line(c, x, y - 26, x, y + 14, '#4a3a2a', 3);
  c.fillStyle = col; c.beginPath();
  c.moveTo(x, y - 26);
  c.quadraticCurveTo(x + 20 * dir, y - 30, x + 34 * dir, y - 19);
  c.quadraticCurveTo(x + 18 * dir, y - 13, x, y - 10);
  c.closePath(); c.fill();
}
function clockFace(c, x, y, r, hourAngle, minAngle) {
  circ(c, x, y, r + 5, '#7a4a2a'); circ(c, x, y, r, '#fdf6e0');
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    line(c, x + Math.sin(a) * (r - 6), y - Math.cos(a) * (r - 6),
         x + Math.sin(a) * (r - 2), y - Math.cos(a) * (r - 2), '#5a4632', 2);
  }
  line(c, x, y, x + Math.sin(hourAngle) * r * 0.52, y - Math.cos(hourAngle) * r * 0.52, '#33302a', 4);
  line(c, x, y, x + Math.sin(minAngle) * r * 0.78, y - Math.cos(minAngle) * r * 0.78, '#c94f38', 3);
  circ(c, x, y, 3.4, '#33302a');
}
function water(c, y0, colA, colB, seed, t) {
  const g = c.createLinearGradient(0, y0, 0, PH);
  g.addColorStop(0, colA); g.addColorStop(1, colB);
  c.fillStyle = g; c.fillRect(0, y0, PW, PH - y0);
  const r = rng(seed);
  for (let i = 0; i < 90; i++) {
    const x = r() * PW, y = y0 + 8 + r() * (PH - y0 - 16), w = 10 + r() * 30;
    c.strokeStyle = `rgba(255,240,200,${0.10 + r() * 0.22})`; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x + Math.sin(t * 1.4 + i) * 3, y);
    c.lineTo(x + w + Math.sin(t * 1.4 + i) * 3, y); c.stroke();
  }
}
function boat(c, x, y, s, hull, sailCol, stripe) {
  ell(c, x, y + 26 * s, 46 * s, 6 * s, 'rgba(10,20,40,0.30)');
  line(c, x, y - 74 * s, x, y + 8 * s, '#5a3a22', 3.4 * s);
  poly(c, [[x + 3 * s, y - 72 * s], [x + 3 * s, y + 4 * s], [x + 40 * s, y + 4 * s]], sailCol);
  if (stripe) poly(c, [[x + 3 * s, y - 34 * s], [x + 3 * s, y - 14 * s], [x + 22 * s, y - 14 * s], [x + 13 * s, y - 34 * s]], '#c94f38');
  poly(c, [[x - 3 * s, y - 62 * s], [x - 3 * s, y + 4 * s], [x - 30 * s, y + 4 * s]], '#f3e3c2');
  poly(c, [[x - 48 * s, y + 6 * s], [x + 48 * s, y + 6 * s], [x + 34 * s, y + 24 * s], [x - 34 * s, y + 24 * s]], hull);
  for (let i = -1; i <= 1; i++) circ(c, x + i * 20 * s, y + 14 * s, 3.6 * s, '#ffd97a');
}

// ---------------------------------------------------------------- Harbor Dawn
function paintHarbor(c, v, t) {
  sky(c, [[0, '#7fb2d9'], [0.42, '#f2c98a'], [0.68, '#f7a56b'], [1, '#e8836b']]);
  // DIFF 1: sun rays (A) vs plain sun (B)
  glow(c, 150, 96, 120, 'rgba(255,214,130,0.55)');
  if (v === 0) {
    c.strokeStyle = 'rgba(255,196,92,0.85)'; c.lineWidth = 5; c.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + 0.2;
      c.beginPath();
      c.moveTo(150 + Math.cos(a) * 44, 96 + Math.sin(a) * 44);
      c.lineTo(150 + Math.cos(a) * 62, 96 + Math.sin(a) * 62); c.stroke();
    }
  }
  circ(c, 150, 96, 36, '#ffd97a'); circ(c, 150, 96, 29, '#ffe9a8');
  cloud(c, 320, 66, 1.05, 'rgba(255,244,224,0.92)');
  cloud(c, 470, 120, 0.8, 'rgba(255,238,214,0.85)');
  cloud(c, 66, 150, 0.7, 'rgba(255,240,220,0.8)');
  bird(c, 250, 118, 1, '#4a4a66'); bird(c, 292, 138, 0.8, '#4a4a66'); bird(c, 400, 84, 0.9, '#4a4a66');
  // distant headland + far shore lights
  poly(c, [[0, 300], [90, 238], [190, 282], [270, 300], [270, 372], [0, 372]], 'rgba(90,90,140,0.45)');
  poly(c, [[330, 372], [420, 292], [520, 322], [572, 300], [572, 372]], 'rgba(80,84,132,0.40)');
  // lighthouse on the left point
  poly(c, [[18, 372], [52, 330], [104, 330], [128, 372]], '#6b5a6e');
  for (let i = 0; i < 4; i++) {
    const y = 338 - i * 34, w = 21 - i * 2.4;
    // DIFF 2: stripe colour red (A) vs teal (B)
    c.fillStyle = i % 2 === 0 ? (v === 0 ? '#c94f38' : '#1f8a80') : '#fdf3e0';
    c.beginPath();
    c.moveTo(74 - w, y); c.lineTo(74 + w, y); c.lineTo(74 + w - 2.4, y - 34); c.lineTo(74 - w + 2.4, y - 34);
    c.closePath(); c.fill();
  }
  rr(c, 60, 176, 28, 26, 4); c.fillStyle = '#33455e'; c.fill();
  glow(c, 74, 189, 52, 'rgba(255,220,140,0.65)');
  circ(c, 74, 189, 9, '#ffe9a8');
  poly(c, [[54, 178], [74, 158], [94, 178]], '#8a3b2e');
  line(c, 74, 158, 74, 146, '#4a3a2a', 3); circ(c, 74, 144, 3.4, '#e8b13c');
  // town row
  house(c, 128, 268, 74, 104, '#e8a2a2', '#8a4a5e', 17, v === 0 ? 99 : 0); // DIFF 6: lit windows
  house(c, 206, 282, 66, 90, '#a8c8d8', '#5e6e9e', 22);
  // chimney smoke — DIFF 10: present (A) vs gone (B)
  c.fillStyle = '#7a5a4a'; c.fillRect(228, 246, 13, 22);
  if (v === 0) {
    ell(c, 238, 232, 11, 8, 'rgba(255,250,240,0.9)');
    ell(c, 252, 214, 15, 10, 'rgba(255,250,240,0.8)');
    ell(c, 272, 194, 19, 12, 'rgba(255,250,240,0.65)');
  }
  // cafe with awning — DIFF 5: striped (A) vs plain teal (B)
  c.fillStyle = '#f3ddba'; c.fillRect(278, 262, 104, 110);
  poly(c, [[270, 264], [330, 224], [390, 264]], '#a8503c');
  rr(c, 292, 272, 76, 22, 4); c.fillStyle = '#fdf6e0'; c.fill();
  c.fillStyle = '#6e3a2a'; c.font = 'bold 13px Georgia, serif'; c.textAlign = 'center';
  c.fillText('CAFÉ LUMEN', 330, 288);
  for (let i = 0; i < 6; i++) {
    c.fillStyle = v === 0 ? (i % 2 ? '#fdf3e0' : '#c94f38') : '#1f8a80';
    poly(c, [[286 + i * 15, 300], [301 + i * 15, 300], [298 + i * 15, 322], [289 + i * 15, 322]], c.fillStyle);
  }
  rr(c, 318, 330, 24, 42, 8); c.fillStyle = '#6e4a30'; c.fill();
  circ(c, 337, 352, 2.6, '#e8b13c');
  rr(c, 292, 330, 18, 24, 3); c.fillStyle = '#ffd97a'; c.fill();
  rr(c, 350, 330, 18, 24, 3); c.fillStyle = '#ffd97a'; c.fill();
  house(c, 388, 276, 62, 96, '#c8d8a8', '#6e7e4a', 33);
  // clock tower — DIFF 3 flag colour, DIFF 4 clock time
  c.fillStyle = '#e6d3ae'; c.fillRect(462, 196, 52, 176);
  c.fillStyle = 'rgba(0,0,0,0.07)'; c.fillRect(502, 196, 12, 176);
  poly(c, [[454, 198], [488, 152], [522, 198]], '#7a4a5e');
  flag(c, 488, 128, v === 0 ? '#c94f38' : '#1f8a80');
  clockFace(c, 488, 238, 24, v === 0 ? 1.9 : 5.6, v === 0 ? 5.2 : 0.7);
  rr(c, 478, 292, 20, 30, 9); c.fillStyle = '#33455e'; c.fill();
  rr(c, 478, 336, 20, 36, 9); c.fillStyle = '#6e4a30'; c.fill();
  house(c, 520, 292, 52, 80, '#d8b8d0', '#7a5a8e', 44);
  // lantern string across the quay — DIFF 9: one lantern swapped colour
  stringLights(c, 120, 252, 462, 238, 26, 7,
    ['#e86a4a', '#f2b13c', '#2ea89a', '#e86a8a'],
    { r: 10, swap: v === 1 ? 3 : -1, swapCol: '#7a5ae8' });
  // quay + water
  c.fillStyle = '#8a6a52'; c.fillRect(0, 372, PW, 14);
  water(c, 386, '#3e7ea6', '#24506e', 7, t);
  glow(c, 150, 420, 90, 'rgba(255,200,110,0.28)');
  boat(c, 168, 408, 1.0, '#8a4a30', '#fdf3e0', v === 0); // DIFF 7: sail stripe
  boat(c, 330, 428, 0.62, '#5e4a7a', '#f2c8d8', false);
  // pier foreground right with cat — DIFF 8: cat present (A) vs gone (B)
  poly(c, [[392, 470], [452, 398], [572, 398], [572, 470]], '#9a7454');
  c.strokeStyle = 'rgba(70,45,28,0.5)'; c.lineWidth = 2;
  for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(430 + i * 34, 470); c.lineTo(478 + i * 24, 398); c.stroke(); }
  for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(408 + i * 16, 446 - i * 16); c.lineTo(572, 446 - i * 16); c.stroke(); }
  for (const px of [470, 540]) { c.fillStyle = '#6e4a30'; c.fillRect(px, 384, 9, 26); }
  ell(c, 474, 380, 13, 8, '#fdf6e0'); circ(c, 486, 374, 5.5, '#fdf6e0');
  poly(c, [[490, 374], [500, 377], [490, 380]], '#e8a13c');
  ell(c, 544, 380, 13, 8, '#fdf6e0'); circ(c, 532, 374, 5.5, '#fdf6e0');
  poly(c, [[528, 374], [518, 377], [528, 380]], '#e8a13c');
  if (v === 0) cat(c, 428, 438, 1.05, '#3a3a4e', 1);
  // mooring bollard + rope
  rr(c, 498, 424, 16, 24, 5); c.fillStyle = '#33455e'; c.fill();
  ell(c, 506, 424, 10, 5, '#e8b13c');
  // foreground reeds silhouette
  c.strokeStyle = 'rgba(24,36,44,0.85)'; c.lineWidth = 3; c.lineCap = 'round';
  const rr2 = rng(99);
  for (let i = 0; i < 26; i++) {
    const x = rr2() * 150, h = 26 + rr2() * 40;
    c.beginPath(); c.moveTo(x, PH);
    c.quadraticCurveTo(x + 4, PH - h * 0.6, x + 10 + rr2() * 8, PH - h); c.stroke();
  }
  grain(c, 5); vignette(c, 0.18);
}

// ---------------------------------------------------------------- Lantern Market
function paintMarket(c, v, t) {
  sky(c, [[0, '#6ec3e8'], [0.55, '#a8dcf2'], [1, '#e8f4e0']]);
  glow(c, 84, 74, 100, 'rgba(255,236,160,0.6)');
  circ(c, 84, 74, 30, '#ffe98a'); circ(c, 84, 74, 24, '#fff3b0');
  cloud(c, 240, 58, 0.9, 'rgba(255,255,255,0.95)');
  cloud(c, 452, 96, 0.75, 'rgba(255,255,255,0.9)');
  bird(c, 340, 110, 0.9, '#3a5a7a'); bird(c, 386, 88, 0.75, '#3a5a7a');
  // kite — DIFF 1: kite colour
  line(c, 498, 128, 470, 210, 'rgba(60,60,90,0.5)', 1.4);
  poly(c, [[498, 62], [528, 96], [498, 132], [468, 96]], v === 0 ? '#e86a8a' : '#2ea89a');
  poly(c, [[498, 62], [528, 96], [498, 96]], v === 0 ? '#f2b13c' : '#f2e13c');
  poly(c, [[498, 132], [468, 96], [498, 96]], v === 0 ? '#c94f7a' : '#1f7a80');
  for (let i = 0; i < 4; i++) {
    const y = 140 + i * 18;
    poly(c, [[494 - i * 4, y], [504 - i * 4, y + 5], [494 - i * 4, y + 10]], i % 2 ? '#f2b13c' : '#e86a4a');
  }
  house(c, 22, 196, 84, 150, '#e8b8a8', '#a8503c', 51);
  house(c, 452, 188, 92, 158, '#b8d0e8', '#5e6e9e', 52);
  house(c, 118, 214, 70, 132, '#f2ddae', '#b07a3c', 53);
  house(c, 392, 220, 64, 126, '#d8c8e8', '#7a5a9e', 54);
  // market sign — DIFF 2: missing letter in B
  line(c, 196, 40, 196, 74, '#5a4632', 4); line(c, 376, 40, 376, 74, '#5a4632', 4);
  rr(c, 162, 72, 248, 52, 14); c.fillStyle = '#fdf3e0'; c.fill();
  c.strokeStyle = '#8a4a30'; c.lineWidth = 5; c.stroke();
  c.fillStyle = '#7a3a26'; c.font = 'bold 24px Georgia, serif'; c.textAlign = 'center';
  c.fillText(v === 0 ? 'LANTERN MARKET' : 'LANT RN MARKET', 286, 107);
  lantern(c, 168, 98, 13, '#e86a4a'); lantern(c, 404, 98, 13, '#f2b13c');
  // bunting — DIFF 3: one flag colour swapped
  c.strokeStyle = 'rgba(60,50,80,0.5)'; c.lineWidth = 1.6;
  c.beginPath(); c.moveTo(16, 150); c.quadraticCurveTo(286, 206, 556, 146); c.stroke();
  const buntCols = ['#e86a4a', '#f2b13c', '#2ea89a', '#e86a8a', '#5e8ae8'];
  for (let i = 0; i < 15; i++) {
    const tt = (i + 0.5) / 15;
    const x = (1 - tt) * (1 - tt) * 16 + 2 * (1 - tt) * tt * 286 + tt * tt * 556;
    const y = (1 - tt) * (1 - tt) * 150 + 2 * (1 - tt) * tt * 206 + tt * tt * 146;
    poly(c, [[x - 11, y], [x + 11, y], [x, y + 24]],
      i === 7 && v === 1 ? '#22223a' : buntCols[i % buntCols.length]);
  }
  // ground: cobbles
  c.fillStyle = '#d8b98a'; c.fillRect(0, 346, PW, PH - 346);
  const cr = rng(61);
  c.strokeStyle = 'rgba(140,105,70,0.35)'; c.lineWidth = 1.6;
  for (let i = 0; i < 46; i++) {
    c.beginPath(); c.ellipse(cr() * PW, 356 + cr() * 106, 20 + cr() * 22, 7 + cr() * 5, 0, 0, 7); c.stroke();
  }
  // left fruit stall — DIFF 4: orange pile shrinks in B
  c.fillStyle = '#8a5a38'; c.fillRect(38, 322, 150, 12);
  c.fillRect(48, 334, 10, 62); c.fillRect(168, 334, 10, 62);
  for (let i = 0; i < 6; i++) {
    c.fillStyle = i % 2 ? '#fdf3e0' : '#2ea89a';
    poly(c, [[30 + i * 28, 252], [58 + i * 28, 252], [52 + i * 28, 282], [36 + i * 28, 282]], c.fillStyle);
  }
  line(c, 44, 252, 44, 322, '#6e4a30', 5); line(c, 182, 252, 182, 322, '#6e4a30', 5);
  const oranges = v === 0 ? [[62, 306], [84, 306], [106, 306], [73, 288], [95, 288], [84, 270]]
                           : [[62, 306], [106, 306], [84, 288]];
  for (const [ox, oy] of oranges) { circ(c, ox, oy, 13, '#f28a2e'); circ(c, ox - 4, oy - 5, 4, '#ffb060'); }
  for (const [ax, ay] of [[140, 308], [160, 308], [150, 290]]) { circ(c, ax, ay, 11, '#c93a4a'); line(c, ax, ay - 11, ax + 3, ay - 17, '#4a6e2e', 2.4); }
  // jars row — DIFF 5: middle jar colour
  const jarCols = ['#c94f38', v === 0 ? '#f2b13c' : '#7a5ae8', '#2ea89a'];
  jarCols.forEach((col, i) => {
    const x = 216 + i * 34;
    rr(c, x, 372, 26, 40, 7); c.fillStyle = col; c.fill();
    rr(c, x + 3, 364, 20, 10, 3); c.fillStyle = '#8a5a38'; c.fill();
    rr(c, x + 5, 380, 7, 24, 3); c.fillStyle = 'rgba(255,255,255,0.35)'; c.fill();
  });
  // drummer + parasol — DIFF 6: parasol dots, DIFF 7: drum pattern
  line(c, 408, 268, 408, 402, '#6e4a30', 5);
  for (let i = 0; i < 8; i++) {
    const a1 = Math.PI + i * Math.PI / 8, a2 = Math.PI + (i + 1) * Math.PI / 8;
    poly(c, [[408, 268], [408 + Math.cos(a1) * 96, 268 + Math.sin(a1) * 62],
             [408 + Math.cos(a2) * 96, 268 + Math.sin(a2) * 62]],
      i % 2 ? '#fdf3e0' : '#1f8a70');
  }
  if (v === 0) for (const [dx, dy] of [[356, 240], [408, 222], [458, 242], [382, 252], [434, 254]])
    circ(c, dx, dy, 6, '#f2b13c');
  circ(c, 408, 206, 6, '#c94f38');
  person(c, 300, 300, 1.5, '#3a5a8e', '#f2b13c');
  ell(c, 300, 356, 44, 15, '#fdf3e0');
  rr(c, 256, 340, 88, 34, 6); c.fillStyle = v === 0 ? '#c94f38' : '#3a5a8e'; c.fill();
  if (v === 0) for (let i = 0; i < 4; i++) { c.fillStyle = '#fdf3e0'; c.fillRect(266 + i * 22, 340, 9, 34); }
  else { sparkle(c, 282, 357, 9, '#ffd97a'); sparkle(c, 318, 357, 9, '#ffd97a'); }
  line(c, 272, 322, 252, 344, '#e8b58c', 7); line(c, 328, 322, 350, 340, '#e8b58c', 7);
  line(c, 252, 344, 240, 330, '#8a5a38', 4); line(c, 350, 340, 364, 326, '#8a5a38', 4);
  // flower pots — DIFF 8: flowers present vs bare
  for (const px of [452, 502]) {
    poly(c, [[px, 392], [px + 38, 392], [px + 32, 428], [px + 6, 428]], '#b05a38');
    if (v === 0 || px === 502) {
      for (const [fx, fy, fc] of [[px + 8, 380, '#e86a8a'], [px + 19, 370, '#f2b13c'], [px + 30, 380, '#c94f7a']]) {
        line(c, px + 19, 394, fx, fy + 6, '#3e7a3a', 2.6);
        for (let p = 0; p < 5; p++) circ(c, fx + Math.cos(p * 1.26) * 6, fy + Math.sin(p * 1.26) * 6, 5, fc);
        circ(c, fx, fy, 3.6, '#fff3b0');
      }
    } else {
      line(c, px + 19, 394, px + 12, 376, '#3e7a3a', 2.6);
      line(c, px + 19, 394, px + 26, 378, '#3e7a3a', 2.6);
    }
  }
  // bread crate — DIFF 9: loaf count
  c.fillStyle = '#a8743f'; c.fillRect(96, 416, 108, 30);
  c.strokeStyle = 'rgba(90,55,25,0.6)'; c.lineWidth = 2; c.strokeRect(96, 416, 108, 30);
  const loaves = v === 0 ? 4 : 3;
  for (let i = 0; i < loaves; i++) {
    ell(c, 116 + i * 26, 412, 14, 9, '#e0a458');
    line(c, 110 + i * 26, 408, 116 + i * 26, 412, '#b07a3c', 2);
    line(c, 118 + i * 26, 407, 124 + i * 26, 411, '#b07a3c', 2);
  }
  // kids + cat — DIFF 10: cat stripes
  person(c, 66, 404, 1.05, '#2ea89a', '#f2b13c');
  person(c, 238, 410, 1.0, '#7a5a9e', null);
  cat(c, 330, 432, 1.15, '#e8e2d4', 1, v === 1);
  // hanging lanterns right stall — DIFF 11: one lantern missing in B
  stringLights(c, 396, 300, 556, 292, 16, 4, ['#e86a4a', '#f2b13c', '#e86a8a', '#2ea89a'],
    { r: 11, skip: v === 1 ? 1 : -1 });
  // balloon seller edge — DIFF 12: balloon present vs gone
  person(c, 536, 396, 1.25, '#c94f38', '#fdf3e0');
  if (v === 0) {
    line(c, 528, 420, 508, 356, 'rgba(60,60,90,0.6)', 1.6);
    ell(c, 506, 330, 19, 24, '#e83a5e');
    ell(c, 499, 320, 6, 10, 'rgba(255,255,255,0.5)');
    poly(c, [[502, 354], [510, 354], [506, 362]], '#b02a46');
  }
  grain(c, 6, 500, 0.04); vignette(c, 0.14);
}

// ---------------------------------------------------------------- Observatory Night
function paintNight(c, v, t) {
  sky(c, [[0, '#101736'], [0.5, '#1d2a5e'], [0.82, '#3a3a6e'], [1, '#4a4478']]);
  // aurora ribbons — DIFF 1: aurora hue
  for (let band = 0; band < 3; band++) {
    c.beginPath();
    for (let x = 0; x <= PW; x += 16) {
      const y = 56 + band * 26 + Math.sin(x / 90 + band * 1.7 + t * 0.25) * 16;
      x === 0 ? c.moveTo(x, y) : c.lineTo(x, y);
    }
    for (let x = PW; x >= 0; x -= 16) {
      const y = 92 + band * 26 + Math.sin(x / 90 + band * 1.7 + t * 0.25) * 16;
      c.lineTo(x, y);
    }
    c.closePath();
    c.fillStyle = v === 0 ? `rgba(80,230,180,${0.16 - band * 0.04})`
                          : `rgba(220,110,230,${0.16 - band * 0.04})`;
    c.fill();
  }
  const sr = rng(71);
  for (let i = 0; i < 150; i++) {
    const x = sr() * PW, y = sr() * 300, r = sr() * 1.7 + 0.5;
    circ(c, x, y, r, `rgba(255,250,230,${0.35 + sr() * 0.6})`);
  }
  sparkle(c, 96, 66, 9, '#fff6d8'); sparkle(c, 520, 150, 7, '#fff6d8');
  // DIFF 2: the bright star above the dome goes out in B
  if (v === 0) { glow(c, 330, 58, 34, 'rgba(255,240,190,0.6)'); sparkle(c, 330, 58, 12, '#ffeeb0'); }
  // constellation — DIFF 3: one star of the dipper missing in B
  const dipper = [[52, 150], [88, 132], [122, 140], [150, 168], [186, 158], [214, 128], [244, 138]];
  c.strokeStyle = 'rgba(200,215,255,0.45)'; c.lineWidth = 1.6;
  c.beginPath();
  dipper.forEach(([x, y], i) => { if (v === 1 && i === 5) return; i === 0 ? c.moveTo(x, y) : c.lineTo(x, y); });
  c.stroke();
  dipper.forEach(([x, y], i) => { if (v === 1 && i === 5) return; circ(c, x, y, 3.2, '#eef2ff'); });
  // moon — DIFF 4: full (A) vs crescent (B)
  glow(c, 486, 76, 86, 'rgba(240,240,210,0.35)');
  circ(c, 486, 76, 30, '#f6efce');
  circ(c, 476, 66, 6, 'rgba(200,190,150,0.6)'); circ(c, 496, 88, 4.5, 'rgba(200,190,150,0.6)');
  circ(c, 492, 60, 3.4, 'rgba(200,190,150,0.55)');
  if (v === 1) circ(c, 502, 66, 26, '#141c40');
  // comet — DIFF 5: present (A) vs gone (B)
  if (v === 0) {
    const g = c.createLinearGradient(150, 210, 250, 160);
    g.addColorStop(0, 'rgba(160,220,255,0)'); g.addColorStop(1, 'rgba(200,240,255,0.85)');
    c.strokeStyle = g; c.lineWidth = 7; c.lineCap = 'round';
    c.beginPath(); c.moveTo(150, 212); c.lineTo(248, 162); c.stroke();
    glow(c, 252, 160, 30, 'rgba(200,240,255,0.7)');
    circ(c, 252, 160, 7, '#eef8ff');
  }
  // snowy hills
  poly(c, [[0, 470], [0, 356], [120, 316], [260, 352], [400, 322], [572, 362], [572, 470]], '#2a3468');
  poly(c, [[0, 470], [0, 402], [160, 372], [340, 398], [480, 378], [572, 404], [572, 470]], '#e8eef8');
  poly(c, [[0, 470], [0, 402], [160, 372], [340, 398], [480, 378], [572, 404], [572, 470]], 'rgba(120,140,200,0.18)');
  // observatory: tower + dome — DIFF 6: dome window lit, DIFF 7: telescope colour,
  // DIFF 8: flag on dome
  c.fillStyle = '#8e9ac0'; c.fillRect(300, 268, 128, 128);
  c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(404, 268, 24, 128);
  for (let i = 0; i < 5; i++) { c.fillStyle = 'rgba(60,70,110,0.35)'; c.fillRect(300, 292 + i * 24, 128, 3); }
  c.beginPath(); c.arc(364, 268, 72, Math.PI, 0); c.closePath();
  c.fillStyle = '#c8d2ea'; c.fill();
  c.strokeStyle = 'rgba(90,105,150,0.6)'; c.lineWidth = 2.4;
  for (const a of [0.35, 0.8, 1.25, 1.9, 2.35, 2.8]) {
    c.beginPath(); c.moveTo(364, 268);
    c.lineTo(364 + Math.cos(Math.PI + a) * 72, 268 + Math.sin(Math.PI + a) * 72); c.stroke();
  }
  // dome slit + telescope poking out
  poly(c, [[352, 268], [366, 200], [386, 204], [380, 268]], '#232c52');
  c.save(); c.translate(372, 216); c.rotate(-0.62);
  rr(c, -8, -58, 17, 66, 6); c.fillStyle = v === 0 ? '#e8b13c' : '#e86a8a'; c.fill();
  rr(c, -11, -66, 23, 12, 4); c.fillStyle = '#5a4632'; c.fill();
  circ(c, 0, -60, 6, '#bfe4ff');
  c.restore();
  if (v === 0) flag(c, 364, 176, '#e86a4a');
  else line(c, 364, 150, 364, 196, '#4a3a2a', 3);
  rr(c, 348, 300, 32, 40, 14); c.fillStyle = v === 0 ? '#ffd97a' : '#2a3468'; c.fill();
  c.strokeStyle = '#5a6a9a'; c.lineWidth = 2.4; c.stroke();
  line(c, 364, 300, 364, 340, '#5a6a9a', 2);
  rr(c, 352, 356, 26, 40, 10); c.fillStyle = '#4a3a5e'; c.fill();
  circ(c, 372, 377, 2.6, '#e8b13c');
  lantern(c, 338, 352, 9, '#f2b13c'); lantern(c, 392, 352, 9, '#e86a4a');
  // village houses left — DIFF 9: chimney smoke, DIFF 10: roof cat
  house(c, 44, 318, 72, 78, '#7a86b8', '#4a4478', 81);
  house(c, 128, 334, 62, 62, '#93a3c9', '#55497f', 82);
  c.fillStyle = '#5a5a7a'; c.fillRect(66, 288, 12, 20);
  if (v === 0) {
    ell(c, 74, 276, 9, 7, 'rgba(230,236,250,0.85)');
    ell(c, 88, 260, 12, 9, 'rgba(230,236,250,0.7)');
    ell(c, 106, 242, 15, 10, 'rgba(230,236,250,0.5)');
  }
  if (v === 0) cat(c, 158, 322, 0.8, '#1c2242', 1);
  // pines — DIFF 11: snow caps on the big pine
  pine(c, 238, 412, 1.25, '#1e4a44', v === 0);
  pine(c, 478, 420, 1.45, '#1e4a44', true);
  pine(c, 530, 404, 1.0, '#26544c', true);
  pine(c, 26, 430, 1.1, '#26544c', true);
  // owl on branch — DIFF 12: present (A) vs gone (B)
  line(c, 452, 330, 512, 318, '#3a2c20', 6);
  if (v === 0) {
    ell(c, 484, 306, 14, 18, '#8a6a4a');
    ell(c, 484, 312, 9, 12, '#e8dcc2');
    circ(c, 478, 296, 5.5, '#fdf6e0'); circ(c, 490, 296, 5.5, '#fdf6e0');
    circ(c, 478, 296, 2.6, '#222'); circ(c, 490, 296, 2.6, '#222');
    poly(c, [[481, 302], [487, 302], [484, 307]], '#e8a13c');
    poly(c, [[472, 290], [476, 280], [480, 290]], '#8a6a4a');
    poly(c, [[488, 290], [492, 280], [496, 290]], '#8a6a4a');
  }
  // lantern path + footprints — DIFF 13: path lantern colour
  for (let i = 0; i < 4; i++) {
    const x = 330 - i * 44, y = 424 + i * 11;
    line(c, x, y, x, y - 26, '#3a3a5e', 3.4);
    lantern(c, x, y - 34, 8, i === 1 && v === 1 ? '#2ea8e8' : '#f2b13c');
  }
  const fr = rng(83);
  for (let i = 0; i < 16; i++) ell(c, 120 + fr() * 330, 420 + fr() * 42, 5, 2.6, 'rgba(140,160,210,0.5)', fr());
  // fireflies — DIFF 14: swarm present (A) vs absent (B)
  if (v === 0) {
    const ff = rng(84);
    for (let i = 0; i < 14; i++) {
      const x = 30 + ff() * 220, y = 356 + ff() * 70;
      glow(c, x, y, 13, 'rgba(220,255,150,0.5)');
      circ(c, x, y, 2.2, '#eaffb0');
    }
  }
  grain(c, 8, 500, 0.04); vignette(c, 0.26);
}

// ---------------------------------------------------------------- Festival Dusk (NEW in v2)
function paintFestival(c, v, t) {
  sky(c, [[0, '#2a2356'], [0.45, '#6e3a7a'], [0.75, '#c95a6e'], [1, '#f28a5e']]);
  const sr = rng(91);
  for (let i = 0; i < 90; i++) circ(c, sr() * PW, sr() * 210, sr() * 1.5 + 0.5, `rgba(255,244,220,${0.3 + sr() * 0.6})`);
  // moon — DIFF 1: crescent (A) vs full (B)
  glow(c, 66, 62, 70, 'rgba(246,239,206,0.35)');
  circ(c, 66, 62, 24, '#f6efce');
  if (v === 0) circ(c, 80, 54, 20, '#332a5e');
  // fireworks — DIFF 2: burst colour, DIFF 3: second burst shape (ring vs star)
  function firework(x, y, r, col, ring) {
    glow(c, x, y, r * 1.5, 'rgba(255,220,160,0.20)');
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI / 8;
      const r1 = ring ? r * 0.72 : r * 0.3, r2 = ring ? r : r * (i % 2 ? 0.62 : 1);
      line(c, x + Math.cos(a) * r1, y + Math.sin(a) * r1,
              x + Math.cos(a) * r2, y + Math.sin(a) * r2, col, 3);
      circ(c, x + Math.cos(a) * r2, y + Math.sin(a) * r2, 2.6, '#fff3d0');
    }
    circ(c, x, y, 4, '#fff8e0');
  }
  firework(452, 84, 52, v === 0 ? '#f2b13c' : '#2ee8c8', false);
  firework(330, 58, 36, '#e86a8a', v === 1);
  firework(540, 168, 30, '#8ab8ff', true);
  // ferris wheel — DIFF 4: top cabin colour, DIFF 5: hub star
  const wx = 168, wy = 238, wr = 128;
  poly(c, [[wx - 62, 420], [wx, wy], [wx + 62, 420]], 'rgba(30,24,60,0.0)');
  line(c, wx - 66, 424, wx, wy, '#3a3266', 8); line(c, wx + 66, 424, wx, wy, '#3a3266', 8);
  c.strokeStyle = '#4a3f7d'; c.lineWidth = 6;
  c.beginPath(); c.arc(wx, wy, wr, 0, 7); c.stroke();
  c.lineWidth = 3; c.beginPath(); c.arc(wx, wy, wr * 0.68, 0, 7); c.stroke();
  const cabinCols = ['#e86a4a', '#f2b13c', '#2ea89a', '#e86a8a', '#5e8ae8', '#a86ae8'];
  const rot = Math.sin(t * 0.35) * 0.035; // gentle sway: cabins stay near their catalogued spots
  for (let i = 0; i < 12; i++) {
    const a = rot + i * Math.PI / 6;
    const x = wx + Math.cos(a) * wr, y = wy + Math.sin(a) * wr;
    line(c, wx, wy, x, y, 'rgba(90,78,150,0.8)', 2.6);
    circ(c, wx + Math.cos(a) * wr * 0.68, wy + Math.sin(a) * wr * 0.68, 3.4, '#ffd97a');
    const col = i === 9 && v === 1 ? '#22223a' : cabinCols[i % cabinCols.length];
    line(c, x, y, x, y + 10, '#3a3266', 3);
    rr(c, x - 15, y + 10, 30, 24, 8); c.fillStyle = col; c.fill();
    rr(c, x - 10, y + 15, 20, 11, 4); c.fillStyle = 'rgba(255,244,210,0.92)'; c.fill();
    poly(c, [[x - 16, y + 12], [x, y + 2], [x + 16, y + 12]], '#332a5e');
  }
  circ(c, wx, wy, 17, '#332a5e');
  if (v === 0) sparkle(c, wx, wy, 13, '#ffd97a'); else circ(c, wx, wy, 8, '#8ab8ff');
  // carousel — DIFF 6: roof stripe colour, DIFF 7: horse colour
  const cx = 448;
  poly(c, [[cx - 88, 262], [cx, 188], [cx + 88, 262]], v === 0 ? '#c93a5e' : '#1f8a80');
  for (let i = 0; i < 6; i++) {
    poly(c, [[cx - 88 + i * 30, 262], [cx, 188], [cx - 58 + i * 30, 262]],
      i % 2 ? 'rgba(253,243,224,0.9)' : 'rgba(0,0,0,0)');
  }
  flag(c, cx, 172, '#f2b13c');
  rr(c, cx - 92, 260, 184, 16, 7); c.fillStyle = '#7a3a5e'; c.fill();
  for (let i = 0; i < 9; i++) circ(c, cx - 80 + i * 20, 268, 4.4, i % 2 ? '#ffd97a' : '#e86a8a');
  c.fillStyle = 'rgba(46,32,84,0.55)'; c.fillRect(cx - 84, 276, 168, 104);
  line(c, cx, 276, cx, 380, '#c8a24a', 7);
  for (const [hx, hy, flip] of [[cx - 52, 330, 1], [cx + 40, 318, -1]]) {
    line(c, hx, 276, hx, 380, '#c8a24a', 3.4);
    const horseCol = hx < cx && v === 1 ? '#3a3a4e' : '#fdf3e0';
    ell(c, hx, hy, 26, 13, horseCol);
    poly(c, [[hx + 18 * flip, hy - 8], [hx + 34 * flip, hy - 26], [hx + 38 * flip, hy - 12], [hx + 26 * flip, hy + 2]], horseCol);
    poly(c, [[hx + 30 * flip, hy - 26], [hx + 22 * flip, hy - 34], [hx + 36 * flip, hy - 30]], '#c93a5e');
    for (const lx of [-16, 14]) {
      line(c, hx + lx * flip, hy + 10, hx + (lx + 8) * flip, hy + 30, horseCol, 6);
    }
    rr(c, hx - 11, hy - 16, 22, 13, 4); c.fillStyle = '#2ea89a'; c.fill();
    c.strokeStyle = '#c93a5e'; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(hx - 24 * flip, hy - 6);
    c.quadraticCurveTo(hx - 38 * flip, hy + 8, hx - 30 * flip, hy + 24); c.stroke();
  }
  ell(c, cx, 388, 96, 13, '#5e3260');
  ell(c, cx, 384, 96, 13, '#7a4478');
  // string lights across the top — DIFF 8: one bulb dark in B
  stringLights(c, 8, 128, 300, 108, 30, 8, ['#f2b13c', '#e86a8a', '#2ee8c8', '#e86a4a'],
    { r: 8, swap: v === 1 ? 2 : -1, swapCol: '#3a3a55' });
  stringLights(c, 300, 108, 566, 138, 26, 7, ['#e86a4a', '#f2b13c', '#8ab8ff'],
    { r: 8 });
  // food stall centre — DIFF 9: sign word, DIFF 10: lantern shape colour
  c.fillStyle = '#6e3a4e'; c.fillRect(262, 330, 104, 66);
  for (let i = 0; i < 5; i++) {
    c.fillStyle = i % 2 ? '#fdf3e0' : '#e86a4a';
    poly(c, [[254 + i * 24, 300], [278 + i * 24, 300], [272 + i * 24, 328], [260 + i * 24, 328]], c.fillStyle);
  }
  rr(c, 276, 338, 76, 24, 5); c.fillStyle = '#fdf3e0'; c.fill();
  c.fillStyle = '#7a3a26'; c.font = 'bold 16px Georgia, serif'; c.textAlign = 'center';
  c.fillText(v === 0 ? 'TAKOYAKI' : 'TAKOYAK!', 314, 355);
  lantern(c, 268, 382, 11, v === 0 ? '#e83a5e' : '#2ee8c8');
  lantern(c, 360, 382, 11, '#f2b13c');
  person(c, 314, 368, 1.15, '#1f8a80', '#c93a5e');
  // balloon bunch — DIFF 11: balloon count
  person(c, 96, 392, 1.2, '#2ea89a', '#f2b13c');
  const balloons = v === 0
    ? [[70, 318, '#e83a5e'], [94, 306, '#f2b13c'], [116, 320, '#2ee8c8']]
    : [[70, 318, '#e83a5e'], [116, 320, '#2ee8c8']];
  for (const [bx, by, bc] of balloons) {
    line(c, 96, 404, bx, by + 22, 'rgba(240,230,255,0.55)', 1.4);
    ell(c, bx, by, 15, 19, bc);
    ell(c, bx - 5, by - 7, 4.5, 8, 'rgba(255,255,255,0.5)');
  }
  // crowd silhouettes foreground — DIFF 12: tall hat, DIFF 13: child on shoulders
  c.fillStyle = '#241c48'; c.fillRect(0, 424, PW, 46);
  const crowd = [[30, 1.1], [150, 1.25], [210, 1.05], [392, 1.2], [470, 1.1], [532, 1.3]];
  crowd.forEach(([x, s], i) => {
    circ(c, x, 448 - 26 * s, 11 * s, '#241c48');
    ell(c, x, 470, 17 * s, 26 * s, '#241c48');
    if (i === 3 && v === 0) { rr(c, x - 9, 448 - 58 * s, 18, 24, 3); c.fillStyle = '#241c48'; c.fill();
      ell(c, x, 448 - 34 * s, 16, 4, '#241c48'); }
    if (i === 1 && v === 0) {
      circ(c, x + 4, 448 - 62 * s, 8, '#241c48');
      ell(c, x + 4, 448 - 44 * s, 11, 13, '#241c48');
    }
  });
  // cat on stall roof — DIFF 14: present (A) vs gone (B)
  if (v === 0) cat(c, 344, 292, 0.85, '#241c48', -1);
  // drum troupe right edge — DIFF 15: drum colour
  person(c, 540, 372, 1.15, '#f2b13c', '#c93a5e');
  ell(c, 540, 412, 24, 9, '#fdf3e0');
  rr(c, 516, 404, 48, 26, 5); c.fillStyle = v === 0 ? '#c93a5e' : '#2ea89a'; c.fill();
  // paper plane / kite left sky — DIFF 16: present (A) vs gone (B)
  if (v === 0) {
    poly(c, [[196, 84], [232, 70], [208, 100]], '#fdf3e0');
    poly(c, [[196, 84], [208, 100], [202, 96]], '#d8c8a8');
    c.strokeStyle = 'rgba(253,243,224,0.6)'; c.lineWidth = 2; c.setLineDash([4, 5]);
    c.beginPath(); c.moveTo(150, 116); c.quadraticCurveTo(176, 96, 196, 86); c.stroke();
    c.setLineDash([]);
  }
  grain(c, 12, 600, 0.045); vignette(c, 0.24);
}

// ---------------------------------------------------------------- catalogue
export const SCENES = [
  {
    id: 'harbor', name: 'Harbor Dawn', sub: 'the waking quay', time: 150, paint: paintHarbor,
    diffs: [
      { x: 150, y: 96, r: 46, label: 'the sun lost its rays' },
      { x: 74, y: 270, r: 40, label: 'the lighthouse changed its stripes' },
      { x: 488, y: 118, r: 36, label: 'the tower flag changed colour' },
      { x: 488, y: 238, r: 36, label: 'the tower clock tells another time' },
      { x: 330, y: 311, r: 44, label: 'the café awning lost its stripes' },
      { x: 165, y: 310, r: 44, label: 'the pink house went dark' },
      { x: 188, y: 386, r: 42, label: 'the sail lost its red stripe' },
      { x: 428, y: 428, r: 40, label: 'the pier cat wandered off' },
      { x: 291, y: 288, r: 38, label: 'one quay lantern turned violet' },
      { x: 252, y: 216, r: 44, label: 'the chimney smoke vanished' },
    ],
  },
  {
    id: 'market', name: 'Lantern Market Noon', sub: 'the crowded square', time: 170, paint: paintMarket,
    diffs: [
      { x: 498, y: 97, r: 42, label: 'the kite changed colour' },
      { x: 286, y: 98, r: 46, label: 'a letter fell off the sign' },
      { x: 286, y: 190, r: 38, label: 'one bunting flag went black' },
      { x: 84, y: 292, r: 44, label: 'half the oranges rolled away' },
      { x: 262, y: 392, r: 36, label: 'the middle jar turned violet' },
      { x: 408, y: 238, r: 50, label: 'the parasol lost its golden dots' },
      { x: 300, y: 356, r: 48, label: 'the drum changed its pattern' },
      { x: 471, y: 386, r: 42, label: 'the flower pot went bare' },
      { x: 150, y: 412, r: 44, label: 'a loaf of bread is missing' },
      { x: 330, y: 428, r: 42, label: 'the market cat grew stripes' },
      { x: 452, y: 322, r: 40, label: 'a stall lantern is missing' },
      { x: 506, y: 332, r: 42, label: 'the red balloon floated away' },
    ],
  },
  {
    id: 'night', name: 'Observatory Night', sub: 'the star-watchers', time: 190, paint: paintNight,
    diffs: [
      { x: 150, y: 78, r: 52, label: 'the aurora changed colour' },
      { x: 330, y: 58, r: 38, label: 'the bright star went out' },
      { x: 214, y: 128, r: 38, label: 'a dipper star is missing' },
      { x: 486, y: 76, r: 42, label: 'the moon waned to a crescent' },
      { x: 220, y: 182, r: 50, label: 'the comet streaked away' },
      { x: 364, y: 320, r: 38, label: 'the dome window went dark' },
      { x: 386, y: 196, r: 40, label: 'the telescope changed colour' },
      { x: 380, y: 156, r: 34, label: 'the dome flag is gone' },
      { x: 88, y: 262, r: 44, label: 'the cottage smoke vanished' },
      { x: 158, y: 318, r: 38, label: 'the roof cat slipped away' },
      { x: 238, y: 366, r: 46, label: 'the big pine lost its snow' },
      { x: 484, y: 304, r: 40, label: 'the owl flew off its branch' },
      { x: 286, y: 402, r: 38, label: 'a path lantern turned blue' },
      { x: 120, y: 392, r: 50, label: 'the fireflies scattered' },
    ],
  },
  {
    id: 'festival', name: 'Festival Dusk', sub: 'the lantern fair', time: 210, paint: paintFestival,
    diffs: [
      { x: 66, y: 62, r: 40, label: 'the moon filled in' },
      { x: 452, y: 84, r: 52, label: 'the big firework changed colour' },
      { x: 330, y: 58, r: 44, label: 'the pink firework became a ring' },
      { x: 168, y: 132, r: 42, label: 'the top cabin went dark' },
      { x: 168, y: 238, r: 38, label: 'the wheel hub lost its star' },
      { x: 448, y: 226, r: 52, label: 'the carousel roof changed colour' },
      { x: 396, y: 330, r: 48, label: 'a carousel horse turned black' },
      { x: 99, y: 167, r: 38, label: 'one string bulb went dark' },
      { x: 314, y: 350, r: 44, label: 'the stall sign lost a letter' },
      { x: 268, y: 382, r: 36, label: 'the stall lantern changed colour' },
      { x: 94, y: 308, r: 42, label: 'a balloon slipped away' },
      { x: 392, y: 408, r: 42, label: 'the tall hat vanished' },
      { x: 154, y: 378, r: 44, label: 'the child climbed down' },
      { x: 344, y: 286, r: 38, label: 'the roof cat slipped away' },
      { x: 540, y: 414, r: 40, label: 'the festival drum changed colour' },
      { x: 210, y: 86, r: 40, label: 'the paper plane flew off' },
    ],
  },
];
