/* Built to Be Loaded: scenes, narration and timeline. */

const GROUND = 740;
function poseAt(o) { // drop the hips so the lower foot touches the ground
  const a = limb([0, 0], o.hipF, o.kneeF, 230, 220), b = limb([0, 0], o.hipB, o.kneeB, 230, 220);
  const foot = Math.max(a.A[1], b.A[1]) + 18; return { ...o, y: (o.ground ?? GROUND) - foot * o.s - (o.h || 0) };
}
function jumpPose(u, x, s, smooth = 0) {
  const air = u < 2.4, h = air ? 240 * s * Math.sin(Math.PI * clamp(u / 2.4)) : 0;
  const comp = air ? 0 : Math.sin(Math.PI * clamp((u - 2.4) / 1.1)) * (1 - .35 * smooth);
  return poseAt({ x, s, h, lean: 8 + 14 * comp, hipF: lerp(28, 48, comp), kneeF: lerp(38, 88, comp), hipB: lerp(6, 40, comp), kneeB: lerp(58, 86, comp), armF: lerp(165, 40, comp), armB: lerp(150, 20, comp) });
}
function walkPose(t, x, s) { const ph = t * Math.PI * 2 * .8; return poseAt({ x, s, lean: 22, hipF: 8 + 22 * Math.sin(ph), kneeF: 10 + 40 * Math.max(0, Math.cos(ph - .3)), hipB: 8 - 22 * Math.sin(ph), kneeB: 10 + 40 * Math.max(0, Math.cos(ph + Math.PI - .3)), armF: 18, armB: -8 }); }
function court(ctx) { ctx.fillStyle = '#1a1410'; ctx.fillRect(0, GROUND, W, H - GROUND); ctx.strokeStyle = 'rgba(240,200,140,.25)'; ctx.lineWidth = 2; for (let k = 0; k < 20; k++) { ctx.beginPath(); ctx.moveTo(k * 90, GROUND); ctx.lineTo(k * 90 - 160, H); ctx.stroke(); } ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.beginPath(); ctx.moveTo(0, GROUND); ctx.lineTo(W, GROUND); ctx.stroke(); }

/* ---------- intro ---------- */
function introDraw(ctx, t) {
  const s = T0(); s.t = t; s.gold = .4; tendonField(ctx, s); ctx.fillStyle = 'rgba(6,8,13,.8)'; ctx.fillRect(0, 0, W, H);
  const a = seg(t, .2, 1.2);
  bigText(ctx, 'PEAK WELLNESS SPORTS CHIROPRACTIC  ·  STAFF EDUCATION', 800, 240, 19, a, { font: F.mono, weight: 500, color: COL.accent });
  bigText(ctx, 'BUILT TO BE LOADED', 800, 360, 128, a);
  bigText(ctx, 'Tendinopathy, loading, and why exercise works', 800, 426, 34, seg(t, .8, 1.8), { font: F.body, weight: 500, color: '#c9d1de' });
  const ka = seg(t, 1.8, 2.8);
  const keys = [[TC.gold, 'Healthy collagen'], [TC.dull, 'Disorganized collagen'], [TC.pain, 'Pain signal'], [TC.sens, 'Sensitized nerve'], [TC.blue, 'Pain inhibition']];
  ctx.save(); ctx.globalAlpha *= ka; ctx.font = `500 19px ${F.body}`;
  let tot = 0; const ws = keys.map(k => { const w = 30 + ctx.measureText(k[1]).width; tot += w + 34; return w; }); let x = 800 - (tot - 34) / 2;
  keys.forEach((k, i) => { ctx.fillStyle = k[0]; ctx.beginPath(); ctx.arc(x + 9, 520, 9, 0, 7); ctx.fill(); ctx.fillStyle = '#c9d1de'; ctx.fillText(k[1], x + 26, 527); x += ws[i] + 34; });
  ctx.restore();
}

/* ---------- 1: the athlete and the problem ---------- */
function sc1(ctx, t, d, L) {
  const b1 = btOf(L, 1), b2 = btOf(L, 2), b3 = btOf(L, 3);
  bg(ctx, '#171a26', '#06080d');
  if (t < b1 + .6) {
    ctx.save(); ctx.globalAlpha *= 1 - seg(t, b1, b1 + .6); court(ctx);
    const u = (t * .55) % 3.6, o = jumpPose(u, 760, .6); const p = jumper(ctx, { ...o, ball: u < 1.6, bx: 140, by: -440 - u * 60, pain: 0 });
    const pp = seg(u, 2.4, 2.5) * (1 - seg(u, 2.6, 3.4));
    if (pp > 0) { ring(ctx, p[0], p[1], 10 + 50 * seg(u, 2.4, 3.2), TC.pain, pp, 4); const g = ctx.createRadialGradient(p[0], p[1], 2, p[0], p[1], 60); g.addColorStop(0, `rgba(255,59,71,${pp})`); g.addColorStop(1, 'rgba(255,59,71,0)'); ctx.fillStyle = g; ctx.fillRect(p[0] - 70, p[1] - 70, 140, 140); }
    bigText(ctx, 'SLOW MOTION', 1520, 150, 16, .8, { font: F.mono, weight: 600, color: COL.dim, align: 'right' });
    ctx.restore();
  }
  const ka = seg(t, b1, b1 + .6) * (1 - seg(t, b2 + 2.5, b2 + 3.1));
  if (ka > 0) { ctx.save(); ctx.globalAlpha *= ka; const k = kneeSide(ctx, 760, 430, 1.05, { t, pain: 1 }); ctx.restore(); callout(ctx, 'Patellar tendon, just below the kneecap', 1000, 300, k.tendon[0] + 20, k.tendon[1], ka); }
  const wa = seg(t, b2 + 2.5, b2 + 3.1);
  if (wa > 0) { ctx.save(); ctx.globalAlpha *= wa; court(ctx); const u = t - b2 - 2.5; const o = walkPose(u, 420 + u * 70, .7); jumper(ctx, { ...o, pain: .7 + .3 * Math.sin(t * 4) }); ctx.restore(); onScreen(ctx, 'Tendon pain. Common. Frustrating. Misunderstood.', seg(t, b3, b3 + .6)); }
}

