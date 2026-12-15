// Scene 3 painter: Observatory Night — darkest card, fourteen subtle differences.
import {
  INK, GOLD, RED, TEAL, circle, ellipse, line, polygon, fillRound,
  verticalGradient, drawLantern, drawWindow, seededRandom, paperGrain,
} from './palette.js';

const W = 560;
const H = 512;

function drawNightSky(ctx, mut) {
  ctx.fillStyle = verticalGradient(ctx, 0, 400, [[0, '#101c3f'], [0.55, '#1d2f5e'], [1, '#35507e']]);
  ctx.fillRect(0, 0, W, 420);
  // Milky-way wash.
  ctx.save();
  ctx.translate(300, 110);
  ctx.rotate(-0.42);
  const band = ctx.createLinearGradient(0, -70, 0, 70);
  band.addColorStop(0, 'rgba(190,210,255,0)');
  band.addColorStop(0.5, 'rgba(190,210,255,0.16)');
  band.addColorStop(1, 'rgba(190,210,255,0)');
  ctx.fillStyle = band;
  ctx.fillRect(-380, -70, 760, 140);
  ctx.restore();
  const rnd = seededRandom(4242);
  for (let i = 0; i < 190; i++) {
    const x = rnd() * W;
    const y = rnd() * 330;
    const r = rnd() > 0.92 ? 2.2 : 1.2;
    circle(ctx, x, y, r, rnd() > 0.8 ? '#ffe9a8' : 'rgba(235,242,255,0.9)');
  }
  // A small constellation with one watched bright star.
  const chain = [[206, 96], [232, 78], [262, 64], [292, 80], [316, 62]];
  for (let i = 0; i < chain.length - 1; i++) {
    line(ctx, chain[i][0], chain[i][1], chain[i + 1][0], chain[i + 1][1], 'rgba(190,210,255,0.4)', 1.4);
  }
  for (const [x, y] of chain) circle(ctx, x, y, 2.6, '#eaf2ff');
  if (!mut('bright-star')) {
    circle(ctx, 262, 64, 5, '#fff3b0');
    line(ctx, 262, 48, 262, 80, 'rgba(255,243,176,0.85)', 2.2);
    line(ctx, 246, 64, 278, 64, 'rgba(255,243,176,0.85)', 2.2);
  }
}

