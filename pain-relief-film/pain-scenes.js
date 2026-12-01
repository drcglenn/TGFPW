/* Turning the Volume Down: how exercise reduces pain.
   Loads after film-core.js and tendon-engine.js (shared widgets, figures, chrome). */

const PC = { pain: '#ff3b47', sens: '#ff9a2e', blue: '#5fb4ff', ser: '#b58cff', na: '#3fd6c0', opi: '#7fc4ff', ecb: '#7ee07a', glu: '#ffd25a', subp: '#ff6fd0', nalox: '#8a8f99' };
const GROUND = 740;
function poseAt(o) { const a = limb([0, 0], o.hipF, o.kneeF, 230, 220), b = limb([0, 0], o.hipB, o.kneeB, 230, 220); const foot = Math.max(a.A[1], b.A[1]) + 18; return { ...o, y: (o.ground ?? GROUND) - foot * o.s - (o.h || 0) }; }
const stand = (x, s, o = {}) => poseAt({ x, s, lean: 3, hipF: 4, kneeF: 4, hipB: -4, kneeB: 6, armF: 20, armB: -10, ...o });
function polyLen(p) { let L = 0; for (let i = 1; i < p.length; i++) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return L; }
function polyPt(p, f) { const L = polyLen(p) * clamp(f); let acc = 0; for (let i = 1; i < p.length; i++) { const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (acc + l >= L) { const u = l ? (L - acc) / l : 0; return [lerp(p[i - 1][0], p[i][0], u), lerp(p[i - 1][1], p[i][1], u)]; } acc += l; } return p[p.length - 1]; }
function polyDraw(ctx, p, col, w, a = 1, g = 1) { if (a <= .01) return; ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]); const L = polyLen(p) * g; let acc = 0; for (let i = 1; i < p.length; i++) { const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (acc + l >= L) { const q = polyPt(p, g); ctx.lineTo(q[0], q[1]); break; } ctx.lineTo(p[i][0], p[i][1]); acc += l; } ctx.stroke(); ctx.restore(); }
function flow(ctx, p, t, col, a, n = 5, r = 5, speed = .5, glow = 12) { if (a <= .01) return; for (let k = 0; k < n; k++) { const f = (t * speed + k / n) % 1; const q = polyPt(p, f); dot(ctx, q[0], q[1], r, col, a, glow); } }
function tag(ctx, kind, note, a = 1, y = 52) { if (a <= .01) return; ctx.save(); ctx.font = `500 15px ${F.mono}`; const nw = note ? ctx.measureText(note).width + 10 : 0; ctx.font = `700 15px ${F.mono}`; const pw = ctx.measureText(kind).width + 18; const x0 = W - 48 - pw - nw; tagPill(ctx, kind, x0, y, a); if (note) { ctx.globalAlpha *= a; ctx.font = `500 15px ${F.mono}`; ctx.fillStyle = COL.dim; ctx.textBaseline = 'middle'; ctx.fillText(note, x0 + pw + 10, y + 1); } ctx.restore(); }

