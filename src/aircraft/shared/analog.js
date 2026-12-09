  // src/analog.js
  var rx90 = [-Math.PI / 2, 0, 0];
  var lbl = (w, h2, pw, ph, lines, opt) => decal(w, h2, label(pw, ph, lines, opt));
  function camHoles(n) {
    const hb = new Batch();
    for (const sx of [-1, 1]) for (const [y, z] of [[0, 0], [-6.5, 5.5]]) hb.add(MAT.hole, cg("camHole", () => {
      const g = G2.cyl(0.85, 0.3, 12);
      G2.xf(g, [0, 0, 0], [0, 0, Math.PI / 2]);
      return g;
    }), [sx * 9.52, y, z]);
    for (const x of hb.nodes("camHoles")) n.add(x);
  }
  function buildRatel2() {
    const n = N("ratel2");
    const caseM = M({ color: hex("#17181b"), metal: 0.78, rough: 0.4 });
    const body = N("r2Body", G2.rbox(19, 19, 12.6, 1.6, 3), caseM);
    body.pos = [0, 0, 2.2];
    n.add(body);
    const face = N("r2Face", G2.rbox(19, 19, 1.6, 1.2, 3), MAT.aluBlack);
    face.pos = [0, 0, -4.9];
    n.add(face);
    const holder = N("r2Holder", G2.lathe([[0, 0], [7.4, 0], [7.4, 1.4], [6.6, 1.6], [0, 1.6]], 40, { crease: 40 }), caseM);
    holder.rot = rx90;
    holder.pos = [0, 0, -5.7];
    n.add(holder);
    const barrel = N("r2Barrel", G2.lathe([[0, 0], [6, 0], [6, 3.6], [5.5, 4], [5.5, 5.4], [4.7, 5.8], [0, 5.8]], 40, { crease: 35 }), MAT.lensRing);
    barrel.rot = rx90;
    barrel.pos = [0, 0, -7.2];
    n.add(barrel);
    const th = [];
    for (let k = 0; k < 6; k++) {
      const t = G2.torus(6.03, 0.16, 36, 4);
      G2.xf(t, [0, 0, -7.4 - k * 0.55], [Math.PI / 2, 0, 0]);
      th.push(t);
    }
    n.add(N("r2Thread", G2.merge(th), MAT.aluGun));
    const lock = N("r2Lock", G2.lathe([[6.05, 0], [7, 0], [7, 1.4], [6.05, 1.4]], 18, { crease: 20 }), MAT.aluBlack);
    lock.rot = rx90;
    lock.pos = [0, 0, -7.25];
    n.add(lock);
    const glass = N("r2Glass", G2.sphere(4.3, 32, 16), MAT.glass);
    glass.scl = [1, 1, 0.34];
    glass.pos = [0, 0, -12.9];
    n.add(glass);
    n.add(Object.assign(lbl(15, 4, 520, 140, [{ t: "CADDX", s: 104, w: 900, c: "rgba(235,235,238,0.92)", ls: 6 }]), { pos: [0, 9.52, 1.2] }));
    const sl = lbl(12, 3.4, 480, 136, [{ t: "RATEL 2", s: 96, w: 800, c: "rgba(220,40,40,0.95)" }]);
    sl.rot = [0, 0, -Math.PI / 2];
    sl.pos = [9.52, 0, 2.2];
    n.add(sl);
    const sl2 = lbl(12, 3.4, 480, 136, [{ t: "1200TVL \xB7 165\xB0", s: 70, w: 700, c: "rgba(200,200,205,0.85)" }]);
    sl2.rot = [0, 0, Math.PI / 2];
    sl2.pos = [-9.52, 0, 2.2];
    n.add(sl2);
    camHoles(n);
    const back2 = N("r2Back", G2.rbox(16.4, 16.4, 0.5, 0.6, 2), MAT.ic);
    back2.pos = [0, 0, 8.7];
    n.add(back2);
    const hb = new Batch();
    hb.add(MAT.connBeige, cg("r2s3", () => G2.rbox(6.1, 3.6, 1.6, 0.2, 1)), [-3, -4.6, 9.7]);
    hb.add(MAT.connBeige, cg("r2s2", () => G2.rbox(4.6, 3.6, 1.6, 0.2, 1)), [4.4, -4.6, 9.7]);
    for (const nd of hb.nodes("r2Sockets")) n.add(nd);
    const p3 = jstGH(3);
    p3.pos = [-3, -4.6, 12.8];
    n.add(p3);
    const p2 = jstGH(2);
    p2.pos = [4.4, -4.6, 12.8];
    n.add(p2);
    const pl = lbl(14, 3, 560, 120, [{ t: "V+  G  VID      OSD  G", s: 60, w: 700, c: "rgba(210,210,215,0.85)", f: "Consolas, monospace" }]);
    pl.rot = [Math.PI / 2, 0, 0];
    pl.pos = [0, 1.6, 8.98];
    n.add(pl);
    n.ud = { p3: (k) => [-3 + p3.ud.pinX(k), -4.6, 15.1], p2: (k) => [4.4 + p2.ud.pinX(k), -4.6, 15.1] };
    return n;
  }
  function buildHDCam() {
    const n = N("hdcam");
    const body = N("hdBody", G2.rbox(19, 19, 14, 1.4, 3), MAT.camBody);
    body.pos = [0, 0, 2.6];
    n.add(body);
    const bez = N("hdBezel", G2.rbox(19, 19, 1.6, 1.4, 3), MAT.aluGun);
    bez.pos = [0, 0, -5.1];
    n.add(bez);
    const barrel = N("hdBarrel", G2.lathe([[0, 0], [7.2, 0], [7.2, 6.4], [6.6, 7], [6.6, 8.6], [5.4, 9], [0, 9]], 44, { crease: 35 }), MAT.lensRing);
    barrel.rot = rx90;
    barrel.pos = [0, 0, -5.9];
    n.add(barrel);
    const kn = [];
    for (let k = 0; k < 8; k++) {
      const t = G2.torus(7.22, 0.17, 40, 4);
      G2.xf(t, [0, 0, -6.6 - k * 0.7], [Math.PI / 2, 0, 0]);
      kn.push(t);
    }
    n.add(N("hdKnurl", G2.merge(kn), MAT.aluBlack));
    const glass = N("hdGlass", G2.sphere(5, 32, 16), MAT.glass);
    glass.scl = [1, 1, 0.3];
    glass.pos = [0, 0, -14.9];
    n.add(glass);
    const ir = N("hdIR", G2.torus(5.3, 0.35, 40, 6), M({ color: hex("#5a2b6e"), metal: 0.6, rough: 0.2 }));
    ir.rot = [Math.PI / 2, 0, 0];
    ir.pos = [0, 0, -14.9];
    n.add(ir);
    n.add(Object.assign(lbl(15, 4, 520, 140, [{ t: "HD 1080P", s: 92, w: 900, c: "rgba(235,235,238,0.9)" }]), { pos: [0, 9.52, 1.5] }));
    camHoles(n);
    const pcb = N("hdPCB", G2.rbox(17, 17, 1.2, 0.6, 2), M({ color: hex("#0e3a24"), rough: 0.6 }));
    pcb.pos = [0, 0, 10.2];
    n.add(pcb);
    const hd = N("microHDMI", G2.rbox(6.4, 2.9, 7.4, 0.5, 2), MAT.steel);
    hd.pos = [0, 2.6, 13.6];
    n.add(hd);
    const hdm = N("microHDMIplug", G2.rbox(7.2, 3.6, 9, 0.8, 2), MAT.plasticBlack);
    hdm.pos = [0, 2.6, 19.4];
    n.add(hdm);
    const p2 = jstGH(2);
    p2.pos = [0, -4.6, 13.1];
    n.add(p2);
    n.ud = { hdmi: [0, 2.6, 23.9], p2: (k) => [p2.ud.pinX(k), -4.6, 15.4] };
    return n;
  }
  function buildUnify() {
    const n = N("unify");
    const P = new PCBPainter(25, 37, 36, { mask: "#0b0c0f", seed: 91 });
    P.randomTraces(26, [1.5, 6, 23.5, 33]);
    const pads = ["VIN", "GND", "5V", "VID", "AUD", "SA"];
    pads.forEach((s, i) => {
      P.pad(3.2 + i * 3.72, 2.1, 2.6, 2.2);
      P.silk(s, 3.2 + i * 3.72, 4.6, 0.85);
    });
    P.silk("UNIFY PRO32 HV", 12.5, 31.5, 1.15);
    P.silk("5G8 \xB7 MMCX", 12.5, 33.6, 0.85);
    const lo = board("unifyLo", 25, 37, 1, [], P, null, { r: 1.2 });
    n.add(lo);
    const hb = new Batch();
    for (const x of [-10.6, 10.6]) {
      hb.add(MAT.plasticBlack, cg("uhdr", () => G2.box(1.8, 3.4, 14)), [x, 2.7, 2]);
      for (let k = 0; k < 6; k++) hb.add(MAT.goldPin, cg("uhp", () => G2.box(0.5, 3.6, 0.5)), [x, 2.8, -4.5 + k * 2.54]);
    }
    for (const nd of hb.nodes("unifyHdr")) n.add(nd);
    const P2 = new PCBPainter(25, 28, 36, { mask: "#0b0c0f", seed: 93 });
    P2.randomTraces(18);
    P2.silk("TBS", 4.5, 25.8, 1.4);
    const deck = N("unifyDeck");
    n.add(deck);
    const up = board("unifyUp", 25, 28, 1, [], P2, null, { r: 1.2 });
    up.pos = [0, 4.4, 2.5];
    deck.add(up);
    const can = N("unifyCan", G2.rbox(15, 1.8, 13, 0.3, 1), MAT.steel);
    can.pos = [-2.5, 6.3, 6.5];
    deck.add(can);
    const cl = lbl(13, 5, 520, 200, [{ t: "TBS", s: 110, w: 900, c: "rgba(60,60,64,0.85)" }, { t: "PRO32 HV", s: 60, w: 800, c: "rgba(60,60,64,0.75)" }]);
    cl.pos = [-2.5, 7.21, 6.5];
    deck.add(cl);
    const mcu = ic("U1", 5, 5, 0.9, { type: "qfn", nside: 8, mark: ["32-BIT", "MCU"], ppm: 70 });
    mcu.pos = [6.8, 5.4, -4.5];
    deck.add(mcu);
    const pa = ic("PA", 3, 3, 0.8, { type: "qfn", nside: 4, mark: ["PA"], ppm: 80 });
    pa.pos = [7.6, 5.4, 9.5];
    deck.add(pa);
    const sb = new Batch();
    for (const [x, z] of [[3.5, -8], [5, -8], [9.5, -1], [9.5, 2], [2, 12.5], [4, 12.5], [-9, -7], [-7, -7]]) addSMD(sb, "cap", "0402", x, z, 5.4, 0);
    for (const nd of sb.nodes("unifySMD")) deck.add(nd);
    const sl = new Batch();
    addSMD(sl, "cap", "0805", -6, -9, 1, 0);
    addSMD(sl, "cap", "0805", -2, -9, 1, 0);
    addSMD(sl, "res", "0603", 2, -9, 1, Math.PI / 2);
    for (const nd of sl.nodes("unifySMDlo")) n.add(nd);
    const ind = N("unifyL", G2.rbox(4, 2.2, 4, 0.5, 2), M({ color: hex("#2b2c30"), rough: 0.5 }));
    ind.pos = [-6.5, 2.1, -3];
    n.add(ind);
    const reg = ic("U3", 3, 3, 0.9, { type: "sot", mark: ["5V0"], ppm: 80 });
    reg.pos = [-6.5, 1, 4];
    n.add(reg);
    const btn = N("unifyBtn", G2.rbox(3.4, 1.6, 2.8, 0.4, 1), MAT.steel);
    btn.pos = [-9.2, 6.2, -9.5];
    deck.add(btn);
    const bk = N("unifyBtnK", G2.cyl(0.8, 0.6, 12), MAT.plasticBlack);
    bk.pos = [-9.2, 7.2, -9.5];
    deck.add(bk);
    const ledR = N("unifyLedR", G2.box(1, 0.4, 0.6), M({ color: hex("#ff3030"), emis: [0.9, 0.05, 0.05], rough: 0.3 }));
    ledR.pos = [-5.4, 5.6, -10.6];
    deck.add(ledR);
    const ledB = N("unifyLedB", G2.box(1, 0.4, 0.6), M({ color: hex("#2f7bff"), emis: [0.05, 0.25, 1], rough: 0.3 }));
    ledB.pos = [-3.4, 5.6, -10.6];
    deck.add(ledB);
    const jack = N("mmcxJack", G2.merge([G2.cyl(1.8, 3.2, 20), (() => {
      const g = G2.box(4.6, 0.6, 4.6);
      G2.xf(g, [0, -1.6, 0]);
      return g;
    })()]), MAT.gold);
    jack.pos = [6.8, 2.6, 16.2];
    n.add(jack);
    const plug = N("mmcxPlug", G2.merge([(() => {
      const g = G2.cyl(2.1, 3, 20);
      G2.xf(g, [0, 5.4, 0]);
      return g;
    })(), (() => {
      const g = G2.rbox(4.2, 4.2, 6.8, 1.2, 2);
      G2.xf(g, [0, 7.2, 2.4]);
      return g;
    })()]), MAT.goldPin);
    plug.pos = [6.8, 0, 16.2];
    n.add(plug);
    const boot = N("mmcxBoot", (() => {
      const g = G2.cyl(1.6, 5, 14);
      G2.xf(g, [0, 7.2, 8.2], [Math.PI / 2, 0, 0]);
      return g;
    })(), MAT.shrinkBlack);
    boot.pos = [6.8, 0, 16.2];
    n.add(boot);
    const foam = N("unifyFoam", G2.rbox(24, 1.6, 30, 0.6, 2), M({ color: hex("#2a2c30"), rough: 0.95 }));
    foam.pos = [0, -0.8, 1.5];
    n.add(foam);
    const padL = (i) => [3.2 + i * 3.72 - 12.5, 1.05, 2.1 - 18.5];
    n.ud = { pad: padL, mmcxOut: [6.8, 7.2, 27.4], ledR, ledB, deck: n.find("unifyDeck") };
    return n;
  }
  function buildSMAAntenna(color = "#c4161c") {
    const n = N("smaAnt");
    const hex6 = (r, h2) => G2.lathe([[0, 0], [r, 0], [r, h2], [0, h2]], 6, { crease: 20 });
    const bk = new Batch();
    bk.add(MAT.goldPin, cg("smaBody", () => {
      const g = G2.cyl(3.15, 11, 20);
      G2.xf(g, [0, -4.5, 0]);
      return g;
    }), [0, 0, 0]);
    bk.add(MAT.goldPin, cg("smaNut", () => hex6(4.6, 2.2)), [0, 0, 0]);
    bk.add(MAT.goldPin, cg("smaNutB", () => hex6(4.6, 2.2)), [0, -9.2, 0]);
    bk.add(MAT.steel, cg("smaWasher", () => G2.tubeCyl(4.4, 3.2, 0.6, 20)), [0, -6.9, 0]);
    bk.add(MAT.shrinkBlack, cg("smaCrimp", () => {
      const g = G2.cyl(2.2, 6, 16);
      G2.xf(g, [0, -12, 0]);
      return g;
    }), [0, 0, 0]);
    for (const nd of bk.nodes("smaBulkhead")) n.add(nd);
    const ant = N("smaAntBody");
    ant.add(N("smaCoupling", G2.lathe([[0, 0], [4.2, 0], [4.2, 6], [0, 6]], 6, { crease: 20 }), MAT.goldPin));
    ant.children[0].pos = [0, 2.2, 0];
    ant.add(N("smaCollar", G2.lathe([[0, 0], [3.8, 0], [3.8, 5], [2, 7.5], [0, 7.5]], 24, { crease: 35 }), MAT.plasticBlack));
    ant.children[1].pos = [0, 8.2, 0];
    const stem = N("smaStem", G2.cyl(1.7, 34, 14), MAT.shrinkBlack);
    stem.pos = [0, 15.7 + 17, 0];
    ant.add(stem);
    const dome = N("smaDome", G2.sphere(11.5, 28, 16), M({ color: hex(color), rough: 0.35, clear: 0.6, opacity: 0.9, transparent: true }));
    dome.scl = [1, 0.62, 1];
    dome.pos = [0, 56, 0];
    ant.add(dome);
    const el3 = [];
    for (let k = 0; k < 4; k++) {
      const t = G2.torus(6, 0.5, 18, 5, Math.PI * 1.25);
      G2.xf(t, [0, 0, 0], [0.75, k * Math.PI / 2, 0]);
      el3.push(t);
    }
    const lobes = N("smaLobes", G2.merge(el3), MAT.copper);
    lobes.pos = [0, 56, 0];
    ant.add(lobes);
    n.add(ant);
    n.ud = { rear: [0, -15, 0], tip: [0, 63, 0] };
    return n;
  }
  function buildSky04X() {
    const g = N("sky04x");
    const Wd = 185, Ht = 70, Dp = 62, y0 = 4;
    const shell = M({ color: hex("#1b1c1f"), rough: 0.62, clear: 0.2 });
    const body = N("s4Body", G2.rbox(Wd, Ht, Dp, 12, 4), shell);
    body.pos = [0, y0 + Ht / 2, 0];
    g.add(body);
    const fas = N("s4Fascia", G2.rbox(Wd - 74, Ht - 14, 3, 8, 3), M({ color: hex("#0f1012"), rough: 0.22, clear: 0.9 }));
    fas.pos = [8, y0 + Ht / 2, -Dp / 2 - 1.2];
    g.add(fas);
    const acc = N("s4Accent", G2.rbox(Wd - 20, 1.6, 1.2, 0.6, 2), MAT.aluRaw);
    acc.pos = [0, y0 + 9, -Dp / 2 - 0.4];
    g.add(acc);
    const logo = lbl(70, 10, 1050, 150, [{ t: "SKYZONE", s: 118, w: 900, c: "rgba(235,236,240,0.92)", ls: 10 }]);
    logo.rot = [Math.PI / 2, 0, Math.PI];
    logo.pos = [8, y0 + Ht / 2 + 6, -Dp / 2 - 2.75];
    g.add(logo);
    const mdl = lbl(52, 7, 780, 105, [{ t: "SKY04X PRO", s: 70, w: 800, c: "rgba(200,200,205,0.85)", ls: 3 }]);
    mdl.rot = [Math.PI / 2, 0, Math.PI];
    mdl.pos = [8, y0 + Ht / 2 - 8, -Dp / 2 - 2.75];
    g.add(mdl);
    const mod = N("s4Module");
    const mb = N("s4ModBody", G2.rbox(34, 52, 14, 3, 3), M({ color: hex("#2a2c31"), rough: 0.5 }));
    mod.add(mb);
    const ml = lbl(28, 9, 560, 180, [{ t: "SteadyView", s: 92, w: 800, c: "rgba(240,240,244,0.9)" }, { t: "V3.3 \xB7 48CH", s: 64, w: 700, c: "rgba(200,200,205,0.85)" }]);
    ml.rot = [Math.PI / 2, 0, Math.PI];
    ml.pos = [0, 6, -7.05];
    mod.add(ml);
    const ants = [];
    for (const x of [-9, 9]) {
      const a = buildSMAAntenna(x < 0 ? "#1f5fd1" : "#3a3c40");
      a.pos = [x, 26, 0];
      a.rot = [0, 0, x < 0 ? 0.18 : -0.18];
      mod.add(a);
      ants.push(a);
    }
    mod.pos = [-Wd / 2 + 22, y0 + Ht / 2 + 2, -Dp / 2 - 6];
    g.add(mod);
    const fan = N("s4Fan");
    const fr = N("s4FanFrame", G2.rbox(30, 30, 6, 3, 3), M({ color: hex("#232428"), rough: 0.5 }));
    fan.add(fr);
    const gr = [];
    for (let k = 0; k < 5; k++) {
      const t = G2.torus(3 + k * 2.6, 0.45, 32, 4);
      G2.xf(t, [0, 0, -3.1], [Math.PI / 2, 0, 0]);
      gr.push(t);
    }
    fan.add(N("s4Grille", G2.merge(gr), MAT.aluGun));
    fan.pos = [Wd / 2 - 22, y0 + Ht / 2 + 4, -Dp / 2 - 2.6];
    g.add(fan);
    const cb = new Batch();
    cb.add(MAT.aluBlack, cg("s4wheel", () => {
      const c = G2.cyl(6.5, 5, 28);
      G2.xf(c, [0, 0, 0], [0, 0, Math.PI / 2]);
      return c;
    }), [64, y0 + Ht + 1.4, -6]);
    for (const [x, z] of [[40, -14], [48, -14], [56, -14], [-60, -12], [-50, -12]]) cb.add(MAT.plasticDark, cg("s4btn", () => G2.cyl(2.8, 2.2, 18)), [x, y0 + Ht + 0.8, z]);
    cb.add(MAT.aluGun, cg("s4ipd", () => G2.rbox(16, 3, 6, 1.4, 2)), [-20, y0 - 1, 2]);
    cb.add(MAT.aluBlack, cg("s4focus", () => {
      const c = G2.cyl(5.5, 4.2, 24);
      return c;
    }), [20, y0 - 1.6, 2]);
    const px = Wd / 2 + 0.2;
    for (const [y, z, w, h2] of [[y0 + 52, -8, 7, 7], [y0 + 40, -8, 6, 6], [y0 + 30, -8, 9, 3.4], [y0 + 20, -8, 12, 4.6], [y0 + 52, 10, 6, 6], [y0 + 40, 10, 6, 6], [y0 + 28, 10, 12, 2]]) cb.add(MAT.hole, cg("s4port" + w + h2, () => G2.rbox(1, h2, w, Math.min(1, h2 * 0.3), 1)), [px, y, z]);
    for (const nd of cb.nodes("s4Ctl")) g.add(nd);
    const pl = lbl(44, 7, 880, 140, [{ t: "DC \xB7 HT \xB7 USB-C \xB7 HDMI IN      EAR \xB7 AV IN \xB7 SD", s: 52, w: 700, c: "rgba(200,200,205,0.85)" }]);
    pl.rot = [Math.PI / 2, 0, -Math.PI / 2];
    pl.pos = [px + 0.1, y0 + 63, 1];
    g.add(pl);
    const lens = new Batch();
    for (const x of [-32, 32]) {
      lens.add(MAT.glass, cg("s4lens", () => {
        const s = G2.sphere(14, 32, 14);
        G2.xf(s, [0, 0, 0], [0, 0, 0], [1, 1, 0.25]);
        return s;
      }), [x, y0 + 38, Dp / 2 - 2]);
      lens.add(MAT.lensRing, cg("s4lring", () => {
        const t = G2.torus(14.6, 1.4, 40, 8);
        G2.xf(t, [0, 0, 0], [Math.PI / 2, 0, 0]);
        return t;
      }), [x, y0 + 38, Dp / 2 - 1]);
    }
    for (const nd of lens.nodes("s4Lens")) g.add(nd);
    const fb = new Batch();
    const zf = Dp / 2 + 10;
    fb.add(MAT.foam, cg("s4fT", () => G2.rbox(168, 12, 20, 5, 2)), [0, y0 + 58, zf]);
    fb.add(MAT.foam, cg("s4fB", () => G2.rbox(168, 10, 20, 4, 2)), [0, y0 + 14, zf]);
    fb.add(MAT.foam, cg("s4fS", () => G2.rbox(14, 40, 20, 5, 2)), [-77, y0 + 36, zf]);
    fb.add(MAT.foam, cg("s4fS", () => G2.rbox(14, 40, 20, 5, 2)), [77, y0 + 36, zf]);
    fb.add(MAT.foam, cg("s4fN", () => G2.rbox(26, 16, 20, 6, 2)), [0, y0 + 20, zf]);
    for (const nd of fb.nodes("s4Foam")) g.add(nd);
    const strap = N("s4Strap", G2.tube(G2.catmull([[-90, y0 + 38, 22], [-100, y0 + 16, 60], [-86, 1.6, 112], [-30, 1.4, 150], [30, 1.4, 150], [86, 1.6, 112], [100, y0 + 16, 60], [90, y0 + 38, 22]], 6), 0, 0, { flat: [26, 2.2] }), MAT.strap);
    strap.ud.noFrame = true;
    g.add(strap);
    g.ud = { av: [px + 1.5, y0 + 40, 10], hdmi: [px + 1.5, y0 + 20, -8], dc: [px + 1.5, y0 + 52, -8], mod, fan, ants };
    return g;
  }

