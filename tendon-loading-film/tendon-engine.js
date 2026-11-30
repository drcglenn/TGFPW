/* Built to Be Loaded: tendon engine. Loads after film-core.js (shared math, labels, runner). */

const TC = {
  gold: '#e3b450', goldHi: '#f6e2a8', white: '#f6ead0', dull: '#8a7a62', pain: '#ff3b47', sens: '#ff9a2e', blue: '#5fb4ff',
  pg: '#5ab8ff', cell: '#c98d5a', vessel: '#d8263c', bone: '#e8dfcb', boneLo: '#a99d82', ok: '#3fd0b0', body: '#2c3a58', rim: '#7186b3'
};

/* ---------- auto-timed narration beats ---------- */
function S(draw, lines, o = {}) {
  let t = o.lead || 0;
  const beats = lines.map(l => { const b = { t, s: l, p: o.plain || l }; t += l.split(/\s+/).length * .36 + .55; return b; });
  return { d: o.d || t + (o.tail ?? 1.2), draw, beats, ...o };
}
const btOf = (L, i) => { const b = L && L.sh && L.sh.beats; if (!b || !b.length) return 0; return b[Math.max(0, Math.min(i, b.length - 1))].t; };

/* ---------- the tendon (longitudinal): muscle left, bone right ---------- */
const TZ = { cx: 800, cy: 430, x0: 250, x1: 1350, zone: 210 };
const bump = x => Math.exp(-Math.pow((x - TZ.cx) / TZ.zone, 2));
function T0() { return { t: 0, stretch: 0, swell: 0, pg: 0, wavy: 0, crowd: 0, disorg: 0, vessels: 0, nerves: 0, degen: 0, repair: 0, thick: 1, sense: 0, pain: 0, sensN: 0, gold: 0, labels: 0 }; }
const TCELLS = (() => { const r = R(808); const a = []; for (let i = 0; i < 46; i++) a.push({ x: r.r(TZ.x0 + 30, TZ.x1 - 30), k: Math.floor(r.r(0, 4)), f: r.r(.2, .8), seed: r.r(0, 6), extra: i >= 30 }); return a; })();
function fasc(k, s, x) { // returns [centerY, halfHeight] of fascicle k at x
  const T = s.thick, b = bump(x) * s.swell;
  const rel = (k - 2) * 54 * T * (1 + .32 * b);
  return [TZ.cy + rel, 22 * T * (1 + .28 * b)];
}
function sx(x, s) { return TZ.x1 - (TZ.x1 - x) * (1 + .05 * s.stretch); }
function drawTendon(ctx, s) {
  const t = s.t;
  // sheath
  ctx.save(); ctx.beginPath();
  for (let x = TZ.x0 - 10; x <= TZ.x1 + 10; x += 10) { const [c, h] = fasc(0, s, x); ctx.lineTo(sx(x, s), c - h - 12); }
  for (let x = TZ.x1 + 10; x >= TZ.x0 - 10; x -= 10) { const [c, h] = fasc(4, s, x); ctx.lineTo(sx(x, s), c + h + 12); }
  ctx.closePath(); ctx.fillStyle = 'rgba(190,210,235,.07)'; ctx.fill(); ctx.strokeStyle = 'rgba(200,220,240,.45)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
  // muscle on the left
  for (let k = 0; k < 5; k++) { const [c] = fasc(k, s, TZ.x0); fiberSeg(ctx, -40, sx(TZ.x0 + 30, s), c, 40, { sp: 9, color: '#c9505f', nuc: [40, 160] }); }
  // bone on the right
  const g = ctx.createLinearGradient(TZ.x1, 0, W, 0); g.addColorStop(0, '#cfc2a2'); g.addColorStop(.2, TC.bone); g.addColorStop(1, TC.boneLo);
  ctx.fillStyle = g; rr(ctx, TZ.x1 - 10, 230, 300, 400, 30); ctx.fill(); ctx.strokeStyle = 'rgba(80,70,50,.6)'; ctx.lineWidth = 2; ctx.stroke();
  const r = R(31); ctx.fillStyle = 'rgba(150,135,100,.4)'; for (let i = 0; i < 60; i++) { ctx.beginPath(); ctx.arc(r.r(TZ.x1 + 40, 1620), r.r(240, 620), r.r(2, 6), 0, 7); ctx.fill(); }
  // fascicles
  const crimp = 3 * (1 - s.stretch);
  for (let k = 0; k < 5; k++) {
    ctx.save(); ctx.beginPath();
    for (let x = TZ.x0; x <= TZ.x1; x += 10) { const [c, h] = fasc(k, s, x); ctx.lineTo(sx(x, s), c - h); }
    for (let x = TZ.x1; x >= TZ.x0; x -= 10) { const [c, h] = fasc(k, s, x); ctx.lineTo(sx(x, s), c + h); }
    ctx.closePath();
    const gg = ctx.createLinearGradient(0, 0, W, 0);
    for (let i = 0; i <= 10; i++) { const x = i / 10 * W; const b = bump(x); gg.addColorStop(i / 10, mixHex(mixHex(TC.gold, TC.white, .35 + .25 * s.gold), TC.dull, clamp(b * (s.degen * .9 + s.disorg * .25) * (1 - s.repair * .8)))); }
    ctx.fillStyle = gg; if (s.gold > 0) { ctx.shadowColor = 'rgba(255,210,110,.9)'; ctx.shadowBlur = 24 * s.gold; }
    ctx.fill(); ctx.shadowBlur = 0; ctx.clip();
    // water tint in the zone
    if (s.pg > 0) { const wg = ctx.createRadialGradient(TZ.cx, TZ.cy, 20, TZ.cx, TZ.cy, 300); wg.addColorStop(0, `rgba(110,190,255,${.28 * s.pg})`); wg.addColorStop(1, 'rgba(110,190,255,0)'); ctx.fillStyle = wg; ctx.fillRect(0, 0, W, H); }
    // fibrils
    ctx.lineWidth = 1.3;
    for (let f = 0; f < 7; f++) {
      const fr = -1 + (f + .5) * 2 / 7; const rr2 = R(k * 20 + f);
      ctx.strokeStyle = f % 2 ? 'rgba(160,110,30,.5)' : 'rgba(255,240,200,.55)'; ctx.beginPath();
      for (let x = TZ.x0; x <= TZ.x1; x += 8) {
        const [c, h] = fasc(k, s, x); const b = bump(x);
        const wav = b * (s.wavy * 6 + s.disorg * 4) * (1 - s.repair) * Math.sin(x / 13 + f * 2 + k) + crimp * Math.sin(x / 40 + f);
        const sep = b * s.wavy * fr * 4;
        const y = c + fr * h * .85 + wav + sep; x === TZ.x0 ? ctx.moveTo(sx(x, s), y) : ctx.lineTo(sx(x, s), y);
      }
      ctx.stroke();
    }
    // disorganized segments
    const da = s.disorg * (1 - s.repair * .85);
    if (da > .01) { const r2 = R(400 + k); ctx.strokeStyle = `rgba(120,100,80,${.8 * da})`; ctx.lineWidth = 1.6; for (let i = 0; i < 34; i++) { const x = TZ.cx + r2.r(-1, 1) * TZ.zone * 1.1, [c, h] = fasc(k, s, x), y = c + r2.r(-h, h), an = r2.r(0, Math.PI), l = r2.r(8, 22); if (bump(x) < .25) continue; ctx.beginPath(); ctx.moveTo(sx(x, s) - Math.cos(an) * l, y - Math.sin(an) * l); ctx.lineTo(sx(x, s) + Math.cos(an) * l, y + Math.sin(an) * l); ctx.stroke(); } }
    // degenerative patches
    if (s.degen > .01) { const r2 = R(500 + k); for (let i = 0; i < 5; i++) { const x = TZ.cx + r2.r(-150, 150), [c] = fasc(k, s, x); ctx.fillStyle = `rgba(110,95,75,${.6 * s.degen * (1 - s.repair * .7)})`; blob(ctx, sx(x, s), c + r2.r(-8, 8), r2.r(14, 26), 0, i, .3); ctx.fill(); } }
    // new collagen strands (repair)
    if (s.repair > .01) { const r2 = R(600 + k); ctx.lineCap = 'round'; for (let i = 0; i < 9; i++) { const x = TZ.cx + r2.r(-170, 170), [c, h] = fasc(k, s, x), y = c + r2.r(-h * .8, h * .8), l = 40 + 40 * s.repair, d = r2.r(0, .6), g2 = seg(s.repair, d, d + .4); if (g2 <= 0) continue; ctx.strokeStyle = `rgba(255,214,110,${g2})`; ctx.lineWidth = 2.6; ctx.shadowColor = 'rgba(255,200,90,.8)'; ctx.shadowBlur = 8; ctx.beginPath(); ctx.moveTo(sx(x - l / 2 * g2, s), y); ctx.lineTo(sx(x + l / 2 * g2, s), y); ctx.stroke(); } ctx.shadowBlur = 0; }
    ctx.restore();
  }
  // proteoglycans
  if (s.pg > .01) { const r2 = R(700); for (let i = 0; i < 40; i++) { const x = TZ.cx + r2.r(-1, 1) * TZ.zone * .95, k = Math.floor(r2.r(0, 5)), [c, h] = fasc(k, s, x), d = r2.r(0, .6), a = seg(s.pg, d, d + .4); if (a <= 0 || bump(x) < .3) continue; const y = c + r2.r(-h * .7, h * .7) + Math.sin(t + i) * 2; ctx.save(); ctx.globalAlpha *= a; ctx.shadowColor = TC.pg; ctx.shadowBlur = 12; ctx.fillStyle = 'rgba(90,184,255,.85)'; blob(ctx, sx(x, s), y, 7, t, i, .25); ctx.fill(); ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(20,60,110,.6)'; for (let q = 0; q < 3; q++) { ctx.beginPath(); ctx.arc(sx(x, s) + Math.cos(q * 2.1 + i) * 3, y + Math.sin(q * 2.1 + i) * 3, 1.3, 0, 7); ctx.fill(); } ctx.restore(); } }
  // tenocytes
  for (const c of TCELLS) {
    const inZ = bump(c.x);
    if (c.extra && s.crowd * inZ < .3) continue;
    const dead = s.degen * inZ > .5 && (c.seed > 3);
    const [cc, h] = fasc(c.k, s, c.x), [cn] = fasc(c.k + 1 > 4 ? 4 : c.k + 1, s, c.x);
    const y = c.k < 4 ? (cc + h + (cn - (fasc(c.k + 1, s, c.x)[1])) ) / 2 : cc;
    const round = s.crowd * inZ;
    const glow = s.sense * (.5 + .5 * Math.sin(t * 5 + c.seed));
    if (dead) { ctx.save(); ctx.fillStyle = 'rgba(90,85,80,.7)'; for (let q = 0; q < 3; q++) { ctx.beginPath(); ctx.arc(sx(c.x, s) + q * 5 - 5, y + Math.sin(q) * 3, 2.4, 0, 7); ctx.fill(); } ctx.restore(); continue; }
    ctx.save(); if (glow > .05) { ctx.shadowColor = 'rgba(255,220,120,.95)'; ctx.shadowBlur = 18 * glow; }
    ctx.fillStyle = mixHex(TC.cell, '#ffe08a', glow); ellipse(ctx, sx(c.x, s), y, lerp(15, 9, round), lerp(4, 8, round)); ctx.fill(); ctx.shadowBlur = 0;
    ctx.fillStyle = '#4a2c1a'; ellipse(ctx, sx(c.x, s), y, lerp(6, 4, round), lerp(2, 3.4, round)); ctx.fill(); ctx.restore();
    if (s.sense > .3 && !c.extra && c.seed < 2.2) { const p = (Math.sin(t * 5 + c.seed) + 1) / 2; ctx.save(); ctx.strokeStyle = `rgba(255,230,160,${s.sense})`; ctx.lineWidth = 1.6; for (const d of [-1, 1]) { const x0 = sx(c.x, s) + d * (22 + 6 * p); ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + d * 10, y); ctx.moveTo(x0 + d * 10, y); ctx.lineTo(x0 + d * 5, y - 4); ctx.moveTo(x0 + d * 10, y); ctx.lineTo(x0 + d * 5, y + 4); ctx.stroke(); } ctx.restore(); }
  }
  // neovessels and nerve sprouts from the sheath
  for (const [kind, amt, col, lw] of [['v', s.vessels, TC.vessel, 3], ['n', s.nerves, TC.sens, 2.2]]) {
    if (amt <= .01) continue;
    const r2 = R(kind === 'v' ? 900 : 950);
    for (let i = 0; i < 7; i++) {
      const top = i % 2 === 0; const x = TZ.cx + r2.r(-170, 170); const [c, h] = fasc(top ? 0 : 4, s, x); const y0 = top ? c - h - 12 : c + h + 12; const len = r2.r(70, 140) * amt;
      ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; if (kind === 'n' && s.sensN > 0) { ctx.shadowColor = TC.sens; ctx.shadowBlur = 14 * s.sensN; }
      ctx.beginPath(); ctx.moveTo(sx(x, s), y0); for (let q = 1; q <= 8; q++) ctx.lineTo(sx(x, s) + Math.sin(q * 1.3 + i) * 10, y0 + (top ? 1 : -1) * len * q / 8); ctx.stroke(); ctx.restore();
    }
  }
  // sensitized nerve endings around the tendon
  if (s.sensN > .01) { const r2 = R(77); for (let i = 0; i < 8; i++) { const x = TZ.cx + r2.r(-260, 260), top = i % 2 === 0, [c, h] = fasc(top ? 0 : 4, s, x), y = top ? c - h - 30 : c + h + 30; const p = .5 + .5 * Math.sin(t * 4 + i); ctx.save(); ctx.strokeStyle = mixHex('#8a5a20', TC.sens, s.sensN * p); ctx.shadowColor = TC.sens; ctx.shadowBlur = 16 * s.sensN * p; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(sx(x, s) - 30, y + (top ? -20 : 20)); ctx.lineTo(sx(x, s), y); ctx.lineTo(sx(x, s) + 12, y + (top ? 10 : -10)); ctx.moveTo(sx(x, s), y); ctx.lineTo(sx(x, s) + 16, y + (top ? -6 : 6)); ctx.stroke(); ctx.restore(); } }
  // pain pulse
  if (s.pain > .01) { const p = (t * 1.1) % 1; ring(ctx, TZ.cx, TZ.cy, 40 + p * 220, TC.pain, s.pain * (1 - p), 4); const rg = ctx.createRadialGradient(TZ.cx, TZ.cy, 10, TZ.cx, TZ.cy, 200); rg.addColorStop(0, `rgba(255,59,71,${.35 * s.pain})`); rg.addColorStop(1, 'rgba(255,59,71,0)'); ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H); }
}
function tendonField(ctx, s) { bg(ctx, '#171a24', '#06080d'); drawTendon(ctx, s); }
function tendonIn(ctx, s, x, y, w, h, z, fx = 800, fy = 430, over) {
  ctx.save(); rr(ctx, x, y, w, h, 12); ctx.clip(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(z, z); ctx.translate(-fx, -fy); tendonField(ctx, s); if (over) over(ctx); ctx.restore();
}

/* ---------- reusable widgets ---------- */
function capLoad(ctx, cap, load, a = 1, x = 40, y = 656) {
  if (a <= .01) return;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.fillStyle = 'rgba(8,11,18,.9)'; rr(ctx, x, y, 360, 112, 12); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 1; ctx.stroke();
  const bw = 190, sc = bw / 1.4;
  const row = (yy, lab, v, c) => { ctx.font = `700 14px ${F.mono}`; ctx.fillStyle = c; ctx.fillText(lab, x + 16, yy + 13); ctx.fillStyle = 'rgba(255,255,255,.1)'; rr(ctx, x + 112, yy, bw, 18, 5); ctx.fill(); ctx.fillStyle = c; rr(ctx, x + 112, yy, clamp(v, 0, 1.4) * sc, 18, 5); ctx.fill(); };
  row(y + 16, 'CAPACITY', cap, TC.gold); row(y + 46, 'LOAD', load, '#ff6b70');
  const ok = cap >= load;
  ctx.font = `700 14px ${F.mono}`; ctx.fillStyle = ok ? TC.ok : TC.pain; ctx.fillText(ok ? 'CAPACITY ≥ LOAD  ✓' : 'LOAD > CAPACITY  !', x + 16, y + 96);
  ctx.restore();
}
function painMeter(ctx, v, x = 1480, y = 250, h = 300, a = 1, label = 'PAIN') {
  if (a <= .01) return;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.fillStyle = 'rgba(8,11,18,.9)'; rr(ctx, x - 34, y - 40, 68, h + 80, 12); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.1)'; rr(ctx, x - 12, y, 24, h, 8); ctx.fill();
  const f = clamp(v / 10); const g = ctx.createLinearGradient(0, y + h, 0, y); g.addColorStop(0, '#ffb15a'); g.addColorStop(1, TC.pain);
  ctx.fillStyle = g; rr(ctx, x - 12, y + h * (1 - f), 24, h * f, 8); ctx.fill();
  bigText(ctx, label, x, y - 14, 13, 1, { font: F.mono, weight: 700, color: COL.dim });
  bigText(ctx, String(Math.round(v)), x, y + h + 30, 20, 1, { font: F.mono, weight: 700, color: f > .5 ? TC.pain : COL.text });
  ctx.restore();
}
function dial(ctx, x, y, r, v, label, col = TC.blue, a = 1) { // v 0..1
  if (a <= .01) return;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.strokeStyle = 'rgba(255,255,255,.2)'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(x, y, r + 12, .75 * Math.PI, 2.25 * Math.PI); ctx.stroke();
  ctx.strokeStyle = col; ctx.beginPath(); ctx.arc(x, y, r + 12, .75 * Math.PI, lerp(.75, 2.25, clamp(v)) * Math.PI); ctx.stroke();
  ctx.fillStyle = '#e8ecf3'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  const an = lerp(.75, 2.25, clamp(v)) * Math.PI; ctx.strokeStyle = '#1b2438'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(an) * r * .8, y + Math.sin(an) * r * .8); ctx.stroke();
  if (label) bigText(ctx, label, x, y + r + 40, 14, 1, { font: F.mono, weight: 700, color: col });
  ctx.restore();
}
function brainIcon(ctx, x, y, s, blue = 0, a = 1) {
  if (a <= .01) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  const c = mixHex('#d98fa2', '#7fc4ff', blue);
  if (blue > 0) { ctx.shadowColor = rgba(TC.blue, .9); ctx.shadowBlur = 30 * blue; }
  ctx.fillStyle = c;
  for (const [dx, dy, r] of [[-40, -10, 38], [-8, -30, 40], [30, -16, 36], [44, 16, 28], [-30, 22, 32], [8, 18, 34]]) { ctx.beginPath(); ctx.arc(dx, dy, r, 0, 7); ctx.fill(); }
  ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(80,40,60,.35)'; ctx.lineWidth = 2.5;
  for (const [dx, dy] of [[-30, -16], [6, -34], [32, -4], [-12, 16]]) { ctx.beginPath(); ctx.arc(dx, dy, 16, .3, 2.6); ctx.stroke(); }
  ctx.fillStyle = mixHex('#b07080', '#4f8fd0', blue); rr(ctx, 4, 50, 20, 70, 8); ctx.fill();
  ctx.restore();
}
function onScreen(ctx, txt, a, y = 132) {
  if (a <= .01) return;
  ctx.save(); ctx.globalAlpha *= a; let fz = 34; ctx.font = `700 ${fz}px ${F.display}`; while (ctx.measureText(txt.toUpperCase()).width > 1440 && fz > 20) { fz--; ctx.font = `700 ${fz}px ${F.display}`; } const w = ctx.measureText(txt.toUpperCase()).width + 48;
  ctx.fillStyle = 'rgba(8,11,18,.9)'; rr(ctx, 800 - w / 2, y - 30, w, 54, 10); ctx.fill(); ctx.strokeStyle = 'rgba(242,184,75,.6)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = COL.text; ctx.textAlign = 'center'; ctx.fillText(txt.toUpperCase(), 800, y + 9); ctx.restore();
}
function noteTag(ctx, txt, x, y, a = 1, c = COL.accent) {
  if (a <= .01) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.font = `600 15px ${F.mono}`; const w = ctx.measureText(txt).width + 22;
  ctx.fillStyle = 'rgba(8,11,18,.92)'; rr(ctx, x, y - 15, w, 30, 15); ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 1.3; ctx.stroke();
  ctx.fillStyle = c; ctx.textBaseline = 'middle'; ctx.fillText(txt, x + 11, y + 1); ctx.restore(); return w;
}
function counter(ctx, txt, x = 1290) {
  ctx.save(); ctx.fillStyle = 'rgba(8,11,18,.86)'; rr(ctx, x, 18, 270, 76, 12); ctx.fill(); ctx.strokeStyle = 'rgba(242,184,75,.5)'; ctx.lineWidth = 1.2; ctx.stroke();
  bigText(ctx, txt, x + 135, 72, txt.length > 8 ? 34 : 44, 1, { font: F.mono, weight: 700, color: COL.accent }); ctx.restore();
}