/* ---------- the neuroaxis map: knee -> dorsal horn -> brain, and the brake back down ---------- */
const NM = {
  dh: [800, 650], thal: [830, 262], s1: [860, 160], ins: [730, 262], acc: [790, 205], pfc: [640, 225], pag: [812, 345], lc: [842, 388], rvm: [812, 430]
};
const ASC = [[818, 650], [818, 450], [826, 330], NM.thal];
const DESC5 = [NM.rvm, [796, 470], [796, 640], [800, 650]];
const DESCNA = [NM.lc, [806, 470], [806, 640], [802, 650]];
const TOP = [NM.pfc, [700, 300], NM.pag];
const PAGRVM = [NM.pag, NM.rvm];
function N0() { return { t: 0, noci: 0, fibers: 0, adelta: 0, cfib: 0, dhOn: 0, asc: 0, gain: 1, lit: 0, d1: 0, d2: 0, d3: 0, d4: 0, sens: 0, facil: 0, quiet: 0 }; }
function neuroMap(ctx, s, o = {}) {
  const t = s.t;
  // brain (sagittal, facing left)
  ctx.save();
  const g = ctx.createRadialGradient(800, 230, 30, 800, 240, 260); g.addColorStop(0, '#3a2c3e'); g.addColorStop(1, '#241c2c');
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(800, 240, 250, 150, 0, Math.PI * .92, Math.PI * 2.08); ctx.quadraticCurveTo(1060, 330, 960, 330); ctx.lineTo(880, 320); ctx.lineTo(760, 330); ctx.quadraticCurveTo(560, 330, 552, 270); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(220,180,210,.35)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = 'rgba(220,180,210,.12)'; ctx.lineWidth = 2; for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.arc(600 + k * 52, 150 + (k % 2) * 30, 34, .2, 2.4); ctx.stroke(); }
  ctx.fillStyle = '#2e2434'; ellipse(ctx, 990, 355, 90, 50); ctx.fill(); ctx.strokeStyle = 'rgba(220,180,210,.2)'; ctx.stroke();
  // brainstem + cord
  ctx.fillStyle = '#3a3346'; ctx.beginPath(); ctx.moveTo(770, 315); ctx.lineTo(860, 315); ctx.lineTo(838, 460); ctx.lineTo(828, 760); ctx.lineTo(778, 760); ctx.lineTo(774, 460); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(200,190,220,.3)'; ctx.stroke();
  ctx.restore();
  // regions
  const reg = (p, r, col, a, lab, lx, ly, al = 'left') => { if (a > .01) { const gg = ctx.createRadialGradient(p[0], p[1], 2, p[0], p[1], r * 2.2); gg.addColorStop(0, rgba(col, .85 * a)); gg.addColorStop(1, rgba(col, 0)); ctx.fillStyle = gg; ctx.fillRect(p[0] - r * 2.2, p[1] - r * 2.2, r * 4.4, r * 4.4); } ctx.fillStyle = rgba(col, .25 + .75 * a); ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, 7); ctx.fill(); if (lab && (o.labels ?? 1) > 0) { ctx.save(); ctx.globalAlpha *= o.labels ?? 1; ctx.font = `600 15px ${F.mono}`; ctx.fillStyle = COL.text; ctx.textAlign = al; ctx.fillText(lab, lx, ly); ctx.restore(); } };
  const lit = s.lit, hot = PC.pain;
  reg(NM.s1, 16, hot, lit, 'SENSORY CORTEX', 890, 150); reg(NM.ins, 14, hot, lit * .9, 'INSULA', 600, 300, 'left'); reg(NM.acc, 13, hot, lit * .8, 'CINGULATE', 640, 180, 'left'); reg(NM.thal, 15, '#ff8a6a', Math.max(lit, s.asc * .5), 'THALAMUS', 870, 275);
  reg(NM.pfc, 14, PC.blue, s.d1, 'PREFRONTAL', 560, 225, 'right');
  reg(NM.pag, 11, PC.blue, Math.max(s.d1, s.d2), 'PAG (MIDBRAIN)', 880, 345);
  reg(NM.lc, 9, PC.na, s.d4, 'LOCUS COERULEUS', 900, 392);
  reg(NM.rvm, 11, s.facil > s.d3 ? PC.pain : PC.ser, Math.max(s.d2, s.d3, s.facil), 'RVM (BRAINSTEM)', 880, 438);
  // dorsal horn node + butterfly inset
  const dh = NM.dh;
  if (s.sens > 0) { const gg = ctx.createRadialGradient(dh[0], dh[1], 2, dh[0], dh[1], 90); gg.addColorStop(0, rgba(PC.sens, .7 * s.sens)); gg.addColorStop(1, rgba(PC.sens, 0)); ctx.fillStyle = gg; ctx.fillRect(dh[0] - 90, dh[1] - 90, 180, 180); }
  ctx.fillStyle = mixHex('#c9c1d6', PC.blue, s.quiet); ctx.beginPath(); ctx.arc(dh[0], dh[1], 12, 0, 7); ctx.fill();
  if ((o.labels ?? 1) > 0) { ctx.save(); ctx.globalAlpha *= (o.labels ?? 1) * Math.max(.4, s.dhOn); ctx.font = `600 15px ${F.mono}`; ctx.fillStyle = COL.text; ctx.fillText('DORSAL HORN', 850, 655); ctx.restore(); }
  // periphery: the knee and its nerve
  const k = kneeSide(ctx, 300, 590, .34, { t, pain: s.noci * (1 - .6 * s.quiet) });
  const src = k.tendon;
  const aff = [src, [430, 690], [620, 690], dh];
  const aff2 = [[src[0], src[1] + 6], [430, 700], [620, 700], [dh[0], dh[1] + 4]];
  if (s.fibers > 0) { polyDraw(ctx, aff, 'rgba(255,170,120,.6)', 3, s.fibers); polyDraw(ctx, aff2, 'rgba(255,120,100,.4)', 2, s.fibers); }
  if (s.adelta > 0) flow(ctx, aff, t, PC.pain, s.adelta, 4, 5, .9);
  if (s.cfib > 0) flow(ctx, aff2, t, '#ff7a5a', s.cfib, 5, 4, .3);
  if (s.noci > 0) { const r = R(5); for (let i = 0; i < 6; i++) { const an = r.r(-1, 2.6), p = .5 + .5 * Math.sin(t * 4 + i); ctx.save(); ctx.strokeStyle = PC.sens; ctx.shadowColor = PC.sens; ctx.shadowBlur = 12 * p * s.noci; ctx.globalAlpha *= s.noci; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(src[0], src[1]); ctx.lineTo(src[0] + Math.cos(an) * 34, src[1] + Math.sin(an) * 34); ctx.stroke(); ctx.restore(); } }
  // ascending signal
  if (s.asc > 0) { polyDraw(ctx, ASC, 'rgba(255,59,71,.45)', 4, s.asc); flow(ctx, ASC, t, PC.pain, s.asc, 5, 5 * s.gain, .45, 10 + 8 * s.gain); if (s.lit > .1) for (const p of [NM.s1, NM.ins, NM.acc]) polyDraw(ctx, [NM.thal, p], 'rgba(255,59,71,.4)', 2.5, s.lit); }
  // descending brake
  polyDraw(ctx, TOP, rgba(PC.blue, .8), 4, s.d1); if (s.d1 > .5) flow(ctx, TOP, t, PC.blue, s.d1, 3, 4, .5);
  polyDraw(ctx, PAGRVM, rgba(PC.blue, .8), 4, s.d2); if (s.d2 > .5) flow(ctx, PAGRVM, t, PC.blue, s.d2, 2, 4, .6);
  polyDraw(ctx, DESC5, rgba(PC.ser, .85), 4, s.d3); if (s.d3 > .5) flow(ctx, DESC5, t, PC.ser, s.d3, 4, 4.5, .4);
  polyDraw(ctx, DESCNA, rgba(PC.na, .85), 3, s.d4); if (s.d4 > .5) flow(ctx, DESCNA, t, PC.na, s.d4, 4, 4, .4);
  if (s.facil > 0) { polyDraw(ctx, DESC5, rgba(PC.pain, .8), 4, s.facil); flow(ctx, DESC5, t, PC.pain, s.facil, 4, 5, .4); }
  return { knee: src };
}