/* ---------- 2: what a healthy tendon is ---------- */
function sc2(ctx, t, d, L) {
  const b1 = btOf(L, 1), b2 = btOf(L, 2), b3 = btOf(L, 3);
  const x = seg(t, 3, 4.4);
  if (x < 1) { bg(ctx, '#171a26', '#06080d'); const k = eio(seg(t, .3, 4.4)), z = 1 + 4 * k; ctx.save(); ctx.translate(800, 450); ctx.scale(z, z); ctx.translate(-lerp(800, 857, k), -lerp(450, 485, k)); kneeSide(ctx, 760, 430, 1.05, { t }); ctx.restore(); }
  if (x > 0) {
    ctx.save(); ctx.globalAlpha *= x; const s = T0(); s.t = t;
    s.stretch = t > b2 ? Math.max(0, Math.sin((t - b2) * 2.2)) * win(t, b2, b3 + 1, .5) : 0;
    tendonField(ctx, s);
    callout(ctx, 'Collagen fibers, all lined up', 150, 150, 600, TZ.cy - 54, seg(t, 4.6, 5.2));
    callout(ctx, 'Muscle', 120, 640, 150, TZ.cy + 60, seg(t, b1, b1 + .6), { color: 'rgba(201,80,95,.95)' });
    callout(ctx, 'Bone', 1500, 640, 1450, TZ.cy + 80, seg(t, b1 + .8, b1 + 1.4), { align: 'right' });
    callout(ctx, 'Stretches and springs back', 1060, 150, 1100, TZ.cy - 110, win(t, b2, b3 + .2), { color: 'rgba(227,180,80,.95)' });
    const c = TCELLS[6]; callout(ctx, 'Tendon cells maintain and rebuild', 560, 700, c.x, TZ.cy + 27, seg(t, b3, b3 + .6), { color: 'rgba(201,141,90,.95)' });
    ctx.restore();
  }
}

/* ---------- 3: built to be loaded ---------- */
function sc3(ctx, t, d, L) {
  const b1 = btOf(L, 1), b2 = btOf(L, 2), b3 = btOf(L, 3);
  const s = T0(); s.t = t; s.sense = seg(t, .5, 1.5); s.stretch = .6 * Math.max(0, Math.sin(t * 2)); s.repair = seg(t, b1, b2 + 2); s.thick = 1 + .06 * seg(t, b1 + 1, b2 + 3);
  tendonField(ctx, s);
  callout(ctx, 'Cells sense the pull', 150, 150, TCELLS[3].x, TZ.cy - 27, win(t, .6, b1 + 1));
  callout(ctx, 'New collagen slots in: thicker, stiffer', 150, 150, TZ.cx - 40, TZ.cy, seg(t, b1 + 1, b1 + 1.6), { color: 'rgba(255,214,110,.95)' });
  const ca = seg(t, b2, b2 + .6); capLoad(ctx, lerp(.85, 1.05, seg(t, b2, d)), .65, ca);
  onScreen(ctx, 'Capacity above load equals no problem.', seg(t, b3, b3 + .6), 132);
}

/* ---------- 4: what goes wrong ---------- */
function sc4(ctx, t, d, L) {
  const b1 = btOf(L, 1), b2 = btOf(L, 2), b3 = btOf(L, 3), b4 = btOf(L, 4);
  bg(ctx);
  const X0 = 470, X1 = 1540, Y1 = 370, wk = 12, bw = (X1 - X0) / wk;
  const vals = [.45, .5, .48, .52, .5, .55, .52, .55, .95, 1.1, 1.3, 1.2];
  const labs = { 8: 'New season', 9: 'Extra jump sessions', 10: 'Tournament weekend' };
  ctx.font = `600 14px ${F.mono}`; ctx.fillStyle = COL.dim; ctx.fillText('WEEKLY TRAINING LOAD', X0, Y1 + 24);
  vals.forEach((v, i) => { const a = seg(t, i * (b1 / 12), i * (b1 / 12) + .4); if (a <= 0) return; const hh = 140 * v * eo(a); ctx.fillStyle = i >= 8 ? '#ff6b70' : 'rgba(227,180,80,.8)'; rr(ctx, X0 + i * bw + 8, Y1 - hh, bw - 16, hh, 6); ctx.fill(); if (labs[i]) { ctx.save(); ctx.globalAlpha *= a; ctx.font = `600 13px ${F.body}`; ctx.fillStyle = COL.text; ctx.textAlign = 'center'; wrap(ctx, labs[i], bw - 6).forEach((l, k) => ctx.fillText(l, X0 + i * bw + bw / 2, Y1 + 20 + k * 15)); ctx.restore(); } });
  ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.beginPath(); ctx.moveTo(X0, Y1); ctx.lineTo(X1, Y1); ctx.stroke();
  const s = T0(); s.t = t; const r = seg(t, b2, b3); s.crowd = r; s.pg = r; s.swell = r; s.wavy = .6 * r; s.sense = .3;
  tendonIn(ctx, s, 430, 400, 1130, 370, .62, 800, 430);
  capLoad(ctx, .85, lerp(.55, 1.25, eo(seg(t, b1 - .6, b1 + .4))), seg(t, .5, 1));
  callout(ctx, 'Proteoglycans pull in water', 470, 764, 800, 600, win(t, b2 + .5, b4 + 2), { color: 'rgba(90,184,255,.95)' });
  callout(ctx, 'Cells crowd and swell', 1100, 764, 860, 640, win(t, b2 + 1.5, b4 + 2), { color: 'rgba(201,141,90,.95)' });
  onScreen(ctx, 'Overload, not inflammation.', seg(t, b3, b3 + .6), 132);
}

