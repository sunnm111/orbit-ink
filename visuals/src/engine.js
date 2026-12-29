// 共用时钟、几何和手感。画面里的长度可以改，角度和时间一律取自原数据。
import path from '../data/path.json';
import events from '../data/events.json';
import pose from '../data/pose.json';
export {path, events, pose};

export const W = 1600, H = 900;
export const RED = '#ff6557', CYAN = '#50d9ff', CREAM = '#f7f2df', GOLD = '#ffcb65', PINK = '#ff698f';
export const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
export const mix = (a, b, u) => a + (b - a) * u;
export const out = u => 1 - (1 - clamp(u)) ** 3;
export const expo = u => (u >= 1 ? 1 : u <= 0 ? 0 : 1 - 2 ** (-10 * u));
export const smooth = u => { u = clamp(u); return u * u * (3 - 2 * u); };
export const inn = u => clamp(u) ** 3;
export const LEAD = 1.6;
export const hitFrame = n => events[n - 1].downUs * 60 / 1e6;

// 关键帧：[[帧, 值, 缓动], ...]
export function track(keys, f) {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [b, v, e = smooth] = keys[i], [a, u] = keys[i - 1];
    if (f < b) return mix(u, v, e((f - a) / (b - a)));
  }
  return keys[keys.length - 1][1];
}

export function index(t) {
  let a = 0, b = path.length;
  while (a + 1 < b) { const j = (a + b) >> 1; if (path[j].time <= t) a = j; else b = j; }
  return a;
}
const anchorOf = i => (path[i + 1]?.pair ? i - path[i].order - 1 : i);

// 用原朝向重铺一段路，只改每格长度。len(j) 的单位是“原来的一格”。
export function lay(from, to, len, transition=(i,u)=>smooth(u)) {
  const P = new Map();
  const seed = from - 1;
  P.set(seed, [0, 0]);
  for (let j = from; j <= to; j++) {
    const k = path[j];
    const root = P.get(j - 1 - k.order) ?? P.get(seed);
    const h = k.heading * Math.PI / 180, L = len(j);
    P.set(j, [root[0] + L * Math.cos(h), root[1] + L * Math.sin(h)]);
  }
  const at = j => P.get(clamp(j, seed, to));

  // 与原渲染器同一套换轴、中旋、转角。半径在一次摆动内从上一格过渡到下一格。
  function balls(t) {
    const i = index(t), k = path[i], n = path[i + 1], ai = anchorOf(i), a = at(ai);
    let v;
    if (n?.pair) v = [at(i)[0] - a[0], at(i)[1] - a[1]];
    else { const p = k.pair ? at(i - 1 - k.order) : at(i - 1); v = [p[0] - a[0], p[1] - a[1]]; }
    let ang = Math.atan2(v[1], v[0]), r = Math.hypot(...v), u = 0;
    if (n) {
      const rest = k.rest || 0;
      u = clamp((t - k.time - rest) / (n.time - k.time - rest));
      const e = at(i + 1), r1 = Math.hypot(e[0] - a[0], e[1] - a[1]);
      ang -= n.spin * u * n.angle * Math.PI / 180;
      r = mix(r, r1, transition(i,u));
    }
    const m = [a[0] + r * Math.cos(ang), a[1] + r * Math.sin(ang)];
    const redPivot = ai === 0 || ((path[ai].f % 2 === 0) !== !!k.flipInk);
    return {i, u, pivot: a, r, ang, red: redPivot ? a : m, blue: redPivot ? m : a, redPivot};
  }
  function follow(t, lead = 0.12, span = 0.3) {
    let x = 0, y = 0, n = 0;
    for (let v = -14; v <= 14; v++) {
      const q = t + lead + v / 14 * span, i = index(q), e = path[i + 1];
      const u = e ? clamp((q - path[i].time) / (e.time - path[i].time)) : 0;
      const a = at(anchorOf(i)), b = at(e ? anchorOf(i + 1) : i), w = 1 + Math.cos(Math.PI * v / 15);
      x += w * mix(a[0], b[0], u); y += w * mix(a[1], b[1], u); n += w;
    }
    return [x / n, y / n];
  }
  return {at, balls, follow, from, to, len};
}

