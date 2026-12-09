const SHOWROOM_GOLD = "#fdc300";

function buildShowroom() {
  const room = N("showroom");
  room.ud.always = true;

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

  function clippedCard(context, x, y, width, height, fill) {
    context.beginPath();
    context.moveTo(x + 10, y);
    context.lineTo(x + width, y);
    context.lineTo(x + width, y + height - 10);
    context.lineTo(x + width - 10, y + height);
    context.lineTo(x, y + height);
    context.lineTo(x, y + 10);
    context.closePath();
    context.fillStyle = fill;
    context.fill();
  }

  const floor = cv(1600, 1200);
  const floorInk = floor.getContext("2d");
  const floorGradient = floorInk.createRadialGradient(710, 565, 100, 760, 590, 965);
  floorGradient.addColorStop(0, "#282d32");
  floorGradient.addColorStop(0.58, "#1e2328");
  floorGradient.addColorStop(1, "#111519");
  floorInk.fillStyle = floorGradient;
  floorInk.fillRect(0, 0, floor.width, floor.height);
  for (let x = 0; x <= floor.width; x += 65) trace(floorInk, [[x, 0], [x, floor.height]], "#a6bac019");
  for (let y = 0; y <= floor.height; y += 65) trace(floorInk, [[0, y], [floor.width, y]], "#a6bac019");
  for (const [sx, sy] of [[1,1],[-1,1],[1,-1],[-1,-1]]) {
    floorInk.save();
    floorInk.translate(sx > 0 ? 71 : floor.width - 71, sy > 0 ? 63 : floor.height - 63);
    floorInk.scale(sx, sy);
    trace(floorInk, [[0, 145], [0, 28], [28, 0], [174, 0]], SHOWROOM_GOLD, 3);
    trace(floorInk, [[12, 101], [12, 34], [34, 12], [121, 12]], "#fdc30064", 1.5);
    floorInk.restore();
  }
  const deck = paintTexture(floor);
  exhibit("brandedDisplayDeck", G2.plane(1940, 1420), deck);
  exhibit("roomFoundation", G2.plane(4400, 3800), M({ color: hex("#13181c"), rough: 1, unlit: true }), [0, -12, 0]);

  const metal = M({ color: hex("#21252b"), rough: 0.83 });
  const trim = M({ color: hex("#866b22"), rough: 0.63, unlit: true });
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

  const catalog = new Image();
  const logo = new Image();
  const displays = [];
  const aircraft = [["RUDRA MR1- 5", 0], ["RUDRA 8", 1], ["RUDRA MR2- 10", 2], ["VIKAS", 3]];
  const counterUas = [["ARJUNA", 4], ["DRISHTI", 5], ["GANDIVA", 6], ["TRISHUL I", 7], ["TRISHUL II", 8]];

  function crop(context, index, x, y, width, height) {
    if (!catalog.complete || !catalog.naturalWidth) return;
    context.drawImage(catalog, (index % 4) * 320, Math.floor(index / 4) * 200, 320, 200, x, y, width, height);
  }

  function displayCanvas(title, type, items, center, right, width) {
    const canvas = cv(1600, 700);
    const texture = paintTexture(canvas);
    wallPanel(type, center, right, width, 700, texture);
    function redraw() {
      const context = canvas.getContext("2d");
      const background = context.createLinearGradient(0, 0, 0, 700);
      background.addColorStop(0, "#151b20");
      background.addColorStop(0.5, "#1b2228");
      background.addColorStop(1, "#13181c");
      context.fillStyle = background;
      context.fillRect(0, 0, 1600, 700);
      for (let x = -360; x < 1700; x += 150) trace(context, [[x, 0], [x + 640, 700]], "#9eb1bb10", 1.5);
      trace(context, [[0, 646], [101, 646], [141, 607], [1459, 607], [1501, 646], [1600, 646]], "#fdc30052", 2);
      trace(context, [[55, 192], [92, 155], [1505, 155], [1547, 113]], "#fdc300aa", 2);
      const flightSystems = items === aircraft;
      const displayStart = flightSystems ? 74 : 473;
      if (logo.complete && logo.naturalWidth) context.drawImage(logo, displayStart, 165, 295, 57);
      context.fillStyle = "#eff3f5";
      context.font = "700 51px 'Arial Narrow', Arial, sans-serif";
      context.textBaseline = "alphabetic";
      context.fillText(title, displayStart, 285);
      const gap = 15;
      const cellWidth = flightSystems ? 164 : 200;
      const top = 316;
      for (const [i, [name, index]] of items.entries()) {
        const left = displayStart + i * (cellWidth + gap);
        clippedCard(context, left, top, cellWidth, 172, "#263039");
        // Frame the catalog images with the clipped gold tabs used on the print pages.
        const imageWidth = cellWidth - 16;
        crop(context, index, left + 8, top + 8, imageWidth, 115);
        clippedCard(context, left + 8, top + 126, imageWidth, 36, SHOWROOM_GOLD);
        context.fillStyle = "#141619";
        context.font = "800 22px Arial, sans-serif";
        context.fillText(name, left + 19, top + 150, imageWidth - 22);
      }
      if (flightSystems) {
        clippedCard(context, 798, top, 207, 172, "#e0e6e9");
        crop(context, 9, 806, top + 8, 191, 117);
        context.fillStyle = "#263039";
        context.font = "700 19px Arial, sans-serif";
        context.fillText("RUDRA MR1- 5 AIRFRAME", 808, top + 150, 188);
      }
      texture.map.dirty = true;
    }
    displays.push(redraw);
    redraw();
  }

  displayCanvas("UAV & TRAINING SYSTEMS", "aircraftCatalogWall", aircraft, [-880, 353, 57], [0, 0, -1], 1500);
  displayCanvas("COUNTER-UAS SYSTEMS", "equipmentCatalogWall", counterUas, [-106, 353, 790], [-1, 0, 0], 1548);
  catalog.onload = logo.onload = () => displays.forEach(redraw => redraw());
  catalog.src = "{{SHOWROOM_CATALOG}}";
  logo.src = "{{DRONEVERSE_LOGO}}";
  return room;
}