/* ---------- 5: the continuum model ---------- */
function stageState(m, t) {
  const s = T0(); s.t = t;
  const r = 1 - seg(m, .33, .6), dr = seg(m, .25, .5) * (1 - seg(m, .75, .95) * .3), dg = seg(m, .66, .9);
  s.swell = .7 * r + .4 * dr; s.pg = r + .7 * dr - .4 * dg; s.crowd = r + dr - dg; s.wavy = .5 * r + .7 * dr;
  s.disorg = dr + dg; s.vessels = dr * (1 - .3 * dg); s.nerves = .8 * dr * (1 - .3 * dg); s.degen = dg; s.pg = clamp(s.pg); s.crowd = clamp(s.crowd); s.disorg = clamp(s.disorg);
  return s;
}
function sc5(ctx, t, d, L) {
  const b = i => btOf(L, i);
  bg(ctx);
  let m = 0; if (t < b(1)) m = 0; else if (t < b(2)) m = .17 * seg(t, b(1), b(1) + 1); else if (t < b(3)) m = lerp(.17, .5, eio(seg(t, b(2), b(2) + 2))); else if (t < b(4)) m = lerp(.5, .83, eio(seg(t, b(3), b(3) + 2))); else m = lerp(.83, .25, eio(seg(t, b(4), b(4) + 2)));
  tendonIn(ctx, stageState(m, t), 160, 170, 1280, 360, .7, 800, 430);
  const X0 = 160, X1 = 1440, y = 600, zw = (X1 - X0) / 3;
  [['REACTIVE', '#5ab8ff'], ['DISREPAIR', '#e0a040'], ['DEGENERATIVE', '#8a7a62']].forEach(([l, c], i) => { ctx.fillStyle = rgba(c, .3); rr(ctx, X0 + i * zw + 3, y - 22, zw - 6, 44, 8); ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 1.5; ctx.stroke(); bigText(ctx, l, X0 + i * zw + zw / 2, y + 8, 22, 1, { font: F.mono, weight: 700, color: COL.text }); });
  const mx = X0 + m * (X1 - X0); ctx.fillStyle = COL.accent; ctx.shadowColor = COL.accent; ctx.shadowBlur = 16; ctx.beginPath(); ctx.moveTo(mx, y - 30); ctx.lineTo(mx - 12, y - 50); ctx.lineTo(mx + 12, y - 50); ctx.fill(); ctx.shadowBlur = 0;
  const aa = seg(t, b(4), b(4) + .6);
  if (aa > 0) { ctx.save(); ctx.globalAlpha *= aa; ctx.strokeStyle = TC.ok; ctx.fillStyle = TC.ok; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(X0 + 30, y + 52); ctx.lineTo(X0 + 2 * zw - 30, y + 52); ctx.stroke(); for (const [ax, dd] of [[X0 + 30, -1], [X0 + 2 * zw - 30, 1]]) { ctx.beginPath(); ctx.moveTo(ax + dd * 14, y + 52); ctx.lineTo(ax, y + 42); ctx.lineTo(ax, y + 62); ctx.fill(); }
    ctx.strokeStyle = COL.dim; ctx.setLineDash([8, 8]); ctx.beginPath(); ctx.moveTo(X0 + 2 * zw + 80, y + 52); ctx.lineTo(X0 + 3 * zw - 80, y + 52); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
    bigText(ctx, 'CAN ADAPT', X0 + zw, y + 84, 15, aa, { font: F.mono, weight: 700, color: TC.ok }); bigText(ctx, 'LIMITED ABILITY TO REVERSE', X0 + 2.5 * zw, y + 84, 15, aa, { font: F.mono, weight: 700, color: COL.dim }); }
  noteTag(ctx, 'A model, not a diagnosis. Imaging cannot always tell us which stage a tendon is in.', 400, 728, seg(t, b(5), b(5) + .6));
  noteTag(ctx, 'Cook & Purdam 2009 · revisited 2016', 1200, 150, seg(t, .4, 1), COL.dim);
  onScreen(ctx, 'Reactive and disrepair can adapt. Degenerative has limited ability to reverse.', seg(t, b(4) + .4, b(4) + 1) * (1 - seg(t, b(5) - .3, b(5) + .3)), 132);
}

/* ---------- 6: pain does not equal damage ---------- */
function ultrasound(ctx, x, y, w, h, messy, t) {
  ctx.save(); rr(ctx, x, y, w, h, 10); ctx.fillStyle = '#050505'; ctx.fill(); ctx.clip();
  const r = R(messy ? 21 : 22);
  for (let i = 0; i < 900; i++) { const g = r.r(20, 90); ctx.fillStyle = `rgb(${g},${g},${g})`; ctx.fillRect(x + r.r(0, w), y + r.r(0, h), 2, 2); }
  const cy = y + h / 2, th = messy ? 110 : 70;
  for (let k = 0; k < 16; k++) {
    const yy = cy - th / 2 + k * th / 16; ctx.strokeStyle = `rgba(230,230,230,${.55 + .3 * r.f()})`; ctx.lineWidth = 2; ctx.beginPath();
    for (let xx = x; xx < x + w; xx += 6) { const inZ = messy && Math.abs(xx - (x + w / 2)) < w * .22; const gap = inZ && r.f() < .45; const py = yy + (inZ ? Math.sin(xx * .3 + k) * 5 : 0); gap ? ctx.moveTo(xx, py) : ctx.lineTo(xx, py); }
    ctx.stroke();
  }
  if (messy) { ctx.fillStyle = 'rgba(0,0,0,.65)'; ellipse(ctx, x + w / 2, cy, w * .16, th * .32); ctx.fill(); }
  ctx.restore();
}
function sc6(ctx, t, d, L) {
  const b = i => btOf(L, i);
  bg(ctx);
  const xa = 1 - seg(t, b(3) - .3, b(3) + .5);
  if (xa > 0) {
    ctx.save(); ctx.globalAlpha *= xa;
    ultrasound(ctx, 90, 200, 520, 300, true, t); ultrasound(ctx, 830, 200, 520, 300, false, t);
    bigText(ctx, 'Looks messy', 350, 550, 26, seg(t, b(1), b(1) + .6), { font: F.body, weight: 600 }); bigText(ctx, 'Looks fairly normal', 1090, 550, 26, seg(t, b(1), b(1) + .6), { font: F.body, weight: 600 });
    painMeter(ctx, 2, 680, 240, 230, seg(t, b(2), b(2) + .6)); painMeter(ctx, 8, 1420, 240, 230, seg(t, b(2) + .6, b(2) + 1.2));
    noteTag(ctx, 'ILLUSTRATIVE', 90, 630, seg(t, .5, 1)); ctx.restore();
  }
  const xb = seg(t, b(3) - .3, b(3) + .5);
  if (xb > 0) {
    ctx.save(); ctx.globalAlpha *= xb;
    const k = kneeSide(ctx, 300, 560, .55, { t });
    const sn = seg(t, b(3), b(4) + 1);
    const r = R(3); for (let i = 0; i < 6; i++) { const an = r.r(-1, 2.5), px = k.tendon[0] + Math.cos(an) * 50, py = k.tendon[1] + Math.sin(an) * 50, p = .5 + .5 * Math.sin(t * 4 + i); ctx.save(); ctx.strokeStyle = TC.sens; ctx.shadowColor = TC.sens; ctx.shadowBlur = 16 * sn * p; ctx.lineWidth = 3; ctx.globalAlpha *= sn; ctx.beginPath(); ctx.moveTo(k.tendon[0], k.tendon[1]); ctx.lineTo(px, py); ctx.lineTo(px + 10, py - 8); ctx.stroke(); ctx.restore(); }
    // spinal cord and brain
    ctx.fillStyle = 'rgba(160,170,200,.25)'; rr(ctx, 870, 300, 60, 420, 30); ctx.fill(); ctx.strokeStyle = 'rgba(200,210,230,.4)'; ctx.stroke();
    brainIcon(ctx, 900, 210, .9, 0);
    const p0 = [k.tendon[0], k.tendon[1]], p1 = [640, 640], p2 = [900, 600];
    ctx.strokeStyle = 'rgba(255,154,46,.5)'; ctx.lineWidth = 3; qpath(ctx, p0, p1, p2, 1); ctx.stroke();
    const vol = lerp(.35, .95, seg(t, b(4), b(4) + 2));
    for (let i = 0; i < 5; i++) { const f = (t * .45 + i / 5) % 1; let pt, rad; if (f < .5) { pt = qpt(p0, p1, p2, f * 2); rad = 5; } else { const g = (f - .5) * 2; pt = [900, lerp(600, 270, g)]; rad = 5 + 7 * vol * g; } dot(ctx, pt[0], pt[1], rad, TC.pain, 1, 14); }
    ring(ctx, 900, 600, 34 + 8 * Math.sin(t * 6), TC.sens, .8 * sn, 3);
    dial(ctx, 1190, 230, 44, vol, 'PAIN VOLUME', TC.pain, seg(t, b(4), b(4) + .6));
    painMeter(ctx, lerp(3, 8, seg(t, b(4), b(4) + 2)), 1450, 260, 260, seg(t, b(3), b(3) + .6));
    callout(ctx, 'Sensitized nerve endings', 120, 360, k.tendon[0] + 30, k.tendon[1] - 30, seg(t, b(4), b(4) + .6), { color: 'rgba(255,154,46,.95)' });
    callout(ctx, 'Spinal cord amplifies', 1000, 640, 930, 600, seg(t, b(4) + 1, b(4) + 1.6), { color: 'rgba(255,154,46,.95)' });
    ctx.restore();
    onScreen(ctx, 'Pain is an output of the nervous system, not a direct readout of tissue damage.', seg(t, b(3) + .5, b(3) + 1.1) * (1 - seg(t, b(4) - .3, b(4) + .3)) + seg(t, b(5), b(5) + .6), 132);
  }
}

