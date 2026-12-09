const PILOT_GOGGLES = {
  name: "FPV.One Pilot Goggles",
  specs: [
    ["Screen", "1280 × 960 pixels · 4:3 native or 16:9 (720p)"],
    ["Viewing angle", "37° normal · 33° race mode"],
    ["Interpupillary distance (IPD)", "56–74 mm"],
    ["Focus adjustment", "−4 D to +4 D"],
    ["Integrated DVR", "1280 × 960 · 50/60 fps · H.264 MP4"],
    ["Recording storage", "microSD · up to 2 TB per the manual"],
    ["Power input", "6–25 V DC (2–6S Li-ion) · 2.1 × 5.5 mm barrel"],
    ["Typical consumption", "2.8 W"],
    ["Video inputs", "Analog receiver bay, 3.5 mm AV in, and micro-HDMI"],
    ["Audio and head tracking", "Audio out / mic in · separate 3.5 mm head-tracker output"],
    ["Module bays", "Standard high-power 5 V receiver bay · secondary bay with 5 V, SDIO and UART"],
    ["Weight", "256 g without battery"],
    ["Dimensions", "177 × 107 × 72 mm"]
  ],
  receiver: "The goggles use a compatible receiver module for the aircraft’s 5.8 GHz analog video."
};

function buildGoggles() {
  const goggles = N("goggles");
  const graphite = M({ color: hex("#202229"), rough: 0.61 });
  const charcoal = M({ color: hex("#14161a"), rough: 0.63 });
  const ridge = M({ color: hex("#30323a"), rough: 0.5, metal: 0.2 });
  const recess = M({ color: hex("#090a0d"), rough: 0.83 });
  const face = M({ color: hex("#15161a"), rough: 0.87 });
  const blue = M({ color: hex("#31abf5"), emis: [0.02, 0.27, 0.68], rough: 0.26 });
  const orange = M({ color: hex("#ff7934"), emis: [0.72, 0.18, 0.02], rough: 0.26 });

  function mesh(name, geometry, material, position = [0, 0, 0], parent = goggles) {
    const node = N(name, geometry, material);
    node.pos = position;
    parent.add(node);
    return node;
  }

  function panel(name, points, outward, material) {
    const geometry = G2.G();
    const normal = v3.norm(v3.cross(v3.sub(points[1], points[0]), v3.sub(points[2], points[0])));
    const reversed = v3.dot(normal, outward) < 0;
    const facing = reversed ? v3.scale(normal, -1) : normal;
    points.forEach(p => pushV(geometry, p, facing, [p[0] * 0.02, p[2] * 0.02]));
    for (let i = 1; i < points.length - 1; i++) {
      geometry.i.push(0, reversed ? i + 1 : i, reversed ? i : i + 1);
    }
    return mesh(name, geometry, material);
  }

  function beveled(name, outline, holes, height, bevel, material, position, parent = goggles) {
    const {caps, sides} = G2.bevelPlate(outline, holes, height, bevel, {});
    return mesh(name, G2.merge([caps, sides]), material, position, parent);
  }

  // Cross-sections for the pointed brow, faceted cheeks, and wearer-side curve.
  const sections = [
    [[0, 55, -54], [0, 42, -58], [0, 16, -54], [0, 7, -45], [0, 23, 19], [0, 62, 23]],
    [[49, 58, -43], [49, 44, -49], [49, 16, -43], [49, 8, -31], [49, 11, 28], [49, 62, 31]],
    [[78, 61, -30], [85, 43, -36], [87, 21, -28], [78, 8, -19], [78, 15, 40], [78, 65, 43]]
  ];
  const outward = [[0, 0.8, -1], [0, 0, -1], [0, -0.8, -1], [0, -1, 0], [0, 0, 1], [0, 1, 0]];
  const surfaces = [ridge, charcoal, graphite, charcoal, recess, graphite];
  for (const side of [-1, 1]) {
    const rings = sections.map(section => section.map(([x, y, z]) => [side * x, y, z]));
    for (let span = 0; span < rings.length - 1; span++) {
      const a = rings[span], b = rings[span + 1];
      for (let edge = 0; edge < a.length; edge++) {
        const next = (edge + 1) % a.length;
        panel("housingFacet", [a[edge], b[edge], b[next]], outward[edge], surfaces[edge]);
        panel("housingFacet", [a[edge], b[next], a[next]], outward[edge], edge === 5 && span === 0 ? ridge : surfaces[edge]);
      }
    }
    const tip = [side * 87, 35, 14];
    const cap = rings[2];
    for (let edge = 0; edge < cap.length; edge++) {
      panel("sideFacet", [cap[edge], cap[(edge + 1) % cap.length], tip], [side, 0, 0], edge % 2 ? graphite : ridge);
    }
  }

  const badge = decal(32, 6, label(640, 120, [{ t: "FPV.ONE PILOT", s: 49, w: 800, c: "#d6d9df" }]));
  G2.xf(badge.geo, [23, 31, 0], [Math.PI / 2, 0, Math.PI]);
  for (let i = 0; i < badge.geo.p.length; i += 3) {
    badge.geo.p[i + 2] = -57.2 + 0.18 * badge.geo.p[i];
  }
  goggles.add(badge);

  // Buttons and their recesses follow the top panels, including the mirrored clusters.
  for (const side of [-1, 1]) {
    for (const [i, [x, z]] of [[54, -9], [54, -24], [39, -13]].entries()) {
      mesh("buttonSeat", G2.cyl(i === 2 ? 4.8 : 4.15, 1.6, 28), recess, [side * x, 61.2, z]);
      mesh(i === 2 ? "menuJoystick" : "topPushButton",
        i === 2 ? G2.lathe([[0, 0], [3.1, 0], [3.1, 2], [2.2, 3.1], [0, 3.6]], 24) : G2.cyl(3.15, 1.25, 24),
        graphite, [side * x, 62, z]);
    }
    const button = [[-7,-4],[7,-4],[0,6]];
    const facePoints = button.map(([x, z]) => [side * 22 + x, -(-25 + z * side)]);
    beveled(side === 1 ? "powerButton" : "fanButton", facePoints, [], 1.6, 0.45, charcoal, [0, 59.7, 0]);
    if (side === 1) {
      mesh("powerIndicator", G2.torus(2, 0.38, 22, 6), orange, [22, 61.4, -25]);
      mesh("powerIndicatorStem", G2.rbox(0.85, 0.55, 2.4, 0.2, 1), orange, [22, 61.5, -27]);
    } else {
      for (const [dx, dz] of [[0,-1.8],[-1.8,1],[1.8,1]]) {
        mesh("fanIndicator", G2.cyl(0.95, 0.5, 14), blue, [-22 + dx, 61.5, -25 + dz]);
      }
    }
  }
  beveled("centreTopFacet", [[-13, 16], [13, 16], [5, 37], [-5, 37]], [], 1.4, 0.35, ridge, [0, 58.4, 0]);
  mesh("multifunctionConnector", G2.rbox(11, 1.45, 3.2, 0.8, 2), recess, [0, 59.1, -42]);

  // The reference shows an accessory receiver profile in the left bay.
  const receiver = N("receiverBay");
  receiver.pos = [-64, 32, -44];
  receiver.rot[1] = 0.29;
  goggles.add(receiver);
  mesh("receiverTrim", G2.rbox(37, 27, 4.7, 3, 4), ridge, [0, 0, 0], receiver);
  mesh("receiverScreen", G2.rbox(21, 11.5, 1, 1.2, 3), recess, [0, 2, -2.7], receiver);
  const perforations = new Batch();
  const hole = G2.cyl(0.72, 0.5, 10);
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 12; col++) {
      const x = -15.5 + col * 2.72 + (row % 2) * 0.85;
      const y = -10.2 + row * 2.64;
      if (Math.abs(x) < 11.7 && y > -4.7 && y < 8.6) continue;
      if ((x < -10 && (y > 6 || y < -5)) || (x > 10 && y < -3)) continue;
      perforations.add(recess, hole, [x, y, -2.48], [Math.PI / 2, 0, 0]);
    }
  }
  for (const node of perforations.nodes("receiverPerforations")) receiver.add(node);
  function roundPort(name, radius, position, parent) {
    const rim = mesh(name + "Rim", G2.torus(radius - 0.42, 0.5, 24, 8), ridge, position, parent);
    rim.rot[0] = Math.PI / 2;
    const socket = mesh(name, G2.cyl(radius - 0.44, 0.6, 24), recess, position, parent);
    socket.rot[0] = Math.PI / 2;
  }
  roundPort("receiverJackUpper", 3.7, [-14, 7.5, -2.85], receiver);
  roundPort("receiverJackLower", 3.7, [-14, -7.5, -2.85], receiver);
  roundPort("receiverDial", 3.65, [14, -4.8, -3], receiver);

  for (const side of [-1, 1]) {
    const cheek = N("sideIO");
    cheek.pos = [side * 82, 34, 3];
    cheek.rot[1] = -side * Math.PI * 0.46;
    goggles.add(cheek);
    if (side < 0) {
      mesh("audioCover", G2.rbox(13, 24, 2.8, 2.2, 3), charcoal, [0, 0, -2], cheek);
      roundPort("audioOutMicIn", 2.35, [0, 5, -3.6], cheek);
      roundPort("headTrackerOut", 2.35, [0, -5, -3.6], cheek);
    } else {
      mesh("secondaryBay", G2.rbox(24, 30, 2.2, 2.3, 3), graphite, [5, 0, -2], cheek);
      mesh("moduleFFC", G2.rbox(3.1, 13, 0.75, 0.4, 2), recess, [8, 0, -3.3], cheek);
      roundPort("dcBarrel", 3.55, [-10, 8.5, -3.5], cheek);
      roundPort("avInput", 2.2, [-10, -0.8, -3.4], cheek);
      mesh("microHDMI", G2.rbox(6.4, 2.7, 0.9, 0.6, 2), recess, [-10, -8.2, -3.35], cheek);
    }
    for (const z of [-21, -13, -5]) {
      mesh("coolingIntake", G2.rbox(7.5, 1.15, 3.4, 0.5, 2), recess, [side * 69, 11.7, z]);
    }
    mesh("ipdSlider", G2.rbox(14, 2.45, 5, 1, 2), charcoal, [side * 32, 7.8, -22]);
    const wheel = mesh("focusWheel", G2.cyl(5.1, 3.4, 18), ridge, [side * 32, 7.8, -15]);
    wheel.rot[2] = Math.PI / 2;
  }

  const rearCurve = x => 25 + 0.0031 * x * x;
  const maskOutline = [[-80, 62], [80, 62], [83, 41], [76, 15], [59, 9], [21, 11], [10, 17],
    [0, 24], [-10, 17], [-21, 11], [-59, 9], [-76, 15], [-83, 41]];
  const eyeHoles = [-33, 33].map(x => S.rrect(x, 37, 46, 27, 5, 5));
  const {caps, sides} = G2.bevelPlate(maskOutline, eyeHoles, 2, 0.55, {});
  const rearMask = G2.merge([caps, sides]);
  G2.xf(rearMask, [0, 0, 0], [Math.PI / 2, 0, 0]);
  for (let i = 0; i < rearMask.p.length; i += 3) rearMask.p[i + 2] += rearCurve(rearMask.p[i]);
  mesh("recessedFaceplate", rearMask, face);

  const cushionMap = cv(128, 128);
  const paint = cushionMap.getContext("2d");
  paint.fillStyle = "#24252a";
  paint.fillRect(0, 0, 128, 128);
  for (let y = 8; y < 128; y += 16) {
    for (let x = 4; x < 124; x += 16) {
      paint.fillStyle = "#0c0c0f";
      paint.beginPath();
      paint.ellipse(x + (y % 32 === 8 ? 6 : 0), y, 1.5, 2.2, 0.35, 0, 2 * Math.PI);
      paint.fill();
    }
  }
  const upholstery = M({ color: [1, 1, 1], map: R.tex(cushionMap), rough: 0.82 });
  const padLine = [[-6,22],[-17,14],[-39,11],[-62,10],[-76,17],[-81,36],[-78,61],[-65,64],[-31,65],
    [0,65],[31,65],[65,64],[78,61],[81,36],[76,17],[62,10],[39,11],[17,14],[6,22]];
  const padPath = G2.catmull(padLine.map(([x, y]) => [x, y, rearCurve(x) + 3.5]), 5);
  const foam = G2.tube(padPath, 5, 12, { uvs: 0.045 });
  for (let i = 0; i < foam.uv.length; i += 2) foam.uv[i] *= 1.6;
  mesh("perforatedFaceCushion", foam, upholstery);
  const coating = M({ color: hex("#7ea9d8"), metal: 0.55, rough: 0.13, clear: 0.88, env: 1.1 });
  for (const x of [-33, 33]) {
    const eye = N("opticalAssembly");
    eye.pos = [x, 37, rearCurve(x) + 1.6];
    goggles.add(eye);
    mesh("eyeWell", G2.rbox(44, 25, 5, 4.5, 3), recess, [0, 0, -3.3], eye);
    const lens = mesh("convexLens", G2.sphere(8.7, 36, 16), coating, [0, 0, 0.5], eye);
    lens.scl = [1, 1, 0.39];
    for (const [radius, material, z] of [[11, charcoal, 0], [9.5, ridge, 1.7]]) {
      const ring = mesh("lensRetainer", G2.torus(radius, 0.85, 36, 10), material, [0, 0, z], eye);
      ring.rot[0] = Math.PI / 2;
    }
    mesh("diopterSlot", G2.rbox(11, 20, 2.4, 1.45, 2), charcoal, [x < 0 ? 14.5 : -14.5, 0, 1.4], eye);
  }
  function maskSurfaceAt(x, y) {
    let depth = rearCurve(x) + 2;
    const { p, i } = rearMask;
    for (let index = 0; index < i.length; index += 3) {
      const a = i[index] * 3, b = i[index + 1] * 3, c = i[index + 2] * 3;
      const bx = p[b] - p[a], by = p[b + 1] - p[a + 1];
      const cx = p[c] - p[a], cy = p[c + 1] - p[a + 1];
      const area = bx * cy - by * cx;
      if (Math.abs(area) < 1e-6) continue;
      const u = ((x - p[a]) * cy - (y - p[a + 1]) * cx) / area;
      const v = (bx * (y - p[a + 1]) - by * (x - p[a])) / area;
      if (u < 0 || v < 0 || u + v > 1) continue;
      depth = Math.max(depth, p[a + 2] * (1 - u - v) + p[b + 2] * u + p[c + 2] * v);
    }
    return depth;
  }
  const cardDepth = maskSurfaceAt(-33, 53.5);
  const sensorDepth = maskSurfaceAt(18, 55);
  mesh("microSDRecess", G2.rbox(14, 5.5, 2.2, 1.45, 4), ridge, [-33, 53.5, cardDepth]);
  mesh("microSDSlot", G2.rbox(11.2, 1.7, 1, 0.55, 3), recess, [-33, 53.5, cardDepth + 1.35]);
  mesh("standbySensor", G2.rbox(4.2, 3.1, 1.65, 0.65, 2), recess, [18, 55, sensorDepth + 0.5]);
  mesh("standbySensorWindow", G2.rbox(1.7, 1.3, 0.55, 0.25, 2), ridge, [18, 55, sensorDepth + 1.4]);

  for (const x of [-83, 83]) {
    const loop = beveled("strapLoop", S.rrect(0, 0, 10, 45, 2.1, 3), [S.rrect(0, 0, 3.4, 34, 1.2, 3)], 3, 0.75,
      ridge, [x, 36, 46]);
    loop.rot[0] = Math.PI / 2;
  }
  const strapPath = G2.catmull([[-83,36,47],[-94,29,69],[-89,13,104],[-56,13,132],[0,13,148],
    [56,13,132],[89,13,104],[94,29,69],[83,36,47]], 6);
  const strap = mesh("fabricHeadStrap", G2.tube(strapPath, 0, 0, { flat: [1.9, 22] }), MAT.leather);
  strap.ud.noFrame = true;

  goggles.ud = { receiver };
  part(goggles, {
    key: "goggles", name: PILOT_GOGGLES.name, cat: "el", sys: ["video"], level: 0,
    anchor: [0, 69, -17], short: "1280 × 960 display · adjustable optics · integrated DVR",
    lines: ["37° field of view, or 33° in race mode. IPD adjusts from 56 to 74 mm; focus from −4 D to +4 D.",
      PILOT_GOGGLES.receiver, "Use the goggles guide for power, recording and connector specifications."]
  });
  const detail = (key, name, anchor, short, lines) =>
    point(goggles, anchor, { key: "goggles." + key, name, parentKey: "goggles", short, lines, sys: ["video"], cat: "el" });
  detail("ant", "Analog receiver bay", [-64, 32, -48], "Removable 5 V receiver module", [PILOT_GOGGLES.receiver, "The front insert depicts the accessory shown in the reference. Antenna connectors depend on the fitted module."]);
  detail("cover", "Top controls", [38, 66, -15], "Power, fan, two menu joysticks and four push buttons", ["Left joystick opens the main menu. Right joystick opens the DVR menu.", "Dedicated buttons check battery, start or stop recording, and change receiver channel."]);
  detail("ports", "Side inputs and module interfaces", [84, 35, 3], "DC barrel, AV in, micro-HDMI and secondary bay", ["The opposite side carries audio out / mic in and a separate head-tracker connector.", "The secondary bay supports 5 V, SDIO and UART."]);
  detail("lens", "Eyepieces and diopter slots", [33, 38, rearCurve(33) + 4], "Independently adjustable IPD and focus", ["The underside carries the focus wheels and IPD sliders. A diopter slot is provided at each eyepiece."]);
  detail("dvr", "microSD slot and standby sensor", [-33, 53.5, cardDepth + 2], "DVR records H.264 MP4 at 50 or 60 fps", ["The card slot is inside the faceplate. The standby sensor is near the other eyepiece."]);
  return goggles;
}
