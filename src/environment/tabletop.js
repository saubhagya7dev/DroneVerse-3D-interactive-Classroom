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
    const color = light ? "#1d3848" : "#c1d9e3";
    const title = light ? "#172f3a" : "#edf4f7";
    const accent = light ? "#79520a" : "#e7b93d";
    const border = light ? "#49677477" : "#a3c5d645";
    const wash = light ? "#f9fcfd75" : "#070e15a6";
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
      text(value, x, y, "700 22px Arial", title);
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
      ink.lineWidth = 1.3;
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
      ink.drawImage(atlas, left, top, width, height,
        x + (w - drawnW) / 2, y + 36 + (h - 48 - drawnH) / 2, drawnW, drawnH);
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

    heading("RUDRA 5 Controller", 884, 151, 214);
    drawing(3, "CONTROL FACE", 884, 177, 214, 194);

    heading("FPV.One Pilot Goggles", 1123, 323, 340);
    drawing(4, "SHELL AND HEAD STRAP", 1123, 349, 340, 175);
    drawing(5, "EYEPIECE SIDE", 1123, 736, 340, 191);
    ink.restore();
    refresh();
  }).catch(() => console.warn("The tabletop drawings could not be displayed."));
}
