function buildRudra10ClassroomScene(root, hover) {
  const drone = buildRudra10Aircraft().at(0, hover, 0);
  const wasMuted = muted;
  let radio, goggles, servoBench, servo;
  mute(true);
  try {
    radio = buildRadio().at(-400, 0, 365).ry(2.35);
    goggles = buildGoggles().at(430, 0, -146).ry(0.85);
    ({ root: servoBench, servo } = buildServo());
  } finally {
    mute(wasMuted);
  }
  servoBench.at(-318, 0, -224).ry(-0.85);
  servoBench.visible = false;
  const shadow = N("rudra10Shadow", G2.plane(500, 490), MAT.shadowBlob).at(0, 0.55, 0);
  shadow.cast = false;
  shadow.ud.nopick = true;
  root.add(drone, radio, goggles, servoBench, shadow);

  function electronics(name, y, width, depth) {
    const group = N(name).at(0, y, 0);
    const pcb = N("illustrativeBoard", G2.rbox(width, 1.8, depth, 1.5, 3), MAT.pcbGreenEdge);
    const chip = N("chip", G2.rbox(11, 2.5, 11, 0.8, 2), MAT.ic).at(0, 2, -1);
    group.add(pcb, chip);
    for (const x of [-12, 12]) {
      group.add(N("connector", G2.rbox(8, 2.7, 4, 0.5, 2), MAT.connWhite).at(x, 2.2, depth / 2 - 4));
      group.add(N("chip", G2.rbox(6, 1.7, 7, 0.65, 2), MAT.ic).at(x, 1.5, -7));
    }
    group.visible = false;
    drone.add(group);
    return group;
  }

  const fc = electronics("rudra10FlightController", 27, 37, 40);
  const esc = electronics("rudra10ESC", 16, 37, 40);
  const vtx = electronics("rudra10VideoTransmitter", 21, 33, 28).at(0, 21, 52);
  const nodes = new Map();
  root.traverse(node => {
    const list = nodes.get(node.name) || [];
    list.push(node);
    nodes.set(node.name, list);
  });
  const parts = RUDRA10_COMPONENTS.map((part, index) => ({
    ...part, pickId: index + 1, objects: part.nodes.flatMap(name => nodes.get(name) || [])
  }));
  for (const part of parts) for (const node of part.objects) node.pickId = part.pickId;

  const offsets = new Map();
  function separate(names, delta) {
    for (const name of names) for (const node of nodes.get(name) || []) {
      offsets.set(node, typeof delta === "function" ? delta(node) : delta);
    }
  }
  separate(["upperCarbonPlate", "plateScrew", "batteryPad", "frontPadInsert", "rearPadAnchor", "rearPowerPanel"], [0, 90, 0]);
  separate(["strapBuckle", "strapWeave", "strapClosure", "wovenBatteryStrap"], [0, 130, 0]);
  separate(["lowerCarbonPlate", "lowerPlateFastener", "undersideCenterBlock"], [0, -77, 0]);
  separate(["carbonArm", "rudra10Motor"], node => [Math.sign(node.pos[0]) * 46, 0, Math.sign(node.pos[2]) * 42]);
  separate(["twoBladePropeller", "propNut", "shaftTip"], [0, 47, 0]);
  separate(["cameraAssembly"], [0, 16, -80]);
  separate(["gpsCover"], [0, 110, -24]);
  separate(["receiverAntenna"], node => [Math.sign(node.pos[0]) * 45, 97, -29]);
  separate(["rearVideoAntenna"], [0, 77, 57]);
  separate(["rudra10FlightController"], [0, 47, 0]);
  separate(["rudra10ESC"], [0, 5, 0]);
  separate(["rudra10VideoTransmitter"], [0, 34, 30]);

  const motorNames = ["Rear right", "Front right", "Rear left", "Front left"];
  const motors = nodes.get("rudra10Motor").toSorted((a, b) => b.pos[0] - a.pos[0] || b.pos[2] - a.pos[2])
    .map((node, index) => ({
      node, name: motorNames[index], sign: Math.sign(node.pos[0] * node.pos[2]), output: 0,
      spin: node.children.filter(child => ["ventedMotorCrown", "twoBladePropeller", "propNut", "shaftTip"].includes(child.name))
    }));
  const links = N("rudra10Signals");
  links.ud.nopick = true;
  links.visible = false;
  const servoSignals = N("rudra10ServoSignals");
  servoSignals.visible = false;
  root.add(links, servoSignals);
  const control = M({ color: hex("#3a8bff"), unlit: true, emis: [0.02, 0.13, 0.7] });
  const video = M({ color: hex("#ff8a25"), unlit: true, emis: [0.52, 0.12, 0] });
  const pulseShape = G2.sphere(2.9, 10, 8);
  const controlSource = () => radio.ud.antenna.wp([0, 9, 0]);
  function pulseRoute(group, from, to, rise, material) {
    return { group, from, to, rise, dots: Array.from({ length: 12 }, () => {
      const dot = N("rudra10Pulse", pulseShape, material);
      dot.cast = false;
      dot.ud.nopick = true;
      group.add(dot);
      return dot;
    }) };
  }

  const routes = [
    ...nodes.get("whipTip").map((antenna, index) => [controlSource, () => antenna.wp(), 88 + index * 35, control]),
    ...nodes.get("mountMarker").map(mount => [() => mount.wp(), () => fc.wp(), 12, control]),
    [() => nodes.get("camGlass")[0].wp(), () => vtx.wp(), 35, video],
    [() => vtx.wp(), () => nodes.get("roundedAntennaCap")[0].wp(), 22, video],
    [() => nodes.get("roundedAntennaCap")[0].wp(), () => goggles.ud.receiver.wp([-14, 7.5, -2.85]), 88, video]
  ].map(route => pulseRoute(links, ...route));
  routes.push(pulseRoute(servoSignals, () => fc.wp(), () => servo.wp([0, 22, 0]), 35,
    M({ color: hex("#ffdc58"), unlit: true })));

  function updateLinks(time) {
    if (!links.visible && !servoSignals.visible) return;
    root.update(null);
    for (const { group, from, to, rise, dots } of routes) {
      if (!group.visible) continue;
      const start = from(), end = to();
      for (const [i, dot] of dots.entries()) {
        const t = (time * 0.55 + i / dots.length) % 1;
        dot.pos = v3.lerp(start, end, t);
        dot.pos[1] += 4 * rise * t * (1 - t);
      }
    }
  }

  function updateExplosion(amount, revealBoards) {
    for (const [node, delta] of offsets) node.off = v3.scale(delta, amount);
    nodes.get("enclosedBody")[0].fade = 1 - 0.84 * amount;
    fc.visible = esc.visible = vtx.visible = revealBoards || amount > 0.045;
  }

  const videoScene = N("rudra10VideoCourse");
  const ground = M({ color: hex("#39454d"), unlit: true });
  const grid = M({ color: hex("#71808a"), unlit: true });
  const gold = M({ color: hex("#eac049"), rough: 0.68 });
  videoScene.add(N("courseGround", G2.plane(4200, 4800), ground).at(0, -10, -1800));
  for (let x = -600; x <= 600; x += 120) videoScene.add(N("courseGrid", G2.plane(2, 2300), grid).at(x, -9, -1280));
  for (let z = -240; z >= -2400; z -= 120) videoScene.add(N("courseGrid", G2.plane(1200, 2), grid).at(0, -9, z));
  const rail = G2.box(22, 320, 28), crossbar = G2.box(270, 22, 28);
  for (const [x, z] of [[0, -650], [-95, -1050], [120, -1500]]) {
    videoScene.add(N("courseGate", rail, gold).at(x - 124, 150, z),
      N("courseGate", rail, gold).at(x + 124, 150, z), N("courseGate", crossbar, gold).at(x, 310, z));
  }

  return { drone, radio, goggles, servoBench, servo, motors, parts, links, servoSignals, updateExplosion, updateLinks,
    videoScene, fpvCamera: nodes.get("camera")[0] };
}