/* ---------- 7: why rest alone does not fix it ---------- */
function calendarFlip(ctx, wk, x = 1290) { counter(ctx, 'WEEK ' + wk, x); }
function sc7(ctx, t, d, L) {
  const b = i => btOf(L, i);
  bg(ctx, '#171a26', '#06080d');
  const back = seg(t, b(3), b(3) + .6);
  if (back < 1) { ctx.save(); ctx.globalAlpha *= 1 - back; court(ctx); couch(ctx, 700, GROUND, .9); ctx.restore(); }
  if (back > 0) { ctx.save(); ctx.globalAlpha *= back; court(ctx); const u = ((t - b(3)) * .6) % 3.6; const o = jumpPose(u, 760, .58); const p = jumper(ctx, { ...o, pain: 0 }); if (u > 2.4) { const pp = 1 - seg(u, 2.4, 3.4); ring(ctx, p[0], p[1], 10 + 50 * seg(u, 2.4, 3.2), TC.pain, pp, 4); const g = ctx.createRadialGradient(p[0], p[1], 2, p[0], p[1], 60); g.addColorStop(0, `rgba(255,59,71,${pp})`); g.addColorStop(1, 'rgba(255,59,71,0)'); ctx.fillStyle = g; ctx.fillRect(p[0] - 70, p[1] - 70, 140, 140); } ctx.restore(); }
  const pain = back > 0 ? lerp(1, 7, seg(t, b(3) + .5, b(3) + 2)) : lerp(7, 1, seg(t, b(1), b(2)));
  painMeter(ctx, pain, 1480, 250, 280);
  if (t > b(1) && t < b(3) + .4) calendarFlip(ctx, Math.max(1, Math.round(1 + 5 * seg(t, b(1), b(3)))));
  const cap = lerp(.85, .62, seg(t, b(2), b(2) + 3)); const load = back > 0 ? lerp(.2, 1, seg(t, b(3) + .3, b(3) + 1.3)) : .2;
  capLoad(ctx, cap, load, 1);
  callout(ctx, 'Capacity sags while resting', 420, 610, 300, 672, win(t, b(2), b(3) + 1), { color: 'rgba(227,180,80,.95)' });
  onScreen(ctx, 'Rest lowers the symptoms. It also lowers capacity.', seg(t, b(2) + 1, b(2) + 1.6), 132);
}

