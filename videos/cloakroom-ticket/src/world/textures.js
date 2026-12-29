// Every surface and every printed thing in the film, drawn in code on 2D canvases.
import * as THREE from 'three';
export const C = {cream:'#f3e8cf', ink:'#2a1a12', brass:'#e2b04a', green:'#12382c', burgundy:'#6d1526', lime:'#cff991', red:'#b3261e'};
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
export const tex = (c, srgb = true, repeat) => { const t = new THREE.CanvasTexture(c); t.anisotropy = 16; if (srgb) t.colorSpace = THREE.SRGBColorSpace; if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); } return t; };
export const rng = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const hash = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
const mod = (a, n) => ((a % n) + n) % n;
// tileable value noise with period px,py
const noise = (x, y, px, py) => { const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); const h = (i, j) => hash(mod(X + i, px), mod(Y + j, py)); return (h(0, 0) * (1 - a) + h(1, 0) * a) * (1 - b) + (h(0, 1) * (1 - a) + h(1, 1) * a) * b; };
const fbm = (x, y, px, py, o = 4) => { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += a * noise(x, y, px, py); x *= 2; y *= 2; px *= 2; py *= 2; a *= .5; } return s / (1 - Math.pow(.5, o)); };
const pixels = (w, h, fn) => { const [c, g] = cv(w, h), im = g.createImageData(w, h), d = im.data; for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { const p = fn(x / w, y / h); d[i] = p[0]; d[i + 1] = p[1]; d[i + 2] = p[2]; d[i + 3] = 255; } g.putImageData(im, 0, 0); return c; };
const mix = (a, b, t) => a + (b - a) * t, clamp = (x) => Math.min(1, Math.max(0, x));
const grey = (v) => [v * 255, v * 255, v * 255];

export const walnut = () => pixels(1024, 1024, (u, v) => {
  const warp = fbm(u * 3, v * 5, 3, 5, 3), r = v * 9 + warp * 3.2 + fbm(u * 2, v * 24, 2, 24, 3) * .9;
  const ring = Math.pow(.5 + .5 * Math.sin(r * 6.283), 2.2), fibre = fbm(u * 10, v * 260, 10, 260, 2), pore = Math.pow(noise(u * 40, v * 420, 40, 420), 9);
  let k = clamp(.22 + ring * .34 + fibre * .42); k *= 1 - pore * .7;
  return [mix(38, 138, k), mix(19, 80, k), mix(10, 45, k)];
});
export const plaster = () => pixels(512, 512, (u, v) => grey(.5 + .5 * fbm(u * 24, v * 24, 24, 24, 4)));
export const weave = () => pixels(512, 512, (u, v) => { const a = Math.sin(u * 512 * Math.PI / 4), b = Math.sin(v * 512 * Math.PI / 4); return grey(.5 + .22 * a * b + .3 * (fbm(u * 60, v * 60, 60, 60, 2) - .5)); });
export const fibres = () => pixels(512, 512, (u, v) => grey(.35 + .5 * fbm(u * 60, v * 60, 60, 60, 3) + .15 * noise(u * 14, v * 14, 14, 14)));
export const brushed = () => pixels(512, 512, (u, v) => grey(.32 + .36 * fbm(u * 4, v * 200, 4, 200, 2) + .3 * Math.pow(fbm(u * 8, v * 8, 8, 8, 3), 2)));

