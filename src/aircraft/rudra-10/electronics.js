// Board appearance follows the H7 QuadCore v1.1 and ESC 3030 v2 v1.3 drawings.
const RUDRA10_BOARD_MOUNTS = [-15, 15].flatMap(x => [-15, 15].map(z => [x, z]));

function rudra10CircuitBoard(name, width, depth, thickness) {
  const assembly = N(name);
  const outline = G2.shape.rrect(0, 0, width, depth, 2.7, 5);
  const holes = RUDRA10_BOARD_MOUNTS.map(([x, z]) => G2.shape.circle(x, -z, 2.35, 24));
  const board = G2.bevelPlate(outline, holes, thickness, 0.18);
  const solderMask = M({ color: hex("#24272a"), rough: 0.76 });
  const boardEdge = M({ color: hex("#504640"), rough: 0.83 });
  const rubber = M({ color: hex("#9c3b4d"), rough: 0.87 });
  assembly.add(N("solderMask", board.caps, solderMask), N("boardEdge", board.sides, boardEdge));
  for (const [x, z] of RUDRA10_BOARD_MOUNTS) {
    assembly.add(N("mountGrommet", G2.tubeCyl(3.25, 1.55, 3.05, 24), rubber).at(x, 0.25, z));
  }
  return assembly;
}

function buildRudra10H7() {
  const fc = rudra10CircuitBoard("rudra10FlightController", 41, 41, 1.65);
  const chip = M({ color: hex("#181a1e"), rough: 0.72 });
  const ceramic = M({ color: hex("#87785d"), rough: 0.75 });
  for (const [x, z, w, d] of [[5, 5, 10.8, 10.8], [-7, -5, 5, 5], [-8, 7, 4, 4], [5, -8, 5, 4], [11, -4, 3, 3]]) {
    fc.add(N("integratedCircuit", G2.rbox(w, 1.05, d, 0.24, 3), chip).at(x, 1.36, z));
  }
  const passives = [];
  for (const [x, z, count, dx, dz] of [[-10, 13, 6, 1.6, 0], [0, -10, 7, 1.6, 0], [-12, -3, 5, 0, 1.7],
    [11, -1, 6, 0, 1.65], [-5, 1, 4, 1.6, 0], [0, 13, 5, 1.45, 0]]) {
    for (let i = 0; i < count; i++) {
      passives.push(G2.xf(G2.box(0.9, 0.46, 1.3), [x + dx * i, 1.06, z + dz * i]));
    }
  }
  fc.add(N("surfaceMountPassives", G2.merge(passives), ceramic));
  for (const [x, z, w, angle] of [[-6.6, -17.2, 9, 0], [5.6, -17.2, 11.5, 0], [-6.5, 17.1, 10.6, 0],
    [6.9, 17.1, 10, 0], [-17.4, -7, 5.5, Math.PI / 2], [-17.4, 1, 7, Math.PI / 2], [-17.4, 8.2, 4.4, Math.PI / 2]]) {
    const socket = N("lockingConnector").at(x, 2.35, z).ry(angle);
    socket.add(N("connectorHousing", G2.rbox(w, 3, 4, 0.4, 3), MAT.connWhite),
      N("connectorMouth", G2.rbox(w - 1.2, 1.05, 0.5, 0.18, 3), MAT.hole).at(0, 0.2, Math.sign(z) * 1.8));
    fc.add(socket);
  }
  fc.add(N("usbCShell", G2.rbox(7.5, 2.8, 9, 0.8, 4), MAT.steel).at(17.2, 2.2, -2.3),
    N("usbCOpening", G2.rbox(0.4, 1.35, 7.2, 0.18, 3), MAT.hole).at(21.02, 2.2, -2.3),
    N("bootButton", G2.rbox(3.6, 1.45, 3.3, 0.35, 3), MAT.steel).at(16.2, 1.58, 6.2),
    N("bootActuator", G2.cyl(0.83, 0.45, 18), chip).at(16.2, 2.46, 6.2),
    N("microSDHolder", G2.rbox(10.8, 1.65, 13, 0.6, 3), MAT.steel).at(-13.2, -1.65, 0),
    N("microSDOpening", G2.box(0.35, 0.66, 9.9), MAT.hole).at(-18.63, -1.65, 0),
    N("lowerConnector", G2.rbox(8, 2.8, 4, 0.4, 3), MAT.connWhite).at(4, -2.2, 16),
    decal(10, 3, label(256, 80, [{ t: "H7 QUADCORE", s: 38, w: 700, c: "#dedbd3" }])).at(-5, 0.87, 10));
  return fc;
}

function buildRudra10ESC() {
  const esc = rudra10CircuitBoard("rudra10ESC", 44, 43, 2.15);
  const aluminium = M({ color: hex("#383b3e"), metal: 0.62, rough: 0.57 });
  const contact = M({ color: hex("#ba9252"), metal: 0.62, rough: 0.52 });
  esc.add(N("heatSinkBase", G2.rbox(23.4, 2.15, 36.4, 0.55, 4), aluminium).at(0, 2.3, 0));
  const fins = [];
  for (let i = -6; i <= 6; i++) {
    fins.push(G2.xf(G2.rbox(1.15, 2.65, 37, 0.36, 3), [i * 1.8, 4.33, 0]));
  }
  esc.add(N("heatSinkFins", G2.merge(fins), aluminium));
  for (const side of [-1, 1]) for (const z of [-10.5, -7, -3.5, 3.5, 7, 10.5]) {
    esc.add(N("edgeContact", G2.rbox(3.6, 0.38, 2.2, 0.32, 3), contact).at(side * 20.1, 1.12, z));
  }
  for (const x of [-6.5, 6.5]) {
    esc.add(N("powerContact", G2.rbox(6.1, 0.5, 3.1, 0.45, 3), contact).at(x, 1.25, 19.7));
  }
  esc.add(N("harnessHousing", G2.rbox(11.2, 2.8, 4, 0.55, 3), MAT.connWhite).at(0, 2.5, -19.3),
    N("harnessRecess", G2.rbox(9, 1.1, 0.85, 0.22, 3), MAT.hole).at(0, 2.5, -21.25));
  for (const x of [-11, -4, 4, 11]) {
    esc.add(N("powerStage", G2.rbox(5.6, 0.85, 7.9, 0.35, 3), MAT.plasticDark).at(x, -1.53, -6.2),
      N("powerStage", G2.rbox(5.6, 0.85, 7.9, 0.35, 3), MAT.plasticDark).at(x, -1.53, 6.2));
  }
  return esc;
}

function buildRudra10Battery() {
  const pack = N("rudra10Battery");
  const { width, height, length } = RUDRA10_BATTERY;
  const wrap = M({ color: hex("#2b2e30"), rough: 0.85 });
  const endCap = M({ color: hex("#1d2124"), rough: 0.92 });
  pack.add(N("packSleeve", G2.rbox(width, height, length, 4.1, 6), wrap));
  for (const side of [-1, 1]) {
    pack.add(N("packEndWrap", G2.rbox(width - 1, height - 1, 3, 3, 5), endCap).at(0, 0, side * (length / 2 - 1.5)));
  }
  pack.add(decal(25.9, 17.5, label(384, 256, [
    { t: "Li-ion", s: 75, w: 800, c: "#f0ede2" }
  ])).at(0, height / 2 + 0.05, -5));
  return pack;
}