/* ---------- 8: what the research says ---------- */
function exIcon(ctx, kind, x, y, t) {
  ctx.save(); ctx.fillStyle = 'rgba(255,255,255,.04)'; rr(ctx, x - 130, y - 150, 260, 250, 14); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.stroke(); ctx.restore();
  const ph = (Math.sin(t * 1.4) + 1) / 2;
  if (kind === 'iso') seatedExt(ctx, x - 10, y + 10, .32, 60, { lock: true });
  if (kind === 'ecc') { squatter(ctx, x - 20, y + 70, .3, .2 + .6 * ((t * .25) % 1)); arrowV(ctx, x + 90, y - 60, 1); }
  if (kind === 'hsr') squatter(ctx, x - 20, y + 70, .3, .2 + .6 * ph, { bar: true });
  if (kind === 'con') { squatter(ctx, x - 20, y + 70, .3, .8 - .6 * ((t * .25) % 1)); arrowV(ctx, x + 90, y - 60, -1); }
}
function arrowV(ctx, x, y, dir) { ctx.save(); ctx.strokeStyle = COL.accent; ctx.fillStyle = COL.accent; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y - dir * 40); ctx.lineTo(x, y + dir * 30); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x, y + dir * 44); ctx.lineTo(x - 10, y + dir * 26); ctx.lineTo(x + 10, y + dir * 26); ctx.fill(); ctx.restore(); }
function sc8(ctx, t, d, L) {
  const b = i => btOf(L, i);
  bg(ctx);
  const pa = 1 - seg(t, b(1) + 2, b(1) + 2.8);
  if (pa > 0) {
    ctx.save(); ctx.globalAlpha *= pa;
    ['Systematic review', 'Meta-analysis', 'Network meta-analysis'].forEach((l, i) => { const a = eo(seg(t, i * .5, i * .5 + 1)); ctx.save(); ctx.translate(800 + (i - 1) * 250 * a, 400); ctx.rotate((i - 1) * .12 * a); ctx.fillStyle = '#e9edf2'; rr(ctx, -150, -190, 300, 380, 10); ctx.fill(); ctx.fillStyle = '#1b2438'; ctx.font = `700 22px ${F.display}`; ctx.textAlign = 'center'; ctx.fillText(l.toUpperCase(), 0, -140); ctx.fillStyle = 'rgba(27,36,56,.25)'; for (let k = 0; k < 10; k++) ctx.fillRect(-110, -100 + k * 26, 220 - (k % 3) * 40, 8); ctx.restore(); });
    ctx.restore();
  }
  const ba = seg(t, b(1), b(1) + .6);
  if (ba > 0) { ctx.save(); ctx.globalAlpha *= ba; ctx.fillStyle = 'rgba(242,184,75,.14)'; rr(ctx, 260, 150, 1080, 74, 14); ctx.fill(); ctx.strokeStyle = COL.accent; ctx.lineWidth = 2; ctx.stroke(); bigText(ctx, 'STRUCTURED TENDON LOADING IS THE CORNERSTONE OF REHAB', 800, 200, 36, 1); ctx.restore(); }
  const ia = seg(t, b(2), b(2) + .8);
  if (ia > 0) {
    ctx.save(); ctx.globalAlpha *= ia;
    const xs = [250, 610, 970, 1330]; const kinds = [['iso', 'Isometric hold'], ['ecc', 'Eccentric lowering'], ['hsr', 'Heavy slow resistance'], ['con', 'Concentric lifting']];
    kinds.forEach(([k, l], i) => { exIcon(ctx, k, xs[i], 430, t); bigText(ctx, l, xs[i], 560, 21, 1, { font: F.body, weight: 600 }); if (i < 3) bigText(ctx, '=', (xs[i] + xs[i + 1]) / 2, 450, 60, 1, { color: COL.accent }); });
    ctx.restore();
    noteTag(ctx, 'No single loading type has been shown to be clearly superior.', 520, 620, seg(t, b(2) + 1, b(2) + 1.6));
  }
  noteTag(ctx, 'Maetz et al., 2023 · Achilles tendinopathy meta-analysis', 120, 680, seg(t, b(3), b(3) + .6), COL.dim);
  noteTag(ctx, 'Patellar tendinopathy network meta-analysis, 2026: none superior to HSR', 120, 726, seg(t, b(5), b(5) + .6), COL.dim);
  noteTag(ctx, 'Certainty: low to moderate', 1180, 726, seg(t, b(6), b(6) + .6), '#ff9aa4');
}

/* ---------- 9: how loading works inside the tendon ---------- */
function sc9(ctx, t, d, L) {
  const b = i => btOf(L, i);
  const rep = (1 - Math.cos(t * Math.PI / 2.5)) / 2;
  const prog = eio(seg(t, b(1), d - 1));
  const s = T0(); s.t = t; s.disorg = .75 * (1 - prog * .2); s.pg = .4 * (1 - prog); s.crowd = .5 * (1 - prog); s.wavy = .5 * (1 - prog);
  s.repair = prog; s.thick = 1 + .1 * prog; s.stretch = .7 * rep; s.sense = .3 + .7 * rep;
  tendonField(ctx, s);
  ctx.save(); ctx.fillStyle = 'rgba(8,11,18,.9)'; rr(ctx, 40, 110, 300, 300, 12); ctx.fill(); ctx.beginPath(); rr(ctx, 40, 110, 300, 300, 12); ctx.clip(); squatter(ctx, 160, 390, .3, .15 + .65 * rep, { bar: true, glow: 'gold' }); ctx.restore();
  bigText(ctx, 'SLOW, HEAVY, CONTROLLED', 190, 400, 13, 1, { font: F.mono, weight: 700, color: COL.accent });
  if (t > b(1)) counter(ctx, 'WEEK ' + Math.max(1, Math.round(1 + 11 * prog)));
  dial(ctx, 1260, 660, 36, .3 + .6 * prog, 'STIFFNESS', TC.gold, seg(t, b(1), b(1) + .6));
  capLoad(ctx, lerp(.7, 1.12, prog), .9, seg(t, b(1), b(1) + .6));
  callout(ctx, 'Cells sense tension and build', 420, 150, TCELLS[8].x, TZ.cy - 27, win(t, .5, b(1) + 1));
  callout(ctx, 'New collagen aligns along the line of pull', 470, 764, TZ.cx, TZ.cy + 30, win(t, b(1) + 1, b(3)), { color: 'rgba(255,214,110,.95)' });
  onScreen(ctx, 'Tendon adaptation is slow. Weeks to months.', seg(t, b(3), b(3) + .6), 140);
}

/* ---------- 10: the fast pain relief ---------- */
function sc10(ctx, t, d, L) {
  const b = i => btOf(L, i);
  bg(ctx);
  ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(800, 120); ctx.lineTo(800, 770); ctx.stroke();
  bigText(ctx, 'TENDON: WEEKS', 410, 150, 26, 1, { color: TC.gold }); bigText(ctx, 'NERVOUS SYSTEM: MINUTES', 1190, 150, 26, 1, { color: TC.blue });
  const s = T0(); s.t = t; const pr = seg(t, 0, d) * .35; s.disorg = .7; s.repair = pr; s.pg = .3;
  tendonIn(ctx, s, 40, 190, 740, 380, .46, 800, 430);
  bigText(ctx, 'WEEK ' + Math.max(1, Math.round(1 + 3 * seg(t, 0, d))), 410, 620, 30, 1, { font: F.mono, weight: 700, color: TC.gold });
  const mins = Math.round(45 * seg(t, b(2), b(3) + 3));
  clockFace(ctx, 920, 280, 64, mins / 60, mins + ' min', 'after one session', TC.blue);
  seatedExt(ctx, 920, 640, .48, 60, { lock: true });
  const relief = seg(t, b(2) + .5, b(2) + 4);
  painMeter(ctx, lerp(6, 2, relief), 1500, 330, 260);
  brainIcon(ctx, 1200, 270, .75, seg(t, b(2), b(3) + 1));
  dial(ctx, 1340, 400, 38, lerp(.8, .3, seg(t, b(3), b(3) + 2.5)), 'INHIBITION', TC.blue, seg(t, b(3) - .5, b(3)));
  const oa = seg(t, b(4), b(4) + .6);
  if (oa > 0) { const r = R(4); for (let i = 0; i < 26; i++) { const f = (t * .3 + r.f()) % 1; dot(ctx, 1200 + r.r(-60, 60), 330 + f * 260, 3, TC.blue, oa * (1 - f), 10); } bigText(ctx, 'endogenous opioids · serotonin', 1300, 600, 16, oa, { font: F.mono, weight: 600, color: TC.blue }); }
  onScreen(ctx, 'Pain relief within minutes.', seg(t, b(2), b(2) + .6), 140);
  noteTag(ctx, 'ONE STUDY, NOT A GUARANTEE · Rio et al., 2015: ≥45 min relief', 840, 726, seg(t, b(2) + .8, b(2) + 1.4), '#ff9aa4');
}

