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

function drawRudra10Plan(ink, x, y, scale, light) {
  const line = light ? "#263742" : "#b9dae4";
  const detail = light ? "#5f6d6f" : "#7e9ba8";
  const accent = light ? "#83540c" : "#edc16a";
  ink.save();
  ink.translate(x, y);
  ink.scale(scale, scale);
  ink.lineWidth = 2;
  ink.lineJoin = "round";
  const trace = (points, color, close = false) => {
    ink.beginPath();
    for (const point of points) ink.lineTo(...point);
    if (close) ink.closePath();
    ink.strokeStyle = color;
    ink.stroke();
  };
  const rectangle = (x, y, width, depth, radius, color) => {
    ink.beginPath();
    ink.roundRect(x, y, width, depth, radius);
    ink.strokeStyle = color;
    ink.stroke();
  };

  const half = RUDRA10_UPPER_HALF;
  trace([...half, ...half.slice(1, -1).reverse().map(([x, z]) => [-x, z])], line, true);
  for (const side of [-1, 1]) for (const end of [-1, 1]) {
    ink.save();
    ink.scale(side, end);
    trace([[93, 89], [153, 138], [174, 140], [188, 150], [186, 164],
      [171, 167], [156, 155], [91, 111]], line);
    ink.translate(RUDRA10_MOTOR_X, RUDRA10_MOTOR_Z);
    ink.beginPath();
    ink.arc(0, 0, 16, 0, Math.PI * 2);
    ink.strokeStyle = line;
    ink.stroke();
    ink.beginPath();
    ink.arc(0, 0, 5, 0, Math.PI * 2);
    ink.strokeStyle = accent;
    ink.stroke();
    ink.rotate(-RUDRA10_PROP_REST_ANGLE);
    for (let blade = 0; blade < 2; blade++) {
      ink.rotate(Math.PI);
      ink.beginPath();
      ink.moveTo(12, 5);
      ink.bezierCurveTo(49, 2, 125, -3, 127, -16);
      ink.bezierCurveTo(123, -28, 72, -26, 12, -7);
      ink.strokeStyle = line;
      ink.stroke();
    }
    ink.restore();
  }
  // Draw both arrow directions in the plan's unmirrored overhead coordinates.
  const rotationInk = light ? "#962f26" : "#ffa089";
  for (const station of RUDRA10_MOTOR_STATIONS) {
    const centerX = station.side * 229, centerY = station.end * 179;
    const direction = motorDirection(station);
    const cw = direction === "CW";
    const start = cw ? -2.7 : -0.44, end = cw ? 1.48 : -4.62;
    const radius = 19;
    ink.strokeStyle = rotationInk;
    ink.fillStyle = rotationInk;
    ink.lineWidth = 2.7;
    ink.beginPath();
    ink.arc(centerX, centerY, radius, start, end, !cw);
    ink.stroke();
    const tipX = centerX + Math.cos(end) * radius, tipY = centerY + Math.sin(end) * radius;
    ink.save();
    ink.translate(tipX, tipY);
    ink.rotate(end + (cw ? Math.PI / 2 : -Math.PI / 2));
    ink.beginPath();
    ink.moveTo(4.4, 0);
    ink.lineTo(-5, -4);
    ink.lineTo(-5, 4);
    ink.closePath();
    ink.fill();
    ink.restore();
    ink.font = "700 17px Consolas, monospace";
    ink.textAlign = "center";
    ink.fillText("M" + station.number + " " + direction, centerX, centerY + (station.end < 0 ? -29 : 36));
  }
  ink.textAlign = "left";
  ink.lineWidth = 2;
  for (const station of RUDRA10_BATTERY.strapStations) {
    for (const side of [-1, 1]) rectangle(side * RUDRA10_STRAP_SLOT_X - 1.45, station - 11.5, 2.9, 23, 1.4, line);
    rectangle(-34, station - 10.5, 68, 21, 3, accent);
  }
  ink.setLineDash([5, 4]);
  const { width, length, z } = RUDRA10_BATTERY;
  rectangle(-width / 2, z - length / 2, width, length, 4, detail);
  ink.setLineDash([]);
  rectangle(-14, -137, 28, 28, 6, line);
  rectangle(-24, 64, 48, 14, 3, accent);
  for (const side of [-1, 1]) {
    ink.beginPath();
    ink.arc(side * 38, -81, 5, 0, Math.PI * 2);
    ink.strokeStyle = accent;
    ink.stroke();
  }
  ink.setLineDash([4, 6]);
  trace([[-RUDRA10_MOTOR_X, -RUDRA10_MOTOR_Z], [RUDRA10_MOTOR_X, RUDRA10_MOTOR_Z]], detail);
  ink.setLineDash([]);
  ink.font = "700 17px Consolas, monospace";
  ink.fillStyle = accent;
  ink.fillText("465 mm", 45, 36);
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

  panel(100, 280, 470, 424, "RUDRA 10 · TOP VIEW");
  drawRudra10Plan(ink, 335, 503, 0.68, light);
  print("465 mm motor diagonal · 10-inch two-blade props", 121, 678, 17, accent, true);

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
