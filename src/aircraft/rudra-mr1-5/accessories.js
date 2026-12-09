  // src/props.js
  var S2 = G2.shape;
  function buildTable() {
    const t = N("table");
    t.ud.always = true;
    const top = N("tableTop", G2.rbox(2200, 32, 1300, 6, 3), MAT.table);
    top.pos = [0, -16, 0];
    t.add(top);
    // Droneverse brand mark printed on the tabletop.
    const logoCanvas = cv(1244, 240);
    const logoCtx = logoCanvas.getContext("2d");
    const logoTexture = R.tex(logoCanvas, { repeat: false, mip: true });
    const logoImage = new Image();
    logoImage.onload = () => {
      logoCtx.clearRect(0, 0, logoCanvas.width, logoCanvas.height);
      logoCtx.drawImage(logoImage, 0, 0, logoCanvas.width, logoCanvas.height);
      logoTexture.dirty = true;
    };
    logoImage.src = "{{DRONEVERSE_LOGO}}";
    const logoMaterial = M({ color: [1, 1, 1], map: logoTexture, rough: 0.7, decal: true, transparent: true, unlit: true });
    const tableLogo = N("droneverseTableLogo", plane(900, 174), logoMaterial);
    tableLogo.pos = [0, 0.8, 0];
    t.add(tableLogo);
    const legG = G2.cyl(22, 720, 20);
    for (const [x, z] of [[1e3, 560], [-1e3, 560], [1e3, -560], [-1e3, -560]]) {
      const l = N("leg", legG, MAT.tableLeg);
      l.pos = [x, -32 - 360, z];
      t.add(l);
    }
    return t;
  }
  function gearShape(teeth, ro, rr2, holeR = 0.6) {
    const pts = [];
    const n = teeth * 4;
    for (let k = 0; k < n; k++) {
      const a = k / n * Math.PI * 2;
      const ph = k % 4;
      const r = ph === 0 || ph === 1 ? ro : rr2;
      pts.push([Math.cos(a + (ph === 1 || ph === 3 ? 0.15 / teeth : 0)) * r, Math.sin(a) * r]);
    }
    return { outer: pts, holes: [S2.circle(0, 0, holeR, 12)] };
  }
  function gear(teeth, ro, th, mat2 = MAT.nylonWhite) {
    const { outer, holes } = gearShape(teeth, ro, ro - Math.min(0.5, ro * 0.12));
    const r = G2.plate(outer, holes, th, { uvs: 0.2, crease: 50 });
    return N("gear", G2.merge([r.caps, r.sides]), mat2);
  }
  function compound(tBig, rBig, tSmall, rSmall, thB = 1.1, thS = 2.4) {
    const n = N("cgear");
    const a = gear(tBig, rBig, thB);
    const b = gear(tSmall, rSmall, thS);
    b.pos = [0, thB, 0];
    n.add(a, b);
    return n;
  }
  function buildServo(opt = {}) {
    const root = N("servoExhibit");
    const stand = N("stand", G2.rbox(46, 10, 30, 1.5, 2), MAT.acrylic);
    stand.pos = [0, 5, 0];
    stand.cast = false;
    if (opt.stand !== false) root.add(stand);
    const placard = decal(40, 8, label(800, 160, [{ t: "SG90 micro servo \xB7 9 g", s: 64, w: 800, c: "#222" }, { t: "payload release / camera tilt", s: 44, w: 500, c: "#555" }]));
    placard.pos = [0, 10.05, 9];
    if (opt.stand !== false) root.add(placard);
    const sv = N("servo");
    sv.pos = [0, 10, -2];
    root.add(sv);
    const xs = 5.2;
    const blue = MAT.servoBlue;
    const lower = N("caseLower", G2.rbox(22.2, 15.9, 11.8, 0.8, 2), blue);
    lower.pos = [0, 15.9 / 2, 0];
    const earsR = G2.plate(S2.rrect(0, 0, 32.2, 11.8, 1.2, 3), [S2.circle(13.85, 0, 1, 12), S2.circle(-13.85, 0, 1, 12), S2.slot(16.1, 0, 14.6, 0, 0.5, 4), S2.slot(-16.1, 0, -14.6, 0, 0.5, 4)], 2.5, { uvs: 0.1 });
    const ears = N("ears", G2.merge([earsR.caps, earsR.sides]), blue);
    ears.pos = [0, 15.9, 0];
    const upper = N("caseUpper");
    const up = N("cu", G2.rbox(22.2, 4.3, 11.8, 0.8, 2), blue);
    up.pos = [0, 2.15, 0];
    upper.add(up);
    const dome = N("dome", G2.lathe([[0, 0], [5.9, 0], [5.9, 3.2], [5.2, 4], [0, 4]], 32, { crease: 40 }), blue);
    dome.pos = [xs, 4.3, 0];
    upper.add(dome);
    const bump = N("bump", G2.lathe([[0, 0], [3.4, 0], [3.4, 1.6], [2.8, 2.2], [0, 2.2]], 24, { crease: 40 }), blue);
    bump.pos = [-1.2, 4.3, 0];
    upper.add(bump);
    upper.pos = [0, 18.4, 0];
    const lab2 = decal(13, 6.5, label(520, 260, [{ t: "SG90", s: 120, w: 900, c: "rgba(255,255,255,0.95)" }, { t: "MICRO SERVO 9g", s: 52, w: 700, c: "rgba(255,255,255,0.9)" }]));
    lab2.rot = [Math.PI / 2, 0, 0];
    lab2.pos = [-1.5, 8.2, 5.92];
    sv.add(lower, ears, upper, lab2);
    const out = N("output");
    out.pos = [xs, 0, 0];
    const spline = N("spline", G2.lathe([[0, 0], [2.4, 0], [2.4, 3.8], [2.1, 4.1], [0, 4.1]], 21, { crease: 20 }), MAT.nylonWhite);
    spline.pos = [0, 26.7, 0];
    out.add(spline);
    const hornR = G2.plate(S2.hull([...S2.circle(0, 0, 3.6, 24), ...S2.circle(15.5, 0, 2.1, 16)]), [S2.circle(0, 0, 0.9, 12), ...[6, 8.5, 11, 13.5, 15.5].map((x) => S2.circle(x, 0, 0.45, 8))], 1.5, { uvs: 0.1 });
    const horn = N("horn", G2.merge([hornR.caps, hornR.sides]), MAT.nylonWhite);
    horn.pos = [0, 30.6, 0];
    const hub = N("hornHub", G2.cyl(3.4, 2.6, 24), MAT.nylonWhite);
    hub.pos = [0, 31.1, 0];
    const hs = N("hornScrew", G2.lathe([[0, 0], [1.1, 0], [1.1, 0.6], [0, 0.8]], 16), MAT.steel);
    hs.pos = [0, 32.5, 0];
    out.add(horn, hub, hs);
    const og = gear(40, 5.6, 1.6);
    og.pos = [0, 20.6, 0];
    out.add(og);
    sv.add(out);
    const motor = N("dcMotor");
    const can = N("can", G2.merge([G2.cyl(5.9, 13, 28)]), MAT.steel);
    can.pos = [0, 6.5, 0];
    can.scl = [1, 1, 0.82];
    motor.add(can);
    const capm = N("motorCap", G2.cyl(4.6, 1.2, 20), MAT.plasticBlack);
    capm.pos = [0, -0.6, 0];
    motor.add(capm);
    const pin = gear(10, 1.4, 2.6, M({ color: hex("#c9a24a"), metal: 1, rough: 0.35 }));
    pin.pos = [0, 13.2, 0];
    motor.add(pin);
    motor.pos = [-5.4, 2.4, 0];
    sv.add(motor);
    const g1 = compound(46, 5.3, 12, 1.6);
    g1.pos = [-0.8, 15.9, 0];
    const g2 = compound(42, 4.8, 12, 1.6);
    g2.pos = [xs, 17, 0];
    const g3 = compound(40, 4.6, 12, 1.7);
    g3.pos = [-0.8, 18.6, 0];
    sv.add(g1, g2, g3);
    const pot = N("pot");
    const pb = N("potBody", G2.cyl(4.4, 5.5, 24), M({ color: hex("#1d3f8f"), rough: 0.5 }));
    pb.pos = [0, 2.75, 0];
    pot.add(pb);
    const ps = N("potShaft", G2.cyl(1, 5, 12), MAT.steel);
    ps.pos = [0, 7.5, 0];
    pot.add(ps);
    pot.pos = [xs, 4.4, 0];
    sv.add(pot);
    const P = new PCBPainter(16, 9.6, 60, { mask: "#1f5a2a", seed: 41 });
    P.randomTraces(20);
    for (let k = 0; k < 6; k++) P.pad(1 + k * 2.6, 8.6, 1.4, 1);
    P.silk("SG90", 13, 1.4, 1.1);
    const pcbR = G2.plate(S2.rrect(8, -4.8, 16, 9.6, 0.5, 2), [], 0.8, { uvs: 1 });
    const g = pcbR.caps;
    for (let k = 0; k < g.p.length; k += 3) {
      g.uv[k / 3 * 2] = g.p[k] / 16;
      g.uv[k / 3 * 2 + 1] = 1 - g.p[k + 2] / 9.6;
    }
    G2.xf(g, [-8, 0, -4.8]);
    G2.xf(pcbR.sides, [-8, 0, -4.8]);
    const pcb = N("servoPCB");
    pcb.add(N("pcbTop", g, M({ color: [1, 1, 1], map: R.tex(P.map, { repeat: false }), mr: R.tex(P.mr, { repeat: false }), rough: 1, metal: 1 })), N("pcbE", pcbR.sides, MAT.pcbGreenEdge));
    const icg = N("servoIC", G2.rbox(4.9, 1.5, 3.9, 0.15, 1), MAT.ic);
    icg.pos = [0.5, 1.55, 0];
    pcb.add(icg);
    const icm = decal(4.4, 3.4, chipMark(4.4, 3.4, [{ t: "AA51880", s: 0.7, w: 700 }, { t: "SERVO CTRL", s: 0.5 }], { ppm: 70 }));
    icm.pos = [0.5, 2.31, 0];
    pcb.add(icm);
    const cb = new Batch();
    for (let k = 0; k < 5; k++) cb.add(MAT.mlcc, cg("sv0603", () => G2.rbox(1.6, 0.6, 0.8, 0.08, 1)), [-5.5 + k * 1.2 + (k > 2 ? 7 : 0), 1.1, 2.6 - k % 2 * 5]);
    for (const nd of cb.nodes()) pcb.add(nd);
    pcb.pos = [0, 0.6, 0];
    sv.add(pcb);
    const wires = N("servoWires");
    if (opt.wires !== false) {
      const jr = jrPlug();
      jr.pos = [21.5, -8.6, 36];
      jr.rot = [0, -Math.PI / 2, 0];
      wires.add(jr);
      [["brown", "GND"], ["red", "+4.8\u20136 V"], ["orange", "PWM signal"]].forEach(([c], i) => {
        const o = (i - 1) * 1.05;
        const pz = 36 + jr.ud.pinX(i);
        const path = G2.catmull([[-11.2, 3.2, o], [-16, 2.2, o], [-24, -2, o * 1.2], [-30, -7.2, 8 + o], [-26, -9.4, 28 + o], [-4, -9.4, 36 + o * 2.4], [8, -8.6, pz], [13.6, -8.6, pz]], 6);
        wires.add(N("sw" + i, G2.tube(path, 0.5, 6), MAT["w_" + c]));
      });
      wires.ud.jr = jr;
    }
    sv.add(wires);
    sv.ud = { lower, ears, upper, out, motor, g1, g2, g3, pot, pcb, wires, horn };
    const sp = part(sv, {
      key: "servo",
      name: "Optional payload servo · illustrative SG90 model",
      cat: "hw",
      sys: ["servo", "aux"],
      level: 0,
      anchor: [0, 34, 0],
      short: "Optional accessory example · not specified in supplied aircraft manual",
      lines: ["The aircraft manual does not identify a servo model or fitted servo accessory.", "This SG90 is a classroom example only, not part of the standard RUDRA MR1- 5 bill of materials.", "The FC MFC connector exposes VBAT, TX1, GND and four GPIOs; output functions depend on firmware configuration.", "Confirm voltage, current budget, signal assignment and accessory compatibility before connecting any payload actuator."]
    });
    const pp = (key, name, anchor, short, lines, an) => point(sv, anchor, { key: "servo." + key, name, parentKey: "servo", short, lines, sys: ["servo"], cat: "hw", anchorNode: an });
    pp("motor", "Brushed DC motor", [0, 7, 5.2], "Iron-core brushed DC, ~4.8 V", ["Spins fast with low torque", "Driven forward/back by an H-bridge inside the control IC"], motor);
    pp("gears", "Reduction gear train", [0, 2, 5.4], "4 stages \xB7 \u2248 1:300", ["POM nylon gears trade speed for torque", "Plastic teeth strip under shock \u2013 MG90S has metal gears"], g2);
    pp("pot", "Feedback potentiometer", [0, 4, 4.6], "\u22485 k\u03A9 on the output shaft", ["Turns with the output \u2192 voltage = actual angle", "Control IC compares it with the commanded angle"], pot);
    pp("pcb", "Control board", [0.5, 2.4, 0], "Pulse-width decoder + H-bridge", ["Reads 50 Hz PWM: 1.0 ms \u2248 0\xB0, 1.5 ms = centre, 2.0 ms \u2248 180\xB0", "Error = command \u2212 pot \u2192 drives motor until error \u2248 0 (closed loop)"], pcb);
    pp("out", "Output spline + horn", [8, 32, 0], "21-tooth spline \xB7 M2 screw", ["Horn transfers motion to the linkage / release pin"], out);
    pp("wires", "3-wire lead \xB7 JR plug", [21.5, -6.4, 36], "Brown GND \xB7 Red V+ \xB7 Orange signal", ["JR-style 3-pin female housing, 2.54 mm pitch, 7.6 \xD7 3.9 \xD7 14.2 mm", "Side key rib (JR) stops it going in backwards; Futaba-J uses a wider tab", "Crimped tin-plated contacts, visible through the latch windows", "Signal is on the outside, V+ always in the middle \u2013 reversing it is safe-ish, but GND/signal swapped = no movement"], wires);
    pp("case", "Case + mounting ears", [-13.85, 18.5, 0], "Translucent PA case \xB7 2 \xD7 M2 ears", ["Ears 32.2 mm overall, holes \u224827.7 mm apart", "Gear dome holds the output shaft bushing"], ears);
    return { root, servo: sv };
  }
  function smoothLoop(ctrl, n = 6) {
    const out = [];
    const P = ctrl;
    const L = P.length;
    for (let k = 0; k < L; k++) {
      const p0 = P[(k - 1 + L) % L], p1 = P[k], p2 = P[(k + 1) % L], p3 = P[(k + 2) % L];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map((i) => 0.5 * (2 * p1[i] + (-p0[i] + p2[i]) * t + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * t2 + (-p0[i] + 3 * p1[i] - 3 * p2[i] + p3[i]) * t3)));
      }
    }
    return out;
  }
  function buildRadio() {
    const r = N("radio");
    const Hb = 44;
    const ctrl = [[-70, -64], [0, -66], [70, -64], [87, -55], [91.5, -30], [90, 10], [86, 48], [77, 74], [58, 82], [40, 76], [30, 57], [14, 49], [0, 48], [-14, 49], [-30, 57], [-40, 76], [-58, 82], [-77, 74], [-86, 48], [-90, 10], [-91.5, -30], [-87, -55]];
    const outline = smoothLoop(ctrl, 6).map(([x, z]) => [x, -z]);
    const bg = G2.bevelPlate(outline, [], Hb, 6, { uvs: 0.02 });
    r.add(N("txFace", bg.caps, MAT.radioBody), N("txSides", bg.sides, MAT.radioGrip));
    const inner = smoothLoop(ctrl.map(([x, z]) => [x * 0.9, z * 0.9 - 2]), 6).map(([x, z]) => [x, -z]);
    const tp = G2.bevelPlate(inner, [], 1.2, 0.5, { uvs: 0.02 });
    const trim = N("txTrim", G2.merge([tp.caps, tp.sides]), M({ color: hex("#141518"), rough: 0.84, clear: 0 }));
    trim.pos = [0, Hb, 0];
    r.add(trim);
    const F = Hb + 1.2;
    const hood = N("hood", G2.rbox(72, 12, 30, 5, 3), MAT.radioBody);
    hood.pos = [0, F + 2, -60];
    r.add(hood);
    const glass = N("oledGlass", G2.rbox(62, 0.8, 21, 1.5, 2), MAT.oled);
    glass.pos = [0, F + 8.3, -60];
    r.add(glass);
    const scr = decal(56, 18, label(1024, 330, [{ t: "ORQA TAC.CTRL", s: 54, w: 800, c: "#e9f3ff", f: "Consolas, monospace" }, { t: "IRONghost  ·  GHST CONTROL", s: 45, w: 700, c: "#ffffff", f: "Consolas, monospace" }, { t: "CONTROL LINK STATUS", s: 39, w: 600, c: "#cfe7ff", f: "Consolas, monospace" }, { t: "RUDRA MR1- 5", s: 40, w: 700, c: "#e9f3ff", f: "Consolas, monospace" }], { bg: "#000000" }), { unlit: true });
    scr.pos = [0, F + 8.75, -60];
    r.add(scr);
    const gimbal = (x) => {
      const gm = N("gimbal");
      gm.pos = [x, F, 8];
      gm.add(N("gplate", cg("gx01p", () => G2.rbox(46, 2.2, 46, 6, 3)), M({ color: hex("#2b2d31"), metal: 1, rough: 0.35 })));
      gm.children[0].pos = [0, 1.1, 0];
      gm.add(N("gring", cg("gx01r", () => G2.lathe([[0, 0], [15, 0], [15, 1.4], [13.5, 2.2], [0, 2.2]], 48, { crease: 40 })), MAT.aluBlack));
      gm.children[1].pos = [0, 2.2, 0];
      const sb = new Batch();
      for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) sb.add(MAT.screwBlack, screwM3(3, "socket", 2), [a * 19, 5, b * 19]);
      for (const nd of sb.nodes("gscrews")) gm.add(nd);
      const st2 = N("stick");
      st2.pos = [0, 4.4, 0];
      st2.add(N("shaft", cg("gxshaft", () => {
        const g = G2.cyl(1.5, 16, 14);
        G2.xf(g, [0, 8, 0]);
        return g;
      }), MAT.steel));
      st2.add(N("hinge", cg("gxhinge", () => {
        const g = G2.rbox(4.2, 3.2, 4.2, 0.8, 2);
        G2.xf(g, [0, 16.5, 0]);
        return g;
      }), MAT.aluBlack));
      st2.add(N("end", cg("gxend", () => {
        const g = G2.lathe([[0, 0], [3.6, 0], [3.6, 11], [3.1, 12.5], [0, 12.6]], 28, { crease: 40 });
        G2.xf(g, [0, 18, 0]);
        return g;
      }), MAT.aluGun));
      st2.add(N("knurl", cg("gxkn", () => {
        const rs = [];
        for (let k = 0; k < 6; k++) {
          const t = G2.torus(3.62, 0.18, 24, 4);
          G2.xf(t, [0, 21 + k * 1.3, 0]);
          rs.push(t);
        }
        return G2.merge(rs);
      }), MAT.aluBlack));
      gm.add(st2);
      gm.ud.stick = st2;
      r.add(gm);
      return gm;
    };
    const gl = gimbal(-50), gr = gimbal(50);
    const tb = new Batch();
    for (const s of [-1, 1]) {
      tb.add(MAT.plasticDark, cg("trimV", () => G2.rbox(5, 2.4, 20, 2, 2)), [s * 80, F + 1.2, 8]);
      tb.add(MAT.plasticDark, cg("trimH", () => G2.rbox(20, 2.4, 5, 2, 2)), [s * 50, F + 1.2, 38]);
    }
    for (const [x, z] of [[-24, -36], [-12, -36], [12, -36], [24, -36], [-13, 34], [13, 34]]) tb.add(MAT.plasticDark, cg("mkey", () => G2.rbox(8, 2, 4.4, 1.8, 2)), [x, F + 1, z]);
    for (const nd of tb.nodes("trims")) r.add(nd);
    const wheel = N("scroll", G2.lathe([[0, -2.2], [7, -2.2], [7.2, -1.5], [7.2, 1.5], [7, 2.2], [0, 2.2]], 32, { crease: 40 }), MAT.aluRaw);
    wheel.rot = [0, 0, Math.PI / 2];
    wheel.pos = [0, F + 1, 34];
    r.add(wheel);
    const rgb = ["#ff3b30", "#ff9500", "#ffd60a", "#34c759", "#0a84ff", "#bf5af2"];
    const btns = [];
    rgb.forEach((c, i) => {
      const x = -11 + i % 3 * 11, z = 2 + Math.floor(i / 3) * 12;
      const b = N("fmBtn", cg("fmb", () => G2.lathe([[0, 0], [4.2, 0], [4.2, 1.6], [3.6, 2.3], [0, 2.4]], 28, { crease: 40 })), MAT.plasticDark);
      b.pos = [x, F, z];
      r.add(b);
      const ring = N("fmRing", cg("fmr", () => G2.torus(4.5, 0.45, 28, 6)), M({ color: hex(c), emis: hex(c).map((v) => v * 0.9), rough: 0.3 }));
      ring.pos = [x, F + 0.4, z];
      r.add(ring);
      btns.push(ring);
    });
    for (const [x, c] of [[-74, "#0a84ff"], [74, "#34c759"]]) {
      const p2 = N("saPad", cg("sap", () => G2.rbox(10, 2, 10, 3, 2)), MAT.plasticDark);
      p2.pos = [x, F + 1, -40];
      r.add(p2);
      const rg = N("saRing", cg("sar", () => G2.torus(5.6, 0.4, 28, 6)), M({ color: hex(c), emis: hex(c).map((v) => v * 0.9), rough: 0.3 }));
      rg.pos = [x, F + 0.3, -40];
      r.add(rg);
    }
    const sw = new Batch();
    const sliders = {};
    for (const s of [-1, 1]) {
      sw.add(MAT.plasticDark, cg("swPanel", () => G2.rbox(34, 2.6, 18, 3, 2)), [s * 66, F + 1.3, -56]);
      for (const k of [0, 1]) {
        const x = s * (56 + k * 12);
        sw.add(MAT.aluGun, cg("togNut", () => G2.lathe([[0, 0], [3.2, 0], [3.2, 2.2], [0, 2.2]], 6, { crease: 20 })), [x, F + 2.6, -58]);
        sw.add(MAT.steel, cg("togLev", () => {
          const g = G2.lathe([[0, 0], [1.3, 0], [1.1, 9.5], [1.6, 10.5], [1.6, 12], [0, 12.2]], 12, { crease: 40 });
          return g;
        }), [x, F + 4.6, -58], [-0.32 + (k ? 0.32 : 0), 0, 0]);
      }
      sw.add(MAT.plasticBlack, cg("momBtn", () => G2.cyl(2.6, 3.4, 18)), [s * 76, F + 3.8, -50]);
    }
    for (const nd of sw.nodes("switches")) r.add(nd);
    for (const s of [-1, 1]) {
      const rl = N("roller", G2.lathe([[0, -3], [6, -3], [6.3, -2], [6.3, 2], [6, 3], [0, 3]], 28, { crease: 40 }), MAT.aluBlack);
      rl.rot = [0, 0, Math.PI / 2];
      rl.pos = [s * 50, F - 2, -66.5];
      r.add(rl);
      sliders[s < 0 ? "s1" : "s2"] = rl;
    }
    const mkAnt = (s) => {
      const a = N("gxAnt");
      a.pos = [s * 74, Hb - 6, -66];
      a.rot = [-0.45, 0, -s * 0.22];
      a.add(N("hingeB", cg("gxah", () => G2.rbox(12, 8, 8, 2.5, 2)), MAT.plasticDark));
      const pg = G2.rbox(12, 74, 5.2, 2.6, 3);
      G2.xf(pg, [0, 41, 0]);
      a.add(N("paddle", pg, MAT.plasticBlack));
      const lab2 = decal(8, 30, rot90(label(600, 160, [{ t: "SUB-GHz", s: 90, w: 800, c: "rgba(200,200,205,0.6)" }])), {});
      lab2.pos = [0, 44, 2.62];
      lab2.rot = [Math.PI / 2, 0, 0];
      a.add(lab2);
      a.ud.tip = [0, 76, 0];
      r.add(a);
      return a;
    };
    const antL = mkAnt(-1), antR = mkAnt(1);
    const te = new Batch();
    te.add(MAT.hole, cg("usbc8", () => G2.rbox(9, 3.2, 1, 1.5, 2)), [-20, Hb * 0.55, -66.3]);
    te.add(MAT.hole, cg("jack35", () => {
      const g = G2.cyl(1.9, 1, 16);
      G2.xf(g, [0, 0, 0], [Math.PI / 2, 0, 0]);
      return g;
    }), [20, Hb * 0.55, -66.3]);
    te.add(MAT.hole, cg("jack35", () => {
      const g = G2.cyl(1.9, 1, 16);
      G2.xf(g, [0, 0, 0], [Math.PI / 2, 0, 0]);
      return g;
    }), [30, Hb * 0.55, -66.3]);
    for (const nd of te.nodes("ports")) r.add(nd);
    const logo = decal(64, 9, label(900, 130, [{ t: "ORQA", s: 96, w: 800, c: "rgba(235,235,238,0.9)", ls: 2 }]));
    logo.pos = [0, F + 0.02, 58];
    r.add(logo);
    const model = decal(30, 6, label(600, 120, [{ t: "TAC.CTRL", s: 100, w: 900, c: "rgba(235,235,238,0.85)", ls: 4 }]));
    model.pos = [0, F + 0.02, -28];
    r.add(model);
    const gem = decal(56, 4, label(900, 64, [{ t: "IRONghost  \xB7  GHST CONTROL", s: 40, w: 700, c: "rgba(200,200,205,0.75)" }]));
    gem.pos = [0, F + 0.02, 66];
    r.add(gem);
    const sl = decal(150, 5, label(1500, 50, [{ t: "SE      SB      SG                                                                      SH      SC      SF", s: 34, w: 700, c: "rgba(200,200,205,0.7)" }]));
    sl.pos = [0, F + 0.02, -46];
    r.add(sl);
    r.ud = { gl, gr, ant: antR, antL, s1: sliders.s1, s2: sliders.s2, btns, scr, F };
    part(r, {
      key: "radio",
      name: "Radio controller · Orqa Tac.Ctrl",
      cat: "el",
      sys: ["rc"],
      level: 0,
      anchor: [0, 72, -10],
      short: "Controller specified for the IRONghost EW configuration",
      lines: ["The aircraft manual identifies Orqa Tac.Ctrl as the mandatory controller for the EW version.", "The supplied manuals do not include a Tac.Ctrl hardware manual, so this 3D controller is a generic contextual illustration rather than an exact controller model.", "Do not use the controller mesh for dimensions, switch mapping or antenna installation instructions."]
    });
    const rp = (key, name, anchor, short, lines, an) => point(r, anchor, { key: "radio." + key, name, parentKey: "radio", short, lines, sys: ["rc"], cat: "el", anchorNode: an });
    rp("gimbal", "GX01 Hall gimbals", [-50, F + 6, 8], "Contactless magnetic sensors", ["Stick angle read by 3D Hall sensors \u2013 no wiper wear", "Spring tension: 4 high-tension springs included; stick ends fold for transport"]);
    rp("screen", "128 \xD7 64 OLED", [0, F + 9, -60], "Sits proud of the top edge", ["Mono OLED: model, telemetry (pack voltage, RSSI, LQ), timers"]);
    rp("fm", "6 RGB flight-mode buttons", [0, F + 3, 8], "Act like a 6-position switch", ["Each lights in its own colour; remembers the last state"]);
    rp("sw", "Switch panels + rollers S1/S2", [-66, F + 4, -56], "SE SB SG \xB7 SH SC SF", ["Swappable modules held by hex screws; delete plugs included", "S1 roller drives the payload servo in the Servo \u2192 FC link"]);
    rp("ant", "Controller antenna placeholders", [74, 60, -76], "Tac.Ctrl antenna details not supplied", ["The supplied aircraft manual identifies Tac.Ctrl as the EW controller but does not show its antenna arrangement.", "This generic controller model is for context only."]);
    return r;
  }
  function buildGoggles() {
    const g = N("goggles");
    const Wd = 176, Ht = 78, Dp = 92, y0 = 4;
    const body = N("gBody", G2.rbox(Wd, Ht, Dp, 16, 4), MAT.goggle);
    body.pos = [0, y0 + Ht / 2, 0];
    g.add(body);
    const cover = N("gCover", G2.rbox(Wd - 10, Ht - 10, 6, 13, 4), M({ color: hex("#1f2125"), metal: 0.6, rough: 0.28, clear: 0.7 }));
    cover.pos = [0, y0 + Ht / 2, -Dp / 2 - 2];
    g.add(cover);
    const ledM = M({ color: hex("#28c8ff"), emis: [0.06, 0.55, 0.95], rough: 0.3, unlit: false });
    const lb = new Batch();
    lb.add(ledM, cg("gled", () => G2.rbox(54, 2.2, 1.2, 1, 1)), [-40, y0 + 16, -Dp / 2 - 5.2]);
    lb.add(ledM, cg("gled", () => G2.rbox(54, 2.2, 1.2, 1, 1)), [40, y0 + 16, -Dp / 2 - 5.2]);
    for (const nd of lb.nodes("gLeds")) g.add(nd);
    const logo = decal(54, 9, label(800, 140, [{ t: "DRONEVERSE", s: 110, w: 800, c: "rgba(230,232,236,0.9)" }]));
    logo.rot = [Math.PI / 2, 0, Math.PI];
    logo.pos = [0, y0 + Ht / 2 + 6, -Dp / 2 - 5.05];
    g.add(logo);
    const xl = decal(30, 6, label(500, 100, [{ t: "ANALOG 5.8", s: 80, w: 800, c: "rgba(210,212,216,0.8)", ls: 3 }]));
    xl.pos = [0, y0 + Ht + 0.02, -20];
    g.add(xl);
    const ab = new Batch();
    for (const [x, z] of [[-64, -30], [64, -30], [-48, 16], [48, 16]]) {
      ab.add(MAT.goldPin, cg("rpsma", () => G2.cyl(3.2, 7, 6)), [x, y0 + Ht + 3.5, z]);
      ab.add(MAT.plasticBlack, cg("stubby", () => G2.lathe([[0, 0], [5, 0], [5, 26], [4, 30], [0, 31]], 24, { crease: 40 })), [x, y0 + Ht + 7, z]);
    }
    for (const nd of ab.nodes("gAnts")) g.add(nd);
    const cb = new Batch();
    for (const z of [22, 32]) cb.add(MAT.plasticDark, cg("gbtn", () => G2.cyl(3.2, 2.4, 18)), [62, y0 + Ht + 1.2, z]);
    cb.add(MAT.plasticDark, cg("gjoy", () => G2.lathe([[0, 0], [3.2, 0], [3.2, 2], [2.2, 4.4], [0, 4.6]], 18, { crease: 40 })), [72, y0 + Ht, 28]);
    for (const x of [-20, 20]) cb.add(MAT.aluBlack, cg("gknob", () => G2.cyl(6, 4, 24)), [x, y0 - 1.6, -6]);
    for (const [x, w] of [[-62, 7], [-50, 8], [-38, 8], [52, 12]]) cb.add(MAT.hole, cg("gport" + w, () => G2.rbox(w, 0.6, 3.4, 1, 1)), [x, y0 + 0.1, 8]);
    cb.add(MAT.hole, cg("gdc", () => {
      const c = G2.cyl(3, 1, 18);
      G2.xf(c, [0, 0, 0], [0, 0, Math.PI / 2]);
      return c;
    }), [Wd / 2 + 0.2, y0 + 30, 10]);
    for (const z of [-26, -18, -10, -2]) cb.add(MAT.hole, cg("gvent", () => G2.rbox(1, 16, 3, 0.5, 1)), [-Wd / 2 - 0.2, y0 + 42, z]);
    for (const nd of cb.nodes("gCtl")) g.add(nd);
    const lens = new Batch();
    for (const x of [-32, 32]) {
      lens.add(MAT.glass, cg("glens", () => {
        const s = G2.sphere(16, 32, 14);
        G2.xf(s, [0, 0, 0], [0, 0, 0], [1, 1, 0.25]);
        return s;
      }), [x, y0 + 40, Dp / 2 - 4]);
      lens.add(MAT.lensRing, cg("glring", () => {
        const t = G2.torus(16.5, 1.4, 40, 8);
        G2.xf(t, [0, 0, 0], [Math.PI / 2, 0, 0]);
        return t;
      }), [x, y0 + 40, Dp / 2 - 3]);
    }
    lens.add(MAT.hole, cg("gir", () => G2.rbox(4, 3, 1, 0.6, 1)), [0, y0 + 52, Dp / 2 - 2]);
    for (const nd of lens.nodes("gLens")) g.add(nd);
    const fb = new Batch();
    const zf = Dp / 2 + 11;
    fb.add(MAT.foam, cg("gfT", () => G2.rbox(160, 12, 22, 5, 2)), [0, y0 + 64, zf]);
    fb.add(MAT.foam, cg("gfB", () => G2.rbox(160, 10, 22, 4, 2)), [0, y0 + 14, zf]);
    fb.add(MAT.foam, cg("gfS", () => G2.rbox(14, 46, 22, 5, 2)), [-73, y0 + 39, zf]);
    fb.add(MAT.foam, cg("gfS", () => G2.rbox(14, 46, 22, 5, 2)), [73, y0 + 39, zf]);
    fb.add(MAT.foam, cg("gfN", () => G2.rbox(26, 18, 22, 6, 2)), [0, y0 + 22, zf]);
    for (const nd of fb.nodes("gFoam")) g.add(nd);
    const strap = N("gStrap", G2.tube(G2.catmull([[-86, y0 + 42, 32], [-96, y0 + 18, 70], [-84, 1.6, 120], [-30, 1.4, 160], [30, 1.4, 160], [84, 1.6, 120], [96, y0 + 18, 70], [86, y0 + 42, 32]], 6), 0, 0, { flat: [26, 2.2] }), MAT.leather);
    strap.ud.noFrame = true;
    g.add(strap);
    g.ud = { cover, leds: ledM };
    part(g, {
      key: "goggles",
      name: "FPV goggles · generic 5.8GHz analog receiver model",
      cat: "el",
      sys: ["video"],
      level: 0,
      anchor: [0, 96, -10],
      short: "Generic analog-compatible FPV goggles · model not specified",
      lines: ["The supplied manuals specify 5.8GHz analog video; they do not identify a goggles make or model.", "This generic 3D model represents goggles with a compatible 5.8GHz analog receiver only.", "Receiver band, channel, antenna type, display, DVR, power input and weight depend on the goggles actually supplied.", "Do not treat the model geometry or connector positions as a product specification."]
    });
    const gp = (key, name, anchor, short, lines) => point(g, anchor, { key: "goggles." + key, name, parentKey: "goggles", short, lines, sys: ["video"], cat: "el" });
    gp("ant", "5.8GHz receive antenna connections", [-64, y0 + Ht + 30, -30], "Receiver antenna details depend on goggles", ["Use antennas and connector types specified by the actual analog goggles or receiver module.", "The supplied manuals do not specify the goggles antenna count or polarization."]);
    gp("cover", "Goggles housing", [40, y0 + 16, -Dp / 2 - 6], "Generic educational representation", ["Exact housing and receiver-bay details are not specified."]);
    gp("ports", "Goggles ports", [-50, y0 - 2, 8], "Connector layout not specified", ["Refer to the actual goggles manual for video input and power connections."]);
    gp("lens", "Optics / display", [0, y0 + 52, Dp / 2], "Generic visual placeholder", ["Optical and display specifications are not provided in the supplied drone manuals."]);
    return g;
  }

