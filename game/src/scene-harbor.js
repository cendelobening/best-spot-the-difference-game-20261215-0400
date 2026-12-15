// Scene 1 painter: Harbor Dawn. One function draws both postcards;
// `mut(id)` is true only on the right card for each planted difference.
import {
  INK, GOLD, RED, TEAL, circle, ellipse, line, polygon, fillRound,
  verticalGradient, drawLantern, drawWindow, drawBird, drawCloud, drawFlag,
  seededRandom, paperGrain,
} from './palette.js';

const W = 560;
const H = 512;

function drawSkyAndSun(ctx) {
  ctx.fillStyle = verticalGradient(ctx, 0, 360, [
    [0, '#7fb2d9'], [0.45, '#f6c98b'], [0.78, '#ffb27d'], [1, '#ff9e7a'],
  ]);
  ctx.fillRect(0, 0, W, 372);
  const glow = ctx.createRadialGradient(258, 268, 8, 258, 268, 190);
  glow.addColorStop(0, 'rgba(255,236,170,0.95)');
  glow.addColorStop(0.35, 'rgba(255,201,110,0.45)');
  glow.addColorStop(1, 'rgba(255,201,110,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(40, 60, 440, 330);
  circle(ctx, 258, 268, 44, '#fff3c4');
  circle(ctx, 258, 268, 36, '#ffe89a');
  drawCloud(ctx, 92, 58, 26, 'rgba(255,244,224,0.92)');
  drawCloud(ctx, 352, 44, 20, 'rgba(255,238,214,0.85)');
  drawCloud(ctx, 508, 104, 17, 'rgba(255,232,204,0.8)');
  drawCloud(ctx, 196, 116, 15, 'rgba(255,240,220,0.65)');
}

function drawBirdFlock(ctx, mut) {
  const birds = [[86, 96, 11], [168, 58, 9], [214, 88, 12], [300, 66, 8], [386, 92, 10], [64, 132, 8]];
  for (const [x, y, s] of birds) drawBird(ctx, x, y, s, '#3c4a63');
  if (!mut('missing-bird')) drawBird(ctx, 128, 74, 13, '#2e3c55');
}

function drawDistantHills(ctx) {
  polygon(ctx, [[0, 300], [90, 238], [190, 282], [300, 232], [420, 286], [560, 244], [560, 372], [0, 372]], '#8d7fa8');
  polygon(ctx, [[0, 330], [130, 282], [280, 322], [430, 286], [560, 324], [560, 372], [0, 372]], '#6f6390');
}

function drawHouse(ctx, x, y, w, h, wall, roof, seed) {
  ctx.fillStyle = wall;
  ctx.fillRect(x, y, w, h);
  polygon(ctx, [[x - 6, y + 2], [x + w / 2, y - h * 0.34], [x + w + 6, y + 2]], roof);
  const rnd = seededRandom(seed);
  const cols = Math.max(2, Math.floor(w / 30));
  const rows = Math.max(2, Math.floor(h / 42));
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      const wx = x + 10 + c * ((w - 26) / Math.max(1, cols - 1 || 1));
      const wy = y + 16 + r * 40;
      if (wy + 22 < y + h - 6) drawWindow(ctx, wx, wy, 15, 21, rnd() > 0.42);
    }
  }
  fillRound(ctx, x + w / 2 - 10, y + h - 34, 20, 34, 8, '#5b4632');
  circle(ctx, x + w / 2 + 5, y + h - 17, 2.4, GOLD);
}

function drawTownRow(ctx, mut) {
  drawHouse(ctx, 8, 252, 92, 118, '#f2d5a0', '#b5523c', 11);
  drawHouse(ctx, 104, 232, 104, 138, '#e8a87c', '#8c4a5a', 23);
  drawHouse(ctx, 330, 244, 88, 126, '#cfe0d8', '#3f6d7a', 37);
  drawHouse(ctx, 486, 258, 70, 112, '#f0c4b8', '#a44a3f', 41);
  // The watched window: warm on the left card, dark on the right.
  drawWindow(ctx, 204, 241, 17, 23, !mut('lit-window'));
  // Chimney with dawn smoke on the leftmost roof.
  ctx.fillStyle = '#9a5a48';
  ctx.fillRect(76, 196, 17, 34);
  fillRound(ctx, 73, 190, 23, 9, 2, '#7c4436');
  ellipse(ctx, 76, 146, 15, 11, 'rgba(255,250,240,0.9)');
  ellipse(ctx, 92, 126, 19, 13, 'rgba(255,250,240,0.82)');
  ellipse(ctx, 112, 108, 13, 9, 'rgba(255,250,240,0.7)');
  if (mut('smoke-puff')) ellipse(ctx, 84, 168, 16, 12, 'rgba(255,252,244,0.95)');
}

