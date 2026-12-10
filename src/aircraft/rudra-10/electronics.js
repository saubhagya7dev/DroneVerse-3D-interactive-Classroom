// Visible component placement follows the H7 QuadCore and ESC 3030 v2 illustrations.
// Silkscreen, vias and passives fill out the board artwork for close inspection.
const RUDRA10_BOARD_MOUNTS = [-15, 15].flatMap(x => [-15, 15].map(z => [x, z]));

function rudra10CircuitBoard(name, width, depth, thickness, paint, outline) {
  const faces = [0, 1].map(side => {
    const ink = new PCBPainter(width, depth, 28, { mask: "#16191d", seed: 20 + side });
    ink.randomTraces(side ? 60 : 102);
    for (let i = 0; i < 38; i++) ink.via(2 + ink.R() * (width - 4), 2 + ink.R() * (depth - 4), 0.34);
    for (const [x, z] of RUDRA10_BOARD_MOUNTS) ink.ring(width / 2 + x, depth / 2 + z, 6.3, 4.7);
    paint(ink, side);
    return ink;
  });
  const holes = RUDRA10_BOARD_MOUNTS.map(([x, z]) => [width / 2 + x, depth / 2 + z, 4.7]);
  const assembly = N(name);
  assembly.add(board(name + "PCB", width, depth, thickness, holes, ...faces, { outline }));
  const rubber = M({ color: hex("#a74354"), rough: 0.87 });
  const grommet = G2.lathe([[1.55, -0.5], [3.05, -0.5], [3.25, -0.2], [3.25, 0.55],
    [2.35, 0.65], [2.35, thickness - 0.15], [3.25, thickness], [3.25, thickness + 0.45],
    [2.92, thickness + 0.68], [1.55, thickness + 0.68], [1.55, -0.5]], 36, { crease: 40 });
  for (const [x, z] of RUDRA10_BOARD_MOUNTS) {
    assembly.add(N("mountGrommet", grommet, rubber).at(x, 0, z));
  }
  return assembly;
}

