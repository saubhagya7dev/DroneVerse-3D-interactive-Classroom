// Exterior reference: Orqa IRONghost Air Unit DS 5W User Manual v1.1,
// cover illustration and component drawing. Geometry is for the classroom.
function buildRudra10AirUnit() {
  const unit = N("rudra10VideoTransmitter");
  const heatSink = M({ color: hex("#383c42"), metal: 0.65, rough: 0.47 });
  const edge = M({ color: hex("#52555a"), metal: 0.55, rough: 0.53 });
  const boardEdge = M({ color: hex("#1d3028"), rough: 0.78 });
  const perimeter = G2.shape.rrect(0, 0, 37.8, 37.8, 3.7, 7);
  const mounts = [-15.25, 15.25].flatMap(x => [-15.25, 15.25].map(z => [x, z]));
  const bores = mounts.map(([x, z]) => G2.shape.circle(x, -z, 1.7, 24));

  function layer(name, height, thickness, material, bevel) {
    const shape = G2.bevelPlate(perimeter, bores, thickness, bevel);
    unit.add(N(name, shape.caps, material).at(0, height, 0),
      N(name + "Edge", shape.sides, name === "airUnitPCB" ? material : edge).at(0, height, 0));
  }

  layer("airUnitBase", 0, 3.2, heatSink, 0.45);
  layer("airUnitPCB", 3.45, 1.25, boardEdge, 0.14);
  layer("airUnitCover", 7.05, 3.05, heatSink, 0.45);
  unit.add(N("airUnitCore", G2.rbox(31.5, 3.9, 31.9, 2.1, 3), MAT.plasticDark).at(0, 5.65, 0));

  // Outer ribs stop short of the mounting ears. The middle ribs leave
  // clearances at the two faces shown in the manufacturer's drawing.
  const fins = [];
  for (const [x, z, length] of [
    [-16.2, 0, 23.4], [-13.8, 0, 23.8], [-11.4, 0, 24.2], [-9, 0.8, 28], [-6.6, 0.8, 28],
    [-4.2, 0.8, 28], [-1.6, -0.5, 33.1], [0.9, -0.5, 33.1], [3.4, 0, 32.4],
    [5.9, -1.7, 28.5], [8.4, -1.7, 28.5], [10.9, -1.7, 27.3], [13.4, 0, 23], [15.9, 0, 22.6]
  ]) fins.push(G2.xf(G2.rbox(1.45, 2.75, length, 0.52, 3), [x, 11.0, z]));
  unit.add(N("airUnitCoolingFins", G2.merge(fins), heatSink));
  const lowerFins = Array.from({ length: 12 }, (_, i) =>
    G2.xf(G2.rbox(1.6, 1.95, 29.6, 0.55, 3), [(i - 5.5) * 2.42, -0.72, 0]));
  unit.add(N("airUnitLowerFins", G2.merge(lowerFins), heatSink));
  for (const [x, z] of mounts) {
    unit.add(N("airUnitMountEar", G2.tubeCyl(2.85, 1.76, 0.54, 24), edge).at(x, 10.25, z));
  }

  function port(name, x, z) {
    const face = Math.sign(z);
    const mount = N(name).at(x, 5.75, z).rx(face * Math.PI / 2);
    mount.add(N("airUnitSocketRim", G2.tubeCyl(1.86, 1.13, 1.7, 24), MAT.steel),
      N("airUnitSocketRecess", G2.cyl(1.06, 0.7, 20), MAT.hole).at(0, -0.34, 0));
    unit.add(mount);
    return mount;
  }

  const controlPorts = [port("airUnitControlSocket", -9.6, 18.55), port("airUnitControlSocket", 3.8, 18.55)];
  const videoPort = port("airUnitVideoSocket", 8.6, -18.55);
  unit.add(N("airUnitHarnessHousing", G2.rbox(10.7, 2.75, 3.4, 0.48, 3), MAT.connWhite).at(10.25, 5.5, 16.8));
  const mark = decal(10.7, 3.7, label(400, 126, [{ t: "IRONghost", s: 75, w: 800, c: "#f0f0f0" },
    { t: "AIR UNIT DS 5W", s: 35, w: 700, c: "#c4c8cf" }]));
  unit.add(mark.at(0, 10.14, -16.65));
  unit.ud = { controlPorts, videoPort };
  return unit;
}
