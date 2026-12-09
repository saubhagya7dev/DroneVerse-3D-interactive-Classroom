  // src/tex.js
  function cv(w, h2) {
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h2));
    return c;
  }
  function rnd(seed) {
    let s = seed >>> 0;
    return () => {
      s = s * 1664525 + 1013904223 >>> 0;
      return s / 4294967296;
    };
  }
  function carbonTextures(size = 512, matte = true) {
    const tows = 8, cell = size / tows;
    const R3 = rnd(7);
    const map = cv(size, size), bump = cv(size, size), mr = cv(size, size);
    const m = map.getContext("2d"), b = bump.getContext("2d"), r = mr.getContext("2d");
    m.fillStyle = "#0c0d0f";
    m.fillRect(0, 0, size, size);
    b.fillStyle = "#000";
    b.fillRect(0, 0, size, size);
    r.fillStyle = "rgb(0,128,0)";
    r.fillRect(0, 0, size, size);
    for (let j = 0; j < tows; j++) for (let i = 0; i < tows; i++) {
      const horiz = (i + j) % 4 < 2;
      const x = i * cell, y = j * cell;
      const g = horiz ? m.createLinearGradient(x, y, x, y + cell) : m.createLinearGradient(x, y, x + cell, y);
      const base = horiz ? 26 : 19;
      const hi = horiz ? 44 : 33;
      g.addColorStop(0, `rgb(${base * 0.5},${base * 0.5},${base * 0.55})`);
      g.addColorStop(0.5, `rgb(${hi},${hi},${hi + 3})`);
      g.addColorStop(1, `rgb(${base * 0.5},${base * 0.5},${base * 0.55})`);
      m.fillStyle = g;
      m.fillRect(x + 0.5, y + 0.5, cell - 1, cell - 1);
      m.globalAlpha = 0.18;
      m.strokeStyle = "#000";
      m.lineWidth = 1;
      for (let k = 0; k < 14; k++) {
        const o = (k + R3() * 0.6) / 14 * cell;
        m.beginPath();
        if (horiz) {
          m.moveTo(x, y + o);
          m.lineTo(x + cell, y + o);
        } else {
          m.moveTo(x + o, y);
          m.lineTo(x + o, y + cell);
        }
        m.stroke();
      }
      m.globalAlpha = 1;
      const bg = horiz ? b.createLinearGradient(x, y, x, y + cell) : b.createLinearGradient(x, y, x + cell, y);
      bg.addColorStop(0, "#111");
      bg.addColorStop(0.5, "#fff");
      bg.addColorStop(1, "#111");
      b.fillStyle = bg;
      b.fillRect(x, y, cell, cell);
      const rv = matte ? horiz ? 140 : 170 : horiz ? 90 : 120;
      r.fillStyle = `rgb(0,${rv},0)`;
      r.fillRect(x, y, cell, cell);
    }
    return { map, bump, mr };
  }
  function edgeTexture() {
    const c = cv(64, 64);
    const x = c.getContext("2d");
    x.fillStyle = "#2a2b2d";
    x.fillRect(0, 0, 64, 64);
    for (let k = 0; k < 64; k += 4) {
      x.fillStyle = k % 8 ? "#1d1e20" : "#38393b";
      x.fillRect(0, k, 64, 2);
    }
    return c;
  }
  function noiseTexture(size = 256, base = 128, amp = 30, streak = false, seed = 3) {
    const c = cv(size, size);
    const x = c.getContext("2d");
    const img = x.createImageData(size, size);
    const R3 = rnd(seed);
    let row = 0;
    for (let j = 0; j < size; j++) {
      if (streak) row = (R3() - 0.5) * amp;
      for (let i = 0; i < size; i++) {
        const v = Math.max(0, Math.min(255, base + (streak ? row + (R3() - 0.5) * amp * 0.3 : (R3() - 0.5) * amp)));
        const k = (j * size + i) * 4;
        img.data[k] = v;
        img.data[k + 1] = v;
        img.data[k + 2] = v;
        img.data[k + 3] = 255;
      }
    }
    x.putImageData(img, 0, 0);
    return c;
  }
  function radial(size, stops) {
    const c = cv(size, size);
    const x = c.getContext("2d");
    const g = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    for (const [o, col] of stops) g.addColorStop(o, col);
    x.fillStyle = g;
    x.fillRect(0, 0, size, size);
    return c;
  }
  function label(w, h2, lines, opt = {}) {
    const c = cv(w, h2);
    const x = c.getContext("2d");
    if (opt.bg) {
      x.fillStyle = opt.bg;
      x.fillRect(0, 0, w, h2);
    }
    x.textAlign = opt.align || "center";
    x.textBaseline = "middle";
    const tot = lines.reduce((s, l) => s + (l.s || 20) * (l.lh || 1.15), 0);
    let y = h2 / 2 - tot / 2;
    for (const l of lines) {
      const s = l.s || 20;
      y += s * (l.lh || 1.15) / 2;
      x.font = `${l.w || 600} ${s}px ${l.f || "Arial, Helvetica, sans-serif"}`;
      x.fillStyle = l.c || "#ddd";
      const xx = opt.align === "left" ? opt.pad || 8 : w / 2;
      if (l.ls) {
        x.letterSpacing = l.ls + "px";
      }
      x.fillText(l.t, xx, y);
      x.letterSpacing = "0px";
      y += s * (l.lh || 1.15) / 2;
    }
    return c;
  }
  var PCBPainter = class {
    constructor(wmm, hmm, ppm = 32, opt = {}) {
      this.w = wmm;
      this.h = hmm;
      this.ppm = ppm;
      this.mrScale = 0.5;
      this.map = cv(wmm * ppm, hmm * ppm);
      this.mr = cv(wmm * ppm * this.mrScale, hmm * ppm * this.mrScale);
      this.c = this.map.getContext("2d");
      this.r = this.mr.getContext("2d");
      this.c.setTransform(ppm, 0, 0, ppm, 0, 0);
      this.r.setTransform(ppm * this.mrScale, 0, 0, ppm * this.mrScale, 0, 0);
      const mask = opt.mask || "#101214";
      this.c.fillStyle = mask;
      this.c.fillRect(0, 0, wmm, hmm);
      this.r.fillStyle = "rgb(0,150,0)";
      this.r.fillRect(0, 0, wmm, hmm);
      this.R = rnd(opt.seed || 11);
      const img = this.c;
      img.globalAlpha = 0.05;
      for (let k = 0; k < wmm * hmm * 0.6; k++) {
        img.fillStyle = this.R() > 0.5 ? "#fff" : "#000";
        img.fillRect(this.R() * wmm, this.R() * hmm, 0.08, 0.08);
      }
      img.globalAlpha = 1;
      this.maskCol = mask;
    }
    // copper under mask (slightly lighter/raised traces)
    trace(pts, wd = 0.2) {
      const c = this.c;
      c.strokeStyle = "rgba(255,255,255,0.045)";
      c.lineWidth = wd;
      c.lineCap = "round";
      c.lineJoin = "round";
      c.beginPath();
      c.moveTo(pts[0][0], pts[0][1]);
      for (const p of pts.slice(1)) c.lineTo(p[0], p[1]);
      c.stroke();
    }
    pour(x, y, w, h2) {
      this.c.fillStyle = "rgba(255,255,255,0.03)";
      this.c.fillRect(x, y, w, h2);
    }
    randomTraces(n, box2) {
      const [x0, y0, x1, y1] = box2 || [1, 1, this.w - 1, this.h - 1];
      for (let k = 0; k < n; k++) {
        let x = x0 + this.R() * (x1 - x0), y = y0 + this.R() * (y1 - y0);
        const pts = [[x, y]];
        for (let s = 0; s < 3; s++) {
          if (this.R() > 0.5) x += (this.R() - 0.5) * 12;
          else y += (this.R() - 0.5) * 12;
          x = Math.max(x0, Math.min(x1, x));
          y = Math.max(y0, Math.min(y1, y));
          pts.push([x, y]);
        }
        this.trace(pts, 0.12 + this.R() * 0.2);
      }
    }
    via(x, y, d = 0.45) {
      const c = this.c;
      c.fillStyle = "rgba(255,255,255,0.08)";
      c.beginPath();
      c.arc(x, y, d / 2 + 0.12, 0, 7);
      c.fill();
      c.fillStyle = "#050505";
      c.beginPath();
      c.arc(x, y, d * 0.28, 0, 7);
      c.fill();
    }
    pad(x, y, w, h2, opt = {}) {
      const c = this.c, r = this.r;
      const rad = opt.round ? Math.min(w, h2) / 2 : opt.r || 0.08;
      const grad = c.createLinearGradient(x - w / 2, y - h2 / 2, x + w / 2, y + h2 / 2);
      const g = opt.tin ? ["#cfcfcf", "#f2f2f2", "#bdbdbd"] : ["#c8963c", "#f1cd78", "#c2903a"];
      grad.addColorStop(0, g[0]);
      grad.addColorStop(0.5, g[1]);
      grad.addColorStop(1, g[2]);
      c.fillStyle = grad;
      rr(c, x - w / 2, y - h2 / 2, w, h2, rad);
      c.fill();
      r.fillStyle = opt.tin ? "rgb(0,60,255)" : "rgb(0,70,255)";
      rr(r, x - w / 2, y - h2 / 2, w, h2, rad);
      r.fill();
      if (opt.hole) {
        c.fillStyle = "#060606";
        c.beginPath();
        c.arc(x, y, opt.hole / 2, 0, 7);
        c.fill();
        r.fillStyle = "rgb(0,200,0)";
        r.beginPath();
        r.arc(x, y, opt.hole / 2, 0, 7);
        r.fill();
      }
    }
    ring(x, y, od, id) {
      this.pad(x, y, od, od, { round: true, hole: id });
    }
    hole(x, y, d) {
      const c = this.c;
      c.fillStyle = "#000";
      c.beginPath();
      c.arc(x, y, d / 2, 0, 7);
      c.fill();
    }
    silk(t, x, y, size = 1, opt = {}) {
      const c = this.c;
      c.save();
      c.translate(x, y);
      if (opt.rot) c.rotate(opt.rot);
      c.font = `${opt.w || 700} ${size}px ${opt.f || "Arial, Helvetica, sans-serif"}`;
      c.fillStyle = opt.c || "#ececec";
      c.textAlign = opt.align || "center";
      c.textBaseline = "middle";
      c.fillText(t, 0, 0);
      c.restore();
      const r = this.r;
      r.save();
      r.translate(x, y);
      if (opt.rot) r.rotate(opt.rot);
      r.font = c.font;
      r.textAlign = c.textAlign;
      r.textBaseline = "middle";
      r.fillStyle = "rgb(0,210,0)";
      r.fillText(t, 0, 0);
      r.restore();
    }
    silkRect(x, y, w, h2, lw = 0.12) {
      const c = this.c;
      c.strokeStyle = "#e8e8e8";
      c.lineWidth = lw;
      c.strokeRect(x - w / 2, y - h2 / 2, w, h2);
    }
    silkLine(pts, lw = 0.12) {
      const c = this.c;
      c.strokeStyle = "#e8e8e8";
      c.lineWidth = lw;
      c.beginPath();
      c.moveTo(pts[0][0], pts[0][1]);
      for (const p of pts.slice(1)) c.lineTo(p[0], p[1]);
      c.stroke();
    }
    silkCircle(x, y, r, fill = false) {
      const c = this.c;
      c.beginPath();
      c.arc(x, y, r, 0, 7);
      if (fill) {
        c.fillStyle = "#ececec";
        c.fill();
      } else {
        c.strokeStyle = "#e8e8e8";
        c.lineWidth = 0.12;
        c.stroke();
      }
    }
    footprint(x, y, w, h2) {
      this.pad(x - w * 0.42, y, w * 0.28, h2 * 1.1);
      this.pad(x + w * 0.42, y, w * 0.28, h2 * 1.1);
    }
  };
  function rr(c, x, y, w, h2, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.lineTo(x + w - r, y);
    c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h2 - r);
    c.quadraticCurveTo(x + w, y + h2, x + w - r, y + h2);
    c.lineTo(x + r, y + h2);
    c.quadraticCurveTo(x, y + h2, x, y + h2 - r);
    c.lineTo(x, y + r);
    c.quadraticCurveTo(x, y, x + r, y);
    c.closePath();
  }
  function chipMark(wmm, hmm, lines, opt = {}) {
    const ppm = opt.ppm || 48;
    const c = cv(wmm * ppm, hmm * ppm);
    const x = c.getContext("2d");
    x.fillStyle = opt.bg || "rgba(0,0,0,0)";
    x.fillRect(0, 0, c.width, c.height);
    x.textAlign = "center";
    x.textBaseline = "middle";
    const n = lines.length;
    const lh = (opt.lh || hmm / (n + 1.2)) * ppm;
    lines.forEach((l, i) => {
      const t = typeof l === "string" ? { t: l } : l;
      x.font = `${t.w || 500} ${(t.s || 0.65) * lh}px ${t.f || '"Consolas","Menlo",monospace'}`;
      x.fillStyle = t.c || opt.color || "rgba(205,205,205,0.85)";
      x.fillText(t.t, c.width / 2, c.height / 2 + (i - (n - 1) / 2) * lh);
    });
    if (opt.dot) {
      x.fillStyle = "rgba(170,170,170,0.6)";
      x.beginPath();
      x.arc(opt.dot[0] * ppm, opt.dot[1] * ppm, 0.35 * ppm, 0, 7);
      x.fill();
    }
    return c;
  }
  function rot90(src) {
    const c = cv(src.height, src.width);
    const x = c.getContext("2d");
    x.translate(0, c.height);
    x.rotate(-Math.PI / 2);
    x.drawImage(src, 0, 0);
    return c;
  }
  function lamTexture() {
    const c = cv(16, 512);
    const x = c.getContext("2d");
    for (let k = 0; k < 512; k += 8) {
      x.fillStyle = "#7d8187";
      x.fillRect(0, k, 16, 6);
      x.fillStyle = "#3e4146";
      x.fillRect(0, k + 6, 16, 2);
    }
    return c;
  }