const font = (g, w, s, f) => { g.font = `${w} ${s}px ${f}`; };
const PF = '"Playfair"', OS = '"Oswald"', IN = '"Inter"';
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const spaced = (g, s, x, y, ls) => { g.letterSpacing = ls + 'px'; g.fillText(s, x + ls / 2, y); g.letterSpacing = '0px'; };
const age = (g, w, h, dark, n = 900, seed = 5) => { const r = rng(seed); for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${dark},${r() * .07})`; g.beginPath(); g.arc(r() * w, r() * h, r() * r() * 7, 0, 7); g.fill(); } const e = g.createRadialGradient(w / 2, h / 2, h * .25, w / 2, h / 2, h * .66); e.addColorStop(0, `rgba(${dark},0)`); e.addColorStop(1, `rgba(${dark},.24)`); g.fillStyle = e; g.fillRect(0, 0, w, h); };

// ---- the ticket: 1000 x 1600, stub at the bottom -----------------------------------------
export const ticketFace = (side) => {
  const W = 1000, H = 1600, [c, g] = cv(W, H), back = side === 'back', ink = back ? '#33200a' : '#3a1620';
  g.fillStyle = back ? '#e0a93a' : '#f4e9d0'; g.fillRect(0, 0, W, H);
  if (back) { const l = g.createLinearGradient(0, 0, W, H); l.addColorStop(0, '#efc45c'); l.addColorStop(.5, '#d79c2e'); l.addColorStop(1, '#eab94d'); g.fillStyle = l; g.fillRect(0, 0, W, H); }
  g.strokeStyle = back ? 'rgba(80,45,5,.16)' : 'rgba(110,30,45,.10)'; g.lineWidth = 2; // guilloche
  for (let k = 0; k < 26; k++) { g.beginPath(); for (let x = 60; x <= 940; x += 6) { const y = 640 + Math.sin(x / 88 + k * .24) * (210 - k * 6) * Math.cos(x / 300 + k * .1); x === 60 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); }
  age(g, W, H, back ? '70,35,0' : '120,80,30');
  g.strokeStyle = g.fillStyle = ink; g.textAlign = 'center'; g.lineWidth = 9; rr(g, 62, 62, W - 124, H - 124, 34); g.stroke(); g.lineWidth = 3; rr(g, 82, 82, W - 164, H - 164, 24); g.stroke();
  font(g, 700, 58, OS); spaced(g, 'CLOAKROOM TICKET', W / 2, 205, 12); g.fillRect(170, 245, 660, 4);
  if (back) { font(g, 900, 200, PF); g.fillText('CLAIM', W / 2, 520); font(g, 700, 92, OS); spaced(g, 'ON', W / 2, 660, 16); g.fillRect(190, 624, 190, 5); g.fillRect(620, 624, 190, 5); font(g, 900, 232, PF); g.fillText('CASH', W / 2, 890); }
  else { g.fillRect(190, 530, 620, 5); font(g, 900, 144, PF); g.fillText('T-TOKEN', W / 2, 712); g.fillRect(190, 790, 620, 5); }
  g.setLineDash([16, 14]); g.lineWidth = 5; g.beginPath(); g.moveTo(90, 1080); g.lineTo(910, 1080); g.stroke(); g.setLineDash([]);
  font(g, 700, 250, OS); g.fillText('No. 417', W / 2, 1375); font(g, 500, 52, OS); spaced(g, 'KEEP THIS TICKET', W / 2, 1470, 9);
  return c;
};

// ---- question cards, 1400 x 700 ------------------------------------------------------------
export const questionCard = (q, answer, seed = 1, reveal = 1) => {
  const W = 1400, H = 700, [c, g] = cv(W, H); g.fillStyle = '#f5ecd8'; g.fillRect(0, 0, W, H); age(g, W, H, '120,80,30', 500, seed);
  g.strokeStyle = g.fillStyle = '#1d3a2f'; g.lineWidth = 7; rr(g, 38, 38, W - 76, H - 76, 30); g.stroke(); g.lineWidth = 2; rr(g, 54, 54, W - 108, H - 108, 22); g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle'; let s = 230; font(g, 900, s, PF); while (g.measureText(q).width > W - 190) font(g, 900, s -= 4, PF);
  if (answer) { const s2 = Math.min(s, 165); font(g, 900, s2, PF); g.globalAlpha = .9; g.fillText(q, W / 2, 185); g.globalAlpha = 1; } else g.fillText(q, W / 2, H / 2 - 6);
  if (answer && reveal) { const [k, h] = cv(W, H); h.translate(W / 2, 455); h.rotate(-.055); h.strokeStyle = h.fillStyle = C.red; h.textAlign = 'center'; h.textBaseline = 'middle'; let z = 170; font(h, 700, z, OS); while (h.measureText(answer).width > 1080) font(h, 700, z -= 3, OS); const w = h.measureText(answer).width + 90; h.lineWidth = 16; h.beginPath(); h.roundRect(-w / 2, -125, w, 250, 22); h.stroke(); h.fillText(answer, 0, 10); h.setTransform(1, 0, 0, 1, 0, 0); h.globalCompositeOperation = 'destination-out'; const r = rng(seed * 77); for (let i = 0; i < 2600; i++) { h.globalAlpha = r() * .75; h.beginPath(); h.arc(r() * W, r() * H, r() * r() * 6, 0, 7); h.fill(); } g.globalCompositeOperation = 'multiply'; g.drawImage(k, 0, 0); g.globalCompositeOperation = 'source-over'; }
  return c;
};
export const shareLabel = () => { const [c, g] = cv(700, 420); g.fillStyle = '#efe3c6'; g.fillRect(0, 0, 700, 420); age(g, 700, 420, '120,80,30', 200, 9); g.strokeStyle = g.fillStyle = '#4a0f1b'; g.lineWidth = 8; g.setLineDash([22, 12]); rr(g, 26, 26, 648, 368, 20); g.stroke(); g.setLineDash([]); g.textAlign = 'center'; font(g, 700, 190, OS); g.fillText('1 SHARE', 350, 278); return c; };
export const hereTag = () => { const W = 1000, H = 1180, [c, g] = cv(W, H); g.fillStyle = '#f5ecd8'; g.fillRect(0, 0, W, H); age(g, W, H, '120,80,30', 500, 3); g.fillStyle = '#7a1628'; g.fillRect(0, 210, W, 210); g.textAlign = 'center'; g.fillStyle = '#fff4dc'; font(g, 700, 128, OS); spaced(g, 'YOU ARE HERE', W / 2, 362, 6); g.fillStyle = '#251510'; font(g, 900, 176, PF); g.fillText('T-SpaceX', W / 2, 630); font(g, 700, 84, OS); g.fillText('AS OF 14 DEC 2026', W / 2, 770); g.fillRect(170, 815, 660, 5); font(g, 500, 74, OS); g.fillText('Part sold. Claims not open.', W / 2, 925); return c; };
export const plaque = (t) => { const [c, g] = cv(1000, 240); const l = g.createLinearGradient(0, 0, 0, 240); l.addColorStop(0, '#e6bf6a'); l.addColorStop(1, '#b98a35'); g.fillStyle = l; g.fillRect(0, 0, 1000, 240); g.strokeStyle = g.fillStyle = '#2c1a06'; g.lineWidth = 6; rr(g, 20, 20, 960, 200, 14); g.stroke(); g.textAlign = 'center'; font(g, 700, 104, OS); spaced(g, t, 500, 158, 6); return c; };
export const coinFace = () => { const [c, g] = cv(512, 512); g.fillStyle = '#777'; g.fillRect(0, 0, 512, 512); g.strokeStyle = '#ddd'; g.lineWidth = 26; g.beginPath(); g.arc(256, 256, 226, 0, 7); g.stroke(); g.lineWidth = 6; g.beginPath(); g.arc(256, 256, 190, 0, 7); g.stroke(); g.fillStyle = '#eee'; g.textAlign = 'center'; font(g, 900, 270, PF); g.fillText('$', 256, 350); return c; };
export const flapTile = (ch) => { const [c, g] = cv(256, 360); const l = g.createLinearGradient(0, 0, 0, 360); l.addColorStop(0, '#2b2b2a'); l.addColorStop(.495, '#1d1d1c'); l.addColorStop(.505, '#2e2e2d'); l.addColorStop(1, '#191918'); g.fillStyle = l; g.fillRect(0, 0, 256, 360); g.fillStyle = '#fbf0d5'; g.textAlign = 'center'; g.textBaseline = 'middle'; font(g, 700, 290, OS); g.fillText(ch, 128, 194); const s = g.createLinearGradient(0, 120, 0, 180); s.addColorStop(0, 'rgba(0,0,0,0)'); s.addColorStop(1, 'rgba(0,0,0,.35)'); g.fillStyle = s; g.fillRect(0, 120, 256, 60); g.fillStyle = '#050505'; g.fillRect(0, 177, 256, 6); return c; };
export const shutterPaint = (word) => { const [c, g] = cv(2048, 2048); g.fillStyle = '#7c817f'; g.fillRect(0, 0, 2048, 2048); const r = rng(4); for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${r() < .5 ? '40,34,28' : '200,205,205'},${r() * .06})`; g.fillRect(r() * 2048, r() * 2048, 2 + r() * 8, 40 + r() * 300); } if (word) { const [k, h] = cv(2048, 2048); h.fillStyle = '#f0e2c0'; h.textAlign = 'center'; font(h, 700, 330, OS); spaced(h, word, 1024, 860, 16); h.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 900; i++) { h.globalAlpha = r() * .35; h.fillRect(r() * 2048, 500 + r() * 420, 1 + r() * 26, 1 + r() * 4); } g.drawImage(k, 0, 0); } return c; };
export const glow = () => { const [c, g] = cv(128, 128), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, '#fff'); r.addColorStop(.3, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return c; };

