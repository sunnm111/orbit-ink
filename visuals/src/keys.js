// 键雨。每一击、每次松开都直接读实测宏的微秒表，画面只决定摆在哪、是什么颜色。
import {events, clamp, type, line, rgba} from './engine';
export const LABEL = ['E', 'R', 'P', '[', ']'];
const BASE = {w: 48, h: 60, y: 738, top: 494, rate: .000462};

export function keyState(f) {
  const us = Math.round(f * 1e6 / 60), past = [];
  for (const e of events) { if (e.downUs > us) break; past.push(e); }
  return {us, past, held: LABEL.map(k => past.some(e => e.key === k && us < e.upUs)),
    total: LABEL.map(k => past.reduce((n, e) => n + (e.key === k), 0)),
    kps: past.filter(e => e.downUs > us - 1e6).length};
}

// o.x[i] 每条键道左边；o.ink[i] 颜色；o.plate 键帽底色；o.panel [x,y] MACRO 牌
export function drawKeys(c, f, o) {
  const s = keyState(f), g = {...BASE, ...o};
  const span = (g.y - g.top) / g.rate;
  for (let i = 0; i < 5; i++) {
    const a = g.alpha?.[i] ?? 1; if (a <= 0) continue;
    c.save(); c.globalAlpha *= a;
    const x = g.x[i], col = g.ink[i];
    if (g.lane !== false) {
      const q = c.createLinearGradient(0, g.top, 0, g.y);
      q.addColorStop(0, rgba(col, 0)); q.addColorStop(1, rgba(col, .13));
      c.fillStyle = q; c.fillRect(x + 3, g.top, g.w - 6, g.y - g.top - 5);
    }
    for (let n = s.past.length - 1; n >= 0; n--) {
      const e = s.past[n]; if (e.downUs < s.us - span - 4e5) break;
      if (e.key !== LABEL[i]) continue;
      const y0 = Math.max(g.top, g.y - 6 - (s.us - e.downUs) * g.rate), y1 = g.y - 6 - Math.max(0, s.us - e.upUs) * g.rate;
      if (y1 <= y0) continue;
      const v = clamp((y1 - g.top) / ((g.y - g.top) * .45));
      c.save(); c.globalAlpha *= v; c.fillStyle = col; c.beginPath(); c.roundRect(x + 3, y0, g.w - 6, y1 - y0, 3); c.fill();
      if (g.sheen !== false) { c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(x + 6, y0 + 1, g.w - 12, 2); }
      c.restore();
    }
    c.beginPath(); c.roundRect(x, g.y, g.w, g.h, 5);
    c.fillStyle = s.held[i] ? col : g.plate || '#0c1120'; c.fill();
    c.strokeStyle = col; c.lineWidth = s.held[i] ? 2.5 : 1.3; c.stroke();
    const on = g.on || '#101826';
    type(c, LABEL[i], x + g.w / 2, g.y + 23, 23, {font: 'Consolas', weight: 700, fill: s.held[i] ? on : g.cap || '#ffffff'});
    type(c, String(s.total[i]), x + g.w / 2, g.y + 46, 14, {font: 'Consolas', fill: s.held[i] ? on : col});
    c.restore();
  }
  const [px, py] = g.panel || [32, 805];
  c.save(); c.beginPath(); c.roundRect(px, py, 268, 29, 5); c.fillStyle = g.plate || '#0c1120'; c.fill();
  c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 1; c.stroke();
  c.fillStyle = '#ff6557'; c.beginPath(); c.arc(px + 15, py + 15, 3.6, 0, 7); c.fill();
  const t = {font: 'Consolas', weight: 700, fill: g.cap || '#ffffff', align: 'left'};
  type(c, 'MACRO', px + 26, py + 16, 14, t);
  type(c, s.kps + ' KPS', px + 98, py + 16, 14, {...t, weight: 400});
  type(c, String(s.past.length).padStart(4, '0') + '/' + events.length, px + 256, py + 16, 14, {...t, weight: 400, align: 'right'});
  c.restore();
}
export const HOME = [32, 85, 146, 199, 252];
export {line};
