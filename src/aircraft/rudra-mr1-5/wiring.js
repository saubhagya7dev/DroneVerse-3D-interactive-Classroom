  // src/wires.js
  var Harness = class {
    constructor(root) {
      this.root = root;
      this.list = [];
      this.inv = m4.ident();
    }
    add(spec) {
      const geo = { p: [], n: [], uv: [], i: [], dynamic: true };
      const node = N("wire-" + spec.key, geo, spec.mat || MAT["w_" + spec.color] || MAT.w_black);
      node.ud.sys = spec.sys || [];
      node.ud.wire = spec;
      node.cast = spec.cast ?? true;
      if (spec.hidden) node.ud.hidden = true;
      this.root.add(node);
      spec.node = node;
      spec.H = this;
      spec.last = null;
      this.list.push(spec);
      return spec;
    }
    resolve(spec) {
      return spec.pts.map((p) => {
        if (Array.isArray(p) && p.length === 2 && p[0] && p[0].world) {
          const w = m4.point(p[0].world, p[1]);
          return m4.point(this.inv, w);
        }
        return p;
      });
    }
    update(force = false) {
      m4.invert(this.inv, this.root.world);
      let n = 0;
      for (const s of this.list) {
        if (!s.node.visible && !force) continue;
        const pts = this.resolve(s);
        if (pts.some((p) => !p || p.length !== 3 || p.some((x) => typeof x !== "number" || !isFinite(x)))) {
          console.error("bad wire", s.key, JSON.stringify(pts));
          s.node.visible = false;
          continue;
        }
        const sig = pts.map((p) => p.map((x) => x.toFixed(2)).join(",")).join(";");
        if (!force && sig === s.last) continue;
        s.last = sig;
        s.cur = pts;
        const path = G2.catmull(pts, s.seg || 5);
        const g = s.flat ? G2.tube(path, 0, 0, { flat: s.flat }) : G2.tube(path, s.r, s.rs || 7, { caps: true });
        const geo = s.node.geo;
        geo.p = g.p;
        geo.n = g.n;
        geo.uv = g.uv;
        geo.i = g.i;
        geo._dirty = true;
        n++;
      }
      return n;
    }
    mid(spec, t = 0.5) {
      const pts = spec.cur || this.resolve(spec);
      const path = G2.catmull(pts, 4);
      return path[Math.floor((path.length - 1) * t)];
    }
  };
  function buildHarness(drone2, ctx2) {
    const H = new Harness(drone2);
    const esc3 = ctx2.esc, fc = ctx2.fc;
    const W12 = 1.65, W18 = 0.95, W22 = 0.42, W26 = 0.55, W28 = 0.42;
    const xt = ctx2.xt;
    for (const [key, color, sx, pad, lab2] of [["batPos", "red", 1, esc3.ud.batPos, "Red 12 AWG \xB7 XT60 + (square end) \u2192 ESC +"], ["batNeg", "black", -1, esc3.ud.batNeg, "Black 12 AWG \xB7 XT60 \u2212 (angled end) \u2192 ESC \u2212"]]) {
      H.add({ key, color, r: W12, sys: ["power", "motors"], label: lab2, pts: [[xt, [sx * 3.6, 0, -2.6]], [xt, [sx * 3.6, 0.2, -8.5]], [sx * 3.6, 22.6, 71], [sx * 5, 15.7, 58], [sx * 5, 15.7, 24], [sx * 6.8, 17.4, 8], [esc3, [pad[0], pad[1] + 1.4, pad[2] + 1.6]], [esc3, pad]] });
    }
    const cap = ctx2.cap;
    H.add({ key: "capNeg", color: "grey", mat: MAT.tin, r: 0.45, sys: ["power"], label: "Cap \u2212 leg (stripe) \u2192 CAP GND hole", pts: [[cap, [-2.5, 0, 0]], [cap, [-2.5, -3.5, 0]], [esc3, [esc3.ud.capNeg[0] - 3, esc3.ud.capNeg[1] + 3.4, esc3.ud.capNeg[2] + 2.6]], [esc3, [esc3.ud.capNeg[0], esc3.ud.capNeg[1] + 1.2, esc3.ud.capNeg[2]]], [esc3, [esc3.ud.capNeg[0], esc3.ud.capNeg[1] - 1.2, esc3.ud.capNeg[2]]]] });
    H.add({ key: "capPos", color: "grey", mat: MAT.tin, r: 0.45, sys: ["power"], label: "Cap + leg \u2192 CAP BAT+ hole", pts: [[cap, [2.5, 0, 0]], [cap, [2.5, -3.5, 0]], [esc3, [esc3.ud.capPos[0] - 3, esc3.ud.capPos[1] + 2.4, esc3.ud.capPos[2] + 2.6]], [esc3, [esc3.ud.capPos[0], esc3.ud.capPos[1] + 1.2, esc3.ud.capPos[2]]], [esc3, [esc3.ud.capPos[0], esc3.ud.capPos[1] - 1.2, esc3.ud.capPos[2]]]] });
    H.add({ key: "capShrinkN", color: "black", r: 0.85, sys: ["power"], label: "Heat-shrink on cap leg", pts: [[cap, [-2.5, -0.5, 0]], [cap, [-2.5, -4.5, 0]]] });
    H.add({ key: "capShrinkP", color: "red", r: 0.85, sys: ["power"], label: "Heat-shrink on cap leg", pts: [[cap, [2.5, -0.5, 0]], [cap, [2.5, -4.5, 0]]] });
    const bat = ctx2.battery;
    const L2 = BAT.L / 2;
    for (const [key, color, sx, lab2] of [["batLeadPos", "red", 1, "Battery lead + (12 AWG) \u2192 XT60 female +"], ["batLeadNeg", "black", -1, "Battery lead \u2212 (12 AWG) \u2192 XT60 female \u2212"]]) {
      H.add({ key, color, r: W12, sys: ["power", "motors"], label: lab2, pts: [[bat, [sx * 6, 36, L2 + 0.6]], [bat, [sx * 6, 36.4, L2 + 7]], [sx * 5, 80, 96], [sx * 4, 60, 126], [sx * 3.6, 30, 124], [xt.ud.female, [sx * 3.6, 0.3, 17.5]], [xt.ud.female, [sx * 3.6, 0, 9.4]]] });
    }
    for (const m of MOTORS) {
      const arm = ctx2.arms[m.k], mot = ctx2.motors[m.k];
      const L = arm.ud.L;
      const [ux, uz] = arm.ud.dir;
      const pads = esc3.ud.mp[m.k];
      const ph = ["A", "B", "C"];
      for (let k = 0; k < 3; k++) {
        const o = (k - 1) * 2.1;
        const pad = pads[m.z < 0 ? k : 2 - k];
        const side = Math.sign(m.x);
        H.add({
          key: m.k + ph[k],
          color: "black",
          r: W18,
          sys: ["motors"],
          label: m.k + " phase " + ph[k] + " (18 AWG)",
          motor: m.k,
          pts: [
            [mot, [-ux * 15 - uz * o, 3.2, -uz * 15 + ux * o]],
            [arm, [L - 26, 8.6, o]],
            [arm, [L * 0.55, 8.6, o]],
            [arm, [34, 8.6, o]],
            [arm, [25, 10.6, o]],
            [arm, [8, 15.5, o * 0.8]],
            [esc3, [pad[0] + side * 4, pad[1] + 2.5, pad[2]]],
            [esc3, pad]
          ]
        });
      }
    }
    for (let k = 0; k < 8; k++) {
      const dx = (k - 3.5) * 1;
      H.add({
        key: "h8_" + k,
        color: "black",
        r: W28 * 0.75,
        rs: 5,
        sys: ["motors", "control", "power"],
        label: ["GND", "BAT", "M1 signal", "M2 signal", "M3 signal", "M4 signal", "Current", "ESC telemetry"][k] + " (8-pin SH1.0)",
        pts: [[esc3, [esc3.ud.conn[0] + dx, esc3.ud.conn[1] + 2.9, esc3.ud.conn[2] - 0.2]], [esc3, [esc3.ud.conn[0] + dx, esc3.ud.conn[1] + 4.6, esc3.ud.conn[2] - 4.5]], [fc, [fc.ud.esc8[0] + dx, -4.5, fc.ud.esc8[2] - 4.5]], [fc, [fc.ud.esc8[0] + dx, -2.9, fc.ud.esc8[2] + 0.2]]]
      });
    }
    const P = fc.ud.pads;
    const requireFCPad = (key, where) => {
      const p = P[key];
      if (!Array.isArray(p) || p.length < 3 || !p.every(Number.isFinite)) {
        throw new Error(where + ": missing FC pad mapping '" + key + "'");
      }
      return p;
    };
    const gps = ctx2.gps;
    const gw = [["red", "5V", "Red · GPS +5V ← FC +5V"], ["black", "G", "Black · GPS GND → FC GND"], ["green", "TX3", "Green · FC TX3 → GPS RX"], ["yellow", "RX3", "Yellow · FC RX3 ← GPS TX"], ["orange", "SDA", "Orange · GPS SDA ↔ FC SDA"], ["blue", "SCL", "Blue · GPS SCL ↔ FC SCL"]];
    gw.forEach(([c, pad, lab2], i) => {
      const fp = requireFCPad(pad, "GPS harness");
      const o = (i - 2.5) * 1.25;
      H.add({
        key: "gps_" + pad,
        color: c,
        r: W28 * 0.9,
        sys: ["nav"],
        label: lab2,
        pts: [[gps, [2.5 + o, -6, -6]], [gps, [2.5 + o, -9, -8]], [ctx2.cover, [3 + o * 0.6, -5, -57]], [ctx2.cover, [10 + o * 0.5, -8, -45]], [10 + o * 0.5, 35, -34], [fc, [fp[0], 5, fp[2] + 6]], [fc, fp]]
      });
    });
    const au = ctx2.au;
    const airUnitPins = [
      ["black", 0, 1, "GND", "Air Unit GND ↔ FC VTX GND"],
      ["yellow", 1, 2, "VID", "Air Unit VID ↔ FC VTX VID"],
      ["red", 2, 3, "VBAT", "Air Unit VBAT ← direct battery VBAT"],
      ["blue", 3, 4, "S", "Air Unit S → FC TX1 (Betaflight / iNav)"]
    ];
    airUnitPins.forEach(([color, auPin, fcPin, signal, lab2], k) => {
      const auPos = [13.2 + (auPin - 2) * 1.25, 2.6, -13.5];
      const fcPos = [fc.ud.dji[0] + (fcPin - 2.5) * 1.25, 3.8, fc.ud.dji[2] + 1.6];
      H.add({ key: "vtx_" + k, color, r: W28 * 0.85, rs: 6, sys: ["video", "rc", "power"], label: lab2, pts: [[au, auPos], [au, [auPos[0], 4.4, auPos[2] - 1]], [au, [20 + k * 0.4, 6, -21]], [fc, [fcPos[0], 4.1, fcPos[2] + 5]], [fc, fcPos]] });
    });
    const camPins = [
      ["red", "R_+5V", "+5V", "Camera +5V ← FC camera +5V"],
      ["black", "R_GND", "GND", "Camera GND → FC camera GND"],
      ["yellow", "R_VID1", "VID1", "Camera video → FC camera VID1"]
    ];
    camPins.forEach(([color, pad, signal, lab2], k) => {
      const fp = requireFCPad(pad, "Camera harness");
      H.add({ key: "cam_" + k, color, r: W28 * 0.72, sys: ["video"], label: lab2, pts: [[ctx2.cam, [0, -5.5 + k * 1.1, 10.9]], [ctx2.cam, [0, -6.5 + k * 1.1, 15]], [0, 35 - k * 1.6, -52], [0, 32 - k * 1.6, -38], [fc, [fp[0], 3.5, fp[2] + 4]], [fc, fp]] });
    });
    const controlFeeds = [
      { id: -1, antenna: ctx2.antL, portX: -10, route: [[-19, 16, 63], [-20, 16, -61], [-11, 4, -112]] },
      { id: 1, antenna: ctx2.antR, portX: 0, route: [[9, 14, 79], [5, 5, 130]] }
    ];
    for (const { id, antenna, portX, route } of controlFeeds) {
      H.add({
        key: "antc" + id, color: "coax", r: 0.6, sys: ["rc"], label: "IRONghost sub-GHz MMCX antenna feed",
        pts: [[au, [portX, 2.4, 15.9]], [au, [portX, 3.4, 20]], ...route, [antenna, [0, 0, -Math.sign(id) * 9]], [antenna, [0, 0, 0]]]
      });
    }
    H.add({ key: "antcV", color: "coax", r: 0.6, sys: ["video"], label: "IRONghost 5.8GHz VTX MMCX antenna feed", pts: [[au, [10, 2.4, 15.9]], [au, [10, 3.4, 20]], [ctx2.antV, [0, -10, 0]], [ctx2.antV, [0, -5.5, 0]]] });
    addFillets(H, fc, esc3);
    return H;
  }
  var blobG = G2.lathe([[0, 1.05], [0.5, 0.95], [0.95, 0.55], [1.35, 0.15], [1.45, 0]], 18, { crease: 80 });
  function addFillets(H, fc, esc3, only = null) {
    for (const w of only || H.list) {
      const e = w.pts[w.pts.length - 1];
      if (!(Array.isArray(e) && e[0] && (e[0] === fc || e[0] === esc3))) continue;
      if (w.key === "capNeg" || w.key === "capPos") {
        const b2 = N("fillet", blobG, MAT.solder);
        const p = w.key === "capNeg" ? esc3.ud.capNeg : esc3.ud.capPos;
        b2.pos = [p[0], p[1] - 0.05, p[2]];
        b2.scl = [0.85, 0.8, 0.85];
        b2.ud.sys = ["power"];
        esc3.add(b2);
        continue;
      }
      const s = Math.max(0.8, w.r / 0.42 * 0.75);
      const b = N("fillet", blobG, MAT.solder);
      b.pos = [e[1][0], e[1][1] - 0.05, e[1][2]];
      b.scl = [s, s * 0.8, s];
      b.ud.sys = w.sys;
      w.fillet = b;
      if (w.hidden) b.ud.hidden = true;
      e[0].add(b);
    }
  }
  function addServoLink(H, fc, adapter) {
    const P = fc.ud.pads;
    const out = [];
    // Use actual pads present on this FC model: GND (rear MFC connector),
    // regulated +5V, and GPIO1 (rear MFC connector). S9 is a firmware output
    // designation, not a physical pad name on this board.
    [["brown", "B_2", "Brown · accessory ground · MFC GND"], ["red", "L_+5V", "Red · regulated +5V · verify FC 5V / 2A budget"], ["orange", "B_6", "Orange · control signal · MFC GPIO1; configure in firmware"]].forEach(([c, pad, lab2], k) => {
      const fp = P[pad];
      if (!Array.isArray(fp) || fp.length < 3) throw new Error("Servo harness: FC pad mapping missing for " + pad);
      const o = (1 - k) * 2.54;
      const pts = [[adapter, [o, 0, 2.6]], [adapter, [o, 0.4, 8]], [6 + k, -4, 88], [11 + k, 14, 88], [16 + k * 0.8, 17.5, 74], [27 + k * 0.8, 24, 40], [27 + k * 0.6, 26.5, -4]];
      pts.push(k === 2 ? [fc, [fp[0] + 5, 3.5, fp[2] + 2]] : [fc, [fp[0] + 2, 4.5, fp[2] - 5]], [fc, fp]);
      out.push(H.add({ key: "svl_" + k, color: c, r: 0.38, rs: 6, sys: ["servo", "aux"], label: lab2, hidden: true, pts }));
    });
    addFillets(H, fc, null, out);
    return out;
  }