function buildRudra10H7() {
  const height = 1.65;
  const fc = rudra10CircuitBoard("rudra10FlightController", 41, 41, height, (p, underside) => {
    const legend = underside ? [["QUADCORE", 20, 28], ["microSD", 28, 28], ["SERVO", 16, 35]] :
      [["H7 QUADCORE", 22, 12], ["ESC", 26, 6.4], ["CAM", 14, 6.4], ["AIR UNIT", 27, 33.7],
        ["BOOT", 35, 29.9], ["USB", 35, 13], ["IMU", 12.8, 25], ["ORQA", 19, 22]];
    for (const [name, x, y] of legend) p.silk(name, x, y, 0.78);
    if (!underside) {
      p.silkRect(25.1, 25.3, 12, 11.6);
      p.silkRect(12.8, 20.1, 5.1, 5.4);
      p.silkLine([[19.5, 4], [20.5, 2], [21.5, 4], [19.5, 4]]);
    }
    for (const [x, y] of [[8, 14], [14, 30], [19, 8], [25, 8], [34, 20], [33, 31], [9, 26]]) {
      p.pad(x, y, 0.7, 0.7, { round: true });
    }
  });
  const topChips = [
    ["STM32H743", 5, 5, 10.8, 10.8, 1.2, { type: "qfp", pitch: 0.5, nx: 19, nz: 19,
      mark: [{ t: "STM32H743", s: 0.88, w: 700 }, { t: "CORTEX-M7", s: 0.66 }] }],
    ["ICM42688", -7.8, 4.6, 2.5, 3, 0.85, { type: "lga", nside: 4, mark: [{ t: "42688", s: 0.5 }] }],
    ["videoProcessor", -7.1, -4.2, 5, 5.4, 1.1, { type: "qfn", nside: 8 }],
    ["memoryPackage", 6.3, -7.8, 5, 3.7, 0.86, { type: "soic", pitch: 0.64 }],
    ["powerRegulator", -3.1, -10.6, 3.1, 3.1, 0.8, { type: "qfn", nside: 5 }],
    ["interfaceController", 13, 2.6, 2.2, 3, 0.7, { type: "soic", pitch: 0.48 }]
  ];
  for (const [name, x, z, w, d, h, options] of topChips) {
    fc.add(ic(name, w, d, h, options).at(x, height, z));
  }

  const passives = new Batch();
  const rows = [[-10, 12, 6, 1.6, 0], [-12, -1, 5, 0, 1.65], [-10, -10, 6, 1.65, 0],
    [0, -12, 7, 1.5, 0], [12.4, -8, 6, 0, 1.65], [12.6, 7, 4, 0, 1.55], [0, 12.6, 6, 1.46, 0],
    [-4.4, 0.3, 4, 0, 1.45], [-5.8, 8, 3, 1.6, 0], [5, -3, 4, 1.5, 0]];
  for (const [x, z, count, dx, dz] of rows) {
    for (let i = 0; i < count; i++) {
      addSMD(passives, i % 3 ? "cap" : "res", i % 4 ? "0402" : "0603", x + i * dx, z + i * dz, height, dx ? Math.PI / 2 : 0);
    }
  }
  fc.add(...passives.nodes("surfaceMountTerminations"));
  const inductor = M({ color: hex("#515355"), rough: 0.77 });
  fc.add(N("shieldedInductor", G2.rbox(5, 2.25, 4.8, 0.52, 3), inductor).at(-7.5, height + 1.13, -12),
    N("shieldedInductor", G2.rbox(4.2, 1.9, 3.5, 0.42, 3), inductor).at(-5.1, height + 0.95, 11),
    N("oscillatorCan", G2.rbox(2.6, 0.65, 1.8, 0.22, 3), MAT.steel).at(0.2, height + 0.33, -1.8));
  for (const [name, x, z, positions, angle] of [
    ["cameraHousing", -6.6, -17.2, 6, 0], ["escHousing", 5.6, -17.2, 8, 0],
    ["mfcHousing", -6.5, 17.1, 7, Math.PI], ["vtxHousing", 6.9, 17.1, 6, Math.PI],
    ["navigationHousing", -17.4, -7.3, 5, Math.PI / 2], ["peripheralHousing", -17.4, 1, 6, Math.PI / 2],
    ["canHousing", -17.4, 9, 4, Math.PI / 2], ["telemetryHousing", 17.5, 12, 4, -Math.PI / 2]
  ]) {
    fc.add(plugHousing(name, positions, 1.17, 2.72, 4.1, MAT.connWhite, { ramp: true, key: true })
      .at(x, height + 1.3, z).ry(angle));
  }
  fc.add(N("usbCShell", G2.rbox(7.5, 2.8, 9, 0.8, 4), MAT.steel).at(17.2, height + 1.38, -2.3),
    N("usbCOpening", G2.rbox(0.4, 1.65, 7.35, 0.26, 3), MAT.hole).at(21.02, height + 1.38, -2.3),
    N("usbCTongue", G2.rbox(0.52, 0.42, 6.4, 0.12, 3), MAT.plasticDark).at(21.09, height + 1.38, -2.3),
    N("bootButton", G2.rbox(3.6, 1.45, 3.3, 0.35, 3), MAT.steel).at(16.2, height + 0.73, 6.2),
    N("bootActuator", G2.cyl(0.83, 0.48, 18), MAT.ic).at(16.2, height + 1.63, 6.2),
    N("microSDHolder", G2.rbox(10.8, 1.65, 13, 0.6, 3), MAT.steel).at(-13.2, -0.86, 0),
    N("microSDOpening", G2.box(0.35, 0.66, 9.9), MAT.hole).at(-18.63, -0.86, 0),
    N("microSDCard", G2.rbox(8.7, 0.43, 10, 0.15, 3), MAT.plasticDark).at(-14.2, -0.88, 0),
    plugHousing("servoHousing", 4, 1.17, 2.45, 4.1, MAT.connWhite, { ramp: true })
      .at(4, -1.23, 17.1).rx(Math.PI),
    ic("lowerPowerIC", 4.4, 4.5, 0.87, { type: "qfn", nside: 6 }).at(5.3, 0, -10).rx(Math.PI));
  const sdDetail = new Batch();
  for (let i = 0; i < 8; i++) sdDetail.add(MAT.goldPin, G2.box(1.35, 0.16, 0.55), [-8.3, 0.15, (3.5 - i) * 1.1]);
  for (const [x, z, count] of [[-1, -12, 6], [-6, -7, 4], [2, -2, 5], [4, 8, 5], [10, 11, 4]]) {
    for (let i = 0; i < count; i++) addSMD(sdDetail, i % 2 ? "res" : "cap", "0402", x + i * 1.17, -z, 0);
  }
  fc.add(...sdDetail.nodes("lowerPassives").map(node => node.rx(Math.PI)));
  return fc;
}

