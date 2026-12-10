  // src/lab.js
  var $2 = (s) => document.querySelector(s);
  var el2 = (tag2, cls, html) => {
    const e = document.createElement(tag2);
    if (cls) e.className = cls;
    if (html !== void 0) e.innerHTML = html;
    return e;
  };
  var TOOLSVG = {
    tweez: '<path d="M7 3l5 12M17 3l-5 12M12 15v6"/>',
    iron: '<path d="M3 21l6-6M9 15l8-8 3 1 1 3-8 8z"/><path d="M14 4l6 6"/>',
    wick: '<rect x="4" y="9" width="16" height="6" rx="1"/><path d="M8 9v6M12 9v6M16 9v6"/>',
    test: '<path d="M12 3v7M8 6l4-3 4 3"/><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M9 16h6"/>',
    reset: '<path d="M4 12a8 8 0 1 0 3-6.2"/><path d="M4 4v5h5"/>',
    exit: '<path d="M10 17l-5-5 5-5M5 12h11"/><path d="M14 4h5v16h-5"/>'
  };
  var svg2 = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${TOOLSVG[k]}</svg>`;
  var Lab = class {
    constructor(R3, getMode) {
      this.R = R3;
      this.getMode = getMode;
      this.built = false;
      this.tool = "tweez";
      this.task = 0;
      this.remarks = [];
      this.wantsOrbit = false;
    }
    build() {
      this.built = true;
      const root = this.root = new Node("labScene");
      const bench = N("bench", G2.rbox(1400, 30, 800, 5, 3), MAT.table);
      bench.pos = [0, -15, 0];
      root.add(bench);
      const matc = cv(1024, 683);
      const mx = matc.getContext("2d");
      mx.fillStyle = "#3f5f80";
      mx.fillRect(0, 0, 1024, 683);
      mx.strokeStyle = "rgba(255,255,255,0.08)";
      mx.lineWidth = 1;
      for (let x = 0; x < 1024; x += 17) {
        mx.beginPath();
        mx.moveTo(x, 0);
        mx.lineTo(x, 683);
        mx.stroke();
      }
      for (let y = 0; y < 683; y += 17) {
        mx.beginPath();
        mx.moveTo(0, y);
        mx.lineTo(1024, y);
        mx.stroke();
      }
      mx.fillStyle = "rgba(255,255,255,0.5)";
      mx.font = "700 22px Arial";
      mx.fillText("ESD SAFE WORK SURFACE  \xB7  10\u2076\u201310\u2079 \u03A9", 20, 660);
      mx.fillStyle = "#d8b400";
      mx.beginPath();
      mx.arc(990, 40, 14, 0, 7);
      mx.fill();
      const mat2 = N("esdMat", G2.rbox(600, 2, 400, 1, 2), M({ color: [1, 1, 1], map: this.R.tex(matc, { repeat: false }), rough: 0.88 }));
      mat2.pos = [0, 1, 0];
      root.add(mat2);
      const stn = N("station");
      stn.pos = [-190, 2, -120];
      stn.add(N("stBody", G2.rbox(110, 90, 120, 8, 3), M({ color: hex("#2b2e33"), rough: 0.45 })));
      stn.children[0].pos = [0, 45, 0];
      const disp = decal(60, 26, label(600, 260, [{ t: "350\xB0C", s: 150, w: 800, c: "#ff9a2a" }, { t: "SET 350  \xB7  60 W", s: 46, w: 600, c: "#ffcf8a" }], { bg: "#120804" }), { unlit: true });
      disp.rot = [Math.PI / 2, 0, 0];
      disp.pos = [0, 60, 60.2];
      stn.add(disp);
      const knob = N("knob", G2.cyl(9, 8, 24), MAT.aluGun);
      knob.rot = [Math.PI / 2, 0, 0];
      knob.pos = [32, 28, 62];
      stn.add(knob);
      root.add(stn);
      const holder = N("holder");
      holder.pos = [-90, 2, -80];
      holder.add(N("hBase", G2.rbox(70, 14, 60, 6, 2), MAT.plasticDark));
      holder.children[0].pos = [0, 7, 0];
      const coil = [];
      for (let k = 0; k < 14; k++) {
        const g = G2.torus(9 + k * 0.6, 1, 28, 6);
        G2.xf(g, [0, 20 + k * 4, 0]);
        coil.push(g);
      }
      const spring = N("spring", G2.merge(coil), MAT.steel);
      spring.pos = [-12, 0, 0];
      spring.rot = [0, 0, -0.6];
      holder.add(spring);
      const wool = N("wool", G2.sphere(14, 18, 12), M({ color: hex("#c8a24a"), metal: 1, rough: 0.65 }));
      wool.scl = [1, 0.6, 1];
      wool.pos = [18, 16, 0];
      holder.add(wool);
      root.add(holder);
      const spool = N("spool");
      spool.pos = [150, 2, -130];
      spool.add(N("spFl", G2.merge([(() => {
        const a = G2.cyl(30, 3, 32);
        G2.xf(a, [0, 1.5, 0]);
        return a;
      })(), (() => {
        const a = G2.cyl(30, 3, 32);
        G2.xf(a, [0, 31.5, 0]);
        return a;
      })(), (() => {
        const a = G2.cyl(10, 30, 24);
        G2.xf(a, [0, 16.5, 0]);
        return a;
      })()]), M({ color: hex("#d11f2a"), rough: 0.4 })));
      const wound = N("wound", G2.cyl(24, 27, 40), MAT.solder);
      wound.pos = [0, 16.5, 0];
      spool.add(wound);
      const sl = decal(40, 12, label(400, 120, [{ t: "Sn63/Pb37 \xB7 \xD80.8 mm", s: 40, w: 800, c: "#fff" }, { t: "rosin core flux 2.2%", s: 30, w: 600, c: "#ffd" }]));
      sl.pos = [0, 33.05, 0];
      spool.add(sl);
      root.add(spool);
      const pen = N("flux", G2.merge([G2.cyl(5, 110, 20), (() => {
        const t = G2.cyl(2.5, 10, 12, { rt: 1 });
        G2.xf(t, [0, 60, 0]);
        return t;
      })()]), M({ color: hex("#e8e8e8"), rough: 0.4 }));
      pen.rot = [0, 0.3, Math.PI / 2];
      pen.pos = [120, 7, 120];
      root.add(pen);
      const pl = decal(60, 8, label(600, 80, [{ t: "NO-CLEAN FLUX PEN", s: 50, w: 800, c: "#c4161c" }]));
      pl.pos = [120, 12.1, 120];
      pl.rot = [0, 0.3, 0];
      root.add(pl);
      const dmm = N("dmm");
      dmm.pos = [215, 2, 40];
      dmm.rot = [0, -0.25, 0];
      dmm.add(N("dmmBody", G2.rbox(84, 32, 160, 10, 3), M({ color: hex("#f2c200"), rough: 0.6 })));
      dmm.children[0].pos = [0, 16, 0];
      const dd = decal(60, 32, label(600, 320, [{ t: "0.00", s: 190, w: 700, c: "#1b1b1b", f: "Consolas, monospace" }, { t: "\u03A9  \xB7  continuity", s: 50, w: 700, c: "#333" }], { bg: "#a9b89a" }), { unlit: true });
      dd.pos = [0, 32.1, -40];
      dmm.add(dd);
      this.dmmDisp = dd;
      const dial = N("dial", G2.cyl(20, 4, 32), MAT.plasticDark);
      dial.pos = [0, 33, 20];
      dmm.add(dial);
      root.add(dmm);
      mute(true);
      const fc = this.fc = buildFC();
      fc.pos = [0, 4, 0];
      root.add(fc);
      const esc3 = this.esc = buildESC();
      esc3.pos = [0, 4, 0];
      root.add(esc3);
      const rx = this.rx = buildRX();
      rx.pos = [-6, 1.4, -52];
      rx.rot = [0, Math.PI, 0];
      root.add(rx);
      mute(false);
      const feet = new Batch();
      for (const [x, z] of [[-15, -15], [15, -15], [-15, 15], [15, 15]]) feet.add(MAT.rubber, G2.cyl(3, 2.6, 12), [x, 2.6, z]);
      for (const nd of feet.nodes()) root.add(nd);
      const gh = this.gh = N("ghPlug", G2.rbox(9, 3.2, 4.6, 0.4, 1), MAT.connWhite);
      gh.pos = [6, 3.6, 62];
      root.add(gh);
      const ghl = this.ghl = decal(30, 7, label(600, 140, [{ t: "to GPS M10Q-5883 (JST-GH 6P)", s: 50, w: 700, c: "rgba(255,255,255,0.85)" }]));
      ghl.pos = [6, 2.05, 72];
      root.add(ghl);
      const bz = this.bz = N("labBuzzer", G2.lathe([[0, 0], [6, 0], [6, 8.8], [5.6, 9.5], [0, 9.5]], 28, { crease: 40 }), MAT.plasticBlack);
      bz.pos = [-46, 2, 24];
      root.add(bz);
      const xt = this.xt = xt60Male();
      xt.pos = [0, 6, 85];
      for (const sh of xt.ud.shrink) sh.visible = false;
      root.add(xt);
      const cap = this.cap = N("labCap", G2.lathe([[0, 0], [6.25, 0], [6.25, 20], [0, 20]], 28, { crease: 40 }), M({ color: hex("#121214"), rough: 0.35, clear: 0.6 }));
      cap.rot = [0, 0, Math.PI / 2];
      cap.pos = [40, 8.3, 62];
      root.add(cap);
      const capStripe = N("capS", G2.lathe([[6.28, 0.5], [6.28, 19.5]], 24, { a0: 1.2, a1: 2 }), M({ color: hex("#a0a3a8"), rough: 0.4 }));
      cap.add(capStripe);
      const capT = decal(16, 6, label(400, 150, [{ t: "1000\xB5F 35V  \u25AC \u2212", s: 50, w: 800, c: "#e9c45c" }]));
      capT.pos = [30, 14.6, 62];
      root.add(capT);
      this.capT = capT;
      const mot = this.mot = N("labMotor", G2.lathe([[0, 0], [18.7, 0], [18.7, 30], [0, 30]], 40, { crease: 40 }), MAT.aluBlack);
      mot.pos = [110, 2, 0];
      root.add(mot);
      const lp = this.labProp = N("labProp");
      lp.pos = [0, 31, 0];
      mot.add(lp);
      {
        const bl = G2.rbox(88, 1.6, 9, 0.8, 2);
        const hub = G2.cyl(5, 4, 20);
        G2.xf(hub, [0, 1, 0]);
        lp.add(N("lpB", G2.merge([bl, hub]), M({ color: hex("#ff7a00"), rough: 0.45 })));
        const tip2 = N("lpTip", G2.box(8, 2, 9.2), M({ color: hex("#ffffff"), rough: 0.4 }));
        tip2.pos = [40, 0.4, 0];
        lp.add(tip2);
      }
      const arr = this.dirArrow = decal(70, 70, (() => {
        const c = cv(256, 256);
        const x = c.getContext("2d");
        x.strokeStyle = "#2f9e62";
        x.lineWidth = 14;
        x.beginPath();
        x.arc(128, 128, 100, 0.3, Math.PI * 1.75);
        x.stroke();
        x.fillStyle = "#2f9e62";
        x.beginPath();
        x.moveTo(128 + 100 * Math.cos(0.3) + 26, 128 + 100 * Math.sin(0.3) - 6);
        x.lineTo(128 + 100 * Math.cos(0.3) - 22, 128 + 100 * Math.sin(0.3) - 14);
        x.lineTo(128 + 100 * Math.cos(0.3) + 2, 128 + 100 * Math.sin(0.3) + 30);
        x.fill();
        return c;
      })(), { unlit: true });
      arr.pos = [0, 36, 0];
      arr.visible = false;
      mot.add(arr);
      this.spin = 0;
      this.spinDir = 1;
      const ml = this.ml = decal(30, 8, label(600, 160, [{ t: "Motor 1 \xB7 2408 2200KV", s: 60, w: 700, c: "#ddd" }]));
      ml.pos = [110, 32.1, 0];
      root.add(ml);
      const iron = this.iron = N("iron");
      const grip = N("grip", G2.lathe([[0, 0], [3.2, 0], [5.5, 18], [6.5, 40], [6.5, 95], [5, 110], [0, 112]], 28, { crease: 40 }), M({ color: hex("#26292e"), rough: 0.6 }));
      grip.pos = [0, 24, 0];
      iron.add(grip);
      const ring = N("ring", G2.cyl(5.8, 6, 24), MAT.steel);
      ring.pos = [0, 26, 0];
      iron.add(ring);
      const tipG = G2.lathe([[0, -0.2], [0.55, 0.2], [1.1, 3], [1.9, 10], [2.6, 24]], 20, { crease: 40 });
      this.tipMat = M({ color: hex("#b8bcc2"), metal: 1, rough: 0.25, emis: [0, 0, 0] });
      const tip = N("tip", tipG, this.tipMat);
      iron.add(tip);
      const cable = N("ironCable", G2.tube(G2.catmull([[0, 136, 0], [0, 175, 0], [-40, 160, -60], [-120, 40, -110], [-170, 30, -60]], 8), 2.4, 8), MAT.rubber);
      cable.ud.nopick = true;
      iron.add(cable);
      this.ironCable = cable;
      iron.cast = true;
      root.add(iron);
      this.ironTip = [0, 0, 0];
      this.smoke = [];
      const smG = G2.sphere(1, 8, 6);
      for (let i = 0; i < 26; i++) {
        const s = N("smoke", smG, M({ color: hex("#e9e9e9"), rough: 1, opacity: 0, transparent: true, depthWrite: false, unlit: true }));
        s.visible = false;
        s.cast = false;
        root.add(s);
        this.smoke.push({ n: s, life: 0 });
      }
      this.buildUI();
    }
    // ----------------------- UI -----------------------
    buildUI() {
      const bar = $2("#labbar");
      bar.innerHTML = "";
      const tb = (k, t, fn) => {
        const b = el2("button", "tool", `${svg2(k)}${t}`);
        b.onclick = fn;
        b.dataset.k = k;
        bar.append(b);
        return b;
      };
      tb("tweez", "Tweezers", () => this.setTool("tweez"));
      tb("iron", "Iron 350 \xB0C", () => this.setTool("iron"));
      tb("wick", "Desolder wick", () => this.setTool("wick"));
      bar.append(el2("span", "fsep"));
      tb("test", "Power-on test", () => this.test());
      tb("reset", "Reset task", () => this.loadTask(this.task));
      tb("exit", "Exit lab", () => window.__app.setMode("class"));
      const tk = $2("#labtask");
      tk.innerHTML = "";
      tk.append(el2("h5", "", "Soldering task"));
      tk.append(el2("div", "r10-lab-description", "Shared soldering practice board"));
      const sel = el2("select");
      TASKS.forEach((t, i) => {
        const o = el2("option", "", t.name);
        o.value = i;
        sel.append(o);
      });
      sel.onchange = () => this.loadTask(+sel.value);
      tk.append(sel);
      this.sel = sel;
      this.taskDesc = el2("div", "", "");
      this.taskDesc.style.cssText = "font-size:11.5px;color:var(--ink2);margin-bottom:6px";
      tk.append(this.taskDesc);
      this.list = el2("ol");
      tk.append(this.list);
      this.stat = el2("div", "st", "");
      tk.append(this.stat);
      this.fxBox = el2("div", "fxb", "");
      tk.append(this.fxBox);
      const help = el2("div", "", "Tweezers: drag a wire end onto a pad \xB7 Iron: press & hold on the pad ~1\u20132.5 s \xB7 Wick: click a joint to remove it");
      help.style.cssText = "font-size:10.5px;color:var(--ink3);margin-top:8px";
      tk.append(help);
    }
    setTool(k) {
      this.tool = k;
      document.querySelectorAll("#labbar .tool").forEach((b) => b.classList.toggle("on", b.dataset.k === k));
      this.iron.visible = true;
    }
    enter(orb2, setOrbit2) {
      if (!this.built) this.build();
      $2("#labbar").classList.add("on");
      $2("#labtask").classList.add("on");
      $2("#heat").classList.add("on");
      this.setOrbit = setOrbit2;
      this.setTool("tweez");
      this.loadTask(this.task);
      setOrbit2({ theta: 0.42, phi: 0.95, r: 190, target: [0, 4, 4] });
      this.R.shadowBox = { c: [0, 20, 0], r: 260 };
      this.prevSun = this.R.sunDir;
      this.R.sunDir = v3.norm([-0.3, 1, 0.35]);
    }
    exit() {
      $2("#labbar").classList.remove("on");
      $2("#labtask").classList.remove("on");
      $2("#heat").classList.remove("on");
      for (const r of this.remarks) r.m.remove();
      this.remarks = [];
      if (this.prevSun) this.R.sunDir = this.prevSun;
    }
    // ----------------------- tasks -----------------------
    loadTask(i) {
      this.task = i;
      if (this.sel) this.sel.value = i;
      const t = TASKS[i];
      for (const w of this.wires || []) {
        this.root.remove(w.node);
        if (w.blob) this.root.remove(w.blob);
        if (w.tinNode) this.root.remove(w.tinNode);
      }
      for (const b of this.extraBlobs || []) this.root.remove(b.node);
      this.extraBlobs = [];
      for (const r of this.remarks) r.m.remove();
      this.remarks = [];
      this.board = t.board === "esc" ? this.esc : this.fc;
      this.fc.visible = t.board !== "esc";
      this.esc.visible = t.board === "esc";
      this.rx.visible = t.key === "rx" || t.key === "repair";
      this.gh.visible = t.key === "gps";
      this.bz.visible = t.key === "bz";
      this.xt.visible = t.key === "escpwr";
      this.cap.visible = t.key === "escpwr";
      this.capT.visible = t.key === "escpwr";
      this.mot.visible = t.key === "motor" || t.key === "mdir";
      this.ml.visible = t.key === "motor" || t.key === "mdir";
      this.spin = 0;
      this.dirArrow.visible = false;
      this.faults = [];
      this.renderFaults();
      this.ghl.visible = t.key === "gps";
      this.root.update(null);
      this.pads = t.board === "esc" ? escPads(this.esc) : fcPads(this.fc);
      this.wires = t.wires.map((spec, k) => this.makeWire(spec, k));
      this.joints = /* @__PURE__ */ new Map();
      if (t.preset) for (const [wid, pad, q] of t.preset) {
        const w = this.wires.find((x) => x.id === wid);
        this.attach(w, pad);
        this.finishJoint(pad, q === "cold" ? 0.4 : q === "bridge" ? 3.4 : 1.5, true);
      }
      this.taskDesc.textContent = t.desc;
      if (this.setOrbit) this.setOrbit(t.key === "motor" || t.key === "mdir" ? { theta: 0.3, phi: 0.92, r: 300, target: [52, 8, 6] } : t.key === "escpwr" ? { theta: 0.42, phi: 0.95, r: 230, target: [0, 4, 30] } : t.key === "gps" ? { theta: 0.42, phi: 0.95, r: 220, target: [0, 4, 24] } : { theta: 0.42, phi: 0.95, r: 190, target: [0, 4, 4] });
      this.renderList();
      this.tested = false;
      const ws = this.wires;
      this.stat.textContent = `${ws.length} wires \xB7 board ${t.board.toUpperCase()}`;
    }
    makeWire(spec, k) {
      const geo = { p: [], n: [], uv: [], i: [], dynamic: true };
      const node = N("labWire", geo, MAT["w_" + spec.color] || MAT.w_black);
      node.ud.nopick = true;
      this.root.add(node);
      const tinG = G2.cyl(spec.r * 0.75, 2.2, 10);
      const tinNode = N("tin", tinG, MAT.tin);
      this.root.add(tinNode);
      const w = { ...spec, node, tinNode, end: spec.start.slice(), pad: null, soldered: false, k };
      this.updateWire(w);
      return w;
    }
    srcPos(w) {
      if (w.srcNode === "rx") return m4.point(this.rx.world, w.src);
      return w.src;
    }
    updateWire(w) {
      const s = this.srcPos(w);
      const e = w.end;
      const r = w.r;
      const lift = w.pad ? 1.4 : 0.5;
      const out = v3.add(s, w.srcDir ? v3.scale(w.srcDir, 6) : [0, 0, 0]);
      const mid = v3.lerp(out, e, 0.5);
      mid[1] = Math.max(r + 1.2, Math.min(s[1], e[1]) - 1);
      const app = w.pad ? [e[0] + (w.appDir ? w.appDir[0] : 0) * 5, e[1] + 2.4, e[2] + (w.appDir ? w.appDir[2] : 1) * 5] : [e[0] + (e[0] - mid[0]) * 0.05, e[1] + 0.2, e[2] + (e[2] - mid[2]) * 0.05];
      const pts = [s, out, mid, app, [e[0], e[1] + lift * 0.4, e[2]]];
      const g = G2.tube(G2.catmull(pts, 6), r, 7);
      const geo = w.node.geo;
      geo.p = g.p;
      geo.n = g.n;
      geo.uv = g.uv;
      geo.i = g.i;
      geo._dirty = true;
      const d = v3.norm(v3.sub(pts[4], pts[3]));
      w.tinNode.pos = v3.add(pts[4], v3.scale(d, 0.6));
      const q = quatFromTo([0, 1, 0], d);
      w.tinNode.q = q;
      w.tinNode.rot = [0, 0, 0];
    }
    renderList() {
      const t = TASKS[this.task];
      this.list.innerHTML = "";
      for (const w of this.wires) {
        const j = w.pad && this.joints.get(w.pad);
        const li = el2("li", "", `<span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${WIRE[w.color]};border:1px solid rgba(0,0,0,.3);margin-right:5px;vertical-align:-1px"></span>${w.label} \u2192 <b>${w.targetLabel}</b>`);
        if (j && j.wire === w && this.jointOK(w, j)) li.classList.add("done");
        this.list.append(li);
      }
    }
    // ----------------------- geometry helpers -----------------------
    boardY() {
      return this.board.wp([0, 1.6, 0])[1];
    }
    rayToY(x, y, Y) {
      const W = innerWidth, H = innerHeight;
      const r = this.R.ray(x, y, W, H);
      if (Math.abs(r.d[1]) < 1e-5) return null;
      const t = (Y - r.o[1]) / r.d[1];
      if (t < 0) return null;
      return v3.add(r.o, v3.scale(r.d, t));
    }
    padAt(p, rad = 1.9) {
      let best = null, bd = rad;
      for (const [k, pd] of Object.entries(this.pads)) {
        const d = Math.hypot(p[0] - pd.w[0], p[2] - pd.w[2]);
        if (d < bd) {
          bd = d;
          best = k;
        }
      }
      return best;
    }
    attach(w, pad) {
      if (w.pad && w.pad !== pad) this.detach(w);
      w.pad = pad;
      const pd = this.pads[pad];
      w.end = [pd.w[0], pd.w[1] + 0.25, pd.w[2]];
      w.appDir = pd.out;
      this.updateWire(w);
      let j = this.joints.get(pad);
      if (!j) {
        j = { pad, wires: [], amount: 0, quality: null, heat: 0 };
        this.joints.set(pad, j);
      }
      if (!j.wires.includes(w)) j.wires.push(w);
      j.wire = j.wires[0];
    }
    detach(w) {
      if (!w.pad) return;
      const j = this.joints.get(w.pad);
      if (j) {
        j.wires = j.wires.filter((x) => x !== w);
        j.wire = j.wires[0];
        if (!j.wires.length && j.amount <= 0) {
          this.removeJointNode(j);
          this.joints.delete(w.pad);
        }
      }
      w.pad = null;
      w.soldered = false;
    }
    removeJointNode(j) {
      if (j.node) {
        this.root.remove(j.node);
        j.node = null;
      }
      if (j.bridgeNode) {
        this.root.remove(j.bridgeNode);
        j.bridgeNode = null;
      }
    }
    blobGeo(amount, quality2) {
      const r = 0.75 + Math.min(0.75, amount * 0.26), h2 = 0.35 + Math.min(0.85, amount * 0.28);
      const prof = quality2 === "cold" ? [[0, h2 * 1.1], [r * 0.4, h2 * 1.05], [r * 0.75, h2 * 0.7], [r * 0.95, h2 * 0.25], [r, 0]] : [[0, h2], [r * 0.25, h2 * 0.92], [r * 0.5, h2 * 0.62], [r * 0.78, h2 * 0.25], [r, 0.02]];
      const g = G2.lathe(prof, 28, { crease: 80 });
      if (quality2 === "cold") {
        for (let k = 0; k < g.p.length; k += 3) {
          const s = 1 + 0.12 * Math.sin(g.p[k] * 7) * Math.cos(g.p[k + 2] * 6);
          g.p[k] *= s;
          g.p[k + 2] *= s;
          g.p[k + 1] *= 1 + 0.1 * Math.sin(g.p[k] * 9 + g.p[k + 2] * 5);
        }
      }
      return g;
    }
    setJointVisual(j) {
      const pd = this.pads[j.pad];
      if (!pd) return;
      const g = this.blobGeo(j.amount, j.quality);
      if (!j.node) {
        j.node = N("joint", g, MAT.solder);
        this.root.add(j.node);
      } else {
        j.node.geo = g;
      }
      j.node.mat = j.quality === "cold" ? MAT.solderDull : j.quality === "burnt" ? M({ color: hex("#8f8676"), metal: 0.8, rough: 0.5 }) : MAT.solder;
      j.node.pos = [pd.w[0], pd.w[1], pd.w[2]];
      j.node.scl = [pd.sx || 1, 1, pd.sz || 1];
    }
    // ----------------------- soldering -----------------------
    startHeat(pad) {
      this.heating = { pad, t: 0 };
      let j = this.joints.get(pad);
      if (!j) {
        j = { pad, wires: [], amount: 0, quality: null, heat: 0 };
        this.joints.set(pad, j);
      }
      j.prevAmount = j.amount;
    }
    finishJoint(pad, dwell, silent = false) {
      const j = this.joints.get(pad);
      if (!j) return;
      let q = "good";
      if (dwell < 0.75) q = "cold";
      else if (dwell > 4.2) q = "burnt";
      else if (dwell > 2.8) q = "bridge";
      j.quality = q;
      j.dwell = dwell;
      j.amount = Math.max(j.amount, q === "cold" ? 0.8 : q === "bridge" ? 3.2 : q === "burnt" ? 2 : 1.6);
      for (const w of j.wires) {
        w.soldered = q !== "cold" || true;
      }
      this.setJointVisual(j);
      if (j.bridgeNode) {
        this.root.remove(j.bridgeNode);
        j.bridgeNode = null;
      }
      j.bridgeTo = null;
      if (q === "bridge") {
        const pd = this.pads[pad];
        let best = null, bd = 4.2;
        for (const [k, o] of Object.entries(this.pads)) {
          if (k === pad) continue;
          const d = Math.hypot(o.w[0] - pd.w[0], o.w[2] - pd.w[2]);
          if (d < bd) {
            bd = d;
            best = k;
          }
        }
        if (best) {
          j.bridgeTo = best;
          const o = this.pads[best];
          const a = [pd.w[0], pd.w[1] + 0.35, pd.w[2]], b = [o.w[0], o.w[1] + 0.35, o.w[2]];
          j.bridgeNode = N("bridge", G2.tube([a, v3.add(v3.lerp(a, b, 0.5), [0, 0.35, 0]), b], 0.55, 8), MAT.solder);
          this.root.add(j.bridgeNode);
        }
      }
      if (!silent) {
        this.evalJoint(j, true);
        this.renderList();
      }
    }
    jointOK(w, j) {
      return j && j.quality === "good" && !j.bridgeTo && this.padOK(w, j.pad);
    }
    padOK(w, pad) {
      const name = this.pads[pad]?.name;
      return Array.isArray(w.target) ? w.target.includes(pad) || w.target.includes(name) : w.target === pad || w.target === name;
    }
    evalJoint(j, live) {
      this.remarks = this.remarks.filter((r) => {
        if (r.pad === j.pad) {
          r.m.remove();
          return false;
        }
        return true;
      });
      const msgs = [];
      const pd = this.pads[j.pad];
      if (!j.wires.length && j.amount > 0 && !j.bridgeTo) {
        if (!live) return;
      }
      const F = (m) => {
        msgs.push(m.msg);
        this.faults = (this.faults || []).filter((x) => !(x.pad === j.pad && x.msg === m.msg));
        this.faults.push({ pad: j.pad, ...m });
      };
      this.faults = (this.faults || []).filter((x) => x.pad !== j.pad);
      for (const w of j.wires) {
        if (!this.padOK(w, j.pad)) F(wrongMsg(w, pd, this.pads));
      }
      if (j.quality === "cold") F(FX.cold);
      if (j.bridgeTo) F({ ...FX.bridge, msg: `Solder bridge ${pd.name} \u2194 ${this.pads[j.bridgeTo].name} \u2013 wick it off` });
      if (j.quality === "burnt") F(FX.burnt);
      if (j.wires.length > 1) F(FX.two);
      if (msgs.length) this.addRemark(j.pad, msgs.join(" \xB7 "), "bad");
      else if (j.wires.length && (live || this.tested)) this.addRemark(j.pad, "\u2713 " + pd.name, "ok");
      this.renderFaults();
    }
    renderFaults() {
      if (!this.fxBox) return;
      const fs = this.faults || [];
      if (!fs.length) {
        this.fxBox.innerHTML = "";
        return;
      }
      this.fxBox.innerHTML = `<h6>What would happen</h6>` + fs.slice(0, 4).map((f) => `<div class="fx"><b>${f.msg}</b><span>\u26A0 ${f.effect}</span><em>Fix: ${f.fix}</em></div>`).join("") + (fs.length > 4 ? `<div class="fx"><em>+ ${fs.length - 4} more\u2026</em></div>` : "") + `<button class="btnw fxall">Explain all faults</button>`;
      this.fxBox.querySelector(".fxall").onclick = () => this.explainAll();
    }
    explainAll() {
      const fs = this.faults || [];
      const d = document.querySelector("#dlg");
      if (!d) return;
      document.querySelector("#dlgt").textContent = "Soldering lab \xB7 implications of the faults found";
      document.querySelector("#dlgtabs").innerHTML = "";
      document.querySelector("#dlgbody").innerHTML = (fs.length ? '<ol class="gs">' + fs.map((f) => `<li><b>${f.msg}</b><br>\u26A0 <span>${f.effect}</span><br><em style="color:var(--green)">Fix: ${f.fix}</em></li>`).join("") + "</ol>" : "<p>No faults found.</p>") + `<h4>Reference \u2013 what each mistake does</h4><ul class="gs">${Object.values(FX).map((f) => `<li><b>${f.msg}</b> \u2013 ${f.effect}</li>`).join("")}</ul>`;
      d.classList.add("on");
      document.querySelector("#dlgbg").classList.add("on");
    }
    addRemark(pad, text, cls) {
      const m = el2("div", "mk lab " + cls, `<i></i><span>${text}</span>`);
      $2("#mk").append(m);
      this.remarks.push({ pad, m, text });
    }
    test() {
      this.tested = true;
      for (const r of this.remarks) r.m.remove();
      this.remarks = [];
      let good = 0, bad = 0;
      for (const j of this.joints.values()) {
        if (j.wires.length || j.amount > 0) this.evalJoint(j, false);
      }
      for (const w of this.wires) {
        const j = w.pad && this.joints.get(w.pad);
        if (!w.pad) {
          bad++;
          this.addRemarkAtWire(w, `${w.label}: not connected`);
          continue;
        }
        if (!j || !j.quality) {
          bad++;
          this.addRemark(w.pad, `${w.label}: placed but not soldered`, "bad");
          continue;
        }
        if (this.jointOK(w, j)) good++;
        else bad++;
      }
      for (const j of this.joints.values()) if (j.bridgeTo) bad++;
      const tk = TASKS[this.task];
      if ((tk.key === "mdir" || tk.key === "motor") && this.wires.every((w) => w.pad && /^M1_/.test(w.pad))) {
        const perm = this.wires.map((w) => +w.pad.slice(3));
        const inv = (perm[0] > perm[1]) + (perm[0] > perm[2]) + (perm[1] > perm[2]);
        const dir = inv % 2 === 0 ? 1 : -1;
        this.spin = 3.2;
        this.spinDir = dir;
        this.dirArrow.visible = true;
        this.dirArrow.scl = [dir, 1, 1];
        if (tk.key === "mdir" && dir < 0) {
          bad++;
          const f = { pad: "M1_1", ...FX.mdir };
          this.faults = [...(this.faults || []).filter((x) => x.msg !== f.msg), f];
          this.addRemark("M1_1", f.msg, "bad");
          this.renderFaults();
        } else this.addRemark("M1_1", dir > 0 ? "\u21BB Motor 1 spins CW (correct for props-in)" : "\u21BA Motor 1 spins CCW \u2013 set direction in software or swap 2 wires", dir > 0 ? "ok" : "bad");
      }
      this.stat.innerHTML = `<span style="color:var(--green)">${good} good</span><span style="color:${bad ? "var(--red)" : "var(--ink3)"}">${bad} fault${bad === 1 ? "" : "s"}</span>`;
      const t = TASKS[this.task];
      const ok = bad === 0 && good === this.wires.length;
      this.R;
      window.__app && document.querySelector("#toast") && (() => {
        const tt = $2("#toast");
        tt.textContent = ok ? t.pass : `Power-on test: ${bad} fault${bad === 1 ? "" : "s"} found \u2013 see red remarks`;
        tt.classList.add("on");
        clearTimeout(this._tt);
        this._tt = setTimeout(() => tt.classList.remove("on"), 3200);
      })();
      this.renderList();
    }
    addRemarkAtWire(w, text) {
      const m = el2("div", "mk lab bad", `<i></i><span>${text}</span>`);
      $2("#mk").append(m);
      this.remarks.push({ wire: w, m, text });
    }
    // ----------------------- pointer -----------------------
    pointer(type, e) {
      const x = e.clientX, y = e.clientY;
      if (type === "down") {
        this.wantsOrbit = false;
        if (e.button !== 0) {
          this.wantsOrbit = true;
          return;
        }
        if (this.tool === "tweez") {
          let best = null, bd = 18;
          for (const w of this.wires) {
            const sp = this.R.project(w.end, innerWidth, innerHeight);
            const d = Math.hypot(sp.x - x, sp.y - y);
            if (d < bd) {
              bd = d;
              best = w;
            }
          }
          if (best) {
            this.grab = best;
            if (best.pad) {
              const j = this.joints.get(best.pad);
              if (j && j.quality && j.amount > 0.3) {
                this.toast("Joint is soldered \u2013 heat it or use the wick first");
                this.grab = null;
                return;
              }
              this.detach(best);
            }
            return;
          }
          this.wantsOrbit = true;
          return;
        }
        if (this.tool === "iron") {
          const p = this.rayToY(x, y, this.boardY());
          const pad = p && this.padAt(p, 2.2);
          if (pad) {
            this.startHeat(pad);
            return;
          }
          this.wantsOrbit = true;
          return;
        }
        if (this.tool === "wick") {
          const p = this.rayToY(x, y, this.boardY());
          const pad = p && this.padAt(p, 2.4);
          if (pad && this.joints.get(pad)) {
            this.wickAnim = { pad, t: 0 };
            return;
          }
          this.wantsOrbit = true;
          return;
        }
      }
      if (type === "move") {
        if (this.grab) {
          const p = this.rayToY(x, y, this.boardY() + 0.3);
          if (p) {
            p[1] = Math.max(1 + this.grab.r, p[1]);
            const over = this.padAt(p, 2);
            this.grab.end = over ? [this.pads[over].w[0], this.pads[over].w[1] + 0.3, this.pads[over].w[2]] : p;
            this.grab.hoverPad = over;
            this.updateWire(this.grab);
          }
        }
        this.cursor = [x, y];
      }
      if (type === "up") {
        if (this.grab) {
          const w = this.grab;
          const over = w.hoverPad;
          if (over) {
            const j = this.joints.get(over);
            this.attach(w, over);
            if (j && j.quality) {
              this.toast("Pad already has solder \u2013 reflow it with the iron");
            }
          } else {
            const p = w.end;
            if (Math.hypot(p[0], p[2]) < 24) p[1] = this.boardY() + w.r;
            else p[1] = 2 + w.r;
            w.end = p;
            this.updateWire(w);
          }
          this.grab = null;
          this.renderList();
        }
        if (this.heating) {
          const h2 = this.heating;
          this.heating = null;
          this.finishJoint(h2.pad, h2.t);
        }
        this.wantsOrbit = false;
      }
    }
    key(e) {
      if (e.key === "1") this.setTool("tweez");
      if (e.key === "2") this.setTool("iron");
      if (e.key === "3") this.setTool("wick");
      if (e.key === "t" || e.key === "T") this.test();
      if (e.key === "Escape") window.__app.setMode("class");
    }
    toast(msg) {
      const tt = $2("#toast");
      tt.textContent = msg;
      tt.classList.add("on");
      clearTimeout(this._tt);
      this._tt = setTimeout(() => tt.classList.remove("on"), 2400);
    }
    // ----------------------- per-frame -----------------------
    update(dt, t, orb2) {
      if (!this.built) return;
      if (this.camRef) this.camEye = this.camRef.eye;
      this.root.update(null);
      const iron = this.iron;
      let tipP = null;
      if (this.tool === "iron" && this.cursor) tipP = this.rayToY(this.cursor[0], this.cursor[1], this.boardY() + 0.6);
      if (tipP) {
        iron.pos = tipP;
        const R0 = this.R;
        const vd = v3.norm(v3.sub(tipP, this.camEye || [0, 200, 200]));
        const away = v3.norm([vd[0], 0, vd[2]]);
        const right = v3.cross(away, [0, 1, 0]);
        const d = v3.norm(v3.add(v3.add([0, 1, 0], v3.scale(away, 0.75)), v3.scale(right, 0.35)));
        iron.q = quatFromTo([0, 1, 0], d);
        iron.rot = [0, 0, 0];
      } else {
        iron.pos = [-102, 46, -80];
        iron.q = null;
        iron.rot = [0, 0, -0.6];
      }
      const glow = this.heating ? Math.min(1, this.heating.t * 2) : 0;
      this.tipMat.emis = [0.9 * glow, 0.28 * glow, 0.04 * glow];
      if (this.heating) {
        const h2 = this.heating;
        h2.t += dt;
        const j = this.joints.get(h2.pad);
        if (j) {
          j.amount = Math.min(4, (j.prevAmount || 0) + Math.max(0, h2.t - 0.35) * 0.95);
          j.quality = h2.t < 0.75 ? "cold" : "good";
          if (j.amount > 0.05) this.setJointVisual(j);
          for (const w of j.wires) {
            w.end[1] = this.pads[h2.pad].w[1] + 0.25;
          }
        }
        $2("#heat").innerHTML = `Tip 350 \xB0C \xB7 dwell <span style="color:${h2.t < 0.75 ? "var(--amber)" : h2.t < 2.8 ? "var(--green)" : "var(--red)"}">${h2.t.toFixed(1)} s</span> ${h2.t < 0.75 ? "\xB7 heating pad\u2026" : h2.t < 2.8 ? "\xB7 solder flowing \u2713 release" : h2.t < 4.2 ? "\xB7 too much solder!" : "\xB7 overheating!"}`;
        if (Math.random() < dt * 22) {
          const s = this.smoke.find((x) => x.life <= 0);
          if (s) {
            const pd = this.pads[h2.pad];
            s.life = 1;
            s.p = [pd.w[0] + (Math.random() - 0.5), pd.w[1] + 1, pd.w[2] + (Math.random() - 0.5)];
            s.v = [(Math.random() - 0.5) * 3, 9 + Math.random() * 6, (Math.random() - 0.5) * 3];
          }
        }
      } else $2("#heat").innerHTML = this.tool === "iron" ? "Tip 350 \xB0C \xB7 ready \u2013 press & hold on a pad" : this.tool === "wick" ? "Desolder wick + flux \xB7 click a joint" : "Tweezers \xB7 drag a tinned wire end onto a pad";
      for (const s of this.smoke) {
        if (s.life > 0) {
          s.life -= dt * 0.7;
          s.p = v3.add(s.p, v3.scale(s.v, dt));
          s.v[0] += Math.sin(t * 3 + s.p[1]) * dt * 4;
          s.n.visible = true;
          s.n.pos = s.p;
          const sc = 0.6 + (1 - s.life) * 3.2;
          s.n.scl = [sc, sc, sc];
          s.n.mat.opacity = Math.max(0, s.life) * 0.18;
        } else s.n.visible = false;
      }
      if (this.wickAnim) {
        const wa = this.wickAnim;
        wa.t += dt;
        const j = this.joints.get(wa.pad);
        if (j) {
          j.amount = Math.max(0, j.amount - dt * 2.2);
          if (j.amount > 0.05) this.setJointVisual(j);
        }
        if (!j || j.amount <= 0.02 || wa.t > 2) {
          if (j) {
            this.removeJointNode(j);
            const ws = j.wires.slice();
            for (const w of ws) {
              this.detach(w);
              w.end = v3.add(w.end, [0, 1.2, 4]);
              this.updateWire(w);
            }
            this.joints.delete(wa.pad);
            this.remarks = this.remarks.filter((r) => {
              if (r.pad === wa.pad) {
                r.m.remove();
                return false;
              }
              return true;
            });
            this.faults = (this.faults || []).filter((x) => x.pad !== wa.pad);
            this.renderFaults();
          }
          this.wickAnim = null;
          this.renderList();
        }
      }
      if (this.spin > 0) {
        this.spin -= dt;
        this.labProp.rot[1] -= this.spinDir * dt * 14;
        this.mot.rot[1] = 0;
      }
      for (const w of this.wires) if (w.pad) this.updateWire(w);
      const W = innerWidth, H = innerHeight;
      const used = [];
      for (const r of this.remarks) {
        const p = r.pad ? this.pads[r.pad].w : r.wire.end;
        const sp = this.R.project([p[0], p[1] + 1.2, p[2]], W, H);
        let y = sp.y;
        const w = r.text.length * 6.2 + 30;
        for (let k = 0; k < 8 && used.some((u) => Math.abs(u[1] - y) < 20 && sp.x < u[0] + u[2] && sp.x + w > u[0]); k++) y -= 21;
        used.push([sp.x, y, w]);
        r.m.style.transform = `translate(${sp.x - 5.5}px,${y - 5.5}px)`;
        r.m.style.display = sp.behind ? "none" : "";
      }
    }
    render(cam2) {
      this.R.render(this.root, cam2, { noUpdate: true });
    }
  };
  function quatFromTo(a, b) {
    const d = v3.dot(a, b);
    if (d < -0.9999) return [1, 0, 0, 0];
    const c = v3.cross(a, b);
    const q = [c[0], c[1], c[2], 1 + d];
    const l = Math.hypot(...q);
    return q.map((x) => x / l);
  }
  function fcPads(fc) {
    fc.update(fc.parent ? fc.parent.world : null);
    const P = {};
    const u = fc.ud;
    const add = (key, name, local, out) => {
      // The classroom FC model has a specific pad map; ignore legacy labels
      // that do not physically exist on this board instead of passing
      // undefined coordinates into the world transform.
      if (!Array.isArray(local) || local.length < 3) return;
      P[key] = { name, w: m4.point(fc.world, local), out };
    };
    const front = ["GND", "VBAT", "MOT1", "MOT2", "MOT3", "MOT4", "TEL", "CUR"];
    front.forEach((name, i) => add("F_" + i, name, u.pads["F_" + i], [0, 0, -1]));
    const rear = ["VBAT", "TX1", "GND", "GPIO2", "GPIO3", "GPIO4", "GPIO1"];
    rear.forEach((name, i) => add("B_" + i, name, u.pads["B_" + i], [0, 0, 1]));
    ["BZ+", "BZ-", "LED"].forEach((name) => add(name, name, u.pads[name], [-1, 0, 0]));
    ["+5V", "GND", "VID1", "VID2", "VID", "VBAT", "TX1", "RX1"].forEach((name) => add("R_" + name, name, u.pads["R_" + name], [1, 0, 0]));
    ["+5V", "GND", "SCL", "SDA", "TX3", "RX3"].forEach((name) => add("L_" + name, name, u.pads["L_" + name], [-1, 0, 0]));
    return P;
  }
  function escPads(esc3) {
    esc3.update(esc3.parent ? esc3.parent.world : null);
    const P = {};
    const u = esc3.ud;
    P["BAT-"] = { name: "\u2212", w: m4.point(esc3.world, u.batNeg), out: [0, 0, 1], sx: 1.8, sz: 1.5 };
    P["BAT+"] = { name: "+", w: m4.point(esc3.world, u.batPos), out: [0, 0, 1], sx: 1.8, sz: 1.5 };
    P["CAP-"] = { name: "CAP G", w: m4.point(esc3.world, u.capNeg), out: [0, 0, 1], sx: 0.6, sz: 0.6 };
    P["CAP+"] = { name: "CAP +", w: m4.point(esc3.world, u.capPos), out: [0, 0, 1], sx: 0.6, sz: 0.6 };
    for (const k of ["M1", "M2", "M3", "M4"]) u.mp[k].forEach((p, i) => {
      P[k + "_" + i] = { name: k + "-" + "ABC"[i], w: m4.point(esc3.world, p), out: [Math.sign(p[0]), 0, 0], sx: 1.2, sz: 1.1 };
    });
    return P;
  }
  var FX = {
    short: { msg: "Power on a ground pad \u2013 DEAD SHORT", effect: "The 5 V BEC goes into current limit or burns; the FC browns out/reboots, the USB port shuts down and thin traces can burn open.", fix: "Disconnect the pack and inspect the connector pinout; verify positive and ground against the manual before powering." },
    rev: { msg: "REVERSED BATTERY POLARITY", effect: "At plug-in current flows through the MOSFET body diodes: MOSFETs and the TVS diode burn within milliseconds, often with smoke or fire. The FC behind it can die too.", fix: 'Red to the "+" pad, black to "\u2212". Always do the first power-up through a smoke stopper.' },
    capRev: { msg: "Capacitor reversed", effect: "A reversed electrolytic heats up, bulges and can vent or burst violently; it also stops absorbing voltage spikes, so the stack sees spikes far above 25 V.", fix: "Stripe (short leg) to the CAP G hole, long leg to CAP +." },
    capPad: { msg: "Capacitor on the battery pads", effect: "Works only with correct polarity, but the long legs add inductance (less effective) and vibration can crack the joints or tear the pads.", fix: "Use the dedicated CAP holes with the shortest legs." },
    txtx: { msg: "TX \u2192 TX (UART not crossed)", effect: 'No data: the receiver may be bound to the radio but the FC gets nothing \u2192 "RXLOSS", failsafe, cannot arm. For GPS: no position, GPS Rescue unavailable. For the VTX: no OSD.', fix: "Cross the UART: device TX \u2192 FC RX, device RX \u2190 FC TX." },
    motorPad: { msg: "Motor on the wrong ESC channel", effect: "The motor obeys another corner's DShot signal: motor order is wrong, so the quad flips or yaws violently the moment it arms.", fix: 'Resolder to the correct pads, or remap with Betaflight Motors tab \u2192 "Reorder motors".' },
    i2c: { msg: "SDA / SCL swapped", effect: 'The compass (and any I2C sensor) is not detected: no heading, GPS Rescue/RTH disabled or circling ("toilet-bowling") in iNav/ArduPilot.', fix: "Device DA \u2192 SDA, CL \u2192 SCL (I2C is NOT crossed)." },
    buz: { msg: "Buzzer polarity reversed", effect: "The active buzzer is polarised \u2013 it stays silent (usually no damage), so you lose arming tones and the lost-model alarm.", fix: "Red to BZ+, black to BZ\u2212." },
    wrong: { msg: "Wire on the wrong pad", effect: "The function will not work; if a signal lands on a power pad the device input can be destroyed.", fix: "Check the pad label against the wiring diagram before soldering." },
    cold: { msg: "Cold joint \u2013 dull & grainy", effect: "High resistance and an intermittent contact: fine on the bench, then fails from vibration in flight \u2192 failsafe, video loss or a motor desync.", fix: "Add flux, reheat 1\u20132 s until the solder flows and turns shiny." },
    bridge: { msg: "Solder bridge", effect: "Shorts neighbouring pads: 5 V to G = dead short, TX to RX = garbled data, two motor phases = burnt ESC channel.", fix: "Flux + desolder wick, then re-solder with less solder." },
    burnt: { msg: "Overheated joint", effect: "The pad can lift off the board and its trace can break \u2013 repair then needs a jumper wire to the nearest via.", fix: "Keep dwell under ~3 s at 350 \xB0C; use a bigger tip instead of more time." },
    two: { msg: "Two wires on one pad", effect: "Two outputs drive one line (they fight) or a device is wired in parallel where it should not be.", fix: "One wire per pad unless the diagram says otherwise." },
    mdir: { msg: "Motor rotation does not match the props-out diagram", effect: "A motor rotating in the wrong direction will not produce the intended thrust direction for its installed propeller.", fix: "Remove all propellers, verify motor order and rotation in the FC / ESC configurator, and compare the result with the RUDRA MR1- 5 reference diagram before fitting props." }
  };
  function wrongMsg(w, pd, pads) {
    const n = pd.name;
    const tgt = w.targetLabel;
    const isG = (x) => x === "G" || x === "\u2212";
    const isV = (x) => ["5V", "+5V", "VBAT", "+", "BAT", "3V3"].includes(x);
    const M2 = (fx, msg) => ({ ...fx, msg: msg || fx.msg });
    if (w.kind === "pwr" && isG(n)) return M2(FX.short, `${w.label} on a ground pad \u2013 DEAD SHORT`);
    if (w.kind === "gnd" && isV(n)) return M2(FX.short, `${w.label} on ${n} \u2013 DEAD SHORT`);
    if (w.kind === "batpos" && n === "\u2212") return M2(FX.rev, "REVERSED POLARITY \u2013 battery + on the \u2212 pad");
    if (w.kind === "batneg" && n === "+") return M2(FX.rev, "REVERSED POLARITY \u2013 battery \u2212 on the + pad");
    if (w.kind === "capneg" && n.includes("+")) return M2(FX.capRev, "Capacitor reversed \u2013 stripe (\u2212) leg must go to the CAP G hole");
    if (w.kind === "cappos" && (n === "CAP G" || n === "\u2212")) return M2(FX.capRev, "Capacitor reversed \u2013 + leg must go to the CAP + hole");
    if ((w.kind === "capneg" || w.kind === "cappos") && (n === "+" || n === "\u2212")) return M2(FX.capPad);
    if (w.kind === "tx" && /^T\d/.test(n)) return M2(FX.txtx, `TX \u2192 TX: no link. ${w.label} must cross to ${tgt}`);
    if (w.kind === "rx" && /^R\d/.test(n)) return M2(FX.txtx, `RX \u2192 RX: no link. ${w.label} must cross to ${tgt}`);
    if (w.kind === "motor" && /^M\d-/.test(n)) return M2(FX.motorPad, `${w.label} is on ${n.split("-")[0]} pads \u2013 must go to ${tgt}`);
    if (w.kind === "i2c" && (n === "SDA" || n === "SCL")) return M2(FX.i2c);
    if (w.kind === "bzpos" && n === "BZ-") return M2(FX.buz);
    if (w.kind === "bzneg" && n === "BZ+") return M2(FX.buz);
    if ((w.kind === "pwr" || w.kind === "bzpos") && /^(T|R)\d|SDA|SCL|LED|S9|SBUS/.test(n)) return M2(FX.wrong, `${w.label} (power) on signal pad ${n} \u2013 can destroy the input`);
    return M2(FX.wrong, `${w.label} must go to ${tgt} \u2013 it is on ${n}`);
  }
  var RXW = (i) => [1.6 + i * 3.25 - 6.5, 0.85, 4.1];
  var TASKS = [
    {
      key: "rx",
      name: "1 · IRONghost Air Unit DS 5W → FC VTX connector",
      board: "fc",
      desc: "Use the documented hybrid cable. Air Unit GND, VID, VBAT and S connect to FC VTX GND, VID, VBAT and TX1. FC +5V and Air Unit T are not connected in the standard 5W cable.",
      pass: "Connection check passed · direct VBAT and UART TX assignments verified",
      wires: [
        { id: "r5", label: "GND · Air Unit → FC VTX GND", color: "black", r: 0.42, src: [13.2, 3, -13.5], srcDir: [0,0,1], start: [-12,2,10], target: "R_GND", targetLabel: "GND", kind: "gnd" },
        { id: "rv", label: "VID · Air Unit → FC VTX VID", color: "yellow", r: 0.42, src: [14.45, 3, -13.5], srcDir: [0,0,1], start: [-8,2,10], target: "R_VID", targetLabel: "VID", kind: "video" },
        { id: "rb", label: "VBAT · Air Unit ← direct battery", color: "red", r: 0.42, src: [15.7, 3, -13.5], srcDir: [0,0,1], start: [-4,2,10], target: "R_VBAT", targetLabel: "VBAT", kind: "pwr" },
        { id: "rs", label: "S · Air Unit → FC TX1", color: "blue", r: 0.42, src: [16.95, 3, -13.5], srcDir: [0,0,1], start: [0,2,10], target: "B_6", targetLabel: "TX1", kind: "tx" }
      ]
    },
    {
      key: "gps",
      name: "2 · GPS / Magnetometer → 6-pin JST-GH",
      board: "fc",
      desc: "The FC GPS / Magnetometer connector provides +5V, GND, SCL, SDA, TX3 and RX3. Confirm the installed module's matching pinout before connecting it.",
      pass: "GPS connector assignment checked against the FC 3030 F405 manual",
      wires: [["red", "5V", "B_0", "Red · GPS +5V", "pwr"], ["black", "GND", "B_1", "Black · GPS GND", "gnd"], ["orange", "SCL", "B_2", "Orange · GPS SCL", "i2c"], ["yellow", "SDA", "B_3", "Yellow · GPS SDA", "i2c"], ["green", "TX3", "B_4", "Green · FC TX3 → GPS RX", "tx"], ["blue", "RX3", "B_5", "Blue · FC RX3 ← GPS TX", "rx"]].map(([c, tl, tg, l, k], i) => ({ id: "g" + i, label: l, color: c, r: 0.4, src: [6 - 2.5 + i, 3.6, 59.8], srcDir: [0, 0, -1], start: [-10 + i * 4.2, 2, 34 + i % 2 * 2], target: tg, targetLabel: tl, kind: k }))
    },
    {
      key: "escpwr",
      name: "3 · Battery / ESC power connection",
      board: "esc",
      desc: "Verify XT60 polarity and the ESC battery input. The FC 8-pin JST-GH carries GND, VBAT, MOT1–MOT4, TEL and CUR. No separate capacitor is specified as standard in the supplied aircraft manual.",
      pass: "Battery connection check passed · XT60 polarity confirmed",
      wires: [
        { id: "xp", label: "Battery positive → ESC VBAT", color: "red", r: 1.1, src: [3.6, 6, 80], srcDir: [0, 0, -1], start: [14, 2.5, 46], target: "BAT+", targetLabel: "+", kind: "batpos" },
        { id: "xn", label: "Battery negative → ESC GND", color: "black", r: 1.1, src: [-3.6, 6, 80], srcDir: [0, 0, -1], start: [-14, 2.5, 46], target: "BAT-", targetLabel: "−", kind: "batneg" }
      ]
    },
    {
      key: "motor",
      name: "4 · Motor 1 → ESC M1 outputs",
      board: "esc",
      desc: "Three motor phase wires connect each 2408 2200KV motor to its corresponding ESC output. Verify motor order and direction with all propellers removed.",
      pass: "Motor phase connection checked · propellers remain removed",
      wires: [0, 1, 2].map((i) => ({ id: "m" + i, label: "Phase " + "ABC"[i], color: "black", r: 0.85, src: [92, 4 + i * 2.2, -4 + i * 4], srcDir: [-1, 0, 0], start: [44 + i * 3, 2, 12 + i * 5], target: ["M1_0", "M1_1", "M1_2"][i], targetLabel: "M1", kind: "motor" }))
    },
    {
      key: "repair",
      name: "5 · Connector inspection exercise",
      board: "fc",
      desc: "Inspect a simulated installation. Check Air Unit signal names, direct VBAT, the TX1 serial line and the unused +5V / T positions before applying power.",
      pass: "Inspection complete · no unsupported 5V feed or unused signal connection",
      wires: [
        { id: "r5", label: "Air Unit GND", color: "black", r: 0.42, src: [13.2, 3, -13.5], srcDir: [0,0,1], start: [-12,2,10], target: "R_GND", targetLabel: "GND", kind: "gnd" },
        { id: "rv", label: "Air Unit VID", color: "yellow", r: 0.42, src: [14.45, 3, -13.5], srcDir: [0,0,1], start: [-8,2,10], target: "R_VID", targetLabel: "VID", kind: "video" },
        { id: "rb", label: "Air Unit VBAT", color: "red", r: 0.42, src: [15.7, 3, -13.5], srcDir: [0,0,1], start: [-4,2,10], target: "R_VBAT", targetLabel: "VBAT", kind: "pwr" },
        { id: "rs", label: "Air Unit S", color: "blue", r: 0.42, src: [16.95, 3, -13.5], srcDir: [0,0,1], start: [0,2,10], target: "B_6", targetLabel: "TX1", kind: "tx" }
      ],
      preset: [["r5", "R_GND", "good"], ["rv", "R_VID", "good"], ["rb", "R_VBAT", "good"], ["rs", "B_6", "good"]]
    }
  ];