function drawClockTower(ctx, mut) {
  ctx.fillStyle = '#e9d8b4';
  ctx.fillRect(422, 150, 60, 222);
  ctx.fillStyle = 'rgba(38,50,74,0.14)';
  ctx.fillRect(462, 150, 20, 222);
  for (let y = 168; y < 360; y += 26) line(ctx, 422, y, 482, y, 'rgba(140,110,70,0.35)', 1.4);
  polygon(ctx, [[414, 152], [452, 92], [490, 152]], '#37506e');
  polygon(ctx, [[452, 92], [490, 152], [452, 152]], '#2c415c');
  drawFlag(ctx, 452, 52, 40, 20, mut('tower-flag') ? TEAL : RED, 5);
  circle(ctx, 452, 128, 27, '#fff8e6');
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.arc(452, 128, 27, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(ctx, 452 + Math.cos(a) * 21, 128 + Math.sin(a) * 21, 452 + Math.cos(a) * 24.5, 128 + Math.sin(a) * 24.5, INK, 2);
  }
  const hourAngle = mut('clock-hands') ? -0.5 : -2.25;
  const minuteAngle = mut('clock-hands') ? 2.4 : 0.65;
  line(ctx, 452, 128, 452 + Math.cos(hourAngle) * 14, 128 + Math.sin(hourAngle) * 14, INK, 4);
  line(ctx, 452, 128, 452 + Math.cos(minuteAngle) * 20, 128 + Math.sin(minuteAngle) * 20, RED, 3);
  circle(ctx, 452, 128, 3.6, INK);
  drawWindow(ctx, 443, 196, 18, 30, true);
  drawWindow(ctx, 443, 252, 18, 30, false);
  fillRound(ctx, 438, 322, 28, 50, 12, '#5b4632');
}

function drawCafe(ctx, mut) {
  ctx.fillStyle = '#f7e3bc';
  ctx.fillRect(238, 282, 116, 90);
  polygon(ctx, [[232, 284], [296, 252], [360, 284]], '#7a4a63');
  drawWindow(ctx, 254, 330, 30, 32, true);
  drawWindow(ctx, 310, 330, 30, 32, true);
  // Scalloped awning over the cafe front.
  for (let i = 0; i < 6; i++) {
    const x = 242 + i * 18.4;
    const striped = !mut('awning-stripes') && i % 2 === 0;
    ctx.fillStyle = striped ? RED : '#fff3da';
    ctx.beginPath();
    ctx.moveTo(x, 300);
    ctx.lineTo(x + 18.4, 300);
    ctx.lineTo(x + 16, 322);
    ctx.arc(x + 9.2, 322, 7.6, 0, Math.PI);
    ctx.lineTo(x + 2, 322);
    ctx.closePath();
    ctx.fill();
  }
  line(ctx, 240, 300, 354, 300, '#8a5a2b', 3);
  ctx.fillStyle = '#7a4a63';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('CAFÉ LUMEN', 297, 296);
  // Tiny round tables with cups.
  for (const tx of [262, 330]) {
    ellipse(ctx, tx, 366, 17, 5, '#fff8e6');
    line(ctx, tx, 366, tx, 380, INK, 2.4);
    fillRound(ctx, tx - 8, 356, 7, 6, 2, TEAL);
    fillRound(ctx, tx + 3, 356, 7, 6, 2, RED);
  }
}

function drawLanternString(ctx, mut) {
  ctx.strokeStyle = 'rgba(38,50,74,0.65)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(16, 196);
  ctx.quadraticCurveTo(280, 258, 548, 190);
  ctx.stroke();
  const spots = [
    [58, 230, RED], [122, 243, GOLD], [190, 251, TEAL], [258, 253, '#f28bb4'],
    [330, 248, null], [398, 240, GOLD], [464, 227, RED], [522, 214, TEAL],
  ];
  for (const [x, y, color] of spots) {
    line(ctx, x, y - 16, x, y - 8, INK, 1.6);
    const body = color === null ? (mut('lantern-colour') ? TEAL : '#ff8c42') : color;
    drawLantern(ctx, x, y, 13, body, false);
  }
}

function drawWater(ctx) {
  ctx.fillStyle = verticalGradient(ctx, 370, H, [[0, '#3d8fa8'], [0.4, '#2a6f8e'], [1, '#1d4e6e']]);
  ctx.fillRect(0, 370, W, H - 370);
  const rnd = seededRandom(99);
  for (let i = 0; i < 90; i++) {
    const y = 378 + rnd() * 126;
    const x = rnd() * W;
    const len = 12 + rnd() * 42;
    ctx.strokeStyle = rnd() > 0.72 ? 'rgba(255,201,110,0.55)' : 'rgba(210,240,250,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + len / 2, y - 2.4, x + len, y);
    ctx.stroke();
  }
  // Sun path glitter.
  for (let i = 0; i < 26; i++) {
    const y = 376 + i * 5.2;
    const wob = Math.sin(i * 1.7) * 16;
    line(ctx, 236 + wob, y, 282 + wob, y, 'rgba(255,214,120,0.5)', 2.6);
  }
}

