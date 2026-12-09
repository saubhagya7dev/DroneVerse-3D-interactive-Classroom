  // src/geo.js
  var geo_exports = {};
  __export(geo_exports, {
    G: () => G,
    applyMat: () => applyMat,
    bbox: () => bbox,
    bevelPlate: () => bevelPlate,
    box: () => box,
    catmull: () => catmull,
    clone: () => clone,
    cyl: () => cyl,
    earcut: () => earcut,
    extrude: () => extrude,
    fixWinding: () => fixWinding,
    lathe: () => lathe,
    merge: () => merge,
    plane: () => plane,
    plate: () => plate,
    rbox: () => rbox,
    rrectLoop: () => rrectLoop,
    shape: () => shape,
    sphere: () => sphere,
    surface: () => surface,
    torus: () => torus,
    tube: () => tube,
    tubeCyl: () => tubeCyl,
    xf: () => xf
  });
  function G() {
    return { p: [], n: [], uv: [], i: [] };
  }
  function ENode(i, x, y) {
    this.i = i;
    this.x = x;
    this.y = y;
    this.prev = null;
    this.next = null;
    this.steiner = false;
  }
  function insertNode(i, x, y, last2) {
    const p = new ENode(i, x, y);
    if (!last2) {
      p.prev = p;
      p.next = p;
    } else {
      p.next = last2.next;
      p.prev = last2;
      last2.next.prev = p;
      last2.next = p;
    }
    return p;
  }
  function removeNode(p) {
    p.next.prev = p.prev;
    p.prev.next = p.next;
  }
  function signedArea(d, s, e) {
    let sum = 0;
    for (let i = s, j = e - 2; i < e; i += 2) {
      sum += (d[j] - d[i]) * (d[i + 1] + d[j + 1]);
      j = i;
    }
    return sum;
  }
  function area(p, q, r) {
    return (q.y - p.y) * (r.x - q.x) - (q.x - p.x) * (r.y - q.y);
  }
  function equals(a, b) {
    return a.x === b.x && a.y === b.y;
  }
  function linkedList(d, s, e, cw) {
    let last2;
    if (cw === signedArea(d, s, e) > 0) for (let i = s; i < e; i += 2) last2 = insertNode(i, d[i], d[i + 1], last2);
    else for (let i = e - 2; i >= s; i -= 2) last2 = insertNode(i, d[i], d[i + 1], last2);
    if (last2 && equals(last2, last2.next)) {
      removeNode(last2);
      last2 = last2.next;
    }
    return last2;
  }
  function filterPoints(start, end) {
    if (!start) return start;
    if (!end) end = start;
    let p = start, again;
    do {
      again = false;
      if (!p.steiner && (equals(p, p.next) || area(p.prev, p, p.next) === 0)) {
        removeNode(p);
        p = end = p.prev;
        if (p === p.next) break;
        again = true;
      } else p = p.next;
    } while (again || p !== end);
    return end;
  }
  function pit(ax, ay, bx, by, cx, cy, px, py) {
    return (cx - px) * (ay - py) >= (ax - px) * (cy - py) && (ax - px) * (by - py) >= (bx - px) * (ay - py) && (bx - px) * (cy - py) >= (cx - px) * (by - py);
  }
  function isEar(ear) {
    const a = ear.prev, b = ear, c = ear.next;
    if (area(a, b, c) >= 0) return false;
    let p = c.next;
    while (p !== a) {
      if (!(p.x === a.x && p.y === a.y) && !(p.x === b.x && p.y === b.y) && !(p.x === c.x && p.y === c.y) && pit(a.x, a.y, b.x, b.y, c.x, c.y, p.x, p.y) && area(p.prev, p, p.next) >= 0) return false;
      p = p.next;
    }
    return true;
  }
  var sgn = (n) => n > 0 ? 1 : n < 0 ? -1 : 0;
  function onSeg(p, q, r) {
    return q.x <= Math.max(p.x, r.x) && q.x >= Math.min(p.x, r.x) && q.y <= Math.max(p.y, r.y) && q.y >= Math.min(p.y, r.y);
  }
  function intersects(p1, q1, p2, q2) {
    const o1 = sgn(area(p1, q1, p2)), o2 = sgn(area(p1, q1, q2)), o3 = sgn(area(p2, q2, p1)), o4 = sgn(area(p2, q2, q1));
    if (o1 !== o2 && o3 !== o4) return true;
    if (o1 === 0 && onSeg(p1, p2, q1)) return true;
    if (o2 === 0 && onSeg(p1, q2, q1)) return true;
    if (o3 === 0 && onSeg(p2, p1, q2)) return true;
    if (o4 === 0 && onSeg(p2, q1, q2)) return true;
    return false;
  }
  function locallyInside(a, b) {
    return area(a.prev, a, a.next) < 0 ? area(a, b, a.next) >= 0 && area(a, a.prev, b) >= 0 : area(a, b, a.prev) < 0 || area(a, a.next, b) < 0;
  }
  function middleInside(a, b) {
    let p = a, inside = false;
    const px = (a.x + b.x) / 2, py = (a.y + b.y) / 2;
    do {
      if (p.y > py !== p.next.y > py && p.next.y !== p.y && px < (p.next.x - p.x) * (py - p.y) / (p.next.y - p.y) + p.x) inside = !inside;
      p = p.next;
    } while (p !== a);
    return inside;
  }
  function intersectsPolygon(a, b) {
    let p = a;
    do {
      if (p.i !== a.i && p.next.i !== a.i && p.i !== b.i && p.next.i !== b.i && intersects(p, p.next, a, b)) return true;
      p = p.next;
    } while (p !== a);
    return false;
  }
  function isValidDiagonal(a, b) {
    return a.next.i !== b.i && a.prev.i !== b.i && !intersectsPolygon(a, b) && (locallyInside(a, b) && locallyInside(b, a) && middleInside(a, b) && (area(a.prev, a, b.prev) || area(a, b.prev, b)) || equals(a, b) && area(a.prev, a, a.next) > 0 && area(b.prev, b, b.next) > 0);
  }
  function splitPolygon(a, b) {
    const a2 = new ENode(a.i, a.x, a.y), b2 = new ENode(b.i, b.x, b.y), an = a.next, bp = b.prev;
    a.next = b;
    b.prev = a;
    a2.next = an;
    an.prev = a2;
    b2.next = a2;
    a2.prev = b2;
    bp.next = b2;
    b2.prev = bp;
    return b2;
  }
  function cureLocal(start, tris) {
    let p = start;
    do {
      const a = p.prev, b = p.next.next;
      if (!equals(a, b) && intersects(a, p, p.next, b) && locallyInside(a, b) && locallyInside(b, a)) {
        tris.push(a.i / 2, p.i / 2, b.i / 2);
        removeNode(p);
        removeNode(p.next);
        p = start = b;
      }
      p = p.next;
    } while (p !== start);
    return filterPoints(p);
  }
  function splitEarcut(start, tris) {
    let a = start;
    do {
      let b = a.next.next;
      while (b !== a.prev) {
        if (a.i !== b.i && isValidDiagonal(a, b)) {
          let c = splitPolygon(a, b);
          a = filterPoints(a, a.next);
          c = filterPoints(c, c.next);
          earcutLinked(a, tris, 0);
          earcutLinked(c, tris, 0);
          return;
        }
        b = b.next;
      }
      a = a.next;
    } while (a !== start);
  }
  function earcutLinked(ear, tris, pass) {
    if (!ear) return;
    let stop = ear, guard = 0;
    while (ear.prev !== ear.next && guard++ < 2e5) {
      const prev = ear.prev, next = ear.next;
      if (isEar(ear)) {
        tris.push(prev.i / 2, ear.i / 2, next.i / 2);
        removeNode(ear);
        ear = next.next;
        stop = next.next;
        continue;
      }
      ear = next;
      if (ear === stop) {
        if (!pass) earcutLinked(filterPoints(ear), tris, 1);
        else if (pass === 1) earcutLinked(cureLocal(filterPoints(ear), tris), tris, 2);
        else if (pass === 2) splitEarcut(ear, tris);
        break;
      }
    }
  }
  function getLeftmost(s) {
    let p = s, l = s;
    do {
      if (p.x < l.x || p.x === l.x && p.y < l.y) l = p;
      p = p.next;
    } while (p !== s);
    return l;
  }
  function findHoleBridge(hole, outer) {
    let p = outer;
    const hx = hole.x, hy = hole.y;
    let qx = -Infinity, m;
    do {
      if (hy <= p.y && hy >= p.next.y && p.next.y !== p.y) {
        const x = p.x + (hy - p.y) * (p.next.x - p.x) / (p.next.y - p.y);
        if (x <= hx && x > qx) {
          qx = x;
          m = p.x < p.next.x ? p : p.next;
          if (x === hx) return m;
        }
      }
      p = p.next;
    } while (p !== outer);
    if (!m) return null;
    const stop = m, mx = m.x, my = m.y;
    let tanMin = Infinity;
    p = m;
    do {
      if (hx >= p.x && p.x >= mx && hx !== p.x && pit(hy < my ? hx : qx, hy, mx, my, hy < my ? qx : hx, hy, p.x, p.y)) {
        const tan = Math.abs(hy - p.y) / (hx - p.x);
        if (locallyInside(p, hole) && (tan < tanMin || tan === tanMin && (p.x > m.x || p.x === m.x && area(m.prev, m, p.prev) < 0 && area(p.next, m, m.next) < 0))) {
          m = p;
          tanMin = tan;
        }
      }
      p = p.next;
    } while (p !== stop);
    return m;
  }
  function earcut(d, holes) {
    const outerLen = holes && holes.length ? holes[0] * 2 : d.length;
    let outer = linkedList(d, 0, outerLen, true);
    const tris = [];
    if (!outer || outer.next === outer.prev) return tris;
    if (holes && holes.length) {
      const q = [];
      for (let i = 0; i < holes.length; i++) {
        const s = holes[i] * 2, e = i < holes.length - 1 ? holes[i + 1] * 2 : d.length;
        const list = linkedList(d, s, e, false);
        if (!list) continue;
        if (list === list.next) list.steiner = true;
        q.push(getLeftmost(list));
      }
      q.sort((a, b) => a.x - b.x);
      for (const h2 of q) {
        const br = findHoleBridge(h2, outer);
        if (!br) continue;
        const rev = splitPolygon(br, h2);
        filterPoints(rev, rev.next);
        outer = filterPoints(br, br.next);
      }
    }
    earcutLinked(outer, tris, 0);
    return tris;
  }
  var shape = {
    circle(cx, cy, r, seg = 24, a0 = 0) {
      const o = [];
      for (let k = 0; k < seg; k++) {
        const a = a0 + k / seg * Math.PI * 2;
        o.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
      }
      return o;
    },
    rrect(cx, cy, w, h2, r, seg = 5) {
      r = Math.min(r, w / 2, h2 / 2);
      const o = [];
      const hw = w / 2 - r, hh = h2 / 2 - r;
      const cs = [[hw, hh, 0], [-hw, hh, 1], [-hw, -hh, 2], [hw, -hh, 3]];
      for (const [x, y, q] of cs) for (let k = 0; k <= seg; k++) {
        const a = (q + k / seg) * Math.PI / 2;
        o.push([cx + x + Math.cos(a) * r, cy + y + Math.sin(a) * r]);
      }
      return o;
    },
    slot(x1, y1, x2, y2, r, seg = 8) {
      const a = Math.atan2(y2 - y1, x2 - x1);
      const o = [];
      for (let k = 0; k <= seg; k++) {
        const t = a - Math.PI / 2 + k / seg * Math.PI;
        o.push([x2 + Math.cos(t) * r, y2 + Math.sin(t) * r]);
      }
      for (let k = 0; k <= seg; k++) {
        const t = a + Math.PI / 2 + k / seg * Math.PI;
        o.push([x1 + Math.cos(t) * r, y1 + Math.sin(t) * r]);
      }
      return o;
    },
    hull(pts) {
      const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
      const lo = [], up = [];
      for (const q of p) {
        while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop();
        lo.push(q);
      }
      for (let i = p.length - 1; i >= 0; i--) {
        const q = p[i];
        while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop();
        up.push(q);
      }
      up.pop();
      lo.pop();
      return lo.concat(up);
    },
    area(c) {
      let s = 0;
      for (let i = 0; i < c.length; i++) {
        const a = c[i], b = c[(i + 1) % c.length];
        s += a[0] * b[1] - b[0] * a[1];
      }
      return s / 2;
    },
    transform(c, ox, oy, ang = 0) {
      const cs = Math.cos(ang), sn = Math.sin(ang);
      return c.map(([x, y]) => [ox + x * cs - y * sn, oy + x * sn + y * cs]);
    }
  };
  function pushV(g, p, n, uv) {
    g.p.push(p[0], p[1], p[2]);
    g.n.push(n[0], n[1], n[2]);
    g.uv.push(uv[0], uv[1]);
    return g.p.length / 3 - 1;
  }
  function applyMat(g, m) {
    const nm = new Float32Array(9);
    m4.normal3(nm, m);
    for (let k = 0; k < g.p.length; k += 3) {
      const x = g.p[k], y = g.p[k + 1], z = g.p[k + 2];
      g.p[k] = m[0] * x + m[4] * y + m[8] * z + m[12];
      g.p[k + 1] = m[1] * x + m[5] * y + m[9] * z + m[13];
      g.p[k + 2] = m[2] * x + m[6] * y + m[10] * z + m[14];
      const a = g.n[k], b = g.n[k + 1], c = g.n[k + 2];
      let nx = nm[0] * a + nm[3] * b + nm[6] * c, ny = nm[1] * a + nm[4] * b + nm[7] * c, nz = nm[2] * a + nm[5] * b + nm[8] * c;
      const l = Math.hypot(nx, ny, nz) || 1;
      g.n[k] = nx / l;
      g.n[k + 1] = ny / l;
      g.n[k + 2] = nz / l;
    }
    return g;
  }
  function xf(g, pos = [0, 0, 0], rot = [0, 0, 0], scl = [1, 1, 1]) {
    const m = m4.ident();
    m4.compose(m, pos, quat.fromEuler(rot[0], rot[1], rot[2]), scl);
    return applyMat(g, m);
  }
  function merge(list) {
    const o = G();
    for (const g of list) {
      if (!g) continue;
      const base = o.p.length / 3;
      o.p.push(...g.p);
      o.n.push(...g.n);
      o.uv.push(...g.uv);
      for (const i of g.i) o.i.push(i + base);
    }
    return o;
  }
  function clone(g) {
    return { p: g.p.slice(), n: g.n.slice(), uv: g.uv.slice(), i: g.i.slice() };
  }
  function box(w, h2, d, uvs = 0) {
    const g = G();
    const hw = w / 2, hh = h2 / 2, hd = d / 2;
    const faces = [
      [[1, 0, 0], [0, 0, -1], [0, 1, 0], d, h2, hw],
      [[-1, 0, 0], [0, 0, 1], [0, 1, 0], d, h2, hw],
      [[0, 1, 0], [1, 0, 0], [0, 0, -1], w, d, hh],
      [[0, -1, 0], [1, 0, 0], [0, 0, 1], w, d, hh],
      [[0, 0, 1], [1, 0, 0], [0, 1, 0], w, h2, hd],
      [[0, 0, -1], [-1, 0, 0], [0, 1, 0], w, h2, hd]
    ];
    for (const [n, u, v, su, sv, off] of faces) {
      const b = g.p.length / 3;
      for (const [a, c] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const p = [n[0] * off + u[0] * a * su / 2 + v[0] * c * sv / 2, n[1] * off + u[1] * a * su / 2 + v[1] * c * sv / 2, n[2] * off + u[2] * a * su / 2 + v[2] * c * sv / 2];
        pushV(g, p, n, uvs ? [(a + 1) / 2 * su * uvs, (c + 1) / 2 * sv * uvs] : [(a + 1) / 2, (c + 1) / 2]);
      }
      g.i.push(b, b + 1, b + 2, b, b + 2, b + 3);
    }
    return g;
  }
  function rbox(w, h2, d, r, rs = 3, uvs = 0) {
    r = Math.min(r, w / 2 - 1e-4, h2 / 2 - 1e-4, d / 2 - 1e-4);
    if (r <= 1e-3) return box(w, h2, d, uvs);
    const coords = (half) => {
      const c = [];
      for (let k = 0; k <= rs; k++) c.push(-half + r - r * Math.cos(k / rs * Math.PI / 2));
      for (let k = rs; k >= 0; k--) c.push(half - r + r * Math.cos(k / rs * Math.PI / 2));
      return c;
    };
    const g = G();
    const hw = w / 2, hh = h2 / 2, hd = d / 2;
    const cx = coords(hw), cy = coords(hh), cz = coords(hd);
    const faces = [[0, 1, 2, 1, cz, cy, hw], [0, -1, 2, -1, cz, cy, hw], [1, 1, 0, -1, cx, cz, hh], [1, -1, 0, 1, cx, cz, hh], [2, 1, 0, 1, cx, cy, hd], [2, -1, 0, -1, cx, cy, hd]];
    for (const [ax, s, ua, flip, cu, cv2, off] of faces) {
      const va = 3 - ax - ua;
      const b = g.p.length / 3;
      const nu = cu.length, nv = cv2.length;
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
        const p = [0, 0, 0];
        p[ax] = s * off;
        p[ua] = cu[flip > 0 ? i : nu - 1 - i];
        p[va] = cv2[j];
        const inner = [Math.max(-hw + r, Math.min(hw - r, p[0])), Math.max(-hh + r, Math.min(hh - r, p[1])), Math.max(-hd + r, Math.min(hd - r, p[2]))];
        let n = v3.sub(p, inner);
        const l = v3.len(n);
        n = l > 1e-6 ? v3.scale(n, 1 / l) : (() => {
          const t = [0, 0, 0];
          t[ax] = s;
          return t;
        })();
        const q = v3.add(inner, v3.scale(n, r));
        const uu = p[ua] + [hw, hh, hd][ua], vv = p[va] + [hw, hh, hd][va];
        pushV(g, q, n, uvs ? [uu * uvs, vv * uvs] : [uu / [w, h2, d][ua], vv / [w, h2, d][va]]);
      }
      for (let j = 0; j < nv - 1; j++) for (let i = 0; i < nu - 1; i++) {
        const a = b + j * nu + i, c = a + 1, e = a + nu, f = e + 1;
        g.i.push(a, c, f, a, f, e);
      }
    }
    fixWinding(g);
    return g;
  }
  function fixWinding(g) {
    for (let t = 0; t < g.i.length; t += 3) {
      const a = g.i[t], b = g.i[t + 1], c = g.i[t + 2];
      const pa = [g.p[a * 3], g.p[a * 3 + 1], g.p[a * 3 + 2]], pb = [g.p[b * 3], g.p[b * 3 + 1], g.p[b * 3 + 2]], pc = [g.p[c * 3], g.p[c * 3 + 1], g.p[c * 3 + 2]];
      const fn = v3.cross(v3.sub(pb, pa), v3.sub(pc, pa));
      const nn = [g.n[a * 3] + g.n[b * 3] + g.n[c * 3], g.n[a * 3 + 1] + g.n[b * 3 + 1] + g.n[c * 3 + 1], g.n[a * 3 + 2] + g.n[b * 3 + 2] + g.n[c * 3 + 2]];
      if (v3.dot(fn, nn) < 0) {
        g.i[t + 1] = c;
        g.i[t + 2] = b;
      }
    }
    return g;
  }
  function lathe(prof, seg = 32, opt = {}) {
    const { a0 = 0, a1 = Math.PI * 2, crease = 40, uvs = 0 } = opt;
    const g = G();
    const full = Math.abs(a1 - a0 - Math.PI * 2) < 1e-6;
    const cosC = Math.cos(crease * Math.PI / 180);
    const segN = [];
    const segL = [0];
    for (let k = 0; k < prof.length - 1; k++) {
      const dr = prof[k + 1][0] - prof[k][0], dy = prof[k + 1][1] - prof[k][1];
      const l = Math.hypot(dr, dy) || 1;
      segN.push([dy / l, -dr / l]);
      segL.push(segL[k] + l);
    }
    for (let k = 0; k < prof.length - 1; k++) {
      const nA = k > 0 && segN[k - 1][0] * segN[k][0] + segN[k - 1][1] * segN[k][1] > cosC ? avg2(segN[k - 1], segN[k]) : segN[k];
      const nB = k < prof.length - 2 && segN[k + 1][0] * segN[k][0] + segN[k + 1][1] * segN[k][1] > cosC ? avg2(segN[k + 1], segN[k]) : segN[k];
      const b = g.p.length / 3;
      for (let s = 0; s <= seg; s++) {
        const a = a0 + (a1 - a0) * (s / seg);
        const c = Math.cos(a), sn = Math.sin(a);
        for (const [pt, nn, L] of [[prof[k], nA, segL[k]], [prof[k + 1], nB, segL[k + 1]]]) {
          pushV(g, [pt[0] * c, pt[1], -pt[0] * sn], [nn[0] * c, nn[1], -nn[0] * sn], [s / seg, uvs ? L * uvs : L / segL[segL.length - 1]]);
        }
      }
      for (let s = 0; s < seg; s++) {
        const i = b + s * 2;
        g.i.push(i, i + 2, i + 3, i, i + 3, i + 1);
      }
    }
    fixWinding(g);
    return g;
  }
  function avg2(a, b) {
    const x = a[0] + b[0], y = a[1] + b[1];
    const l = Math.hypot(x, y) || 1;
    return [x / l, y / l];
  }
  function cyl(r, h2, seg = 32, opt = {}) {
    const rt = opt.rt ?? r;
    const caps = opt.caps ?? true;
    const prof = caps ? [[0, -h2 / 2], [r, -h2 / 2], [rt, h2 / 2], [0, h2 / 2]] : [[r, -h2 / 2], [rt, h2 / 2]];
    return lathe(prof, seg, { crease: 30, ...opt });
  }
  function tubeCyl(ro, ri, h2, seg = 32) {
    return lathe([[ri, -h2 / 2], [ro, -h2 / 2], [ro, h2 / 2], [ri, h2 / 2], [ri, -h2 / 2]], seg, { crease: 30 });
  }
  function sphere(r, seg = 24, rings = 16) {
    const prof = [];
    for (let k = 0; k <= rings; k++) {
      const a = -Math.PI / 2 + k / rings * Math.PI;
      prof.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    prof[0][0] = 0;
    prof[rings][0] = 0;
    return lathe(prof, seg, { crease: 89 });
  }
  function torus(R3, r, segR = 32, segr = 12, arc = Math.PI * 2) {
    const g = G();
    for (let j = 0; j <= segR; j++) {
      const u = j / segR * arc;
      for (let i = 0; i <= segr; i++) {
        const v = i / segr * Math.PI * 2;
        const cx = Math.cos(u) * R3, cz = -Math.sin(u) * R3;
        const n = [Math.cos(v) * Math.cos(u), Math.sin(v), -Math.cos(v) * Math.sin(u)];
        pushV(g, [cx + n[0] * r, n[1] * r, cz + n[2] * r], n, [j / segR, i / segr]);
      }
    }
    for (let j = 0; j < segR; j++) for (let i = 0; i < segr; i++) {
      const a = j * (segr + 1) + i, b = a + segr + 1;
      g.i.push(a, b, b + 1, a, b + 1, a + 1);
    }
    return fixWinding(g);
  }
  function extrude(outer, holes = [], depth = 1, opt = {}) {
    const { uvs = 1, crease = 35, noBottom = false } = opt;
    const cosC = Math.cos(crease * Math.PI / 180);
    if (shape.area(outer) < 0) outer = outer.slice().reverse();
    holes = holes.map((h2) => shape.area(h2) > 0 ? h2.slice().reverse() : h2);
    const flat = [];
    const hi = [];
    for (const [x, y] of outer) flat.push(x, y);
    for (const h2 of holes) {
      hi.push(flat.length / 2);
      for (const [x, y] of h2) flat.push(x, y);
    }
    const tri = earcut(flat, hi);
    const caps = G();
    const np = flat.length / 2;
    for (let k = 0; k < np; k++) pushV(caps, [flat[k * 2], flat[k * 2 + 1], depth], [0, 0, 1], [flat[k * 2] * uvs, flat[k * 2 + 1] * uvs]);
    if (!noBottom) for (let k = 0; k < np; k++) pushV(caps, [flat[k * 2], flat[k * 2 + 1], 0], [0, 0, -1], [flat[k * 2] * uvs, -flat[k * 2 + 1] * uvs]);
    for (let t = 0; t < tri.length; t += 3) {
      caps.i.push(tri[t], tri[t + 1], tri[t + 2]);
      if (!noBottom) caps.i.push(tri[t] + np, tri[t + 2] + np, tri[t + 1] + np);
    }
    fixWinding(caps);
    const sides = G();
    for (const c of [outer, ...holes]) {
      const n = c.length;
      const en = [];
      for (let k = 0; k < n; k++) {
        const a = c[k], b = c[(k + 1) % n];
        const dx = b[0] - a[0], dy = b[1] - a[1];
        const l = Math.hypot(dx, dy) || 1;
        en.push([dy / l, -dx / l, l]);
      }
      let L = 0;
      for (let k = 0; k < n; k++) {
        const a = c[k], b = c[(k + 1) % n];
        const e = en[k], ep = en[(k - 1 + n) % n], enx = en[(k + 1) % n];
        const nA = e[0] * ep[0] + e[1] * ep[1] > cosC ? avg2(e, ep) : [e[0], e[1]];
        const nB = e[0] * enx[0] + e[1] * enx[1] > cosC ? avg2(e, enx) : [e[0], e[1]];
        const base = sides.p.length / 3;
        pushV(sides, [a[0], a[1], 0], [nA[0], nA[1], 0], [L * uvs, 0]);
        pushV(sides, [b[0], b[1], 0], [nB[0], nB[1], 0], [(L + e[2]) * uvs, 0]);
        pushV(sides, [b[0], b[1], depth], [nB[0], nB[1], 0], [(L + e[2]) * uvs, depth * uvs]);
        pushV(sides, [a[0], a[1], depth], [nA[0], nA[1], 0], [L * uvs, depth * uvs]);
        sides.i.push(base, base + 1, base + 2, base, base + 2, base + 3);
        L += e[2];
      }
    }
    fixWinding(sides);
    return { caps, sides };
  }
  function plate(outer, holes, depth, opt) {
    const r = extrude(outer, holes, depth, opt);
    const m = m4.ident();
    m4.compose(m, [0, 0, 0], quat.fromEuler(-Math.PI / 2, 0, 0), [1, 1, 1]);
    applyMat(r.caps, m);
    applyMat(r.sides, m);
    return r;
  }
  function catmull(pts, nPer = 8) {
    if (pts.length < 2) return pts.slice();
    const out = [];
    const P = [pts[0], ...pts, pts[pts.length - 1]];
    for (let k = 1; k < P.length - 2; k++) {
      const p0 = P[k - 1], p1 = P[k], p2 = P[k + 1], p3 = P[k + 2];
      const n = Math.max(2, Math.ceil(nPer * Math.min(3, v3.dist(p1, p2) / 15 + 0.4)));
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1, 2].map((i) => 0.5 * (2 * p1[i] + (-p0[i] + p2[i]) * t + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * t2 + (-p0[i] + 3 * p1[i] - 3 * p2[i] + p3[i]) * t3)));
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  }
  function tube(path, r, rs = 8, opt = {}) {
    const g = G();
    const n = path.length;
    if (n < 2) return g;
    const T2 = [];
    for (let k = 0; k < n; k++) {
      const a = path[Math.max(0, k - 1)], b = path[Math.min(n - 1, k + 1)];
      T2.push(v3.norm(v3.sub(b, a)));
    }
    let N2 = Math.abs(T2[0][1]) < 0.9 ? v3.norm(v3.cross(T2[0], [0, 1, 0])) : v3.norm(v3.cross(T2[0], [1, 0, 0]));
    let L = 0;
    const flat = opt.flat;
    for (let k = 0; k < n; k++) {
      if (k > 0) {
        const ax = v3.cross(T2[k - 1], T2[k]);
        const s = v3.len(ax);
        if (s > 1e-6) {
          const q = quat.axisAngle(ax, Math.asin(Math.min(1, s)));
          N2 = rotq(q, N2);
        }
        L += v3.dist(path[k - 1], path[k]);
      }
      const B = v3.norm(v3.cross(T2[k], N2));
      N2 = v3.norm(v3.cross(B, T2[k]));
      if (flat) {
        const [w, h2] = flat;
        const corners = [[-w / 2, -h2 / 2, [0, -1]], [w / 2, -h2 / 2, [0, -1]], [w / 2, -h2 / 2, [1, 0]], [w / 2, h2 / 2, [1, 0]], [w / 2, h2 / 2, [0, 1]], [-w / 2, h2 / 2, [0, 1]], [-w / 2, h2 / 2, [-1, 0]], [-w / 2, -h2 / 2, [-1, 0]]];
        corners.forEach(([x, y, nn], i) => {
          const p = v3.add(path[k], v3.add(v3.scale(N2, x), v3.scale(B, y)));
          const nv = v3.add(v3.scale(N2, nn[0]), v3.scale(B, nn[1]));
          pushV(g, p, nv, [i / 8, L * (opt.uvs || 0.05)]);
        });
      } else {
        for (let i = 0; i <= rs; i++) {
          const a = i / rs * Math.PI * 2;
          const nv = v3.add(v3.scale(N2, Math.cos(a)), v3.scale(B, Math.sin(a)));
          pushV(g, v3.add(path[k], v3.scale(nv, r)), nv, [i / rs, L * (opt.uvs || 0.05)]);
        }
      }
    }
    const ring = flat ? 8 : rs + 1;
    for (let k = 0; k < n - 1; k++) {
      if (flat) {
        for (let i = 0; i < 8; i += 2) {
          const a = k * 8 + i, b = a + 1, c = a + 9, d = a + 8;
          g.i.push(a, b, c, a, c, d);
        }
      } else for (let i = 0; i < rs; i++) {
        const a = k * ring + i, b = a + ring;
        g.i.push(a, b, b + 1, a, b + 1, a + 1);
      }
    }
    if (opt.caps !== false && !flat) {
      for (const [k, dir] of [[0, -1], [n - 1, 1]]) {
        const c = pushV(g, path[k], v3.scale(T2[k], dir), [0.5, 0.5]);
        const base = g.p.length / 3;
        for (let i = 0; i <= rs; i++) {
          const src = k * ring + i;
          pushV(g, [g.p[src * 3], g.p[src * 3 + 1], g.p[src * 3 + 2]], v3.scale(T2[k], dir), [0, 0]);
        }
        for (let i = 0; i < rs; i++) g.i.push(c, base + i, base + i + 1);
      }
    }
    return fixWinding(g);
  }
  function rotq(q, v) {
    const [x, y, z, w] = q;
    const ix = w * v[0] + y * v[2] - z * v[1], iy = w * v[1] + z * v[0] - x * v[2], iz = w * v[2] + x * v[1] - y * v[0], iw = -x * v[0] - y * v[1] - z * v[2];
    return [ix * w + iw * -x + iy * -z - iz * -y, iy * w + iw * -y + iz * -x - ix * -z, iz * w + iw * -z + ix * -y - iy * -x];
  }
  function plane(w, h2, uvs = 0) {
    const g = G();
    for (const [a, c] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) pushV(g, [a * w / 2, 0, -c * h2 / 2], [0, 1, 0], uvs ? [(a + 1) / 2 * w * uvs, (c + 1) / 2 * h2 * uvs] : [(a + 1) / 2, (c + 1) / 2]);
    g.i.push(0, 1, 2, 0, 2, 3);
    return fixWinding(g);
  }
  function surface(f, nu, nv, closedU = false) {
    const g = G();
    const P = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(f(i / nu, j / nv));
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const p = P[j * (nu + 1) + i];
      const pu = P[j * (nu + 1) + Math.min(nu, i + 1)], pu0 = P[j * (nu + 1) + Math.max(0, i - 1)];
      const pv = P[Math.min(nv, j + 1) * (nu + 1) + i], pv0 = P[Math.max(0, j - 1) * (nu + 1) + i];
      let n = v3.norm(v3.cross(v3.sub(pu, pu0), v3.sub(pv, pv0)));
      pushV(g, p, n, [i / nu, j / nv]);
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 2, d = a + nu + 1;
      g.i.push(a, b, c, a, c, d);
    }
    return g;
  }
  function bbox(g) {
    const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
    for (let k = 0; k < g.p.length; k += 3) for (let i = 0; i < 3; i++) {
      mn[i] = Math.min(mn[i], g.p[k + i]);
      mx[i] = Math.max(mx[i], g.p[k + i]);
    }
    return [mn, mx];
  }
  function offsetContour(c, d) {
    const n = c.length;
    const out = [];
    const nrm = [];
    for (let k = 0; k < n; k++) {
      const p0 = c[(k - 1 + n) % n], p1 = c[k], p2 = c[(k + 1) % n];
      let ax = p1[0] - p0[0], ay = p1[1] - p0[1];
      let la = Math.hypot(ax, ay) || 1;
      ax /= la;
      ay /= la;
      let bx = p2[0] - p1[0], by = p2[1] - p1[1];
      let lb = Math.hypot(bx, by) || 1;
      bx /= lb;
      by /= lb;
      const n1 = [ay, -ax], n2 = [by, -bx];
      let nx = n1[0] + n2[0], ny = n1[1] + n2[1];
      const l = Math.hypot(nx, ny) || 1;
      nx /= l;
      ny /= l;
      const s = Math.min(2, 1 / Math.max(0.35, nx * n1[0] + ny * n1[1]));
      out.push([p1[0] - nx * d * s, p1[1] - ny * d * s]);
      nrm.push([nx, ny]);
    }
    return { pts: out, nrm };
  }
  function bevelPlate(outer, holes, t, c = 0.35, opt = {}) {
    const uvs = opt.uvs ?? 1;
    if (shape.area(outer) < 0) outer = outer.slice().reverse();
    holes = holes.map((h2) => shape.area(h2) > 0 ? h2.slice().reverse() : h2);
    const contours = [outer, ...holes];
    const off = contours.map((ct) => offsetContour(ct, c));
    const caps = G();
    const flat = [];
    const hi = [];
    off.forEach((o, ci) => {
      if (ci > 0) hi.push(flat.length / 2);
      for (const [x, y] of o.pts) flat.push(x, y);
    });
    const tri = earcut(flat, hi);
    const np = flat.length / 2;
    for (let k = 0; k < np; k++) pushV(caps, [flat[k * 2], t, -flat[k * 2 + 1]], [0, 1, 0], [flat[k * 2] * uvs, flat[k * 2 + 1] * uvs]);
    for (let k = 0; k < np; k++) pushV(caps, [flat[k * 2], 0, -flat[k * 2 + 1]], [0, -1, 0], [flat[k * 2] * uvs, -flat[k * 2 + 1] * uvs]);
    for (let k = 0; k < tri.length; k += 3) {
      caps.i.push(tri[k], tri[k + 1], tri[k + 2]);
      caps.i.push(tri[k] + np, tri[k + 2] + np, tri[k + 1] + np);
    }
    fixWinding(caps);
    const sides = G();
    const k45 = Math.SQRT1_2;
    contours.forEach((ct, ci) => {
      const o = off[ci];
      const n = ct.length;
      let L = 0;
      const lv = [[o.pts, 0, -1], [ct, c, 0], [ct, t - c, 0], [o.pts, t, 1]];
      for (let k = 0; k < n; k++) {
        const k2 = (k + 1) % n;
        const seg = Math.hypot(ct[k2][0] - ct[k][0], ct[k2][1] - ct[k][1]);
        for (let b = 0; b < 3; b++) {
          const A = lv[b], B = lv[b + 1];
          const base = sides.p.length / 3;
          const ny = b === 0 ? -k45 : b === 2 ? k45 : 0;
          const nh = b === 1 ? 1 : k45;
          for (const [kk, LL] of [[k, L], [k2, L + seg]]) {
            const nn = o.nrm[kk];
            const N2 = [nn[0] * nh, ny, -nn[1] * nh];
            pushV(sides, [A[0][kk][0], A[1], -A[0][kk][1]], N2, [LL * uvs, A[1] * uvs]);
            pushV(sides, [B[0][kk][0], B[1], -B[0][kk][1]], N2, [LL * uvs, B[1] * uvs]);
          }
          sides.i.push(base, base + 2, base + 3, base, base + 3, base + 1);
        }
        L += seg;
      }
    });
    fixWinding(sides);
    return { caps, sides };
  }
  function rrectLoop(w, h2, r, seg = 4) {
    const pts = [];
    const hw = w / 2 - r, hh = h2 / 2 - r;
    for (const [cx, cy, q] of [[hw, hh, 0], [-hw, hh, 1], [-hw, -hh, 2], [hw, -hh, 3]]) for (let k = 0; k <= seg; k++) {
      const a = (q + k / seg) * Math.PI / 2;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, 0]);
    }
    pts.push(pts[0].slice());
    return pts;
  }

