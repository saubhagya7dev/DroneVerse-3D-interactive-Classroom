  // src/guides.js
  var esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  var C = { red: "#c4161c", black: "#222", yellow: "#e0b000", white: "#bbb", grey: "#8a8b8e", green: "#1e9b3c", blue: "#1f5fd1", orange: "#ff7a00", brown: "#6e3f1c", nickel: "#9aa1a8", cell: "#2a4f9a", ink: "#1b1e24", mute: "#6b7280" };
  function svgWrap(w, h2, body) {
    return `<svg viewBox="0 0 ${w} ${h2}" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;max-height:60vh;font-family:system-ui,Arial,sans-serif">${body}</svg>`;
  }
  var T = (x, y, t, o = {}) => `<text x="${x}" y="${y}" font-size="${o.s || 12}" font-weight="${o.w || 600}" fill="${o.c || C.ink}" text-anchor="${o.a || "middle"}">${esc(t)}</text>`;
  var wire = (pts, c, w = 3) => `<polyline points="${pts.map((p) => p.join(",")).join(" ")}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  function packDiagram(S3, P, cellmAh = 5e3) {
    const cw = 46, gap = 30, x0 = 70, y0 = 100;
    const W = x0 * 2 + S3 * (P * cw) + (S3 - 1) * gap + 120;
    const H = 420;
    let b = "";
    const gx = (s) => x0 + s * (P * cw + gap);
    for (let s = 0; s < S3; s++) {
      const up = s % 2 === 0;
      for (let p = 0; p < P; p++) {
        const x = gx(s) + p * cw;
        b += `<rect x="${x + 4}" y="${y0 + 20}" width="${cw - 8}" height="150" rx="8" fill="${C.cell}"/>`;
        b += `<rect x="${x + 14}" y="${up ? y0 + 12 : y0 + 170}" width="${cw - 28}" height="8" rx="2" fill="#c9ccd1"/>`;
        b += T(x + cw / 2, y0 + 44, up ? "+" : "\u2212", { c: "#fff", s: 18 }) + T(x + cw / 2, y0 + 160, up ? "\u2212" : "+", { c: "#fff", s: 18 });
      }
      b += T(gx(s) + P * cw / 2, y0 + 246, `P-group ${s + 1}`, { s: 12 }) + T(gx(s) + P * cw / 2, y0 + 262, `${P} \xD7 parallel \xB7 ${(3.6 * (s + 1)).toFixed(1)} V`, { s: 10.5, c: C.mute, w: 500 });
      b += `<rect x="${gx(s) + 6}" y="${y0 + 4}" width="${P * cw - 12}" height="9" fill="${C.nickel}" opacity=".95"/>`;
      b += `<rect x="${gx(s) + 6}" y="${y0 + 177}" width="${P * cw - 12}" height="9" fill="${C.nickel}" opacity=".95"/>`;
    }
    for (let s = 0; s < S3 - 1; s++) {
      const top = s % 2 === 0;
      const y = top ? y0 + 4 : y0 + 177;
      b += `<rect x="${gx(s) + P * cw - 14}" y="${y}" width="${gap + 28}" height="9" fill="#7f8790"/>`;
    }
    const last2 = S3 - 1;
    const lastTop = last2 % 2 === 0;
    b += wire([[gx(0) + 10, y0 + 186], [gx(0) + 10, y0 + 290], [W - 96, y0 + 290]], C.black, 5) + T(W - 54, y0 + 294, "Pack \u2212", { s: 12 });
    const ly = lastTop ? y0 + 4 : y0 + 186;
    b += wire([[gx(last2) + P * cw - 10, ly], [gx(last2) + P * cw + 30, ly], [gx(last2) + P * cw + 30, y0 - 52], [W - 96, y0 - 52]], C.red, 5) + T(W - 54, y0 - 48, "Pack +", { s: 12 });
    const taps = [[gx(0) + 30, y0 + 186, "B0"]];
    for (let s = 0; s < S3 - 1; s++) {
      const top = s % 2 === 0;
      taps.push([gx(s) + P * cw + gap / 2, top ? y0 + 4 : y0 + 186, "B" + (s + 1)]);
    }
    taps.push([gx(last2) + P * cw - 22, ly, "B" + S3]);
    taps.forEach(([x, y, n], i) => {
      const topT = y < y0 + 100;
      const cy = y + (topT ? 4 : 5);
      const yy = topT ? y - 20 : y + 22;
      b += `<circle cx="${x}" cy="${cy}" r="3.5" fill="#dfe1e4" stroke="#888"/>` + wire([[x, cy], [x, yy]], i ? C.red : C.black, 2) + T(x, topT ? yy - 6 : yy + 13, n, { s: 10.5 });
    });
    const nom = (3.6 * S3).toFixed(1), full = (4.2 * S3).toFixed(1), ah = (cellmAh * P / 1e3).toFixed(1), wh = (3.6 * S3 * cellmAh * P / 1e3).toFixed(0);
    b += T(W / 2, 22, `${S3}S${P}P \xB7 ${nom} V nominal \xB7 ${full} V full \xB7 ${ah} Ah \xB7 ${wh} Wh`, { s: 15, w: 800 });
    b += T(W / 2, H - 8, `Balance plug: JST-XH ${S3 + 1}-pin (B0 black, B1\u2013B${S3} red) \xB7 grey bars = nickel series links \xB7 3.6 V nominal Li-ion cells`, { s: 11, c: C.mute, w: 500 });
    return svgWrap(W, H, b);
  }
  function boxes(list, w = 900, h2 = 330) {
    let b = "";
    for (const n of list) {
      if (n.line) {
        b += wire(n.line, n.c || C.ink, n.w || 3);
        if (n.t) b += T(n.tx, n.ty, n.t, { s: 10.5, c: n.tc || C.mute, w: 600, a: n.a || "middle" });
        continue;
      }
      b += `<rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="10" fill="${n.f || "#f3f5f8"}" stroke="${n.c || "#c9ced6"}"/>` + T(n.x + n.w / 2, n.y + n.h / 2 - (n.s ? 4 : -4), n.t, { s: 12.5, w: 700 }) + (n.s ? T(n.x + n.w / 2, n.y + n.h / 2 + 13, n.s, { s: 10.5, c: C.mute, w: 500 }) : "");
    }
    return svgWrap(w, h2, b);
  }
  function frameDiagram() {
    const layers = [
      ["Top-mounted battery straps + P50B 4S1P pack", "#c28b00"],
      ["Carbon-fibre centre body · dimensions not published", "#2a2d33"],
      ["Flight stack · Orqa FC 3030 F405 + 60A AM32 ESC", "#3b6fd6"],
      ["Four carbon-fibre arms · 2408 2200KV motors", "#1b1d22"],
      ["Four 5-inch propellers · props-out", "#3a3d42"],
      ["Front Orqa Justice camera · GPS · three RF antenna paths", "#565b63"]
    ];
    let b = T(450, 24, "RUDRA MR1- 5 · reference-based 3D assembly", { s: 15, w: 800 });
    layers.forEach(([t, c], i) => {
      const y = 48 + i * 42;
      b += `<rect x="170" y="${y}" width="560" height="22" rx="5" fill="${c}"/>` + T(450, y + 39, t, { s: 11.5, w: 600 });
    });
    b += T(450, 318, "Illustrative geometry only · manufacturer CAD and frame dimensions were not supplied", { s: 10.5, c: C.mute, w: 500 });
    return svgWrap(900, 340, b);
  }
  function fcWiring() {
    const L = [
      { x: 330, y: 110, w: 240, h: 120, t: "Orqa FC 3030 F405", s: "30.5 × 30.5mm mounting · STM32F405", f: "#eef3ff", c: "#9db6f0" },
      { x: 25, y: 18, w: 250, h: 58, t: "IRONghost Air Unit DS 5W", s: "5-pin JST-GH · GND / VID / VBAT / S" },
      { x: 25, y: 232, w: 250, h: 58, t: "Orqa Justice camera", s: "+5V / GND / VID1 or VID2" },
      { x: 650, y: 18, w: 225, h: 58, t: "GPS / Magnetometer", s: "+5V / GND / SCL / SDA / TX3 / RX3" },
      { x: 650, y: 124, w: 225, h: 58, t: "30x30 60A AM32 ESC", s: "8-pin JST-GH · GND / VBAT / MOT1–4 / TEL / CUR" },
      { x: 650, y: 232, w: 225, h: 58, t: "P50B 4S1P battery", s: "XT60 · direct VBAT distribution" },
      { line: [[275, 47], [330, 135]], c: C.yellow, t: "GND · VID · VBAT · S → TX1", tx: 285, ty: 93, a: "start" },
      { line: [[275, 261], [330, 190]], c: C.orange, t: "Camera +5V / GND / VID", tx: 285, ty: 291, a: "start" },
      { line: [[650, 47], [570, 130]], c: C.green, t: "GPS / I2C / UART", tx: 645, ty: 101, a: "end" },
      { line: [[650, 153], [570, 170]], c: C.black, t: "GND · VBAT · MOT1–4 · TEL · CUR", tx: 645, ty: 202, a: "end" },
      { line: [[650, 261], [570, 215]], c: C.red, t: "Battery power distribution", tx: 645, ty: 291, a: "end" }
    ];
    return boxes(L, 900, 330);
  }
  function chain(items, title) {
    const n = items.length;
    const w = 900;
    const bw = Math.min(150, (w - 40) / n - 20);
    let b = T(w / 2, 22, title, { s: 14, w: 800 });
    items.forEach(([t, s], i) => {
      const x = 20 + i * ((w - 40) / n) + 6;
      b += `<rect x="${x}" y="50" width="${bw}" height="66" rx="10" fill="#f3f5f8" stroke="#c9ced6"/>` + T(x + bw / 2, 78, t, { s: 12, w: 700 }) + T(x + bw / 2, 96, s, { s: 10, c: C.mute, w: 500 });
      if (i < n - 1) b += `<path d="M${x + bw + 2} 83 L${x + (w - 40) / n - 4} 83" stroke="${C.blue}" stroke-width="3" marker-end="url(#ar)"/>`;
    });
    return svgWrap(w, 140, `<defs><marker id="ar" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="${C.blue}"/></marker></defs>` + b);
  }
  function xt60Diagram() {
    let b = T(450, 24, "XT60 polarity (looking into the connector face)", { s: 14, w: 800 });
    const face = (x, lab2) => `<path d="M${x + 150} 60 L${x + 150} 160 L${x + 40} 160 L${x} 130 L${x} 90 L${x + 40} 60 Z" fill="#f4c300" stroke="#a38200" stroke-width="2"/><circle cx="${x + 45}" cy="110" r="20" fill="#e2b356" stroke="#7a5a00"/><circle cx="${x + 110}" cy="110" r="20" fill="#e2b356" stroke="#7a5a00"/>` + T(x + 45, 116, "\u2212", { s: 22, c: "#3a2a00" }) + T(x + 110, 116, "+", { s: 22, c: "#3a2a00" }) + T(x + 75, 188, lab2, { s: 12 });
    b += face(140, "Female (battery side)") + face(560, "Male (quad pigtail)");
    b += T(450, 230, "SQUARE end = +  \xB7  ANGLED (chamfered) end = \u2212   \xB7   red wire to the square-end cup", { s: 12.5, w: 700, c: C.red });
    return svgWrap(900, 250, b);
  }
  function motorDiagram() {
    const diagramOrder = [MOTORS[1], MOTORS[0], MOTORS[3], MOTORS[2]];
    let b = T(450, 24, "Props-out rotation viewed from above · nose left", { s: 14, w: 800 });
    const pts = [[330,100],[570,100],[330,215],[570,215]];
    pts.forEach(([x,y],i)=>{
      const motor = diagramOrder[i];
      const direction = motorDirection(motor);
      const clockwise = direction === "CW";
      const sweep = clockwise ? 1 : 0;
      b += `<path d="M${x - 49} ${y} a49 49 0 0 ${sweep} 98 0 a49 49 0 0 ${sweep} -49 ${clockwise ? 49 : -49}" fill="none" stroke="${C.yellow}" stroke-width="3" marker-end="url(#motorArrow)"/>`;
      b += `<circle cx="${x}" cy="${y}" r="42" fill="#25282d" stroke="#c89400" stroke-width="4"/>`;
      b += T(x,y-4,motor.k + " · " + motor.position,{s:13,w:800,c:"#fff"}) + T(x,y+17,direction,{s:12,w:700,c:C.yellow});
    });
    b += `<path d="M372 100 L528 100 M372 215 L528 215 M330 142 L330 173 M570 142 L570 173" stroke="#777" stroke-width="8" stroke-linecap="round"/>`;
    b += T(450, 285, "Propeller lettering faces upward · verify rotation with propellers removed", { s: 11.5, w: 600, c: C.mute });
    return svgWrap(900, 310, '<defs><marker id="motorArrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6 Z" fill="#f4c300"/></marker></defs>' + b);
  }
  var G3 = {};
  G3.frame = {
    title: "RUDRA MR1- 5 · 5-inch carbon-fibre frame",
    intro: "RUDRA MR1- 5 is presented here as Droneverse's product name for the five-inch multi-role quad platform described by the supplied aircraft reference. The manual shows a carbon-fibre body and arms, four motor stations, a front FPV camera, top-mounted battery straps, GPS and external antennas. It does not provide manufacturing CAD, a wheelbase value, or plate-thickness measurements.",
    market: [["RUDRA MR1- 5 frame reference", "5-inch · carbon-fibre body and arms", "This classroom model"], ["Published dimensions", "Not stated in supplied aircraft manual", "Do not use the visual model as a machining drawing"]],
    steps: ["Identify the four arm and motor positions and inspect the carbon-fibre surfaces for cracks or delamination.", "Check the FC/ESC stack mounting points and verify the supplied mounting hardware fits without forcing the boards.", "Route battery, camera, GPS and antenna leads away from propeller arcs and sharp carbon edges.", "Fit the battery straps through the frame slots and verify the pack cannot slide under acceleration or braking.", "For payload mounting, keep the centre of gravity near the centre of the aircraft; use the mounting method and fasteners described in the aircraft manual."],
    diagram: () => chain([["Carbon body", "Frame centre"], ["Four arms", "Motor mounts"], ["30x30 stack", "FC + ESC"], ["5-inch props", "Props-out"]], "RUDRA MR1- 5 airframe overview"),
    tips: ["The page model is an educational 3D approximation, not verified manufacturing CAD.", "The aircraft manual recommends a maximum payload of 1kg and keeping its centre of gravity near the aircraft centre.", "The manual recommends steel cable ties and screws for robust payload mounting; ordinary zip ties are described as less secure."]
  };
  G3.motor = {
    title: "Propulsion · 2408 2200KV motors",
    intro: "The aircraft manual specifies four 2408 2200KV motors and five-inch propellers. A 30x30 60A ESC with AM32 firmware is specified as the motor-drive controller.",
    market: [["Motor fitted in reference", "2408 · 2200KV", "Aircraft manual specification"], ["ESC fitted in reference", "30x30 · 60A · AM32", "Aircraft manual specification"]],
    steps: ["Remove all propellers before connecting the battery or using motor-test tools.", "Check each motor bell for roughness, shaft damage, loose fasteners and signs of winding damage.", "Verify the motor-to-ESC phase connections and inspect the three phase wires for abrasion or pinching.", "Use the FC configurator motor test to confirm motor order; stop immediately if the wrong motor responds.", "Confirm the rotation directions against the props-out diagram before fitting propellers."],
    diagram: () => chain([["FC F405", "Motor outputs"], ["60A AM32 ESC", "4 channels"], ["3 phase leads", "per motor"], ["2408 2200KV", "× 4"]], "Motor drive chain"),
    tips: ["Do not test with propellers installed.", "The supplied manuals do not specify motor shaft thread, motor mass, winding layout or peak current; do not infer these from the illustrative motor model."]
  };
  G3.prop = {
    title: "5-inch propellers · props-out",
    intro: "The MRM1-5 reference specifies five-inch propellers and a props-out layout. It identifies propellers marked 5144R as clockwise and 5144 as counter-clockwise.",
    market: [["5144R", "Clockwise (CW)", "Fit at CW motor positions"], ["5144", "Counter-clockwise (CCW)", "Fit at CCW motor positions"]],
    steps: ["Keep the battery disconnected and remove the propellers during all bench setup.", "Check the marking on each propeller; the lettering should face the top side as shown in the aircraft manual.", "Fit 5144R propellers at the clockwise stations and 5144 propellers at the counter-clockwise stations.", "For this props-out layout, the classroom diagram shows M2 and M3 rotating CW and M1 and M4 rotating CCW.", "After fitting, rotate each propeller by hand to confirm there is no contact with the frame, wiring or adjacent propeller arcs."],
    diagram: motorDiagram,
    tips: ["Do not rely on colour or visual blade shape alone; confirm the 5144 / 5144R marking.", "The manual's propeller diagram is the reference for installation direction."]
  };
  G3.battery = {
    title: "Battery · P50B 4S1P Li-ion",
    intro: "The aircraft manual identifies a P50B 4S1P Li-ion pack as the supplied battery and lists its mass as 321g. For the best range with a typical payload, it recommends a P50B 4S2P pack or a similar battery. Capacity and exact dimensions are not stated in the supplied aircraft manual.",
    market: [["Supplied pack", "P50B 4S1P Li-ion · 321g", "Aircraft manual"], ["Payload/range recommendation", "P50B 4S2P Li-ion or similar", "Aircraft manual"]],
    steps: ["Inspect the pack wrapper, leads and XT60 connector for damage before use.", "Confirm battery polarity and connector condition before connecting the pack to the aircraft.", "Secure the pack with both battery straps so it cannot shift in flight.", "Keep the battery position close to the centre of gravity; re-check balance after fitting a payload.", "Use a charger and charge profile specified for the exact battery pack; the aircraft manual does not state charge current or capacity."],
    diagram: () => chain([["P50B cells", "4S1P Li-ion"], ["XT60", "Battery output"], ["60A ESC", "Power bus"], ["FC + Air Unit", "Direct VBAT / regulated rails"]], "RUDRA MR1- 5 power path"),
    tips: ["The IRONghost Air Unit DS 5W is powered directly from battery voltage; do not substitute the FC 5V output.", "For the manual's payload/range recommendation, use a suitable 4S2P pack or equivalent."]
  };
  G3.xt60 = {
    title: "XT60 connectors",
    intro: "AMASS XT60: gold-plated 3.5 mm bullets in a yellow nylon housing, ~60 A burst rating. Polarity is encoded in the housing shape; the soldering decides whether it is right.",
    market: [["AMASS XT60 (genuine)", "gold-plated \xB7 high-temp nylon", "Clones may have loose contacts"], ["XT60H (with shell caps)", "snap-on covers for solder cups", "Neater"], ["XT90 / AS150", "for > 60 A", "Heavy lift builds"], ["XT30", "< 30 A", "3\u20135\u2033 quads"]],
    steps: ["Cut heat-shrink pieces for both wires first and slide them on.", "Plug the connector into a spare mate \u2013 keeps the pins aligned when hot.", "Tin the cups (fill them with solder), tin the 12 AWG wire ends.", "Heat the cup, insert the wire, hold still until the solder flows round it.", "Red wire to the SQUARE end (+), black to the ANGLED end (\u2212). Battery side = female, quad side = male.", "Shrink the tubing over the cups; check polarity with a multimeter before the first plug-in."],
    diagram: xt60Diagram,
    tips: ["A dull, grainy cup joint has high resistance \u2013 it melts under load.", "Never solder both wires of a live battery at the same time \u2013 cut and re-solder one wire at a time."]
  };
  G3.fc = {
    title: "Flight controller · Orqa FC 3030 F405",
    intro: "The Orqa FC 3030 F405 uses an STM32F405 processor and ICM-42688 IMU. The FC manual lists Betaflight and iNav support, 5V 2A BEC, two camera inputs, USB-C, standard OSD, 16MByte serial flash, GPS/Magnetometer connector, SiK radio interface, onboard barometric altimeter and AC beeper. The aircraft manual also lists ArduPilot as an option.",
    market: [["Flight controller fitted", "Orqa FC 3030 F405", "This aircraft reference"], ["Mounting hole centres", "30.5 × 30.5mm", "FC manual"], ["Power input", "2S–6S", "FC manual"], ["BEC", "5V 2A", "FC manual"]],
    steps: ["Mount the ESC on its supplied hardware and fit the FC above it using the silicone gummies as described by the FC manual.", "Connect the 8-pin JST-GH ESC harness; confirm the connector orientation and locking engagement.", "Connect the IRONghost Air Unit using the documented hybrid cable. Its S wire goes to an FC UART TX pin for Betaflight/iNav; use the RX convention specified for the firmware in use.", "Connect the GPS/Magnetometer module to the dedicated six-pin connector after confirming the module's exact pinout.", "Connect the Orqa Justice camera to one of the FC camera inputs and verify video/OSD operation before propeller installation.", "Calibrate battery voltage and current sensors in the configurator for the installed ESC; the FC manual says defaults apply when the Orqa 3030 ESC is used."],
    diagram: () => chain([["Orqa FC 3030 F405", "STM32F405"], ["IMU", "ICM-42688"], ["8-pin JST-GH", "ESC"], ["UART TX", "IRONghost S"], ["GPS / CAM", "Peripherals"]], "FC signal and connector overview"),
    tips: ["FC mounting gummies reduce propeller-induced sensor noise and protect sensors from shock.", "FC pinouts and connector names should be checked against the FC manual, pages 5–9.", "Do not assume a 9V rail or 5V 3A BEC; the supplied FC manual specifies 5V 2A."]
  };
  G3.esc = {
    title: "4-in-1 ESC · 30x30 60A AM32",
    intro: "The aircraft manual specifies a 30x30 60A ESC running AM32 firmware. The FC manual describes an eight-pin JST-GH ESC interface carrying battery ground, battery voltage, four motor signals, ESC telemetry and current sense.",
    market: [["ESC fitted in reference", "30x30 · 60A · AM32", "Aircraft manual"], ["FC-to-ESC interface", "8-pin JST-GH", "FC manual"]],
    steps: ["Keep all four propellers removed throughout ESC setup and motor testing.", "Inspect the ESC mounting, power input and motor phase connections for damage or loose joints.", "Connect the FC and ESC using the documented eight-pin cable; verify GND, VBAT, MOT1–MOT4, TEL and CUR assignments.", "Use the configured ESC firmware and protocol appropriate to this installed AM32 ESC; do not flash a firmware intended for another ESC target.", "Connect a smoke stopper for the first battery power-up and verify that no component heats unexpectedly.", "Use the FC configurator to verify motor order and rotation before installing propellers."],
    diagram: () => chain([["Battery", "XT60 / VBAT"], ["FC 8-pin", "MOT1–MOT4"], ["60A ESC", "AM32"], ["Motors", "3-phase outputs"]], "ESC power and control path"),
    tips: ["The supplied aircraft manual does not state ESC MOSFET count, MCU model, burst-current rating or detailed thermal limits.", "The FC manual pinout on page 6 identifies TEL and CUR in addition to the four motor signals."]
  };
  G3.rx = {
    title: "Control link · IRONghost integrated receiver",
    intro: "The IRONghost Air Unit DS 5W is an all-in-one control receiver and analog video transmitter. In the EW configuration used by this classroom, the default sub-GHz bands are 915MHz primary and 433MHz secondary/shadow. GHST is the protocol supported by the module and FC firmware ecosystem described in the manuals.",
    market: [["Control receiver", "Integrated in IRONghost Air Unit DS 5W", "No separate ELRS receiver in this product configuration"], ["Standard bands", "915MHz + 433MHz", "IRONghost manual"], ["Protocol", "GHST", "IRONghost manual"]],
    steps: ["Confirm that the aircraft is the IRONghost EW configuration and use the compatible EW controller controller as specified by the aircraft manual.", "On first power-up, the aircraft is described as entering binding mode by default.", "Start the bind process on the controller and allow the aircraft binding process to complete; the aircraft manual indicates approximately 30 seconds after power-up.", "Keep the transmitter throttle at its lowest position and the arm switch disengaged before binding.", "For Betaflight/iNav, connect the Air Unit S serial-data wire to an FC UART TX pin; for PX4/ArduPilot, follow the RX/TX convention documented for the firmware in use.", "After binding, verify control inputs, failsafe behaviour and telemetry before flight."],
    diagram: () => chain([["Compatible EW controller", "Pilot control"], ["IRONghost DS 5W", "Dual sub-GHz RX"], ["GHST serial", "UART"], ["FC F405", "Flight control"]], "Integrated control link"),
    tips: ["The aircraft manual states the EW variant requires its compatible controller.", "The standard bands are 915MHz and 433MHz; do not alter the band configuration without checking the applicable radio authorization and product configuration.", "This classroom does not include an ELRS RP1 receiver in the active hardware configuration."]
  };
  G3.vtx = {
    title: "Analog video · IRONghost Air Unit DS 5W",
    intro: "The Orqa Justice analog camera feeds the FC camera/OSD path, then the integrated IRONghost Air Unit DS 5W transmits analog video on 5.8GHz. The Air Unit's frequency range is approximately 5.5–6.0GHz and output selections are 25mW, 100mW, 350mW, 1W, 1.5W, 2.5W and 5W.",
    market: [["Camera", "Orqa Justice · 1200 TVL", "4:3 / 16:9 switchable"], ["Integrated video transmitter", "IRONghost Air Unit DS 5W", "5.8GHz analog · up to 5W"], ["Antenna connectors", "MMCX × 3", "Two control radios and one video RF path"]],
    steps: ["Remove the camera lens cap and connect the Orqa Justice camera to the FC camera input using the correct camera cable.", "Connect Air Unit GND, VID, VBAT and S as shown in the Air Unit / FC connection diagram; do not connect the FC 5V output or the Air Unit T wire when using the standard 5W hybrid cable.", "Feed the Air Unit directly from battery voltage (2S–6S; 5S–6S highly recommended).", "Fit a suitable 5.8GHz antenna to the VTX MMCX connector before applying power.", "Select the band, channel and output power using the compatible Ghost / IRONghost controller menu; the aircraft manual describes sending the settings to the drone.", "Use adequate airflow at high output. Do not leave the aircraft powered on the ground at maximum VTX power for more than 60 seconds without airflow."],
    diagram: () => chain([["Orqa Justice", "CVBS analog"], ["FC camera input", "OSD path"], ["IRONghost DS 5W", "Integrated 5.8GHz VTX"], ["MMCX antenna", "5.8GHz RF"], [PILOT_GOGGLES.name, "Compatible receiver module"]], "Analog video path"),
    tips: ["Always connect a suitable 5.8GHz antenna before powering the 5W Air Unit.", "The Air Unit reduces output power if its core temperature exceeds 85°C.", "Provide airflow during high-power operation; static bench operation can cause permanent damage."]
  };
  G3.gps = {
    title: "GPS & magnetometer interface",
    intro: "The aircraft manual lists GPS functionality. The Orqa FC 3030 F405 manual provides a dedicated GPS/Magnetometer connector, but the aircraft manual does not identify the installed GPS brand or chipset.",
    market: [["GPS function", "Listed in aircraft manual", "Module model not specified"], ["FC connector", "6-pin GPS/Magnetometer JST-GH", "FC manual"], ["Signals", "+5V · GND · SCL · SDA · TX3 · RX3", "FC pinout drawing"]],
    steps: ["Identify the actual GPS module and verify its connector orientation and pinout before plugging it in.", "Connect module power and ground to the FC GPS/Magnetometer port.", "Connect UART TX/RX and I2C SDA/SCL according to the module pinout and FC drawing.", "Mount the GPS module with clear sky visibility and away from high-current power wiring where practical.", "Check satellite reception and compass health in the selected flight-control firmware before relying on navigation modes."],
    diagram: () => chain([["GPS module", "GNSS"], ["UART", "TX3 / RX3"], ["I2C", "SCL / SDA"], ["FC F405", "Navigation data"]], "GPS / Magnetometer interface"),
    tips: ["Do not assume the pictured reference GPS board is the exact hardware supplied with every RUDRA unit.", "Confirm GPS and compass orientation and calibration in the selected FC firmware."]
  };
  G3.servo = {
    title: "Optional payload servo · not part of the supplied configuration",
    intro: "A servo may be added as an optional payload accessory, but the supplied RUDRA / FC manuals do not identify a fitted servo or servo output assignment. Treat this bench as an accessory-learning module, not as the standard aircraft wiring.",
    market: [["TowerPro-style SG90", "9 g \xB7 plastic gears \xB7 1.8 kg\xB7cm", "Light payloads"], ["MG90S", "metal gears", "Survives crashes"], ["EMAX ES08MA II", "metal gears, compact", "Popular in RC planes"], ["Digital servos", "faster, hold stronger", "Draw more current"]],
    steps: ["Mount the servo under the frame on a TPU bracket; make a release pin or hook on the horn.", "Solder a 3-pin header pigtail to the FC: brown \u2192 G, red \u2192 5V, orange \u2192 S9.", "Plug the servo's JR plug onto the header (brown to G).", "iNav/ArduPilot: assign S9 as a servo output and map it to an RC channel (a configured channel). Betaflight: remap S9 as SERVO and enable channel forwarding.", "Set end points so the servo does not stall against its stop.", "Test on the bench with props off."],
    diagram: () => chain([["Simulated control input", "CH6"], ["IRONghost GHST link", "CRSF"], ["FC mixer", "servo out"], ["GPIO1 pad", "50 Hz PWM"], ["SG90", "0\u2013180\xB0"]], "Servo control chain"),
    tips: ["Never power servos from the 3V3 pad.", "A stalled servo draws ~0.7 A and gets hot \u2013 adjust the end points."]
  };
  G3.radio = {
    title: RUDRA_CONTROLLER.name,
    intro: "The RUDRA 5 Controller has two Hall-effect gimbals, A and B buttons, four status LEDs, a lanyard clip, shoulder switches and a removable module bay. " + RUDRA_CONTROLLER.compatibility,
    specs: [
      ["Dimensions", RUDRA_CONTROLLER.shell], ["Weight", RUDRA_CONTROLLER.weight],
      ["Battery and voltage", RUDRA_CONTROLLER.power], ["Typical consumption", RUDRA_CONTROLLER.consumption],
      ["Connectivity", RUDRA_CONTROLLER.connectivity], ["Charging", RUDRA_CONTROLLER.charge],
      ["Reference radio module", RUDRA_CONTROLLER.radio]
    ],
    steps: [
      "Fit the supplied stick ends and wake the transmitter by connecting it to USB-C before switching it on for the first time.",
      "Use USB-C or Bluetooth for compatible simulator use. The status LEDs indicate the battery level and charging progress.",
      "Tap A to check the active control profile or hold it to switch profiles. Hold B until the red indicator runs to clear the saved Bluetooth pairing.",
      "The four LEDs show battery status when unplugged and pulse green while charging.",
      "For radio use, verify that the module and receiver belong to the same supported control system."
    ],
    diagram: () => chain([["Front", "Hall sticks, A/B, status LEDs"], ["Shoulders", "L1/R1 and L2/R2"], ["Rear", "Radio bay and gimbal adjusters"]], "Controller layout"),
    tips: ["The sticks are factory-calibrated. Recalibrate through the companion app after service if needed, and use a 1.5 mm hex driver for rear gimbal adjustment.", "Use the supplied manual and matching firmware utility for updates. Firmware update mode shows a white/blue/blue/white LED pattern."]
  };
  G3.goggles = {
    title: PILOT_GOGGLES.name,
    intro: "These goggles have dual adjustable eyepieces, a replaceable face cushion, two module bays, and a built-in DVR. " + PILOT_GOGGLES.receiver,
    specs: PILOT_GOGGLES.specs,
    steps: [
      "Adjust IPD and focus separately for each eye until the image feels comfortable. The adjustment controls are on the underside.",
      "Select the input for your setup. Analog reception requires the installed receiver module and matching channel. External video can use AV in or micro-HDMI.",
      "Press the left joystick for the main menu and the right joystick for DVR options. The fan button clears fogging and the battery button checks available power.",
      "Insert a microSD card in the faceplate slot with contacts facing up. Use Quick Record to start or stop capture from the input being viewed."
    ],
    diagram: () => chain([["Top", "Power, fan, DVR and menu controls"], ["Sides", "Receiver, expansion bay and I/O"], ["Faceplate", "Lenses, microSD and standby sensor"], ["Underside", "IPD, focus and cooling intakes"]], "Goggles layout"),
    tips: [
      "Clean the optics with the dry lens cloth. Cleaning liquids may damage the coating.",
      "Close the menu before powering off so changed settings are saved.",
      "The DVR saves five-minute segments and records video and audio from the selected input. Receiver-generated overlays can appear in the recording, while the goggles’ own on-screen indicators are excluded."
    ]
  };
  G3.hw = {
    title: "Mounts, straps & fasteners",
    intro: "Mounting hardware secures the supplied 321g P50B battery, positions GPS and RF antennas, and supports the carbon-fibre body. Exact fastener sizes are not published in the supplied aircraft manual.",
    market: [["Battery straps", "Top-mounted pack retention", "Shown in aircraft overview"], ["Payload mounting", "Steel cable ties + screws", "Recommended by aircraft manual"], ["Frame structure", "Carbon-fibre body and arms", "Aircraft manual"]],
    steps: ["Secure the battery with the supplied straps and check that it cannot shift.", "Inspect the carbon-fibre body and arms for cracks, delamination or loose hardware.", "Keep control and video antennas clear of the frame, power wiring and propeller arcs.", "For payload mounting, use steel cable ties and screws as recommended; keep its centre of gravity near the aircraft centre."],
    tips: ["Use the FC silicone mounting gummies as described in the FC manual.", "Verify motor fastener length against the actual installed motor and frame hardware."]
  };
  G3.cap = { title: "Optional input filter · verify actual ESC", intro: "A filter capacitor is not listed as standard equipment in the supplied RUDRA MR1- 5 reference material. The classroom's component is illustrative only.", market: [["Installed ESC revision", "Check its own manual / silkscreen", "Required before adding parts"], ["Capacitor value / voltage rating", "Not specified", "Do not infer from this model"]], steps: ["Inspect the actual ESC for marked CAP pads and polarity.", "Select components only from the ESC manufacturer's documentation.", "Have the power input inspected before first power-up."], tips: ["Do not use the illustrative 3D geometry as a soldering guide."] };
  G3.buzzer = { title: "Onboard AC beeper · FC 3030 F405", intro: "The supplied FC manual specifies an onboard AC beeper. It does not document an external buzzer connector or a separate buzzer model.", market: [["Onboard beeper", "Integrated on FC", "FC manual specification"], ["External lost-model buzzer", "Not specified", "Optional accessory only if separately approved"]], steps: ["Confirm the beeper function in the installed FC firmware.", "Do not connect an external buzzer to unverified pads or power rails."], tips: ["The detailed circuit and sounder specifications are not published in the supplied FC manual."] };
  G3.spool = {
    title: "Fibre spool \xB7 5 km G.657.A2",
    intro: "A fibre-optic drone carries its whole control and video link on a bobbin: kilometres of hair-thin single-mode fibre that pay out behind it. Nothing rotates \u2013 the fibre peels off the end of a static bobbin, like line off a spinning reel, so there is almost no drag and no RF to jam or detect.",
    market: [["Pre-wound FPV fibre spools 3 / 5 / 10 / 15 km", "G.657.A2 \xB7 250 \xB5m (or 0.4\u20130.5 mm reinforced)", "Usually sold matched to a sky/ground module pair"], ["Reinforced FPV fibre \u2248 0.4\u20130.5 mm", "tougher, several times the weight per km", "Shorter length for the same spool size"], ["Bare G.657.A2 on bulk reels", "wind your own on a winding machine", "Needs tension control and binder"], ["Choose by", "length \xD7 weight \xD7 rated payout speed", "5 km of 250 \xB5m fibre \u2248 0.33 kg"]],
    steps: ["Read the spool data sheet: fibre type, length, maximum payout speed and how the inner end is terminated.", "Bolt the printed sled to the rear 30.5 mm holes and the front side-plate holes (M3 \xD7 16, nylocs on top).", "Seat the canister in the sled with the eyelet to the rear and tighten both straps; the funnel must be clear of every prop arc.", "Fit the sky module to the front cap on its two nylon standoffs; lay the 900 \xB5m pigtail in a loose loop (\u2265 15 mm radius) to the FC/UPC port.", "Clean both connector end-faces, mate them and screw the FC coupling finger-tight.", "Anchor the outer end on the ground and connect it (splice + patch cord) to the ground module.", "Power up: LINK LED on both modules, then unplug the patch cord and confirm the FC enters failsafe."],
    diagram: () => chain([["Ground module", "TX 1550 nm"], ["Patch cord", "FC/UPC"], ["Fibre \u2264 5 km", "G.657.A2"], ["Spool eyelet", "axial payout"], ["Sky module", "TX 1310 nm"]], "Fibre path"),
    tips: ["Never let the fibre touch a prop \u2013 one wrap cuts it.", "G.657.A2 survives a 7.5 mm bend radius; kinks and knots still add loss or break it.", "A broken fibre is an instant link loss: decide what the FC does (GPS rescue or drop).", "Laid fibre stays in the environment \u2013 recover it where you can."]
  };
  G3.fibre = {
    title: "Fibre modules \xB7 sky + ground",
    intro: "Two optical transceivers turn one strand of fibre into a full-duplex link: each direction uses its own wavelength and the WDM filter inside each BOSA keeps them apart.",
    market: [["Analog (CVBS) fibre FPV kits", "video + CRSF / SBUS", "Lowest latency, most common"], ["HDMI fibre kits", "HD camera over HDMI", "Heavier, more power"], ["Ground modules", "AV / HDMI out \xB7 CRSF / SBUS / PPM in", "Must match the sky module"], ["Connectors", "FC/UPC, SC, LC or spliced", "Sky side is often spliced to save weight"]],
    steps: ["Sky module 6-pin: GND, VCC \u2190 FC VBAT (module must accept 7–26V), TX \u2192 FC RX1, RX \u2190 FC TX1, GND, VIDEO \u2190 FC VID2 pad (analog only).", "Betaflight: IRONghost GHST serial input \xB7 CRSF; OSD device MAX7456 (analog) or NONE (HDMI); confirm the FC VBAT rail and module voltage rating.", "Ground module: XT60 from a 4S pack, CRSF lead from the GX12 Nano bay, AV or HDMI to the goggles.", "EdgeTX: Internal RF OFF, External RF CRSF at the ground-module baud rate.", "Bench-test the link with a short patch cord before connecting the spool."],
    diagram: () => chain([["Legacy demo transmitter", "CRSF out"], ["Ground module", "TX 1550 nm"], ["One fibre", "WDM"], ["Sky module", "RX 1550 \xB7 TX 1310"], ["FC UART2", "CRSF"]], "One fibre, both directions"),
    tips: ["Never look into a lit fibre or connector \u2013 the laser light is invisible infrared.", "UPC (blue) and APC (green) connectors must never be mated together.", "Keep dust caps on every connector that is unplugged."]
  };
  G3.vtxA = {
    title: "Analog video · IRONghost Air Unit DS 5W",
    intro: "This RUDRA MR1- 5 classroom uses the analog-video configuration documented by the supplied aircraft and Air Unit manuals. It does not use a separate TBS Unify VTX or a digital MIPI camera system.",
    market: [["Camera", "Orqa Justice · 1200 TVL", "Fitted analog camera"], ["Video transmitter", "IRONghost Air Unit DS 5W", "Integrated control receiver + analog VTX"], ["Video RF", "5.8GHz · up to 5W", "Selectable power modes"]],
    steps: ["Connect camera +5V and GND to the camera power connector and camera video to the appropriate FC camera input.", "Use the FC camera/OSD path to pass the composite video toward the Air Unit video input.", "Use the documented 5-pin Air Unit hybrid cable: GND, VID, VBAT and S are used; T is listed as not currently used.", "For Betaflight/iNav, Air Unit S connects to FC UART TX. The manual notes that PX4/ArduPilot wiring convention may differ.", "Fit and inspect the 5.8GHz antenna, select a permitted channel and power level, and confirm reception on compatible analog goggles."],
    diagram: () => chain([["Justice camera", "CVBS"], ["FC", "Camera / OSD"], ["Air Unit DS 5W", "Analog VTX"], ["5.8GHz antenna", "MMCX"], [PILOT_GOGGLES.name, "Video receive"]], "RUDRA MR1- 5 analog video system"),
    tips: ["Do not power the Air Unit without an antenna.", "Air Unit power comes directly from VBAT, not the FC 5V BEC.", "Do not assume SmartAudio, a separate VTX table, MIPI, or MSP DisplayPort are used by this integrated system."]
  };
  G3.goggles04 = {
    title: "FPV goggles · 5.8GHz analog compatible",
    intro: "Generic analogue goggles are shown as an accessory placeholder. The supplied aircraft and Air Unit manuals do not identify a specific model.",
    market: [["Receiver format", "5.8GHz analog", "Match the Air Unit video output"], ["Specific goggles model", "Not specified", "Choose compatible receiver hardware"]],
    steps: ["Fit suitable 5.8GHz receive antennas.", "Select the same channel as the aircraft's Air Unit transmitter configuration.", "Check picture quality and failsafe indications before flight."],
    tips: ["No particular goggles brand or model is implied by this classroom rendering."]
  };
  var KEYMAP = {
    frame: "frame",
    bottomPlate: "frame",
    midPlate: "frame",
    topPlate: "frame",
    standoffs: "frame",
    sidePlateL: "frame",
    sidePlateR: "frame",
    armBracerF: "frame",
    armBracerR: "frame",
    frontPlate: "frame",
    backPlate: "frame",
    straps: "hw",
    gpsMast: "hw",
    battery: "battery",
    xt60: "xt60",
    fc: "fc",
    stack: "fc",
    esc: "esc",
    cap: "cap",
    rx: "rx",
    rxAnt: "rx",
    vtx: "vtx",
    cam: "vtx",
    antL: "vtx",
    antR: "vtx",
    gps: "gps",
    buzzer: "buzzer",
    servo: "servo",
    servoLink: "servo",
    radio: "radio",
    goggles: "goggles",
    spool: "spool",
    spoolSled: "spool",
    fibreLink: "spool",
    skyModule: "fibre",
    skyModuleHD: "fibre",
    groundStation: "fibre",
    groundStationHD: "fibre",
    fibreAnchor: "fibre",
    patchCord: "fibre",
    nanoAdapter: "fibre",
    crsfCable: "fibre",
    camHD: "fibre",
    hdmiCable: "goggles",
    vtxAnalog: "vtxA",
    antSMA: "vtxA",
    camAnalog: "vtxA",
    goggles04: "goggles04",
    avCable: "goggles04",
    fibre: "fibre",
    rc: "rx",
    // systems
    propulsion: "motor",
    motors: "esc",
    power: "battery",
    "power-hw": "battery",
    control: "fc",
    nav: "gps",
    video: "vtx",
    aux: "buzzer",
    mounts: "hw",
    fasteners: "hw"
  };
  var GCFG = { ctrl: "rf", video: "analog" };
  function setGuideCfg(c) {
    GCFG = c;
  }
  function guideFor(key) {
    if (!key) return null;
    const base = key.split(".")[0];
    if (base === "video") return G3.vtx;
    if (base === "rc") return G3.rx;
    if (/^motor|^arm/.test(base)) return /^arm/.test(base) ? G3.frame : G3.motor;
    if (/^prop/.test(base)) return G3.prop;
    const k = KEYMAP[base];
    return k ? G3[k] : null;
  }
  function renderGuide(g, tab) {
    if (!g) return "";
    if (tab === "specs") return tableHTML(g.specs, ["Feature", "Specification"]);
    if (tab === "market") return `<table class="gt"><tr><th>Option</th><th>Key specs</th><th>Notes</th></tr>${g.market.map((r) => `<tr><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join("")}</table><p class="gn">Examples of products sold for this role (2024\u20132026). Prices and availability change \u2013 compare current specs before buying.</p>`;
    if (tab === "build") return `<ol class="gs">${g.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>`;
    if (tab === "diagram") return g.diagram ? `<div class="gd">${g.diagram()}</div>` : '<p class="gn">No diagram for this part.</p>';
    if (tab === "tips") return `<ul class="gs">${(g.tips || []).map((s) => `<li>${esc(s)}</li>`).join("")}</ul>`;
    return `<p class="gi">${esc(g.intro)}</p>` + (g.diagram ? `<div class="gd">${g.diagram()}</div>` : "");
  }

