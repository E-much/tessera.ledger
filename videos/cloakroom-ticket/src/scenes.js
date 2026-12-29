// One function per scene: (stage, local seconds t, cue sheet e, scene length D) -> pose everything, return the lens.
import TL from './timeline.json' with {type: 'json'};
const {PI, sin, cos, exp, abs} = Math; const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k;
const out = (x) => 1 - Math.pow(1 - cl(x), 4), inn = (x) => Math.pow(cl(x), 3), io = (x) => { x = cl(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }, back = (x) => { x = cl(x); return 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2); };
const put = (o, x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => { o.visible = true; o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.setScalar(s); return o; };
const lerpA = (a, b, k) => a.map((v, i) => mix(v, b[i], k)), pose = (o, p) => put(o, ...p);
const keys = (t, ks) => { if (t <= ks[0][0]) return ks[0][1]; for (let i = 1; i < ks.length; i++) if (t <= ks[i][0]) return lerpA(ks[i - 1][1], ks[i][1], io((t - ks[i - 1][0]) / (ks[i][0] - ks[i - 1][0]))); return ks[ks.length - 1][1]; };
const cam = (S, k, t = 0, shake = 0) => { const d = [sin(t * .43) * .16, sin(t * .37 + 1) * .1], q = shake * .22; S.look(k[0] + d[0] + sin(t * 91) * q, k[1] + d[1] + cos(t * 83) * q, k[2], k[3] + sin(t * 77) * q * .7, k[4] + cos(t * 97) * q * .7, k[5], k[6]); };
const hit = (t, at, len = .45) => (t < at ? 0 : exp(-(t - at) / len * 4)); // decaying knock after an impact
const fall = (t, at, h = 9, len = .42) => { const k = (t - at) / len; if (k < 0) return null; if (k < 1) return h * (1 - k * k); const b = (k - 1) / .55; return b < 1 ? .28 * 4 * b * (1 - b) : 0; };
const sway = (S, t, a = .012) => S.bags.forEach(({b, hg}, i) => { b.rotation.z = sin(t * 1.3 + i * 1.7) * a; hg.rotation.z = b.rotation.z; });
const leave = (S, i, t, at) => { const {b, hg} = S.bags[i], k = (t - at) / .75; hg.rotation.z = t > at ? sin((t - at) * 7) * .22 * exp(-(t - at) * 1.6) : hg.rotation.z; if (k <= 0) return; if (k >= 1) { b.visible = false; return; } const e = inn(k) * .75 + k * .25; b.position.x -= 26 * e; b.position.z += 1.6 * out(k * 3); b.position.y += .25 * sin(PI * cl(k * 2)); b.rotation.z = -.55 * out(k * 2); b.rotation.y += .5 * k; };
const CAM = {near: [-.4, 6.6, 12.2, -.9, 6.35, 6.5, 30], tick: [-1.3, 6.4, 21.5, .1, 5.6, -4, 37], sale: [1.0, 10.2, 22.5, .1, 3.55, -3, 41], clock: [1.6, 10.2, 22.5, .1, 3.0, -.8, 37]};
const TK = {front: [-.95, 6.35, 6.5, -.06, .36, .05, .92], up: [0, 8.1, .5, -.2, .2, .03, 1.25], gold: [0, 8.1, .5, -.2, PI + .2, -.03, 1.25]};
const noBags = (S) => S.bagsOn(() => false), noRail = (S) => { noBags(S); S.bags.forEach(({hg}) => { hg.visible = false; }); };

const F = {
  hook(S, t, e, D) {
    const n = back((t - e.note) / .55), z = io((t - e.zoom) / 1.9), up = out((t + .15) / 1.0);
    S.draw(S.phone.userData.scr, {note: n > 0 ? n * (1 - out((t - e.zoom + .5) / .5)) : 0, rowHot: cl((t - e.row) / .3) * (1 - cl((t - e.c0 + .3) / .4)) * (.6 + .4 * sin(t * 9))});
    const bump = hit(t, e.note, .5); put(S.phone, -.05, mix(-6, 4.5, up) + sin(t * .9) * .06 - bump * .12, 7, mix(-.7, -.1, up) + bump * .03 + .06 * z, mix(1.5, .36, up) - t * .02 * (1 - z) - .28 * z, mix(.3, .035, up) * (1 - z), .58); S.phone.userData.lamp.intensity = 6;
    const end = [[.8, 8.76, 9.2, .08, -.16, .05, .43], [-.72, 6.42, 10.6, .02, .2, -.045, .385], [.62, 5.2, 11.2, -.04, -.14, .04, .37]];
    S.qs.forEach((c, i) => { const k = back((t - e['c' + i]) / .7), a = inn((t - e.away - i * .13) / .6), q = end[i]; if (t > e['c' + i] && a < 1) put(c, q[0] * k + a * [6, -6, 6][i], mix(5, q[1], k) + a * 1.5 + sin(t * 1.1 + i * 2) * .04, mix(7.4, q[2], k) + a * 2, q[3], q[4] + (1 - k) * 2.6 + a * 1.2, q[5] + (1 - k) * .8, mix(.08, q[6], k)); });
    // push into the T-TOKEN icon (screen px 132,1168) until it fills the frame
    S.phone.updateMatrixWorld(); const u = S.phone.userData, sw = u.W - .3, sh = u.H - .3, p = S.V((132 / 1080 - .5) * sw, (.5 - 1168 / 2280) * sh, u.z).applyMatrix4(S.phone.matrixWorld), nrm = S.V(0, 0, 1).transformDirection(S.phone.matrixWorld);
    const a = [0, 5.6, 23 - t * .06, 0, 5.6, 0, 34], b = [p.x + nrm.x * 1.6, p.y + nrm.y * 1.6, p.z + nrm.z * 1.6, p.x, p.y, p.z, 34]; const zz = z * z * (3 - 2 * z); cam(S, lerpA(a, b, zz), t * (1 - zz)); return {focus: mix(12.6, S.cam.position.distanceTo(p), zz), dof: mix(1, .5, zz)}; },
  ticket(S, t, e, D) {
    const spin = out((t + .3) / 1.5); sway(S, t, .012 + .05 * hit(t, e.coats, 2)); const own = io((t - e.own + .3) / .8), c = io((t - e.contract) / 1.6);
    cam(S, keys(t, [[.35, CAM.near], [e.coats - .2, CAM.tick], [e.contract - .3, lerpA(CAM.tick, [-.2, 6.6, 18.5, .2, 6, -4, 37], .8)], [e.contract + 1.9, CAM.sale]]), t);
    const n = io((t - e.tick + .2) / .7) * (1 - own), q = lerpA(TK.front, TK.up, c); q[2] += n * 1.6; q[0] += io((t - e.coats) / .8) * -.5 * (1 - n) * (1 - own) * (1 - c); q[4] += (1 - spin) * -1.9 + sin(t * .8) * .07 + own * .12 * (1 - c); q[5] += sin(t * .6) * .015; pose(S.ticket, q);
    S.key.intensity *= 1 - .35 * own * (1 - c); if (t > e.slice - .1) { put(S.coins, 0, 0, -1.4, 0, .3, 0, .84); S.setCoins((r) => (r < .26 ? fall(t, e.slice - .1 + r * 3) : null)); }
    return {focus: mix(S.dist(S.ticket), 27, io((t - e.coats) / .6) * (1 - io((t - e.tick + .3) / .6))), dof: mix(.32, 1.1, own * (1 - c))}; },
  sale(S, t, e, D) {
    sway(S, t, .012 + .06 * hit(t, e.all, 1.6)); const B = [e.b0, e.b1, e.b2, e.b0, e.b1, e.b2, e.l0, e.l1, e.l2, e.l2, e.l2]; B.forEach((at, i) => leave(S, i, t, at));
    const tg = back((t - e.tag) / .8), up = inn((t - e.out) / .5), dn = io((t - e.down + .2) / .7) * (1 - io((t - e.out) / .6)), tz = io((t - e.tag) / 1.2) * (1 - io((t - e.out) / .7));
    const base0 = keys(t, [[e.all - 1.1, CAM.sale], [e.all + .2, [2.7, 9.6, 20.6, 2.5, 3.9, -4, 41]], [e.cash - .75, [2.9, 9.6, 20.2, 2.7, 3.9, -4, 41]], [e.cash + .15, [-1.0, 6.6, 12.4, -1.8, .1, -1.4, 41]], [e.dome - .15, [-1.3, 6.5, 11.8, -1.85, .1, -1.4, 41]], [e.dome + .75, CAM.sale]]), base = lerpA(base0, keys(t, [[e.asof - .1, [.1, 9.6, 18.9, -.5, 3.95, -3, 41]], [e.asof + 1.1, [-.5, 8.2, 11.6, -1.15, 5.1, -5.2, 41]], [e.down, [-.7, 8.2, 10.9, -1.15, 5.0, -5.2, 41]]]), tz * (1 - dn)); cam(S, lerpA(base, [0, 9.4, 18.2, -.9, 2.5, -2, 40], dn), t, hit(t, e.dome + .32, .4) * .5);
    const x = mix(0, -1.9, io(t / 1.2)); if (t < .7) pose(S.ticket, [TK.up[0], TK.up[1] + 9 * inn(t / .6), ...TK.up.slice(2)]);
    put(S.coins, x, 0, -1.4, 0, .3, 0, .84); const T = [e.b0, e.b1, e.cash - .55, e.l0, e.l1, e.l2]; S.setCoins((r) => { if (r < .26) return 0; const k = (r - .26) / .74 * 6, i = Math.floor(k); return fall(t, T[i] + .35 + (k - i) * .5); });
    const d = fall(t, e.dome, 11, .34); const lift = io((t - e.l0 + .3) / .5) * (1 - io((t - e.l2 - .35) / .4)); if (d !== null) put(S.dome, x, d + lift * 7, -1.4, 0, 0, 0, .82);
    if (t > e.tag && up < 1) put(S.tag, -1.2, 8.6 + (1 - tg) * 9 + up * 9, -5.2, 0, .1 + sin(t * 1.4) * .05, .02 + sin((t - e.tag) * 5) * .16 * exp(-(t - e.tag) * 1.3), 1.16);
    return {focus: S.dist(S.coins) + .5, dof: .25}; },
  newjob(S, t, e, D) {
    noBags(S); S.bags.forEach(({hg}, i) => { if (i > 5) hg.rotation.z = sin((t + .8) * 7) * .2 * exp(-(t + .8) * 1.6); });
    cam(S, keys(t, [[0, CAM.sale], [1.6, [.8, 10.2, 22.5, 0, 3.55, -3, 41]], [e.flip, [.5, 9.8, 20.4, 0, 4.4, -2, 41]], [e.how - .1, [.4, 9.8, 20.2, 0, 4.4, -2, 41]], [e.how + 1.2, [-1.0, 7.2, 13.6, 0, .9, -1.4, 41]], [e.share - .7, [-2.0, 7.0, 13.0, 0, .9, -1.4, 41]], [e.share + .5, [-3.0, 9.0, 20.2, 0, 4.0, -1.6, 41]], [D, CAM.clock]]), t);
    const x = mix(-1.9, 0, io(t / 1.4)); put(S.coins, x, 0, -1.4, 0, .3 + t * .02, 0, .84); put(S.dome, x, 0, -1.4, 0, 0, 0, .82);
    const s = cl((t - e.share + .5) / .8), sh = io(s) * (1 - io((t - D + .8) / .6)); S.setCoins((r, i) => (i < 15 ? sh * .95 : 0));
    const f = io((t - e.flip + .3) / .6), inn_ = back((t - .3) / .9), q = lerpA(TK.up, TK.gold, f); q[1] += (1 - inn_) * 9 + sin(t * .9) * .07; q[4] += sin(t * .7) * .06; q[6] *= 1 + .1 * sin(PI * f); if (t > .3) pose(S.ticket, q);
    return {focus: mix(S.dist(S.ticket) + .4, S.dist(S.coins) + .3, io((t - e.how) / 1) * (1 - io((t - e.share + .6) / .9))), dof: .4}; },
  clock(S, t, e, D) {
    noBags(S); const k = io(t / 1.1); cam(S, CAM.clock, t, hit(t, .62, .3) * .3); if (t < .8) pose(S.ticket, [TK.gold[0] - 7 * inn(t / .75), ...TK.gold.slice(1)]);
    const s = lerpA([0, 0, -1.4, 0, .3, 0, .84], [-2.95, 0, 1.0, 0, .5, 0, .44], k); pose(S.coins, s); const l = back((t - e.open) / .9), h = [mix(s[0], -3.7, l), l * 3.6 + sin(t) * .05 * l, s[2], 0, 0, .28 * l, .82 / .84 * s[6]]; pose(S.dome, h);
    const y = fall(t, .25, 12, .4); if (y !== null) { put(S.sign, .15, y, -2.2, -.05, -.05, 0, .9); S.board([['open', 'WAIT', 'OPEN', t - e.open], ['num', t < e.open ? '  ' : '90', '90', t < e.open ? t - e.num : t - e.num2, t < e.open ? 7 : 7], ['left', 'DAYS MAX ', 'DAYS LEFT', t - e.open]]); if (t > e.num2 && t < e.num2 + .5) S.board([['num', '89', '90', t - e.num2, 6]]); }
    const b = fall(t, 1.0, 8, .35); if (b !== null) { put(S.bell, 2.9, b, .6, 0, 0, sin((t - e.open) * 34) * .07 * hit(t, e.open, .8), .7); }
    return {focus: 23.6, dof: .5}; },
  paid(S, t, e, D) {
    noBags(S); const home = t > e.home, sw = io((t - e.home + .35) / .7), U = cl((t - e.usdc + .1) / .25), T = cl((t - e.usdt + .1) / .25), pk = t - e.pick; let hu = U * (1 - T), ht = T; if (pk > 0) { const n = Math.floor(pk / .18); hu = n >= 5 ? 1 : (n + 1) % 2; ht = 1 - hu; }
    S.draw(S.phone.userData.scr, home ? {scroll: 660, row: 1 - io((t - e.home - .35) / .55), hiU: hu, hiT: ht} : {mode: 'claim', press: cl((t - e.touch) / .15) * (1 - cl((t - e.burn - 1.2) / .3))});
    const inA = out((t + 1.3) / 1.1), spin = (home ? sw - 1 : sw) * PI * .5; const p = put(S.phone, .05 + (1 - inA) * -1, 4.45 - hit(t, e.touch, .35) * .1, 7, -.14 + sin(t * .7) * .02, -.3 + spin * .96 + .45 * io((t - e.home) / 2.5) + sin(t * .5) * .05, -.03, .62); S.phone.userData.lamp.intensity = 5;
    cam(S, keys(t, [[0, [.6, 5.8, 21, 0, 5.4, 0, 33]], [e.burn, [.4, 6.0, 20.7, 0, 5.35, 0, 33]], [e.home, [.5, 5.8, 20.6, 0, 5.5, 0, 33]], [D, [.2, 5.8, 21.6, .3, 5.45, 0, 33]]]), t);
    p.updateMatrixWorld(); const u = mix(-.12, 1.32, cl((t - e.burn) / 2.2)), w = cl((t - e.burn) / .25) * (1 - cl((t - e.burn - 2.1) / .5));
    if (t < e.burn + 2.2) { const q = S.V(0, 4.5, 1.1 + .15 * sin(t)).applyMatrix4(p.matrixWorld); put(S.ticket, q.x, q.y, q.z, -.14, PI - .2 + sin(t * .9) * .06, -.05, .66); S.ticket.userData.u.uBurn.value = t > e.burn ? u : -1;
      if (w > 0) { const yb = q.y + (u * 4.8 - 2.4) * .66; put(S.flame, q.x, yb + .55, q.z + .2, 0, -.1, .04, .66); S.flame.scale.y = .42; S.flame.material.uniforms.t.value = t; S.flame.material.uniforms.amt.value = .5 * w; put(S.fire, q.x, yb, q.z + 1.8); S.fire.intensity = 2.6 * w * (1 + .3 * sin(t * 31)); F._e = [q.x, q.z]; } }
    const ew = cl((t - e.burn) / .3) * (1 - cl((t - e.burn - 2.6) / .8)); if (ew > 0) { const q = S.V(0, 4.5, 1.2).applyMatrix4(p.matrixWorld); put(S.embers, q.x, q.y + (cl(u, 0, 1) * 4.8 - 2.4) * .66, q.z + .3, 0, 0, 0, .72); S.embers.material.uniforms.t.value = t; S.embers.material.uniforms.amt.value = ew; }
    S.key.intensity = 190 + 90 * io((t - e.home) / 1); return {focus: S.dist(S.phone) - .2, dof: 1, bloom: .9}; },
  late(S, t, e, D) {
    noRail(S); S.lamps.forEach((l) => { l.visible = t < e.slam; }); const sl = cl((t - e.slam + .3) / .3), shut = sl * sl, on = t > e.slam - .3;
    cam(S, keys(t, [[e.slam - .1, CAM.clock], [e.frame + .2, [1.0, 9.4, 23.6, -.05, 2.9, -1, 37]], [D, [.4, 9.0, 23.4, -.05, 3.2, -1, 37]]]), t, hit(t, e.slam, .6) * 1.6 + hit(t, e.frame + .34, .4) * .5);
    if (t < e.slam + .05) { S.bags.forEach(({hg}) => { hg.visible = true; }); put(S.sign, .15, 0, -2.6, -.05, -.05, 0, .9); const k = cl((t - e.c0) / (e.zero - e.c0)), v = 90 * (1 - k), n = Math.max(0, Math.ceil(v)), f = String(n).padStart(2, '0'); S.board([['open', 'OPEN', 'SHUT', t - e.zero + .05], ['left', 'DAYS LEFT', 'DAYS LEFT', 0], ['num', f, f, 0]]); if (k > 0 && k < 1) { S.sign.userData.num[1].scale.y = .35 + .65 * abs(cos(t * 60)); S.sign.userData.num[0].scale.y = v % 10 > 8.5 ? .4 : 1; }
      put(S.coins, -2.95, 0, 1.0, 0, .5, 0, .44); put(S.bell, 2.9, 0, .6, 0, 0, 0, .7);
      const gap = (e.zero - e.c0) / 3; S.banners.forEach((b, i) => { const at = e.c0 + i * gap, a = back((t - at) / .4); if (t > at) { const above = S.banners.reduce((q, _, j) => q + (j > i ? out((t - e.c0 - j * gap) / .35) : 0), 0); put(b, .35, 9.75 + (1 - a) * 6 - above * .34, 2.4 - above * 1.1, -.2, -.05, 0, .98); } }); }
    if (on) put(S.shutter, 0, mix(24, 6.75, shut) + .35 * sin(PI * cl((t - e.slam) / .22)) * (t > e.slam ? 1 : 0), -1.3, 0, 0, 0, .69);
    const land = e.frame + .34, d = fall(t, e.frame, 12, .34); S.souvenir.visible = t >= land; if (t > e.tick && t < land) { const k = out((t - e.tick) / .8); put(S.ticket, sin(t * 2.2) * .25 * (1 - io((t - e.frame + .4) / .5)), mix(12, 3.6, k), .75, -.12, PI - .1 + (1 - k) * 2, sin(t * 2.2) * .07, .81); }
    if (d !== null) { put(S.frame, 0, 3.25 + d, .3, -.12, -.1, 0, .72); }
    S.key.intensity = 330; S.rim.intensity = 60; return {focus: 21.5, dof: .4}; },
  answers(S, t, e, D) {
    S.room.visible = false; S.lamps.forEach((l) => { l.visible = false; }); noRail(S); S.key.position.set(-10, 13, 17); S.key.target.position.set(0, 0, 0); S.key.intensity = 360; put(S.table, 0, 0, 0);
    const st = [e.s0, e.s1, e.s2], sh = st.reduce((a, x) => a + hit(t, x, .35), 0), a = [0, -7.4, 21, 0, -1.6, 0, 36], z = (y) => [0, y - 6.8, 18.4, 0, y - 1.9, 0, 36]; cam(S, keys(t, [[.9, a], [e.s0 - .2, z(4.2)], [e.s0 + 1.4, z(4.0)], [e.s1 - .3, z(1.3)], [e.s1 + 3.2, z(1.1)], [e.s2 - .8, z(-1.7)], [e.s2 + 1, z(-1.7)], [e.s2 + 2.6, a]]), t, sh * .55);
    const P = [0, 1, 2].map((i) => [[-.12, .14, -.06][i], 4.3 - i * 3.0, .12, 0, 0, [.03, -.025, .02][i], .94]); P.forEach((p, i) => { const k = back((t - .1 - i * .16) / .7), q = [...p]; q[1] += (1 - k) * 14; q[2] += (1 - k) * 4; q[5] += (1 - k) * 1.4; q[2] -= .06 * hit(t, st[i], .3); pose(t >= st[i] ? S.as[i] : S.qs[i], q); });
    const rest = [3.4, -6.2, 1.2, PI / 2 - .5, 0, -.55, .62], over = (i, h) => [P[i][0], P[i][1] - .42, .14 + h, PI / 2, 0, P[i][5] + .055, .98]; const ks = [[.2, [7, -9, 6, PI / 2 - .5, 0, -.55, .62]], [e.s0 - 1.1, rest]]; st.forEach((x, i) => { const u = over(i, 3.6), v = [6.2, P[i][1] - 4.6, 2.6, PI / 2 - .5, 0, -.55, .62]; u[0] += 2.6; u[1] -= 2.2; u[3] -= .35; ks.push([x - .32, u], [x, over(i, 0)], [x + .1, over(i, 0)], [x + .65, v]); if (i < 2) ks.push([st[i + 1] - 1.0, rest]); }); ks.push([e.s2 + 1.5, [8, -9, 6, PI / 2 - .5, 0, -.55, .62]]);
    let q = keys(t, ks); for (let i = 0; i < 3; i++) if (t > st[i] - .32 && t < st[i]) q = lerpA(ks.find((k) => k[0] === st[i] - .32)[1], over(i, 0), inn((t - st[i] + .32) / .32)); pose(S.stamp, q); return {focus: S.cam.position.length() * .98, dof: .4}; },
  end(S, t, e, D) {
    const k = io((t - .2) / 1.4), s = io((t - e.slot + .3) / 1.1); cam(S, keys(t, [[0, [-1.2, 5.9, 18.5, 0, 5.9, 0, 34]], [e.card, [-.4, 5.6, 21, 0, 5.6, 0, 34]], [D, [.5, 5.7, 18.6, 0, 5.75, 0, 34]]]), t); sway(S, t);
    S.draw(S.phone.userData.scr, {rowHot: 0}); const p = put(S.phone, 0, mix(-9, -.05, out(t / 1.1)) - hit(t, e.slot + .75, .3) * .12, 7, -.3, .3 + sin(t * .5) * .05, .03, .62); S.phone.userData.lamp.intensity = 6; p.updateMatrixWorld();
    const h = S.V(.1, mix(9.6, 4.2, s) + sin(t * 1.1) * .06 * (1 - s), 0).applyMatrix4(p.matrixWorld); put(S.ticket, h.x, h.y + (1 - out(t / .9)) * 6, h.z, p.rotation.x, p.rotation.y, p.rotation.z + .06 * (1 - s), .46); if (s >= 1) S.ticket.visible = false;
    return {focus: 13.4, dof: 1.3}; },
};
export const SCENES = TL.scenes.map((s) => ({...s, D: TL.D[s.id], run: (S, t) => F[s.id](S, t, TL.ev[s.id], TL.D[s.id])}));
export const TIMELINE = TL;
