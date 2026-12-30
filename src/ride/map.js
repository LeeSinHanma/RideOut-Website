// The live map on the landing page, drawn in the app's dark map colours.
// The street grid is made up, so no real place or rider is ever shown.
import maya from '../assets/v38/mk_maya.webp';
import jun from '../assets/v38/mk_jun.webp';
import leo from '../assets/v38/mk_leo.webp';
import rina from '../assets/v38/mk_rina.webp';
import rinaOut from '../assets/v38/mk_rina_out.webp';

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const progress = (t, start, length) => clamp((t - start) / length);
export const easeOut = x => 1 - (1 - x) ** 3;
export const easeInOut = x => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
export const lerp = (a, b, x) => a + (b - a) * x;

const BLOCK_W = 165;
const BLOCK_H = 185;
const avenue = (i, y) => i * BLOCK_W + 24 * Math.sin(y / 260 + i * 1.7);
const street = (j, x) => j * BLOCK_H + 22 * Math.sin(x / 300 + j * 2.1);
const corner = (i, j) => {
  let x = i * BLOCK_W;
  let y = j * BLOCK_H;
  for (let k = 0; k < 12; k++) { x = avenue(i, y); y = street(j, x); }
  return [x, y];
};
const noise = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5; return v - Math.floor(v); };

// A road, from the street corners it turns at.
const makeRoad = turns => {
  let points = [];
  for (let k = 0; k < turns.length - 1; k++) {
    const [a, b] = [turns[k], turns[k + 1]];
    const [p, q] = [corner(...a), corner(...b)];
    const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 5);
    for (let s = 0; s < n; s++) {
      if (a[0] === b[0]) { const y = lerp(p[1], q[1], s / n); points.push([avenue(a[0], y), y]); }
      else { const x = lerp(p[0], q[0], s / n); points.push([x, street(a[1], x)]); }
    }
  }
  for (let pass = 0; pass < 3; pass++) {
    points = points.map((_, i) => {
      let x = 0; let y = 0;
      for (let k = -4; k <= 4; k++) { const q = points[clamp(i + k, 0, points.length - 1)]; x += q[0]; y += q[1]; }
      return [x / 9, y / 9];
    });
  }
  const distances = points.reduce((all, p, i) => { all.push(i ? all[i - 1] + Math.hypot(p[0] - points[i - 1][0], p[1] - points[i - 1][1]) : 0); return all; }, []);
  return { points, distances, length: distances[distances.length - 1] };
};
const mainRoad = makeRoad([[0, 16], [0, 9], [1, 9], [1, 4], [2, 4], [2, -1], [1, -1], [1, -8], [2, -8], [2, -20]]);
/** The same ride with a stop on the way: it turns off early, passes the stop, then joins the main road again. */
export const stopRoad = makeRoad([[0, 16], [0, 9], [1, 9], [1, 4], [2, 4], [2, 1], [3, 1], [3, -1], [1, -1], [1, -8], [2, -8], [2, -20]]);
export const stopSpot = (([x, y]) => [x + 88, y + 8])(corner(3, 0));

/** Point on a road, `s` units from the start. */
export const pointAt = (s, { points, distances, length } = mainRoad) => {
  const d = clamp(s, 0, length - 1);
  let lo = 0; let hi = distances.length - 1;
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (distances[mid] <= d) lo = mid; else hi = mid; }
  const u = (d - distances[lo]) / (distances[hi] - distances[lo] || 1);
  return [lerp(points[lo][0], points[hi][0], u), lerp(points[lo][1], points[hi][1], u)];
};
/** The same point, averaged along the road so the camera glides round corners. */
export const cameraAt = (s, width = 170, road = mainRoad) => {
  let x = 0; let y = 0;
  for (let k = -6; k <= 6; k++) { const p = pointAt(s + (k * width) / 6, road); x += p[0]; y += p[1]; }
  return [x / 13, y / 13];
};

