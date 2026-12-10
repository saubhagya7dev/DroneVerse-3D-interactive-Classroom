const tabletopParts = [
  "Carbon-fibre frame",
  "Brushless motors × 4",
  "5-inch propellers × 4",
  "Flight controller",
  "4-in-1 ESC",
  "FPV camera",
  "Video transmitter",
  "GPS module",
  "4S Li-ion battery",
];

// The atlas contains six line drawings cropped from the supplied manuals and catalog.
// Its transparent background lets the same artwork take on either tabletop palette.
const tabletopDrawings = [
  [6, 36, 500, 312],
  [602, 4, 332, 376],
  [1029, 113, 502, 150],
  [28, 390, 452, 370],
  [516, 421, 500, 313],
  [1035, 435, 479, 277],
];
let tabletopArtwork;

function paintTabletopDrawings(floor, light, refresh) {
  tabletopArtwork ??= new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = "{{TABLETOP_WIREFRAMES}}";
  });

  tabletopArtwork.then(image => {
    const ink = floor.getContext("2d");
    const color = light ? "#000" : "#c1d9e3";
    const title = light ? "#000" : "#9fafb8";
    const accent = light ? "#000" : "#a59a7d";
    const border = light ? "#78664544" : "#a3c5d632";
    const wash = light ? "#fff7df30" : "#070e1538";
    const atlas = cv(image.width, image.height);
    const tint = atlas.getContext("2d");
    tint.drawImage(image, 0, 0);
    // Reinforce the faint outlines in the supplied head strap illustration.
    const [left, top, width, height] = tabletopDrawings[4];
    tint.drawImage(image, left, top, width, height, left, top, width, height);
    tint.globalCompositeOperation = "source-in";
    tint.fillStyle = color;
    tint.fillRect(0, 0, atlas.width, atlas.height);

    function text(value, x, y, font, fill, spacing = "0px") {
      ink.font = font;
      ink.fillStyle = fill;
      ink.letterSpacing = spacing;
      ink.fillText(value, x, y);
    }

    function rule(x, y, length, fill) {
      ink.fillStyle = fill;
      ink.fillRect(x, y, length, 1);
    }

    function heading(value, x, y, width) {
      text(value, x, y, "700 19px Arial", title);
      rule(x, y + 9, width, border);
      rule(x, y + 9, 38, accent);
    }

    function panel(x, y, w, h, caption) {
      const bevel = 10;
      ink.beginPath();
      ink.moveTo(x, y);
      ink.lineTo(x + w - bevel, y);
      ink.lineTo(x + w, y + bevel);
      ink.lineTo(x + w, y + h);
      ink.lineTo(x + bevel, y + h);
      ink.lineTo(x, y + h - bevel);
      ink.closePath();
      ink.fillStyle = wash;
      ink.fill();
      ink.lineWidth = 1;
      ink.strokeStyle = border;
      ink.stroke();
      text(caption, x + 13, y + 21, "700 12px Arial", accent, "0.9px");
      rule(x + 13, y + 30, w - 26, border);
    }

    function drawing(index, caption, x, y, w, h) {
      panel(x, y, w, h, caption);
      const [left, top, width, height] = tabletopDrawings[index];
      const scale = Math.min((w - 26) / width, (h - 48) / height);
      const drawnW = width * scale;
      const drawnH = height * scale;
      ink.save();
      ink.globalAlpha = light ? 0.76 : 0.52;
      ink.drawImage(atlas, left, top, width, height,
        x + (w - drawnW) / 2, y + 36 + (h - 48 - drawnH) / 2, drawnW, drawnH);
      ink.restore();
    }

    // Read from the table edge facing the opening camera.
    ink.save();
    ink.translate(floor.width, floor.height);
    ink.rotate(Math.PI);
    heading("RUDRA MR1- 5", 153, 162, 370);
    drawing(0, "ISOMETRIC VIEW", 153, 188, 370, 218);
    drawing(1, "TOP VIEW", 153, 420, 183, 189);
    drawing(2, "SIDE VIEW", 153, 623, 183, 111);
    panel(350, 420, 173, 314, "AIRCRAFT PARTS");
    tabletopParts.forEach((part, index) => {
      const baseline = 475 + index * 28;
      rule(363, baseline - 4, 5, accent);
      text(part, 375, baseline, "14px Arial", color);
    });

    // Keep the middle sightline clear of the aircraft and its floating labels.
    heading("RUDRA 5 Controller", 530, 115, 188);
    drawing(3, "CONTROL FACE", 530, 141, 188, 158);

    heading("FPV.One Pilot Goggles", 1242, 322, 240);
    drawing(4, "SHELL AND HEAD STRAP", 1242, 348, 240, 150);
    drawing(5, "EYEPIECE SIDE", 1226, 736, 256, 158);
    ink.restore();
    refresh();
  }).catch(() => console.warn("The tabletop drawings could not be displayed."));
}