function drawSailboat(ctx, mut) {
  const hullY = 428;
  line(ctx, 150, 292, 150, hullY, '#5b4632', 4);
  polygon(ctx, [[156, 300], [156, 416], [222, 416]], '#fff6e3');
  polygon(ctx, [[144, 312], [144, 416], [92, 416]], '#ffe3b3');
  if (!mut('sail-stripe')) {
    polygon(ctx, [[156, 348], [156, 374], [196, 374], [180, 348]], RED);
  }
  polygon(ctx, [[150, 292], [178, 300], [150, 308]], TEAL);
  polygon(ctx, [[84, hullY], [228, hullY], [206, hullY + 26], [106, hullY + 26]], '#8c4a3a');
  ctx.fillStyle = '#a85a44';
  ctx.fillRect(84, hullY, 144, 7);
  for (const px of [118, 148, 178]) circle(ctx, px, hullY + 15, 5.4, '#ffd97a');
  ellipse(ctx, 156, hullY + 36, 74, 6, 'rgba(255,240,200,0.28)');
}

function drawSmallBoat(ctx, x, y, hull, sail) {
  line(ctx, x, y - 62, x, y, '#5b4632', 3);
  polygon(ctx, [[x + 4, y - 58], [x + 4, y - 4], [x + 42, y - 4]], sail);
  polygon(ctx, [[x - 4, y - 48], [x - 4, y - 4], [x - 32, y - 4]], '#fff6e3');
  polygon(ctx, [[x - 40, y], [x + 48, y], [x + 34, y + 17], [x - 26, y + 17]], hull);
  ellipse(ctx, x + 4, y + 24, 44, 4.4, 'rgba(255,240,200,0.22)');
}

function drawPier(ctx, mut) {
  polygon(ctx, [[286, 512], [372, 396], [560, 396], [560, 512]], '#8a6844');
  for (let i = 0; i < 7; i++) {
    const y = 404 + i * 16;
    line(ctx, 366 - i * 12, y, 560, y, 'rgba(70,48,28,0.5)', 2);
  }
  for (let i = 0; i < 6; i++) line(ctx, 400 + i * 30, 396, 372 + i * 34, 512, 'rgba(70,48,28,0.35)', 2);
  // Posts with gulls, crates and barrels.
  for (const px of [384, 520]) {
    ctx.fillStyle = '#6e5136';
    ctx.fillRect(px, 372, 9, 34);
    ellipse(ctx, px + 4, 366, 11, 7, '#f4f6f8');
    circle(ctx, px + 13, 360, 5.4, '#f4f6f8');
    polygon(ctx, [[px + 17, 360], [px + 26, 362], [px + 17, 365]], '#f2a541');
    circle(ctx, px + 14, 359, 1.4, INK);
  }
  fillRound(ctx, 428, 420, 40, 34, 3, '#b07d4f');
  line(ctx, 428, 420, 468, 454, 'rgba(70,48,28,0.55)', 2.4);
  line(ctx, 468, 420, 428, 454, 'rgba(70,48,28,0.55)', 2.4);
  fillRound(ctx, 476, 428, 30, 26, 3, '#96683e');
  ellipse(ctx, 330, 470, 17, 20, '#7a5a3a');
  line(ctx, 314, 458, 346, 458, INK, 2.4);
  line(ctx, 314, 480, 346, 480, INK, 2.4);
  if (!mut('pier-cat')) drawPierCat(ctx, 404, 408);
}

function drawPierCat(ctx, x, y) {
  ellipse(ctx, x, y + 8, 17, 12, '#2e3448');
  circle(ctx, x + 13, y - 4, 9.4, '#2e3448');
  polygon(ctx, [[x + 6, y - 11], [x + 9, y - 20], [x + 13, y - 12]], '#2e3448');
  polygon(ctx, [[x + 15, y - 12], [x + 20, y - 20], [x + 22, y - 10]], '#2e3448');
  ctx.strokeStyle = '#2e3448';
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.arc(x - 18, y + 2, 11, Math.PI * 0.4, Math.PI * 1.35);
  ctx.stroke();
  circle(ctx, x + 16, y - 5, 1.7, GOLD);
  circle(ctx, x + 21, y - 5, 1.7, GOLD);
}

function drawBuoy(ctx, mut) {
  const body = mut('buoy-colour') ? TEAL : RED;
  ellipse(ctx, 486, 462, 26, 5.4, 'rgba(255,240,200,0.3)');
  polygon(ctx, [[468, 452], [504, 452], [496, 424], [476, 424]], body);
  ctx.fillStyle = '#fff6e3';
  ctx.fillRect(472, 436, 28, 8);
  line(ctx, 486, 424, 486, 410, INK, 3);
  drawLantern(ctx, 486, 402, 8, GOLD, true);
}

export function paintHarborDawn(ctx, ox, oy, mut) {
  ctx.save();
  ctx.translate(ox, oy);
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  ctx.clip();
  drawSkyAndSun(ctx);
  drawBirdFlock(ctx, mut);
  drawDistantHills(ctx);
  drawTownRow(ctx, mut);
  drawClockTower(ctx, mut);
  drawCafe(ctx, mut);
  drawLanternString(ctx, mut);
  drawWater(ctx);
  drawSailboat(ctx, mut);
  drawSmallBoat(ctx, 262, 452, '#37506e', '#f28bb4');
  drawPier(ctx, mut);
  drawBuoy(ctx, mut);
  paperGrain(ctx, 0, 0, W, H, 1234);
  ctx.restore();
}