/* ---------- people ---------- */
const BODY = '#2c3a58', RIM = '#7186b3', DARK = '#1b2438';
function ln(ctx, a, b, w, c) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
function patPoint(o) { const L = limb([0, 0], o.hipF, o.kneeF, 230, 220); const ph = L.ph; return [o.x + o.s * (L.K[0] + 34 * Math.sin(ph) + 24 * Math.cos(ph)), o.y + o.s * (L.K[1] + 34 * Math.cos(ph) - 24 * Math.sin(ph))]; }
function jumper(ctx, o) { // drawRunner with a ball and a knee glow
  drawRunner(ctx, { ...o, ham: 0 });
  if (o.ball) { const bx = o.x + o.s * (o.bx ?? 120), by = o.y + o.s * (o.by ?? -420); ctx.save(); ctx.fillStyle = '#e8712c'; ctx.beginPath(); ctx.arc(bx, by, 30 * o.s, 0, 7); ctx.fill(); ctx.strokeStyle = '#3a1a08'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(bx, by, 30 * o.s, 0, 7); ctx.moveTo(bx - 30 * o.s, by); ctx.lineTo(bx + 30 * o.s, by); ctx.moveTo(bx, by - 30 * o.s); ctx.lineTo(bx, by + 30 * o.s); ctx.stroke(); ctx.restore(); }
  const p = patPoint(o);
  if (o.pain > 0) { const g = ctx.createRadialGradient(p[0], p[1], 2, p[0], p[1], 60 * o.s / .8); g.addColorStop(0, `rgba(255,59,71,${o.pain})`); g.addColorStop(1, 'rgba(255,59,71,0)'); ctx.fillStyle = g; ctx.fillRect(p[0] - 80, p[1] - 80, 160, 160); }
  if (o.goldK > 0) { const g = ctx.createRadialGradient(p[0], p[1], 2, p[0], p[1], 60 * o.s / .8); g.addColorStop(0, `rgba(255,210,110,${o.goldK})`); g.addColorStop(1, 'rgba(255,210,110,0)'); ctx.fillStyle = g; ctx.fillRect(p[0] - 80, p[1] - 80, 160, 160); }
  return p;
}
function squatter(ctx, x, y, s, depth, o = {}) { // side view, facing right, feet at (x,y)
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const a = 10 + 90 * depth; const fs = a * .45 * D2R, ft = a * .95 * D2R;
  const A = [0, -10], K = [A[0] + 200 * Math.sin(fs), A[1] - 200 * Math.cos(fs)], Hp = [K[0] - 210 * Math.sin(ft), K[1] - 210 * Math.cos(ft)];
  const lean = (12 + 34 * depth) * D2R, Sh = [Hp[0] + 240 * Math.sin(lean), Hp[1] - 240 * Math.cos(lean)];
  for (const [w, c] of [[52, RIM], [46, BODY]]) { ln(ctx, A, K, w - 10, c); ln(ctx, K, Hp, w, c); ln(ctx, A, [A[0] + 60, A[1] + 4], w - 24, c); ln(ctx, Hp, Sh, w + 26, c); }
  ctx.fillStyle = RIM; ctx.beginPath(); ctx.arc(Sh[0] + 18, Sh[1] - 56, 36, 0, 7); ctx.fill(); ctx.fillStyle = BODY; ctx.beginPath(); ctx.arc(Sh[0] + 18, Sh[1] - 56, 33, 0, 7); ctx.fill();
  if (o.bar) { ctx.fillStyle = '#9aa5b8'; ctx.fillRect(Sh[0] - 120, Sh[1] - 14, 240, 10); for (const d of [-1, 1]) { ctx.fillStyle = '#3d4a63'; rr(ctx, Sh[0] + d * 110 - 14, Sh[1] - 70, 28, 120, 6); ctx.fill(); } ln(ctx, Sh, [Sh[0] + 60, Sh[1] + 10], 26, BODY); }
  if (o.glow) { const pt = [K[0] + 30, K[1] + 40]; const g = ctx.createRadialGradient(pt[0], pt[1], 2, pt[0], pt[1], 70); g.addColorStop(0, o.glow === 'red' ? 'rgba(255,59,71,.8)' : 'rgba(255,210,110,.85)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(pt[0] - 80, pt[1] - 80, 160, 160); }
  ctx.restore();
}
function seatedExt(ctx, x, y, s, knee, o = {}) { // leg-extension isometric: seat at (x,y)
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#39465f'; rr(ctx, -150, 0, 230, 30, 8); ctx.fill(); rr(ctx, -170, -230, 30, 260, 8); ctx.fill(); ctx.fillRect(-20, 30, 20, 160); ctx.fillRect(-130, 30, 20, 160);
  const Hp = [-100, -24], K = [100, -24]; const an = (90 - knee) * D2R; const A = [K[0] + 200 * Math.sin(an), K[1] + 200 * Math.cos(an)];
  for (const [w, c] of [[52, RIM], [46, BODY]]) { ln(ctx, Hp, K, w, c); ln(ctx, K, A, w - 10, c); ln(ctx, Hp, [-120, -270], w + 26, c); }
  ctx.fillStyle = BODY; ctx.beginPath(); ctx.arc(-110, -330, 34, 0, 7); ctx.fill();
  ctx.fillStyle = '#b94a3a'; rr(ctx, A[0] - 14, A[1] - 40, 28, 40, 8); ctx.fill(); ctx.strokeStyle = '#9aa5b8'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(A[0], A[1] - 20); ctx.lineTo(K[0] + 10, K[1] + 20); ctx.stroke();
  if (o.lock) { ctx.fillStyle = COL.accent; ctx.font = `700 22px ${F.mono}`; ctx.fillText('HOLD', A[0] + 30, A[1] - 10); }
  ctx.restore();
}
function couch(ctx, x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#4a3b52'; rr(ctx, -260, -60, 300, 110, 16); ctx.fill(); rr(ctx, -280, -200, 50, 250, 16); ctx.fill(); ctx.fillStyle = '#5a4864'; rr(ctx, 120, -20, 140, 70, 12); ctx.fill();
  const Hp = [-170, -70], K = [40, -70], A = [220, -40];
  for (const [w, c] of [[52, RIM], [46, BODY]]) { ln(ctx, Hp, K, w, c); ln(ctx, K, A, w - 10, c); ln(ctx, Hp, [-200, -320], w + 26, c); }
  ctx.fillStyle = BODY; ctx.beginPath(); ctx.arc(-196, -380, 34, 0, 7); ctx.fill();
  ctx.fillStyle = '#9fd6ff'; rr(ctx, 20, -110, 70, 34, 10); ctx.fill();
  if (o.phone) { ctx.fillStyle = '#111'; rr(ctx, -110, -300, 30, 50, 6); ctx.fill(); }
  ctx.restore();
}
function kneeSide(ctx, x, y, s, o = {}) { // side view knee, facing right
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const t = o.t || 0;
  const bone = (path) => { const g = ctx.createLinearGradient(-100, 0, 100, 0); g.addColorStop(0, TC.boneLo); g.addColorStop(.5, TC.bone); g.addColorStop(1, TC.boneLo); ctx.fillStyle = g; path(); ctx.fill(); ctx.strokeStyle = 'rgba(80,70,50,.6)'; ctx.lineWidth = 2; ctx.stroke(); };
  ctx.fillStyle = 'rgba(200,120,110,.18)'; ellipse(ctx, 0, 0, 220, 300); ctx.fill();
  bone(() => { ctx.beginPath(); ctx.moveTo(-60, -340); ctx.lineTo(30, -340); ctx.lineTo(50, -80); ctx.bezierCurveTo(90, -40, 80, 10, 20, 12); ctx.lineTo(-70, 10); ctx.bezierCurveTo(-110, -20, -90, -70, -70, -90); ctx.closePath(); });
  bone(() => { ctx.beginPath(); ctx.moveTo(-90, 28); ctx.lineTo(70, 28); ctx.lineTo(95, 70); ctx.lineTo(40, 120); ctx.lineTo(30, 340); ctx.lineTo(-60, 340); ctx.lineTo(-70, 110); ctx.closePath(); });
  // quad tendon, patella, patellar tendon
  ctx.fillStyle = TC.gold; rr(ctx, 46, -230, 28, 170, 12); ctx.fill();
  bone(() => ellipse(ctx, 92, -40, 26, 46));
  ctx.save(); const g = ctx.createLinearGradient(0, 0, 0, 1); ctx.fillStyle = o.gold ? '#ffd27a' : TC.gold; if (o.gold) { ctx.shadowColor = 'rgba(255,210,110,.9)'; ctx.shadowBlur = 24 * o.gold; }
  ctx.beginPath(); ctx.moveTo(84, 0); ctx.lineTo(108, 0); ctx.lineTo(96, 104); ctx.lineTo(74, 104); ctx.closePath(); ctx.fill(); ctx.restore();
  ctx.strokeStyle = 'rgba(160,110,30,.6)'; ctx.lineWidth = 1.2; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(88 + k * 5, 4); ctx.lineTo(78 + k * 5, 100); ctx.stroke(); }
  if (o.pain > 0) { const p = (t * 1.3) % 1; ring(ctx, 92, 52, 14 + 60 * p, TC.pain, o.pain * (1 - p), 4); const rg = ctx.createRadialGradient(92, 52, 4, 92, 52, 70); rg.addColorStop(0, `rgba(255,59,71,${.6 * o.pain})`); rg.addColorStop(1, 'rgba(255,59,71,0)'); ctx.fillStyle = rg; ctx.fillRect(10, -30, 170, 170); }
  ctx.restore();
  return { tendon: [x + 92 * s, y + 52 * s] };
}
function clockFace(ctx, x, y, r, frac, label, sub, col) {
  ctx.save(); ctx.fillStyle = 'rgba(8,11,18,.9)'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 3; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * .82, y + Math.sin(a) * r * .82); ctx.lineTo(x + Math.cos(a) * r * .92, y + Math.sin(a) * r * .92); ctx.stroke(); }
  const a = frac * Math.PI * 2 - Math.PI / 2; ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * r * .75, y + Math.sin(a) * r * .75); ctx.stroke();
  ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 8, 0, 7); ctx.fill();
  bigText(ctx, label, x, y + r + 44, 30, 1, { color: col }); bigText(ctx, sub, x, y + r + 74, 18, 1, { font: F.mono, weight: 500, color: COL.dim });
  ctx.restore();
}
function checkIcon(ctx, x, y, a = 1, col = TC.ok) { if (a <= .01) return; ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 16, 0, 7); ctx.fill(); ctx.strokeStyle = '#06110d'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 7, y); ctx.lineTo(x - 2, y + 6); ctx.lineTo(x + 8, y - 6); ctx.stroke(); ctx.restore(); }
function cautionIcon(ctx, x, y, a = 1) { if (a <= .01) return; ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = COL.accent; ctx.beginPath(); ctx.moveTo(x, y - 18); ctx.lineTo(x + 18, y + 14); ctx.lineTo(x - 18, y + 14); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#1a1406'; ctx.font = `800 20px ${F.body}`; ctx.textAlign = 'center'; ctx.fillText('!', x, y + 10); ctx.restore(); }

/* ---------- cards, chrome ---------- */
function chrome(ctx, L, mode, T) {
  const { sc, sh, st } = L;
  const g = ctx.createLinearGradient(0, 0, 0, 110); g.addColorStop(0, 'rgba(6,8,13,.88)'); g.addColorStop(1, 'rgba(6,8,13,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1100, 110);
  if (!sh.noHeader) {
    ctx.font = `500 16px ${F.mono}`; ctx.fillStyle = COL.dim; ctx.fillText(sc.num, 48, 42);
    ctx.font = `700 40px ${F.display}`; ctx.fillStyle = COL.text; const ttl = sc.title.toUpperCase(); ctx.fillText(ttl, 48, 82);
  }
  if (mode !== 'off' && !sh.card && sh.beats) {
    let b = null; for (const x of sh.beats) if (st >= x.t) b = x;
    if (b) {
      const a = seg(st, b.t, b.t + .35) * (1 - seg(st, sh.d - .3, sh.d));
      const gb = ctx.createLinearGradient(0, 782, 0, H); gb.addColorStop(0, 'rgba(6,8,13,0)'); gb.addColorStop(.3, 'rgba(6,8,13,.82)'); gb.addColorStop(1, 'rgba(6,8,13,.92)');
      ctx.fillStyle = gb; ctx.fillRect(0, 782, W, H - 782);
      ctx.save(); ctx.globalAlpha *= a; ctx.font = `500 30px ${F.body}`; ctx.fillStyle = COL.text; ctx.textAlign = 'center';
      const lines = wrap(ctx, mode === 'plain' ? b.p : b.s, 1300).slice(0, 3);
      lines.forEach((l, i) => ctx.fillText(l, 800, 868 - (lines.length - 1 - i) * 40));
      ctx.restore();
    }
  }
  ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(0, H - 4, W, 4);
  ctx.fillStyle = COL.accent; ctx.fillRect(0, H - 4, W * T / TOTAL, 4);
}
function dot(ctx, x, y, r, c, a = 1, glow = 0) { if (a <= .01) return; ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = c; if (glow) { ctx.shadowColor = c; ctx.shadowBlur = glow; } ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.restore(); }
