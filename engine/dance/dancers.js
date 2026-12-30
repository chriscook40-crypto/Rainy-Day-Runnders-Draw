import { MOVE, SIZE, blend, joints, place } from './moves.js';
export function createDancers(stage, R) {
  const { T, S, M, glow, mesh } = stage, Y = new T.Vector3(0, 1, 0), a3 = new T.Vector3(), b3 = new T.Vector3(), sat = v => Math.min(1, Math.max(0, v)), ez = k => k * k * (3 - 2 * k);
  const LOOK = [['#ffc21a', '#1b1d3a', '#8d5524', '#1a1010', 1], ['#ff2e88', '#20214a', '#f1c27d', '#5a2d14', 2], ['#18d6c4', '#2a1f4d', '#c68642', '#17110e', 3], ['#a45cff', '#17233f', '#e0ac69', '#b8742a', 3], ['#ff6a2b', '#1c1c30', '#5c3a21', '#0f0b0a', 2]];
  const team = LOOK.map(([top, leg, skin, hair, style], i) => {
    const g = new T.Group(); S.add(g); const mt = M(top, { roughness: .34, emissive: top, emissiveIntensity: .12 }), ml = M(leg, { roughness: .55 }), ms = M(skin, { roughness: .6 }), mh = M(hair, { roughness: .7 }), shoe = M('#f6f6ff', { roughness: .4 });
    const cap = (r, l, m) => mesh(new T.CapsuleGeometry(r, l, 8, 18), m, 0, 0, 0, g), ball = (r, m) => mesh(new T.SphereGeometry(r, 24, 18), m, 0, 0, 0, g);
    const body = new T.Group(); g.add(body);
    const pr = [[0, -.08], [.13, -.07], [.155, .04], [.135, .2], [.165, .38], [.185, .47], [.13, .54], [.05, .58], [0, .58]].map(p => new T.Vector2(...p));
    const tor = mesh(new T.LatheGeometry(new T.SplineCurve(pr).getPoints(28).map(p => new T.Vector2(Math.max(0, p.x), p.y)), 28), mt, 0, 0, 0, body); tor.scale.z = .7; tor.castShadow = true;
    const belt = mesh(new T.TorusGeometry(.15, .022, 10, 28), glow(top, 1.3), 0, .02, 0, body); belt.rotation.x = Math.PI / 2; belt.scale.y = .72;
    const head = new T.Group(); g.add(head); mesh(new T.SphereGeometry(.125, 30, 24), ms, 0, 0, 0, head).scale.set(.92, 1.08, .96); mesh(new T.CylinderGeometry(.05, .055, .14, 14), ms, 0, -.15, -.01, head);
    mesh(new T.SphereGeometry(.137, 28, 18, 0, 6.3, 0, 1.45), mh, 0, .02, -.022, head).rotation.x = -.32; if (style === 2) for (let k = 0; k < 6; k++) mesh(new T.SphereGeometry(.075, 16, 12), mh, Math.sin(k - 2.5) * .1, -.05 - .035 * (k % 3), -.075 - .02 * (k % 2), head); if (style === 3) mesh(new T.SphereGeometry(.075, 18, 14), mh, 0, .15, -.06, head);
    for (const s of [-1, 1]) mesh(new T.SphereGeometry(.014, 10, 8), M('#15101a'), s * .043, .015, .117, head); const sm = mesh(new T.TorusGeometry(.036, .008, 8, 18, 2.4), M('#7a1f2e'), 0, -.036, .111, head); sm.rotation.z = Math.PI + .37;
    if (style === 1) { for (const s of [-1, 1]) mesh(new T.TorusGeometry(.037, .009, 8, 22), glow('#ffd84a', 1.5), s * .045, .016, .122, head); } else { const hat = mesh(new T.ConeGeometry(.065, .17, 20), glow(top, .8), .03, .2 + (style === 3 ? .06 : 0), 0, head); hat.rotation.z = -.16; mesh(new T.SphereGeometry(.024, 12, 10), glow('#ffffff', 1.4), .044, .29 + (style === 3 ? .06 : 0), 0, head); }
    const arm = ['l', 'r'].map(k => [k, cap(.05, SIZE.up, mt), cap(.041, SIZE.fore, ms), ball(.052, ms), cap(.074, SIZE.thigh, ml), cap(.056, SIZE.shin, ml), mesh(new T.CapsuleGeometry(.052, .13, 6, 14).rotateX(Math.PI / 2), shoe, 0, 0, 0, g), ball(.07, mt)]);
    return { g, body, head, arm };
  });
  const seg = (m, a, b) => { a3.set(...a); b3.set(...b); m.position.addVectors(a3, b3).multiplyScalar(.5); m.quaternion.setFromUnitVectors(Y, b3.sub(a3).normalize()); };
  const at = (s, i, b) => { const u = b - s.from, m = MOVE[s.move], v = s.slow && !m.late && !['SPIN', 'CONGA', 'SWAP'].includes(s.move) ? u / 2 : u; return [m.f(v, i), place(s.move, i, u)]; };
  const idle = { move: 'GROOVE', from: 0, slow: false };
  return b => { // b = beat number
    const n = R.slots.findIndex(s => b >= s.from && b < s.to), cur = n < 0 ? idle : R.slots[n], nxt = R.slots.find(s => s.from > b && s.from - b < .7), before = n > 0 && R.slots[n - 1].to === cur.from ? R.slots[n - 1] : idle, end = n < 0 && b > 8 ? [...R.slots].reverse().find(s => s.to <= b) : null;
    team.forEach((d, i) => {
      const bb = b + [0, .03, -.02, .05, .02][i]; let [q, pos] = at(cur, i, Math.min(bb, cur.to ? cur.to - .001 : 1e9));
      if (end) q = blend(at(end, i, end.to - .001)[0], q, ez(sat((b - end.to) / 1.2)));
      if (nxt) q = blend(q, at(nxt, i, nxt.from)[0], ez(sat(1 - (nxt.from - b) / .7)));
      const from = cur !== idle ? before : end ?? idle, since = b - (cur === idle ? end?.to ?? 0 : cur.from), k = ez(sat(since / 1.8)); if (k < 1) { const o = from === idle ? place('GROOVE', i, 0) : place(from.move, i, 15.99); let dy = pos[2] - o[2]; pos = [o[0] + (pos[0] - o[0]) * k, o[1] + (pos[1] - o[1]) * k, o[2] + dy * k]; if (Math.hypot(pos[0] - o[0], pos[1] - o[1]) > .03 && k < .98) q = { ...q, lf: [q.lf[0], Math.abs(Math.sin(b * Math.PI)) * .08, q.lf[2]], rf: [q.rf[0], Math.abs(Math.cos(b * Math.PI)) * .08, q.rf[2]] }; }
      const j = joints(q); d.g.position.set(pos[0], 0, pos[1]); d.g.rotation.y = pos[2] + q.yaw;
      seg(d.body, j.hip, j.sh); d.body.position.set(...j.hip); d.head.position.set(...j.head); d.head.rotation.set(.04 * Math.sin(b * Math.PI * 2), -.4 * q.yaw * (Math.abs(q.yaw) < 1 ? 1 : 0), -q.tilt * 1.6);
      for (const [s, up, fo, hand, th, shn, ft, shd] of d.arm) { const l = j[s]; seg(up, l.S, l.e); seg(fo, l.e, l.hand); hand.position.set(...l.hand); seg(th, l.H, l.kn); seg(shn, l.kn, l.foot); ft.position.set(l.foot[0], l.foot[1] - .035, l.foot[2] + .055); shd.position.set(...l.S); }
    });
  };
}
