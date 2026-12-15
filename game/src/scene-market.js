// Scene 2 painter: Lantern Market Noon — busier, brighter, twelve differences.
import {
  INK, GOLD, RED, TEAL, circle, ellipse, line, polygon, fillRound,
  verticalGradient, drawLantern, drawWindow, drawBird, drawCloud,
  seededRandom, paperGrain,
} from './palette.js';

const W = 560;
const H = 512;

function drawNoonSky(ctx) {
  ctx.fillStyle = verticalGradient(ctx, 0, 330, [[0, '#5db9e8'], [0.6, '#a8dcf2'], [1, '#e8f6e9']]);
  ctx.fillRect(0, 0, W, 340);
  const glow = ctx.createRadialGradient(74, 62, 6, 74, 62, 120);
  glow.addColorStop(0, 'rgba(255,244,180,0.95)');
  glow.addColorStop(1, 'rgba(255,244,180,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 220, 200);
  circle(ctx, 74, 62, 27, '#fff3b0');
  drawCloud(ctx, 210, 48, 19, 'rgba(255,255,255,0.94)');
  drawCloud(ctx, 392, 36, 15, 'rgba(255,255,255,0.88)');
  drawBird(ctx, 316, 84, 9, '#33506e');
  drawBird(ctx, 352, 104, 7, '#33506e');
  drawBird(ctx, 150, 104, 8, '#33506e');
}

function drawKite(ctx, mut) {
  polygon(ctx, [[492, 34], [516, 62], [492, 92], [468, 62]], '#f28bb4');
  polygon(ctx, [[492, 34], [516, 62], [492, 62]], RED);
  polygon(ctx, [[492, 62], [468, 62], [492, 92]], GOLD);
  line(ctx, 468, 62, 516, 62, INK, 1.6);
  line(ctx, 492, 34, 492, 92, INK, 1.6);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(492, 92);
  ctx.quadraticCurveTo(478, 118, 492, 140);
  ctx.stroke();
  const bows = mut('kite-tail') ? [[486, 106], [490, 132]] : [[486, 106], [484, 120], [490, 132]];
  for (const [x, y] of bows) {
    polygon(ctx, [[x, y], [x - 9, y - 5], [x - 9, y + 5]], TEAL);
    polygon(ctx, [[x, y], [x + 9, y - 5], [x + 9, y + 5]], GOLD);
  }
}

function drawBackdropHouses(ctx, mut) {
  const houses = [
    [0, 168, 118, 190, '#f6d8a8', '#b5523c', 5],
    [122, 188, 104, 170, '#f3b8a0', '#7a4a63', 9],
    [338, 182, 104, 176, '#cfe3d0', '#3f6d7a', 13],
    [446, 164, 114, 194, '#f7e3bc', '#a44a3f', 17],
  ];
  for (const [x, y, w, h, wall, roof, seed] of houses) {
    ctx.fillStyle = wall;
    ctx.fillRect(x, y, w, h);
    polygon(ctx, [[x - 5, y + 2], [x + w / 2, y - 34], [x + w + 5, y + 2]], roof);
    const rnd = seededRandom(seed);
    for (let c = 0; c < 3; c++) {
      for (let r = 0; r < 3; r++) {
        drawWindow(ctx, x + 14 + c * 34, y + 22 + r * 48, 17, 24, rnd() > 0.75);
      }
    }
  }
  // The watched shutter, left house, second floor.
  const open = mut('window-shutter');
  drawWindow(ctx, 56, 204, 18, 26, false);
  ctx.fillStyle = TEAL;
  if (open) {
    polygon(ctx, [[56, 204], [40, 212], [40, 238], [56, 230]], TEAL);
    polygon(ctx, [[74, 204], [90, 212], [90, 238], [74, 230]], TEAL);
  } else {
    ctx.fillRect(48, 204, 8, 26);
    ctx.fillRect(74, 204, 8, 26);
  }
  line(ctx, 48, 210, 82, 210, 'rgba(20,60,60,0.4)', 1.4);
  line(ctx, 48, 222, 82, 222, 'rgba(20,60,60,0.4)', 1.4);
}

function drawMarketSign(ctx, mut) {
  fillRound(ctx, 146, 66, 268, 56, 14, '#7a3b2e');
  fillRound(ctx, 154, 73, 252, 42, 10, '#fff3da');
  ctx.fillStyle = '#7a3b2e';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(mut('sign-letter') ? 'LANTERN MRKET' : 'LANTERN MARKET', 280, 103);
  for (const x of [176, 384]) {
    line(ctx, x, 66, x, 40, INK, 2.4);
    drawLantern(ctx, x, 132, 11, x < 280 ? RED : GOLD, false);
    line(ctx, x, 115, x, 122, INK, 1.6);
  }
  // Hanging lantern that only one postcard kept.
  line(ctx, 470, 104, 470, 132, INK, 2);
  if (!mut('lantern-missing')) drawLantern(ctx, 470, 150, 14, '#ff8c42', true);
  drawLantern(ctx, 96, 150, 12, TEAL, false);
  line(ctx, 96, 112, 96, 138, INK, 2);
}

function drawBunting(ctx, mut) {
  const strings = [
    { x0: 4, y0: 128, x1: 556, y1: 120, sag: 44 },
    { x0: 20, y0: 176, x1: 540, y1: 170, sag: 34 },
  ];
  const colors = [RED, GOLD, TEAL, '#f28bb4', '#7a9e43'];
  strings.forEach((s, si) => {
    ctx.strokeStyle = 'rgba(38,50,74,0.6)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(s.x0, s.y0);
    ctx.quadraticCurveTo((s.x0 + s.x1) / 2, Math.max(s.y0, s.y1) + s.sag, s.x1, s.y1);
    ctx.stroke();
    for (let i = 0; i < 13; i++) {
      const t = (i + 0.5) / 13;
      const x = (1 - t) * (1 - t) * s.x0 + 2 * (1 - t) * t * ((s.x0 + s.x1) / 2) + t * t * s.x1;
      const y = (1 - t) * (1 - t) * s.y0 + 2 * (1 - t) * t * (Math.max(s.y0, s.y1) + s.sag) + t * t * s.y1;
      let color = colors[(i + si * 2) % colors.length];
      if (si === 0 && i === 2) color = mut('bunting-flag') ? '#7a4a63' : TEAL;
      polygon(ctx, [[x - 11, y], [x + 11, y], [x, y + 22]], color);
    }
  });
}

function drawGround(ctx) {
  ctx.fillStyle = verticalGradient(ctx, 356, H, [[0, '#d9b98a'], [1, '#b98d5f']]);
  ctx.fillRect(0, 356, W, H - 356);
  const rnd = seededRandom(77);
  ctx.strokeStyle = 'rgba(120,86,50,0.4)';
  ctx.lineWidth = 1.6;
  for (let row = 0; row < 6; row++) {
    const y = 372 + row * 24;
    for (let i = 0; i < 9; i++) {
      const x = i * 66 + (row % 2) * 30 + rnd() * 8;
      ctx.beginPath();
      ctx.ellipse(x, y, 30, 10, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}

function drawStallCanopy(ctx, x, y, w, colorA, colorB) {
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = i % 2 ? colorB : colorA;
    const sx = x + (w / 7) * i;
    ctx.beginPath();
    ctx.moveTo(sx, y);
    ctx.lineTo(sx + w / 7, y);
    ctx.lineTo(sx + w / 7 - 3, y + 26);
    ctx.arc(sx + w / 14, y + 26, w / 14 - 2, 0, Math.PI);
    ctx.lineTo(sx + 3, y + 26);
    ctx.closePath();
    ctx.fill();
  }
  line(ctx, x + 6, y + 24, x + 6, y + 118, '#6e5136', 5);
  line(ctx, x + w - 6, y + 24, x + w - 6, y + 118, '#6e5136', 5);
}

function drawFruitStall(ctx, mut) {
  drawStallCanopy(ctx, 22, 262, 168, RED, '#fff3da');
  fillRound(ctx, 30, 356, 152, 16, 3, '#8a6844');
  ctx.fillStyle = '#6e5136';
  ctx.fillRect(38, 372, 12, 62);
  ctx.fillRect(162, 372, 12, 62);
  // Orange pyramid; the top orange is the difference.
  const rows = [[64, 344], [86, 344], [108, 344], [130, 344], [75, 326], [97, 326], [119, 326], [86, 308], [108, 308]];
  for (const [x, y] of rows) {
    circle(ctx, x, y, 12, '#f28c28');
    circle(ctx, x - 4, y - 4, 3.4, 'rgba(255,230,180,0.8)');
  }
  if (!mut('orange-count')) {
    circle(ctx, 97, 290, 12, '#f28c28');
    ellipse(ctx, 104, 278, 7, 3.6, '#4e7a3a');
  }
  // Apples and melons beside the pyramid.
  for (const [x, y] of [[146, 330], [164, 330], [155, 314]]) {
    circle(ctx, x, y, 10, '#c93b3b');
    line(ctx, x, y - 9, x + 3, y - 15, '#5b4632', 2);
  }
  ellipse(ctx, 52, 330, 15, 11, '#7a9e43');
  ellipse(ctx, 52, 330, 15, 4, '#5d7d33');
  fillRound(ctx, 40, 398, 52, 36, 3, '#b07d4f');
  for (const [x, y] of [[54, 396], [72, 396], [63, 384]]) circle(ctx, x, y, 9, '#f2c14e');
}

function drawSpiceAndBread(ctx, mut) {
  // Spice jars on a low table.
  fillRound(ctx, 168, 414, 104, 13, 3, '#8a6844');
  line(ctx, 178, 427, 178, 462, '#6e5136', 5);
  line(ctx, 262, 427, 262, 462, '#6e5136', 5);
  const jars = [[186, '#c93b3b'], [214, null], [242, '#e8a13a']];
  for (const [x, color] of jars) {
    const body = color === null ? (mut('jar-colour') ? '#7a4a63' : TEAL) : color;
    fillRound(ctx, x - 13, 378, 26, 36, 6, body);
    ellipse(ctx, x, 378, 13, 5, '#fff3da');
    fillRound(ctx, x - 8, 366, 16, 9, 3, '#8a5a2b');
    circle(ctx, x - 4, 392, 3, 'rgba(255,255,255,0.55)');
  }
  // Baker's board with loaves.
  fillRound(ctx, 104, 462, 118, 12, 3, '#8a6844');
  const loaves = mut('bread-loaf') ? [[128, 452], [188, 452]] : [[128, 452], [160, 446], [192, 452]];
  for (const [x, y] of loaves) {
    ellipse(ctx, x, y, 17, 10, '#d99a4e');
    for (const dx of [-8, 0, 8]) line(ctx, x + dx - 3, y - 6, x + dx + 3, y - 2, '#a86f30', 2);
  }
}

function drawDrummer(ctx, mut) {
  // Street musician behind a striped drum.
  circle(ctx, 300, 272, 15, '#e8b08a');
  polygon(ctx, [[282, 262], [318, 262], [306, 240], [294, 240]], GOLD);
  fillRound(ctx, 280, 288, 40, 44, 10, '#37506e');
  line(ctx, 284, 300, 262, 322, '#e8b08a', 7);
  line(ctx, 316, 300, 338, 318, '#e8b08a', 7);
  line(ctx, 262, 322, 250, 306, '#8a5a2b', 3.4);
  line(ctx, 338, 318, 350, 300, '#8a5a2b', 3.4);
  circle(ctx, 250, 304, 4.4, RED);
  circle(ctx, 351, 298, 4.4, RED);
  ellipse(ctx, 300, 318, 34, 10, '#fff3da');
  ctx.fillStyle = RED;
  ctx.fillRect(266, 318, 68, 34);
  ctx.fillStyle = '#fff3da';
  ctx.fillRect(266, 330, 68, 7);
  if (!mut('drum-stripe')) ctx.fillRect(266, 343, 68, 6);
  ellipse(ctx, 300, 352, 34, 8, '#a83232');
  line(ctx, 278, 356, 270, 384, INK, 3.4);
  line(ctx, 322, 356, 330, 384, INK, 3.4);
}

function drawParasolStall(ctx, mut) {
  line(ctx, 420, 252, 420, 404, '#6e5136', 5);
  for (let i = 0; i < 8; i++) {
    const a0 = Math.PI + (i / 8) * Math.PI;
    const a1 = Math.PI + ((i + 1) / 8) * Math.PI;
    ctx.fillStyle = i % 2 ? '#fff3da' : '#3f8f7a';
    ctx.beginPath();
    ctx.moveTo(420, 252);
    ctx.arc(420, 252, 86, a0, a1);
    ctx.closePath();
    ctx.fill();
  }
  if (!mut('umbrella-pattern')) {
    for (const [x, y] of [[372, 222], [404, 198], [438, 198], [466, 224], [420, 228], [388, 240], [452, 240]]) {
      circle(ctx, x, y, 5.4, GOLD);
    }
  }
  circle(ctx, 420, 162, 6, GOLD);
  // Cloth bolts and a flower pot under the parasol.
  const bolts = [[356, RED], [378, GOLD], [400, TEAL], [422, '#f28bb4']];
  for (const [x, color] of bolts) {
    fillRound(ctx, x, 356, 18, 62, 7, color);
    ellipse(ctx, x + 9, 356, 9, 4.4, '#fff3da');
  }
  fillRound(ctx, 444, 424, 30, 34, 4, '#8a6844');
  const pot = mut('flower-pot') ? TEAL : '#b5523c';
  polygon(ctx, [[434, 392], [470, 392], [464, 426], [440, 426]], pot);
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  ctx.fillRect(434, 392, 36, 7);
  for (const [x, y, c] of [[440, 376, RED], [452, 366, '#f28bb4'], [464, 378, GOLD], [446, 384, '#fff3da'], [460, 388, RED]]) {
    line(ctx, 452, 394, x, y + 5, '#4e7a3a', 2.4);
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      circle(ctx, x + Math.cos(a) * 5, y + Math.sin(a) * 5, 4.2, c);
    }
    circle(ctx, x, y, 3.2, GOLD);
  }
}

function drawMarketCat(ctx, mut) {
  const x = 332;
  const y = 452;
  ellipse(ctx, x, y + 10, 20, 13, '#e8e2d4');
  ellipse(ctx, x - 4, y + 4, 12, 9, '#c9b8a3');
  circle(ctx, x + 16, y - 4, 10.4, '#e8e2d4');
  polygon(ctx, [[x + 8, y - 12], [x + 11, y - 22], [x + 16, y - 13]], '#e8e2d4');
  polygon(ctx, [[x + 18, y - 13], [x + 24, y - 22], [x + 25, y - 11]], '#e8e2d4');
  circle(ctx, x + 19, y - 5, 1.8, INK);
  circle(ctx, x + 25, y - 5, 1.8, INK);
  ctx.strokeStyle = '#c9b8a3';
  ctx.lineWidth = 5.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (mut('cat-tail')) {
    ctx.arc(x - 24, y + 14, 13, Math.PI * 0.15, Math.PI * 1.05);
  } else {
    ctx.arc(x - 22, y - 2, 13, Math.PI * 0.55, Math.PI * 1.6);
  }
  ctx.stroke();
  fillRound(ctx, x + 30, y + 12, 26, 9, 4, TEAL);
  ellipse(ctx, x + 43, y + 12, 13, 4, '#fff3da');
}

function drawShoppers(ctx) {
  const people = [[238, 452, '#7a4a63', '#e8b08a'], [500, 446, '#37506e', '#c98a5e'], [64, 470, '#3f8f7a', '#e8b08a']];
  for (const [x, y, coat, skin] of people) {
    circle(ctx, x, y - 34, 11, skin);
    polygon(ctx, [[x - 13, y - 40], [x + 13, y - 40], [x + 7, y - 52], [x - 7, y - 52]], GOLD);
    fillRound(ctx, x - 12, y - 22, 24, 34, 9, coat);
    line(ctx, x - 12, y - 12, x - 22, y + 6, skin, 6);
    line(ctx, x + 12, y - 12, x + 21, y + 4, skin, 6);
    fillRound(ctx, x + 16, y + 2, 17, 20, 3, '#b07d4f');
  }
}

export function paintLanternMarket(ctx, ox, oy, mut) {
  ctx.save();
  ctx.translate(ox, oy);
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  ctx.clip();
  drawNoonSky(ctx);
  drawKite(ctx, mut);
  drawBackdropHouses(ctx, mut);
  drawMarketSign(ctx, mut);
  drawBunting(ctx, mut);
  drawGround(ctx);
  drawFruitStall(ctx, mut);
  drawDrummer(ctx, mut);
  drawParasolStall(ctx, mut);
  drawSpiceAndBread(ctx, mut);
  drawShoppers(ctx);
  drawMarketCat(ctx, mut);
  paperGrain(ctx, 0, 0, W, H, 2468, 0.035);
  ctx.restore();
}