function drawMoonAndComet(ctx, mut) {
  const halo = ctx.createRadialGradient(96, 84, 10, 96, 84, 96);
  halo.addColorStop(0, 'rgba(255,244,200,0.5)');
  halo.addColorStop(1, 'rgba(255,244,200,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, 210, 200);
  circle(ctx, 96, 84, 38, '#f7ecd0');
  circle(ctx, 82, 70, 8, '#e3d3ac');
  circle(ctx, 112, 98, 6.4, '#e3d3ac');
  circle(ctx, 104, 62, 4.6, '#e9dbb8');
  if (mut('moon-crater')) circle(ctx, 88, 94, 9.4, '#d9c69c');
  ellipse(ctx, 84, 84, 30, 36, 'rgba(255,252,240,0.35)');
  // Comet with a tail that stretches on the right card.
  const tail = mut('comet-tail') ? 96 : 58;
  const grad = ctx.createLinearGradient(470, 72, 470 + tail, 72 - tail * 0.42);
  grad.addColorStop(0, 'rgba(190,240,255,0.9)');
  grad.addColorStop(1, 'rgba(190,240,255,0)');
  ctx.fillStyle = grad;
  polygon(ctx, [[470, 64], [470 + tail, 72 - tail * 0.42], [470, 82]], 'rgba(170,225,255,0.55)');
  circle(ctx, 470, 72, 8.4, '#eaf7ff');
  circle(ctx, 470, 72, 4.6, '#ffffff');
}

function drawHillsAndPines(ctx) {
  polygon(ctx, [[0, 356], [110, 300], [240, 342], [380, 306], [560, 348], [560, 430], [0, 430]], '#22355c');
  const pines = [[26, 372, 54], [58, 386, 40], [528, 378, 58], [496, 392, 42], [262, 368, 36]];
  for (const [x, y, h] of pines) {
    ctx.fillStyle = '#16263f';
    ctx.fillRect(x - 3, y - 8, 6, 16);
    for (let tier = 0; tier < 3; tier++) {
      const wTier = h * (0.62 - tier * 0.15);
      const yTier = y - 6 - tier * h * 0.3;
      polygon(ctx, [[x - wTier / 2, yTier], [x + wTier / 2, yTier], [x, yTier - h * 0.42]], '#1b3350');
    }
  }
}

function drawAnnexHouse(ctx, mut) {
  ctx.fillStyle = '#4a4a72';
  ctx.fillRect(84, 262, 168, 178);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(218, 262, 34, 178);
  polygon(ctx, [[74, 264], [168, 196], [262, 264]], '#2c2c50');
  polygon(ctx, [[168, 196], [262, 264], [168, 264]], '#232344');
  // Chimney and its wandering spark.
  ctx.fillStyle = '#5a4a5e';
  ctx.fillRect(214, 206, 17, 36);
  fillRound(ctx, 211, 200, 23, 9, 2, '#453848');
  ellipse(ctx, 220, 186, 11, 8, 'rgba(220,228,245,0.55)');
  ellipse(ctx, 232, 170, 14, 9.4, 'rgba(220,228,245,0.4)');
  if (mut('chimney-spark')) {
    circle(ctx, 222, 196, 4.2, '#ffb347');
    line(ctx, 222, 186, 222, 206, 'rgba(255,179,71,0.8)', 2);
    line(ctx, 212, 196, 232, 196, 'rgba(255,179,71,0.8)', 2);
  }
  // Owl window.
  drawWindow(ctx, 138, 272, 26, 34, true, 'rgba(20,24,48,0.7)');
  if (!mut('window-owl')) {
    ellipse(ctx, 151, 292, 8.4, 10.4, '#7a5a3a');
    circle(ctx, 151, 282, 7.4, '#8a6844');
    polygon(ctx, [[145, 277], [147, 270], [151, 276]], '#8a6844');
    polygon(ctx, [[157, 277], [155, 270], [151, 276]], '#8a6844');
    circle(ctx, 148.4, 282, 2.5, '#fff3da');
    circle(ctx, 153.6, 282, 2.5, '#fff3da');
    circle(ctx, 148.4, 282, 1.2, INK);
    circle(ctx, 153.6, 282, 1.2, INK);
  }
  drawWindow(ctx, 196, 286, 20, 27, true);
  drawWindow(ctx, 104, 336, 20, 27, false);
  drawWindow(ctx, 196, 348, 20, 27, true);
  fillRound(ctx, 142, 376, 30, 64, 13, '#33284a');
  circle(ctx, 164, 410, 2.8, GOLD);
  drawLantern(ctx, 128, 384, 9, GOLD, true);
}

function drawDomeAndTelescope(ctx, mut) {
  // Main observatory drum.
  ctx.fillStyle = '#56568a';
  ctx.fillRect(292, 300, 212, 140);
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  ctx.fillRect(462, 300, 42, 140);
  for (let y = 322; y < 436; y += 24) line(ctx, 292, y, 504, y, 'rgba(24,28,58,0.35)', 1.6);
  drawWindow(ctx, 330, 330, 19, 26, true);
  drawWindow(ctx, 448, 330, 19, 26, false);
  drawWindow(ctx, 448, 386, 19, 26, true);
  // Dome shell.
  ctx.fillStyle = '#8fa3c8';
  ctx.beginPath();
  ctx.arc(398, 302, 104, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.beginPath();
  ctx.arc(362, 262, 66, Math.PI * 0.95, Math.PI * 1.62);
  ctx.arc(398, 302, 104, Math.PI * 1.62, Math.PI * 0.95, true);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(30,40,72,0.45)';
  ctx.lineWidth = 2;
  for (const t of [0.18, 0.36, 0.64, 0.82]) {
    const a = Math.PI + t * Math.PI;
    ctx.beginPath();
    ctx.moveTo(398, 302);
    ctx.lineTo(398 + Math.cos(a) * 104, 302 + Math.sin(a) * 104);
    ctx.stroke();
  }
  fillRound(ctx, 288, 296, 220, 14, 5, '#3c4a72');
  // The slit the telescope looks through; wider on the right card.
  const slitHalf = mut('dome-slit') ? 31 : 15;
  ctx.fillStyle = '#141e3c';
  ctx.beginPath();
  ctx.moveTo(398 - slitHalf, 302);
  ctx.lineTo(398 - slitHalf * 0.72, 206);
  ctx.quadraticCurveTo(398, 192, 398 + slitHalf * 0.72, 206);
  ctx.lineTo(398 + slitHalf, 302);
  ctx.closePath();
  ctx.fill();
  circle(ctx, 390, 226, 1.8, '#eaf2ff');
  circle(ctx, 406, 248, 1.5, '#eaf2ff');
  // Telescope tube; it tilts higher on the right card.
  const tilt = mut('telescope-angle') ? -0.42 : -0.16;
  ctx.save();
  ctx.translate(398, 282);
  ctx.rotate(tilt);
  fillRound(ctx, -11, -96, 22, 96, 8, '#c9861b');
  fillRound(ctx, -14, -105, 28, 20, 6, '#8a5a2b');
  ellipse(ctx, 0, -105, 11, 4.4, '#bfe6ff');
  fillRound(ctx, -11, -52, 22, 9, 3, RED);
  fillRound(ctx, -6, -8, 12, 26, 4, '#5b4632');
  ctx.restore();
  line(ctx, 398, 300, 372, 338, INK, 5);
  line(ctx, 398, 300, 424, 338, INK, 5);
  circle(ctx, 398, 298, 8, '#33415e');
  // Pennant on the dome spire; one star goes missing.
  line(ctx, 372, 150, 372, 196, '#d8e2f2', 3);
  circle(ctx, 372, 146, 4.4, GOLD);
  polygon(ctx, [[372, 152], [318, 164], [372, 180]], '#7a4a8c');
  circle(ctx, 358, 164, 4.6, GOLD);
  if (!mut('flag-stars')) circle(ctx, 338, 166, 4, '#fff3da');
  // Door with a seasonal wreath.
  fillRound(ctx, 284, 368, 34, 72, 15, '#33284a');
  const wreath = mut('door-wreath') ? '#c93b6e' : '#3f8f5a';
  ctx.strokeStyle = wreath;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(301, 402, 12, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    circle(ctx, 301 + Math.cos(a) * 12, 402 + Math.sin(a) * 12, 3, mut('door-wreath') ? GOLD : RED);
  }
  circle(ctx, 310, 414, 2.8, GOLD);
}

function drawGarden(ctx, mut) {
  ctx.fillStyle = verticalGradient(ctx, 428, H, [[0, '#2c4a52'], [1, '#1c343e']]);
  ctx.fillRect(0, 428, W, H - 428);
  // Winding path to the door.
  polygon(ctx, [[286, 512], [296, 440], [316, 440], [344, 512]], '#8a7a5e');
  const rnd = seededRandom(31);
  for (let i = 0; i < 9; i++) {
    ellipse(ctx, 300 + rnd() * 30, 448 + i * 7.4, 11, 3.6, 'rgba(60,48,34,0.35)');
  }
  // Picket fence; one cap goes missing.
  for (let i = 0; i < 7; i++) {
    const x = 22 + i * 27;
    ctx.fillStyle = '#6e7a9a';
    ctx.fillRect(x, 424, 9, 42);
    if (!(mut('fence-post') && i === 2)) {
      polygon(ctx, [[x - 1.6, 424], [x + 10.6, 424], [x + 4.5, 412]], '#8fa3c8');
    }
  }
  line(ctx, 16, 440, 196, 440, '#55648a', 4);
  line(ctx, 16, 456, 196, 456, '#55648a', 4);
  // Garden lantern post.
  line(ctx, 486, 356, 486, 440, '#26324a', 5);
  line(ctx, 486, 356, 470, 344, '#26324a', 4);
  if (mut('lantern-glow')) {
    drawLantern(ctx, 486, 330, 13, '#5a6478', false);
  } else {
    drawLantern(ctx, 486, 330, 13, '#ffb347', true);
  }
  // Toadstools by the path; one sprouts on the right card.
  const shrooms = mut('mushroom') ? [[176, 472], [196, 462], [214, 474]] : [[176, 472], [214, 474]];
  for (const [x, y] of shrooms) {
    fillRound(ctx, x - 3.4, y, 6.8, 11, 3, '#f0e6d2');
    ctx.fillStyle = RED;
    ctx.beginPath();
    ctx.arc(x, y + 1, 11, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    circle(ctx, x - 4, y - 5, 2, '#fff3da');
    circle(ctx, x + 4, y - 3.4, 1.6, '#fff3da');
  }
  // Book stack left in the grass; one volume walks away.
  const books = mut('book-stack')
    ? [[452, 466, RED], [452, 452, TEAL]]
    : [[452, 466, RED], [452, 452, TEAL], [452, 438, '#7a4a8c']];
  for (const [x, y, color] of books) {
    fillRound(ctx, x - 24, y - 7, 48, 14, 3, color);
    ctx.fillStyle = '#fff3da';
    ctx.fillRect(x - 20, y - 4, 40, 8);
    line(ctx, x - 24, y, x + 24, y, 'rgba(38,50,74,0.4)', 1.6);
  }
  // Fireflies.
  const flies = seededRandom(8);
  for (let i = 0; i < 22; i++) {
    circle(ctx, 20 + flies() * 520, 396 + flies() * 104, 1.9, 'rgba(255,233,140,0.85)');
  }
}

function drawPond(ctx, mut) {
  ellipse(ctx, 120, 492, 92, 19, '#22466e');
  ellipse(ctx, 120, 490, 84, 15, '#2c5a8a');
  if (mut('pond-reflection')) {
    for (const [x, w] of [[86, 26], [128, 18], [104, 34]]) {
      line(ctx, x, 492, x + w, 492, 'rgba(247,236,208,0.5)', 3);
    }
  } else {
    ellipse(ctx, 120, 490, 17, 8.4, 'rgba(247,236,208,0.85)');
    line(ctx, 88, 484, 152, 484, 'rgba(247,236,208,0.4)', 2.4);
    line(ctx, 96, 498, 144, 498, 'rgba(247,236,208,0.4)', 2.4);
  }
  for (const x of [44, 196]) {
    for (let i = 0; i < 4; i++) {
      line(ctx, x + i * 5, 492, x + i * 7 - 4, 466 - i * 3, '#3f7a5a', 2.6);
    }
    ellipse(ctx, x + 8, 462, 3.4, 7, '#8a6844');
  }
}

export function paintObservatoryNight(ctx, ox, oy, mut) {
  ctx.save();
  ctx.translate(ox, oy);
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  ctx.clip();
  drawNightSky(ctx, mut);
  drawMoonAndComet(ctx, mut);
  drawHillsAndPines(ctx);
  drawAnnexHouse(ctx, mut);
  drawDomeAndTelescope(ctx, mut);
  drawGarden(ctx, mut);
  drawPond(ctx, mut);
  paperGrain(ctx, 0, 0, W, H, 9876, 0.04);
  ctx.restore();
}
