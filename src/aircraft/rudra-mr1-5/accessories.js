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

