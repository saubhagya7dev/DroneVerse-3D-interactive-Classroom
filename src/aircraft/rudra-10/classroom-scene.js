function buildRudra10ClassroomScene(root, hover) {
  const drone = buildRudra10Aircraft().at(0, hover, 0);
  const wasMuted = muted;
  let radio, goggles, servoBench, servo;
  mute(true);
  try {
    radio = buildRadio().at(-32, 0, 480).ry(2.5);
    goggles = buildGoggles().at(-500, 0, -10).ry(-0.85);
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
  const pack = RUDRA10_BATTERY;
  const battery = buildRudra10Battery().at(0, pack.deckY + pack.height / 2, pack.z);
  const vtx = buildRudra10AirUnit().at(0, 14, 61);
  fc.visible = esc.visible = vtx.visible = false;
  const stack = N("rudra10StackHardware").at(0, 9, fc.pos[2]);
  const spacer = G2.tubeCyl(2.35, 1.54, 9.65, 6);
  const washer = G2.tubeCyl(3.15, 1.55, 0.72, 30);
  for (const [x, z] of RUDRA10_BOARD_MOUNTS) {
    stack.add(N("stackScrew", rudra10SocketScrew(23), MAT.screwBlack).at(x, 24.8, z),
      N("stackSpacer", spacer, MAT.steelDark).at(x, 11.1, z),
      N("stackWasher", washer, MAT.steel).at(x, 20.22, z),
      N("stackLocknut", nylocM3(), MAT.steelDark).at(x, 20.62, z));
  }
  stack.visible = false;
  drone.add(esc, fc, vtx, battery, stack);

  // Classroom cable bundles follow their components during flight and explosion.
  const harness = new Harness(drone);
  const antennaBases = drone.children.filter(node => node.name === "receiverAntenna");
  const rearAntenna = drone.find("rearVideoAntenna");
  const linkMats = ["#4c92cb", "#55a885", "#d68540"].map(color => M({ color: hex(color), rough: 0.6 }));
  const controlLeads = antennaBases.map((antenna, index) => {
    const side = Math.sign(antenna.pos[0]);
    const port = vtx.ud.controlPorts[index];
    return harness.add({
      key: `rudra10ControlLink${index + 1}`, mat: linkMats[index], r: 0.64, cast: false,
      pts: [[antenna, [0, 0, 0]], [antenna, [-side * 9, -8, 6]], [side * 24, 21, -22],
        [side * 24, 20, 58], [port, [side * 7, 4, 0]], [port, [0, 0.85, 0]]]
    });
  });
  const videoLead = harness.add({
    key: "rudra10VideoLink", mat: linkMats[2], r: 0.72, cast: false,
    pts: [[vtx.ud.videoPort, [0, 0.85, 0]], [vtx.ud.videoPort, [0, 6, 0]], [23, 20, 43],
      [24, 22, 78], [rearAntenna, [9, -9, 0]], [rearAntenna, [0, 0, 0]]]
  });
  const powerBank = drone.find("rearPowerPanel");
  const gps = drone.find("gpsCover");
  const camera = drone.find("cameraAssembly");
  const airUnitSocket = vtx.find("airUnitHarnessHousing");
  const plug = N("batteryPowerPlug", G2.rbox(19, 8, 9.6, 1.1, 4), MAT.xt60).at(0, 9.6, 0);
  powerBank.add(plug);
  const leadMaterial = (color) => M({ color: hex(color), rough: 0.72 });
  const controlJacket = leadMaterial("#597b9b");
  const videoJacket = leadMaterial("#a36e40");
  const powerJacket = leadMaterial("#99433a");
  const sensorJacket = leadMaterial("#50816d");
  const returnJacket = leadMaterial("#393d46");
  function cable(name, mat, pts, opt = {}) {
    return harness.add({ key: "rudra10" + name, mat, pts, r: 1, cast: false, ...opt });
  }

  const batteryExitZ = pack.length / 2;
  const batteryLeads = [-1, 1].map(side => cable(side < 0 ? "BatteryPower" : "BatteryReturn",
    side < 0 ? powerJacket : returnJacket, [
      [battery, [side * 4, -pack.height / 2 + 9, batteryExitZ]],
      [battery, [side * 4, -pack.height / 2 + 10, batteryExitZ + 6]],
      [plug, [side * 5, 20, -17]], [plug, [side * 5, 13, -5]], [plug, [side * 5, 4, -2]]
    ], { r: 1.65, exterior: true }));

  const fcEsc = cable("FcEsc", controlJacket, [
    [fc, [5.6, 2.4, -19.2]], [fc, [5.6, 2.4, -23.8]],
    [esc, [3, 8, -27]], [esc, [3, 2.5, -22]]
  ], { flat: [7, 1.35] });
  const cameraFc = cable("CameraFc", videoJacket, [
    [camera, [0, 4, 5]], [camera, [-8, 4, 15]], [fc, [-12, 3.5, -28]],
    [fc, [-6.6, 2.4, -19.2]]
  ], { flat: [3.2, 1.3] });
  const airUnitFc = cable("AirUnitFc", controlJacket, [
    [airUnitSocket, [0, 0, 1.8]], [vtx, [28, 6, 23]], [vtx, [34, 7, 6]],
    [34, 23, 9], [33, 27, -43], [fc, [17, 2.4, 24]], [fc, [6.9, 2.4, 19.2]]
  ], { flat: [4.2, 1.45] });
  const bankEsc = cable("PowerBankEsc", powerJacket, [
    [powerBank, [-5, -2, -1]], [powerBank, [-15, -13, -9]],
    [-26, 16, 33], [-28, 16, -35], [esc, [-10, 3, 28]], [esc, [-6.5, 1.5, 20]]
  ], { flat: [3.8, 1.55] });
  const bankAirUnit = cable("PowerBankAirUnit", powerJacket, [
    [powerBank, [6, -2, 0]], [powerBank, [13, -7, 9]], [vtx, [19, 11, 23]],
    [airUnitSocket, [3.5, 0, 2]]
  ], { flat: [3.4, 1.45] });
  const gpsFc = cable("GpsFc", sensorJacket, [
    [gps, [-6, 37, 10]], [gps, [-14, 33, 15]], [fc, [-22, 5, -4]], [fc, [-19.4, 2.4, 1]]
  ], { flat: [3.4, 1.3] });
  const nodes = new Map();
  root.traverse(node => {
    const list = nodes.get(node.name) || [];
    list.push(node);
    nodes.set(node.name, list);
  });
  const parts = RUDRA10_COMPONENTS.map(part => ({
    ...part, objects: part.nodes.flatMap(name => nodes.get(name) || [])
  }));
  const pickTargets = [null];
  for (const part of parts) for (const node of part.objects) {
    node.pickId = pickTargets.length;
    pickTargets.push({ part, node });
  }

  const offsets = new Map();
  function separate(names, delta) {
    for (const name of names) for (const node of nodes.get(name) || []) {
      offsets.set(node, typeof delta === "function" ? delta(node) : delta);
    }
  }
  separate(["upperCarbonPlate", "plateScrew", "batteryPad", "frontPadInsert", "rearPadAnchor", "rearPowerPanel"], [0, 90, 0]);
  separate(["rudra10Battery"], [0, 134, 0]);
  separate(["strapBuckle", "strapWeave", "strapClosure", "wovenBatteryStrap"], [0, 224, 0]);
  separate(["lowerCarbonPlate", "lowerPlateFastener", "undersideCenterBlock"], [0, -77, 0]);
  separate(["carbonArm", "rudra10Motor"], node => [Math.sign(node.pos[0]) * 46, 0, Math.sign(node.pos[2]) * 42]);
  separate(["motorMountBolt"], [0, -18, 0]);
  separate(["rudra10StackHardware"], [0, 108, 0]);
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
      spin: [node.ud.rotor, node.ud.propHardware]
    }));
  const motorLeads = motors.map(({ node }, i) => {
    const side = Math.sign(node.pos[0]), end = Math.sign(node.pos[2]);
    const arm = nodes.get("carbonArm").find(item => Math.sign(item.pos[0]) === side && Math.sign(item.pos[2]) === end);
    return cable("EscMotor" + (i + 1), controlJacket, [
      [esc, [side * 20, 2, end * 7]], [esc, [side * 25, 3, end * 10]],
      [arm, [37, 17, 2]], [node, [-side * 21, 9, -end * 11]], [node, [-side * 9, 11, -end * 4]]
    ], { flat: [4, 1.5] });
  });
  for (const { node, exterior } of harness.list) {
    node.visible = !!exterior;
    node.ud.nopick = true;
  }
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
  const pulseShape = G2.sphere(2.9, 10, 8);
  const wirePulseShape = G2.sphere(1.55, 9, 7);
  const controlSource = () => radio.ud.antenna.wp([0, 9, 0]);
  function pulseRoute(group, from, to, rise, material, lead = null, count = 5, direction = 1, phase = 0) {
    return { group, from, to, rise, lead, direction, phase, dots: Array.from({ length: count }, () => {
      const dot = N("rudra10Pulse", lead || rise === 0 ? wirePulseShape : pulseShape, material);
      dot.cast = false;
      dot.ud.nopick = true;
      group.add(dot);
      return dot;
    }) };
  }

  // Wired pulses reuse the rendered bundle curve. Shared bundles can carry
  // separate simulated traffic in opposite directions.
  const wireRoute = (lead, material, count = 4, direction = 1, phase = 0) =>
    pulseRoute(links, null, null, 0, material, lead, count, direction, phase);
  const videoCap = rearAntenna.find("roundedAntennaCap");
  const routes = [
    ...antennaBases.flatMap((antenna, index) => {
      const tip = antenna.find("whipTip");
      const saddle = antenna.find("antennaSaddle");
      return [
        pulseRoute(links, controlSource, () => tip.wp(), 88 + index * 35, control, null, 12),
        pulseRoute(links, () => tip.wp(), () => saddle.wp(), 0, control, null, 3),
        pulseRoute(links, () => saddle.wp(), () => antenna.wp(), 0, control, null, 4)
      ];
    }),
    ...controlLeads.map(lead => wireRoute(lead, control)),
    wireRoute(airUnitFc, control, 5),
    wireRoute(airUnitFc, video, 5, -1, 0.13),
    wireRoute(fcEsc, control, 2),
    wireRoute(fcEsc, data, 2, -1, 0.13),
    wireRoute(fcEsc, power, 2, -1, 0.28),
    ...motorLeads.map(lead => wireRoute(lead, control, 5)),
    wireRoute(gpsFc, data, 2),
    wireRoute(gpsFc, power, 2, -1, 0.13),
    wireRoute(batteryLeads[0], power, 3),
    wireRoute(bankEsc, power, 5),
    wireRoute(bankAirUnit, power, 2),
    wireRoute(cameraFc, video, 3),
    wireRoute(cameraFc, power, 2, -1, 0.17),
    wireRoute(videoLead, video),
    pulseRoute(links, () => rearAntenna.wp(), () => videoCap.wp(), 0, video, null, 5),
    pulseRoute(links, () => videoCap.wp(),
      () => goggles.ud.receiver.wp([-14, 7.5, -2.85]), 88, video, null, 12)
  ];
  routes.push(pulseRoute(servoSignals, () => fc.wp(), () => servo.wp([0, 22, 0]), 35,
    M({ color: hex("#ffdc58"), unlit: true })));

  function updateLinks(time) {
    root.update(null);
    harness.update();
    const paths = new Map();
    for (const { group, from, to, rise, lead, direction, phase, dots } of routes) {
      if (!group.visible) continue;
      if (lead && !paths.has(lead)) paths.set(lead, G2.catmull(lead.cur, lead.seg || 5));
      const path = paths.get(lead);
      const start = path ? null : from(), end = path ? null : to();
      for (const [i, dot] of dots.entries()) {
        const progress = (time * (lead ? 0.7 : 0.44) + phase + i / dots.length) % 1;
        const t = direction < 0 ? 1 - progress : progress;
        if (path) {
          const step = t * (path.length - 1), index = Math.min(path.length - 2, Math.floor(step));
          dot.pos = drone.wp(v3.lerp(path[index], path[index + 1], step - index));
        } else {
          dot.pos = v3.lerp(start, end, t);
          dot.pos[1] += 4 * rise * t * (1 - t);
        }
      }
    }
  }

  const internal = [fc, esc, vtx, stack];
  const body = nodes.get("enclosedBody")[0];
  const upper = nodes.get("upperCarbonPlate")[0];
  const sink = esc.find("escHeatSink");
  function contains(node, focus) {
    for (let current = focus; current; current = current.parent) {
      if (current === node) return true;
    }
    return false;
  }

  function updateExplosion(amount, selected, xray) {
    for (const [node, delta] of offsets) node.off = v3.scale(delta, amount);
    const boardFocus = selected && internal.some(node => contains(node, selected));
    const reveal = links.visible || !!boardFocus || (xray && (!selected || contains(drone, selected)));
    body.fade = 1 - 0.84 * Math.max(amount, reveal ? 0.9 : 0);
    upper.fade = reveal ? 0.36 + 0.64 * amount : 1;
    for (const node of internal) node.visible = reveal || amount > 0.045;
    for (const { node, exterior } of harness.list) node.visible = !!exterior || reveal || amount > 0.12;

    const isolate = xray && selected && contains(drone, selected);
    if (isolate) {
      for (const node of drone.children) {
        if (node === body || node === upper) continue;
        if (node.ud.wire && links.visible) { node.fade = 1; continue; }
        node.fade = contains(node, selected) ? 1 : 0.075;
      }
    } else {
      for (const node of drone.children) {
        if (node !== body && node !== upper) node.fade = 1;
      }
    }
    if (isolate) {
      upper.fade = contains(upper, selected) ? 1 : 0.08;
      body.fade = 0.065;
      if (boardFocus && amount < 0.95) selected.off[1] += (1 - amount) * 27;
    }

    for (const { node } of motors) {
      const { rotor, propHardware, mountBolts } = node.ud;
      const detail = xray && contains(node, selected) ? 1 : amount;
      rotor.off[1] = detail * 30;
      propHardware.off[1] = detail * 66;
      propHardware.find("propWasher").off[1] = detail * 9;
      propHardware.find("propNut").off[1] = detail * 17;
      propHardware.find("propLockRing").off[1] = detail * 21;
      for (const bolt of mountBolts) bolt.off[1] = detail * -18;
    }

    const sinkOpen = xray && contains(esc, selected);
    sink.off = sinkOpen ? [-22, 22, 0] : [0, 6 * amount, 0];
    const stackOpen = xray && contains(stack, selected) ? 1 : amount;
    for (const node of stack.children) {
      const travel = { stackScrew: 24, stackLocknut: 14, stackWasher: 9, stackSpacer: 0 }[node.name];
      node.off[1] = travel * stackOpen;
    }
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

  function inspectionCenter(node, y, exploded) {
    const parent = node.parent;
    const offset = exploded ? offsets.get(node) || [0, 0, 0] : [0, 0, 0];
    return parent.wp(v3.add(v3.add(node.pos, offset), [0, y, 0]));
  }
  return { drone, radio, goggles, servoBench, servo, motors, parts, pickTargets, nodes, harness, links, servoSignals, updateExplosion, updateLinks, inspectionCenter,
    videoScene, fpvCamera: nodes.get("camera")[0] };
}
