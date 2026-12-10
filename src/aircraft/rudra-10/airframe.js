function rudra10SocketScrew(length, diameter = 3) {
  return cg("rudra10Socket" + diameter + "x" + length, () => {
    const scale = diameter / 3, radius = diameter * 0.49;
    const face = G2.bevelPlate(G2.shape.circle(0, 0, 2.6 * scale, 36),
      [G2.shape.circle(0, 0, 1.13 * scale, 6)], 1.45 * scale, 0.23 * scale);
    const shaft = G2.xf(G2.cyl(radius * 0.82, length, 22), [0, -length / 2, 0]);
    const turns = Math.max(3, Math.round(length / (0.6 * scale)));
    const helix = Array.from({ length: turns * 8 + 1 }, (_, i) => {
      const a = i / 8 * Math.PI * 2;
      return [radius * Math.cos(a), -0.18 - i / (turns * 8) * (length - 0.38), radius * Math.sin(a)];
    });
    return G2.merge([face.caps, face.sides, shaft, G2.tube(helix, 0.15 * scale, 5),
      G2.xf(G2.cyl(1.11 * scale, 0.17, 18), [0, 0.26 * scale, 0])]);
  });
}

const RUDRA10_MOTOR_X = 175;
const RUDRA10_MOTOR_Z = Math.sqrt((465 / 2) ** 2 - RUDRA10_MOTOR_X ** 2);
const RUDRA10_PROP_REST_ANGLE = Math.atan2(RUDRA10_MOTOR_X, RUDRA10_MOTOR_Z);
// Top view with the camera pointing toward -Z. Positive Y rotation is CCW.
const RUDRA10_MOTOR_STATIONS = [
  { number: 1, name: "Rear right", side: 1, end: 1, dir: 1 },
  { number: 2, name: "Front right", side: 1, end: -1, dir: -1 },
  { number: 3, name: "Rear left", side: -1, end: 1, dir: -1 },
  { number: 4, name: "Front left", side: -1, end: -1, dir: 1 }
];
// Outline sampled from the overhead photos with the camera end toward -Z.
// The front shoulders have a straighter edge than the swept rear shoulders.
const RUDRA10_UPPER_HALF = [[0, -122], [20, -122], [24, -118], [27, -112], [31, -109],
  [38, -108], [65, -108], [80, -109], [88, -111], [93, -109], [99, -97], [97, -93],
  [91, -89], [45, -64], [38, -60], [34, -55], [30, -48], [29, -46], [29.4, -44.5],
  [31, -43.5], [33.5, -42.5], [35, -40.5], [35, -16.5], [34, -14.5], [31, -13],
  [29.5, -11.5], [29.5, 5], [30.5, 6.5], [33.5, 8], [35, 10.5], [35, 34],
  [33.8, 36.5], [31, 38], [29.5, 40], [29.5, 43], [33, 51], [38, 57], [45, 62],
  [85, 84], [96, 90], [100, 94], [99, 99], [92, 111], [88, 113], [83, 112],
  [45, 89], [39, 86.5], [34, 86], [0, 86]];
const RUDRA10_BATTERY = {
  width: 74 * 0.7, height: 88 * 0.7, length: 132 * 0.7, deckY: 41, z: -5,
  strapStations: [-29, 22]
};
const RUDRA10_STRAP_SLOT_X = 30.6;

const RUDRA10_UPPER_FASTENERS = [[22, -56], [25, -106], [84, -105], [94, -96], [24, -19], [24, 32],
  [15, 82], [61, 75], [90, 96], [87, 107], [14, -20], [14, 29]];

