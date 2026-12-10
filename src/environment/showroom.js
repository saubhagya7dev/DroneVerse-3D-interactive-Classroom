const SHOWROOM_GOLD = "#fdc300";
const SHOWROOM_LIGHT_BASE = "#E3DCC5";

function buildRudra10Showroom(appearance) {
  const light = appearance === "light";
  const room = N("rudra10Showroom");

  function surface(name, geometry, position, color, unlit = false) {
    const node = N(name, geometry, M({ color: hex(color), rough: 0.9, unlit }));
    node.pos = position;
    node.cast = false;
    node.ud.nopick = true;
    room.add(node);
  }

  surface("roomFloor", G2.plane(5600, 5200), [0, -325, 0], light ? "#b6a98c" : "#1b222a", true);
  surface("blankWall", G2.box(4200, 2250, 30), [0, 800, 790], light ? SHOWROOM_LIGHT_BASE : "#303b47", true);
  surface("emptyTable", G2.box(1400, 46, 900), [0, -23, 0], light ? "#c8b48a" : "#4a535e");
  const support = G2.box(62, 279, 690);
  for (const x of [-565, 565]) {
    surface("tableSupport", support, [x, -185.5, 0], light ? "#a6987b" : "#343d47");
  }
  return room;
}

function buildShowroom(appearance) {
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
  paintTabletopDrawings(floor, light, () => { deck.map.dirty = true; });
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

  function display(name, center, right, width, art, draw) {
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
    image.onload = redraw;
    image.src = art;
    redraw();
    return redraw;
  }

  const redrawFlightMural = display("flightMural", [-106, 353, 790], [-1, 0, 0], 1548, light ? "{{SHOWROOM_HERO_LIGHT}}" : "{{SHOWROOM_HERO}}", (context, image) => {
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

  display("airframeEngineeringWall", [-880, 353, 57], [0, 0, -1], 1500, light ? "{{SHOWROOM_TERRAIN_LIGHT}}" : "{{SHOWROOM_TERRAIN}}", (context, image) => {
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