function buildRudra10ESC() {
  const height = 1.85;
  const edgePositions = [-16, -9.6, -3.2, 3.2, 9.6, 16];
  const sideNotches = centers => centers.flatMap(z => Array.from({ length: 7 }, (_, i) => {
    const angle = i * Math.PI / 6;
    return [22 - Math.sin(angle) * 1.03, z - Math.cos(angle) * 1.03];
  }));
  const edge = [[21, -21.5], [22, -20], ...sideNotches([-12.8, -6.4, 0, 6.4, 12.8]),
    [22, 20], [21, 21.5]];
  const outline = [...edge, ...edge.slice().reverse().map(([x, z]) => [-x, z])]
    .map(([x, z]) => [x + 22, -z - 21.5]);
  const esc = rudra10CircuitBoard("rudra10ESC", 44, 43, height, (p, underside) => {
    p.silk("ESC 3030 V2", 22, underside ? 23.5 : 8.5, 1.34);
    p.silk("ORQA", 22, underside ? 20 : 32, 1);
    for (const side of [-1, 1]) {
      const x = 22 + side * 20.3;
      for (const z of edgePositions) {
        const y = 21.5 + z;
        p.pad(x, y, 3, 3.3);
        for (const du of [-0.61, 0, 0.61]) for (const dv of [-0.83, 0, 0.83]) p.via(x + du, y + dv, 0.31);
      }
    }
    for (const [i, z] of edgePositions.entries()) {
      p.silk(String(1 + Math.floor(i / 3)), i < 3 ? 4.2 : 39.8, z + 21.5, 0.75);
    }
  }, outline);
  const aluminium = M({ color: hex("#343a42"), metal: 0.69, rough: 0.44 });
  const finEdge = M({ color: hex("#4a515b"), metal: 0.64, rough: 0.49 });
  const contact = M({ color: hex("#c79f58"), metal: 0.67, rough: 0.4 });
  const sink = N("escHeatSink").at(0, 3.2, 0);
  const body = G2.bevelPlate(G2.shape.rrect(0, 0, 38.8, 39, 1.3, 4),
    RUDRA10_BOARD_MOUNTS.map(([x, z]) => G2.shape.circle(x, -z, 3.9, 24)), 1.45, 0.28);
  sink.add(N("heatSinkBase", body.caps, aluminium), N("heatSinkRim", body.sides, finEdge));
  const fins = new Batch();
  for (let i = -5; i <= 5; i++) {
    const x = i * 3.14;
    const spans = Math.abs(i) >= 4 ? [[0, 21], [-17.1, 2.8], [17.1, 2.8]] : [[0, 37]];
    for (const [z, length] of spans) fins.add(aluminium, G2.rbox(1.75, 3.25, length, 0.32, 3), [x, 2.95, z]);
  }
  sink.add(...fins.nodes("heatSinkFins"));
  esc.add(sink);
  for (const side of [-1, 1]) for (const z of edgePositions) {
    esc.add(N("edgeContact", G2.rbox(3.2, 0.4, 3.32, 0.31, 3), contact).at(side * 20.4, height + 0.12, z),
      N("platedCastellation", G2.rbox(0.25, height, 3.1, 0.11, 3), contact).at(side * 21.99, height / 2, z));
  }
  for (const x of [-6.5, 6.5]) {
    esc.add(N("powerContact", G2.rbox(7, 0.52, 4, 0.45, 3), contact).at(x, height + 0.15, 19.7));
  }
  esc.add(plugHousing("escLockingHousing", 8, 1.17, 2.85, 4.1, MAT.connWhite, { ramp: true })
    .at(0, height + 1.38, -19.3));
  const stages = new Batch();
  for (const x of [-6, 6]) for (const z of [-12, -4, 4, 12]) {
    esc.add(ic("powerStage", 5.2, 5.2, 1.1, { type: "qfn", nside: 7 }).at(x, height, z).ry(Math.PI / 4));
    esc.add(ic("gateDriver", 3.2, 4.4, 0.82, { type: "soic", pitch: 0.55 }).at(x, -0.01, z).rx(Math.PI));
    for (let i = 0; i < 4; i++) addSMD(stages, i % 2 ? "cap" : "res", "0402", x * 1.75, z + (i - 1.5) * 1.2, height);
  }
  esc.add(...stages.nodes("escSurfaceMount"));
  return esc;
}

function buildRudra10Battery() {
  const pack = N("rudra10Battery");
  const { width, height, length } = RUDRA10_BATTERY;
  const wrap = M({ color: hex("#2b2e30"), rough: 0.85 });
  const endCap = M({ color: hex("#1d2124"), rough: 0.92 });
  pack.add(N("packSleeve", G2.rbox(width, height, length, 4.1, 6), wrap));
  for (const side of [-1, 1]) {
    pack.add(N("packEndWrap", G2.rbox(width - 1, height - 1, 3, 3, 5), endCap).at(0, 0, side * (length / 2 - 1.42)));
  }
  pack.add(decal(25.9, 17.5, label(384, 256, [
    { t: "Li-ion", s: 75, w: 800, c: "#f0ede2" }
  ])).at(0, height / 2 + 0.05, -5));
  return pack;
}