function rudra10ArmPlan(side, end) {
  const rootX = side * 28, rootZ = end === -1 ? -70 : 68;
  const dx = side * RUDRA10_MOTOR_X - rootX, dz = end * RUDRA10_MOTOR_Z - rootZ;
  const length = Math.hypot(dx, dz);
  const outline = [[-12, -19], [24, -20], [61, -18], [82, -15], [100, -11.5], [length - 25, -9],
    [length - 15, -11], [length - 8, -14], [length + 4, -14], [length + 8, -16],
    [length + 13, -15], [length + 16, -12], [length + 16, -8], [length + 13, -5],
    [length + 12, -2], [length + 12, 2], [length + 13, 5], [length + 16, 8],
    [length + 16, 12], [length + 13, 15], [length + 8, 16], [length + 4, 14],
    [length - 8, 14], [length - 15, 11], [length - 25, 9], [100, 11.5], [82, 15],
    [61, 18], [24, 20], [-12, 19]];
  return { rootX, rootZ, heading: Math.atan2(dz, dx), length, outline };
}

// Exterior display model. The manual gives the 465 mm motor diagonal and
// 10-inch propeller diameter. The planform and exterior contours are reconstructed
// from the top, underside, and oblique photographs.
function buildRudra10Aircraft() {
  const aircraft = N("rudra10Aircraft");
  const shell = M({ color: hex("#25292e"), rough: 0.77 });
  const shellInset = M({ color: hex("#171a1e"), rough: 0.82 });
  const shellEdge = M({ color: hex("#363c44"), rough: 0.64 });
  const carbon = M({ ...MAT.carbon, color: [0.64, 0.67, 0.71], clear: 0.05, envI: 0.72 });
  const motorHalfSpan = RUDRA10_MOTOR_X;
  const motorHalfDepth = RUDRA10_MOTOR_Z;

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

  function outlineFromHalf(half) {
    return [...half, ...half.slice(1, -1).reverse().map(([x, z]) => [-x, z])];
  }

  function slot(x, z, width, length, radius) {
    return G2.rrectLoop(width, length, radius, 5).slice(0, -1).map(([u, v]) => [x + u, z + v]);
  }

  function deck(name, outline, y, thickness, cutouts) {
    const planar = contour => contour.map(([x, z]) => [x, -z]);
    panel(aircraft, name, planar(outline), y, thickness, carbon, MAT.carbonEdge, cutouts.map(planar));
  }

  const upperOutline = outlineFromHalf(RUDRA10_UPPER_HALF);
  const strapStations = RUDRA10_BATTERY.strapStations;
  const strapSlotX = RUDRA10_STRAP_SLOT_X;
  const upperStrapSlots = strapStations.flatMap(z => [-strapSlotX, strapSlotX].map(x => slot(x, z, 2.9, 23, 1.4)));
  const upperCutouts = [...upperStrapSlots];
  for (const side of [-1, 1]) {
    upperCutouts.push(G2.shape.circle(side * 9, 34, 1.45, 20));
    upperCutouts.push(G2.shape.circle(side * 13, -59, 1.55, 20));
  }
  deck("upperCarbonPlate", upperOutline, 35, 3, upperCutouts);
  const lowerOutline = outlineFromHalf([[0, -115], [16, -115], [25, -110], [30, -103], [31, -94],
    [31, -67], [30, -56], [32, -50], [37, -45], [38, -40], [38, 3], [35, 8], [34, 14],
    [38, 19], [38, 42], [36, 49], [37, 55], [47, 61], [63, 66], [78, 74], [92, 83],
    [99, 93], [96, 101], [89, 106], [81, 105], [62, 96], [50, 90], [36, 86], [20, 86],
    [17, 91], [0, 91]]);
  const lowerHoles = [[16, -109], [26, -96], [16, -76], [26, -54], [27, -15], [27, 41],
    [16, 84], [62, 84], [84, 91]].flatMap(([x, z]) => [-1, 1].map(side => G2.shape.circle(side * x, z, 1.85, 18)));
  const rearSlot = slot(0, 72, 28, 2.6, 1);
  const lowerStrapSlots = [-17, 30].flatMap(z => [-34, 34].map(x => slot(x, z, 3.8, 24, 1.8)));
  deck("lowerCarbonPlate", lowerOutline, 5.8, 2.8, [...lowerStrapSlots, ...lowerHoles, rearSlot]);
  mesh(aircraft, "enclosedBody", G2.rbox(60, 24, 151, 6, 3), shellInset, [0, 23, -8]);
  const frontPad = [[-19, 16], [19, 16], [20.5, 14], [20.5, -10], [18, -14], [14, -17],
    [-14, -17], [-18, -14], [-20.5, -10], [-20.5, 14]].map(([x, z]) => [x, z + 57]);
  const rearPad = frontPad.map(([x, z]) => [x * 0.98, -49 - (z - 57) * 0.86]);
  const rearPadSlots = [-1, 1].map(side => slot(0, 0, 5.3, 10.4, 2.5).map(([x, z]) =>
    [side * (12.5 + 0.76 * x + 0.65 * z), -48 - 0.65 * x + 0.76 * z]));
  const padBolt = rudra10SocketScrew(3, 2.6);
  const frontPadHoles = [-13, 13].map(x => G2.shape.circle(x, 57, 3.2, 24));
  panel(aircraft, "batteryPad", frontPad, 38, 3, MAT.foam, MAT.foam, frontPadHoles);
  panel(aircraft, "batteryPad", slot(0, 4, 41, 30, 0.8), 38, 3, MAT.foam);
  panel(aircraft, "batteryPad", rearPad, 38, 3, MAT.foam, MAT.foam, rearPadSlots);
  for (const side of [-1, 1]) {
    mesh(aircraft, "frontPadInsert", G2.tubeCyl(2.65, 1.25, 1.25, 24), MAT.steelDark, [side * 13, 38.7, -57]);
    mesh(aircraft, "rearPadAnchor", padBolt, MAT.screwBlack, [side * 14.4, 38.5, 50.4]);
  }
  mesh(aircraft, "sideAccessFrame", G2.rbox(2.6, 10, 22, 1.1, 3), shell, [-30, 21, -10]);
  mesh(aircraft, "sideAccessRecess", G2.rbox(1.4, 5.3, 13, 0.65, 3), MAT.hole, [-31.4, 21, -13]);
  mesh(aircraft, "sideAccessRim", G2.rbox(0.8, 0.65, 11, 0.15, 2), MAT.steelDark, [-32, 19, -13]);

  const centerBlock = N("undersideCenterBlock");
  aircraft.add(centerBlock);
  const centerBoltPositions = [-35, 0, 35];
  const centerBoltHoles = centerBoltPositions.map(z => G2.shape.circle(0, -z, 4.6, 24));
  panel(centerBlock, "beveledMount", slot(0, 0, 43, 103, 2), 0.6, 6.4, shell, shellEdge, centerBoltHoles);
  const gripCanvas = cv(64, 512);
  const grip = gripCanvas.getContext("2d");
  grip.fillStyle = "#727578";
  grip.fillRect(0, 0, 64, 512);
  grip.strokeStyle = "#2b3034";
  grip.lineWidth = 2;
  grip.beginPath();
  for (let y = -64; y < 576; y += 8) {
    grip.moveTo(0, y);
    grip.lineTo(64, y + 64);
    grip.moveTo(64, y);
    grip.lineTo(0, y + 64);
  }
  grip.stroke();
  const gripMaterial = M({ color: [1, 1, 1], map: R.tex(gripCanvas, { repeat: false }), rough: 0.92 });
  for (const x of [-12.6, 12.6]) {
    mesh(centerBlock, "insetRim", G2.rbox(13.2, 0.65, 96, 0.2, 3), shellInset, [x, 0.64, 0]);
    mesh(centerBlock, "texturedInset", G2.plane(12, 94.5), gripMaterial, [x, 0.29, 0]).rx(Math.PI);
  }
  const recessedBolt = screwM3(3, "flat", 4);
  for (const z of centerBoltPositions) {
    mesh(centerBlock, "recessedMountBolt", recessedBolt, MAT.steelDark, [0, 1.25, z]).rx(Math.PI);
  }
  const underBolt = rudra10SocketScrew(4);
  for (const [x, z] of [[16, -109], [16, 84], [62, 84]]) {
    for (const side of [-1, 1]) mesh(aircraft, "lowerPlateFastener", underBolt, MAT.screwBlack, [side * x, 5.8, z]).rx(Math.PI);
  }
  for (const side of [-1, 1]) {
    for (const z of [-26, 13, 38]) {
      mesh(aircraft, "sideRetainer", G2.rbox(4.5, 6, 11, 0.9, 3), shell, [side * 34, 12, z]);
    }
  }

  const coverProfile = [[1, 14], [1, 29], [10, 35], [74, 35], [83, 32], [94, 24],
    [104, 19], [105, 14], [100, 10], [81, 9], [67, 9], [52, 10], [24, 11], [6, 11]];
  const coverWindow = [[34, 17], [29, 21], [30, 25], [39, 27], [58, 27], [66, 24], [64, 19], [57, 17]];
  const coverSides = [[coverWindow], []].map(holes => {
    const cover = G2.extrude(coverProfile, holes, 3.5, { uvs: 1 / 24 });
    return G2.merge([cover.caps, cover.sides]);
  });
  const coverTop = G2.extrude([[70, 37.4], [81, 35.6], [94, 25], [104, 20], [104, 16],
    [94, 19], [82, 27], [71, 30]], [], 22);
  const coverNose = G2.merge([coverTop.caps, coverTop.sides]);
  const coverInset = G2.surface((u, v) => {
    const x = 83 + u * 17;
    const y = x < 94 ? 35.6 - (x - 81) * 10.6 / 13 : 25 - (x - 94) * 0.5;
    const width = 5.4 - 1.7 * u - 0.65 * (2 * u - 1) ** 8;
    return [x, y + 0.1, (1 - 2 * v) * width];
  }, 16, 5);
  const bolt = rudra10SocketScrew(4);
  const bellMetal = M({ color: hex("#353a42"), metal: 0.63, rough: 0.36, envI: 0.73 });
  const crownMetal = M({ color: hex("#242931"), metal: 0.61, rough: 0.46 });
  const copperGlaze = M({ ...MAT.copperEnamel, rough: 0.31 });
  const motorBell = G2.lathe([[16.7, 4], [17.2, 4], [17.8, 4.5], [18.1, 5.4], [18.1, 20.9],
    [17.8, 21.6], [17.3, 22.6], [16.5, 22.6], [16.7, 4]], 72, { crease: 38 });
  const motorBase = G2.lathe([[0, 0], [15.7, 0], [17.2, 1], [17.2, 3], [11, 4.5], [0, 4.5]], 40, { crease: 35 });
  const motorVents = [0, 1, 2].map(k => {
    const angle = k * Math.PI * 2 / 3;
    const arc = (radius, spread) => Array.from({ length: 12 }, (_, i) => {
      const a = angle + spread * (i / 11 * 2 - 1);
      return [radius * Math.cos(a), radius * Math.sin(a)];
    });
    return [...arc(15.4, 0.76), ...arc(7.3, 0.62).reverse()];
  });
  const ventedTop = G2.bevelPlate(G2.shape.circle(0, 0, 17.65, 64),
    [...motorVents, G2.shape.circle(0, 0, 2.5, 24)], 1.85, 0.36);
  const motorCrown = G2.merge([ventedTop.caps, ventedTop.sides]);
  const motorCoils = G2.merge(Array.from({ length: 12 }, (_, k) => {
    const angle = k * Math.PI / 6;
    return Array.from({ length: 7 }, (_, row) => {
      const radius = 8.9 + row * 0.94;
      const loop = G2.rrectLoop(2.85 + row * 0.08, 7.8, 0.73, 4);
      const points = loop.map(([x, y]) => [radius, 15.8 + y, x]);
      return G2.xf(G2.tube(points, 0.3, 6, { caps: false }), [0, 0, 0], [0, angle, 0]);
    });
  }).flat());
  const teeth = new Batch();
  const magnets = [];
  const tooth = G2.rbox(5.3, 11.2, 2.65, 0.23, 2);
  for (let k = 0; k < 12; k++) {
    const a = k * Math.PI / 6;
    const pos = [11.75 * Math.cos(a), 12.4, -11.75 * Math.sin(a)];
    teeth.add(MAT.statorCoat, tooth, pos, [0, a, 0]);
    for (let i = 0; i < 12; i++) {
      teeth.add(MAT.lamSteel, G2.box(4.8, 0.22, 2.85), [pos[0], 7.2 + i * 0.91, pos[2]], [0, a, 0]);
    }
  }
  for (let k = 0; k < 14; k++) {
    const a = k * Math.PI / 7;
    magnets.push(G2.lathe([[15.65, 6], [16.72, 6], [16.72, 19.2], [15.65, 19.2], [15.65, 6]],
      6, { a0: a - 0.197, a1: a + 0.197, crease: 32 }));
  }
  const rotorMagnets = G2.merge(magnets);
  const bearingOuter = G2.tubeCyl(5.6, 3.9, 2.2, 40);
  const bearingInner = G2.tubeCyl(3.35, 2.5, 2.5, 40);
  const statorCore = G2.tubeCyl(9.1, 5.55, 12.2, 48);
  const bearingSeal = G2.tubeCyl(3.9, 3.33, 1.95, 36);
  const shaft = G2.cyl(2.48, 34.9, 28);
  const shaftThread = G2.merge(Array.from({ length: 6 }, (_, i) =>
    G2.xf(G2.torus(2.48, 0.135, 28, 5), [0, 32.9 + i * 0.61, 0])));
  const motorMark = label(460, 90, [{ t: "880 KV", s: 62, w: 700, c: "#bcc4cb" }]);
  const propHub = G2.lathe([[0, 0], [9, 0], [9, 5.2], [7.5, 6.7], [0, 6.7]], 36, { crease: 28 });
  const propellers = [-1, 1].map(hand => {
    const blade = bladeGeo(hand);
    G2.xf(blade, [0, 3.5, 0], [0, 0, 0], [1, 1.1, 1.45]);
    return G2.merge([propHub, blade, G2.xf(G2.clone(blade), [0, 0, 0], [0, Math.PI, 0])]);
  });
  const darkProp = M({ color: hex("#1a1c21"), rough: 0.51, clear: 0.025, envI: 0.63 });
  const motorCap = G2.lathe([[2.5, 0], [5.15, 0], [5.45, 0.52], [5.45, 3.3], [4.8, 4.25],
    [2.5, 4.25], [2.5, 0]], 6, { crease: 20 });
  const propWasher = G2.tubeCyl(6.6, 2.6, 0.8, 36);
  const propLockRing = G2.tubeCyl(3.65, 2.45, 0.7, 36);

  for (const side of [-1, 1]) {
    for (const end of [-1, 1]) {
      const { rootX, rootZ, heading, length, outline: armOutline } = rudra10ArmPlan(side, end);
      const arm = N("carbonArm").at(rootX, 0, rootZ).ry(-heading);
      aircraft.add(arm);
      const boltHoles = [-8, 8].flatMap(dx => [-8, 8].map(z => [length + dx, z]));
      panel(arm, "armLaminate", armOutline, 8, 7, carbon, MAT.carbonEdge,
        boltHoles.map(([x, z]) => G2.shape.circle(x, -z, 1.52, 22)));
      for (const [x, z] of boltHoles) {
        mesh(arm, "motorMountBolt", rudra10SocketScrew(9), MAT.screwBlack, [x, 8, z]).rx(Math.PI);
      }
      mesh(arm, "shroudBeam", G2.rbox(67, 13, 19, 3, 3), shellInset, [49, 18, 0]);
      for (const z of [-12, 8.5]) mesh(arm, "moldedShroud", coverSides[end === -1 ? 0 : 1], shell, [0, 0, z]);
      mesh(arm, "moldedShroudCap", coverNose, shell, [0, 0, -11]);
      mesh(arm, "moldedShroudInset", coverInset, shellInset);
      if (end === 1) {
        for (const z of [-12.2, 12.2]) {
          for (const [x, w] of [[26, 20], [54, 25]]) {
            mesh(arm, "rearShroudInset", G2.rbox(w, 8.5, 1.2, 0.55, 3), shellInset, [x, 23, z]);
          }
        }
      }
      const leads = [-2.6, 0, 2.6].map(z => G2.tube(G2.catmull([[103, 17.5, z], [119, 16.7, z],
        [length - 36, 18.7, z + 3], [length - 27, 19.8, z - 2], [length - 13, 16.8, z]], 4), 1, 6));
      mesh(arm, "armLeadDetail", G2.merge(leads), MAT.strap);
      const motor = N("rudra10Motor").at(side * motorHalfSpan, 15, end * motorHalfDepth);
      aircraft.add(motor);
      const base = mesh(motor, "motorBase", motorBase, MAT.motorBase);
      const stator = N("rudra10Stator");
      const rotor = N("rudra10Rotor");
      const propHardware = N("rudra10PropHardware");
      motor.add(stator, rotor, propHardware);
      stator.add(...teeth.nodes("statorLaminations"));
      mesh(stator, "motorStatorCore", statorCore, MAT.statorCoat, [0, 12.4, 0]);
      mesh(stator, "copperWindings", motorCoils, copperGlaze);
      for (const y of [3.3, 20.6]) {
        mesh(stator, "bearingOuterRace", bearingOuter, MAT.steel, [0, y, 0]);
        mesh(stator, "bearingInnerRace", bearingInner, MAT.steel, [0, y, 0]);
        mesh(stator, "bearingSeal", bearingSeal, MAT.steelDark, [0, y + 0.12, 0]);
      }
      mesh(base, "shaftRetainingRing", G2.torus(2.54, 0.27, 24, 6, Math.PI * 1.63), MAT.steelDark, [0, -0.23, 0]);
      mesh(rotor, "motorBell", motorBell, bellMetal);
      mesh(rotor, "rotorMagnets", rotorMagnets, MAT.magnet);
      mesh(rotor, "ventedMotorCrown", motorCrown, crownMetal, [0, 21.35, 0]);
      mesh(rotor, "propSeat", G2.tubeCyl(7.2, 2.5, 2.7, 40), MAT.steelDark, [0, 23.88, 0]);
      mesh(rotor, "motorShaft", shaft, MAT.steel, [0, 18.5, 0]);
      mesh(rotor, "shaftThread", shaftThread, MAT.steel);
      rotor.add(bandLabel(18.13, 10.2, 15.1, -2.03, -1.15, motorMark),
        bandLabel(18.13, 10.2, 15.1, 1.15, 2.03, motorMark));
      const station = RUDRA10_MOTOR_STATIONS.find(item => item.side === side && item.end === end);
      const index = station.dir > 0 ? 0 : 1;
      mesh(propHardware, "twoBladePropeller", propellers[index], darkProp, [0, 25.2, 0])
        .ry(station.side * station.end * RUDRA10_PROP_REST_ANGLE);
      mesh(propHardware, "propWasher", propWasher, MAT.steel, [0, 32.28, 0]);
      mesh(propHardware, "propNut", motorCap, MAT.propNut, [0, 32.7, 0]).ry(Math.PI / 6);
      mesh(propHardware, "propLockRing", propLockRing, MAT.nylonWhite, [0, 36.65, 0]);
      motor.ud = { station, base, stator, rotor, propHardware, mountBolts: arm.children.filter(node => node.name === "motorMountBolt") };

    }
  }

  for (const [x, z] of RUDRA10_UPPER_FASTENERS) {
    for (const side of [-1, 1]) mesh(aircraft, "plateScrew", bolt, MAT.screwBlack, [side * x, 38, z]);
  }

  // The woven straps follow the fitted pack between the upper plate slots.
  const strapStripe = M({ color: hex("#454850"), rough: 0.88 });
  const packHalfWidth = RUDRA10_BATTERY.width / 2;
  const packTop = RUDRA10_BATTERY.deckY + RUDRA10_BATTERY.height;
  for (const z of strapStations) {
    const side = packHalfWidth + 1.35;
    const profile = [[0, 32], [-28, 32.5], [-strapSlotX, 38], [-side, 47], [-side, 71],
      [-side, packTop - 7], [-side + 5, packTop + 1.2], [0, packTop + 1.45],
      [side - 5, packTop + 1.2], [side, packTop - 7], [side, 71], [side, 47],
      [strapSlotX, 38], [28, 33], [0, 32]];
    const path = G2.catmull(profile.map(([x, y]) => [x, y, z]), 5);
    mesh(aircraft, "wovenBatteryStrap", G2.tube(path, 0, 0, { flat: [21, 2.3], caps: false }), MAT.strap);
    const stripes = [-8, -5.5, -3, 0, 3, 5.5, 8].map(offset => {
      const thread = profile.slice(3, -3).map(([x, y]) => [x * 1.026, y + 1.25, z + offset]);
      return G2.tube(G2.catmull(thread, 5), 0.43, 5);
    });
    mesh(aircraft, "strapWeave", G2.merge(stripes), strapStripe);
    mesh(aircraft, "strapClosure", G2.tube(G2.catmull([[side - 9, packTop + 3, z], [side - 2, packTop + 1.7, z], [side + 2.2, packTop - 7, z], [side + 2.2, packTop - 18, z]], 5),
      0, 0, { flat: [22, 2.6] }), MAT.foam);
    mesh(aircraft, "strapBuckle", G2.tube([[-side + 3, packTop + 2, z - 11], [-side + 9, packTop + 4, z - 11], [-side + 15, packTop + 4, z - 8],
      [-side + 15, packTop + 4, z + 8], [-side + 9, packTop + 4, z + 11], [-side + 3, packTop + 2, z + 11]], 1.2, 8), MAT.steel);
  }

  const nose = N("cameraAssembly").at(0, 24, -125);
  aircraft.add(nose);
  const camera = buildCamera().at(0, 0, 0).rx(-0.12);
  nose.add(camera);
  const cameraGuard = G2.extrude([[7, -11], [12, -15], [21, -16], [27, -11], [29, 4], [24, 10],
    [15, 13], [9, 9], [8, 5]], [G2.shape.circle(19, 0, 2.4, 18)], 20);
  const guard = G2.merge([cameraGuard.caps, cameraGuard.sides]);
  mesh(nose, "cameraCheek", guard, shell, [0, 0, -7]);
  const leftGuard = G2.xf(G2.clone(guard), [0, 0, 0], [0, 0, 0], [-1, 1, 1]);
  G2.fixWinding(leftGuard);
  mesh(nose, "cameraCheek", leftGuard, shell, [0, 0, -7]);
  mesh(nose, "lensBumper", G2.tubeCyl(9.7, 7.4, 6.2, 10), shellInset, [0, 0, -12.6]).rx(Math.PI / 2);
  for (const angle of [0.55, 2.03, 3.71, 5.12]) {
    mesh(nose, "lensGuardLug", G2.rbox(4, 3, 5, 0.9, 2), shell,
      [9 * Math.cos(angle), 9 * Math.sin(angle), -14]).rz(angle);
  }

  const gps = N("gpsCover").at(0, 0, -104);
  aircraft.add(gps);
  panel(gps, "facetedCap", [[-11, 31], [-17, 26], [-20, 17], [-22, 5], [-22, -18], [-17, -25],
    [17, -25], [22, -18], [22, 5], [20, 17], [17, 26], [11, 31]], 37, 6.5, shell, shellEdge);
  panel(gps, "raisedSpine", [[-9, 27], [-14, 22], [-14, 6], [-12, 1], [-12, -10], [-8, -15],
    [8, -15], [12, -10], [12, 1], [14, 6], [14, 22], [9, 27]], 43.5, 3.6, shell, shellEdge);
  panel(gps, "forwardInset", [[-7, 24], [-10, 20], [-8, 12], [8, 12], [10, 20], [7, 24]],
    47.08, 0.65, shellInset, shellEdge);
  mesh(gps, "raisedSquare", G2.rbox(8, 1.65, 8, 1, 3), shellEdge, [0, 47.65, 0]);
  const vents = [];
  for (const side of [-1, 1]) {
    mesh(gps, "coverChannel", G2.rbox(2.7, 0.45, 21, 0.2, 3), shellInset, [side * 18.5, 43.63, 1]);
    for (const z of [-5, -2.6, -0.2, 2.2]) {
      for (const x of [14, 16]) vents.push(G2.xf(G2.cyl(0.58, 0.35, 10), [side * x, 43.7, z]));
    }
    for (const z of [-17, 14]) mesh(gps, "coverFastener", bolt, MAT.screwBlack, [side * 16, 43.5, z]);
  }
  mesh(gps, "coverVents", G2.merge(vents), MAT.hole);

  const mountGeometry = G2.cyl(6, 5, 26);
  const antennaClip = G2.rbox(7, 13, 6.2, 1.3, 3);
  const mastMaterial = M({ color: hex("#292d32"), rough: 0.73 });
  const mountColors = [M({ color: hex("#396a93"), rough: 0.55 }), M({ color: hex("#3f6b56"), rough: 0.55 })];
  const cable = (parent, name, points, radius, material) =>
    mesh(parent, name, G2.tube(G2.catmull(points, 5), radius, 10), material);
  for (const [index, x, top, forkHeight] of [[0, 53, 238, 141], [1, -53, 194, 123]]) {
    const receiver = N("receiverAntenna").at(x, 38, -79);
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

  const videoAntenna = N("rearVideoAntenna").at(0, 40, 94).rx(0.46);
  aircraft.add(videoAntenna);
  mesh(videoAntenna, "hinge", G2.cyl(9, 9, 36), shell).rz(Math.PI / 2);
  mesh(videoAntenna, "goldCollar", G2.cyl(4.2, 4, 30), MAT.gold, [0, 7, 0]);
  mesh(videoAntenna, "connectorGrip", mountGeometry, shell, [0, 10, 0]);
  cable(videoAntenna, "rearMast", [[0, 12, 0], [0, 44, 0], [0, 112, 0], [0, 148, 0]], 1.85, mastMaterial);
  mesh(videoAntenna, "antennaNeck", G2.lathe([[2, 0], [6.6, 10], [0, 10]], 32), shell, [0, 144, 0]);
  mesh(videoAntenna, "roundedAntennaCap", G2.rbox(26, 16, 24, 6, 5), shell, [0, 158, 0]);

  const powerPanel = N("rearPowerPanel").at(0, 38, 72);
  aircraft.add(powerPanel);
  const socketFlange = [[-28,-5],[-26,-7],[-11,-7],[-9,-8],[9,-8],[11,-7],[26,-7],[28,-5],
    [28,5],[26,7],[-26,7],[-28,5]];
  panel(powerPanel, "connectorFlange", socketFlange, 0, 3.25, shellInset, shellEdge);
  const socketRecess = M({ color: hex("#9a6324"), rough: 0.55 });
  for (const [x, width] of [[0, 20], [-17, 13], [17, 13]]) {
    const halfWidth = width / 2, halfLength = x === 0 ? 5.4 : 4.35;
    const outline = [[-halfWidth,-halfLength],[halfWidth,-halfLength],[halfWidth,halfLength],[-halfWidth,halfLength]]
      .map(([u, v]) => [x + u, v]);
    const w = halfWidth - 1.4, l = halfLength - 1.4;
    const pocket = [[-w + 1.5,-l],[w,-l],[w,l],[-w + 1.5,l],[-w,l - 1.5],[-w,-l + 1.5]]
      .map(([u, v]) => [x + u, v]);
    panel(powerPanel, "yellowSocket", outline, 3.25, 3.15, MAT.xt60, MAT.xt60, [pocket]);
    panel(powerPanel, "socketWell", pocket, 3.25, 0.5, socketRecess);
    const spacing = x === 0 ? 5.2 : 3.2;
    for (const contact of [-spacing, spacing]) {
      mesh(powerPanel, "recessedContact", G2.tubeCyl(1.55, 0.81, 1.6, 20), MAT.goldPin, [x + contact, 4.25, 0]);
    }
  }
  return aircraft;
}
