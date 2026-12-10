const SHOWROOM_GOLD = "#fdc300";
const SHOWROOM_LIGHT_BASE = "#E3DCC5";

function buildShowroom(appearance, aircraft = "rudra5") {
  const isRudra10 = aircraft === "rudra10";
  const light = appearance === "light";
  const gold = light ? "#946213" : SHOWROOM_GOLD;
  const headingInk = light ? "#000" : "#ecf1f4";
  const bodyInk = light ? "#000" : "#b8c7ce";
  const accentInk = light ? headingInk : gold;
  const room = N(light ? "lightShowroom" : "darkShowroom");
  room.ud.always = true;
  const logo = document.querySelector(light ? "#title .light-brand-logo" : "#title .brand-logo");

  function drawLogo(context, x, y, width) {
    if (logo.naturalWidth) {
      context.drawImage(logo, x, y, width, width * logo.naturalHeight / logo.naturalWidth);
    }
  }

  function exhibit(name, geometry, material, position = [0, 0, 0]) {
    const node = N(name, geometry, material);
    node.pos = position;
    node.ud.nopick = true;
    node.cast = false;
    room.add(node);
    return node;
  }

  function paintTexture(canvas, unlit = true) {
    return M({ color: [1, 1, 1], map: R.tex(canvas, { repeat: false, mip: true }), rough: 0.92, unlit });
  }

  function trace(context, points, color, width = 1) {
    context.strokeStyle = color;
    context.lineWidth = width;
    context.beginPath();
    for (const [i, [x, y]] of points.entries()) {
      if (i === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    }
    context.stroke();
  }

  const floor = cv(1600, 1200);
  const floorInk = floor.getContext("2d");
  const floorGradient = floorInk.createRadialGradient(710, 565, 100, 760, 590, 965);
  floorGradient.addColorStop(0, light ? "#efe9d7" : "#303940");
  floorGradient.addColorStop(0.58, light ? SHOWROOM_LIGHT_BASE : "#1c242b");
  floorGradient.addColorStop(1, light ? "#cbbf9e" : "#111519");
  const floorGrid = light ? "#79664226" : "#a6bac00e";
  floorInk.fillStyle = floorGradient;
  floorInk.fillRect(0, 0, floor.width, floor.height);
  for (let x = 0; x <= floor.width; x += 65) trace(floorInk, [[x, 0], [x, floor.height]], floorGrid);
  for (let y = 0; y <= floor.height; y += 65) trace(floorInk, [[0, y], [floor.width, y]], floorGrid);
  for (const [sx, sy] of [[1,1],[-1,1],[1,-1],[-1,-1]]) {
    floorInk.save();
    floorInk.translate(sx > 0 ? 71 : floor.width - 71, sy > 0 ? 63 : floor.height - 63);
    floorInk.scale(sx, sy);
    trace(floorInk, [[0, 145], [0, 28], [28, 0], [174, 0]], gold, 3);
    trace(floorInk, [[12, 101], [12, 34], [34, 12], [121, 12]], light ? "#94621370" : "#fdc30064", 1.5);
    floorInk.restore();
  }
  const floorCenter = [800, 600];
  for (const [radius, color, width] of [[206, light ? "#78684940" : "#c5d9df25", 1.6], [219, light ? "#94621360" : "#fdc30035", 1.2], [262, light ? "#7868492d" : "#c5d9df15", 1]]) {
    floorInk.beginPath();
    floorInk.arc(...floorCenter, radius, 0, Math.PI * 2);
    floorInk.strokeStyle = color;
    floorInk.lineWidth = width;
    floorInk.stroke();
  }
  for (let tick = 0; tick < 72; tick++) {
    const angle = tick * Math.PI / 36;
    const inner = tick % 6 === 0 ? 245 : 254;
    const at = radius => [floorCenter[0] + Math.cos(angle) * radius, floorCenter[1] + Math.sin(angle) * radius];
    trace(floorInk, [at(inner), at(262)], tick % 6 === 0 ? (light ? "#94621390" : "#fdc30065") : (light ? "#78684940" : "#aec6d222"), 1.5);
  }
  const deck = paintTexture(floor);
  const deckMark = new Image();
  deckMark.onload = () => {
    const width = 124;
    const height = width * deckMark.naturalHeight / deckMark.naturalWidth;
    floorInk.drawImage(deckMark, floorCenter[0] - width / 2, floorCenter[1] - height / 2, width, height);
    deck.map.dirty = true;
  };
  deckMark.src = light ? "{{TABLE_MARK_LIGHT}}" : "{{TABLE_MARK_DARK}}";
  if (isRudra10) {
    paintRudra10Tabletop(floor, light);
    deck.map.dirty = true;
  } else {
    paintTabletopDrawings(floor, light, () => { deck.map.dirty = true; });
  }
  exhibit("brandedDisplayDeck", G2.plane(1940, 1420), deck);
  exhibit("roomFoundation", G2.plane(4400, 3800), M({ color: hex(light ? "#c9bd9e" : "#13181c"), rough: 1, unlit: true }), [0, -12, 0]);

  const metal = M({ color: hex(light ? "#b7a886" : "#21252b"), rough: 0.83 });
  const trim = M({ color: hex(light ? "#b78634" : "#866b22"), rough: 0.63, unlit: true });
  for (const [width, depth, x, z] of [[1938, 2.5, 0, -710], [1938, 2.5, 0, 710], [2.5, 1420, -970, 0], [2.5, 1420, 970, 0]]) {
    exhibit("deckEdge", G2.box(width, 9, depth), metal, [x, -4.5, z]);
    exhibit("deckTrim", G2.box(width, 1, depth), trim, [x, 0, z]);
  }

  function wallPanel(name, center, right, width, height, texture) {
    const geometry = G2.G();
    const normal = v3.cross(right, [0, 1, 0]);
    for (const [u, v] of [[0,0],[1,0],[1,1],[0,1]]) {
      const point = v3.add(v3.scale(right, (u - 0.5) * width), [0, (v - 0.5) * height, 0]);
      pushV(geometry, point, normal, [u, v]);
    }
    geometry.i.push(0, 1, 2, 0, 2, 3);
    return exhibit(name, geometry, texture, center);
  }


  function title(context, content, x, y, size, color = headingInk) {
    context.fillStyle = color;
    context.font = "700 " + size + "px 'Bahnschrift SemiCondensed', 'Arial Narrow', Arial, sans-serif";
    context.fillText(content, x, y);
  }

  function micro(context, content, x, y, size = 19, color = bodyInk) {
    context.fillStyle = color;
    context.font = size + "px Consolas, monospace";
    context.fillText(content, x, y);
  }

  function mural(context, image, x, y, width, height) {
    if (!image.naturalWidth) return;
    const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
    const sourceWidth = width / scale, sourceHeight = height / scale;
    context.save();
    if (light) context.filter = "sepia(32%)";
    context.drawImage(image, (image.naturalWidth - sourceWidth) / 2, (image.naturalHeight - sourceHeight) / 2,
      sourceWidth, sourceHeight, x, y, width, height);
    context.restore();
  }

  function field(context) {
    context.fillStyle = light ? SHOWROOM_LIGHT_BASE : "#10171e";
    context.fillRect(0, 0, 1600, 700);
    for (let x = -300; x <= 1700; x += 110) {
      trace(context, [[x, 0], [x + 470, 700]], light ? "#79664226" : "#8cabbc11", 1);
    }
    trace(context, [[0, 633], [442, 633], [473, 608], [1360, 608], [1391, 633], [1600, 633]], light ? "#94621378" : "#fdc30049", 1.65);
  }

  function registrationCorners(context, x, y, width, height) {
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
      const cx = sx < 0 ? x : x + width;
      const cy = sy < 0 ? y : y + height;
      trace(context, [[cx - sx * 27, cy], [cx, cy], [cx, cy - sy * 27]], light ? "#946213bd" : "#fdc300bd", 2);
    }
  }

  function airframeDrawing(context, x, y) {
    context.save();
    context.translate(x, y);
    context.scale(0.86, 0.86);
    const outline = light ? "#000" : "#a5d3e5b3", detail = light ? "#0000009e" : "#6caab985";
    const detailGold = light ? "#000000ad" : "#e8b64fbd";
    context.setLineDash([5, 9]);
    trace(context, [[-177, 0], [177, 0]], detail);
    trace(context, [[0, -173], [0, 173]], detail);
    context.setLineDash([]);
    for (const [radius, stroke] of [[164, light ? "#00000048" : "#80a9c331"], [145, light ? "#00000056" : "#80a9c349"]]) {
      context.beginPath();
      context.arc(0, 0, radius, 0, Math.PI * 2);
      context.strokeStyle = stroke;
      context.lineWidth = 1.5;
      context.stroke();
    }
    const rim = [[-104,-73],[-85,-95],[85,-95],[104,-73],[104,73],[85,95],[-85,95],[-104,73],[-104,-73]];
    trace(context, rim, outline, 2);
    trace(context, rim.map(([px, py]) => [px * 0.94, py * 0.94]), detail);
    const body = [[-18,-85],[18,-85],[24,-63],[23,-39],[17,-23],[20,22],[23,52],[16,77],[-16,77],[-23,52],[-20,22],[-17,-23],[-23,-39],[-24,-63],[-18,-85]];
    trace(context, body, outline, 2);
    for (const [sx, sy] of [[-1,-1],[-1,1],[1,-1],[1,1]]) {
      context.save();
      context.scale(sx, sy);
      trace(context, [[18, 36], [42, 42], [81, 80], [95, 75], [50, 31], [22, 21]], outline, 1.6);
      context.translate(88, 80);
      for (const radius of [8, 15, 24]) {
        context.beginPath();
        context.arc(0, 0, radius, 0, Math.PI * 2);
        context.strokeStyle = radius === 15 ? detailGold : outline;
        context.lineWidth = radius === 15 ? 1.3 : 1.6;
        context.stroke();
      }
      for (let blade = 0; blade < 3; blade++) {
        context.rotate(Math.PI * 2 / 3);
        context.beginPath();
        context.moveTo(7, 3);
        context.bezierCurveTo(28, 3, 52, -7, 62, -10);
        context.bezierCurveTo(64, -15, 43, -13, 30, -10);
        context.lineTo(7, -3);
        context.strokeStyle = outline;
        context.stroke();
      }
      context.restore();
    }
    for (const py of [-25, 8, 40]) {
      context.strokeStyle = detail;
      context.lineWidth = 1.2;
      context.strokeRect(-13, py - 4, 26, 8);
    }
    context.strokeStyle = outline;
    context.strokeRect(-8, -75, 16, 11);
    trace(context, [[-106, -116], [-106, -139], [105, -139], [105, -116]], detailGold, 1.3);
    trace(context, [[118, -90], [139, -90], [139, 90], [118, 90]], detailGold, 1.3);
    context.restore();
  }

  const flightWall = [[-106, 353, 790], [-1, 0, 0], 1548];
  const engineeringWall = [[-880, 353, 57], [0, 0, -1], 1500];
  function display(name, [center, right, width], art, draw) {
    const canvas = cv(1600, 700);
    const context = canvas.getContext("2d");
    const texture = paintTexture(canvas);
    wallPanel(name, center, right, width, 700, texture);
    const image = new Image();
    function redraw() {
      field(context);
      draw(context, image);
      texture.map.dirty = true;
    }
    if (art) {
      image.onload = redraw;
      image.src = art;
    }
    redraw();
    return redraw;
  }

  if (isRudra10) {
    const aircraftPhoto = new Image();
    const landscapeSource = "{{SHOWROOM_RUDRA10_LANDSCAPE}}";
    const redraw = display("rudra10FlightMural", flightWall, landscapeSource, (ink, landscape) => {
      const x = 399, y = 90, width = 1139, height = 514;
      const right = x + width, bottom = y + height;
      const stageX = 887;
      const stageTop = y + 2, stageBottom = bottom - 33;
      const stageW = right - stageX, stageH = stageBottom - stageTop;
      ink.save();
      ink.beginPath();
      ink.rect(x, y, width, height);
      ink.clip();

      ink.fillStyle = light ? "#ece5d6" : "#121a24";
      ink.fillRect(x, y, width, height);
      ink.save();
      ink.filter = light ? "brightness(1.11) saturate(.88)" : "brightness(.67) saturate(.8)";
      mural(ink, landscape, x - 90, y + 8, 625, 320);
      ink.restore();

      const copyWash = ink.createLinearGradient(x, 0, stageX + 16, 0);
      copyWash.addColorStop(0, light ? "#f3ead8" : "#111922");
      copyWash.addColorStop(0.63, light ? "#efe6d7ed" : "#111922e6");
      copyWash.addColorStop(1, light ? "#e4dbca5e" : "#1018216e");
      ink.fillStyle = copyWash;
      ink.fillRect(x, y, stageX - x + 40, height);
      const baselineWash = ink.createLinearGradient(0, y + 283, 0, bottom);
      baselineWash.addColorStop(0, light ? "#eee6d700" : "#11192200");
      baselineWash.addColorStop(1, light ? "#eee6d7" : "#111922");
      ink.fillStyle = baselineWash;
      ink.fillRect(x, y + 283, stageX - x + 40, height - 283);

      const stage = ink.createLinearGradient(stageX, 0, right, 0);
      stage.addColorStop(0, light ? "#2d2b28" : "#16171b");
      stage.addColorStop(0.14, "#09090a");
      stage.addColorStop(0.86, "#070709");
      stage.addColorStop(1, light ? "#1b2024" : "#121720");
      ink.fillStyle = stage;
      ink.fillRect(stageX, stageTop, stageW, stageH);

      if (aircraftPhoto.naturalWidth) {
        // Fit within the stage without cropping the source's blades or antenna tips.
        const scale = Math.min((stageW - 19) / aircraftPhoto.naturalWidth, (stageH - 13) / aircraftPhoto.naturalHeight);
        const photoWidth = aircraftPhoto.naturalWidth * scale, photoHeight = aircraftPhoto.naturalHeight * scale;
        ink.save();
        ink.filter = light ? "brightness(1.62) contrast(1.035) saturate(.87)" :
          "brightness(1.43) contrast(1.07) saturate(.94)";
        ink.drawImage(aircraftPhoto, stageX + (stageW - photoWidth) / 2, stageTop + (stageH - photoHeight) / 2,
          photoWidth, photoHeight);
        ink.restore();
      }
      trace(ink, [[stageX, stageTop + 19], [stageX, stageBottom - 19]], light ? "#a9854caa" : "#a47e556e", 1.2);

      drawLogo(ink, 459, 137, 235);
      micro(ink, "INDIAN DEFENCE", 463, 225, 22, accentInk);
      title(ink, "RUDRA", 452, 325, 99);
      title(ink, "10", 764, 325, 99, gold);
      trace(ink, [[464, 355], [743, 355], [769, 370], [817, 370]], gold, 2);
      micro(ink, "10-INCH FPV PLATFORM", 465, 397, 22);
      const specs = [["465 mm", "MOTOR DIAGONAL"], ["10 in", "TWO-BLADE PROPS"], ["1200 TVL", "ANALOG CAMERA"]];
      for (const [i, [value, caption]] of specs.entries()) {
        const sx = 465 + i * 147;
        ink.fillStyle = light ? "#eee6d3ed" : "#121c22ed";
        ink.fillRect(sx, 463, 136, 76);
        trace(ink, [[sx, 463], [sx + 136, 463]], gold, 1.3);
        title(ink, value, sx + 11, 495, 25);
        micro(ink, caption, sx + 11, 520, 12);
      }
      ink.fillStyle = light ? "#302b23" : "#0f1720";
      ink.fillRect(x, bottom - 34, width, 34);
      micro(ink, "MRM2-10", 464, bottom - 12, 14, "#ece2cb");
      trace(ink, [[right - 136, bottom - 16], [right - 102, bottom - 16]], "#ee963b", 3);
      trace(ink, [[right - 98, bottom - 16], [right - 64, bottom - 16]], "#efe8db", 3);
      trace(ink, [[right - 60, bottom - 16], [right - 26, bottom - 16]], "#6a9b66", 3);
      ink.restore();
      registrationCorners(ink, x, y, width, height);
    });
    aircraftPhoto.onload = redraw;
    aircraftPhoto.src = "{{SHOWROOM_RUDRA10_PHOTO}}";
    if (!logo.naturalWidth) logo.addEventListener("load", redraw, { once: true });

    display("rudra10EngineeringWall", engineeringWall, null, (ink) => {
      const x = 62, y = 99, width = 1160, height = 507;
      ink.fillStyle = light ? "#eeefe9" : "#101d26";
      ink.fillRect(x, y, width, height);
      registrationCorners(ink, x, y, width, height);

      const gx = 500, gy = 124, gw = 694, gh = 455;
      ink.fillStyle = light ? "#e9eee9" : "#102630";
      ink.fillRect(gx, gy, gw, gh);
      drawRudra10EngineeringGrid(ink, gx, gy, gw, gh, light, 17);
      drawRudra10Plan(ink, 847, 350, 0.82, light);

      micro(ink, "RUDRA 10 / MRM2-10", 111, 173, 22, accentInk);
      title(ink, "AIRFRAME", 106, 250, 66);
      title(ink, "TOP VIEW", 106, 310, 55);
      trace(ink, [[112, 339], [454, 339]], gold, 1.5);

      for (const [value, caption, row] of [
        ["465 mm", "DIAGONAL MOTOR SPACING", 390],
        ["10 in", "TWO-BLADE PROPELLERS", 452]
      ]) {
        title(ink, value, 111, row, 26);
        micro(ink, caption, 243, row, 15);
        trace(ink, [[112, row + 15], [454, row + 15]], light ? "#4f64542e" : "#72abb53e");
      }
      micro(ink, "MOTOR ROTATION", 112, 509, 17, accentInk);
      micro(ink, "VIEWED FROM ABOVE", 112, 536, 16);
    });
    return room;
  }

  const redrawFlightMural = display("flightMural", flightWall, light ? "{{SHOWROOM_HERO_LIGHT}}" : "{{SHOWROOM_HERO}}", (context, image) => {
    const x = 439, y = 190, width = 1097, height = 309;
    mural(context, image, x, y, width, height);
    const shade = context.createLinearGradient(x, 0, x + width, 0);
    shade.addColorStop(0, light ? "#e3dcc5f8" : "#080d15f9");
    shade.addColorStop(0.48, light ? "#e3dcc5a3" : "#080d158a");
    shade.addColorStop(0.73, light ? "#e3dcc534" : "#080d1521");
    shade.addColorStop(1, light ? "#e3dcc526" : "#080d1536");
    context.fillStyle = shade;
    context.fillRect(x, y, width, height);
    registrationCorners(context, x, y, width, height);
    drawLogo(context, 536, 235, 262);
    title(context, "RUDRA MR1- 5", 535, 350, 73);
    trace(context, [[542, 371], [698, 371], [713, 386], [839, 386]], light ? "#946213b5" : "#fdc300c0", 2);
    micro(context, "5-INCH FPV PLATFORM", 544, 411, 21);
    micro(context, "COUNTER-UAS", 540, 545, 19, accentInk);
    micro(context, "ARJUNA  /  DRISHTI  /  GANDIVA  /  TRISHUL I & II", 540, 580, 20);
  });

  if (!logo.naturalWidth) logo.addEventListener("load", redrawFlightMural, { once: true });

  display("airframeEngineeringWall", engineeringWall, light ? "{{SHOWROOM_TERRAIN_LIGHT}}" : "{{SHOWROOM_TERRAIN}}", (context, image) => {
    const x = 63, y = 186, width = 1132, height = 313;
    mural(context, image, x, y, width, height);
    context.fillStyle = light ? "#e3dcc5b0" : "#0b1520a0";
    context.fillRect(x, y, width, height);
    for (let ix = x + 20; ix < x + width; ix += 45) trace(context, [[ix, y], [ix, y + height]], light ? "#79664228" : "#a8ceda18");
    for (let iy = y + 20; iy < y + height; iy += 45) trace(context, [[x, iy], [x + width, iy]], light ? "#79664228" : "#a8ceda18");
    registrationCorners(context, x, y, width, height);
    micro(context, "RUDRA MR1- 5", 116, 265, 24, accentInk);
    title(context, "AIRFRAME", 109, 337, 68);
    title(context, "STUDY", 109, 403, 68);
    micro(context, "ILLUSTRATED TOP VIEW", 116, 446, 20);
    airframeDrawing(context, 770, 342);
    micro(context, "UAV & TRAINING", 116, 545, 19, accentInk);
    micro(context, "RUDRA MR1- 5  /  RUDRA 8  /  RUDRA MR2- 10  /  VIKAS", 116, 580, 22);
  });

  return room;
}
