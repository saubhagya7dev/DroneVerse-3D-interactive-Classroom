  // src/fibre.js
  var lbl2 = (w, h2, pw, ph, lines, opt) => decal(w, h2, label(pw, ph, lines, opt));
  var latheZ = (name, prof, mat2, seg = 48, opt = {}) => {
    const n = N(name, G2.lathe(prof, seg, opt), mat2);
    n.rot = [Math.PI / 2, 0, 0];
    return n;
  };
  var FM = null;
  function mats() {
    if (FM) return FM;
    const c = cv(256, 256);
    const x = c.getContext("2d");
    x.fillStyle = "#c9dcec";
    x.fillRect(0, 0, 256, 256);
    for (let k = -256; k < 512; k += 4) {
      x.strokeStyle = k / 4 % 2 ? "rgba(70,100,135,0.34)" : "rgba(255,255,255,0.42)";
      x.lineWidth = 1.6;
      x.beginPath();
      x.moveTo(0, k);
      x.lineTo(256, k + 14);
      x.stroke();
    }
    for (let k = -256; k < 512; k += 64) {
      x.strokeStyle = "rgba(60,85,115,0.25)";
      x.lineWidth = 1;
      x.beginPath();
      x.moveTo(0, k + 40);
      x.lineTo(256, k);
      x.stroke();
    }
    const s = cv(256, 256);
    const y = s.getContext("2d");
    y.fillStyle = "#7f95a8";
    y.fillRect(0, 0, 256, 256);
    for (let r = 0; r < 18; r++) for (let q = 0; q < 18; q++) {
      const cx = q * 14.2 + (r % 2 ? 7.1 : 0), cy = r * 14.2;
      y.fillStyle = "#d7e6f2";
      y.beginPath();
      y.arc(cx, cy, 6.6, 0, 7);
      y.fill();
      y.fillStyle = "#9fb6c9";
      y.beginPath();
      y.arc(cx, cy, 2.6, 0, 7);
      y.fill();
    }
    FM = {
      pack: M({ color: [1, 1, 1], map: R.tex(c), rough: 0.32, clear: 0.7 }),
      cut: M({ color: [1, 1, 1], map: R.tex(s), rough: 0.5, side: true }),
      fibre: M({ color: hex("#e6eef6"), rough: 0.25, clear: 0.8 }),
      buffer900: M({ color: hex("#f2c300"), rough: 0.45, clear: 0.3 }),
      // single-mode tight buffer = yellow
      jacket2: M({ color: hex("#f0bf10"), rough: 0.55 }),
      pc: M({ color: hex("#eef5ff"), rough: 0.06, opacity: 0.2, transparent: true, clear: 1, side: true }),
      funnel: M({ color: hex("#2a2d33"), rough: 0.35, opacity: 0.62, transparent: true, clear: 0.6, side: true }),
      petg: M({ color: hex("#1e2024"), rough: 0.55, clear: 0.2 }),
      petgCore: M({ color: hex("#33363c"), rough: 0.5 }),
      zirconia: M({ color: hex("#f4f1ea"), rough: 0.12, clear: 0.8 }),
      bootBlue: M({ color: hex("#1f5fd1"), rough: 0.45 }),
      chrome: M({ color: hex("#d9dce1"), metal: 1, rough: 0.16 }),
      brass: M({ color: hex("#c9a24a"), metal: 1, rough: 0.3 }),
      velcro: M({ color: hex("#18191b"), rough: 0.95 }),
      gsBody: M({ color: hex("#202226"), metal: 0.8, rough: 0.4 }),
      module: M({ color: hex("#2b3038"), metal: 0.8, rough: 0.36 })
    };
    return FM;
  }
  function fibreMats() {
    return mats();
  }
  function slab(pts, d) {
    const e = G2.extrude(pts, [], d, { uvs: 1 / 7 });
    return G2.merge([e.caps, e.sides]);
  }
  function fcConnector(bootMat) {
    const f = mats();
    const n = N("fcConn");
    const fer = N("ferrule", (() => {
      const g = G2.cyl(1.25, 12, 16);
      G2.xf(g, [0, 0, -4], [Math.PI / 2, 0, 0]);
      return g;
    })(), f.zirconia);
    n.add(fer);
    const nut = N("fcNut", (() => {
      const g = G2.lathe([[3.6, 0], [4.4, 0], [4.4, 9], [3.6, 9]], 24, { crease: 30 });
      G2.xf(g, [0, 0, -2], [-Math.PI / 2, 0, 0]);
      return g;
    })(), f.chrome);
    n.add(nut);
    const kn = [];
    for (let k = 0; k < 7; k++) {
      const t = G2.torus(4.42, 0.14, 28, 4);
      G2.xf(t, [0, 0, -3 - k * 1.1]);
      kn.push(t);
    }
    n.add(N("fcKnurl", G2.merge(kn), MAT.steelDark));
    const key = N("fcKey", G2.box(1.2, 1.4, 3), f.chrome);
    key.pos = [0, 3.2, -0.8];
    n.add(key);
    const body = N("fcBody", (() => {
      const g = G2.lathe([[0, 0], [3.3, 0], [3.3, 8], [2.9, 9], [0, 9]], 20, { crease: 30 });
      G2.xf(g, [0, 0, -11], [-Math.PI / 2, 0, 0]);
      return g;
    })(), f.chrome);
    n.add(body);
    const boot = N("fcBoot", (() => {
      const g = G2.lathe([[0, 0], [3.1, 0], [2.6, 5], [1.8, 10], [1.2, 14], [0, 14]], 20, { crease: 40 });
      G2.xf(g, [0, 0, -20], [-Math.PI / 2, 0, 0]);
      return g;
    })(), bootMat || f.bootBlue);
    n.add(boot);
    n.ud = { tail: [0, 0, -34], len: 34 };
    return n;
  }
  function fcAdapter() {
    const f = mats();
    const n = N("fcAdapter");
    n.add(N("fcaFlange", G2.rbox(16, 16, 1.6, 1.2, 2), f.chrome));
    const bar = N("fcaBarrel", (() => {
      const g = G2.lathe([[1.6, 0], [3.9, 0], [3.9, 18], [1.6, 18]], 24, { crease: 30 });
      G2.xf(g, [0, 0, -9], [-Math.PI / 2, 0, 0]);
      return g;
    })(), MAT.aluRaw);
    n.add(bar);
    const th = [];
    for (let k = 0; k < 14; k++) {
      const t = G2.torus(3.95, 0.12, 24, 4);
      G2.xf(t, [0, 0, -8.5 + k * 1.25]);
      th.push(t);
    }
    n.add(N("fcaThread", G2.merge(th), MAT.steel));
    const sl = N("fcaSleeve", (() => {
      const g = G2.tubeCyl(1.6, 1.26, 17, 16);
      G2.xf(g, [0, 0, 0], [Math.PI / 2, 0, 0]);
      return g;
    })(), mats().zirconia);
    n.add(sl);
    const sb = new Batch();
    for (const s of [-1, 1]) sb.add(MAT.screwBlack, screwM3(4, "button", 2), [s * 5.6, s * 5.6, 0.8], [-Math.PI / 2, 0, 0]);
    for (const nd of sb.nodes("fcaScrews")) n.add(nd);
    return n;
  }
  var SPOOL = { core: 25, coreIn: 22, packR: 40, z0: -57, z1: 30, zt: 42, km: 5 };
  function buildSpoolAssembly() {
    const f = mats();
    const assy = N("spoolAssy");
    const spool = N("spool");
    spool.pos = [0, -55, 10];
    assy.add(spool);
    const bobProf = [[22, -60], [45, -60], [45, -57], [25, -57], [25, 44], [24, 48], [21, 51.5], [16, 54], [8, 55.5], [0, 56], [0, 53], [7, 52.6], [14, 51], [19, 48], [22, 44], [22, -60]];
    const halves = { L: N("spoolHalfL"), Rt: N("spoolHalfR") };
    for (const [k, a0, a1] of [["L", Math.PI / 2, Math.PI * 1.5], ["Rt", -Math.PI / 2, Math.PI / 2]]) {
      const h2 = halves[k];
      h2.add(latheZ("bobbin" + k, bobProf, f.petgCore, 36, { a0, a1, crease: 50 }));
      h2.add(latheZ("pack" + k, [[25, -57], [40, -57], [40, 30], [33, 36.4], [26.5, 42], [25, 42]], f.pack, 64, { a0, a1, crease: 30, uvs: 1 / 6 }));
      spool.add(h2);
    }
    const secPack = (s) => slab([[-57, s * 25], [-57, s * 40], [30, s * 40], [36.4, s * 33], [42, s * 26.5], [42, s * 25]], 0.3);
    const secBob = (s) => slab(bobProf.slice(0, 15).map(([r, z]) => [z, s * r]), 0.25);
    for (const s of [1, -1]) {
      const sp2 = N("packSection", secPack(s), f.cut);
      sp2.rot = [0, -Math.PI / 2, 0];
      sp2.pos = [0.02, 0, 0];
      halves.L.add(sp2);
      const sb = N("bobSection", secBob(s), MAT.tpu);
      sb.rot = [0, -Math.PI / 2, 0];
      sb.pos = [0.01, 0, 0];
      halves.L.add(sb);
    }
    const canG = N("canisterG");
    spool.add(canG);
    const rearG = N("rearG");
    spool.add(rearG);
    const tube2 = latheZ("canister", [[48, -62], [48, 60], [46.5, 60], [46.5, -62], [48, -62]], f.pc, 64, { crease: 60 });
    canG.add(tube2);
    const bands = new Batch();
    for (const z of [-60, 58]) bands.add(f.petg, cg("spBand", () => {
      const g = G2.tubeCyl(49, 47.6, 4, 64);
      G2.xf(g, [0, 0, 0], [Math.PI / 2, 0, 0]);
      return g;
    }), [0, 0, z]);
    for (const nd of bands.nodes("spoolBands")) canG.add(nd);
    const tl = lbl2(60, 9, 1200, 180, [{ t: "G.657.A2  \xB7  5 000 m  \xB7  \xD8 250 \xB5m", s: 100, w: 800, c: "rgba(30,34,40,0.85)" }]);
    tl.rot = [0, 0, 0];
    tl.pos = [0, 48.15, -10];
    canG.add(tl);
    const cap = latheZ("frontCap", [[0, -62], [49, -62], [49, -68.6], [48, -70], [6, -70], [6, -71.5], [0, -71.5]], f.petg, 64, { crease: 40 });
    spool.add(cap);
    const cb = new Batch();
    for (let k = 0; k < 3; k++) {
      const a = Math.PI / 2 + k * Math.PI * 2 / 3;
      cb.add(MAT.screwBlack, cg("csk", () => {
        const g = G2.lathe([[0, 0], [2.9, 0], [1.5, 1.6], [0, 1.6]], 18, { crease: 40 });
        G2.xf(g, [0, 0, 0], [-Math.PI / 2, 0, 0]);
        return g;
      }), [Math.cos(a) * 38, Math.sin(a) * 38, -70.1]);
    }
    for (const x of [-15, 15]) cb.add(f.brass, cg("insert", () => {
      const g = G2.tubeCyl(2.6, 1.5, 1, 16);
      G2.xf(g, [0, 0, 0], [Math.PI / 2, 0, 0]);
      return g;
    }), [x, 8, -70.3]);
    cb.add(MAT.rubber, cg("grommet", () => {
      const g = G2.lathe([[1, 0], [4.2, 0], [4.2, 1.2], [3.2, 1.6], [1, 1.6]], 20, { crease: 40 });
      G2.xf(g, [0, 0, 0], [-Math.PI / 2, 0, 0]);
      return g;
    }), [0, 0, -71.5]);
    for (const nd of cb.nodes("capHW")) spool.add(nd);
    const capL = lbl2(46, 14, 920, 280, [{ t: "FIBRE SPOOL \xB7 5 km", s: 84, w: 900, c: "rgba(235,236,240,0.92)" }, { t: "SM G.657.A2 \xB7 1310/1550 nm \xB7 axial payout", s: 48, w: 700, c: "rgba(200,200,205,0.85)" }]);
    capL.rot = [Math.PI / 2, 0, Math.PI];
    capL.pos = [0, -26, -70.05];
    spool.add(capL);
    const ring = latheZ("rearRing", [[46.5, 60], [49.5, 60], [49.5, 64], [46, 64], [46.5, 60]], f.petg, 64, { crease: 50 });
    rearG.add(ring);
    const fun = latheZ("funnel", [[46, 64], [41, 70], [30, 78], [18, 85], [8, 90], [5.6, 91], [4.6, 91], [7, 89.5], [17, 84], [29, 77], [40, 69.4], [45, 64]], f.funnel, 48, { crease: 30 });
    rearG.add(fun);
    const ribs = new Batch();
    for (let k = 0; k < 4; k++) {
      const a = Math.PI / 4 + k * Math.PI / 2;
      ribs.add(f.petg, cg("fRib", () => {
        const g = G2.box(1.4, 3, 36);
        G2.xf(g, [0, 0, 0], [0.86, 0, 0]);
        return g;
      }), [Math.cos(a) * 27.5, Math.sin(a) * 27.5, 77], [0, 0, a - Math.PI / 2]);
    }
    for (const nd of ribs.nodes("funnelRibs")) rearG.add(nd);
    const eye = latheZ("eyeletHolder", [[1.6, 89], [5.4, 89], [5.4, 95], [4.2, 96.4], [2, 96.4], [1.6, 95]], MAT.aluBlack, 32, { crease: 40 });
    rearG.add(eye);
    const bead = N("eyelet", G2.torus(1.75, 0.95, 28, 10), f.zirconia);
    bead.pos = [0, 0, 96.6];
    rearG.add(bead);
    const tr = latheZ("trumpet", [[2.6, 96.8], [3.6, 97], [5.6, 101.5], [5, 102.2], [2.8, 98], [2.6, 96.8]], MAT.rubber, 24, { crease: 50 });
    rearG.add(tr);
    const inner = N("spoolInner");
    const slot = N("coreSlot", G2.box(1.6, 3.4, 6), MAT.hole);
    slot.pos = [0, 23.5, -51];
    inner.add(slot);
    const bare = G2.tube(G2.catmull([[0, 25.2, -48], [0, 24, -50], [0, 21.5, -51], [2, 17, -47], [3.5, 13, -42], [4, 12, -40.5]], 6), 0.22, 6);
    inner.add(N("innerEnd", bare, f.fibre));
    const sp = N("spliceSleeve", (() => {
      const g = G2.cyl(1.6, 40, 16);
      G2.xf(g, [0, 0, 0], [Math.PI / 2, 0, 0]);
      return g;
    })(), MAT.heatClear);
    sp.pos = [4, 12, -20.5];
    sp.cast = false;
    inner.add(sp);
    const rod = N("spliceRod", (() => {
      const g = G2.cyl(0.55, 37, 10);
      G2.xf(g, [0, 0, 0], [Math.PI / 2, 0, 0]);
      return g;
    })(), MAT.steel);
    rod.pos = [4, 13, -20.5];
    inner.add(rod);
    const glassJ = N("spliceGlass", (() => {
      const g = G2.cyl(0.16, 38, 6);
      G2.xf(g, [0, 0, 0], [Math.PI / 2, 0, 0]);
      return g;
    })(), f.fibre);
    glassJ.pos = [4, 11.3, -20.5];
    inner.add(glassJ);
    const pig = [[4, 12, -0.5], [6, 10, 3], [12, 2, 2]];
    for (let k = 0; k <= 26; k++) {
      const a = 0.2 + k / 26 * Math.PI * 4;
      pig.push([Math.cos(a) * 15, Math.sin(a) * 15, 0 - k / 26 * 30]);
    }
    pig.push([8, 6, -36], [2, 2, -46], [0, 0, -56], [0, 0, -66], [0, 0, -72]);
    inner.add(N("pigtailCoil", G2.tube(G2.catmull(pig, 4), 0.45, 7), f.buffer900));
    const clip = N("coilClip", G2.rbox(8, 4, 34, 1.2, 2), MAT.tpu);
    clip.pos = [0, -15.5, -15];
    inner.add(clip);
    spool.add(inner);
    const balloon = N("balloon");
    balloon.add(N("balloonFibre", G2.tube(G2.catmull([[33.5, 0, 36.4], [36, 7, 44], [31, 16, 54], [20, 17, 66], [10, 11, 78], [4, 5, 87], [1, 1.5, 93], [0, 0, 97]], 6), 0.3, 6), f.fibre));
    spool.add(balloon);
    const prof = [];
    prof.push([-27, 0], [27, 0], [31, -4], [36, -20]);
    for (let k = 0; k <= 24; k++) {
      const a = Math.acos(36 / 48.5) + k / 24 * (Math.PI - 2 * Math.acos(36 / 48.5));
      prof.push([Math.cos(a) * 48.5, -55 + Math.sin(a) * 48.5]);
    }
    prof.push([-36, -20], [-31, -4]);
    const sled = N("spoolSled", slab(prof, 118), f.petg);
    sled.pos = [0, 0, -60];
    assy.add(sled);
    const sh = new Batch();
    for (const [x, z] of [[15.25, 23.75], [-15.25, 23.75], [15.25, 54.25], [-15.25, 54.25], [10.75, -50], [-10.75, -50]]) {
      sh.add(MAT.screwBlack, screwM3(16), [x, -6.4, z], [Math.PI, 0, 0]);
    }
    for (const [x, z] of [[15.25, 23.75], [-15.25, 23.75], [15.25, 54.25], [-15.25, 54.25]]) sh.add(MAT.screwBlack, cg("nylocS", () => G2.lathe([[1.6, 0], [3.15, 0], [3.15, 4], [1.6, 4]], 6, { crease: 20 })), [x, 3, z]);
    for (const nd of sh.nodes("sledHW")) assy.add(nd);
    for (const z of [-28, 34]) {
      const path = [];
      const a0 = Math.acos(37 / 49.6);
      for (let k = 0; k <= 40; k++) {
        const a = a0 - k / 40 * (Math.PI * 2 - (Math.PI - 2 * a0));
        path.push([Math.cos(a) * 49.6, -55 + Math.sin(a) * 49.6, z]);
      }
      path.push([-30, -12, z], [0, -10.5, z], [30, -12, z], path[0].slice());
      const s = N("spoolStrap", G2.tube(G2.catmull(path, 3), 0, 0, { flat: [20, 1.5] }), f.velcro);
      assy.add(s);
      const bk = N("strapBuckle", G2.rbox(4, 6, 22, 1, 2), MAT.plasticBlack);
      bk.pos = [46, -78, z];
      bk.rot = [0, 0, -0.5];
      assy.add(bk);
    }
    spool.ud = { halves, tube: tube2, cap, ring, fun, eye, bead, inner, balloon, tr, canG, rearG };
    assy.ud = { spool, sled };
    return assy;
  }
  function buildSkyModule(variant = "cvbs") {
    const f = mats();
    const n = N("skyModule_" + variant);
    const W = 40, H = 30, Dz = 13;
    const shell = N("smShell", G2.rbox(W, H, Dz, 2.4, 3), f.module);
    n.add(shell);
    const lid = N("smLid", G2.rbox(W - 2, 2.2, Dz - 2, 1, 2), f.module);
    lid.pos = [0, H / 2 + 0.6, 0];
    n.add(lid);
    const fins = [];
    for (let k = 0; k < 7; k++) {
      const g = G2.rbox(1.2, 2.4, Dz - 3, 0.4, 1);
      G2.xf(g, [-15 + k * 5, H / 2 + 2.6, 0]);
      fins.push(g);
    }
    const fn = N("smFins", G2.merge(fins), f.module);
    n.add(fn);
    const front = lbl2(32, 14, 900, 400, [{ t: "FIBRE SKY", s: 120, w: 900, c: "rgba(235,236,240,0.92)" }, { t: variant === "hdmi" ? "HDMI \xB7 1080p60" : "CVBS \xB7 PAL/NTSC", s: 76, w: 700, c: "rgba(200,200,205,0.85)" }, { t: "TX 1310 nm \xB7 RX 1550 nm", s: 64, w: 600, c: "rgba(180,180,185,0.8)" }]);
    front.rot = [Math.PI / 2, 0, Math.PI];
    front.pos = [0, -1, -Dz / 2 - 0.02];
    n.add(front);
    const ledP = N("smLedP", G2.box(1.4, 1, 0.6), M({ color: hex("#ff3b30"), emis: [0.9, 0.06, 0.04], rough: 0.3 }));
    ledP.pos = [-14, 11, -Dz / 2 - 0.1];
    n.add(ledP);
    const ledL = N("smLedL", G2.box(1.4, 1, 0.6), M({ color: hex("#30ff6a"), emis: [0.06, 0.95, 0.2], rough: 0.3 }));
    ledL.pos = [-10, 11, -Dz / 2 - 0.1];
    n.add(ledL);
    const ad = fcAdapter();
    ad.rot = [Math.PI / 2, 0, 0];
    ad.pos = [8, -H / 2 - 0.8, 0];
    n.add(ad);
    const conn = fcConnector();
    conn.rot = [-Math.PI / 2, 0, 0];
    conn.pos = [8, -H / 2 - 0.8, 0];
    n.add(conn);
    const hdr = N("smGHhdr", G2.rbox(9.4, 4.4, 5.2, 0.4, 1), MAT.connWhite);
    hdr.pos = [-8, H / 2 + 2.4, 1];
    n.add(hdr);
    const gh = jstGH(6);
    gh.rot = [-Math.PI / 2, 0, 0];
    gh.pos = [-8, H / 2 + 6.2, 1];
    n.add(gh);
    const pinL = lbl2(12, 3, 600, 150, [{ t: "G V TX RX G VID", s: 64, w: 800, c: "rgba(220,220,224,0.9)", f: "Consolas, monospace" }]);
    pinL.pos = [-8, H / 2 + 1.75, -4.6];
    n.add(pinL);
    let hdmi = null;
    if (variant === "hdmi") {
      hdmi = N("smMiniHDMI", G2.rbox(11.2, 3.4, 8, 0.6, 2), MAT.steel);
      hdmi.pos = [10, H / 2 + 2.6, 1];
      n.add(hdmi);
      const pl = N("smHDMIplug", G2.rbox(12, 4.4, 10, 1, 2), MAT.plasticBlack);
      pl.rot = [-Math.PI / 2, 0, 0];
      pl.pos = [10, H / 2 + 8.2, 1];
      n.add(pl);
    }
    const inner = N("smInner");
    const P = new PCBPainter(36, 11, 40, { mask: "#123c2a", seed: 17 });
    P.randomTraces(26);
    P.silk("LD", 4, 2, 0.8);
    P.silk("TIA", 12, 2, 0.8);
    P.silk("MCU", 22, 2, 0.8);
    const pcb = board("smPCB", 36, 11, 1, [], P, null, { r: 1 });
    pcb.pos = [0, -6, 0];
    inner.add(pcb);
    const bosa = N("bosa");
    const bb = N("bosaBody", G2.rbox(6, 6, 9, 1, 2), MAT.aluRaw);
    bosa.add(bb);
    const to1 = N("toLaser", (() => {
      const g = G2.lathe([[0, 0], [2.8, 0], [2.8, 1], [2.3, 1], [2.3, 4.5], [0, 4.5]], 20, { crease: 40 });
      return g;
    })(), MAT.gold);
    to1.pos = [0, -3, 0];
    to1.rot = [Math.PI, 0, 0];
    bosa.add(to1);
    const to2 = N("toPD", (() => {
      const g = G2.lathe([[0, 0], [2.4, 0], [2.4, 1], [2, 1], [2, 3.6], [0, 3.6]], 20, { crease: 40 });
      return g;
    })(), MAT.gold);
    to2.pos = [3, 0, 0];
    to2.rot = [0, 0, -Math.PI / 2];
    bosa.add(to2);
    const leads = new Batch();
    for (const dx of [-1, 0, 1]) leads.add(MAT.tin, cg("toLead", () => G2.cyl(0.22, 4, 6)), [dx * 1.1, -9.3, 0]);
    for (const nd of leads.nodes("toLeads")) bosa.add(nd);
    bosa.pos = [8, -2.4, 0];
    inner.add(bosa);
    const ld = ic("U1", 3, 3, 0.8, { type: "qfn", nside: 4, mark: ["LDD"], ppm: 80 });
    ld.rot = [-Math.PI / 2, 0, 0];
    ld.pos = [-1, -5, -1.2];
    const chips = [["LD drv", 3, 3, -4], ["TIA/LA", 3, 3, 0], ["MCU", 5, 5, -12], [variant === "hdmi" ? "HDMI enc" : "Video mod", 6, 6, -2]];
    const cy = N("smChips");
    chips.forEach(([m, w, d, x], i) => {
      const c = ic("U" + (i + 1), w, d, 0.9, { type: "qfn", nside: 5, mark: [m], ppm: 60 });
      c.pos = [x + (i === 3 ? 14 : 0), -5, i === 3 ? 2 : -2];
      cy.add(c);
    });
    inner.add(cy);
    const ind = N("smInd", G2.rbox(4, 2.4, 4, 0.6, 2), M({ color: hex("#2b2c30"), rough: 0.5 }));
    ind.pos = [-14, -3.8, 2];
    inner.add(ind);
    const sb = new Batch();
    for (const [x, z] of [[-17, -3], [-16, 3.5], [-9, 3.6], [-6, -3.6], [2, 3.6], [4, -3.6], [14, 3.6], [16, -3.6]]) addSMD(sb, "cap", "0603", x, z, -5, 0);
    for (const nd of sb.nodes("smSMD")) inner.add(nd);
    inner.visible = false;
    n.add(inner);
    const so = new Batch();
    for (const x of [-15, 15]) so.add(MAT.nylonWhite, cg("smSO", () => {
      const g = G2.tubeCyl(2.5, 1.5, 14.5, 6);
      G2.xf(g, [0, 0, 0], [Math.PI / 2, 0, 0]);
      return g;
    }), [x, 6, Dz / 2 + 7.25]);
    for (const nd of so.nodes("smStandoffs")) n.add(nd);
    n.ud = { gh: (k) => [-8 + gh.ud.pinX(k), H / 2 + 8.6, 1], hdmiIn: [10, H / 2 + 13.2, 1], connTail: [8, -H / 2 - 0.8 - 34, 0], inner, lid, shell, fins: fn, ledL, front };
    return n;
  }
  function buildGroundStation(variant = "cvbs") {
    const f = mats();
    const n = N("groundStation_" + variant);
    const W = 120, H = 38, D2 = 90, y0 = 4;
    const body = N("gsBody", G2.rbox(W, H, D2, 4, 3), f.gsBody);
    body.pos = [0, y0 + H / 2, 0];
    n.add(body);
    const fins = [];
    for (let k = 0; k < 11; k++) {
      const g = G2.rbox(2, 5, D2 - 14, 0.8, 2);
      G2.xf(g, [-50 + k * 10, y0 + H + 2.2, 0]);
      fins.push(g);
    }
    n.add(N("gsFins", G2.merge(fins), f.gsBody));
    const feet = new Batch();
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) feet.add(MAT.rubber, cg("gsFoot", () => G2.cyl(6, 4, 18)), [sx * 50, 2, sz * 36]);
    for (const nd of feet.nodes("gsFeet")) n.add(nd);
    const top = lbl2(80, 22, 1400, 380, [{ t: "FIBRE GROUND MODULE", s: 120, w: 900, c: "rgba(235,236,240,0.9)" }, { t: (variant === "hdmi" ? "HDMI OUT" : "AV OUT (CVBS)") + " \xB7 CRSF/SBUS IN \xB7 7\u201326 V", s: 70, w: 700, c: "rgba(190,195,200,0.85)" }, { t: "TX 1550 nm \xB7 RX 1310 nm \xB7 WDM \xB7 FC/UPC", s: 64, w: 600, c: "rgba(170,175,180,0.8)" }]);
    top.pos = [0, y0 + H + 4.75, 0];
    top.rot = [0, Math.PI, 0];
    const plate2 = N("gsTopPlate", G2.rbox(84, 0.6, 26, 1, 1), M({ color: hex("#2d3036"), rough: 0.5 }));
    plate2.pos = [0, y0 + H + 4.4, 0];
    n.add(plate2, top);
    const ad = fcAdapter();
    ad.pos = [-30, y0 + 20, -D2 / 2 - 0.8];
    n.add(ad);
    const conn = fcConnector();
    conn.rot = [0, Math.PI, 0];
    conn.pos = [-30, y0 + 20, -D2 / 2 - 0.8];
    n.add(conn);
    const ledP = N("gsLedP", G2.cyl(1.6, 1.2, 14), M({ color: hex("#ff3b30"), emis: [0.9, 0.06, 0.04], rough: 0.3 }));
    ledP.rot = [Math.PI / 2, 0, 0];
    ledP.pos = [6, y0 + 26, -D2 / 2 - 0.4];
    n.add(ledP);
    const ledL = N("gsLedL", G2.cyl(1.6, 1.2, 14), M({ color: hex("#30ff6a"), emis: [0.06, 0.95, 0.2], rough: 0.3 }));
    ledL.rot = [Math.PI / 2, 0, 0];
    ledL.pos = [16, y0 + 26, -D2 / 2 - 0.4];
    n.add(ledL);
    const sw = new Batch();
    sw.add(MAT.aluGun, cg("gsTogNut", () => {
      const g = G2.lathe([[0, 0], [3.4, 0], [3.4, 2.4], [0, 2.4]], 6, { crease: 20 });
      G2.xf(g, [0, 0, 0], [-Math.PI / 2, 0, 0]);
      return g;
    }), [40, y0 + 20, -D2 / 2]);
    sw.add(MAT.steel, cg("gsTogLev", () => {
      const g = G2.lathe([[0, 0], [1.3, 0], [1.1, 9], [1.6, 10], [1.6, 11.5], [0, 11.7]], 12, { crease: 40 });
      G2.xf(g, [0, 0, 0], [-Math.PI / 2 - 0.35, 0, 0]);
      return g;
    }), [40, y0 + 20, -D2 / 2 - 2.4]);
    for (const nd of sw.nodes("gsSwitch")) n.add(nd);
    const fl = lbl2(110, 10, 1980, 180, [{ t: "ON / OFF             LINK   PWR                FIBRE IN", s: 74, w: 800, c: "rgba(225,228,232,0.9)" }]);
    fl.rot = [Math.PI / 2, 0, Math.PI];
    fl.pos = [0, y0 + 9, -D2 / 2 - 0.05];
    n.add(fl);
    const xt = xt60Male();
    xt.pos = [-38, y0 + 18, D2 / 2 + 0.5];
    xt.rot = [0, Math.PI, 0];
    n.add(xt);
    const jr = N("gsCRSFhdr", G2.rbox(8.6, 4.2, 6, 0.4, 1), MAT.plasticBlack);
    jr.pos = [-12, y0 + 18, D2 / 2 + 3];
    n.add(jr);
    const jp = jrPlug();
    jp.pos = [-12, y0 + 18, D2 / 2 + 13];
    n.add(jp);
    let vout;
    if (variant === "hdmi") {
      vout = N("gsHDMI", G2.rbox(15, 6, 2, 0.8, 2), MAT.hole);
      vout.pos = [16, y0 + 18, D2 / 2 + 0.4];
      n.add(vout);
      const hp = N("gsHDMIplug", G2.rbox(20, 9, 26, 1.4, 2), MAT.plasticBlack);
      hp.pos = [16, y0 + 18, D2 / 2 + 13];
      n.add(hp);
    } else {
      vout = N("gsAV", G2.lathe([[0, 0], [4, 0], [4, 3], [0, 3]], 20, { crease: 30 }), MAT.aluRaw);
      vout.rot = [Math.PI / 2, 0, 0];
      vout.pos = [16, y0 + 18, D2 / 2];
      n.add(vout);
      const ap = N("gsAVplug", (() => {
        const g = G2.lathe([[0, 0], [3.4, 0], [3.4, 14], [2.4, 18], [1.8, 24], [0, 24]], 18, { crease: 40 });
        G2.xf(g, [0, 0, 0], [Math.PI / 2, 0, 0]);
        return g;
      })(), MAT.plasticBlack);
      ap.pos = [16, y0 + 18, D2 / 2 + 3];
      n.add(ap);
    }
    const usb = N("gsUSB", G2.rbox(9, 3.2, 1, 1.4, 2), MAT.hole);
    usb.pos = [40, y0 + 18, D2 / 2 + 0.3];
    n.add(usb);
    const rl = lbl2(110, 10, 1980, 180, [{ t: "DC IN (XT60)     CRSF IN      " + (variant === "hdmi" ? "HDMI OUT" : " AV OUT ") + "      USB", s: 74, w: 800, c: "rgba(225,228,232,0.9)" }]);
    rl.rot = [Math.PI / 2, 0, 0];
    rl.pos = [0, y0 + 8, D2 / 2 + 0.05];
    n.add(rl);
    const bat = N("gsBattery");
    const bb = N("gsBatBody", G2.rbox(34, 28, 74, 3, 3), MAT.batteryWrap);
    bb.pos = [0, 14, 0];
    bat.add(bb);
    bat.add(Object.assign(lbl2(30, 60, 300, 600, [{ t: "4S", s: 120, w: 900, c: "rgba(230,230,235,0.9)" }, { t: "1500mAh", s: 60, w: 800, c: "rgba(200,200,205,0.85)" }, { t: "14.8V", s: 60, w: 700, c: "rgba(200,200,205,0.85)" }]), { pos: [0, 28.05, 0] }));
    const bx = N("gsBatXT", G2.rbox(16, 8, 7, 1, 2), MAT.xt60);
    bx.pos = [0, 10, -48];
    bat.add(bx);
    bat.pos = [-W / 2 - 28, 0, 6];
    n.add(bat);
    n.ud = { fibreIn: [-30, y0 + 20, -D2 / 2 - 0.8 - 34], crsf: [-12, y0 + 18, D2 / 2 + 20.5], vout: variant === "hdmi" ? [16, y0 + 18, D2 / 2 + 26] : [16, y0 + 18, D2 / 2 + 27], xt: [-38, y0 + 18, D2 / 2 + 14], batXT: [-W / 2 - 28, 10, 6 - 52], ledL, bat };
    return n;
  }
  function buildGroundAnchor() {
    const f = mats();
    const n = N("fibreAnchor");
    const base = N("anchorBase", G2.rbox(44, 10, 22, 2, 2), MAT.plasticDark);
    base.pos = [0, 5, 0];
    n.add(base);
    const groove = N("anchorLid", G2.rbox(40, 2, 10, 1, 2), M({ color: hex("#cfd8e0"), rough: 0.1, opacity: 0.5, transparent: true, clear: 1 }));
    groove.pos = [0, 11, 0];
    n.add(groove);
    const sl = N("anchorSplice", (() => {
      const g = G2.cyl(1.6, 36, 14);
      G2.xf(g, [0, 0, 0], [0, 0, Math.PI / 2]);
      return g;
    })(), MAT.heatClear);
    sl.pos = [0, 10.2, 0];
    n.add(sl);
    const clamp2 = N("anchorClamp", G2.rbox(8, 6, 14, 1, 2), MAT.aluRaw);
    clamp2.pos = [24, 8, 0];
    n.add(clamp2);
    const lab2 = lbl2(30, 6, 600, 120, [{ t: "FIBRE END \xB7 DO NOT STEP", s: 64, w: 800, c: "rgba(240,200,0,0.95)" }]);
    lab2.pos = [-2, 10.05, 7.6];
    n.add(lab2);
    n.ud = { inFibre: [30, 10, 0], outCord: [-24, 9, 0] };
    return n;
  }
  function buildNanoAdapter() {
    const n = N("nanoAdapter");
    const sh = N("naShell", G2.rbox(26, 14, 40, 2.4, 3), M({ color: hex("#2a2c31"), rough: 0.55 }));
    n.add(sh);
    const l = lbl2(22, 26, 440, 520, [{ t: "CRSF", s: 120, w: 900, c: "rgba(235,236,240,0.9)" }, { t: "NANO BAY", s: 70, w: 800, c: "rgba(200,200,205,0.85)" }, { t: "S \xB7 + \xB7 \u2212", s: 70, w: 700, c: "rgba(200,200,205,0.85)" }]);
    l.pos = [0, 7.05, 0];
    l.rot = [0, Math.PI, 0];
    n.add(l);
    const jp = jrPlug();
    jp.pos = [0, 0, -27];
    jp.rot = [0, Math.PI, 0];
    n.add(jp);
    n.ud = { out: [0, 0, -34] };
    return n;
  }