export const ink = j => {
  const k = path[j];
  return k.count === 3 ? PINK : k.count === 2 ? GOLD : '#' + k.color;
};

export function rgba(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
}
export function line(c, a, b, color, w, cap = 'round') {
  c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]);
  c.lineCap = cap; c.strokeStyle = color; c.lineWidth = w; c.stroke();
}
export function dot(c, p, r, color) { c.beginPath(); c.arc(p[0], p[1], Math.max(0, r), 0, 7); c.fillStyle = color; c.fill(); }
export function ring(c, p, r, color, w) { c.beginPath(); c.arc(p[0], p[1], Math.max(0, r), 0, 7); c.strokeStyle = color; c.lineWidth = w; c.stroke(); }
export function glow(c, p, r, color, a = 0.5) {
  const g = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], r);
  g.addColorStop(0, rgba(color, a)); g.addColorStop(0.35, rgba(color, a * 0.32)); g.addColorStop(1, rgba(color, 0));
  c.fillStyle = g; c.fillRect(p[0] - r, p[1] - r, 2 * r, 2 * r);
}
export function type(c, s, x, y, size, o = {}) {
  c.save();
  c.font = `${o.style || ''} ${o.weight || 400} ${size}px ${o.font || 'Georgia'}`;
  c.letterSpacing = (o.track || 0) + 'px';
  c.textAlign = o.align || 'center'; c.textBaseline = o.base || 'middle';
  if (o.alpha !== undefined) c.globalAlpha *= clamp(o.alpha);
  if (o.stroke) { c.strokeStyle = o.stroke; c.lineWidth = o.width || 2; c.lineJoin = 'round'; c.strokeText(s, x, y); }
  if (o.fill !== null) { c.fillStyle = o.fill || CREAM; c.fillText(s, x, y); }
  c.restore();
}
export function random(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// 连接、换向、变速、多押提示。to 把世界坐标投到屏幕。
export function twirl(c, p, r, spin, color) {
  c.save(); c.translate(p[0], p[1]); c.scale(r / 10, r / 10 * spin); c.beginPath();
  for (let j = 0; j <= 38; j++) { const v = j * .222, d = 1 + j * .186; c.lineTo(Math.sin(v) * d, Math.cos(v) * d); }
  c.lineWidth = 1.9; c.strokeStyle = color; c.stroke(); c.restore();
}
export function chevron(c, p, r, dir, color) {
  for (const n of [-.42, .28]) {
    line(c, [p[0] + (n - .2 * dir) * r, p[1] - r * .5], [p[0] + (n + .2 * dir) * r, p[1]], color, r * .2);
    line(c, [p[0] + (n + .2 * dir) * r, p[1]], [p[0] + (n - .2 * dir) * r, p[1] + r * .5], color, r * .2);
  }
}
export function marks(c, j, p, r, color) {
  const k = path[j], n = path[j + 1];
  if (k.speed) chevron(c, p, r, n && n.bpm > k.bpm ? 1 : -1, color);
  else if (k.twirl) twirl(c, p, r * .8, k.spin, color);
}

// 拖尾：一条渐细的整带，不用半透明圆头相叠，快速摆动时也不会成珠。
export function tail(c, at, width, color, alpha, n = 26, step = .0045) {
  const p = []; for (let m = 0; m <= n; m++) p.push(at(m * step));
  for (let m = n - 1; m >= 0; m--) {
    const a = p[m + 1], b = p[m], d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d < .2 || d > 110) continue;
    const nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d, w = width / 2 * (1 - m / n), v = width / 2 * (1 - (m + 1) / n), e = .6 / d;
    c.globalAlpha = alpha * (1 - m / n) ** 1.4; c.fillStyle = color; c.beginPath();
    c.moveTo(a[0] + nx * v, a[1] + ny * v); c.lineTo(b[0] + nx * w + (b[0] - a[0]) * e, b[1] + ny * w + (b[1] - a[1]) * e);
    c.lineTo(b[0] - nx * w + (b[0] - a[0]) * e, b[1] - ny * w + (b[1] - a[1]) * e); c.lineTo(a[0] - nx * v, a[1] - ny * v); c.fill();
  }
  c.globalAlpha = 1;
}