// ---- the wallet app, 1080 x 2280 -----------------------------------------------------------
const tIcon = (g, x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#f3e8cf'; g.beginPath(); g.arc(0, 0, 50, 0, 7); g.fill(); g.rotate(-.2); g.fillStyle = '#e0a93a'; rr(g, -21, -34, 42, 68, 5); g.fill(); g.fillStyle = '#f3e8cf'; for (const q of [-21, 21]) { g.beginPath(); g.arc(q, 13, 6, 0, 7); g.fill(); } g.fillStyle = '#33200a'; font(g, 700, 34, OS); g.textAlign = 'center'; g.fillText('T', 0, 3); g.restore(); };
const disc = (g, x, y, col, ch) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, 50, 0, 7); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'center'; font(g, 700, 46, IN); g.fillText(ch, x, y + 17); };
const icon = (g, k, x, y) => { g.save(); g.translate(x, y); g.strokeStyle = '#e8efe6'; g.lineWidth = 7; g.lineCap = g.lineJoin = 'round'; g.beginPath(); if (k === 'Send') { g.moveTo(-17, 17); g.lineTo(17, -17); g.moveTo(-8, -17); g.lineTo(17, -17); g.lineTo(17, 8); } if (k === 'Receive') { g.moveTo(17, -17); g.lineTo(-17, 17); g.moveTo(8, 17); g.lineTo(-17, 17); g.lineTo(-17, -8); } if (k === 'Swap') { g.moveTo(-20, -9); g.lineTo(20, -9); g.lineTo(9, -20); g.moveTo(20, 10); g.lineTo(-20, 10); g.lineTo(-9, 21); } if (k === 'Claim') { g.rect(-20, -14, 40, 28); g.moveTo(4, -14); g.lineTo(4, 14); } g.stroke(); g.restore(); };
const example = (g, x, y, a = 'left') => { font(g, 600, 32, IN); const w = 168; const X = a === 'left' ? x : a === 'right' ? x - w : x - w / 2; g.fillStyle = 'rgba(226,176,74,.2)'; rr(g, X, y - 36, w, 52, 26); g.fill(); g.fillStyle = '#f0c566'; g.textAlign = 'center'; g.fillText('example', X + w / 2, y + 2); };
const status = (g) => { g.fillStyle = '#fff'; g.textAlign = 'left'; font(g, 600, 48, IN); g.fillText('9:41', 118, 104); for (let i = 0; i < 4; i++) { rr(g, 790 + i * 17, 98 - i * 9, 11, 12 + i * 9, 3); g.fill(); } g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 4; rr(g, 888, 68, 78, 38, 12); g.stroke(); rr(g, 895, 75, 56, 24, 6); g.fill(); g.fillStyle = '#000'; rr(g, 390, 42, 300, 84, 42); g.fill(); };
export const makeScreen = () => { const [c, g] = cv(1080, 2280); return {c, g, t: tex(c)}; };
export const drawWallet = ({g, t}, o = {}) => {
  const {mode = 'home', note = 0, press = 0, balance = '$412.50', token = 1, usdc = '0.00', hide = 1, scroll = 0, row = 1, rowHot = 0, hiU = 0, hiT = 0, sold = 0} = o; g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  const b = g.createLinearGradient(0, 0, 0, 2280); b.addColorStop(0, '#1c3a2e'); b.addColorStop(.34, '#10201a'); b.addColorStop(1, '#0a120f'); g.fillStyle = b; g.fillRect(0, 0, 1080, 2280); g.textBaseline = 'alphabetic'; g.save(); g.beginPath(); g.rect(0, scroll > 1 ? 150 : 0, 1080, 2280); g.clip(); g.translate(0, -scroll);
  if (mode === 'home') {
    g.fillStyle = '#e2b04a'; g.beginPath(); g.arc(118, 222, 42, 0, 7); g.fill(); g.fillStyle = '#1b1206'; g.textAlign = 'center'; font(g, 700, 42, IN); g.fillText('M', 118, 237); g.fillStyle = '#eef4ec'; g.textAlign = 'left'; font(g, 600, 46, IN); g.fillText('My wallet', 186, 238); g.strokeStyle = '#eef4ec'; g.lineWidth = 6; g.beginPath(); g.arc(972, 214, 22, 0, 7); g.moveTo(988, 231); g.lineTo(1004, 248); g.stroke();
    g.fillStyle = '#fff'; g.textAlign = 'center'; font(g, 700, 164, IN); if (hide) { for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(400 + i * 70, 505, 22, 0, 7); g.fill(); } } else { g.fillText(balance, 540, 560); example(g, 540, 376, 'mid'); }
    ['Send', 'Receive', 'Swap', 'Claim'].forEach((k, i) => { const x = 159 + i * 254; g.fillStyle = 'rgba(255,255,255,.09)'; rr(g, x - 104, 690, 208, 190, 46); g.fill(); icon(g, k, x, 762); g.fillStyle = '#cfdacd'; g.textAlign = 'center'; font(g, 500, 38, IN); g.fillText(k, x, 846); });
    g.textAlign = 'left'; g.fillStyle = '#fff'; font(g, 700, 52, IN); g.fillText('Tokens', 64, 1010); g.fillStyle = 'rgba(255,255,255,.4)'; font(g, 600, 52, IN); g.fillText('Activity', 300, 1010);
    let y = 1070; const line = (ic, n, s, amt, hot = 0, got = 0) => { g.fillStyle = 'rgba(255,255,255,.065)'; rr(g, 44, y, 992, 196, 48); g.fill(); if (hot > 0) { g.fillStyle = `rgba(207,249,145,${.2 * hot})`; g.fill(); g.strokeStyle = `rgba(207,249,145,${.95 * hot})`; g.lineWidth = 6; g.stroke(); } ic(y + 98); g.fillStyle = '#fff'; g.textAlign = 'left'; font(g, 700, 54, IN); g.fillText(n, 206, y + 88); g.fillStyle = '#9fb1a4'; font(g, 500, 40, IN); g.fillText(s, 206, y + 146); g.fillStyle = '#fff'; g.textAlign = 'right'; font(g, 600, 52, IN); if (got > 0) { g.globalAlpha = Math.min(1, got); g.fillStyle = '#cff991'; font(g, 700, 50, IN); g.fillText('+ ' + n, 990, y + 114); g.globalAlpha = 1; } else if (hide) { for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(976 - i * 34, y + 98, 11, 0, 7); g.fill(); } } else { g.fillText(amt, 990, y + 88); example(g, 990, y + 150, 'right'); } y += 220; };
    const tr = row; const row_ = () => line((y) => tIcon(g, 132, y, 1.15), 'T-TOKEN', '1 ticket', '', rowHot), row1 = () => { line((y) => disc(g, 132, y, '#3d7bd9', '$'), 'USDC', 'USD Coin', '', hiU, hiU); line((y) => disc(g, 132, y, '#2f9c7c', '$'), 'USDT', 'Tether', '', hiT, hiT); }; if (tr > 0) { g.save(); g.globalAlpha = tr; const y0 = y; row_(); g.restore(); y = y0 + 220 * tr; } row1();
  } else {
    g.fillStyle = '#eef4ec'; g.textAlign = 'center'; font(g, 700, 56, IN); g.fillText('Claim cash', 540, 246); g.lineWidth = 8; g.strokeStyle = '#eef4ec'; g.lineCap = 'round'; g.beginPath(); g.moveTo(92, 208); g.lineTo(70, 230); g.lineTo(92, 252); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.065)'; rr(g, 44, 790, 992, 250, 56); g.fill(); g.textAlign = 'left'; g.fillStyle = '#9fb1a4'; font(g, 500, 44, IN); g.fillText('You get', 100, 870); g.fillStyle = '#fff'; g.textAlign = 'left'; font(g, 700, 100, IN); g.fillText('USDC', 96, 984);
    g.save(); g.translate(930, 915); g.scale(1.35, 1.35); disc(g, 0, 0, '#3d7bd9', '$'); g.restore(); // the issuer picks USDC or USDT, so no user-facing switch
    const k = 1 - press * .035; g.save(); g.translate(540, 1168); g.scale(k, k); g.fillStyle = press ? '#b5e36f' : '#cff991'; rr(g, -496, -92, 992, 184, 92); g.fill(); g.fillStyle = '#10200a'; font(g, 700, 72, IN); g.fillText('Claim', 0, 25); g.restore();
    if (press) { const r = g.createRadialGradient(760, 1175, 20, 760, 1175, 130); r.addColorStop(0, 'rgba(255,255,255,.85)'); r.addColorStop(.55, 'rgba(255,255,255,.5)'); r.addColorStop(.62, 'rgba(255,255,255,.15)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.beginPath(); g.arc(760, 1175, 130, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 7; g.beginPath(); g.arc(760, 1175, 112, 0, 7); g.stroke(); }
  }
  g.restore(); status(g); g.fillStyle = 'rgba(255,255,255,.85)'; rr(g, 370, 2240, 340, 12, 6); g.fill();
  if (note) { const y = -260 + 420 * note; g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 60; g.shadowOffsetY = 24; g.fillStyle = '#f4f3ee'; rr(g, 34, y, 1012, 236, 62); g.fill(); g.restore(); tIcon(g, 138, y + 118, 1.35); g.textAlign = 'left'; g.fillStyle = '#6a6f6a'; font(g, 600, 38, IN); g.fillText('T-TOKEN', 236, y + 74); g.textAlign = 'right'; g.fillText('now', 998, y + 74); g.textAlign = 'left'; g.fillStyle = '#111'; font(g, 700, 76, IN); g.fillText('All shares sold', 232, y + 168); }
  g.restore(); t.needsUpdate = true;
};

export const banner = (title) => { const [c, g] = cv(1100, 260); g.fillStyle = '#f4f3ee'; g.fillRect(0, 0, 1100, 260); tIcon(g, 138, 130, 1.4); g.textAlign = 'left'; g.fillStyle = '#6a6f6a'; font(g, 600, 42, IN); g.fillText('T-TOKEN', 246, 88); g.fillStyle = '#111'; font(g, 700, 80, IN); g.fillText(title, 242, 186); return c; };