function drawRudra10EngineeringGrid(ink, x, y, width, height, light, step) {
  ink.save();
  ink.translate(x, y);
  const minor = light ? "#4764611b" : "#8dc6df18";
  const major = light ? "#47646142" : "#91d1ea32";
  for (const [axis, limit, extent] of [[0, width, height], [1, height, width]]) {
    for (let i = 1; i * step < limit; i++) {
      const v = i * step;
      ink.beginPath();
      ink.moveTo(axis ? 0 : v, axis ? v : 0);
      ink.lineTo(axis ? extent : v, axis ? v : extent);
      ink.strokeStyle = i % 4 === 0 ? major : minor;
      ink.stroke();
    }
  }
  ink.strokeStyle = major;
  ink.strokeRect(0.5, 0.5, width - 1, height - 1);
  ink.restore();
}

function drawRudra10Plan(ink, x, y, scale, light) {
  const line = light ? "#1e3138" : "#e3f2f4";
  const detail = light ? "#50707a" : "#83a9b8";
  const ghost = light ? "#55747b44" : "#9bd5ed37";
  const fill = light ? "#e3e9e6" : "#12252f";
  const accent = light ? "#805309" : "#f3c76f";
  const rotation = light ? "#963d28" : "#ffab8e";
  ink.save();
  ink.translate(x, y);
  ink.scale(scale, scale);
  ink.lineJoin = "round";
  ink.lineCap = "round";

  function stroke(color, weight) {
    ink.strokeStyle = color;
    ink.lineWidth = light ? weight * 1.22 : weight;
    ink.stroke();
  }

  function trace(points, color, weight = 1.2, closed = false) {
    ink.beginPath();
    ink.moveTo(...points[0]);
    for (const point of points.slice(1)) ink.lineTo(...point);
    if (closed) {
      ink.closePath();
      ink.fillStyle = fill;
      ink.fill();
    }
    stroke(color, weight);
  }

  function ring(x, z, radius, color, weight = 1) {
    ink.beginPath();
    ink.arc(x, z, radius, 0, Math.PI * 2);
    stroke(color, weight);
  }

  function capsule(x, z, width, depth, radius, color) {
    ink.beginPath();
    ink.roundRect(x, z, width, depth, radius);
    stroke(color, 1.2);
  }

  function note(text, x, z, color = accent, size = 15, align = "center") {
    ink.font = "700 " + size + "px Consolas, monospace";
    ink.textAlign = align;
    ink.fillStyle = color;
    ink.fillText(text, x, z);
  }

  ink.setLineDash([4, 7]);
  trace([[0, -251], [0, 251]], ghost);
  trace([[-288, 0], [288, 0]], ghost);
  for (const station of RUDRA10_MOTOR_STATIONS) {
    ring(station.side * RUDRA10_MOTOR_X, station.end * RUDRA10_MOTOR_Z, 127, ghost);
  }
  ink.setLineDash([]);

  for (const { side, end } of RUDRA10_MOTOR_STATIONS) {
    const arm = rudra10ArmPlan(side, end);
    ink.save();
    ink.translate(arm.rootX, arm.rootZ);
    ink.rotate(arm.heading);
    trace(arm.outline, line, 1.7, true);
    trace([[69, -10], [94, -9], [106, -6], [106, 6], [95, 9], [69, 10]], detail, 1.1, true);
    for (const z of [-3.7, 0, 3.7]) {
      trace([[111, z], [124, z], [arm.length - 17, z]], detail, 0.9);
    }
    for (const dx of [-8, 8]) for (const z of [-8, 8]) ring(arm.length + dx, z, 1.7, detail, 0.85);
    ink.restore();
  }

  const half = RUDRA10_UPPER_HALF;
  trace([...half, ...half.slice(1, -1).reverse().map(([x, z]) => [-x, z])], line, 2, true);
  for (const side of [-1, 1]) {
    for (const [x, z] of RUDRA10_UPPER_FASTENERS) {
      ring(side * x, z, 2.35, detail, 0.95);
      ring(side * x, z, 0.95, line, 0.75);
    }
    ring(side * 53, -79, 7.3, accent, 1.25);
    ring(side * 53, -79, 3.6, detail, 1);
    trace([[side * 53, -79], [side * 71, -79]], detail);
    for (const z of RUDRA10_BATTERY.strapStations) {
      capsule(side * RUDRA10_STRAP_SLOT_X - 1.45, z - 11.5, 2.9, 23, 1.4, line);
    }
  }

  const pack = RUDRA10_BATTERY;
  ink.setLineDash([3, 3]);
  capsule(-pack.width / 2, pack.z - pack.length / 2, pack.width, pack.length, 4, detail);
  ink.setLineDash([]);
  for (const z of pack.strapStations) capsule(-34, z - 10.5, 68, 21, 3, accent);
  capsule(-21, -133, 42, 49, 9, detail);
  capsule(-8, -141, 16, 11, 4, line);
  capsule(-25, 65, 50, 13, 3, accent);
  for (const [center, width] of [[-16, 10], [0, 16], [16, 10]]) {
    capsule(center - width / 2, 68, width, 7, 1.8, detail);
  }
  trace([[-5, 80], [-5, 100], [5, 100], [5, 80]], line, 1.2, true);
  trace([[0, 100], [0, 133]], detail, 1.2);
  ring(0, 136, 7, detail);

  for (const { side, end, number, dir } of RUDRA10_MOTOR_STATIONS) {
    ink.save();
    ink.translate(side * RUDRA10_MOTOR_X, end * RUDRA10_MOTOR_Z);
    ring(0, 0, 18, line, 1.8);
    ring(0, 0, 13, detail);
    ring(0, 0, 6.2, accent, 1.1);
    ink.rotate(-side * end * RUDRA10_PROP_REST_ANGLE);
    for (let blade = 0; blade < 2; blade++) {
      ink.rotate(Math.PI);
      ink.beginPath();
      ink.moveTo(8, 4);
      ink.bezierCurveTo(28, 1, 95, 3, 121, -7);
      ink.bezierCurveTo(144, -17, 96, -29, 55, -17);
      ink.bezierCurveTo(34, -11, 16, -5, 8, -5);
      ink.closePath();
      ink.fillStyle = fill;
      ink.fill();
      stroke(line, 1.55);
      ink.beginPath();
      ink.moveTo(10, -1);
      ink.bezierCurveTo(42, -3, 81, -18, 120, -11);
      stroke(detail, 0.8);
    }
    ink.restore();

    const cx = side * 239, cz = end * 177, radius = 16;
    const cw = dir < 0;
    const first = cw ? -2.66 : -0.48, last = cw ? 1.25 : -4.39;
    ink.beginPath();
    ink.arc(cx, cz, radius, first, last, !cw);
    stroke(rotation, 2.4);
    ink.save();
    ink.translate(cx + Math.cos(last) * radius, cz + Math.sin(last) * radius);
    ink.rotate(last + (cw ? Math.PI / 2 : -Math.PI / 2));
    ink.beginPath();
    ink.moveTo(4, 0);
    ink.lineTo(-4.5, -3.7);
    ink.lineTo(-4.5, 3.7);
    ink.closePath();
    ink.fillStyle = rotation;
    ink.fill();
    ink.restore();
    note("M" + number + " · " + motorDirection({ dir }), cx, cz + (end < 0 ? -26 : 33), rotation);
  }

  // The published 465 mm measurement runs between opposing motor centres.
  ink.setLineDash([5, 5]);
  trace([[-RUDRA10_MOTOR_X, -RUDRA10_MOTOR_Z], [RUDRA10_MOTOR_X, RUDRA10_MOTOR_Z]], accent, 0.95);
  ink.setLineDash([]);
  for (const side of [-1, 1]) {
    const x = side * RUDRA10_MOTOR_X, z = side * RUDRA10_MOTOR_Z;
    trace([[x - 6, z + 7], [x + 6, z - 7]], accent, 1.15);
  }
  note("465 mm", 78, 42, accent, 16);
  trace([[0, -181], [0, -207], [-4.5, -199]], accent, 1.35);
  trace([[0, -207], [4.5, -199]], accent, 1.35);
  note("NOSE", 0, -218, accent, 13);
  ink.restore();
}

