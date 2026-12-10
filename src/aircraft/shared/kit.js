  // src/kit.js
  var R = null;
  var MAT = {};
  var QUAL = { hi: true };
  function initKit(renderer, hi = true) {
    R = renderer;
    QUAL.hi = hi;
    const c = carbonTextures(hi ? 1024 : 512, true);
    const cmap = R.tex(c.map), cb = R.tex(c.bump), cmr = R.tex(c.mr);
    const brushed = R.tex(noiseTexture(256, 200, 60, true, 5));
    const fine = R.tex(noiseTexture(128, 220, 40, false, 9));
    Object.assign(MAT, {
      carbon: M({ color: [1, 1, 1], map: cmap, bump: cb, bumpS: 0.03, mr: cmr, rough: 1, clear: 0.3 }),
      carbonEdge: M({ color: [1, 1, 1], map: R.tex(edgeTexture()), rough: 0.75 }),
      aluBlack: M({ color: hex("#1a1b1e"), metal: 1, rough: 0.38, mr: brushed }),
      aluGun: M({ color: hex("#4a4e55"), metal: 1, rough: 0.32, mr: brushed }),
      aluRaw: M({ color: hex("#c9ccd1"), metal: 1, rough: 0.3, mr: brushed }),
      aluHeat: M({ color: hex("#2a2c30"), metal: 1, rough: 0.45 }),
      steel: M({ color: hex("#b9bcc2"), metal: 1, rough: 0.22 }),
      steelDark: M({ color: hex("#3b3d42"), metal: 1, rough: 0.35 }),
      screwBlack: M({ color: hex("#121316"), metal: 0.9, rough: 0.42 }),
      copper: M({ color: hex("#c27b45"), metal: 1, rough: 0.28, clear: 0.6 }),
      gold: M({ color: hex("#e8bd63"), metal: 1, rough: 0.24 }),
      tin: M({ color: hex("#d6d8db"), metal: 1, rough: 0.2 }),
      solder: M({ color: hex("#dfe1e4"), metal: 1, rough: 0.14 }),
      solderDull: M({ color: hex("#8d9096"), metal: 0.85, rough: 0.62 }),
      nickel: M({ color: hex("#a7abb0"), metal: 1, rough: 0.28 }),
      magnet: M({ color: hex("#9aa0a6"), metal: 1, rough: 0.3 }),
      ic: M({ color: hex("#18191b"), rough: 0.62, mr: fine }),
      icGloss: M({ color: hex("#141517"), rough: 0.35 }),
      mlcc: M({ color: hex("#b8a27a"), rough: 0.55 }),
      mlccDark: M({ color: hex("#6d5c44"), rough: 0.5 }),
      resTop: M({ color: hex("#0f0f10"), rough: 0.5 }),
      resBody: M({ color: hex("#e9e6df"), rough: 0.55 }),
      connWhite: M({ color: hex("#efe9dc"), rough: 0.55 }),
      connBeige: M({ color: hex("#e3d5b3"), rough: 0.55 }),
      plasticBlack: M({ color: hex("#141414"), rough: 0.5 }),
      plasticGrey: M({ color: hex("#5b5e63"), rough: 0.5 }),
      plasticDark: M({ color: hex("#26282b"), rough: 0.45 }),
      tpu: M({ color: hex("#161617"), rough: 0.78 }),
      rubber: M({ color: hex("#0d0d0e"), rough: 0.92 }),
      rubberGrey: M({ color: hex("#3a3b3d"), rough: 0.9 }),
      nylonWhite: M({ color: hex("#f1ede3"), rough: 0.42 }),
      xt60: M({ color: hex("#f4c300"), rough: 0.48 }),
      prop: M({ color: hex("#0e0f10"), rough: 0.5, clear: 0.08 }),
      glass: M({ color: hex("#05060a"), rough: 0.04, clear: 1, metal: 0.2 }),
      lensRing: M({ color: hex("#1b1c20"), metal: 0.8, rough: 0.3 }),
      pcbEdge: M({ color: hex("#2b2e25"), rough: 0.7 }),
      pcbGreenEdge: M({ color: hex("#2e4a2e"), rough: 0.7 }),
      table: M({ color: hex("#686d75"), rough: 0.72 }),
      tableEdge: M({ color: hex("#50555e"), rough: 0.58 }),
      tableLeg: M({ color: hex("#858a92"), metal: 0.75, rough: 0.38 }),
      heatClear: M({ color: hex("#aac8ff"), rough: 0.25, opacity: 0.45, transparent: true, side: true }),
      servoBlue: M({ color: hex("#2a62d6"), rough: 0.22, opacity: 0.82, transparent: true, side: false }),
      shadowBlob: M({ color: [0, 0, 0], unlit: true, transparent: true, depthWrite: false, map: R.tex(radial(128, [[0, "rgba(0,0,0,0.42)"], [0.5, "rgba(0,0,0,0.18)"], [1, "rgba(0,0,0,0)"]]), { repeat: false }) }),
      propBlur: M({ color: hex("#111"), unlit: true, transparent: true, depthWrite: false, side: true, map: R.tex(radial(256, [[0, "rgba(20,20,20,0)"], [0.08, "rgba(20,20,20,0.5)"], [0.25, "rgba(25,25,25,0.22)"], [0.85, "rgba(25,25,25,0.12)"], [0.97, "rgba(25,25,25,0.2)"], [1, "rgba(25,25,25,0)"]]), { repeat: false }) }),
      ledOff: M({ color: hex("#e8e8e8"), rough: 0.3, opacity: 0.9 }),
      white: M({ color: hex("#f5f5f5"), rough: 0.5 }),
      dimLine: M({ color: hex("#2b6cff"), unlit: true }),
      foam: M({ color: hex("#1c1c1c"), rough: 0.95 }),
      strap: M({ color: hex("#141416"), rough: 0.8 }),
      strapRed: M({ color: hex("#9e1b1b"), rough: 0.7 }),
      batteryWrap: M({ color: hex("#1d2024"), rough: 0.4, clear: 0.5 }),
      cellWrap: M({ color: hex("#2a4f9a"), rough: 0.32, clear: 0.5 }),
      acrylic: M({ color: hex("#ffffff"), rough: 0.05, opacity: 0.25, transparent: true, clear: 1 }),
      mat: M({ color: hex("#3c5a7a"), rough: 0.85 }),
      copperEnamel: M({ color: hex("#b8642e"), metal: 1, rough: 0.22, clear: 0.85 }),
      lamSteel: M({ color: [1, 1, 1], metal: 1, rough: 0.34, map: R.tex(lamTexture()) }),
      statorCoat: M({ color: hex("#1e2a3a"), rough: 0.45, clear: 0.4 }),
      kapton: M({ color: hex("#d58a12"), rough: 0.3, opacity: 0.82, transparent: true, clear: 0.6 }),
      fishPaper: M({ color: hex("#7a2a1c"), rough: 0.85 }),
      shrinkRed: M({ color: hex("#b3141b"), rough: 0.45, clear: 0.3 }),
      shrinkBlack: M({ color: hex("#141416"), rough: 0.45, clear: 0.3 }),
      goldPin: M({ color: hex("#e2b356"), metal: 1, rough: 0.2 }),
      hole: M({ color: hex("#050506"), rough: 0.9 }),
      weld: M({ color: hex("#5d5f63"), metal: 0.8, rough: 0.55 }),
      vtxHeat: M({ color: hex("#2f3237"), metal: 0.85, rough: 0.36, mr: brushed }),
      camBody: M({ color: hex("#141518"), metal: 0.7, rough: 0.42 }),
      ribbon: M({ color: hex("#202022"), rough: 0.55, side: true }),
      goggle: M({ color: hex("#2b2e33"), metal: 0.55, rough: 0.34, clear: 0.55 }),
      goggleDark: M({ color: hex("#18191c"), rough: 0.55 }),
      leather: M({ color: hex("#1b1b1d"), rough: 0.72, clear: 0.15 }),
      radioBody: M({ color: hex("#111214"), rough: 0.8, clear: 0 }),
      radioGrip: M({ color: hex("#121214"), rough: 0.92 }),
      oled: M({ color: hex("#050608"), rough: 0.05, clear: 1 }),
      motorBase: M({ color: hex("#1a1b1e"), metal: 1, rough: 0.38, mr: brushed }),
      standoff: M({ color: hex("#4a4e55"), metal: 1, rough: 0.32, mr: brushed }),
      propNut: M({ color: hex("#1a1b1e"), metal: 1, rough: 0.34 })
    });
    MAT.bells = [];
    MAT.props = [];
    for (let k = 0; k < 4; k++) {
      MAT.bells.push(M({ color: hex("#1a1b1e"), metal: 1, rough: 0.38, mr: brushed }));
      MAT.props.push(M({ color: hex("#0e0f10"), rough: 0.5, clear: 0.08 }));
    }
    for (const [k, c2] of Object.entries(WIRE)) MAT["w_" + k] = M({ color: hex(c2), rough: 0.42, clear: 0.15 });
  }
  var WIRE = { red: "#c4161c", black: "#151515", yellow: "#f2c300", white: "#ececec", grey: "#9a9b9e", brown: "#6e3f1c", orange: "#ff7a00", green: "#1e9b3c", blue: "#1f5fd1", purple: "#7b3fbf", coax: "#1a1a1a" };
  var N = (name, geo, mat2) => new Node(name, geo, mat2);
  var G2 = geo_exports;
  function decal(w, d, canvas2, opt = {}) {
    const t = R.tex(canvas2, { repeat: false });
    const m = M({ color: opt.color || [1, 1, 1], map: t, rough: opt.rough ?? 0.6, decal: true, transparent: true, unlit: opt.unlit || false, emis: opt.emis || [0, 0, 0] });
    return N("decal", plane(w, d), m);
  }
  var Batch = class {
    constructor() {
      this.m = /* @__PURE__ */ new Map();
    }
    add(mat2, geo, pos = [0, 0, 0], rot = [0, 0, 0], scl = [1, 1, 1]) {
      const g = clone(geo);
      xf(g, pos, rot, scl);
      if (!this.m.has(mat2)) this.m.set(mat2, []);
      this.m.get(mat2).push(g);
      return this;
    }
    nodes(name = "batch") {
      const out = [];
      for (const [mat2, list] of this.m) out.push(N(name, merge(list), mat2));
      return out;
    }
  };
  var cache = {};
  function cg(key, fn) {
    if (!cache[key]) cache[key] = fn();
    return cache[key];
  }
  var SMD = { "0201": [0.6, 0.3, 0.3], "0402": [1, 0.5, 0.45], "0603": [1.6, 0.8, 0.6], "0805": [2, 1.25, 0.8], "1206": [3.2, 1.6, 1], "1210": [3.2, 2.5, 1.6], "2512": [6.3, 3.2, 0.6] };
  function addSMD(b, kind, code, x, z, y0, rot = 0) {
    const [L, W, H] = SMD[code];
    const e = Math.min(0.3, L * 0.22);
    const body = kind === "res" ? MAT.resBody : MAT.mlcc;
    const bodyG = cg("smdb" + code + kind, () => rbox(L - e * 2 + 0.02, H, W, Math.min(0.06, H * 0.15), 1));
    const endG = cg("smde" + code, () => rbox(e, H * 1.02, W * 1.02, Math.min(0.06, H * 0.15), 1));
    const c = Math.cos(rot), s = Math.sin(rot);
    b.add(body, bodyG, [x, y0 + H / 2, z], [0, rot, 0]);
    b.add(MAT.tin, endG, [x + c * (L / 2 - e / 2), y0 + H / 2, z - s * (L / 2 - e / 2)], [0, rot, 0]);
    b.add(MAT.tin, endG, [x - c * (L / 2 - e / 2), y0 + H / 2, z + s * (L / 2 - e / 2)], [0, rot, 0]);
    if (kind === "res") {
      const tg = cg("smdt" + code, () => box(L - e * 2, 0.02, W * 0.98));
      b.add(MAT.resTop, tg, [x, y0 + H + 5e-3, z], [0, rot, 0]);
    }
  }
  function ic(name, w, d, h2, opt = {}) {
    const n = N(name);
    const body = N(name + "-body", rbox(w, h2, d, Math.min(0.12, h2 * 0.2), 2), opt.mat || MAT.ic);
    body.pos = [0, h2 / 2 + (opt.lift ?? (opt.type === "qfp" || opt.type === "tssop" || opt.type === "sot" ? 0.12 : 0.02)), 0];
    n.add(body);
    const b = new Batch();
    const pitch = opt.pitch || 0.5;
    const leadG = (len) => cg("lead" + len + pitch, () => box(len, 0.15, Math.min(0.28, pitch * 0.55)));
    const sides = opt.type === "qfp" ? [0, 1, 2, 3] : opt.type === "tssop" || opt.type === "sot" || opt.type === "soic" ? [1, 3] : [];
    for (const sIdx of sides) {
      const count = sIdx % 2 === 0 ? opt.nx ?? Math.floor((w - 1) / pitch) : opt.nz ?? Math.floor((d - 0.6) / pitch);
      const span = (count - 1) * pitch;
      for (let k = 0; k < count; k++) {
        const t = -span / 2 + k * pitch;
        const L = opt.leadL || 0.9;
        if (sIdx === 1 || sIdx === 3) {
          const sx = sIdx === 1 ? 1 : -1;
          b.add(MAT.tin, leadG(L), [sx * (w / 2 + L / 2 - 0.15), 0.1, t], [0, 0, 0]);
        } else {
          const sz = sIdx === 0 ? -1 : 1;
          b.add(MAT.tin, leadG(L), [t, 0.1, sz * (d / 2 + L / 2 - 0.15)], [0, Math.PI / 2, 0]);
        }
      }
    }
    if (opt.type === "qfn" || opt.type === "lga") {
      const per = opt.nside || 5;
      const pg = cg("qfnp", () => box(0.25, 0.12, 0.3));
      for (let sIdx = 0; sIdx < 4; sIdx++) for (let k = 0; k < per; k++) {
        const t = (k - (per - 1) / 2) * (Math.min(w, d) * 0.8 / per);
        const p = sIdx === 0 ? [t, 0.06, -d / 2] : sIdx === 1 ? [w / 2, 0.06, t] : sIdx === 2 ? [t, 0.06, d / 2] : [-w / 2, 0.06, t];
        b.add(MAT.tin, pg, p, [0, sIdx % 2 ? 0 : Math.PI / 2, 0]);
      }
    }
    for (const nd of b.nodes()) n.add(nd);
    if (opt.mark) {
      const dc = decal(w * 0.96, d * 0.96, chipMark(w * 0.96, d * 0.96, opt.mark, { dot: opt.dot === false ? null : [w * 0.12, d * 0.14], ppm: opt.ppm || 40, lh: opt.lh }));
      dc.pos = [0, h2 + body.pos[1] - h2 / 2 + 6e-3, 0];
      n.add(dc);
    }
    if (opt.lid) {
      const lid = N("lid", rbox(w * 0.98, 0.08, d * 0.98, 0.04, 1), MAT.steel);
      lid.pos = [0, h2 + body.pos[1] - h2 / 2 + 0.04, 0];
      n.add(lid);
      const hole = N("vent", cyl(0.18, 0.1, 12), MAT.ic);
      hole.pos = [w * 0.2, h2 + body.pos[1] - h2 / 2 + 0.07, 0];
      n.add(hole);
    }
    return n;
  }
  function board(name, W, H, t, holes, topCanvasPainter, botPainter, opt = {}) {
    const outer = opt.outline ?? shape.rrect(W / 2, -H / 2, W, H, opt.r ?? 2, 4);
    const hs = holes.map(([x, z, d]) => shape.circle(x, -z, d / 2, 20));
    const r = plate(outer, hs, t, { uvs: 1 });
    const top = G(), bot = G();
    const g = r.caps;
    const map = /* @__PURE__ */ new Map();
    for (const [dst, sel] of [[top, (ny) => ny > 0.5], [bot, (ny) => ny < -0.5]]) {
      map.clear();
      for (let k = 0; k < g.i.length; k += 3) {
        const tri = [g.i[k], g.i[k + 1], g.i[k + 2]];
        if (!sel(g.n[tri[0] * 3 + 1])) continue;
        for (const vi of tri) {
          if (!map.has(vi)) {
            const X = g.p[vi * 3], Y = g.p[vi * 3 + 1], Z = g.p[vi * 3 + 2];
            dst.p.push(X - W / 2, Y, Z - H / 2);
            dst.n.push(0, Math.sign(g.n[vi * 3 + 1]), 0);
            dst.uv.push(sel === void 0 ? 0 : g.n[vi * 3 + 1] > 0 ? X / W : 1 - X / W, 1 - Z / H);
            map.set(vi, dst.p.length / 3 - 1);
          }
          dst.i.push(map.get(vi));
        }
      }
    }
    xf(r.sides, [-W / 2, 0, -H / 2]);
    const n = N(name);
    const topM = M({ color: [1, 1, 1], map: R.tex(topCanvasPainter.map, { repeat: false }), mr: R.tex(topCanvasPainter.mr, { repeat: false }), rough: 1, metal: 1 });
    const botM = botPainter ? M({ color: [1, 1, 1], map: R.tex(botPainter.map, { repeat: false }), mr: R.tex(botPainter.mr, { repeat: false }), rough: 1, metal: 1 }) : MAT.ic;
    n.add(N(name + "-top", top, topM), N(name + "-bot", bot, botM), N(name + "-edge", r.sides, opt.edge || MAT.pcbEdge));
    n.ud.topMat = topM;
    return n;
  }
  function screwM3(len = 8, head = "button", d = 3) {
    return cg("screw" + len + head + d, () => {
      const parts2 = [];
      const k = d / 3;
      if (head === "button") parts2.push(lathe([[0, 0], [2.85 * k, 0], [2.85 * k, 0.35 * k], [2.4 * k, 1.2 * k], [1.2 * k, 1.65 * k], [0.9 * k, 1.65 * k], [0.9 * k, 1 * k], [0, 1 * k]], 20, { crease: 50 }));
      else if (head === "flat") parts2.push(lathe([[0, -1.7 * k], [3 * k, 0], [0.9 * k, 0], [0.9 * k, -0.6 * k], [0, -0.6 * k]], 20, { crease: 30 }));
      else parts2.push(lathe([[0, 0], [2.75 * k, 0], [2.75 * k, 2.8 * k], [2.55 * k, 3 * k], [1.3 * k, 3 * k], [1.3 * k, 1.6 * k], [0, 1.6 * k]], 20, { crease: 40 }));
      const s = cyl(d * 0.48, len, 12);
      xf(s, [0, -len / 2, 0]);
      parts2.push(s);
      return merge(parts2);
    });
  }
  function nylocM3() {
    return cg("nylocM3", () => merge([lathe([[1.6, 0], [3.15, 0], [3.15, 2.4], [2.6, 2.4], [2.6, 4], [1.6, 4]], 6, { crease: 20 })]));
  }
  function nylonNutM3() {
    return cg("nylonNutM3", () => lathe([[1.5, 0], [3.15, 0], [3.15, 2.4], [1.5, 2.4]], 6, { crease: 20 }));
  }
  function zipTie(w, h2) {
    return cg("zip" + w + "x" + h2, () => {
      const pts = [];
      const hw = w / 2 + 0.7, hh = h2 / 2 + 0.7;
      const corners = [[hw, hh], [-hw, hh], [-hw, -hh], [hw, -hh]];
      for (let i = 0; i <= 4; i++) {
        const c = corners[i % 4];
        pts.push([c[0] * 0.98, c[1] * 0.98, 0]);
      }
      const g = tube(catmull(pts, 3), 0, 0, { flat: [2.5, 0.9] });
      const head = rbox(4, 3.2, 4.4, 0.5, 1);
      xf(head, [hw + 1.6, 0, 0]);
      return merge([g, head]);
    });
  }
  var THEMES = {
    stealth: { name: "Stealth (stock)", bell: "#1a1b1e", base: "#1a1b1e", standoff: "#4a4e55", screw: "#121316", prop: "#0e0f10", tpu: "#161617", strap: "#141416", nut: "#1a1b1e" },
    classic: { name: "Classic silver", bell: "#c9ccd1", base: "#1a1b1e", standoff: "#c9ccd1", screw: "#b9bcc2", prop: "#2a2c30", tpu: "#2b2d31", strap: "#141416", nut: "#c9ccd1" },
    red: { name: "Race red", bell: "#b0161c", base: "#1a1b1e", standoff: "#b0161c", screw: "#a8141a", prop: "#c4161c", tpu: "#b51a1a", strap: "#9e1b1b", nut: "#b0161c" },
    blue: { name: "Ocean blue", bell: "#1f5fd1", base: "#1a1b1e", standoff: "#1f5fd1", screw: "#1d55bb", prop: "#3aa0ff", tpu: "#1f5fd1", strap: "#1f3f8a", nut: "#1f5fd1" },
    ti: { name: "Titanium gold", bell: "#b08d57", base: "#2a2620", standoff: "#b08d57", screw: "#d4a64a", prop: "#16171a", tpu: "#222326", strap: "#2a2620", nut: "#d4a64a" },
    neon: { name: "Neon \xB7 funky", bell: "#7b2cff", base: "#1a1b1e", standoff: "#39d353", screw: "#ff2fa0", prop: "#ff7a00", tpu: "#39ff14", strap: "#ff2fa0", nut: "#ff2fa0", plasticProp: true },
    rainbow: { name: "Rainbow \xB7 funky", bell: ["#ff3b30", "#ffcc00", "#34c759", "#0a84ff"], base: "#1a1b1e", standoff: "#af52de", screw: "#ff9500", prop: ["#ff2d95", "#00e5ff", "#ffe600", "#7dff2a"], tpu: "#00e5ff", strap: "#ff2d95", nut: "#ff9500" }
  };
  function applyTheme(key) {
    const t = THEMES[key] || THEMES.stealth;
    const anod = (m, c, r = 0.3) => {
      m.color = hex(c);
      m.metal = 1;
      m.rough = r;
    };
    for (let k = 0; k < 4; k++) {
      anod(MAT.bells[k], Array.isArray(t.bell) ? t.bell[k] : t.bell, key === "stealth" ? 0.38 : 0.28);
      const pc = Array.isArray(t.prop) ? t.prop[k] : t.prop;
      const prop = MAT.props[k];
      const clearStock = key === "stealth";
      prop.color = hex(clearStock ? "#b7c9d3" : pc);
      prop.rough = clearStock ? 0.19 : 0.42;
      prop.clear = clearStock ? 0.95 : 0.25;
      prop.opacity = clearStock ? 0.6 : 1;
      prop.transparent = clearStock;
      prop.depthWrite = !clearStock;
    }
    anod(MAT.motorBase, t.base, 0.38);
    anod(MAT.standoff, t.standoff, 0.3);
    anod(MAT.propNut, t.nut, 0.32);
    MAT.screwBlack.color = hex(t.screw);
    MAT.screwBlack.metal = 0.9;
    MAT.screwBlack.rough = key === "stealth" ? 0.42 : 0.3;
    MAT.tpu.color = hex(t.tpu);
    MAT.strap.color = hex(t.strap);
  }
  function xtShape(w, h2, ch) {
    return [[w / 2, -h2 / 2], [w / 2, h2 / 2], [-w / 2 + ch, h2 / 2], [-w / 2, h2 / 2 - ch], [-w / 2, -h2 / 2 + ch], [-w / 2 + ch, -h2 / 2]];
  }
  function ext(sh, holes, d, z0 = 0) {
    const e = extrude(sh, holes, d, { uvs: 0.05 });
    const g = merge([e.caps, e.sides]);
    xf(g, [0, 0, z0]);
    return g;
  }
  function cup(len) {
    return cg("xtcup" + len, () => {
      const a = lathe([[1.75, -len / 2], [2.25, -len / 2], [2.25, len / 2], [1.75, len / 2], [1.75, -len / 2]], 14, { a0: Math.PI, a1: Math.PI * 2, crease: 30 });
      const b = cyl(2.25, 1.2, 14);
      xf(b, [0, len / 2 - 0.6, 0]);
      const g = merge([a, b]);
      xf(g, [0, 0, -len / 2], [Math.PI / 2, 0, 0]);
      return g;
    });
  }
  function xt60Male() {
    const n = N("xt60M");
    n.add(N("xtMbody", cg("xtMb", () => merge([ext(xtShape(15.8, 8.1, 2.4), [], 6.8), ext(xtShape(15.8, 8.1, 2.4), [xtShape(13.7, 6.1, 1.8)], 9, 6.8)])), MAT.xt60));
    const pb = new Batch();
    for (const x of [-3.6, 3.6]) {
      pb.add(MAT.goldPin, cg("xtpin", () => {
        const g = lathe([[0, 0], [1.75, 0], [1.75, 8], [1.4, 8.7], [0, 8.8]], 16, { crease: 30 });
        xf(g, [0, 0, 0], [Math.PI / 2, 0, 0]);
        return g;
      }), [x, 0, 6.8]);
      pb.add(MAT.goldPin, cup(5), [x, 0, 0]);
      pb.add(MAT.solder, cg("xtsold", () => {
        const g = cyl(1.7, 4.4, 12);
        xf(g, [0, 0, -2.4], [Math.PI / 2, 0, 0]);
        return g;
      }), [x, 0.15, 0]);
    }
    for (const nd of pb.nodes("xtMpins")) n.add(nd);
    const sh = [];
    for (const [x, m] of [[3.6, MAT.shrinkRed], [-3.6, MAT.shrinkBlack]]) {
      const s = N("xtShrink", cg("xtsh", () => {
        const g = cyl(2.85, 10, 16);
        xf(g, [0, 0, -4.4], [Math.PI / 2, 0, 0]);
        return g;
      }), m);
      s.pos = [x, 0, 0];
      n.add(s);
      sh.push(s);
    }
    const lb = decal(14, 7.4, label(560, 296, [{ t: "\u2212                  +", s: 120, w: 900, c: "rgba(110,80,0,0.85)" }, { t: "AMASS XT60", s: 52, w: 800, c: "rgba(110,80,0,0.7)" }]));
    lb.pos = [0, 4.06, 3.4];
    lb.rot = [0, 0, 0];
    n.add(lb);
    n.ud.shrink = sh;
    return n;
  }
  function xt60Female() {
    const n = N("xt60F");
    const holes = [shape.circle(-3.6, 0, 1.85, 16), shape.circle(3.6, 0, 1.85, 16)];
    n.add(N("xtFbody", cg("xtFb", () => merge([ext(xtShape(13.5, 5.9, 1.75), holes, 8.5, -8.5), ext(xtShape(15.5, 8.1, 2.3), [], 6.5, 0)])), MAT.xt60));
    const pb = new Batch();
    for (const x of [-3.6, 3.6]) {
      pb.add(MAT.goldPin, cg("xtsock", () => {
        const g = tubeCyl(1.85, 1.62, 8.2, 16);
        xf(g, [0, 0, -4.4], [Math.PI / 2, 0, 0]);
        return g;
      }), [x, 0, 0]);
      pb.add(MAT.goldPin, cup(5), [x, 0, 6.5], [0, Math.PI, 0]);
      pb.add(MAT.solder, cg("xtsold", () => {
        const g = cyl(1.7, 4.4, 12);
        xf(g, [0, 0, -2.4], [Math.PI / 2, 0, 0]);
        return g;
      }), [x, 0.15, 6.5], [0, Math.PI, 0]);
    }
    for (const nd of pb.nodes("xtFpins")) n.add(nd);
    const rib = new Batch();
    for (const y of [-4.2, 4.2]) for (let k = 0; k < 3; k++) rib.add(MAT.xt60, cg("xtrib", () => rbox(13, 0.5, 0.8, 0.2, 1)), [0, y, 1.4 + k * 1.6]);
    for (const nd of rib.nodes("xtRibs")) n.add(nd);
    const sh = [];
    for (const [x, m] of [[3.6, MAT.shrinkRed], [-3.6, MAT.shrinkBlack]]) {
      const s = N("xtShrink", cg("xtsh", () => {
        const g = cyl(2.85, 10, 16);
        xf(g, [0, 0, -4.4], [Math.PI / 2, 0, 0]);
        return g;
      }), m);
      s.pos = [x, 0, 6.5];
      s.rot = [0, Math.PI, 0];
      n.add(s);
      sh.push(s);
    }
    n.ud.shrink = sh;
    return n;
  }
  function plugHousing(name, pins, pitch, h2, L, mat2 = MAT.connWhite, opt = {}) {
    const w = (pins - 1) * pitch + (opt.side ?? 2.4);
    const n = N(name);
    n.add(N(name + "Body", cg("ph" + name, () => rbox(w, h2, L, Math.min(0.35, h2 * 0.12), 2)), mat2));
    const b = new Batch();
    const hole = Math.min(0.9, pitch * 0.55);
    for (let k = 0; k < pins; k++) {
      const x = -(pins - 1) / 2 * pitch + k * pitch;
      b.add(MAT.hole, cg("phh" + hole, () => box(hole, hole, 0.3)), [x, 0, -L / 2 - 0.02]);
      if (opt.windows !== false) {
        b.add(MAT.hole, cg("phw" + pitch, () => box(pitch * 0.55, 0.12, L * 0.28)), [x, h2 / 2 + 0.01, -L * 0.12]);
        b.add(MAT.goldPin, cg("pht" + pitch, () => box(pitch * 0.32, 0.1, L * 0.2)), [x, h2 / 2 - 0.05, -L * 0.12]);
      }
    }
    if (opt.ramp) b.add(mat2, cg("phr" + w, () => rbox(Math.min(w * 0.5, 3.4), 0.6, L * 0.4, 0.2, 1)), [0, h2 / 2 + 0.3, L * 0.05]);
    if (opt.key) b.add(mat2, cg("phk" + L, () => box(0.7, h2 * 0.7, L * 0.8)), [w / 2 + 0.3, 0, 0]);
    for (const nd of b.nodes(name + "Det")) n.add(nd);
    n.ud.pinX = (k) => -(pins - 1) / 2 * pitch + k * pitch;
    n.ud.w = w;
    n.ud.L = L;
    return n;
  }
  function jrPlug() {
    const n = plugHousing("jr", 3, 2.54, 3.9, 14.2, MAT.plasticBlack, { side: 2.9, key: true, windows: true });
    const b = new Batch();
    for (let k = 0; k < 3; k++) b.add(MAT.tin, cg("jrcrimp", () => cyl(0.62, 3.2, 10)), [n.ud.pinX(k), 0, 7.6], [Math.PI / 2, 0, 0]);
    for (const nd of b.nodes("jrCrimps")) n.add(nd);
    const lab2 = decal(6.6, 2.4, label(330, 120, [{ t: "\u2212   +   S", s: 70, w: 800, c: "rgba(210,210,210,0.85)" }]));
    lab2.pos = [0, 1.97, 4.2];
    n.add(lab2);
    return n;
  }
  var jstXH = (pins) => plugHousing("xh" + pins, pins, 2.5, 5.75, 7, MAT.connWhite, { side: 2.45, ramp: true });
  var jstGH = (pins) => plugHousing("gh" + pins, pins, 1.25, 4.25, 4.6, MAT.connWhite, { side: 2, ramp: true });
  var jstSH = (pins) => plugHousing("sh" + pins + "p", pins, 1, 2.9, 4.25, MAT.connBeige, { side: 2, ramp: false });
  function uflPlug() {
    const n = N("ufl");
    n.add(N("uflCap", cg("ufl", () => merge([cyl(1, 1.25, 16), (() => {
      const g = box(1.2, 0.6, 1.4);
      xf(g, [0, 0, 1.2]);
      return g;
    })()])), MAT.gold));
    return n;
  }

