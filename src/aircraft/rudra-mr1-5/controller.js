  function smoothLoop(ctrl, n = 6) {
    const out = [];
    const P = ctrl;
    const L = P.length;
    for (let k = 0; k < L; k++) {
      const p0 = P[(k - 1 + L) % L], p1 = P[k], p2 = P[(k + 1) % L], p3 = P[(k + 2) % L];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map((i) => 0.5 * (2 * p1[i] + (-p0[i] + p2[i]) * t + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * t2 + (-p0[i] + 3 * p1[i] - 3 * p2[i] + p3[i]) * t3)));
      }
    }
    return out;
  }
const RUDRA_CONTROLLER = {
    name: "RUDRA 5 Controller",
    shell: "170 × 140 × 58 mm",
    weight: "309 g without batteries",
    power: "Two built-in 18650 Li-ion cells · 6.4–8.4 V",
    charge: "USB-C · up to 1.5 A · about 2 hours",
    connectivity: "Bluetooth 5 and USB-C",
    consumption: "150 mW typical",
    radio: "Removable 2.4 GHz Ghost module",
    compatibility: "The pictured module represents the ISM configuration. Use the compatible EW controller for the aircraft's IRONghost EW setup."
  };

  function buildRadio() {
    const radio = N("radio");
    const faceY = 40;
    const half = [[0, -48], [34, -50], [63, -44], [79, -30], [84, -9], [84, 26], [79, 59], [69, 82], [56, 90], [44, 81], [33, 55], [25, 33], [14, 24], [0, 23]];
    const perimeter = smoothLoop([...half, ...half.slice(1, -1).reverse().map(([x, z]) => [-x, z])], 5)
      .map(([x, z]) => [x, -z]);
    const add = (name, geometry, material, position, parent = radio) => {
      const node = N(name, geometry, material);
      node.pos = position;
      parent.add(node);
      return node;
    };
    const plate = (name, outline, holes, thickness, bevel, material, position, parent = radio) => {
      const geometry = G2.bevelPlate(outline, holes, thickness, bevel, {});
      return add(name, G2.merge([geometry.caps, geometry.sides]), material, position, parent);
    };
    const shellLower = M({ color: hex("#131418"), rough: 0.67 });
    const shellUpper = M({ color: hex("#17181d"), rough: 0.61, clear: 0.03 });
    const trim = M({ color: hex("#101114"), rough: 0.48 });
    const rubberGrip = M({ color: hex("#111216"), rough: 0.93, bump: R.tex(noiseTexture(128, 128, 32, false, 11)), bumpS: 0.045 });
    const anodizedRed = M({ color: hex("#b72b24"), metal: 0.7, rough: 0.27, clear: 0.52 });
    const green = M({ color: hex("#51ec70"), emis: [0.05, 0.75, 0.13], rough: 0.25 });
    const wells = [-49, 49].map(x => S.rrect(x, 12, 47, 41, 9, 5));

    plate("lowerShell", perimeter, [], 30, 9, shellLower, [0, 5, 0]);
    plate("shellSeam", perimeter, [], 1.4, 0.45, trim, [0, 33, 0]);
    plate("faceShell", perimeter, wells, 10, 4, shellUpper, [0, faceY - 10, 0]);

    const ribs = new Batch();
    for (const side of [-1, 1]) {
      for (const [i, [x, z]] of [[83, -11], [84, 0], [84, 11], [84, 22], [83, 33], [81, 44], [79, 55], [76, 66], [71, 76]].entries()) {
        const reach = i > 5 ? 12 : 16;
        const points = [[x - reach, 38, z], [x - 6, 37, z + 1], [x + 0.2, 32, z + 2], [x + 0.4, 24, z + 3], [x - 2, 16, z + 4], [x - 8, 9, z + 5]];
        const path = G2.catmull(points.map(([px, py, pz]) => [side * px, py, pz]), 5);
        ribs.add(rubberGrip, G2.tube(path, 1.25, 8));
      }
    }
    for (const node of ribs.nodes("texturedGripRibs")) radio.add(node);

    function gimbal(x) {
      const group = N("hallGimbal");
      group.pos = [x, faceY, -12];
      radio.add(group);
      plate("gimbalBezel", S.rrect(0, 0, 52, 46, 10, 5), [S.rrect(0, 0, 42, 36, 7, 5)], 2.6, 0.8, trim, [0, -0.35, 0], group);
      add("pivotCup", G2.lathe([[0, 0], [16, 0], [16, 3], [13.6, 6], [0, 6]], 36), shellLower, [0, -7, 0], group);
      const stick = N("stick");
      stick.pos[1] = -2;
      group.add(stick);
      add("stickCollar", G2.lathe([[0, 0], [5.1, 0], [5.1, 2], [4, 3.4], [0, 3.4]], 24), MAT.steel, [0, 0, 0], stick);
      add("redStickShaft", G2.lathe([[0, 0], [3.1, 0], [3, 5], [3.3, 10], [4.4, 14], [0, 14]], 28), anodizedRed, [0, 2.6, 0], stick);
      add("stickGrip", G2.lathe([[0, 0], [5, 0], [5.8, 2], [6.4, 7], [5.8, 9], [0, 9]], 20), trim, [0, 15, 0], stick);
      add("redStickCap", G2.cyl(5.8, 1.8, 32), anodizedRed, [0, 24, 0], stick);
      for (let i = 0; i < 10; i++) {
        const angle = i * Math.PI / 5;
        const x = Math.sin(angle), z = Math.cos(angle);
        add("capTooth", G2.lathe([[0, 0], [1.28, 0], [0, 2]], 4), anodizedRed, [x * 4.6, 24.8, z * 4.6], stick);
        add("gripRidge", G2.rbox(0.85, 5.8, 0.85, 0.22, 2), shellUpper, [x * 5.9, 19.8, z * 5.9], stick);
      }
      group.ud = { stick };
      return group;
    }
    const gl = gimbal(-49), gr = gimbal(49);

    for (const [x, letter] of [[-16, "A"], [16, "B"]]) {
      add("button" + letter, G2.rbox(12, 2.8, 9, 1.4, 3), trim, [x, faceY + 0.9, -33]);
      const mark = decal(7, 5.5, label(224, 176, [{ t: letter, s: 130, w: 800, c: "#b6bbc2" }]));
      mark.pos = [x, faceY + 2.36, -33];
      radio.add(mark);
    }
    const lanyard = plate("lanyardLoop", S.rrect(0, 0, 14, 25, 5, 5), [S.rrect(0, 0, 6, 15, 2.5, 5)], 6, 1.3, trim, [0, faceY, -7]);
    lanyard.rot[0] = -0.26;
    for (const x of [-7.5, -2.5, 2.5, 7.5]) {
      add("statusLEDSeat", G2.cyl(1.8, 0.45, 16), trim, [x, faceY + 0.2, 10]);
      add("statusLED", G2.cyl(1.3, 0.48, 16), green, [x, faceY + 0.45, 10]);
    }
    const brand = decal(37, 6.4, label(740, 128, [{ t: "RUDRA 5 CONTROLLER", s: 52, w: 900, c: "#e6e8ec" }]));
    brand.pos = [0, faceY + 0.028, 18];
    radio.add(brand);
    add("powerSwitch", G2.rbox(10.5, 4, 3.8, 1, 3), MAT.plasticGrey, [0, 25, 23.8]);

    const shoulders = new Batch();
    for (const side of [-1, 1]) {
      shoulders.add(trim, G2.rbox(16, 16, 10, 3, 3), [side * 52, 24, -45], [0, -side * 0.23, 0]);
      shoulders.add(shellUpper, G2.rbox(8, 18, 8, 2, 3), [side * 34, 23, -48], [0, -side * 0.14, side * 0.22]);
    }
    for (const node of shoulders.nodes("shoulderSwitches")) radio.add(node);
    add("usbCTrim", G2.rbox(10, 4.5, 1.8, 1.5, 3), MAT.steelDark, [0, 23, -50.3]);
    add("usbCRecess", G2.rbox(8.4, 3, 0.8, 1, 3), MAT.hole, [0, 23, -51.4]);
    add("usbCTongue", G2.rbox(5.5, 0.55, 0.7, 0.2, 2), MAT.plasticGrey, [0, 23, -51.85]);

    const module = N("rearRadioModule");
    module.pos = [0, 0, -29];
    radio.add(module);
    add("bayRim", G2.rbox(44, 5, 48, 3.5, 4), trim, [0, 3.9, 0], module);
    add("moduleCover", G2.rbox(38, 5, 43, 2.2, 3), shellUpper, [0, 1.3, -0.5], module);
    const vents = new Batch();
    for (const side of [-1, 1]) {
      for (let i = 0; i < 4; i++) vents.add(trim, G2.rbox(7.5, 0.35, 1.25, 0.5, 2), [side * 12, -1.35, -10 + i * 3], [0, side * 0.33, 0]);
    }
    for (const node of vents.nodes("moduleVents")) module.add(node);
    add("moduleLED", G2.cyl(1.8, 0.7, 20), green, [0, -1.45, 4], module);
    const moduleLabel = decal(29, 9, label(580, 180, [{ t: "GHOST 2.4 GHz", s: 64, w: 850, c: "#c9ccd3" }]));
    moduleLabel.rot[2] = Math.PI;
    moduleLabel.pos = [0, -1.23, 13];
    module.add(moduleLabel);
    add("antennaNeck", G2.rbox(15, 13, 34, 4, 4), shellUpper, [0, 5, -35], module);
    const antenna = plate("T-shapedAntenna", [[-38, 5], [-34, 11], [34, 11], [38, 5], [35, -10], [-35, -10]], [], 9, 3.3, shellUpper, [0, 4, -56], module);
    const rearId = decal(41, 8, label(820, 160, [{ t: "RUDRA 5 CONTROLLER", s: 62, w: 900, c: "#adb1ba" }]));
    rearId.rot[2] = Math.PI;
    rearId.pos = [0, 4.96, 10];
    radio.add(rearId);
    const screws = new Batch();
    for (const side of [-1, 1]) {
      for (const [x, z] of [[23, -20], [34, 14], [73, 31], [55, 76]]) {
        screws.add(trim, G2.cyl(2.8, 0.6, 20), [side * x, 4.8, z]);
        screws.add(MAT.screwBlack, screwM3(3, "socket", 2), [side * x, 4.95, z], [Math.PI, 0, 0]);
      }
    }
    for (const node of screws.nodes("rearAdjustmentPorts")) radio.add(node);

    radio.ud = { gl, gr, antenna };
    part(radio, {
      key: "radio", name: RUDRA_CONTROLLER.name, cat: "el", sys: ["rc"], level: 0,
      anchor: [0, 65, -4], short: "Gamepad-style body · Hall-effect gimbals · removable radio module",
      lines: [RUDRA_CONTROLLER.shell + " · " + RUDRA_CONTROLLER.weight + ".", RUDRA_CONTROLLER.connectivity + ". " + RUDRA_CONTROLLER.power + ".", RUDRA_CONTROLLER.compatibility]
    });
    const detail = (key, name, anchor, short, lines) => point(radio, anchor, { key: "radio." + key, name, parentKey: "radio", short, lines, sys: ["rc"], cat: "el" });
    detail("gimbal", "Hall-effect gimbals", [-49, faceY + 20, -12], "Two contactless stick assemblies", ["The Y-axis tension, ratchet and resistance adjust from the back. The classroom animates both sticks in Flight dynamics."]);
    detail("controls", "A/B buttons and status LEDs", [0, faceY + 2, -27], "Two buttons, four front LEDs and a power switch", ["Tap A to check the current profile or hold A to switch profiles. B manages the saved Bluetooth pairing. The four LEDs indicate battery and charging status."]);
    detail("sw", "Shoulder switches and USB-C", [-44, 25, -48], "L1 latches, R1 is momentary, and L2/R2 are three-position toggles", [RUDRA_CONTROLLER.charge + ". USB-C also supports simulator use."]);
    detail("lanyard", "Lanyard clip", [0, faceY + 6, -7], "Central lanyard attachment", ["The reference controller has a removable lanyard hook between the gimbals."]);
    detail("ant", "Rear radio module and T-shaped antenna", [0, 11, -83], RUDRA_CONTROLLER.radio, [RUDRA_CONTROLLER.compatibility]);
    return radio;
  }
