  // src/drone.js
  var D = {
    yArm: 3,
    yMid: 10.5,
    yMidTop: 13.5,
    yTop: 48.5,
    yTopTop: 50.5,
    MX: 167,
    MZ: 167,
    stackZ: -20
  };
  var MOTORS = [
    { k: "M1", i: 0, x: D.MX, z: D.MZ, root: [23.4, 50], dir: 1, position: "rear right" },
    { k: "M2", i: 1, x: D.MX, z: -D.MZ, root: [23.4, -50], dir: -1, position: "front right" },
    { k: "M3", i: 2, x: -D.MX, z: D.MZ, root: [-23.4, 50], dir: -1, position: "rear left" },
    { k: "M4", i: 3, x: -D.MX, z: -D.MZ, root: [-23.4, -50], dir: 1, position: "front left" }
  ];
  // Positive rotation about Y is counterclockwise when viewed from above.
  function motorSpin(motor, propsOut) {
    return propsOut ? motor.dir : -motor.dir;
  }
  function motorDirection(motor, propsOut = true) {
    return motorSpin(motor, propsOut) > 0 ? "CCW" : "CW";
  }
  var S = G2.shape;
  function carbonPlate(name, outer, holes, t) {
    const r = G2.bevelPlate(outer, holes, t, Math.min(0.42, t * 0.16), { uvs: 1 / 16 });
    const n = N(name);
    n.add(N(name + "-c", r.caps, MAT.carbon), N(name + "-e", r.sides, MAT.carbonEdge));
    return n;
  }
  var holeAt = (x, z, d = 3.2, seg = 18) => S.circle(x, -z, d / 2, seg);
  function bandLabel(r, y0, y1, a0, a1, canvas2) {
    const g = G2.lathe([[r, y0], [r, y1]], 24, { a0, a1 });
    const m = M({ color: [1, 1, 1], map: R.tex(canvas2, { repeat: false }), rough: 0.5, decal: true, transparent: true });
    return N("band", g, m);
  }
  function armOutline(L) {
    const Rr = 11, Rp = 18.8, wm = 9.2, xr = -10;
    const beam = (x) => x < xr ? Math.sqrt(Math.max(0, Rr * Rr - (x - xr) ** 2)) : x <= L ? Rr + (wm - Rr) * Math.min(1, (x - xr) / (L - 26 - xr)) : 0;
    const pad = (x) => Math.abs(x - L) <= Rp ? Math.sqrt(Rp * Rp - (x - L) ** 2) : 0;
    const sm = (a, b) => Math.pow(a ** 5 + b ** 5, 1 / 5);
    const top = [];
    for (let k = 0; k <= 12; k++) {
      const th = Math.PI - k / 12 * Math.PI / 2;
      const x = xr + Math.cos(th) * Rr;
      top.push([x, sm(beam(x), pad(x))]);
    }
    for (let k = 1; k <= 14; k++) {
      const x = xr + (L - Rp - xr) * k / 14;
      top.push([x, sm(beam(x), pad(x))]);
    }
    for (let k = 1; k <= 44; k++) {
      const ph = Math.PI - k / 44 * Math.PI;
      const x = L + Math.cos(ph) * Rp;
      top.push([x, sm(beam(x), Rp * Math.sin(ph))]);
    }
    const out = top.slice();
    for (let k = top.length - 2; k >= 1; k--) out.push([top[k][0], -top[k][1]]);
    return out.filter((p, i) => i === 0 || Math.hypot(p[0] - out[i - 1][0], p[1] - out[i - 1][1]) > 1e-3);
  }
  function spineOutline(sections) {
    const edge = sections.map(([z, halfWidth]) => [halfWidth, -z]);
    return [...edge, ...edge.slice().reverse().map(([x, y]) => [-x, y])];
  }
  const lowerSpine = [
    [-157, 17], [-151, 25], [-124, 26], [-100, 26], [-86, 28], [-76, 37],
    [-66, 44], [-55, 45], [-41, 42], [-26, 38], [26, 38], [41, 42], [55, 45],
    [66, 44], [77, 36], [90, 28], [103, 26], [143, 26], [153, 23], [159, 17]
  ];
  const upperSpine = [
    [-151, 15], [-146, 25], [-124, 25], [-99, 24], [-81, 27], [-70, 34],
    [-60, 41], [-55, 41], [-47, 36], [-33, 31], [33, 31], [47, 36],
    [55, 41], [60, 41], [71, 34], [83, 27], [102, 23], [122, 25],
    [130, 28], [146, 27], [154, 19]
  ];
  function spineHalfWidth(sections, z) {
    const i = sections.findIndex(([station]) => station >= z);
    const [startZ, startWidth] = sections[i - 1];
    const [endZ, endWidth] = sections[i];
    return startWidth + (endWidth - startWidth) * (z - startZ) / (endZ - startZ);
  }
  function gripMaterial() {
    const canvas = cv(128, 128);
    const ink = canvas.getContext("2d");
    ink.fillStyle = "#282b2c";
    ink.fillRect(0, 0, 128, 128);
    for (let x = -128; x <= 256; x += 16) {
      for (const slope of [-1, 1]) {
        ink.beginPath();
        ink.moveTo(x, 0);
        ink.lineTo(x + slope * 128, 128);
        ink.strokeStyle = "#161818";
        ink.lineWidth = 3;
        ink.stroke();
      }
    }
    return M({ color: [1, 1, 1], map: R.tex(canvas), rough: 0.94 });
  }
  function buildFrame(ctx2) {
    const frame = N("frame");
    const standoffXZ = [];
    const armHoles = [];
    for (const m of MOTORS) {
      const [rx, rz] = m.root;
      const dx = m.x - rx, dz = m.z - rz;
      const L = Math.hypot(dx, dz);
      const ux = dx / L, uz = dz / L;
      standoffXZ.push([rx - ux * 4, rz - uz * 4], [rx + ux * 14, rz + uz * 14]);
    }
    for (const [x, z] of standoffXZ) armHoles.push(holeAt(x, z));
    const stackH = [];
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      stackH.push(holeAt(sx * 15.25, D.stackZ + sz * 15.25));
      stackH.push(holeAt(sx * 10, D.stackZ + sz * 10, 2.2, 12));
    }
    const sideXZ = [[10.75, -74], [10.75, -50], [-10.75, -74], [-10.75, -50]];
    const sideH = sideXZ.map(([x, z]) => holeAt(x, z));
    const vtxH = [[10, 29], [-10, 29], [10, 49], [-10, 49], [15.25, 23.75], [-15.25, 23.75], [15.25, 54.25], [-15.25, 54.25]].map(([x, z], i) => holeAt(x, z, i < 4 ? 2.2 : 3.2, 14));
    const light = [S.slot(17.5, 6, 17.5, -10, 2.6), S.slot(-17.5, 6, -17.5, -10, 2.6), S.slot(0, -62, 0, -68, 3), S.slot(6.5, 62, 6.5, 72, 2), S.slot(-6.5, 62, -6.5, 72, 2)];
    const bottom = carbonPlate("bottomPlate", spineOutline(lowerSpine), [...armHoles, ...stackH, ...sideH, ...vtxH, ...light, S.slot(0, -32, 0, -46, 3.5)], 3);
    const grip = gripMaterial();
    ctx2.frameGrip = grip;
    const skid = G2.bevelPlate(spineOutline([
      [-145, 14], [-139, 20], [-85, 20], [-70, 30], [-51, 31], [-39, 25],
      [30, 25], [49, 31], [65, 31], [78, 23], [139, 19], [147, 12]
    ]), [holeAt(0, -102, 3.7), S.slot(0, -54, 0, -46, 3.4), holeAt(0, 109, 3.7)], 2.1, 0.65, { uvs: 1 / 14 });
    const bottomGrip = N("undersideGrip", G2.merge([skid.caps, skid.sides]), grip);
    bottomGrip.pos[1] = -2.05;
    bottom.add(bottomGrip);
    frame.add(bottom);
    part(bottom, {
      key: "bottomPlate",
      name: "Bottom plate",
      cat: "hw",
      sys: ["frame"],
      level: 1,
      anchor: [0, 0, 40],
      short: "Carbon-fibre centre plate",
      lines: ["Carbon-fibre centre-body plate represented from the aircraft overview drawing.", "Exact plate material grade, thickness and fastener dimensions are not stated in the supplied aircraft manual.", "Inspect the plate and arm joints for cracks, delamination or loose mounting hardware."]
    });
    const mid = carbonPlate("midPlate", spineOutline(lowerSpine.map(([z, width]) => [z, width - 2])), [...armHoles, ...stackH, ...sideH, ...vtxH, ...light], 3);
    mid.pos = [0, D.yMid, 0];
    frame.add(mid);
    part(mid, {
      key: "midPlate",
      name: "Middle plate",
      cat: "hw",
      sys: ["frame"],
      level: 1,
      anchor: [24, 3, 30],
      short: "Carbon-fibre centre structure",
      lines: ["Centre frame structure for the flight-controller / ESC stack and integrated Air Unit.", "The supplied aircraft manual does not publish plate thickness or internal stack clearance dimensions."]
    });
    // Model units are twice the displayed size. The guards define the square footprint.
    const perimeter = N("perimeterSideRails");
    const railY = D.yArm;
    for (const side of [-1, 1]) {
      const longEdge = carbonPlate("sideRail", [
        [173, -174], [188, -174], [184, -146], [184, 146], [188, 174], [173, 174], [171, 145], [171, -145]
      ].map(([x, z]) => [side * x, -z]), [], 8);
      const frontRail = [
        [-178, 176], [-132, 176], [-120, 173], [-111, 165], [-102, 162], [102, 162],
        [111, 165], [120, 173], [132, 176], [178, 176], [178, 162], [132, 162],
        [124, 160], [115, 153], [104, 148], [-104, 148], [-115, 153], [-124, 160], [-132, 162], [-178, 162]
      ];
      const crossEdge = carbonPlate("crossRail", side < 0 ? frontRail : S.rrect(0, -169, 356, 14, 4, 5), [], 8);
      longEdge.pos[1] = crossEdge.pos[1] = railY;
      perimeter.add(longEdge, crossEdge);
    }
    frame.add(perimeter);
    part(perimeter, {
      key: "perimeterSideRails",
      name: "Perimeter side rails",
      cat: "hw",
      sys: ["frame"],
      level: 1,
      anchor: [183, railY + 8, 0],
      short: "Carbon-fibre outer side edges",
      lines: [
        "Outer protective side rails follow the rectangular perimeter visible in the supplied RUDRA MR1- 5 reference drawings and product photographs.",
        "The supplied manual does not publish rail cross-section, exact dimensions or material layup; these rails are a visual reconstruction, not a certified replacement frame part."
      ]
    });
    const shroudMaterial = M({ color: hex("#24282a"), rough: 0.92 });
    ctx2.arms = {};
    for (const m of MOTORS) {
      const [rx, rz] = m.root;
      const dx = m.x - rx, dz = m.z - rz;
      const L = Math.hypot(dx, dz);
      const holes = [
        S.circle(-4, 0, 1.6, 16),
        S.circle(14, 0, 1.6, 16),
        S.circle(25, 0, 1.6, 16),
        S.circle(L, 0, 4, 24),
        ...[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b2]) => S.circle(L + a * 9.5, b2 * 9.5, 1.6, 16)),
        ...[[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b2]) => S.circle(L + a * 11.31, b2 * 11.31, 1.6, 16)),
        S.slot(34, 0, 72, 0, 2.7, 8),
        S.slot(86, 0, L - 33, 0, 2.4, 8),
        S.slot(L - 31, 6.2, L - 27, 6.2, 1, 4),
        S.slot(L - 31, -6.2, L - 27, -6.2, 1, 4)
      ];
      const arm = carbonPlate("arm" + m.k, armOutline(L), holes, 7.5);
      arm.pos = [rx, D.yArm, rz];
      arm.rot = [0, Math.atan2(-dz, dx), 0];
      arm.ud.L = L;
      arm.ud.dir = [dx / L, dz / L];
      frame.add(arm);
      ctx2.arms[m.k] = arm;
      const fairing = G2.bevelPlate([
        [20, -9], [27, -14], [36, -14], [46, -12], [55, -10], [65, -9],
        [76, -8], [107, -7], [113, -5], [113, 6], [110, 8], [76, 9], [65, 10],
        [55, 11], [46, 13], [36, 15], [26, 14]
      ], [], 12, 2, {});
      const fairingGeometry = G2.merge([fairing.caps, fairing.sides]);
      for (let i = 0; i < fairingGeometry.p.length; i += 3) {
        const [x, y] = fairingGeometry.p.slice(i, i + 2);
        const taper = clamp((69 - x) / 30, 0, 1);
        const height = 1 + 1.85 * taper * taper * (3 - 2 * taper);
        const slope = -1.85 * y * 6 * taper * (1 - taper) / 30;
        fairingGeometry.p[i + 1] *= height;
        const [nx, ny, nz] = fairingGeometry.n.slice(i, i + 3);
        const normal = v3.norm([nx - slope * ny / height, ny / height, nz]);
        fairingGeometry.n[i] = normal[0];
        fairingGeometry.n[i + 1] = normal[1];
        fairingGeometry.n[i + 2] = normal[2];
      }
      const shell = N("armFairing", fairingGeometry, shroudMaterial);
      shell.pos[1] = 7.3;
      arm.add(shell);

      // An open inner edge leaves the motor bell and windings visible.
      const sx = Math.sign(m.x), sz = Math.sign(m.z);
      const bumper = G2.bevelPlate([
        [-33, 28], [-22, 38], [17, 38], [32, 30], [38, 17], [38, -22],
        [28, -33], [17, -30], [23, -17], [25, 6], [20, 19], [7, 25],
        [-13, 25], [-26, 19]
      ].map(([x, z]) => [sx * x, -sz * z]), [], 34, 6, {});
      const corner = N("motorCornerGuard", G2.merge([bumper.caps, bumper.sides]), MAT.tpu);
      corner.pos = [L, -10 - D.yArm, 0];
      corner.rot[1] = -arm.rot[1];
      arm.add(corner);
      const guardScrew = N("guardScrew", screwM3(10), MAT.screwBlack);
      guardScrew.pos = [Math.sign(m.x) * 23, 1, Math.sign(m.z) * 22];
      guardScrew.rot[0] = Math.PI;
      corner.add(guardScrew);
      part(arm, {
        key: "arm" + m.k,
        name: "Arm (" + m.k + ")",
        cat: "hw",
        sys: ["frame"],
        level: 1,
        anchor: [L * 0.55, 7.5, 0],
        short: "Carbon-fibre arm · 5-inch quad layout",
        lines: ["Carbon-fibre arm linking the centre body to a motor station.", "The supplied aircraft manual does not specify arm thickness, hole pitch or fastener lengths.", "Inspect the arm root and motor mounting area after every impact."]
      });
      const b = new Batch();
      for (const [a, c] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) b.add(MAT.screwBlack, screwM3(10), [L + a * 9.5, 0, c * 9.5], [Math.PI, 0, 0]);
      b.add(MAT.screwBlack, screwM3(16), [-4, -3, 0], [Math.PI, 0, 0]);
      b.add(MAT.screwBlack, screwM3(16), [14, -3, 0], [Math.PI, 0, 0]);
      for (const nd of b.nodes("armscrews")) arm.add(nd);
      const zb = new Batch();
      for (const x of [L * 0.42, L - 29]) zb.add(MAT.plasticBlack, zipTie(16.5, 11), [x, 6.3, 0], [0, Math.PI / 2, 0]);
      for (const nd of zb.nodes("zipties")) {
        nd.ud.sys = ["fasteners", "motors", "propulsion"];
        arm.add(nd);
      }
    }
    const shoulderZ = 68;
    const taperEndZ = 100;
    const waistCenterZ = 20;
    const waistEndZ = 42;
    const noseShell = [[3, 146], [35, 148], [42, 139], [44, taperEndZ], [39, shoulderZ],
      [2, shoulderZ], [2, taperEndZ]];
    const centerShell = [
      [2, shoulderZ], [39, shoulderZ], [39.6, waistEndZ], [39.3, waistCenterZ],
      [39.3, -waistCenterZ], [39.6, -waistEndZ], [39, -shoulderZ],
      [2, -shoulderZ], [0.7, -waistEndZ], [0, -waistCenterZ], [0, waistCenterZ], [0.7, waistEndZ]
    ];
    const tailShell = [[2, -shoulderZ], [39, -shoulderZ], [44, -taperEndZ], [42, -139], [35, -147],
      [4, -147], [2, -taperEndZ]];
    const shroudHalfThickness = 2.7;
    const shroudEndHalfWidth = 25;
    const shroudFlare = 26;
    const shroudTaper = z => clamp((taperEndZ - Math.abs(z)) / (taperEndZ - shoulderZ), 0, 1);
    const waistInset = 2.4;
    const waistTaper = z => clamp((waistEndZ - Math.abs(z)) / (waistEndZ - waistCenterZ), 0, 1);
    const shroudOffset = z => shroudFlare * shroudTaper(z) - waistInset * waistTaper(z);
    const usbOpening = S.rrect(33, 20, 7, 18, 3, 7);
    const noseOpening = S.rrect(22, 105, 16, 17, 5, 7);
    ctx2.sideShrouds = [-1, 1].map(side => {
      const sections = [
        G2.bevelPlate(noseShell, [noseOpening], 5.4, 1.15, {}),
        G2.bevelPlate(centerShell, side < 0 ? [usbOpening] : [], 5.4, 1.15, {}),
        G2.bevelPlate(tailShell, [], 5.4, 1.15, {})
      ];
      const geometry = G2.merge(sections.flatMap(section => [section.caps, section.sides]));
      // Flare the molded cover around the boards and taper it into the nose and tail.
      for (let i = 0; i < geometry.p.length; i += 3) {
        const z = geometry.p[i + 2];
        geometry.p[i + 1] -= side * shroudOffset(z);
        const slope = -side * (shroudOffset(z + 0.1) - shroudOffset(z - 0.1)) / 0.2;
        const [nx, ny, nz] = geometry.n.slice(i, i + 3);
        const normal = v3.norm([nx, ny, nz - slope * ny]);
        geometry.n[i] = normal[0];
        geometry.n[i + 1] = normal[1];
        geometry.n[i + 2] = normal[2];
      }
      const shell = N("bodySideShroud");
      shell.pos[0] = side * shroudEndHalfWidth;
      const wall = N("shroudWall", geometry, shroudMaterial);
      wall.rot[2] = Math.PI / 2;
      wall.pos = [shroudHalfThickness, 4, 0];
      shell.add(wall);
      for (const top of [true, false]) {
        const spine = top ? upperSpine : lowerSpine;
        const lip = G2.surface((u, v) => {
          const z = (2 * u - 1) * 143 * side * (top ? 1 : -1);
          const taper = shroudTaper(z);
          const outerX = shroudEndHalfWidth + shroudOffset(z) + 1.4;
          const innerX = Math.min(spineHalfWidth(spine, z), outerX) - 0.5;
          const innerY = top ? D.yTop + 0.25 : 2.75;
          const endSlope = clamp((Math.abs(z) - taperEndZ) / (139 - taperEndZ), 0, 1);
          const tipSlope = clamp((Math.abs(z) - 139) / (z > 0 ? 9 : 8), 0, 1);
          const outerY = top
            ? 48 - 5 * taper - 2 * endSlope - 7 * tipSlope +
              0.6 * clamp((shoulderZ - Math.abs(z)) / (shoulderZ - waistEndZ), 0, 1) - 0.3 * waistTaper(z)
            : 4 + 2 * clamp((Math.abs(z) - waistCenterZ) / (shoulderZ - waistCenterZ), 0, 1) +
              (z > 0 ? 1 : 2) * clamp((Math.abs(z) - taperEndZ) / (147 - taperEndZ), 0, 1);
          return [
            side * (innerX + (outerX - innerX) * v - shroudEndHalfWidth),
            innerY + (outerY - innerY) * (top ? v * v : v),
            z
          ];
        }, 96, top ? 4 : 1);
        shell.add(N(top ? "shroudTopLip" : "shroudBottomLip", lip, shroudMaterial));
      }
      frame.add(shell);
      return shell;
    });
    const so = new Batch();
    for (const [x, z] of standoffXZ) so.add(MAT.standoff, cg("standoff", () => G2.merge([G2.lathe([[1.6, -17.5], [2.3, -17.5], [2.5, -17.2], [2.5, 17.2], [2.3, 17.5], [1.6, 17.5]], 20, { crease: 40 })])), [x, D.yMidTop + 17.5, z]);
    const soN = N("standoffs");
    for (const nd of so.nodes("standoff")) soN.add(nd);
    frame.add(soN);
    part(soN, {
      key: "standoffs",
      name: "Frame stack supports",
      cat: "hw",
      sys: ["frame", "fasteners"],
      level: 1,
      anchor: [standoffXZ[1][0], 30, standoffXZ[1][1]],
      short: "M3 \xD7 35 mm \xD7 \xD85 aluminium",
      lines: ["8 \xD7 M3 \xD7 35 mm \xD85 aluminium standoffs (one over each arm bolt)", "Bottom: M3 \xD7 16 arm bolts thread in \xB7 top: M3 \xD7 6 through the top plate", "Set the 35 mm inner height for the stack and video unit"]
    });
    for (const sx of [1, -1]) {
      const outer = S.hull([...S.rrect(17.5, 62, 35, 36, 4, 6), ...S.circle(31, 79, 4, 12)]);
      const holes = [S.circle(17.5, 67, 1.1, 14), S.slot(11, 61.5, 9.1, 67.6, 1.1, 6), S.circle(32, 74, 1.6, 14), S.circle(32, 50, 1.6, 14), S.circle(4.5, 56, 3.2, 14)];
      const r = G2.bevelPlate(outer, holes, 2.5, 0.35, { uvs: 1 / 16 });
      const sp = N("sidePlate");
      const c = N("sp-c", r.caps, MAT.carbon), e = N("sp-e", r.sides, MAT.carbonEdge);
      const inner = N("spInner");
      inner.rot = [0, 0, Math.PI / 2];
      inner.add(c, e);
      sp.add(inner);
      sp.pos = [sx > 0 ? 12 : -9.5, D.yMidTop, 0];
      frame.add(sp);
      part(sp, {
        key: "sidePlate" + (sx > 0 ? "R" : "L"),
        name: "Camera side plate",
        cat: "hw",
        sys: ["frame", "mounts"],
        level: 1,
        anchor: [0, 30, -62],
        short: "Carbon-fibre camera supports",
        lines: ["Front supports locate the Orqa Justice analog FPV camera.", "The aircraft manual does not publish the side-plate thickness, exact spacing or fastener dimensions."]
      });
    }
    const bs = new Batch();
    for (const [x, z] of sideXZ) bs.add(MAT.screwBlack, screwM3(12), [x, 0, z], [Math.PI, 0, 0]);
    for (const nd of bs.nodes("bscrews")) frame.add(nd);
    for (const sz of [-1, 1]) {
      const path = [];
      for (let k = 0; k <= 20; k++) {
        const t = -1 + 2 * k / 20;
        path.push([45 * t, sz * (62.6 + 23.4 * (1 - t * t))]);
      }
      const off = (pts, d) => pts.map((p, i) => {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
        const tx = b[0] - a[0], tz = b[1] - a[1];
        const l = Math.hypot(tx, tz);
        return [p[0] - tz / l * d, p[1] + tx / l * d];
      });
      const pl = off(path, 5), pr = off(path, -5).reverse();
      const n1 = path.length - 1;
      const tE = v2n(path[n1], path[n1 - 1]), tS = v2n(path[0], path[1]);
      const outer = [...pl, ...capArc(path[n1], pl[pl.length - 1], tE), ...pr, ...capArc(path[0], pr[pr.length - 1], tS)].map(([x, z]) => [x, -z]);
      const br = carbonPlate("armBracer", outer, [S.circle(-45, -sz * 62.75, 1.6, 14), S.circle(45, -sz * 62.75, 1.6, 14)], 2);
      br.pos = [0, D.yMid, 0];
      frame.add(br);
      part(br, {
        key: "armBracer" + (sz < 0 ? "F" : "R"),
        name: "Arm bracer (" + (sz < 0 ? "front" : "rear") + ")",
        cat: "hw",
        sys: ["frame"],
        level: 1,
        anchor: [0, 2, sz * 86],
        short: "2.0 mm carbon",
        lines: ["Connecting plate across one arm pair, outside the body", "Illustrative arm reinforcement; exact frame construction details are not published", "1 \xD7 M3 \xD7 12 + nyloc nut through each arm"]
      });
      const bb = new Batch();
      for (const x of [-45, 45]) {
        bb.add(MAT.screwBlack, screwM3(12), [x, D.yArm, sz * 62.75], [Math.PI, 0, 0]);
        bb.add(MAT.screwBlack, nylocM3(), [x, D.yMid + 2, sz * 62.75], [0, 0.4, 0]);
      }
      for (const nd of bb.nodes("bracerHW")) {
        nd.ud.sys = ["fasteners", "frame"];
        frame.add(nd);
      }
    }
    {
      const fr = G2.bevelPlate(S.rrect(0, -6, 19, 12, 1.5, 4), [S.circle(-5.5, -6, 1.1, 12), S.circle(5.5, -6, 1.1, 12)], 2.5, 0.3, { uvs: 1 / 16 });
      const fp = N("frontPlate");
      const fi = N("fpi");
      fi.rot = [-Math.PI / 2, 0, 0];
      fi.add(N("fp-c", fr.caps, MAT.carbon), N("fp-e", fr.sides, MAT.carbonEdge));
      fp.add(fi);
      fp.pos = [1.25, D.yMidTop, -78];
      frame.add(fp);
      part(fp, { key: "frontPlate", name: "Front plate", cat: "hw", sys: ["frame", "mounts"], level: 1, anchor: [0, 7, 0], short: "2.5 mm carbon", lines: ["Front brace between the camera side plates", "Protects the camera base in a nose-in crash"] });
      const br2 = G2.bevelPlate(S.rrect(0, -12, 30, 24, 2, 4), [S.rrect(0, -9, 17, 9, 1.5, 3)], 1.5, 0.25, { uvs: 1 / 16 });
      const bp = N("backPlate");
      const bi = N("bpi");
      bi.rot = [-Math.PI / 2, 0, 0];
      bi.add(N("bp-c", br2.caps, MAT.carbon), N("bp-e", br2.sides, MAT.carbonEdge));
      bp.add(bi);
      bp.pos = [0, D.yMidTop, 78];
      frame.add(bp);
      part(bp, { key: "backPlate", name: "Back plate", cat: "hw", sys: ["frame", "mounts"], level: 1, anchor: [12, 14, 0], short: "1.5 mm carbon", lines: ["Rear accessory plate between the rear standoffs", "Window for the XT60 pigtail; the RX antenna is tied here"] });
    }
    return { frame, standoffXZ, sideXZ };
  }
  function v2n(p, q) {
    const dx = p[0] - q[0], dy = p[1] - q[1];
    const l = Math.hypot(dx, dy) || 1;
    return [dx / l, dy / l];
  }
  function capArc(c, a, t) {
    const r = Math.hypot(a[0] - c[0], a[1] - c[1]);
    const a0 = Math.atan2(a[1] - c[1], a[0] - c[0]);
    let d = Math.atan2(t[1], t[0]) - a0;
    while (d <= -Math.PI) d += Math.PI * 2;
    while (d > Math.PI) d -= Math.PI * 2;
    const sw = d >= 0 ? Math.PI : -Math.PI;
    const o = [];
    for (let k = 1; k < 10; k++) {
      const q = a0 + sw * k / 10;
      o.push([c[0] + Math.cos(q) * r, c[1] + Math.sin(q) * r]);
    }
    return o;
  }
  function buildTopCover(ctx2, standoffXZ, sideXZ) {
    const cover = N("topCover");
    cover.pos = [0, D.yTop, 0];
    const holes = [
      ...standoffXZ.map(([x, z]) => holeAt(x, z)),
      ...sideXZ.map(([x, z]) => holeAt(x, z)),
      ...[-1, 1].flatMap(sx => [-1, 1].map(sz =>
        S.slot(sx * 10.5, sz * 21 - 10, sx * 10.5, sz * 21 + 10, 3.8, 8)
      ))
    ];
    const top = carbonPlate("topPlate", spineOutline(upperSpine), [...holes, S.rrect(0, -132, 18, 9, 2.5, 5)], 3);
    const gripHoles = [-1, 1].flatMap(sx => [-1, 1].map(sz =>
      S.slot(sx * 10.5, sz * 21 - 11, sx * 10.5, sz * 21 + 11, 4.5, 10)
    ));
    const grip = G2.bevelPlate(spineOutline([
      [-109, 18], [-100, 22], [-81, 24], [-64, 29], [-49, 28], [-34, 25],
      [37, 25], [52, 29], [66, 27], [79, 22], [101, 19], [113, 10]
    ]), gripHoles, 2.0, 0.6, { uvs: 1 / 14 });
    const topGrip = N("batteryGrip", G2.merge([grip.caps, grip.sides]), ctx2.frameGrip);
    topGrip.pos[1] = 3;
    top.add(topGrip);
    cover.add(top);
    part(top, {
      key: "topPlate",
      name: "Top plate (cover)",
      cat: "hw",
      sys: ["frame"],
      level: 0,
      anchor: [-22, 2, -52],
      short: "Upper carbon-fibre body section",
      lines: ["Upper body section shown as an educational reconstruction from the aircraft overview.", "Exact plate thickness, slot dimensions and fastening pattern are not supplied in the aircraft manual.", "Click to inspect the layers and internal electronics."]
    });
    const b = new Batch();
    for (const [x, z] of standoffXZ) b.add(MAT.screwBlack, screwM3(6), [x, 2, z]);
    for (const [x, z] of sideXZ) b.add(MAT.screwBlack, screwM3(12), [x, 2, z]);
    for (const nd of b.nodes("topscrews")) cover.add(nd);
    const gpsMount = N("gpsMount");
    gpsMount.pos = [0, 1, -125];
    const base = N("gpsMountBase", G2.rbox(30, 3, 29, 2, 4), MAT.tpu);
    base.pos[1] = 1.5;
    gpsMount.add(base);
    const gps = buildGPS();
    gps.pos[1] = 3;
    gpsMount.add(gps);
    cover.add(gpsMount);
    part(gpsMount, {
      key: "gpsMast", name: "Front GPS mount", cat: "hw", sys: ["mounts", "nav"], level: 1,
      anchor: [13, 3, 0], short: "Low-profile mount behind the FPV camera",
      lines: ["The reference drawings show the GPS housing behind the camera.", "The classroom housing is a visual approximation."]
    });
    ctx2.gps = gps;
    const am = N("antMount");
    const amb = N("amb", G2.rbox(30, 8, 9, 2, 3), MAT.tpu);
    amb.pos = [0, 2, 154];
    am.add(amb);
    cover.add(am);
    ctx2.antMount = am;
    return cover;
  }
  function windingGeo() {
    return cg("windings2408", () => {
      const one = [];
      for (let j = 0; j < 2; j++) for (let i = 0; i < 7; i++) {
        const rr2 = 10.25 + i * 0.6 + j * 0.3;
        const grow = 0.38 + j * 0.62 + i % 2 * 0.05;
        const loop2 = G2.rrectLoop(3.2 + grow * 2, 15 + grow * 2, 0.55 + grow * 0.6, 3);
        const pts = loop2.map(([u, v]) => [rr2, v + 7.5, u]);
        one.push(G2.tube(pts, 0.29, 5, { caps: false }));
      }
      const tooth = G2.merge(one);
      const all = [];
      for (let k = 0; k < 12; k++) {
        const g = G2.clone(tooth);
        G2.xf(g, [0, 0, 0], [0, k / 12 * Math.PI * 2, 0]);
        all.push(g);
      }
      return G2.merge(all);
    });
  }
  function statorGeo() {
    return cg("stator2408", () => {
      const core = G2.tubeCyl(9.5, 3.6, 15, 48);
      G2.xf(core, [0, 7.5, 0]);
      const teeth = [], tips = [];
      for (let k = 0; k < 12; k++) {
        const a = k / 12 * Math.PI * 2;
        const tooth = G2.box(5.2, 15, 3.2);
        G2.xf(tooth, [12, 7.5, 0]);
        G2.xf(tooth, [0, 0, 0], [0, a, 0]);
        teeth.push(tooth);
        const tip = G2.lathe([[14.4, 0], [15.5, 0], [15.5, 15], [14.4, 15], [14.4, 0]], 6, { a0: a - 0.245, a1: a + 0.245, crease: 30 });
        tips.push(tip);
      }
      return { coat: G2.merge([core, ...teeth]), tips: G2.merge(tips) };
    });
  }
  function buildMotor(m) {
    const mot = N("motor" + m.k);
    const base = N("base", cg("mbase", () => G2.merge([G2.lathe([[0, 0], [17.8, 0], [18.5, 0.7], [18.5, 3.2], [16.5, 4.4], [9, 5.2], [6.5, 6.6], [3, 6.6]], 56, { crease: 40 })])), MAT.motorBase);
    mot.add(base);
    const stator = N("stator");
    stator.pos = [0, 7, 0];
    const sg = statorGeo();
    stator.add(N("core", sg.coat, MAT.statorCoat), N("tips", sg.tips, MAT.lamSteel), N("coils", windingGeo(), MAT.copperEnamel));
    mot.add(stator);
    const brg = (y) => {
      const n = N("bearing", cg("brg", () => G2.merge([G2.tubeCyl(5.5, 2.5, 3, 28), G2.tubeCyl(4.4, 3.6, 3.05, 28)])), MAT.steel);
      n.pos = [0, y, 0];
      return n;
    };
    const brgL = brg(3.8), brgU = brg(21.5);
    mot.add(brgL);
    stator.add(brgU);
    brgU.pos = [0, 14.5, 0];
    const clip = N("circlip", cg("clip", () => G2.torus(3, 0.45, 24, 6, Math.PI * 1.7)), MAT.steelDark);
    clip.pos = [0, -0.8, 0];
    mot.add(clip);
    const bell = N("bell");
    const bellGeo = cg("bellGeo", () => {
      const can = G2.lathe([[17.4, 5.8], [18.75, 5.8], [18.75, 31.2], [17.6, 33], [17.4, 33], [17.4, 5.8]], 64, { crease: 35 });
      const ventShape = [];
      for (let k = 0; k < 12; k++) {
        const a0 = k * Math.PI / 6 + 0.055, a1 = (k + 1) * Math.PI / 6 - 0.055;
        const p = [];
        for (let s = 0; s <= 8; s++) {
          const a = a0 + (a1 - a0) * s / 8;
          p.push([Math.cos(a) * 15.5, Math.sin(a) * 15.5]);
        }
        for (let s = 8; s >= 0; s--) {
          const a = a0 + 0.045 + (a1 - a0 - 0.09) * s / 8;
          p.push([Math.cos(a) * 7.2, Math.sin(a) * 7.2]);
        }
        ventShape.push(p);
      }
      const top = G2.extrude(S.circle(0, 0, 17.6, 64), [...ventShape, S.circle(0, 0, 2.55, 18)], 2.2, { uvs: 0.05 });
      const topG = G2.merge([top.caps, top.sides]);
      G2.xf(topG, [0, 33 - 2.2, 0], [-Math.PI / 2, 0, 0]);
      const boss = G2.tubeCyl(5.2, 2.5, 4.5, 32);
      G2.xf(boss, [0, 33 + 1, 0]);
      return G2.merge([can, topG, boss]);
    });
    bell.add(N("bellCan", bellGeo, MAT.bells[m.i]));
    const mags = cg("mags", () => {
      const out = [];
      for (let k = 0; k < 14; k++) {
        const a = k / 14 * Math.PI * 2;
        const g = G2.lathe([[15.9, 0], [17.4, 0], [17.4, 15], [15.9, 15], [15.9, 0]], 4, { a0: a - 0.19, a1: a + 0.19, crease: 30 });
        G2.xf(g, [0, 6.8, 0]);
        out.push(g);
      }
      return G2.merge(out);
    });
    bell.add(N("magnets", mags, MAT.magnet));
    const shaft = N("shaft", cg("shaft", () => G2.cyl(2.5, 47, 24)), MAT.steel);
    shaft.pos = [0, -0.5 + 23.5, 0];
    bell.add(shaft);
    bell.add(N("thread", cg("thread", () => {
      const thr = [];
      for (let k = 0; k < 10; k++) {
        const t = G2.torus(2.5, 0.22, 20, 4);
        G2.xf(t, [0, 36 + k * 0.8, 0]);
        thr.push(t);
      }
      return G2.merge(thr);
    }), MAT.steel));
    const lc = label(600, 110, [{ t: "2408 \xB7 2200KV", s: 74, w: 700, c: "rgba(205,207,212,0.85)" }]);
    bell.add(bandLabel(18.78, 19.5, 24.5, -1.95, -1.15, lc));
    bell.add(bandLabel(18.78, 19.5, 24.5, 1.15, 1.95, lc));
    mot.add(bell);
    const prop = buildProp(-m.dir, MAT.props[m.i]);
    prop.pos = [0, 34.5, 0];
    const nut = N("nut", cg("propnut", () => G2.merge([G2.lathe([[2.5, 0], [4.6, 0], [4.6, 3.6], [4, 4.6], [2.5, 4.6]], 6, { crease: 20 })])), MAT.propNut);
    nut.pos = [0, 34.5 + 8.4, 0];
    nut.rot = [0, Math.PI / 6, 0];
    const nyl = N("nylock", cg("nyl", () => G2.tubeCyl(3.6, 2.5, 1.2, 18)), MAT.nylonWhite);
    nyl.pos = [0, 34.5 + 8.4 + 4.2, 0];
    const wash = N("washer", cg("wash", () => G2.tubeCyl(5.5, 2.6, 0.9, 28)), MAT.steel);
    wash.pos = [0, 34.5 + 8, 0];
    const spin = N("spin");
    spin.add(prop, wash, nut, nyl);
    mot.add(spin);
    mot.ud = { base, stator, bell, prop, nut, wash, nyl, clip, brgL, brgU, spin };
    return mot;
  }
  function bladeGeo(dir) {
    const R0 = 8.5, R1 = 127, pitch = 127;
    const chord = (r) => {
      const t = (r - R0) / (R1 - R0);
      return Math.max(1.5, (13 + 34 * t) * (1 - t) * 1.05 + 9 * t * (1 - Math.pow(t, 8))) * (t > 0.96 ? Math.sqrt(Math.max(0.05, (1 - t) / 0.04)) : 1);
    };
    const thick = (r) => {
      const t = (r - R0) / (R1 - R0);
      return 3.2 * (1 - t) + 0.8 * t;
    };
    const nu = 18;
    const f = (u, v) => {
      const r = R0 + (R1 - R0) * v;
      const c = chord(r);
      const th = thick(r) / c;
      const beta = Math.min(0.62, Math.atan(pitch / (2 * Math.PI * r)));
      let s, up;
      if (u <= 0.5) {
        s = u * 2;
        up = 1;
      } else {
        s = (1 - u) * 2;
        up = -1;
      }
      const ss = (1 - Math.cos(s * Math.PI)) / 2;
      const yt = 5 * th * (0.2969 * Math.sqrt(ss) - 0.126 * ss - 0.3516 * ss * ss + 0.2843 * ss ** 3 - 0.1036 * ss ** 4);
      const yc = 0.045 * 4 * ss * (1 - ss);
      const lz = (ss - 0.35) * c, ly = (yc + up * yt) * c;
      const Z = lz * Math.cos(beta) + ly * Math.sin(beta);
      const Y = -lz * Math.sin(beta) + ly * Math.cos(beta);
      return [r, Y, dir > 0 ? Z : -Z];
    };
    const g = G2.surface(f, nu, 26);
    if (dir < 0) for (let k = 0; k < g.n.length; k++) g.n[k] = -g.n[k];
    G2.fixWinding(g);
    return g;
  }
  function buildProp(dir, mat2 = MAT.prop) {
    const key = "prop" + dir;
    const geo = cg(key, () => {
      const hub = G2.merge([G2.lathe([[2.6, 0], [8.6, 0], [8.6, 8], [6.5, 8.4], [2.6, 8.4]], 32, { crease: 30 })]);
      const bl = bladeGeo(dir);
      const list = [hub];
      for (let k = 0; k < 3; k++) {
        const b = G2.clone(bl);
        G2.xf(b, [0, 4.2, 0], [0, k / 3 * Math.PI * 2, 0]);
        list.push(b);
      }
      return G2.merge(list);
    });
    const p = N("prop");
    const mesh = N("propMesh", geo, mat2);
    p.add(mesh);
    const blur = N("blur", G2.plane(258, 258), MAT.propBlur);
    blur.pos = [0, 4.2, 0];
    blur.visible = false;
    blur.cast = false;
    p.add(blur);
    const lab2 = decal(10, 3.2, label(320, 100, [{ t: dir > 0 ? "5144R" : "5144", s: 64, w: 800, c: "rgba(235,235,235,0.9)" }]));
    lab2.pos = [0, 8.45, -4.6];
    p.add(lab2);
    p.ud = { mesh, blur };
    return p;
  }
  function buildStraps() {
    const straps = N("straps");
    const stripeMaterial = M({ color: hex("#969da4"), rough: 0.85 });
    for (const z of [-25, 25]) {
      const profile = [[-27, -1, z], [-29, 23, z], [-28, 41, z], [-22, 50, z], [0, 53, z],
        [22, 50, z], [28, 41, z], [29, 23, z], [27, -1, z], [0, -3, z], [-27, -1, z], [-29, 23, z]];
      // Start on the underside so the wide edge of the ribbon follows the Z axis.
      const path = G2.catmull([[0, -3, z], ...profile.slice(0, 10)], 5);
      straps.add(N("strap", G2.tube(path, 0, 0, { flat: [15, 1.6] }), MAT.strap));
      const stripes = [];
      for (const offset of [-5.4, -2.7, 0, 2.7, 5.4]) {
        const line = profile.slice(0, 9).map(([x, y, center]) => [x * 1.027, y * 1.019, center + offset]);
        stripes.push(G2.tube(G2.catmull(line, 5), 0.38, 5));
      }
      straps.add(N("wovenStripes", G2.merge(stripes), stripeMaterial));
      const loop = N("strapBuckle", G2.tube([[-28, 22, z - 8], [-32, 26, z - 8], [-32, 26, z + 8], [-28, 22, z + 8]], 1.1, 8), MAT.steel);
      straps.add(loop);
    }
    return straps;
  }
  function buildCap() {
    const n = N("cap");
    const body = N("capBody", G2.lathe([[0, 0], [5.9, 0], [6.25, 0.4], [6.25, 19.4], [5.6, 20], [0, 20]], 36, { crease: 40 }), M({ color: hex("#121214"), rough: 0.35, clear: 0.6 }));
    n.add(body);
    const stripe = N("capStripe", G2.lathe([[6.27, 0.6], [6.27, 19.3]], 36, { a0: Math.PI - 0.5, a1: Math.PI + 0.5 }), M({ color: hex("#9a9da3"), rough: 0.4, clear: 0.5 }));
    n.add(stripe);
    const topc = N("capTop", G2.cyl(5.6, 0.2, 32), MAT.aluRaw);
    topc.pos = [0, 20.05, 0];
    n.add(topc);
    const vent = N("vent", G2.merge([G2.box(8, 0.12, 0.4), G2.box(0.4, 0.12, 8)]), MAT.steelDark);
    vent.pos = [0, 20.18, 0];
    n.add(vent);
    const capTxt = rot90(label(560, 300, [{ t: "1000\xB5F 35V", s: 96, w: 800, c: "#e9c45c" }, { t: "105\xB0C  LOW ESR", s: 70, w: 700, c: "#e9c45c" }]));
    n.add(bandLabel(6.27, 2.2, 17.8, 0.55, 2.3, capTxt), bandLabel(6.27, 2.2, 17.8, -2.3, -0.55, capTxt));
    return n;
  }
  function buildBuzzer() {
    const n = N("buzzer");
    n.add(N("bzBody", G2.lathe([[0, 0], [6, 0], [6, 8.8], [5.6, 9.5], [1.2, 9.5], [1.2, 8.6], [0, 8.6]], 32, { crease: 40 }), MAT.plasticBlack));
    const lab2 = decal(8, 8, label(200, 200, [{ t: "+", s: 70, w: 900, c: "#cfcfcf" }, { t: "5V", s: 50, w: 700, c: "#cfcfcf" }]));
    lab2.pos = [2.8, 9.52, 0];
    lab2.scl = [0.5, 1, 0.5];
    n.add(lab2);
    return n;
  }
  function buildRX() {
    const n = N("rx");
    const P = new PCBPainter(13, 11, 64, { mask: "#121418", seed: 4 });
    P.randomTraces(18);
    for (const [i, t] of ["RX", "TX", "5V", "\u2212"].entries()) {
      P.pad(1.6 + i * 3.25, 9.6, 2.2, 1.9);
      P.silk(t, 1.6 + i * 3.25, 7.9, 0.85);
    }
    P.pad(1.4, 5.2, 1.3, 1.3);
    P.silk("BOOT", 1.6, 3.9, 0.6);
    P.silk("GHST RX", 3.4, 1.3, 0.9, { align: "left" });
    P.silk("IRONghost GHST 2.4G", 6.5, 2.4, 0.7);
    const brd = boardSmall("rxBoard", 13, 11, 0.8, P);
    n.add(brd);
    const esp = icS("ESP8285", 5, 5, 0.85, "qfn", ["ESP8285", "H2 \xB72231"]);
    esp.pos = [-2.2, 0.8, -0.6];
    n.add(esp);
    const sx = icS("SX1281", 4, 4, 0.9, "qfn", ["SX1281", "IMLTRT"]);
    sx.pos = [3.3, 0.8, -1.3];
    n.add(sx);
    const tcxo = N("tcxo", G2.rbox(2, 0.8, 1.6, 0.15, 1), MAT.steel);
    tcxo.pos = [3.3, 0.8 + 0.4, 1.9];
    n.add(tcxo);
    const ufl = N("ufl", G2.merge([G2.cyl(1.2, 1.2, 20), G2.box(2.6, 0.3, 2.6)]), MAT.gold);
    ufl.pos = [5.4, 0.8 + 0.6, 1.4];
    n.add(ufl);
    const led = N("rxLed", G2.box(1, 0.4, 0.5), M({ color: hex("#34ff6a"), emis: [0.05, 0.6, 0.12], rough: 0.3 }));
    led.pos = [-5.1, 0.8 + 0.2, -3.6];
    n.add(led);
    const shrink = N("shrink", G2.rbox(14.4, 4.4, 12.4, 1.6, 2), MAT.heatClear);
    shrink.pos = [0, 1.4, 0];
    shrink.cast = false;
    n.add(shrink);
    n.ud = { ufl, led };
    return n;
  }
  function boardSmall(name, W, H, t, P) {
    const outer = S.rrect(W / 2, -H / 2, W, H, 0.6, 2);
    const r = G2.plate(outer, [], t, { uvs: 1 });
    const top = G2.G();
    for (let k = 0; k < r.caps.p.length / 3; k++) {
    }
    const g = r.caps;
    for (let k = 0; k < g.p.length; k += 3) {
      g.uv[k / 3 * 2] = g.p[k] / W;
      g.uv[k / 3 * 2 + 1] = 1 - g.p[k + 2] / H;
    }
    G2.xf(g, [-W / 2, 0, -H / 2]);
    G2.xf(r.sides, [-W / 2, 0, -H / 2]);
    const m = M({ color: [1, 1, 1], map: R.tex(P.map, { repeat: false }), mr: R.tex(P.mr, { repeat: false }), rough: 1, metal: 1 });
    const n = N(name);
    n.add(N(name + "-c", g, m), N(name + "-e", r.sides, MAT.pcbEdge));
    return n;
  }
  function icS(name, w, d, h2, type, mark) {
    const n = N(name);
    const body = N("b", G2.rbox(w, h2, d, 0.1, 1), type === "shield" ? MAT.steel : MAT.ic);
    body.pos = [0, h2 / 2, 0];
    n.add(body);
    if (mark) {
      const dc = decal(w * 0.92, d * 0.92, chipMark(w * 0.92, d * 0.92, mark, { ppm: 70, dot: [w * 0.12, d * 0.12] }));
      dc.pos = [0, h2 + 5e-3, 0];
      n.add(dc);
    }
    return n;
  }
  function buildGPS() {
    const n = N("gps");
    const P = new PCBPainter(20, 20, 48, { mask: "#15171a", seed: 21 });
    P.randomTraces(30);
    P.silk("GPS MODULE", 10, 18.6, 1.1);
    P.silk("\u2191", 2.2, 2.2, 1.6);
    const brd = boardSmall("gpsBoard", 20, 20, 1, P);
    n.add(brd);
    const sam = N("sam", G2.rbox(15.5, 2.4, 15.5, 0.3, 1), MAT.steel);
    sam.pos = [0, 1 + 1.2, 0];
    n.add(sam);
    const samL = decal(14, 3, label(560, 120, [{ t: "GPS MODULE", s: 70, w: 700, c: "#3a3a3a" }]));
    samL.pos = [0, 3.41, 6.2];
    n.add(samL);
    const patch = N("patch", G2.rbox(15, 4, 15, 0.4, 2), M({ color: hex("#cdb88f"), rough: 0.7 }));
    patch.pos = [0, 3.4 + 2, 0];
    n.add(patch);
    const sq = N("patchSilver", G2.rbox(11.6, 0.15, 11.6, 0.2, 1), MAT.aluRaw);
    sq.pos = [0, 7.45, 0];
    n.add(sq);
    const feed = N("feed", G2.cyl(0.6, 0.3, 12), MAT.tin);
    feed.pos = [1.6, 7.6, 1.6];
    n.add(feed);
    const comp = icS("QMC5883L", 3, 3, 0.9, "lga", ["5883", "QMC"]);
    comp.pos = [-3, -0.9, 3];
    comp.rot = [Math.PI, 0, 0];
    comp.pos = [-3, 0, 3];
    n.add(comp);
    const ghH = N("gh6hdr", G2.rbox(9.6, 1.6, 5.2, 0.3, 1), MAT.connBeige);
    ghH.pos = [2.5, -0.8, -6];
    n.add(ghH);
    const gh = jstGH(6);
    gh.pos = [2.5, -3.9, -6];
    gh.rot = [Math.PI / 2, 0, 0];
    n.add(gh);
    const led = N("gpsLed", G2.box(1, 0.4, 0.6), M({ color: hex("#30ff60"), emis: [0.1, 0.9, 0.2] }));
    led.pos = [7.5, 1.2, 8];
    n.add(led);
    const housingShape = [[-10, -12], [10, -12], [13, -7], [13, 8], [9, 12], [-9, 12], [-13, 8], [-13, -7]];
    const lid = G2.bevelPlate(housingShape, [], 9, 2.3, {});
    const enclosure = N("gpsHousing", G2.merge([lid.caps, lid.sides]), MAT.plasticDark);
    n.add(enclosure);
    const gpsMarking = decal(16, 8, label(384, 192, [{ t: "GPS", s: 110, w: 900, c: "#a7acb2" }]));
    gpsMarking.pos = [0, 9.04, 0];
    n.add(gpsMarking);
    n.ud = { led, comp, enclosure, gpsMarking };
    return n;
  }
  function buildVideoAntenna() {
    const antenna = N("videoAntenna");
    const stem = N("stem", G2.cyl(2.3, 50, 20), MAT.plasticBlack);
    stem.pos[1] = 25;
    const head = N("antennaCap", G2.lathe([[0, 0], [8, 0], [9, 2], [9, 11], [8, 13], [0, 13]], 32, { crease: 40 }), MAT.plasticDark);
    head.pos[1] = 48;
    antenna.add(stem, head);
    antenna.ud.cap = head;
    return antenna;
  }
  function buildControlAntenna(span) {
    const antenna = N("controlAntenna");
    const rod = N("antennaRod", G2.cyl(1.55, span, 16), MAT.plasticDark);
    rod.rot[2] = Math.PI / 2;
    antenna.add(rod);
    for (const side of [-1, 1]) {
      const tip = N("antennaTip", G2.cyl(2.9, 17, 16), MAT.rubber);
      tip.rot[2] = Math.PI / 2;
      tip.pos[0] = side * (span / 2 - 8);
      antenna.add(tip);
    }
    return antenna;
  }
  function buildRXAntenna() {
    const a = N("rxAnt");
    const stem = N("rxAntStem", G2.cyl(0.65, 30, 10), MAT.w_coax);
    stem.pos = [0, 15, 0];
    a.add(stem);
    const el3 = N("rxAntEl", G2.cyl(0.75, 62, 10), MAT.w_coax);
    el3.rot = [0, 0, Math.PI / 2];
    el3.pos = [0, 30.5, 0];
    a.add(el3);
    const sh = N("rxAntSh", G2.cyl(1.4, 64, 12), MAT.heatClear);
    sh.rot = [0, 0, Math.PI / 2];
    sh.pos = [0, 30.5, 0];
    sh.cast = false;
    a.add(sh);
    return a;
  }
  var BAT = { W: 88, H: 88, L: 156, pitch: 21.45 };
  var zc = (c) => (c - 1.5) * BAT.pitch;
  function buildBattery() {
    const bat = N("battery");
    const { W, H, L } = BAT;
    const wrap = N("wrap", G2.rbox(W, H, L, 5, 3), MAT.batteryWrap);
    wrap.pos = [0, H / 2, 0];
    bat.add(wrap);
    const cells = N("cells");
    const cellGeo = cg("p50bCell", () => G2.cyl(20.6, 136, 36));
    const ringGeo = cg("p50bCap", () => G2.tubeCyl(19.8, 1.4, 1, 28));
    for (const x of [-21, 21]) for (const z of [-21, 21]) {
      const cell = N("p50bCell");
      cell.add(N("cellBody", cellGeo, MAT.cellWrap));
      cell.children[0].rot = [Math.PI / 2, 0, 0];
      cell.children[0].pos = [0, 0, 0];
      const cap1 = N("cellCap", ringGeo, MAT.steel);
      cap1.rot = [Math.PI / 2, 0, 0]; cap1.pos = [0, 0, 68.2]; cell.add(cap1);
      cell.pos = [x, 44, z];
      cells.add(cell);
    }
    const inner = N("cellTray", G2.rbox(82, 80, 148, 3, 2), M({ color: hex("#202226"), rough: 0.85 }));
    inner.pos = [0, 44, 0];
    bat.add(inner);
    bat.add(cells);
    const topLabel = label(980, 420, [
      { t: "RUDRA MR1- 5", s: 98, w: 900, c: "#ffc000" },
      { t: "P50B 4S1P  ·  LI-ION", s: 76, w: 800, c: "#f0f0f0" },
      { t: "321 g  ·  XT60", s: 62, w: 600, c: "#c8c8c8" }
    ], { bg: "rgba(0,0,0,0)" });
    const top = decal(64, 28, topLabel);
    top.pos = [0, H + 0.04, -5]; top.rot = [0, Math.PI / 2, 0]; bat.add(top);
    const stripe = N("stripe", G2.box(W + 0.4, 5, 1), M({ color: hex("#ffc000"), rough: 0.32, clear: 0.4 }));
    stripe.pos = [0, H / 2, -L / 2 + 6]; bat.add(stripe);
    const lead = N("leadBoot", G2.rbox(26, 12, 12, 2, 2), MAT.rubber);
    lead.pos = [0, H - 2, L / 2 - 8]; bat.add(lead);
    bat.ud = { wrap, cells, top, stripe };
    return bat;
  }
  function buildXT60Pair() {
    const n = N("xt60");
    const m = xt60Male();
    m.children.find(node => node.name === "xtMbody").mat = MAT.plasticDark;
    const f = xt60Female();
    f.pos = [0, 0, 15.8];
    n.add(m, f);
    n.ud = { male: m, female: f, shrink: [...m.ud.shrink, ...f.ud.shrink] };
    return n;
  }
  function buildVTX() {
    const n = N("vtx");
    const W = 33, H = 33;
    const P = new PCBPainter(W, H, 40, { mask: "#0d0f12", seed: 61 });
    P.randomTraces(34, [1.5, 1.5, 31.5, 31.5]);
    for (const [u, v] of [[1.25, 1.25], [31.75, 1.25], [1.25, 31.75], [31.75, 31.75]]) P.ring(u, v, 4.4, 2.2);
    P.silk("IRONghost", 16.5, 28.8, 1.05);
    P.silk("AIR UNIT DS 5W", 16.5, 25.8, 0.8);
    P.silk("F2", 7.2, 4.2, 0.75); P.silk("F1", 16.5, 4.2, 0.75); P.silk("VTX", 25.6, 4.2, 0.75);
    const outer = S.rrect(16.5, -16.5, 33, 33, 1.5, 4);
    const holes = [[1.25,1.25],[31.75,1.25],[1.25,31.75],[31.75,31.75]].map(([u,v]) => S.circle(u,-v,1.1,16));
    const plate = G2.plate(outer, holes, 1.2, { uvs: 1 });
    for (let k=0;k<plate.caps.p.length;k+=3) { plate.caps.uv[k/3*2]=plate.caps.p[k]/33; plate.caps.uv[k/3*2+1]=1-plate.caps.p[k+2]/33; }
    G2.xf(plate.caps, [-16.5,0,-16.5]); G2.xf(plate.sides, [-16.5,0,-16.5]);
    n.add(N("airUnitPCB", plate.caps, M({ color:[1,1,1], map:R.tex(P.map,{repeat:false}), mr:R.tex(P.mr,{repeat:false}), rough:0.9, metal:1 })), N("airUnitEdge", plate.sides, MAT.pcbEdge));
    const sink = N("vtxHeatsink");
    sink.add(N("airUnitSinkBase", G2.rbox(29,3.2,24,1.2,3), MAT.vtxHeat)); sink.children[0].pos=[0,3,0];
    const fins=[];
    for (let k=0;k<7;k++) { const f=G2.rbox(1.8,5.4,22,0.5,2); G2.xf(f,[-10.8+k*3.6,7.2,0]); fins.push(f); }
    sink.add(N("airUnitFins",G2.merge(fins),MAT.vtxHeat)); n.add(sink);
    const lab=decal(22,7,label(900,300,[{t:"IRONghost",s:118,w:900,c:"rgba(235,235,238,0.94)"},{t:"AIR UNIT DS 5W",s:68,w:800,c:"rgba(210,210,215,0.9)"},{t:"915 + 433 MHz  ·  5.8 GHz",s:52,w:650,c:"rgba(255,192,0,0.95)"}]));
    lab.pos=[0,8.1,0]; lab.rot=[0,Math.PI/2,0]; sink.add(lab);
    const connectors=[];
    for (const [i,x] of [-10,0,10].entries()) {
      const jack=N("mmcx",G2.merge([G2.cyl(2.0,3.2,20),G2.box(4.4,0.6,4.4)]),MAT.gold);
      jack.pos=[x,2.1,14.2]; n.add(jack); connectors.push(jack);
    }
    const sh4=jstGH(5); sh4.pos=[13.2,2.0,-13.5]; sh4.rot=[0,Math.PI/2,0]; n.add(sh4);
    const led=N("vtxLed",G2.box(1.2,0.5,0.7),M({color:hex("#27ff5a"),emis:[0.05,0.75,0.12],rough:0.3}));
    led.pos=[-14,1.45,-14]; n.add(led);
    n.ud={led,sh4,u1:connectors[0],u2:connectors[1],u3:connectors[2],mmcx:connectors,mipi:[0,1.9,-15.6]};
    return n;
  }
  function buildCamera() {
    const n = N("camera");
    const body = N("camBody", G2.rbox(19, 19, 14.5, 1.4, 3), MAT.camBody);
    body.pos = [0, 0, 1];
    n.add(body);
    const bez = N("camBezel", G2.rbox(19, 19, 1.6, 1.4, 3), MAT.aluBlack);
    bez.pos = [0, 0, -7];
    n.add(bez);
    const barrel = N("camBarrel", G2.lathe([[0, 0], [7.4, 0], [7.4, 1.2], [6.9, 1.6], [6.9, 4.6], [6.4, 5.2], [6, 5.4], [0, 5.4]], 48, { crease: 35 }), MAT.lensRing);
    barrel.rot = [-Math.PI / 2, 0, 0];
    barrel.pos = [0, 0, -7.8];
    n.add(barrel);
    const knurl = N("camKnurl", G2.lathe([[7.42, 1.4], [7.42, 3.6]], 48, {}), M({ color: hex("#222428"), metal: 0.6, rough: 0.6 }));
    knurl.rot = [-Math.PI / 2, 0, 0];
    knurl.pos = [0, 0, -7.8];
    n.add(knurl);
    const glass = N("camGlass", G2.sphere(5.2, 36, 18), MAT.glass);
    glass.scl = [1, 1, 0.32];
    glass.pos = [0, 0, -13.2];
    n.add(glass);
    const ring = N("camRing", G2.torus(5.6, 0.45, 48, 8), MAT.aluBlack);
    ring.rot = [Math.PI / 2, 0, 0];
    ring.pos = [0, 0, -13.3];
    n.add(ring);
    const nd = decal(15, 4, label(450, 120, [{ t: "ORQA JUSTICE", s: 64, w: 800, c: "rgba(225,225,228,0.9)" }]));
    nd.pos = [0, 9.52, 1.5];
    n.add(nd);
    const sl = decal(15, 4, label(450, 120, [{ t: "1200 TVL \xB7 4:3 / 16:9", s: 54, w: 700, c: "rgba(200,200,205,0.85)" }]));
    sl.pos = [0, 9.52, 5.5];
    n.add(sl);
    const hb = new Batch();
    for (const sx of [-1, 1]) for (const [y, z] of [[0, 0], [-6.5, 5.5]]) hb.add(MAT.hole, cg("camHole", () => {
      const g = G2.cyl(0.85, 0.3, 12);
      G2.xf(g, [0, 0, 0], [0, 0, Math.PI / 2]);
      return g;
    }), [sx * 9.52, y, z]);
    for (const x of hb.nodes("camHoles")) n.add(x);
    const flex = N("camFlexBoot", G2.rbox(8, 1.6, 3, 0.4, 2), MAT.plasticBlack);
    flex.pos = [0, -5.5, 9.4];
    n.add(flex);
    return n;
  }
  function buildDrone() {
    const ctx2 = {};
    const drone2 = N("drone");
    const { frame, standoffXZ, sideXZ } = buildFrame(ctx2);
    drone2.add(frame);
    part(frame, {
      key: "frame", name: "Frame · RUDRA MR1- 5 5-inch carbon fibre", cat: "hw", sys: ["frame"], level: 0,
      anchor: [0, 6, 98], short: "5-inch · carbon-fibre body and arms",
      lines: ["Four-arm carbon-fibre quadcopter frame based on the supplied MRM1-5 reference drawings.", "The aircraft manual does not publish wheelbase, plate thickness, exact frame weight or manufacturing CAD.", "The classroom model is a visual 5-inch reconstruction from manual illustrations. No manufacturer CAD, wheelbase or plate-thickness drawing was supplied; do not use this model as a machining or repair drawing."]
    });
    ctx2.motors = {};
    for (const m of MOTORS) {
      const arm = ctx2.arms[m.k];
      const mot = buildMotor(m);
      mot.pos = [arm.ud.L, 7.5, 0];
      mot.rot = [0, -arm.rot[1], 0];
      arm.add(mot);
      ctx2.motors[m.k] = mot;
      part(mot, {
        key: "motor" + m.k,
        name: `Motor ${m.i + 1} · ${m.position} · ${motorDirection(m)}`,
        cat: "hw",
        sys: ["propulsion", "motors"],
        level: 0,
        anchor: [0, 30, 0],
        short: "2408 · 2200KV",
        lines: ["Motor specification stated by the aircraft manual: 2408 2200KV.", "The manual does not publish stator construction, pole count, shaft thread, motor weight or phase-wire gauge.", "Four brushless motors drive the 5-inch propellers through the 60A AM32 ESC."]
      });
      const mp = (key, name, an, anchor, short, lines) => point(mot, anchor, { key: "motor" + m.k + "." + key, name, parentKey: "motor" + m.k, short, lines, sys: ["propulsion", "motors"], cat: "hw", anchorNode: an });
      mp("stator", "Stator", mot.ud.stator, [15.5, 9, 0], "Motor magnetic core", ["A stationary magnetic core carries the motor windings.", "The aircraft manual does not specify the stator slot count or core dimensions."]);
      mp("coils", "Motor windings", mot.ud.stator, [-12.5, 16.5, 0], "Three-phase brushless motor windings", ["The ESC energizes the motor phases to create a rotating magnetic field.", "Inspect for damaged insulation, loose phase joints or signs of overheating."]);
      mp("magnets", "Permanent magnets", mot.ud.bell, [0, 12, -17], "Rotor magnetic elements", ["Permanent magnets in the rotating bell interact with the stator field.", "Pole count and magnet grade are not specified in the supplied aircraft manual."]);
      mp("bell", "Motor bell / rotor", mot.ud.bell, [0, 33.5, 14], "Rotating motor shell", ["The bell and shaft rotate around the stationary stator.", "Check for dents, rubbing and bearing play after an impact."]);
      mp("shaft", "Motor shaft", mot.ud.bell, [0, 44, 3], "Propeller drive shaft", ["The shaft carries the propeller hub.", "Check for bending or runout if a motor vibrates after a crash."]);
      mp("bearings", "Bearings \xD72", mot.ud.stator, [6.5, 15, 0], "Radial ball bearings", ["Upper bearing in the stator hub, lower in the base", "Gritty feel when spun by hand = replace"]);
      mp("clip", "Circlip (E-clip)", mot.ud.clip, [3.5, 0, 0], "Holds the bell on", ["Lost circlip = bell can fly off; check after crashes"]);
      mp("base", "Motor mounting base", mot.ud.base, [0, 3, 18.5], "Mounting interface to the carbon arm", ["Use the approved motor mounting hardware for the installed RUDRA frame.", "Verify screw length against the actual motor before installation."]);
      part(mot.ud.prop, {
        key: "prop" + m.k,
        name: "Propeller " + (m.dir < 0 ? "5144R (CW)" : "5144 (CCW)"),
        cat: "hw",
        sys: ["propulsion", "motors"],
        level: 1,
        anchor: [60, 6, 0],
        short: "5-inch · 5144 / 5144R",
        lines: ["The aircraft manual specifies 5-inch propellers.", m.dir < 0 ? "5144R is clockwise (CW)." : "5144 is counter-clockwise (CCW).", "The reference aircraft uses a props-out rotation layout.", "Propeller markings should face upwards as shown in the aircraft manual."]
      });
    }
    const cover = buildTopCover(ctx2, standoffXZ, sideXZ);
    drone2.add(cover);
    ctx2.cover = cover;
    const batG2 = N("batteryGroup");
    batG2.pos = [0, D.yTopTop + 2, -0];
    drone2.add(batG2);
    const bat = buildBattery();
    // Scale the pack to a realistic 4S1P P50B 21700-cell envelope.
    // The battery is scaled independently so the retaining straps keep their dimensions.
    bat.scl = [0.55328, 0.55328, 0.55328]; // 30% larger than the previous 0.4256 scale
    bat.pos = [0, 0, -2];
    batG2.add(bat);
    ctx2.battery = bat;
    const straps = buildStraps();
    straps.pos = [0, 0, 0];
    batG2.add(straps);
    part(bat, {
      key: "battery", name: "Battery · P50B 4S1P Li-ion", cat: "el", sys: ["power", "motors"], level: 0,
      anchor: [30, 46, -40], short: "P50B · 4S1P · 321g · XT60",
      lines: ["The aircraft manual identifies a P50B 4S1P Li-ion pack as supplied; battery mass is listed as 321g.", "P50B 4S2P Li-ion or a similar battery is recommended for best range with a typical payload.", "Capacity, cell dimensions, exact pack weight for 4S2P and balance connector type are not specified in the supplied manual."]
    });
    const bp = (key, name, anchor, short, lines) => point(bat, anchor, { key: "battery." + key, name, parentKey: "battery", short, lines, sys: ["power"], cat: "el" });
    bp("cells", "P50B 4S1P cell pack · illustrative", [0, 44.5, zc(2)], "4S1P Li-ion pack", ["Four cell positions are shown for the 4S1P pack concept.", "The aircraft manual does not specify the exact cell packaging or internal interconnect layout."]);
    bp("series", "Series interconnects", [38, 22, zc(1) - 10], "Battery internal wiring · schematic", ["Internal cell connections are represented schematically only.", "Do not use this classroom rendering as a battery-pack assembly or spot-welding diagram."]);
    bp("balance", "Battery balance connection · confirm actual pack", [-37.6, 42, -10], "Connector details not published", ["The aircraft manual does not identify the balance connector, pin count or wiring order.", "Use the battery manufacturer information for charging and service."]);
    bp("leads", "Battery output lead", [-37.7, 24, 40], "XT60 battery connector", ["The aircraft overview identifies an XT60 battery connection.", "Confirm connector polarity and cable condition before connecting the pack."]);
    bp("paper", "Pack insulation", [36, 36, zc(4)], "Battery pack protective wrap", ["Inspect the outer pack wrap for cuts, swelling or exposed conductors.", "Battery internal construction is not shown in the supplied aircraft manual."]);
    part(straps, {
      key: "straps",
      name: "Battery straps \xD72",
      cat: "hw",
      sys: ["power"],
      level: 1,
      anchor: [25, 49, 25],
      short: "Two battery straps · illustrative",
      lines: ["The aircraft overview identifies battery straps.", "Exact strap material, width and fastening specification are not listed in the supplied manual."]
    });
    const stack = N("stack");
    stack.pos = [0, D.yMidTop, D.stackZ];
    drone2.add(stack);
    const esc3 = buildESC();
    esc3.pos = [0, 3.2, 0];
    stack.add(esc3);
    ctx2.esc = esc3;
    const fc = buildFC();
    fc.pos = [0, 3.2 + 13.4, 0];
    stack.add(fc);
    ctx2.fc = fc;
    const gb = new Batch(), eb = new Batch(), fb = new Batch();
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const X = sx * 15.25, Z = sz * 15.25;
      gb.add(MAT.screwBlack, screwM3(30, "socket"), [X, -3, Z], [Math.PI, 0, 0]);
      gb.add(MAT.rubber, cg("oring", () => G2.torus(2.6, 0.75, 20, 8)), [X, 0.75, Z]);
      const grom = (h2) => G2.lathe([[1.6, 0], [3.2, 0], [3.2, h2 * 0.4], [2, h2 * 0.4], [2, h2 * 0.6], [3.2, h2 * 0.6], [3.2, h2], [1.6, h2]], 18, { crease: 50 });
      eb.add(MAT.rubber, cg("gromE", () => grom(8.1)), [X, 0.8 - 8.1 * 0.5, Z]);
      fb.add(MAT.rubber, cg("gromF", () => grom(8)), [X, 0.8 - 4, Z]);
      fb.add(MAT.nylonWhite, nylonNutM3(), [X, 0.8 + 4, Z], [0, 0.4, 0]);
    }
    for (const nd of gb.nodes("stackHW")) stack.add(nd);
    for (const nd of eb.nodes("escGrommets")) {
      nd.ud.sys = ["fasteners", "motors", "control"];
      esc3.add(nd);
    }
    for (const nd of fb.nodes("fcGrommets")) {
      nd.ud.sys = ["fasteners", "control"];
      fc.add(nd);
    }
    const au = buildVTX();
    au.pos = [0, D.yMidTop + 6, 39];
    drone2.add(au);
    ctx2.au = au;
    {
      const ab = new Batch();
      for (const x of [-10, 10]) for (const z of [-10, 10]) {
        ab.add(MAT.nylonWhite, cg("spacer6", () => G2.tubeCyl(2, 1.1, 6, 6)), [x, D.yMidTop + 3, 39 + z]);
        ab.add(MAT.screwBlack, screwM3(14, "button", 2), [x, D.yMid, 39 + z], [Math.PI, 0, 0]);
        ab.add(MAT.nylonWhite, cg("m2nut", () => G2.lathe([[1, 0], [2, 0], [2, 1.6], [1, 1.6]], 6, { crease: 20 })), [x, D.yMidTop + 6 + 1.2, 39 + z]);
      }
      for (const nd of ab.nodes("auHW")) {
        nd.ud.sys = ["fasteners", "video", "mounts"];
        drone2.add(nd);
      }
    }
    const cam2 = buildCamera();
    cam2.pos = [0, 31, -144];
    cam2.rot = [0.42, 0, 0];
    drone2.add(cam2);
    ctx2.cam = cam2;
    const noseHardware = new Batch();
    for (const side of [-1, 1]) {
      const x = side * 23;
      noseHardware.add(MAT.standoff, G2.cyl(3.2, 31, 20), [x, 25, -145]);
      for (const y of [9, 41]) noseHardware.add(MAT.tpu, G2.cyl(5.6, 8, 20), [x, y, -145]);
      noseHardware.add(MAT.screwBlack, screwM3(6), [x, 48, -145]);
    }
    for (const node of noseHardware.nodes("cameraGuardPosts")) frame.add(node);
    {
      const cb = new Batch();
      for (const sx of [-1, 1]) for (const [dy, dz] of [[0, 0], [-6.5, 5.5]]) {
        const c = Math.cos(0.42), s = Math.sin(0.42);
        cb.add(MAT.screwBlack, screwM3(4, "button", 2), [sx * 12, 31 + dy * c - dz * s, cam2.pos[2] + dy * s + dz * c], [0, 0, -sx * Math.PI / 2]);
      }
      for (const nd of cb.nodes("camHW")) {
        nd.ud.sys = ["fasteners", "video", "mounts"];
        drone2.add(nd);
      }
    }
    const antL = buildControlAntenna(166);
    const antR = buildControlAntenna(465);
    const antV = buildVideoAntenna();
    antL.pos = [0, 4, -173];
    antR.pos = [0, 4, 173];
    antV.pos = [0, 4, 155];
    antV.rot = [0.42, 0, 0];
    for (const antenna of [antL, antR]) {
      const clamp = N("antennaBracket", G2.rbox(23, 9, 26, 2, 4), MAT.tpu);
      antenna.add(clamp);
    }
    drone2.add(antL, antR);
    ctx2.antMount.add(antV);
    ctx2.antL = antL; ctx2.antR = antR; ctx2.antV = antV;
    const cap = buildCap();
    cap.pos = [-14, D.yMidTop + 6.5, 1.5];
    cap.rot = [Math.PI / 2, 0, 0];
    drone2.add(cap);
    ctx2.cap = cap;
    const xt = buildXT60Pair();
    xt.pos = [0, D.yTop - 11, 132];
    xt.rot[0] = -Math.PI / 2;
    drone2.add(xt);
    ctx2.xt = xt;
    part(stack, {
      key: "stack",
      name: "Orqa FC 3030 F405 + 60A ESC stack",
      cat: "el",
      sys: ["control", "motors", "power"],
      level: 0,
      anchor: [-24, 18, 0],
      short: "Orqa FC 3030 F405 60A AM32 30\xD730",
      lines: ["Orqa FC 3030 F405 flight controller with a 30x30 60A AM32 ESC", "FC-to-ESC connection uses the 8-pin JST-GH connector described in the FC manual", "Use the supplied silicone gummies to isolate the FC from vibration and shock"]
    });
    part(fc, {
      key: "fc", name: "Flight controller · Orqa FC 3030 F405", cat: "el",
      sys: ["control", "motors", "rc", "video", "nav", "power"], level: 0,
      anchor: [14, 3, -16], short: "STM32F405 · ICM-42688 · 5V 2A BEC",
      lines: ["STM32F405 processor and ICM-42688 IMU; Betaflight and iNav support in the FC manual.", "30.5 × 30.5mm mounting-hole centres, USB-C and locking JST-GH connectors.", "Two switchable camera inputs, standard OSD and 16MByte onboard serial flash memory.", "2S–6S input, 5V 2A BEC, four or eight motor outputs, GPS/Magnetometer connector and SiK radio interface.", "Also includes a payload connector with GHST passthrough, UART and GPIOs, an onboard barometric altimeter and an AC beeper.", "The supplied manual does not include board CAD or a full PCB bill of materials; small component placement in this classroom is illustrative."]
    });
    part(esc3, {
      key: "esc", name: "4-in-1 ESC · 30x30 60A AM32", cat: "el", sys: ["motors", "power"], level: 0,
      anchor: [24, 3, 10], short: "30x30 · 60A · AM32",
      lines: ["The aircraft manual specifies a 30x30 60A ESC running AM32 firmware.", "The FC connects to the ESC through an 8-pin JST-GH interface: GND, VBAT, MOT1–MOT4, TEL and CUR.", "The supplied manuals do not identify ESC MCU, MOSFET count, continuous-current thermal conditions or burst rating."]
    });
    part(au, {
      key: "vtx", name: "Control + video · IRONghost Air Unit DS 5W", cat: "el",
      sys: ["video", "rc", "power"], level: 0, anchor: [0, 11, 0],
      short: "Dual sub-GHz receiver · 5.8GHz analog VTX · 5W",
      lines: ["Integrated control-link receiver and analog video transmitter in a 30.5 × 30.5mm mounting format.", "Two independent sub-GHz radio paths; standard band configuration 915MHz + 433MHz; GHST protocol.", "5.8GHz analog VTX, approximately 5.5–6.0GHz, selectable 25mW / 100mW / 350mW / 1W / 1.5W / 2.5W / 5W.", "Direct battery input 2S–6S (5S–6S highly recommended); use a suitable 5.8GHz antenna and provide airflow.", "Three MMCX antenna connections are shown in the Air Unit manual: two control-radio paths and one VTX path."]
    });
    const vp = (key, name, anchor, short, lines) => point(au, anchor, { key: "vtx." + key, name, parentKey: "vtx", short, lines, sys: ["video"], cat: "el" });
    vp("pwr", "5-pin JST-GH hybrid connector", [14.2, 4.5, -14], "GND · VID · VBAT · S · T", ["The 5W Air Unit uses a 5-pin JST-GH hybrid connector.", "GND, VID, VBAT and S are used in the standard cable; T is not currently used.", "The VBAT pin must receive direct battery voltage; do not substitute FC 5V.", "For Betaflight/iNav, connect S to an FC UART TX pin (TX1 in the documented example)."]);
    vp("mipi", "RF connector block · 3 × MMCX", [0, 3.2, -14.9], "Two control RF paths + one 5.8GHz video path", ["The Air Unit manual specifies robust MMCX connectors for all three radio paths.", "Identify the correct control or video antenna port from the unit markings before use."]);
    vp("ufl", "Three MMCX RF connections", [-1.5, 3.2, 15.2], "MMCX · 2 control + 1 video", ["The Air Unit manual identifies three MMCX connections.", "Connect a suitable antenna to the 5.8GHz VTX output before applying power."]);
    vp("heat", "Air Unit heatsink", [0, 10, -6], "Automatic thermal regulation", ["Provide airflow during high-power operation.", "The Air Unit reduces RF output when its core temperature exceeds 85°C."]);
    vp("bind", "Binding control", [-12, 2.6, -15], "Drone bind control · variant specific", ["The aircraft manual shows an IRONghost Dual Sub-GHz Hybrid bind button on the drone.", "Use the compatible EW controller's binding procedure; the video goggles do not bind to the control link."]);
    part(cam2, {
      key: "cam", name: "Camera · Orqa Justice analog", cat: "el", sys: ["video"], level: 0,
      anchor: [0, 12, -4], short: "1200 TVL · 4:3 / 16:9 switchable",
      lines: ["Orqa Justice analog FPV camera, 1200 TVL.", "Aspect ratio is switchable between 4:3 and 16:9; the manual identifies low-light suitability.", "Remove the camera lens cap before flight."]
    });
    part(antL, { key: "antL", name: "IRONghost control antenna · primary path", cat: "el", sys: ["rc"], level: 1, anchor: [54, 0, 0], short: "Sub-GHz · MMCX", lines: ["Primary sub-GHz control-radio antenna path.", "The aircraft overview labels a 915MHz antenna for the EW variant.", "Keep the antenna clear of carbon, power wiring and propellers."] });
    part(antR, { key: "antR", name: "IRONghost control antenna · secondary path", cat: "el", sys: ["rc"], level: 1, anchor: [201, 0, 0], short: "Sub-GHz · MMCX", lines: ["Secondary / shadow sub-GHz control-radio antenna path.", "The aircraft overview labels a 433MHz antenna for the EW variant.", "Keep the antenna clear of carbon, power wiring and propellers."] });
    part(ctx2.antV, { key: "antV", name: "IRONghost video antenna · 5.8GHz", cat: "el", sys: ["video"], level: 1, anchor: [0, 59, 0], short: "5.8GHz · MMCX", lines: ["Dedicated antenna path for the integrated 5.8GHz analog VTX.", "Always connect a suitable 5.8GHz antenna before powering the Air Unit."] });
    part(cap, {
      key: "cap",
      name: "Optional input capacitor · illustrative, not confirmed fitted",
      cat: "el",
      sys: ["power"],
      level: 1,
      anchor: [0, 10, 0],
      short: "Optional component · not listed in aircraft manual",
      lines: ["The supplied aircraft and FC manuals do not state that this capacitor is fitted as standard.", "It is shown as an optional generic filtering example only.", "Do not use the 3D view as a solder-pad reference; confirm the actual ESC board revision and polarity markings."]
    });
    part(xt, {
      key: "xt60", name: "Battery connector · XT60", cat: "el", sys: ["power", "motors"], level: 1,
      anchor: [0, 6, 10], short: "Battery interface · XT60",
      lines: ["The aircraft overview identifies one XT60 battery connection.", "Inspect the connector housing and contacts for damage, looseness or heat discolouration.", "Verify polarity against the actual harness before connecting a battery."]
    });
    const xp = (key, name, anchor, short, lines, an) => point(xt, anchor, { key: "xt60." + key, name, parentKey: "xt60", short, lines, sys: ["power"], cat: "el", anchorNode: an });
    xp("male", "Male side (quad)", [0, 4.5, 11], "Shroud + \xD83.5 mm gold pins", ["Mounted on the 12 AWG pigtail from the ESC battery pads", "Pins sit recessed in the shroud \u2013 hard to short"], xt.ud.male);
    xp("female", "Female side (battery)", [0, 4.5, 3], "Split gold sockets", ["Slides 8.5 mm into the male shroud; sockets are spring-split for contact pressure", "Always on the energy source side"], xt.ud.female);
    xp("cups", "Solder cups", [3.6, 3, -3], "Tin, insert wire, fill, heat-shrink", ["Hold the connector in a spare mate while soldering so the pins stay aligned", "Use a 60 W+ iron; a cold cup joint gets hot under load"], xt.ud.male);
    xp("pol", "Polarity key", [7.9, 0, 6], "Square = + \xB7 angled = \u2212", ["The housing shape makes reverse insertion impossible \u2013 IF the wires were soldered to the right cups"], xt.ud.male);
    part(ctx2.gps, {
      key: "gps", name: "GPS module", cat: "el", sys: ["nav"], level: 0,
      anchor: [0, 8, 0], short: "GPS function · module model not specified",
      lines: ["The aircraft manual lists GPS functionality but does not identify the GPS brand or chipset.", "The FC GPS/Magnetometer connector provides +5V, GND, SCL, SDA, TX3 and RX3.", "Verify the actual module pinout before connection."]
    });
    // RUDRA MR1- 5 is a 5-inch platform. The source scene was authored at 10-inch scale;
    // scale its frame footprint by half, then restore the physical size of key electronics.
    drone2.scl = [0.5, 0.5, 0.5];
    for (const m of MOTORS) {
      const mot = ctx2.motors[m.k];
      mot.scl = [1.3, 1.3, 1.3];
      if (mot.ud && mot.ud.prop) mot.ud.prop.scl = [1 / 1.3, 1 / 1.3, 1 / 1.3];
    }
    ctx2.esc.scl = [2, 2, 2];
    ctx2.fc.scl = [2, 2, 2];
    ctx2.au.scl = [2, 2, 2];
    ctx2.cam.scl = [2, 2, 2];
    ctx2.battery.scl = [0.55328, 0.55328, 0.55328]; // Reapply the 30%-increased battery scale after scene scaling
    return { drone: drone2, ctx: ctx2 };
  }