/* ---------- the dorsal horn synapse ---------- */
function Y0() { return { t: 0, release: 1, out: 1, opi: 0, opiPost: 0, na: 0, nalox: 0, ecb: 0, inter: 0, gate: 0, desc: 0, sens: 0, labels: 1 }; }
function synapse(ctx, s) {
  const t = s.t;
  bg(ctx, '#151a26', '#06080d');
  // incoming axon and terminal
  ctx.save();
  ctx.fillStyle = '#5a3b33'; rr(ctx, -20, 412, 600, 36, 18); ctx.fill();
  const tg = ctx.createRadialGradient(640, 430, 20, 640, 430, 140); tg.addColorStop(0, '#8a5a4a'); tg.addColorStop(1, '#5a3b33');
  ctx.fillStyle = tg; ctx.beginPath(); ctx.ellipse(640, 430, 110, 120, 0, 0, 7); ctx.fill();
  // vesicles
  const r = R(12); for (let i = 0; i < 16; i++) { const vx = 600 + r.r(-50, 80), vy = 430 + r.r(-80, 80); ctx.strokeStyle = 'rgba(255,230,200,.6)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(vx, vy, 11, 0, 7); ctx.stroke(); ctx.fillStyle = i % 3 ? PC.glu : PC.subp; for (let q = 0; q < 3; q++) { ctx.beginPath(); ctx.arc(vx + Math.cos(q * 2 + i) * 4, vy + Math.sin(q * 2 + i) * 4, 2, 0, 7); ctx.fill(); } }
  // postsynaptic neuron
  const pg = ctx.createRadialGradient(930, 440, 30, 930, 440, 220); pg.addColorStop(0, mixHex('#4a5a7a', PC.sens, s.sens * .5)); pg.addColorStop(1, mixHex('#2c3a58', '#7a4a20', s.sens * .4));
  ctx.fillStyle = pg; ctx.beginPath(); ctx.moveTo(770, 300); ctx.quadraticCurveTo(760, 430, 770, 560); ctx.quadraticCurveTo(940, 640, 1060, 520); ctx.quadraticCurveTo(1130, 400, 1080, 300); ctx.quadraticCurveTo(940, 230, 770, 300); ctx.fill();
  if (s.sens > 0) { ctx.shadowColor = PC.sens; ctx.shadowBlur = 40 * s.sens; ctx.strokeStyle = rgba(PC.sens, s.sens); ctx.lineWidth = 3; ctx.stroke(); ctx.shadowBlur = 0; }
  if (s.opiPost > 0) { ctx.strokeStyle = rgba(PC.opi, s.opiPost); ctx.lineWidth = 5; ctx.stroke(); }
  // output axon toward the brain
  ctx.strokeStyle = '#2c3a58'; ctx.lineWidth = 30; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(1040, 320); ctx.quadraticCurveTo(1150, 240, 1190, 120); ctx.stroke();
  ctx.restore();
  // receptors on the receiving membrane
  for (let i = 0; i < 7; i++) { const y = 360 + i * 25; ctx.fillStyle = s.sens > .5 && i % 2 ? PC.sens : '#c9d1de'; rr(ctx, 768, y - 5, 10, 12, 3); ctx.fill(); }
  // presynaptic opioid / CB1 receptors
  for (const [y, k] of [[350, 'mu'], [400, 'cb'], [470, 'mu'], [515, 'cb']]) {
    const x = 735 + (y > 430 ? -6 : 0);
    if (k === 'mu') { ctx.fillStyle = mixHex('#6a7a90', PC.opi, Math.max(s.opi, .2)); rr(ctx, x, y - 8, 14, 16, 4); ctx.fill(); if (s.nalox > 0) { ctx.save(); ctx.globalAlpha *= s.nalox; ctx.fillStyle = PC.nalox; rr(ctx, x + 14, y - 10, 14, 20, 6); ctx.fill(); ctx.restore(); } else if (s.opi > .2) dot(ctx, x + 20, y, 6, PC.opi, s.opi, 10); }
    else if (s.ecb > 0) { ctx.fillStyle = mixHex('#6a7a60', PC.ecb, s.ecb); rr(ctx, x, y - 8, 14, 16, 4); ctx.fill(); dot(ctx, x + 20, y, 6, PC.ecb, s.ecb, 10); }
  }
  // transmitter crossing the cleft
  const n = Math.round(18 * s.release); const rr2 = R(40);
  for (let i = 0; i < 18; i++) { if (i >= n) break; const f = (t * .8 + rr2.f()) % 1, y = 360 + rr2.r(0, 150); dot(ctx, lerp(748, 770, f), y + Math.sin(t * 3 + i) * 3, 3.4, i % 3 ? PC.glu : PC.subp, 1, 6); }
  // descending fibers from the brainstem
  if (s.desc > 0) {
    polyDraw(ctx, [[600, 120], [620, 240], [700, 300]], rgba(PC.ser, .85), 8, s.desc);
    if (s.opi > 0) { const rr3 = R(41); for (let i = 0; i < 14; i++) { const f = (t * .3 + rr3.f()) % 1; dot(ctx, lerp(700, 735, f) + Math.sin(t + i) * 6, lerp(300, 520, rr3.f()), 3.6, PC.opi, s.opi * (1 - f * .3), 10); } }
  }
  if (s.na > 0) { polyDraw(ctx, [[930, 120], [940, 220], [920, 280]], rgba(PC.na, .85), 8, s.na); const rr3 = R(42); for (let i = 0; i < 10; i++) { const f = (t * .35 + rr3.f()) % 1; dot(ctx, 920 + rr3.r(-60, 60), lerp(280, 340, f), 3.4, PC.na, s.na, 10); } }
  // inhibitory interneuron
  if (s.inter > 0) { ctx.save(); ctx.globalAlpha *= s.inter; ctx.fillStyle = PC.blue; ctx.beginPath(); ctx.arc(620, 650, 28, 0, 7); ctx.fill(); ctx.strokeStyle = PC.blue; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(640, 630); ctx.quadraticCurveTo(700, 600, 720, 540); ctx.stroke(); ctx.restore(); }
  // output impulses and the gate
  const gate = s.gate; const nOut = Math.max(1, Math.round(6 * s.out));
  for (let k = 0; k < nOut; k++) { const f = (t * .5 + k / nOut) % 1; const p = qpt([1040, 320], [1150, 240], [1190, 120], f); const pass = f < .55 || gate < .85; if (!pass) continue; dot(ctx, p[0], p[1], 5 + 6 * s.out * (1 + s.sens), PC.pain, f > .55 ? 1 - gate * .8 : 1, 12); }
  if (s.gateShow) { ctx.save(); ctx.globalAlpha *= s.gateShow; const gx = 1150, gy = 220, w = 70 * (1 - gate * .9); ctx.fillStyle = '#c9d1de'; rr(ctx, gx - 80, gy - 12, 80 - w / 2 + 40 - 40, 24, 5); ctx.fill(); rr(ctx, gx + w / 2, gy - 12, 80 - w / 2, 24, 5); ctx.fill(); ctx.font = `700 15px ${F.mono}`; ctx.fillStyle = COL.dim; ctx.fillText(gate > .5 ? 'GATE CLOSING' : 'GATE OPEN', gx + 92, gy + 5); ctx.restore(); }
  if (s.labels) {
    ctx.save(); ctx.globalAlpha *= s.labels; ctx.font = `600 16px ${F.mono}`; ctx.fillStyle = COL.dim;
    ctx.fillText('INCOMING NERVE', 60, 400); ctx.fillText('FROM THE TISSUE', 60, 472); ctx.fillText('NEURON TO THE BRAIN', 1110, 560); ctx.fillText('↑ TO BRAIN', 1210, 110);
    ctx.restore();
  }
}
function molKey(ctx, items, x = 60, y = 700, a = 1) { if (a <= .01) return; ctx.save(); ctx.globalAlpha *= a; ctx.font = `600 16px ${F.body}`; let xx = x; for (const [c, l] of items) { dot(ctx, xx + 8, y, 7, c, 1, 8); ctx.fillStyle = COL.text; ctx.fillText(l, xx + 22, y + 6); xx += 40 + ctx.measureText(l).width; } ctx.restore(); }

/* ---------- scenes ---------- */
function introDraw(ctx, t) {
  const s = N0(); s.t = t; s.d1 = s.d2 = s.d3 = s.d4 = 1; s.quiet = 1; bg(ctx); neuroMap(ctx, s, { labels: 0 });
  ctx.fillStyle = 'rgba(6,8,13,.8)'; ctx.fillRect(0, 0, W, H);
  const a = seg(t, .2, 1.2);
  bigText(ctx, 'PEAK WELLNESS SPORTS CHIROPRACTIC  ·  STAFF EDUCATION', 800, 240, 19, a, { font: F.mono, weight: 500, color: COL.accent });
  bigText(ctx, 'TURNING THE VOLUME DOWN', 800, 360, 116, a);
  bigText(ctx, 'How exercise reduces pain, step by step through the nervous system', 800, 426, 32, seg(t, .8, 1.8), { font: F.body, weight: 500, color: '#c9d1de' });
  ctx.save(); ctx.globalAlpha *= seg(t, 1.8, 2.8); let x = 330;
  for (const [k, d] of [['HUMAN', 'human data'], ['ANIMAL', 'animal data only'], ['THEORY', 'proposed model']]) { const w = tagPill(ctx, k, x, 520, 1); ctx.font = `500 20px ${F.body}`; ctx.fillStyle = '#c9d1de'; ctx.textBaseline = 'middle'; ctx.fillText(d, x + w + 10, 521); ctx.textBaseline = 'alphabetic'; x += w + 40 + ctx.measureText(d).width; }
  ctx.restore();
}
function sc1(ctx, t, d, L) {
  const b = i => btOf(L, i);
  bg(ctx, '#171a26', '#06080d'); ctx.fillStyle = '#121824'; ctx.fillRect(0, GROUND, W, H - GROUND);
  squatter(ctx, 380, GROUND, .55, .15 + .6 * (1 - Math.cos(t * Math.PI / 2)) / 2, { glow: 'red' });
  const m = Math.round(20 * seg(t, b(1), b(1) + 5));
  clockFace(ctx, 860, 330, 90, m / 60, m + ' min', 'into the session', PC.blue);
  painMeter(ctx, lerp(6, 3, seg(t, b(1) + 1, b(1) + 5)), 1480, 260, 280);
  const ta = seg(t, b(2), b(2) + .6);
  if (ta > 0) { ctx.save(); ctx.globalAlpha *= ta; ctx.fillStyle = 'rgba(8,11,18,.9)'; rr(ctx, 1080, 520, 300, 170, 12); ctx.fill(); ctx.restore(); const ts = T0(); ts.t = t; ts.disorg = .5; ts.pg = .3; ctx.save(); ctx.globalAlpha *= ta; tendonIn(ctx, ts, 1090, 530, 280, 110, .2); ctx.restore(); bigText(ctx, 'TISSUE: UNCHANGED', 1230, 672, 15, ta, { font: F.mono, weight: 700, color: COL.dim }); }
  onScreen(ctx, 'Exercise-induced hypoalgesia', seg(t, b(3), b(3) + .6), 140);
}
function sc2(ctx, t, d, L) {
  const b = i => btOf(L, i);
  bg(ctx); const s = N0(); s.t = t;
  s.noci = seg(t, b(1), b(1) + .6); s.fibers = seg(t, b(2), b(2) + .8); s.adelta = seg(t, b(2), b(2) + .6); s.cfib = seg(t, b(2) + 2, b(2) + 2.6); s.dhOn = seg(t, b(3), b(3) + .6); s.asc = seg(t, b(4), b(4) + 1.2); s.lit = seg(t, b(5), b(5) + 1.5);
  neuroMap(ctx, s);
  callout(ctx, 'Nociceptors: threat detectors', 120, 470, 300 + 92 * .34, 590 + 52 * .34, win(t, b(1), b(2) + 1), { color: 'rgba(255,154,46,.95)' });
  callout(ctx, 'A-delta: fast', 360, 764, 520, 690, seg(t, b(2), b(2) + .6), { color: 'rgba(255,59,71,.95)' });
  callout(ctx, 'C fibers: slower', 640, 764, 560, 700, seg(t, b(2) + 2, b(2) + 2.6), { color: 'rgba(255,122,90,.95)' });
  if (t > b(4)) molKey(ctx, [[PC.glu, 'glutamate'], [PC.subp, 'substance P']], 1080, 720, seg(t, b(4), b(4) + .6));
  painMeter(ctx, 7 * s.lit, 1480, 240, 260, seg(t, b(5), b(5) + .6));
  onScreen(ctx, 'Nociception is the signal. Pain is the output.', seg(t, b(6), b(6) + .6), 140);
}
function sc3(ctx, t, d, L) {
  const b = i => btOf(L, i);
  const s = Y0(); s.t = t; s.gateShow = seg(t, .4, 1.2); s.inter = seg(t, b(2), b(2) + .8); s.desc = seg(t, b(3), b(3) + .8);
  const osc = t > b(3) ? .5 + .5 * Math.sin((t - b(3)) * 1.2) : 0;
  s.gate = clamp(.45 * s.inter + (t > b(3) ? .5 * osc : 0)); s.out = 1 - .6 * s.gate;
  synapse(ctx, s);
  noteTag(ctx, 'Melzack & Wall, 1965 · gate control theory', 60, 150, seg(t, b(1), b(1) + .6), COL.dim);
  callout(ctx, 'Inhibitory interneuron closes the gate', 360, 764, 620, 650, seg(t, b(2), b(2) + .6), { color: 'rgba(95,180,255,.95)' });
  callout(ctx, 'Signals from the brain open or close it', 1000, 764, 620, 200, seg(t, b(3), b(3) + .6), { color: 'rgba(181,140,255,.95)' });
}
function sc4(ctx, t, d, L) {
  const b = i => btOf(L, i);
  bg(ctx); const s = N0(); s.t = t; s.noci = .5; s.fibers = 1; s.adelta = .6; s.cfib = .6; s.dhOn = 1; s.asc = 1;
  s.sens = seg(t, b(1), b(1) + 1.5); s.facil = seg(t, b(2), b(2) + 1.2); s.gain = 1 + 1.2 * Math.max(s.sens, s.facil); s.lit = .4 + .6 * s.sens;
  neuroMap(ctx, s);
  callout(ctx, 'Central sensitization', 1000, 590, 812, 650, seg(t, b(1), b(1) + .6), { color: 'rgba(255,154,46,.95)' });
  callout(ctx, 'Brainstem shifts to amplifying', 1000, 520, 812, 430, seg(t, b(2), b(2) + .6), { color: 'rgba(255,59,71,.95)' });
  dial(ctx, 1260, 200, 40, .35 + .6 * Math.max(s.sens, s.facil), 'PAIN VOLUME', PC.pain);
  painMeter(ctx, lerp(4, 8, Math.max(s.sens, s.facil)), 1480, 260, 260);
  onScreen(ctx, 'Same input. Bigger output.', seg(t, b(3), b(3) + .6), 140);
}
function sc5(ctx, t, d, L) {
  const b = i => btOf(L, i);
  bg(ctx); const s = N0(); s.t = t; s.noci = .6; s.fibers = 1; s.adelta = .6; s.cfib = .6; s.dhOn = 1; s.asc = 1; s.lit = .7;
  s.d1 = seg(t, b(2), b(2) + 1); s.d2 = seg(t, b(3), b(3) + 1); s.d3 = seg(t, b(4), b(4) + 1.2); s.d4 = seg(t, b(5), b(5) + 1.2);
  const brake = seg(t, b(6), b(6) + 2); s.quiet = brake; s.gain = 1 - .55 * brake; s.lit = .7 * (1 - .7 * brake); s.asc = 1 - .3 * brake;
  neuroMap(ctx, s);
  ctx.save(); ctx.fillStyle = 'rgba(8,11,18,.9)'; rr(ctx, 40, 120, 260, 260, 12); ctx.fill(); ctx.beginPath(); rr(ctx, 40, 120, 260, 260, 12); ctx.clip(); squatter(ctx, 140, 360, .28, .15 + .6 * (1 - Math.cos(t * Math.PI / 2)) / 2); ctx.restore();
  bigText(ctx, 'EXERCISE', 170, 404, 14, 1, { font: F.mono, weight: 700, color: PC.blue });
  if (t > b(4)) molKey(ctx, [[PC.ser, 'serotonin (from RVM)'], [PC.na, 'noradrenaline (from locus coeruleus)']], 960, 728, seg(t, b(4), b(4) + .6));
  dial(ctx, 1290, 190, 38, lerp(.7, .25, brake), 'PAIN VOLUME', PC.blue, seg(t, b(6), b(6) + .5));
  painMeter(ctx, lerp(6, 3, brake), 1480, 260, 260);
  onScreen(ctx, 'The descending brake', seg(t, b(1), b(1) + .6) * (1 - seg(t, b(2), b(2) + .5)), 140);
}
function sc6(ctx, t, d, L) {
  const b = i => btOf(L, i);
  const s = Y0(); s.t = t; s.desc = 1; s.opi = seg(t, b(1), b(1) + 1); s.release = 1 - .6 * seg(t, b(2), b(2) + 2); s.opiPost = seg(t, b(3), b(3) + 1); s.na = seg(t, b(4), b(4) + 1);
  s.out = clamp(s.release - .3 * s.opiPost - .15 * s.na); synapse(ctx, s);
  molKey(ctx, [[PC.opi, 'enkephalins / beta-endorphin'], [PC.glu, 'glutamate'], [PC.subp, 'substance P'], [PC.na, 'noradrenaline']], 60, 720, seg(t, .5, 1.1));
  callout(ctx, 'Mu-opioid receptors on the incoming ending', 360, 300, 742, 350, win(t, b(1), b(3)), { color: 'rgba(127,196,255,.95)' });
  callout(ctx, 'Less transmitter released', 360, 300, 760, 440, win(t, b(2) + .5, b(3) + .3), { color: 'rgba(255,210,90,.95)' });
  callout(ctx, 'Receiving neuron harder to fire', 1000, 650, 1000, 560, seg(t, b(3), b(3) + .6), { color: 'rgba(127,196,255,.95)' });
  callout(ctx, 'Alpha-2 receptors', 1000, 150, 930, 300, seg(t, b(4), b(4) + .6), { color: 'rgba(63,214,192,.95)' });
  onScreen(ctx, 'Same tissue. Quieter message.', seg(t, b(5), b(5) + .6), 140);
  painMeter(ctx, lerp(6, 2.5, s.opi * .4 + (1 - s.out) * .6), 1480, 260, 260, seg(t, .3, 1));
}
function sc7(ctx, t, d, L) {
  const b = i => btOf(L, i);
  const sa = 1 - seg(t, b(3) - .3, b(3) + .5);
  if (sa > 0) { ctx.save(); ctx.globalAlpha *= sa; const s = Y0(); s.t = t; s.desc = 1; s.opi = 1; s.nalox = seg(t, b(1), b(1) + 1); s.ecb = seg(t, b(2), b(2) + 1); s.release = lerp(.45, .75, s.nalox) - .25 * s.ecb; s.out = s.release; synapse(ctx, s); molKey(ctx, [[PC.nalox, 'naloxone (blocks opioid receptors)'], [PC.ecb, 'endocannabinoids at CB1']], 60, 720, seg(t, b(1), b(1) + .6)); ctx.restore(); }
  tag(ctx, 'HUMAN', 'mixed results', seg(t, b(1), b(1) + .6) * (1 - seg(t, b(2) - .3, b(2))));
  tag(ctx, 'HUMAN', 'Koltyn et al., 2014', seg(t, b(2), b(2) + .6) * (1 - seg(t, b(3) - .3, b(3))));
  const ca = seg(t, b(3), b(3) + .8);
  if (ca > 0) {
    bg(ctx); ctx.save(); ctx.globalAlpha *= ca;
    const chips = [['Endogenous opioids', PC.opi], ['Serotonin', PC.ser], ['Noradrenaline', PC.na], ['Endocannabinoids', PC.ecb]];
    chips.forEach(([l, c], i) => { const x = 230 + i * 300, y = 360; const a = seg(t, b(3) + i * .4, b(3) + i * .4 + .5); ctx.globalAlpha = ca * a; ctx.fillStyle = rgba(c, .16); ctx.beginPath(); ctx.arc(x, y, 110, 0, 7); ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 3; ctx.stroke(); ctx.font = `700 24px ${F.display}`; ctx.fillStyle = COL.text; ctx.textAlign = 'center'; wrap(ctx, l.toUpperCase(), 180).forEach((s2, k) => ctx.fillText(s2, x, y + 8 + k * 28)); ctx.textAlign = 'left'; });
    ctx.globalAlpha = ca; bigText(ctx, 'Contribution likely depends on exercise type, intensity, and duration', 800, 560, 26, 1, { font: F.body, weight: 500, color: '#c9d1de' });
    ctx.restore();
  }
}
function sc8(ctx, t, d, L) {
  const b = i => btOf(L, i);
  bg(ctx, '#151a26', '#06080d');
  brainIcon(ctx, 800, 380, 1.6, seg(t, b(1), b(2) + 2));
  const chips = [['ATTENTION', -1, b(1)], ['MOOD', -.4, b(1) + 1.2], ['REWARD', .2, b(1) + 2.4], ['SAFETY', .8, b(2)], ['EXPECTATION', 1.4, b(3)]];
  chips.forEach(([l, an, t0]) => { const a = seg(t, t0, t0 + .6); const x = 800 + Math.cos(an - Math.PI / 2) * 330, y = 380 + Math.sin(an - Math.PI / 2) * 230 * .9; noteTag(ctx, l, x - 50, y, a, PC.blue); });
  const threat = lerp(.85, .25, seg(t, b(2), b(2) + 3));
  dial(ctx, 1380, 560, 40, threat, 'THREAT', PC.pain, seg(t, b(2), b(2) + .6));
  dial(ctx, 220, 560, 40, lerp(.75, .3, seg(t, b(2) + 1, b(2) + 4)), 'PAIN VOLUME', PC.blue, seg(t, b(2) + 1, b(2) + 1.6));
  tag(ctx, 'HUMAN', 'expectation effects: mixed', seg(t, b(3), b(3) + .6));
}
function sc9(ctx, t, d, L) {
  const b = i => btOf(L, i);
  bg(ctx, '#151a26', '#06080d'); ctx.fillStyle = '#121824'; ctx.fillRect(0, GROUND, W, H - GROUND);
  seatedExt(ctx, 460, 620, .6, 30 + 40 * (1 - Math.cos(t * Math.PI / 1.6)) / 2);
  bigText(ctx, 'EXERCISING: LEGS', 430, 300, 18, 1, { font: F.mono, weight: 700, color: PC.blue });
  const o = stand(1150, .62, { armF: 10 }); drawRunner(ctx, o);
  const sites = [[o.x + 55, o.y - 165, 'FOREARM'], [o.x - 40, o.y - 180, 'UPPER BACK'], [o.x + 10, o.y + 170, 'SHIN']];
  const rise = seg(t, b(2), b(2) + 3);
  sites.forEach(([x, y, l], i) => { const a = seg(t, b(2) + i * .5, b(2) + i * .5 + .5); if (a <= 0) return; ring(ctx, x, y, 14 + 4 * Math.sin(t * 3 + i), PC.blue, a, 3); ctx.save(); ctx.globalAlpha *= a; ctx.font = `700 15px ${F.mono}`; ctx.fillStyle = COL.text; ctx.fillText(l, x + 26, y - 6); ctx.fillStyle = PC.blue; ctx.fillText('threshold ↑ ' + Math.round(100 + 20 * rise) + '%', x + 26, y + 14); ctx.restore(); });
  noteTag(ctx, 'Illustrative numbers. Pressure pain threshold rises at distant sites too.', 330, 728, seg(t, b(2) + 1.5, b(2) + 2.1), COL.dim);
  tag(ctx, 'HUMAN', 'remote effects in many studies', seg(t, b(2), b(2) + .6));
  onScreen(ctx, 'A central brake, not just a local one.', seg(t, b(3), b(3) + .6), 140);
}
function rodent(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#c9c1d6'; ellipse(ctx, 0, 0, 60, 34); ctx.fill(); ellipse(ctx, 62, -10, 30, 22); ctx.fill(); ctx.beginPath(); ctx.arc(60, -32, 12, 0, 7); ctx.fill(); ctx.strokeStyle = '#c9c1d6'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-58, 6); ctx.quadraticCurveTo(-110, 20, -120, -20); ctx.stroke(); ctx.fillStyle = '#1b2438'; ctx.beginPath(); ctx.arc(76, -14, 4, 0, 7); ctx.fill(); ctx.restore(); }
function sc10(ctx, t, d, L) {
  const b = i => btOf(L, i);
  bg(ctx, '#151a26', '#06080d');
  const top = 1 - seg(t, b(2) - .3, b(2) + .4);
  if (top > 0) { ctx.save(); ctx.globalAlpha *= top; clockFace(ctx, 480, 360, 110, (t * .4) % 1, 'One session', 'minutes, up to ~30 min', PC.blue); clockFace(ctx, 1120, 360, 110, (t * .02) % 1, 'Regular exercise', 'weeks to months', TC.gold); ctx.restore(); }
  const aa = seg(t, b(2), b(2) + .6) * (1 - seg(t, b(3) - .3, b(3) + .3));
  if (aa > 0) {
    ctx.save(); ctx.globalAlpha *= aa; rodent(ctx, 300, 400, 1.3);
    const items = ['More opioid activity in the PAG and RVM', 'Less amplifying (facilitating) activity in the brainstem', 'Muscle immune cells shift to an anti-inflammatory state and release IL-10'];
    items.forEach((l, i) => { const a = seg(t, b(2) + 1 + i * 2.5, b(2) + 1.6 + i * 2.5); ctx.globalAlpha = aa * a; checkIcon(ctx, 560, 290 + i * 90, 1, PC.blue); ctx.font = `600 26px ${F.body}`; ctx.fillStyle = COL.text; ctx.fillText(l, 594, 299 + i * 90); });
    ctx.restore(); tag(ctx, 'ANIMAL', 'Sluka lab; Leung et al., 2016', aa);
  }
  const ha = seg(t, b(3), b(3) + .6);
  if (ha > 0) {
    ctx.save(); ctx.globalAlpha *= ha; drawRunner(ctx, stand(330, .55)); ctx.restore();
    const items = ['Regular exercise is linked with lower pain sensitivity', 'It improves many chronic pain conditions', 'Effects are often modest; evidence quality is mixed'];
    items.forEach((l, i) => { const a = seg(t, b(3) + .5 + i * 1.6, b(3) + 1.1 + i * 1.6); checkIcon(ctx, 560, 290 + i * 90, ha * a, i === 2 ? COL.accent : TC.ok); ctx.save(); ctx.globalAlpha *= ha * a; ctx.font = `600 26px ${F.body}`; ctx.fillStyle = COL.text; ctx.fillText(l, 594, 299 + i * 90); ctx.restore(); });
    tag(ctx, 'HUMAN', 'Geneen et al., 2017 Cochrane overview', ha);
  }
}
function sc11(ctx, t, d, L) {
  const b = i => btOf(L, i);
  bg(ctx);
  const X0 = 180, X1 = 950, Y0 = 200, Y1 = 600;
  ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X0, Y0); ctx.lineTo(X0, Y1); ctx.lineTo(X1, Y1); ctx.stroke();
  ctx.font = `600 15px ${F.mono}`; ctx.fillStyle = COL.dim; ctx.fillText('PAIN SENSITIVITY', X0 - 10, Y0 - 16); ctx.fillText('BEFORE', X0 + 10, Y1 + 28); ctx.fillText('EXERCISE', X0 + 250, Y1 + 28); ctx.fillText('AFTER', X0 + 620, Y1 + 28);
  ctx.fillStyle = 'rgba(95,180,255,.08)'; ctx.fillRect(X0 + 254, Y0, 170, Y1 - Y0);
  const curve = (fn, col, a, g) => { if (a <= .01) return; ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.beginPath(); for (let k = 0; k <= 60 * g; k++) { const u = k / 60, x = lerp(X0, X1, u), y = lerp(Y1, Y0, fn(u)); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.restore(); };
  const typical = u => .6 - .25 * seg(u, .33, .55) * (1 - .6 * seg(u, .6, 1));
  const flare = u => .6 + .18 * seg(u, .33, .55) * (1 - .5 * seg(u, .6, 1));
  const dosed = u => .6 - .12 * seg(u, .33, .55) * (1 - .5 * seg(u, .6, 1));
  curve(typical, TC.ok, seg(t, .3, 1), clamp(seg(t, .3, 3)));
  curve(flare, PC.pain, seg(t, b(1), b(1) + .6), clamp(seg(t, b(1), b(1) + 2.5)));
  curve(dosed, PC.blue, seg(t, b(3), b(3) + .6), clamp(seg(t, b(3), b(3) + 2.5)));
  const lab = [['Typical: pain drops after exercise', TC.ok, .3], ['Some widespread pain: less relief, or a rise', PC.pain, b(1)], ['Lower dose, other areas first: real relief', PC.blue, b(3)]];
  lab.forEach(([l, c, t0], i) => noteTag(ctx, l, 990, 260 + i * 70, seg(t, t0, t0 + .6), c));
  tag(ctx, 'HUMAN', 'Rice et al., 2019', seg(t, b(1), b(1) + .6));
  onScreen(ctx, 'The dose matters.', seg(t, b(2), b(2) + .6), 140);
  const pa = seg(t, b(4), b(4) + .6); if (pa > 0) { ctx.save(); ctx.globalAlpha *= pa; ctx.font = `600 18px ${F.mono}`; ctx.fillStyle = COL.text; ctx.fillText('BUILD GRADUALLY', 1140, 520); for (let k = 0; k < 6; k++) { ctx.fillStyle = k < Math.round(6 * seg(t, b(4), b(4) + 3)) ? PC.blue : 'rgba(255,255,255,.12)'; rr(ctx, 1140 + k * 52, 560 - k * 14, 40, 40 + k * 14, 6); ctx.fill(); } ctx.restore(); }
}
function sc12(ctx, t, d, L) {
  const b = i => btOf(L, i);
  bg(ctx, '#151a26', '#06080d'); ctx.fillStyle = '#121824'; ctx.fillRect(0, 700, W, 200);
  drawRunner(ctx, stand(150, .5, { armF: 75, ground: 700 }));
  squatter(ctx, 340, 700, .5, .15 + .5 * (1 - Math.cos(t * Math.PI / 2.2)) / 2);
  const list = ['Explain pain as a volume system, not a damage meter.', 'Use exercise early, including in less painful areas.', 'Choose a dose the patient tolerates, then progress it.', 'Aerobic, resistance, isometric: pick the one they will do.', 'Expect short-term relief per session, longer change over weeks.', 'Watch the 24-hour response, not just the session.'];
  ctx.fillStyle = 'rgba(8,11,18,.9)'; rr(ctx, 700, 140, 860, 560, 14); ctx.fill();
  list.forEach((l, i) => { const a = seg(t, b(i + 1), b(i + 1) + .5); if (a <= 0) return; const y = 200 + i * 86; checkIcon(ctx, 740, y, a); ctx.save(); ctx.globalAlpha *= a; ctx.font = `600 25px ${F.body}`; ctx.fillStyle = COL.text; wrap(ctx, l, 740).forEach((s2, k) => ctx.fillText(s2, 772, y + 9 + k * 30)); ctx.restore(); });
}
function sc13(ctx, t, d, L) {
  const b = i => btOf(L, i);
  bg(ctx); const s = N0(); s.t = t; s.d1 = s.d2 = s.d3 = s.d4 = 1; s.quiet = 1; s.asc = .5; s.gain = .4; s.fibers = 1; s.adelta = .3; neuroMap(ctx, s, { labels: 0 });
  const ea = seg(t, b(1) + 1.5, b(1) + 2.3);
  ctx.fillStyle = `rgba(6,8,13,${.2 + .6 * ea})`; ctx.fillRect(0, 0, W, H);
  bigText(ctx, 'PAIN IS A VOLUME KNOB,', 800, 360, 76, seg(t, 0, .8) * (1 - ea)); bigText(ctx, 'NOT A DAMAGE METER.', 800, 450, 76, seg(t, .6, 1.4) * (1 - ea), { color: PC.blue });
  bigText(ctx, 'MOVE TO TURN IT DOWN.', 800, 420, 100, ea, { color: COL.accent });
  bigText(ctx, 'PEAK WELLNESS', 800, 640, 40, seg(t, b(1) + 2.5, b(1) + 3.3), { weight: 800 }); bigText(ctx, 'SPORTS CHIROPRACTIC', 800, 676, 18, seg(t, b(1) + 2.5, b(1) + 3.3), { font: F.mono, weight: 600, color: COL.dim });
}
const SRC = [
  'Melzack & Wall, 1965. Science. Pain mechanisms: a new theory (gate control)',
  'Naugle, Fillingim & Riley, 2012. Journal of Pain. Meta-analytic review of exercise-induced hypoalgesia',
  'Koltyn, Brellenthin, Cook et al., 2014. Journal of Pain. Endocannabinoids and exercise-induced hypoalgesia',
  'Lima, Abner & Sluka, 2017. Journal of Physiology. Does exercise increase or decrease pain? Central mechanisms',
  'Leung, Gregory, Sluka et al., 2016. Pain. Regular physical activity, muscle macrophages and IL-10 (mice)',
  'Geneen et al., 2017. Cochrane Database of Systematic Reviews. Physical activity and exercise for chronic pain',
  'Rice et al., 2019. European Journal of Pain. Exercise-induced hypoalgesia in pain-free and chronic pain populations',
  'Vaegter & Jones, 2020. Pain Reports. Exercise-induced hypoalgesia after acute and regular exercise',
  'Ossipov, Morimura & Porreca, 2014. Curr Opin Support Palliat Care. Descending pain modulation'
];
function srcDraw(ctx, t) { bg(ctx); bigText(ctx, 'SOURCES', 800, 150, 40, seg(t, 0, .6)); ctx.save(); ctx.globalAlpha *= seg(t, .4, 1.2); ctx.font = `500 22px ${F.body}`; ctx.fillStyle = '#c9d1de'; SRC.forEach((r, i) => ctx.fillText('•  ' + r, 120, 230 + i * 56)); ctx.restore(); }

const SCENES = [
  { num: 'INTRO', title: 'Title Card', when: 'Intro', shots: [{ d: 8, draw: introDraw, noHeader: true, card: true, voice: [{ t: 0, text: 'Turning the volume down. How exercise reduces pain, step by step through the nervous system.' }] }] },
  { num: 'SCENE 01', title: 'The Puzzle', when: '', shots: [S(sc1, ['Here is something every clinician sees.', 'An athlete walks in sore. Twenty minutes into exercise, the pain is lower.', 'Nothing in the tissue has healed in twenty minutes. So what changed?', 'The answer lives in the nervous system. Researchers call it exercise-induced hypoalgesia: a short-term drop in pain sensitivity after exercise.'], { tail: 2 })] },
  { num: 'SCENE 02', title: 'How a Pain Signal Travels', when: '', shots: [S(sc2, ['Start with the alarm system.', 'Specialized nerve endings called nociceptors detect potential threats: pressure, heat, and chemicals released by irritated tissue.', 'They send signals along two kinds of fibers: fast A-delta fibers, and slower C fibers.', 'Those signals reach the spinal cord at the dorsal horn, the first relay station.', 'There, the incoming nerve releases glutamate and substance P onto a second nerve, which carries the signal up to the brain.', 'The brain weighs that signal against context, memory, and threat, and then decides whether to produce pain.', 'Nociception is the signal. Pain is the brain\'s output.'], { tail: 2 })] },
  { num: 'SCENE 03', title: 'The Gate', when: '', shots: [S(sc3, ['But the dorsal horn is not a simple relay. It works more like a gate.', 'This idea goes back to the gate control theory, proposed by Melzack and Wall in 1965.', 'Local inhibitory neurons in the spinal cord can close the gate.', 'And signals traveling down from the brain can close it, or open it wider.', 'So how much of the signal gets through depends on what else is happening in the system.'], { tail: 2 })] },
  { num: 'SCENE 04', title: 'When the Volume Gets Stuck Up', when: '', shots: [S(sc4, ['When pain persists, this system can become sensitized.', 'Neurons in the dorsal horn become more responsive, a process called central sensitization.', 'And pathways from the brainstem can shift from dampening signals to amplifying them.', 'Now the same input produces a bigger output. That is why a sore area can hurt more than the state of the tissue would predict.'], { tail: 2 })] },
  { num: 'SCENE 05', title: 'The Descending Brake', when: '', shots: [S(sc5, ['The body also has its own brake system, and exercise is one of the most reliable ways to press it.', 'It runs from the brain down to the spinal cord.', 'Higher brain areas activate the periaqueductal gray, or PAG, in the midbrain.', 'The PAG signals the rostral ventromedial medulla, or RVM, in the brainstem.', 'From the RVM, nerve fibers run down to the dorsal horn and release serotonin.', 'A parallel pathway from the locus coeruleus releases noradrenaline.', 'Together, they turn down the incoming signal right at the gate.'], { tail: 2.5 })] },
  { num: 'SCENE 06', title: 'Inside the Gate', when: '', shots: [S(sc6, ['Now zoom into that gate.', 'The body\'s own opioids, enkephalins and beta-endorphin, bind to mu-opioid receptors on the incoming nerve ending.', 'That reduces how much glutamate and substance P it releases.', 'They also act on the receiving neuron, making it harder to fire.', 'Noradrenaline adds to this through alpha-2 receptors.', 'The result: less of the signal gets passed up to the brain. Same tissue. Quieter message.'], { tail: 2.5 })] },
  { num: 'SCENE 07', title: 'Not Just Opioids', when: '', shots: [S(sc7, ['Opioids are not the whole story.', 'When researchers block opioid receptors with a drug called naloxone, exercise still reduces pain in some studies, and not in others.', 'Exercise also raises endocannabinoids, the body\'s own cannabis-like molecules, which act on CB1 receptors along these same pain pathways.', 'The honest answer is that several systems are involved, and their contribution probably depends on the type, intensity, and duration of exercise.'], { tail: 3 })] },
  { num: 'SCENE 08', title: 'The Brain\'s Part', when: '', shots: [S(sc8, ['The brain\'s higher centers matter too.', 'Exercise shifts attention, can lift mood, and engages reward circuits.', 'Moving a painful area safely can also reduce fear and the sense of threat, and a less threatened brain is more willing to turn the volume down.', 'Expectations and beliefs can influence how much relief people report, so how we explain exercise to a patient matters.'], { tail: 2 })] },
  { num: 'SCENE 09', title: 'Beyond the Muscles You Work', when: '', shots: [S(sc9, ['One strong clue that this happens centrally:', 'the effect is not limited to the muscles you work.', 'In many studies, exercising one part of the body reduces pain sensitivity in other, distant areas too.', 'A purely local explanation cannot do that. A brake at the level of the spinal cord and brain can.'], { tail: 2 })] },
  { num: 'SCENE 10', title: 'Fast and Slow', when: '', shots: [S(sc10, ['This gives us two time scales, like the two clocks in the tendon video.', 'After a single session, the drop in pain sensitivity typically lasts minutes, sometimes up to about half an hour.', 'With regular exercise over weeks, animal research shows lasting changes in this system: more opioid activity in the PAG and RVM, less amplifying activity in the brainstem, and immune cells in muscle shifting toward an anti-inflammatory state that releases interleukin-10.', 'In people, regular exercise is associated with lower pain sensitivity, and it improves many chronic pain conditions, although the improvements are often modest and the evidence quality is mixed.'], { tail: 3 })] },
  { num: 'SCENE 11', title: 'When Exercise Doesn\'t Turn It Down', when: '', shots: [S(sc11, ['Exercise does not always turn pain down.', 'In some people with long-standing, widespread pain, a single bout can produce less relief, or even a temporary increase in pain, especially at high intensity.', 'That does not mean exercise is wrong for them. It means the dose matters.', 'Start below the flare threshold, consider working less painful areas first, and build gradually.', 'Over time, regular exercise still helps many of these patients.'], { tail: 3 })] },
  { num: 'SCENE 12', title: 'In the Clinic', when: '', shots: [S(sc12, ['So here is how we use this.', 'We explain pain as a volume system, not a damage meter.', 'We use exercise early, including in less painful areas.', 'We choose a dose the patient tolerates, and progress it.', 'Aerobic, resistance, and isometric exercise can all reduce pain, so the best choice is often the one the patient will actually do.', 'We expect short-term relief from each session, and longer-term change over weeks.', 'And we watch the response over the next 24 hours, not just during the session.'], { tail: 2.5 })] },
  { num: 'SCENE 13', title: 'Closing', when: '', shots: [S(sc13, ['Pain is a volume knob, not a damage meter.', 'Exercise is one of the most reliable ways we have to turn it down.'], { tail: 6 }), { d: 9, draw: srcDraw, noHeader: true, card: true, voice: [{ t: .5, text: 'The sources are listed on screen.' }] }] }
];
let TOTAL = 0;
for (const sc of SCENES) { sc.start = TOTAL; let st = 0; for (const sh of sc.shots) { sh.start = st; st += sh.d; } sc.dur = st; TOTAL += st; }
function locate(T) { T = clamp(T, 0, TOTAL - .001); for (const sc of SCENES) if (T < sc.start + sc.dur) { const lt = T - sc.start; for (let i = 0; i < sc.shots.length; i++) { const sh = sc.shots[i]; if (lt < sh.start + sh.d) return { sc, sh, i, lt, st: lt - sh.start }; } } const sc = SCENES[SCENES.length - 1], i = sc.shots.length - 1; return { sc, sh: sc.shots[i], i, lt: sc.dur, st: sc.shots[i].d }; }
function renderFilm(ctx, T, mode = 'sci') { const L = locate(T); ctx.save(); L.sh.draw(ctx, L.st, L.sh.d, L); ctx.restore(); ctx.save(); chrome(ctx, L, mode, T); ctx.restore(); return L; }