function paintRudra10Tabletop(floor, light) {
  const ink = floor.getContext("2d");
  const heading = light ? "#263742" : "#e5edf0";
  const body = light ? "#354852" : "#c2d0d7";
  const accent = light ? "#865708" : "#edc16a";
  const border = light ? "#9d967f" : "#586c77";
  const wash = light ? "#f3efe1dc" : "#192229e8";
  ink.save();
  ink.translate(floor.width, floor.height);
  ink.rotate(Math.PI);

  const print = (content, x, y, size, color, bold = false) => {
    ink.font = `${bold ? "700 " : ""}${size}px Arial`;
    ink.fillStyle = color;
    ink.fillText(content, x, y);
  };
  const panel = (x, y, width, height, title) => {
    ink.fillStyle = wash;
    ink.strokeStyle = border;
    ink.lineWidth = 1;
    ink.fillRect(x, y, width, height);
    ink.strokeRect(x, y, width, height);
    print(title, x + 20, y + 31, 20, heading, true);
    ink.fillStyle = accent;
    ink.fillRect(x + 20, y + 45, width - 40, 1);
  };

  panel(100, 280, 470, 462, "RUDRA 10 / AIRFRAME");
  const planBackground = light ? "#edf2ef" : "#10232e";
  ink.fillStyle = planBackground;
  ink.fillRect(120, 337, 430, 344);
  drawRudra10EngineeringGrid(ink, 120, 337, 430, 344, light, 12.5);
  drawRudra10Plan(ink, 335, 510, 0.61, light);
  print("TOP VIEW", 121, 706, 16, heading, true);
  print("M1–M4 rotation viewed from above", 230, 706, 14, body);
  print("465 mm motor diagonal  /  10-inch propellers", 121, 729, 15, accent, true);

  const aircraftParts = RUDRA10_COMPONENTS.filter(part => part.type !== "Equipment");
  const equipment = RUDRA10_COMPONENTS.filter(part => part.type === "Equipment");
  const list = (x, y, width, title, parts) => {
    panel(x, y, width, 70 + parts.length * 43, title);
    for (const [index, part] of parts.entries()) {
      const baseline = y + 74 + index * 43;
      print(part.name, x + 20, baseline, 16, heading, true);
      ink.textAlign = "right";
      print(part.qty, x + width - 20, baseline, 14, accent);
      ink.textAlign = "left";
      print(part.deck, x + 20, baseline + 18, 14, body);
    }
  };
  list(1030, 122, 470, "AIRCRAFT PARTS", aircraftParts);
  list(100, 104, 470, "CLASSROOM EQUIPMENT", equipment);
  ink.restore();
}