/* ---------- 11: two clocks ---------- */
function sc11(ctx, t, d, L) {
  const b = i => btOf(L, i);
  bg(ctx, '#151a26', '#06080d');
  const a1 = seg(t, b(1), b(1) + .6), a2 = seg(t, b(1) + 3, b(1) + 3.6);
  ctx.save(); ctx.globalAlpha *= Math.max(a1, seg(t, 0, .6)); clockFace(ctx, 400, 320, 110, (t * .5) % 1, 'Nervous system', 'minutes to hours', TC.blue); ctx.restore();
  ctx.save(); ctx.globalAlpha *= Math.max(a2, seg(t, .3, .9)); clockFace(ctx, 1200, 320, 110, (t * .02) % 1, 'Tendon tissue', 'weeks to months', TC.gold); ctx.restore();
  const ja = seg(t, b(2), b(2) + .8);
  if (ja > 0) {
    ctx.save(); ctx.globalAlpha *= ja;
    for (const [x0, c] of [[400, TC.blue], [1200, TC.gold]]) { ctx.strokeStyle = c; ctx.lineWidth = 4; ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.moveTo(x0, 540); ctx.quadraticCurveTo((x0 + 800) / 2, 640, 800 + (x0 < 800 ? -80 : 80), 640); ctx.stroke(); ctx.setLineDash([]); }
    const u = (t * .55) % 3.6, o = jumpPose(u, 800, .38, 1); o.y = Math.min(o.y, 760 - 0) - 10; const p = jumper(ctx, { ...o, goldK: .6, ground: 770 }); checkIcon(ctx, p[0] + 34, p[1] - 10, 1);
    ctx.restore();
  }
  onScreen(ctx, 'Fast relief. Slow rebuild. Both matter.', seg(t, b(4), b(4) + .6), 140);
}

/* ---------- 12: the honest caveats ---------- */
function sc12(ctx, t, d, L) {
  const b = i => btOf(L, i);
  bg(ctx);
  ctx.fillStyle = '#e9edf2'; rr(ctx, 420, 150, 1060, 540, 14); ctx.fill(); ctx.strokeStyle = '#9aa5b8'; ctx.lineWidth = 6; ctx.stroke();
  drawRunner(ctx, poseAt({ x: 250, s: .6, lean: 2, hipF: 4, kneeF: 4, hipB: -4, kneeB: 6, armF: 60, armB: -10, ground: 760 }));
  const items = [['Evidence certainty is low to moderate.', b(1)], ['Exact loading type matters less than progressive, consistent loading.', b(1) + 3.5], ['Metabolic health can affect how well a tendon responds.', b(2)], ['Early reactive and long-standing degenerative tendons may need different approaches.', b(3)]];
  items.forEach(([txt, t0], i) => { const a = seg(t, t0, t0 + .6); if (a <= 0) return; const y = 230 + i * 118; cautionIcon(ctx, 480, y, a); ctx.save(); ctx.globalAlpha *= a; ctx.font = `600 28px ${F.body}`; ctx.fillStyle = '#1b2438'; wrap(ctx, txt, 880).forEach((l, k) => ctx.fillText(l, 520, y + 10 + k * 34)); ctx.restore(); });
  noteTag(ctx, 'Metabolic factors: J Clin Med systematic review, 2025', 420, 726, seg(t, b(2) + 1, b(2) + 1.6), COL.dim);
}

/* ---------- 13: in the clinic ---------- */
function sc13(ctx, t, d, L) {
  const b = i => btOf(L, i);
  bg(ctx, '#151a26', '#06080d');
  ctx.fillStyle = '#121824'; ctx.fillRect(0, 700, W, 200);
  const fa = 1 - seg(t, b(7) - .2, b(7) + .4);
  if (fa > 0) {
    ctx.save(); ctx.globalAlpha *= fa;
    drawRunner(ctx, poseAt({ x: 150, s: .5, lean: 4, hipF: 4, kneeF: 4, hipB: -4, kneeB: 6, armF: 75, armB: -5, ground: 700 }));
    squatter(ctx, 340, 700, .5, .15 + .65 * (1 - Math.cos(t * Math.PI / 2.5)) / 2, { bar: true, glow: 'gold' });
    const list = ['Load the tendon, do not just rest it.', 'Progress gradually as capacity improves.', 'Use pain as a guide, not a stop sign.', 'Be patient: tissue adapts over weeks and months.', 'Address the whole athlete: sleep, nutrition, metabolic health.', 'Match the dose to how irritable the tendon is.'];
    ctx.fillStyle = 'rgba(8,11,18,.9)'; rr(ctx, 700, 140, 860, 560, 14); ctx.fill();
    list.forEach((l, i) => { const a = seg(t, b(i + 1), b(i + 1) + .5); if (a <= 0) return; const y = 200 + i * 86; checkIcon(ctx, 740, y, a); ctx.save(); ctx.globalAlpha *= a; ctx.font = `600 25px ${F.body}`; ctx.fillStyle = COL.text; wrap(ctx, l, 740).forEach((s2, k) => ctx.fillText(s2, 772, y + 9 + k * 30)); ctx.restore(); });
    ctx.restore();
  }
  const ea = seg(t, b(7), b(7) + .6);
  if (ea > 0) {
    ctx.save(); ctx.globalAlpha *= ea;
    ctx.font = `600 30px ${F.body}`; ctx.fillStyle = COL.dim; ctx.textAlign = 'center'; ctx.fillText('Not "breaking up scar tissue." Not "releasing" something.', 800, 270);
    const sw = ctx.measureText('Not "breaking up scar tissue." Not "releasing" something.').width; ctx.strokeStyle = '#ff6b76'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(800 - sw / 2, 260); ctx.lineTo(800 + sw / 2, 260); ctx.stroke(); ctx.restore();
    const ba = seg(t, b(8), b(8) + .8);
    bigText(ctx, 'WE ARE BUILDING CAPACITY,', 800, 420, 72, ba); bigText(ctx, 'AND CALMING THE SYSTEM', 800, 510, 72, ba, { color: TC.blue }); bigText(ctx, 'THAT IS AMPLIFYING THE PAIN.', 800, 600, 72, ba, { color: TC.blue });
  }
}

