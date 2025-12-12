const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const btn = document.getElementById('start');

// Bigger canvas recommended
canvas.width = 700;
canvas.height = 700;

const cx = canvas.width / 2;
const cy = canvas.height / 2 + 30;
const R = 220;              // bigger heart
let lines = [];
let animId = null;

// Perfect smooth heart curve (parametric) [web:27][web:38]
function heartPoint(t) {
  const x = 16 * Math.pow(Math.sin(t), 3);
  const y =
    13 * Math.cos(t) -
    5 * Math.cos(2 * t) -
    2 * Math.cos(3 * t) -
    Math.cos(4 * t);
  return {
    x: cx + (x * R) / 20,
    y: cy - (y * R) / 20
  };
}

function buildPoints(N = 400) {
  const pts = [];
  for (let i = 0; i < N; i++) {
    const t = (i / N) * Math.PI * 2;
    pts.push(heartPoint(t));
  }
  return pts;
}

const points = buildPoints();

// holographic color palette [web:21][web:23][web:39]
const colors = [
  '#ff6ec7', // pink
  '#ffd166', // gold
  '#7af9ff', // cyan
  '#9d7dff', // violet
  '#ff8fab'  // coral
];

function holoColor(i, total) {
  const t = i / total;
  const idx = Math.floor(t * colors.length);
  return colors[idx % colors.length];
}

function buildLines(count = 1400) {
  const arr = [];
  for (let i = 0; i < count; i++) {
    const a = points[Math.floor(Math.random() * points.length)];
    const b = points[Math.floor(Math.random() * points.length)];
    arr.push({ a, b });
  }
  return arr;
}

function clearCanvas() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function drawOutline() {
  ctx.save();
  ctx.lineWidth = 3;
  ctx.shadowBlur = 25;
  ctx.shadowColor = '#ffffff';
  ctx.strokeStyle = '#ffffff';

  ctx.beginPath();
  const first = points[0];
  ctx.moveTo(first.x, first.y);
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i].x, points[i].y);
  }
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

function animateStrings(i = 0) {
  if (i >= lines.length) {
  // heart finished, start explosion
  createHeartParticles(90);
  return;
}

  const { a, b } = lines[i];
  ctx.save();
  ctx.lineWidth = 1.4;
  ctx.shadowBlur = 20;
  ctx.shadowColor = holoColor(i, lines.length);
  ctx.strokeStyle = holoColor(i, lines.length);
  ctx.globalAlpha = 0.9;

  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();
  ctx.restore();

  animId = requestAnimationFrame(() => animateStrings(i + 1));
}

btn.addEventListener('click', () => {
  if (animId) cancelAnimationFrame(animId);
  clearCanvas();
  drawOutline();
  lines = buildLines(1600); // denser “string” fill for big heart
  animateStrings(0);
});
// ----- tiny heart explosion -----
let particles = [];
let exploding = false;

function smallHeartPoint(t, s, ox, oy) {
  const x = 16 * Math.pow(Math.sin(t), 3);
  const y =
    13 * Math.cos(t) -
    5 * Math.cos(2 * t) -
    2 * Math.cos(3 * t) -
    Math.cos(4 * t);
  return {
    x: ox + (x * s) / 20,
    y: oy - (y * s) / 20
  };
}

function createHeartParticles(count = 80) {
  particles = [];
  for (let i = 0; i < count; i++) {
    const angle = (Math.random() * Math.PI * 2);
    const speed = 2 + Math.random() * 3;

    particles.push({
      x: cx,
      y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 20 + Math.random() * 15,
      life: 0,
      maxLife: 80 + Math.random() * 40,
      color: colors[i % colors.length]
    });
  }
  exploding = true;
}

function drawSmallHeart(p) {
  const steps = 40;
  ctx.save();
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = p.color;
  ctx.shadowBlur = 15;
  ctx.shadowColor = p.color;
  ctx.globalAlpha = 1 - p.life / p.maxLife;

  ctx.beginPath();
  const start = smallHeartPoint(0, p.size, p.x, p.y);
  ctx.moveTo(start.x, start.y);
  for (let i = 1; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const pt = smallHeartPoint(t, p.size, p.x, p.y);
    ctx.lineTo(pt.x, pt.y);
  }
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

function updateParticles() {
  if (!exploding) return;
  particles.forEach(p => {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.03; // slight gravity
    p.life++;
  });
  particles = particles.filter(p => p.life < p.maxLife);
  if (particles.length === 0) exploding = false;
}

function render() {
  // keep existing drawing; just add particle layer
  requestAnimationFrame(render);
  // do NOT clear whole canvas, or you erase your strings
  updateParticles();
  particles.forEach(drawSmallHeart);
}
render();
