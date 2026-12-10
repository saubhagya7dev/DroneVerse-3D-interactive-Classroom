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

  const fc = buildRudra10H7().at(0, 26.6, -83);
  const esc = buildRudra10ESC().at(0, 13.2, -83);
  const battery = buildRudra10Battery().at(0, 63.5, -5);
  const vtx = buildRudra10AirUnit().at(0, 14, 61);
  fc.visible = esc.visible = vtx.visible = false;
  drone.add(esc, fc, vtx, battery);

  // These links show the signal relationships in the exploded classroom
  // model. Their curves serve the display and follow the moving parts.
  const antennaHarness = new Harness(drone);
  const antennaBases = drone.children.filter(node => node.name === "receiverAntenna");
  const rearAntenna = drone.find("rearVideoAntenna");
  const linkMats = ["#4c92cb", "#55a885", "#d68540"].map(color => M({ color: hex(color), rough: 0.6 }));
  const controlLeads = antennaBases.map((antenna, index) => {
    const side = Math.sign(antenna.pos[0]);
    const port = vtx.ud.controlPorts[index];
    return antennaHarness.add({
      key: `rudra10ControlLink${index + 1}`, mat: linkMats[index], r: 0.64, cast: false,
      pts: [[antenna, [0, 0, 0]], [antenna, [-side * 9, -8, 6]], [side * 24, 21, -22],
        [side * 24, 20, 58], [port, [side * 7, 4, 0]], [port, [0, 0.85, 0]]]
    });
  });
  const videoLead = antennaHarness.add({
    key: "rudra10VideoLink", mat: linkMats[2], r: 0.72, cast: false,
    pts: [[vtx.ud.videoPort, [0, 0.85, 0]], [vtx.ud.videoPort, [0, 6, 0]], [23, 20, 43],
      [24, 22, 78], [rearAntenna, [9, -9, 0]], [rearAntenna, [0, 0, 0]]]
  });
  for (const { node } of antennaHarness.list) {
    node.visible = false;
    node.ud.nopick = true;
  }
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
  separate(["rudra10Battery"], [0, 126, 0]);
  separate(["strapBuckle", "strapWeave", "strapClosure", "wovenBatteryStrap"], [0, 176, 0]);
  separate(["lowerCarbonPlate", "lowerPlateFastener", "undersideCenterBlock"], [0, -77, 0]);
  separate(["carbonArm", "rudra10Motor"], node => [Math.sign(node.pos[0]) * 46, 0, Math.sign(node.pos[2]) * 42]);
  separate(["twoBladePropeller", "propNut", "shaftTip"], [0, 47, 0]);
  separate(["cameraAssembly"], [0, 16, -80]);
  separate(["gpsCover"], [0, 110, -24]);
  separate(["receiverAntenna"], node => [Math.sign(node.pos[0]) * 45, 97, -29]);
  separate(["rearVideoAntenna"], [0, 77, 57]);
  separate(["rudra10FlightController"], [0, 64, 0]);
  separate(["rudra10ESC"], [0, 21, 0]);
  separate(["rudra10VideoTransmitter"], [0, 43, 15]);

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
  const power = M({ color: hex("#e9c052"), unlit: true, emis: [0.36, 0.24, 0.02] });
  const data = M({ color: hex("#55d1a5"), unlit: true, emis: [0.02, 0.26, 0.15] });
  const powerBank = nodes.get("rearPowerPanel")[0];
  const gps = nodes.get("gpsCover")[0];
  const camera = nodes.get("camGlass")[0];
  const pulseShape = G2.sphere(2.9, 10, 8);
  const controlSource = () => radio.ud.antenna.wp([0, 9, 0]);
  function pulseRoute(group, from, to, rise, material, lead = null, count = 5) {
    return { group, from, to, rise, lead, dots: Array.from({ length: count }, () => {
      const dot = N("rudra10Pulse", pulseShape, material);
      dot.cast = false;
      dot.ud.nopick = true;
      group.add(dot);
      return dot;
    }) };
  }

  // Animated paths show subsystem relationships in the classroom.
  const routes = [
    ...nodes.get("whipTip").map((antenna, index) => [controlSource, () => antenna.wp(), 88 + index * 35, control, null, 12]),
    ...controlLeads.map(lead => [null, null, 0, control, lead]),
    [() => vtx.wp([6, 9, 0]), () => fc.wp([8, 4, 10]), 11, control],
    [() => fc.wp([-9, 0, -15]), () => esc.wp([-10, 3, -13]), 8, control],
    [() => esc.wp([11, 3, -13]), () => fc.wp([10, 0, -15]), 8, data],
    ...motors.map(({ node }) => [() => esc.wp([Math.sign(node.pos[0]) * 20, 2, 0]), () => node.wp([0, 8, 0]), 23, control]),
    [() => gps.wp([0, 32, 0]), () => fc.wp([0, 4, -11]), 10, data],
    [() => battery.wp([0, 3, 56]), () => powerBank.wp(), 16, power],
    [() => powerBank.wp([-8, -4, 0]), () => esc.wp([0, 2, 20]), 14, power],
    [() => powerBank.wp([8, -4, 0]), () => vtx.wp([13, 4, 0]), 6, power],
    [() => esc.wp([-12, 3, 12]), () => fc.wp([-12, 2, 11]), 6, power],
    [() => fc.wp([-14, 2, -10]), () => camera.wp(), 14, power],
    [() => fc.wp([-6, 3, -12]), () => gps.wp([0, 30, 0]), 12, power],
    [() => camera.wp(), () => fc.wp([-5, 4, -14]), 24, video],
    [() => fc.wp([-16, 4, 5]), () => vtx.wp([-10, 8, 0]), 19, video],
    [null, null, 0, video, videoLead],
    [() => nodes.get("roundedAntennaCap")[0].wp(), () => goggles.ud.receiver.wp([-14, 7.5, -2.85]), 88, video, null, 12]
  ].map(route => pulseRoute(links, ...route));
  routes.push(pulseRoute(servoSignals, () => fc.wp(), () => servo.wp([0, 22, 0]), 35,
    M({ color: hex("#ffdc58"), unlit: true })));

  function updateLinks(time) {
    if (!links.visible && !servoSignals.visible && !antennaHarness.list[0].node.visible) return;
    root.update(null);
    antennaHarness.update();
    for (const { group, from, to, rise, lead, dots } of routes) {
      if (!group.visible) continue;
      const path = lead ? G2.catmull(antennaHarness.resolve(lead), 4) : null;
      const start = path ? null : from(), end = path ? null : to();
      for (const [i, dot] of dots.entries()) {
        const t = (time * 0.55 + i / dots.length) % 1;
        if (path) {
          const step = t * (path.length - 1), index = Math.floor(step);
          dot.pos = drone.wp(v3.lerp(path[index], path[index + 1], step - index));
        } else {
          dot.pos = v3.lerp(start, end, t);
          dot.pos[1] += 4 * rise * t * (1 - t);
        }
      }
    }
  }

  function updateExplosion(amount, revealBoards) {
    for (const [node, delta] of offsets) node.off = v3.scale(delta, amount);
    nodes.get("enclosedBody")[0].fade = 1 - 0.84 * Math.max(amount, revealBoards ? 0.9 : 0);
    fc.visible = esc.visible = vtx.visible = revealBoards || amount > 0.045;
    for (const { node } of antennaHarness.list) node.visible = amount > 0.12;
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

  const explodedCenter = node => drone.wp(v3.add(node.pos, offsets.get(node) || [0, 0, 0]));
  return { drone, radio, goggles, servoBench, servo, motors, parts, links, servoSignals, updateExplosion, updateLinks, explodedCenter,
    videoScene, fpvCamera: nodes.get("camera")[0] };
}