/* ---------- 14: closing ---------- */
function sc14(ctx, t, d, L) {
  const b = i => btOf(L, i);
  bg(ctx, '#171a26', '#06080d'); court(ctx);
  const u = (t * .6) % 3.6, o = jumpPose(u, 560, .6, 1); jumper(ctx, { ...o, goldK: .9, ball: u < 1.6, bx: 140, by: -440 - u * 60 });
  ctx.save(); ctx.fillStyle = 'rgba(8,11,18,.9)'; rr(ctx, 900, 170, 640, 300, 14); ctx.fill(); ctx.beginPath(); rr(ctx, 900, 170, 640, 300, 14); ctx.clip();
  const s = T0(); s.t = t; s.gold = 1; s.thick = 1.1; tendonIn(ctx, s, 900, 170, 640, 300, .4, 800, 430); ctx.restore();
  capLoad(ctx, 1.3, .9, 1, 1180, 490);
  const ea = seg(t, b(2), b(2) + .8);
  if (ea > 0) { ctx.save(); ctx.globalAlpha *= ea; ctx.fillStyle = 'rgba(6,8,13,.78)'; ctx.fillRect(0, 0, W, H); ctx.restore(); bigText(ctx, 'LOAD IT. BUILD IT. TRUST IT.', 800, 430, 100, ea, { color: COL.accent }); bigText(ctx, 'PEAK WELLNESS', 800, 640, 40, seg(t, b(2) + 1, b(2) + 1.8), { weight: 800 }); bigText(ctx, 'SPORTS CHIROPRACTIC', 800, 676, 18, seg(t, b(2) + 1, b(2) + 1.8), { font: F.mono, weight: 600, color: COL.dim }); }
}
const SRC = [
  'Exercise Loading Strategies for Patellar Tendinopathy: systematic review and meta-analysis, 2026',
  'Maetz et al., 2023. Orthopaedic Journal of Sports Medicine. Loading protocols for midportion Achilles tendinopathy',
  'Comparative effectiveness of exercise for patellar tendinopathy: network meta-analysis. BMC Sports Sci Med Rehabil, 2026',
  'Human tendon adaptation to mechanical loading: systematic review and meta-analysis. Sports Medicine Open',
  'Cook & Purdam, 2009. British Journal of Sports Medicine. Is tendon pathology a continuum?',
  'Cook, Rio, Purdam & Docking, 2016. British Journal of Sports Medicine. Revisiting the continuum model',
  'Rio et al., 2015. British Journal of Sports Medicine. Isometric exercise induces analgesia in patellar tendinopathy',
  'Beyond Mechanical Load: metabolic factors in sports tendinopathy. Journal of Clinical Medicine, 2025',
  'The efficacy of eccentric exercise for Achilles tendinopathy: systematic review and meta-analysis, 2026'
];
function srcDraw(ctx, t) {
  bg(ctx); bigText(ctx, 'SOURCES BEHIND THIS SCRIPT', 800, 150, 40, seg(t, 0, .6));
  ctx.save(); ctx.globalAlpha *= seg(t, .4, 1.2); ctx.font = `500 22px ${F.body}`; ctx.fillStyle = '#c9d1de';
  SRC.forEach((r, i) => ctx.fillText('•  ' + r, 130, 230 + i * 56)); ctx.restore();
}

