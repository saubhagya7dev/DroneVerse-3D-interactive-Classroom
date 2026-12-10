// Exterior display model. The manual gives the 465 mm motor diagonal and
// 10-inch propeller diameter. Other contours are reconstructed visually.
function buildRudra10Aircraft() {
  const aircraft = N("rudra10Aircraft");
  const shell = M({ color: hex("#25292e"), rough: 0.77 });
  const shellInset = M({ color: hex("#171a1e"), rough: 0.82 });
  const shellEdge = M({ color: hex("#363c44"), rough: 0.64 });
  const carbon = M({ ...MAT.carbon, color: [0.64, 0.67, 0.71], clear: 0.05, envI: 0.72 });
  const motorOffset = 465 / Math.sqrt(8);

  function mesh(parent, name, geometry, material, position = [0, 0, 0]) {
    const node = N(name, geometry, material).at(...position);
    parent.add(node);
    return node;
  }

  function panel(parent, name, outline, y, thickness, material, edge = material, holes = []) {
    const geometry = G2.bevelPlate(outline, holes, thickness, Math.min(thickness * 0.18, 1), { uvs: 1 / 16 });
    const group = N(name).at(0, y, 0);
    mesh(group, "face", geometry.caps, material);
    mesh(group, "edge", geometry.sides, edge);
    parent.add(group);
  }

  const frameOutline = [[-25, 95], [-44, 88], [-63, 79], [-80, 83], [-102, 70], [-106, 54],
    [-83, 34], [-60, 26], [-44, 11], [-40, -21], [-47, -45], [-76, -59], [-95, -65],
    [-101, -83], [-91, -97], [-75, -97], [-50, -81], [-25, -76], [-16, -86],
    [16, -86], [25, -76], [50, -81], [75, -97], [91, -97], [101, -83], [95, -65],
    [76, -59], [47, -45], [40, -21], [44, 11], [60, 26], [83, 34], [106, 54],
    [102, 70], [80, 83], [63, 79], [44, 88], [25, 95]];
  const plateSlots = [-19, 24].flatMap(z => [-32, 32].map(x =>
    G2.rrectLoop(5, 23, 2, 3).slice(0, -1).map(([u, v]) => [x + u, z + v])));
  panel(aircraft, "lowerCarbonPlate", frameOutline, 8, 3, carbon, MAT.carbonEdge, plateSlots);
  panel(aircraft, "upperCarbonPlate", frameOutline, 35, 3, carbon, MAT.carbonEdge, plateSlots);
  mesh(aircraft, "enclosedBody", G2.rbox(76, 24, 137, 6, 3), shellInset, [0, 23, 0]);
  mesh(aircraft, "batteryPad", G2.rbox(59, 5, 108, 5, 4), MAT.foam, [0, 40.5, -4]);
  mesh(aircraft, "sideAccessFrame", G2.rbox(2.6, 10, 22, 1.1, 3), shell, [-38, 21, -10]);
  mesh(aircraft, "sideAccessRecess", G2.rbox(1.4, 5.3, 13, 0.65, 3), MAT.hole, [-39.4, 21, -13]);
  mesh(aircraft, "sideAccessRim", G2.rbox(0.8, 0.65, 11, 0.15, 2), MAT.steelDark, [-40, 19, -13]);

  const coverProfile = [[14, 17], [14, 32], [20, 35], [63, 35], [75, 29], [96, 19],
    [106, 18], [109, 13], [105, 10], [65, 10], [54, 11], [20, 11]];
  const coverWindow = [[31, 19], [28, 22], [30, 26], [51, 28], [57, 24], [54, 19]];
  const cover = G2.extrude(coverProfile, [coverWindow], 3, { uvs: 1 / 24 });
  const coverSide = G2.merge([cover.caps, cover.sides]);
  const coverTop = G2.extrude([[71, 35], [78, 30], [93, 22], [106, 19], [106, 16],
    [92, 18], [77, 25], [71, 30]], [], 23);
  const coverNose = G2.merge([coverTop.caps, coverTop.sides]);
  const bolt = screwM3(4, "button");
  const motorBell = G2.lathe([[16.5, 1], [17.4, 1], [18.1, 2.5], [18.1, 21],
    [17.1, 23.5], [15.9, 23.5], [16.5, 1]], 48, { crease: 38 });
  const motorBase = G2.lathe([[0, 0], [15.7, 0], [17.2, 1], [17.2, 3], [11, 4.5], [0, 4.5]], 40, { crease: 35 });
  const motorSpokes = G2.merge([0, 1, 2].map(k => {
    const spoke = G2.rbox(12.5, 2.8, 4.6, 0.9, 3);
    G2.xf(spoke, [10.5, 21, 0]);
    return G2.xf(spoke, [0, 0, 0], [0, k * Math.PI * 2 / 3, 0]);
  }));
  const motorCoils = G2.merge(Array.from({ length: 12 }, (_, k) => {
    const angle = k * Math.PI / 6;
    return G2.lathe([[10, 18.8], [10, 11], [15, 11], [15, 18.8], [10, 18.8]], 7,
      { a0: angle - 0.165, a1: angle + 0.165, crease: 28 });
  }));
  const propHub = G2.lathe([[0, 0], [9, 0], [9, 5.2], [7.5, 6.7], [0, 6.7]], 36, { crease: 28 });
  const propellers = [-1, 1].map(hand => {
    const blade = bladeGeo(hand);
    G2.xf(blade, [0, 3.5, 0], [0, 0, 0], [1, 1.1, 1.45]);
    return G2.merge([propHub, blade, G2.xf(G2.clone(blade), [0, 0, 0], [0, Math.PI, 0])]);
  });
  const darkProp = M({ color: hex("#1a1c21"), rough: 0.51, clear: 0.025, envI: 0.63 });
  const motorCap = G2.cyl(5.2, 4, 6);
  const shaftTip = G2.cyl(2.2, 2.2, 18);

  for (const side of [-1, 1]) {
    for (const end of [-1, 1]) {
      const rootX = side * 34, rootZ = end * 48;
      const dx = side * motorOffset - rootX, dz = end * motorOffset - rootZ;
      const length = Math.hypot(dx, dz);
      const arm = N("carbonArm").at(rootX, 0, rootZ).ry(-Math.atan2(dz, dx));
      aircraft.add(arm);
      const armOutline = [[-12, -15], [40, -15], [78, -11], [length - 22, -10],
        [length - 13, -17], [length + 8, -17], [length + 16, -10], [length + 16, 10],
        [length + 8, 17], [length - 13, 17], [length - 22, 10], [78, 11], [40, 15], [-12, 15]];
      panel(arm, "armLaminate", armOutline, 8, 7, carbon, MAT.carbonEdge);
      mesh(arm, "motorFoot", G2.rbox(30, 8, 28, 5, 3), shell, [length, 4, 0]);
      mesh(arm, "shroudBeam", G2.rbox(67, 13, 24, 3, 3), shellInset, [49, 18, 0]);
      for (const z of [-17, 14]) mesh(arm, "moldedShroud", coverSide, shell, [0, 0, z]);
      mesh(arm, "moldedShroudCap", coverNose, shell, [0, 0, -11.5]);
      panel(arm, "shroudTop", [[23, -15], [62, -15], [73, -11], [73, 11], [62, 15], [23, 15]],
        34.5, 2.8, carbon, MAT.carbonEdge);
      const bevel = G2.tube([[69, 33, 12], [78, 27.5, 11], [91, 21.2, 10], [102, 19, 10]], 1.4, 6);
      mesh(arm, "shroudTaper", bevel, shellEdge);
      const otherBevel = G2.clone(bevel);
      G2.xf(otherBevel, [0, 0, 0], [0, 0, 0], [1, 1, -1]);
      G2.fixWinding(otherBevel);
      mesh(arm, "shroudTaper", otherBevel, shellEdge);
      const leads = [-4, 0, 4].map(z => G2.tube([[102, 17, z], [length - 28, 16.7, z], [length - 14, 18, z]], 1.1, 6));
      mesh(arm, "armLeadDetail", G2.merge(leads), MAT.strap);
      for (const [x, z] of [[30, -9], [30, 9], [62, 0]]) {
        mesh(arm, "plateScrew", bolt, MAT.screwBlack, [x, 37.3, z]);
      }

      const motor = N("rudra10Motor").at(side * motorOffset, 15, end * motorOffset);
      aircraft.add(motor);
      mesh(motor, "motorBase", motorBase, MAT.motorBase);
      mesh(motor, "motorBell", motorBell, shell);
      mesh(motor, "copperWindings", motorCoils, MAT.copperEnamel);
      mesh(motor, "bellSpokes", motorSpokes, shell);
      mesh(motor, "propSeat", G2.cyl(8.2, 4, 32), shellInset, [0, 23.7, 0]);
      const index = side === end ? 0 : 1;
      mesh(motor, "twoBladePropeller", propellers[index], darkProp, [0, 25.2, 0])
        .ry(index === 0 ? 0.28 : 1.83);
      mesh(motor, "propNut", motorCap, MAT.propNut, [0, 33.4, 0]).ry(Math.PI / 6);
      mesh(motor, "shaftTip", shaftTip, MAT.steel, [0, 35.6, 0]);
    }
  }

  for (const z of [-66, 54]) {
    for (const x of [-27, 27]) mesh(aircraft, "plateScrew", bolt, MAT.screwBlack, [x, 38, z]);
  }

  // The reference shows both woven straps looped over the empty battery pad.
  const strapStripe = M({ color: hex("#454850"), rough: 0.88 });
  for (const z of [-29, 24]) {
    const profile = [[0, 30], [-31, 32], [-40, 51], [-42, 73], [-32, 87], [0, 93],
      [28, 85], [38, 65], [39, 43], [29, 32], [0, 30]];
    const path = G2.catmull(profile.map(([x, y]) => [x, y, z]), 5);
    mesh(aircraft, "wovenBatteryStrap", G2.tube(path, 0, 0, { flat: [21, 2.3], caps: false }), MAT.strap);
    const stripes = [-8, -5.5, -3, 0, 3, 5.5, 8].map(offset => {
      const thread = profile.slice(1, 9).map(([x, y]) => [x * 1.032, 59 + (y - 59) * 1.047, z + offset]);
      return G2.tube(G2.catmull(thread, 5), 0.43, 5);
    });
    mesh(aircraft, "strapWeave", G2.merge(stripes), strapStripe);
    mesh(aircraft, "strapClosure", G2.tube(G2.catmull([[25, 88, z], [35, 80, z], [41, 66, z], [41, 53, z]], 5),
      0, 0, { flat: [22, 2.6] }), MAT.foam);
    mesh(aircraft, "strapBuckle", G2.tube([[-29, 89, z - 11], [-23, 94, z - 11], [-18, 96, z - 8],
      [-18, 96, z + 8], [-23, 94, z + 11], [-29, 89, z + 11]], 1.2, 8), MAT.steel);
  }

  const nose = N("cameraAssembly").at(0, 25, -88);
  aircraft.add(nose);
  const camera = buildCamera().at(0, 0, 0).rx(-0.12);
  nose.add(camera);
  const cameraGuard = G2.extrude([[8, -10], [14, -13], [23, -8], [26, 5], [22, 10], [13, 11], [9, 7]],
    [G2.shape.circle(18, 1.5, 2.3, 18)], 19);
  const guard = G2.merge([cameraGuard.caps, cameraGuard.sides]);
  mesh(nose, "cameraCheek", guard, shell, [0, 0, -9]);
  const leftGuard = G2.xf(G2.clone(guard), [0, 0, 0], [0, 0, 0], [-1, 1, 1]);
  G2.fixWinding(leftGuard);
  mesh(nose, "cameraCheek", leftGuard, shell, [0, 0, -9]);

  const gps = N("gpsCover").at(0, 0, -76);
  aircraft.add(gps);
  panel(gps, "facetedCap", [[-13, 23], [-20, 13], [-20, -13], [-15, -21], [-8, -25],
    [8, -25], [15, -21], [20, -13], [20, 13], [13, 23]], 37, 8, shell, shellEdge);
  panel(gps, "raisedFace", [[-8, 18], [-13, 10], [-12, -7], [-8, -12], [8, -12],
    [12, -7], [13, 10], [8, 18]], 45, 1.1, shellInset, shellEdge);
  const vents = [];
  for (const x of [-4, 0, 4]) for (const z of [0, 3, 6]) {
    vents.push(G2.xf(G2.cyl(0.65, 0.35, 10), [x, 45.8, z]));
  }
  mesh(gps, "coverVents", G2.merge(vents), MAT.hole);
  for (const x of [-15, 15]) mesh(gps, "coverFastener", bolt, MAT.screwBlack, [x, 45, 10]);

  const mountGeometry = G2.cyl(6, 5, 26);
  const antennaClip = G2.rbox(7, 13, 6.2, 1.3, 3);
  const mastMaterial = M({ color: hex("#292d32"), rough: 0.73 });
  const mountColors = [M({ color: hex("#396a93"), rough: 0.55 }), M({ color: hex("#3f6b56"), rough: 0.55 })];
  const cable = (parent, name, points, radius, material) =>
    mesh(parent, name, G2.tube(G2.catmull(points, 5), radius, 10), material);
  for (const [index, x, top, forkHeight] of [[0, 53, 238, 141], [1, -53, 194, 123]]) {
    const receiver = N("receiverAntenna").at(x, 38, -60);
    aircraft.add(receiver);
    const offset = x > 0 ? 18 : -18;
    mesh(receiver, "mountMarker", G2.cyl(7, 1, 28), mountColors[index]);
    mesh(receiver, "threadedBase", mountGeometry, MAT.aluBlack, [0, 3.5, 0]);
    cable(receiver, "antennaSupport", [[0, 6, 0], [0, forkHeight - 40, 0], [1, forkHeight - 25, 0],
      [offset * 0.45, forkHeight - 9, 0], [offset, forkHeight, 0]], 2.45, mastMaterial);
    mesh(receiver, "antennaSaddle", antennaClip, shellEdge, [offset, forkHeight, 0]);
    cable(receiver, "verticalWhip", [[offset, 29, 0], [offset, forkHeight, 0], [offset, top, 0]], 1.28, mastMaterial);
    mesh(receiver, "whipTip", G2.rbox(3.9, 9, 3.9, 1.25, 3), shell, [offset, top - 2, 0]);
  }

  const videoAntenna = N("rearVideoAntenna").at(0, 41, 83).rx(0.46);
  aircraft.add(videoAntenna);
  mesh(videoAntenna, "hinge", G2.cyl(9, 9, 36), shell).rz(Math.PI / 2);
  mesh(videoAntenna, "goldCollar", G2.cyl(4.2, 4, 30), MAT.gold, [0, 7, 0]);
  mesh(videoAntenna, "connectorGrip", mountGeometry, shell, [0, 10, 0]);
  cable(videoAntenna, "rearMast", [[0, 12, 0], [0, 44, 0], [0, 112, 0], [0, 148, 0]], 1.85, mastMaterial);
  mesh(videoAntenna, "antennaNeck", G2.lathe([[2, 0], [6.6, 10], [0, 10]], 32), shell, [0, 144, 0]);
  mesh(videoAntenna, "roundedAntennaCap", G2.rbox(26, 16, 24, 6, 5), shell, [0, 158, 0]);

  const powerPanel = N("rearPowerPanel").at(0, 38, 59);
  aircraft.add(powerPanel);
  mesh(powerPanel, "socketMount", G2.rbox(56, 6, 17, 3, 3), shellInset, [0, 2, 0]);
  for (const [x, width] of [[0, 19], [-19, 13], [19, 13]]) {
    const outline = G2.rrectLoop(width, 11, 1.5, 3).slice(0, -1).map(([u, v]) => [u + x, v]);
    const pocket = G2.rrectLoop(width - 3, 8, 1.3, 3).slice(0, -1).map(([u, v]) => [u + x, v]);
    panel(powerPanel, "yellowSocket", outline, 5, 3.5, MAT.xt60, MAT.xt60, [pocket]);
    for (const contact of [-3.2, 3.2]) {
      mesh(powerPanel, "recessedContact", G2.tubeCyl(1.55, 0.81, 1.6, 20), MAT.goldPin, [x + contact, 6.3, 0]);
    }
  }
  return aircraft;
}