const sources = { maya, jun, leo, rina, rinaOut };
const markers = {};
let loading;
export const loadMarkers = () => {
  loading ??= Promise.all(Object.entries(sources).map(([name, src]) => {
    const image = new Image();
    image.src = src;
    markers[name] = image;
    return image.decode().catch(() => {});
  }));
  return loading;
};

export const rider = (name, s, extra) => ({ name, s, p: pointAt(s, extra?.road), ...extra });

// The app's food icon, for a stop's pin.
const food = new Path2D('M11 9H9V2H7v7H5V2H3v7c0 2.12 1.66 3.84 3.75 3.97V22h2.5v-9.03C11.34 12.84 13 11.12 13 9V2h-2v7zm5-3v8h2.5v8H21V2c-2.76 0-5 2.24-5 4z');

/**
 * Draws one frame. `lines` are the parts of roads drawn as the route, and `stop` is a pin with a name.
 * Returns where each rider was drawn, and `toMap` to turn a spot on the canvas into a spot on the map.
 */
export function drawMap(g, W, H, { camera, zoom, ax = 0.5, ay = 0.5, circle, riders = [], markerScale = 0.5, destination, lines = [{ to: destination }], stop, pulse, rings = [], trails = true }) {
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1;
  g.fillStyle = '#1b2536';
  g.fillRect(0, 0, W, H);
  g.setTransform(zoom, 0, 0, zoom, W * ax - camera[0] * zoom, H * ay - camera[1] * zoom);
  const x0 = camera[0] - (W * ax) / zoom - 40; const x1 = camera[0] + (W * (1 - ax)) / zoom + 40;
  const y0 = camera[1] - (H * ay) / zoom - 40; const y1 = camera[1] + (H * (1 - ay)) / zoom + 40;
  const i0 = Math.floor(x0 / BLOCK_W) - 1; const i1 = Math.ceil(x1 / BLOCK_W) + 1;
  const j0 = Math.floor(y0 / BLOCK_H) - 1; const j1 = Math.ceil(y1 / BLOCK_H) + 1;

  for (let i = i0; i < i1; i++) for (let j = j0; j < j1; j++) {
    const r = noise(i, j); const a = corner(i, j); const b = corner(i + 1, j); const e = corner(i, j + 1);
    if (r < 0.16 || r > 0.93) {
      g.fillStyle = r < 0.16 ? '#1b3533' : '#0b1322';
      g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...corner(i + 1, j + 1)); g.lineTo(...e); g.fill();
    } else {
      g.fillStyle = '#202c40';
      for (let k = 0; k < 7; k++) g.fillRect(lerp(a[0], b[0], 0.14 + 0.62 * noise(i * 7 + k, j)), lerp(a[1], e[1], 0.12 + 0.66 * noise(i, j * 9 + k)), 14 + 20 * noise(k, i + j), 12 + 18 * noise(k + 3, i - j));
    }
  }

  g.lineCap = 'round'; g.lineJoin = 'round';
  const road = (from, to, width, color, point) => {
    g.strokeStyle = color; g.lineWidth = width; g.beginPath();
    for (let s = from; s <= to; s += 16) g.lineTo(...point(s));
    g.stroke();
  };
  for (let i = i0; i <= i1; i++) {
    const main = ((i % 3) + 3) % 3 === 1;
    road(y0, y1, main ? 13 : 9, main ? '#43546e' : '#36455d', s => [avenue(i, s), s]);
    if (noise(i, 99) >= 0.35) road(y0, y1, 4, '#2a374d', s => [avenue(i + 0.5, s), s]);
  }
  for (let j = j0; j <= j1; j++) {
    const main = ((j % 4) + 4) % 4 === 0;
    road(x0, x1, main ? 13 : 9, main ? '#43546e' : '#36455d', s => [s, street(j, s)]);
    if (noise(j, 55) >= 0.35) road(x0, x1, 4, '#2a374d', s => [s, street(j + 0.5, s)]);
  }

  const thin = Math.sqrt(zoom);
  for (const { road: line = mainRoad, to = line.length, alpha = 1 } of lines) for (const [width, color] of [[11, '#BBDEFB'], [7.5, '#448AFF']]) {
    g.globalAlpha = alpha; g.strokeStyle = color; g.lineWidth = width / thin; g.beginPath();
    for (let s = 0; s <= to; s += 8) g.lineTo(...pointAt(s, line));
    g.stroke();
  }
  g.globalAlpha = 1;
  if (circle) {
    g.beginPath(); g.arc(...circle.p, circle.r, 0, 7);
    g.fillStyle = `${circle.color}14`; g.fill();
    g.lineWidth = 3 / thin; g.strokeStyle = circle.color; g.stroke();
  }
  if (trails) for (const r of riders) {
    g.lineWidth = 6 / thin;
    for (let k = 0; k < 14; k++) {
      g.globalAlpha = (1 - k / 14) * 0.95; g.strokeStyle = k < 5 ? '#22c55e' : k < 9 ? '#eab308' : '#ef4444';
      g.beginPath(); g.moveTo(...pointAt(r.s - k * 5, r.road)); g.lineTo(...pointAt(r.s - k * 5 - 5, r.road)); g.stroke();
    }
  }
  if (pulse) for (const offset of [0, 0.5]) {
    const u = (pulse.t + offset) % 1;
    g.globalAlpha = 1 - u; g.beginPath(); g.arc(...pulse.p, 9 + 52 * u, 0, 7);
    g.strokeStyle = '#EF4444'; g.lineWidth = 4 / thin; g.stroke();
  }
  for (const ring of rings) {
    g.globalAlpha = 1 - ring.u; g.beginPath(); g.arc(...ring.p, ring.r * easeOut(ring.u), 0, 7);
    g.strokeStyle = '#38BDF8'; g.lineWidth = 4 / thin; g.stroke();
  }
  g.globalAlpha = 1;
  g.setTransform(1, 0, 0, 1, 0, 0);
  const toScreen = p => [(p[0] - camera[0]) * zoom + W * ax, (p[1] - camera[1]) * zoom + H * ay];

  if (destination) {
    const [x, y] = toScreen(pointAt(destination)); const r = 34 * markerScale;
    g.fillStyle = '#EF4444'; g.beginPath(); g.arc(x, y - r * 2.1, r, Math.PI * 0.86, Math.PI * 0.14); g.lineTo(x, y); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y - r * 2.1, r * 0.38, 0, 7); g.fill();
  }
  if (stop) {
    const size = markerScale * stop.size;
    const [x, y] = toScreen(stop.p);
    g.setTransform(size, 0, 0, size, x, y);
    g.fillStyle = stop.color; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-8, -22, -34, -34, -34, -62); g.arc(0, -62, 34, Math.PI, 0); g.bezierCurveTo(34, -34, 8, -22, 0, 0); g.fill();
    g.font = '700 27px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const w = g.measureText(stop.name).width + 32;
    g.fillStyle = '#0f172aee'; g.strokeStyle = stop.color; g.lineWidth = 2.5;
    g.beginPath(); g.roundRect(-w / 2, 14, w, 44, 22); g.fill(); g.stroke();
    g.fillStyle = '#fff'; g.fillText(stop.name, 0, 37);
    g.translate(-20, -82); g.scale(1.65, 1.65); g.fill(food);
    g.setTransform(1, 0, 0, 1, 0, 0);
  }
  const spots = [];
  for (const r of [...riders].sort((a, b) => a.p[1] - b.p[1])) {
    const image = markers[r.name];
    if (!image?.naturalWidth) continue;
    const size = markerScale * (1 + (r.grow ?? 0));
    const [x, y] = toScreen(r.p); const w = image.width * size; const h = image.height * size;
    const top = y - h * (0.882 + (r.hop ?? 0));
    g.drawImage(image, x - w / 2, top, w, h);
    spots.push({ name: r.name, x: x - w / 2, y: top, w, h });
  }
  return { spots, toMap: (x, y) => [(x - W * ax) / zoom + camera[0], (y - H * ay) / zoom + camera[1]] };
}