/* ---------- scene list ---------- */
const SCENES = [
  { num: 'INTRO', title: '', shots: [{ d: 8, draw: introDraw, noHeader: true, card: true, voice: [{ t: 0, text: 'Built to be loaded. What is happening inside a painful tendon, and why loading works.' }] }] },
  { num: 'SCENE 01', title: 'The Athlete and the Problem', shots: [S(sc1, ['Tendon pain is one of the most common overuse problems we see in athletes.', 'It shows up at the knee, the Achilles, the shoulder, the elbow.', 'It hurts when you load it, it gets better with rest, and then it comes right back.', 'So what is actually going on in there, and why does exercise fix it?'], { lead: 1.5, tail: 2.5 })] },
  { num: 'SCENE 02', title: 'What a Healthy Tendon Is', shots: [S(sc2, ['A healthy tendon is like a thick, strong rope made of collagen fibers, all lined up in the same direction.', 'It connects muscle to bone, and its job is to store and release energy, like a spring.', 'Every time you jump, sprint, or cut, the tendon stretches and snaps back.', 'Between those fibers are tendon cells that constantly maintain and rebuild the tissue.'], { tail: 2 })] },
  { num: 'SCENE 03', title: 'Built to Be Loaded', shots: [S(sc3, ['Here is the key idea. Tendon cells respond to mechanical load.', 'When you load a tendon in a progressive way, the cells sense the force and build more collagen, and over time the tendon gets stronger and stiffer.', 'Think of it as two numbers. How much load the tendon is asked to handle, and how much load it has the capacity to handle.', 'As long as capacity stays above load, the tendon is fine.'], { tail: 2 })] },
  { num: 'SCENE 04', title: 'What Goes Wrong', shots: [S(sc4, ['Now picture a sudden spike in load. A new season, more jumping, a tournament weekend.', 'Load jumps above capacity.', 'The tendon cells react by producing large molecules that pull in water, and the tendon thickens.', 'Notice what this is. The classic model describes this early stage as a non-inflammatory reaction to overload, not a classic infection-style inflammation.', 'The tendon is not broken. It is reacting.'], { tail: 2 })] },
  { num: 'SCENE 05', title: 'The Continuum Model', shots: [S(sc5, ['Researchers Cook and Purdam proposed a continuum model to explain the different stages of tendon pathology.', 'First, the reactive stage, where the tendon thickens in response to overload.', 'Second, a disrepair stage, where the structure becomes more disorganized and the body tries to remodel.', 'And third, a degenerative stage, where parts of the tendon have changed in a way that is much harder to reverse.', 'The early stages have a lot of capacity to recover.', 'And the model has been revisited and refined since, partly because our imaging is not good enough to perfectly test it in humans.', 'So treat it as a useful map, not a perfect one.'], { tail: 2 })] },
  { num: 'SCENE 06', title: 'Why It Hurts', shots: [S(sc6, ['Here is something that surprises a lot of people.', 'What a tendon looks like on imaging does not line up neatly with how much it hurts.', 'Plenty of people have messy-looking tendons with no pain, and some people have a painful tendon that looks fairly normal.', 'Pain is not a direct meter reading from the tissue. It is an output produced by the nervous system, and that system can be sensitized.', 'Nerves around the tendon become more reactive, and the spinal cord and brain can turn the volume up.', 'That is why we cannot just treat the picture. We have to treat the person.'], { tail: 2 })] },
  { num: 'SCENE 07', title: 'Why Rest Alone Does Not Fix It', shots: [S(sc7, ['This is why rest alone so often fails.', 'Rest calms the symptoms, because you stop poking the sensitive tendon.', 'But it does nothing to rebuild capacity, and it can actually let capacity slip.', 'So the athlete comes back, load goes right back above capacity, and the pain returns.', 'The tendon does not need to be protected forever. It needs to be loaded in a smart, progressive way.'], { tail: 2 })] },
  { num: 'SCENE 08', title: 'What the Research Says', shots: [S(sc8, ['So what does the evidence say?', 'Across systematic reviews and meta-analyses, structured tendon loading exercise remains central to rehabilitation.', 'But here is the part that surprises people. When researchers compare isometrics, eccentrics, heavy slow resistance, and other loading styles head to head, no single one comes out clearly on top.', 'A 2023 meta-analysis of Achilles tendinopathy concluded that regardless of the protocol, heavy slow resistance, eccentric, concentric, or isometric, tendon loading remains an effective and recommended intervention.', 'They all follow a similar pattern, which is to gradually increase the load to improve load tolerance.', 'A recent patellar tendon network meta-analysis found that no intervention demonstrated statistical superiority over heavy slow resistance training.', 'And the certainty of the evidence is still low to moderate, so we should be humble about the details.'], { tail: 2 })] },
  { num: 'SCENE 09', title: 'How Loading Works Inside the Tendon', shots: [S(sc9, ['Inside the tendon, controlled mechanical tension is the signal that tells tendon cells to build.', 'Studies of tendon adaptation to loading show that increased chronic loading leads to structural and mechanical changes, such as a stiffer and thicker tendon.', 'Heavy slow resistance work, for example, is thought to increase tendon stiffness and cross-sectional area by applying controlled mechanical tension.', 'But this is slow. Tendons adapt over weeks and months, not days.', 'That is why we keep telling athletes to stay patient and consistent.'], { tail: 2.5 })] },
  { num: 'SCENE 10', title: 'The Fast Pain Relief', shots: [S(sc10, ['But if tendon rebuilding takes weeks, why do some athletes feel better right after a session?', 'Because there is a second, much faster mechanism, and it is in the nervous system.', 'One study of patellar tendinopathy found that a single bout of isometric contractions reduced tendon pain immediately, for at least 45 minutes afterward, and increased strength.', 'Importantly, the drop in pain was paralleled by a reduction in cortical inhibition, which tells us the brain\'s motor control and pain systems were responding, not just the tendon.', 'That fits the broader picture that exercise engages the body\'s own pain inhibition system, including endogenous opioids and serotonin.'], { tail: 2 })] },
  { num: 'SCENE 11', title: 'Two Clocks Running at Once', shots: [S(sc11, ['So there are two clocks running at the same time.', 'A fast clock in the nervous system that can turn pain down within minutes or hours, and a slow clock in the tendon tissue that rebuilds capacity over weeks and months.', 'The fast clock is what makes loading tolerable and keeps the athlete training.', 'The slow clock is what actually makes the tendon more resilient.', 'Good rehab uses both.'], { tail: 4 })] },
  { num: 'SCENE 12', title: 'The Honest Caveats', shots: [S(sc12, ['Let us be honest about what we do not know.', 'The certainty of the evidence is generally low to moderate, so we should not pretend there is one perfect protocol.', 'Metabolic health appears to matter too. A recent systematic review found that conditions like metabolic syndrome significantly impair outcomes from standard rehab protocols, and some of the proposed reasons involve changes to collagen quality in the tendon.', 'And the continuum model suggests that an irritable, early reactive tendon may need a different dose than a long-standing degenerative one.', 'So the plan has to fit the athlete and the stage of the tendon.'], { tail: 2 })] },
  { num: 'SCENE 13', title: 'What We Do in the Clinic', shots: [S(sc13, ['So here is how we use this.', 'We load the tendon instead of just resting it.', 'We progress gradually as capacity improves.', 'We use symptoms as feedback, not as an automatic stop sign.', 'We set the expectation that tissue change takes weeks to months, even if the nervous system gives us quicker relief along the way.', 'We look at the whole athlete, not just the tendon.', 'And we match the dose to how irritable the tendon is.', 'We do not claim we are breaking up scar tissue or releasing something.', 'We are building capacity, and we are calming the system that is amplifying the pain.'], { tail: 4 })] },
  { num: 'SCENE 14', title: 'Closing', shots: [S(sc14, ['Tendons are not fragile, and they are not broken.', 'They are adaptive tissue that needs the right load, at the right dose, over enough time.', 'Load it, build it, and trust it.'], { tail: 5 }), { d: 9, draw: srcDraw, noHeader: true, card: true, voice: [{ t: .5, text: 'The sources behind this script are listed on screen.' }] }] }
];

/* ---------- timeline ---------- */
SCENES[0].title = 'Title Card'; SCENES.forEach((sc, i) => { sc.when = i === 0 ? 'Intro' : ''; });
let TOTAL = 0;
for (const sc of SCENES) { sc.start = TOTAL; let st = 0; for (const sh of sc.shots) { sh.start = st; st += sh.d; } sc.dur = st; TOTAL += st; }
function locate(T) {
  T = clamp(T, 0, TOTAL - .001);
  for (const sc of SCENES) if (T < sc.start + sc.dur) { const lt = T - sc.start; for (let i = 0; i < sc.shots.length; i++) { const sh = sc.shots[i]; if (lt < sh.start + sh.d) return { sc, sh, i, lt, st: lt - sh.start }; } }
  const sc = SCENES[SCENES.length - 1], i = sc.shots.length - 1; return { sc, sh: sc.shots[i], i, lt: sc.dur, st: sc.shots[i].d };
}
function renderFilm(ctx, T, mode = 'sci') { const L = locate(T); ctx.save(); L.sh.draw(ctx, L.st, L.sh.d, L); ctx.restore(); ctx.save(); chrome(ctx, L, mode, T); ctx.restore(); return L; }
