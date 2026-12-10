  // src/app.js
  var $3 = (s) => document.querySelector(s);
  var canvas = $3("#gl");
  var R2 = new Renderer(canvas);
  var HI = false; // Start with lightweight textures; higher detail can be enabled in Settings.
  initKit(R2, HI);
  var scene = new Node("scene");
  var world = new Node("world");
  scene.add(world);
  const showroom = N("showroom");
  showroom.ud.always = true;
  const showroomThemes = { dark: buildShowroom("dark"), light: buildShowroom("light") };
  showroom.add(showroomThemes.dark, showroomThemes.light);
  world.add(showroom);
  const rudra10Scene = N("rudra10Scene");
  let rudra10Rig, rudra10ShowroomThemes;
  let rudra10UI;
  var HOVER = 262;
  var { drone, ctx } = buildDrone();
  drone.pos = [0, HOVER, 0];
  world.add(drone);
  var harness = buildHarness(drone, ctx);
  var blob = N("blob", G2.plane(560, 520), MAT.shadowBlob);
  blob.pos = [0, 0.6, 10];
  blob.cast = false;
  blob.ud.always = true;
  world.add(blob);
  var { root: servoEx, servo } = buildServo();
  servoEx.pos = [-120, 0, -250];
  servoEx.rot = [0, 2.36, 0];
  world.add(servoEx);
  var radio = buildRadio();
  radio.pos = [-32, 0, 480];
  radio.rot = [0, 2.5, 0];
  world.add(radio);
  var goggles2 = buildGoggles();
  goggles2.pos = [-500, 0, -10];
  goggles2.rot = [0, -0.85, 0];
  world.add(goggles2);
  var svMount = N("servoMount");
  svMount.pos = [0, -3, 50];
  svMount.rot = [0, Math.PI / 2, 0];
  svMount.visible = false;
  drone.add(svMount);
  mute(true);
  var { servo: dServo } = buildServo({ stand: false, wires: false });
  mute(false);
  dServo.rot = [Math.PI, 0, 0];
  svMount.add(dServo);
  {
    const tp = N("servoTPU", G2.rbox(30, 3, 14, 1, 2), MAT.tpu);
    tp.pos = [0, 1.5, 0];
    svMount.add(tp);
  }
  var svJR = jrPlug();
  svJR.pos = [3, -6.5, 76];
  svJR.rot = [0, Math.PI, 0];
  svJR.visible = false;
  drone.add(svJR);
  var svHdr = plugHousing("hdr3", 3, 2.54, 2.6, 5, MAT.plasticBlack, { side: 2.6, windows: false });
  svHdr.pos = [0, 0, -9.7];
  svHdr.rot = [0, Math.PI, 0];
  svJR.add(svHdr);
  {
    const pb = new Batch();
    for (let k = 0; k < 3; k++) pb.add(MAT.goldPin, cg("hdrpin", () => G2.box(0.64, 0.64, 6)), [svHdr.ud.pinX(k), 0, -2.5]);
    for (const nd of pb.nodes()) svHdr.add(nd);
  }
  part(svMount, {
    key: "servoLink",
    name: "Payload servo (on drone)",
    cat: "hw",
    sys: ["servo", "aux"],
    level: 0,
    anchor: [0, -30, 0],
    short: "SG90 \xB7 FC S9 \u2192 50 Hz PWM",
    lines: ["Same SG90, bolted under the bottom plate on a TPU mount (payload drop / release pin)", "Example accessory lead only: ground, regulated power within the FC 5V/2A budget, and a firmware-configured payload output.", "JR plug mates with a 3-pin header pigtail soldered to the FC pads", "Controller input \u2192 IRONghost GHST \u2192 FC \u2192 configured payload output (illustrative; output mapping depends on firmware).", "iNav/ArduPilot: assign S9 as a servo output; Betaflight: remap S9 as SERVO + channel forwarding"]
  });
  var svLinkWires = [];
  [["brown"], ["red"], ["orange"]].forEach(([c], k) => {
    const o = (k - 1) * 1.05;
    svLinkWires.push(harness.add({ key: "svlead_" + k, color: c, r: 0.5, rs: 6, sys: ["servo"], label: ["Brown \xB7 servo GND", "Red \xB7 servo V+", "Orange \xB7 servo signal"][k], hidden: true, pts: [[dServo, [-11.2, 3.2, o]], [dServo, [-16, 2.2, o]], [svJR, [svJR.ud.pinX(k), 0.3, 12]], [svJR, [svJR.ud.pinX(k), 0, 7.4]]] }));
  });
  svLinkWires.push(...addServoLink(harness, ctx.fc, svHdr));
  var gHarness = new Harness(world);
  var V = buildVariants({ drone, ctx, world, H: harness, gH: gHarness, radio, goggles: goggles2 });
  var svlRF = /* @__PURE__ */ new Map();
  for (const w of svLinkWires) if (/^svl_/.test(w.key)) svlRF.set(w, w.pts);
  var tag = (n, sys) => {
    if (n) n.ud.sys = sys;
  };
  ctx.cover.traverse((n) => {
    if (n.name === "pad") tag(n, ["power-hw", "power"]);
    if (n.name === "topscrews") tag(n, ["fasteners", "frame"]);
    if (n.name === "antMount") tag(n, ["mounts", "video"]);
  });
  drone.traverse((n) => {
    if (n.name === "armscrews" || n.name === "bscrews") tag(n, ["fasteners", "frame"]);
    if (n.name === "stackHW") tag(n, ["fasteners", "control", "motors"]);
    if (n.name === "camTPU") tag(n, ["mounts", "video"]);
  });
  byKey.battery.sys.push("power-hw");
  byKey.straps.sys.push("power-hw");
  byKey.xt60.sys.push("power-hw");
  R2.shadowBox = { c: [0, 120, 0], r: 640 };
  var cam = { fov: 35 * Math.PI / 180, near: 2, far: 9e3, eye: [0, 0, 0], target: [0, 0, 0], up: [0, 1, 0] };
  var HOME = { theta: 2.37, phi: 1.22, r: 1100, target: [0, HOVER + (D.yMid + D.yTop) / 2, 0] };
  var orb = { theta: 2.6, phi: 0.95, r: 1500, target: [0, 300, 0], t: { ...HOME, target: HOME.target.slice() } };
  const rudra5Orbit = orb;
  const rudra10Home = { ...HOME, r: 1520, target: [-30, HOVER + 28, 84] };
  const rudra10Orbit = { ...rudra10Home, target: rudra10Home.target.slice(), t: { ...rudra10Home } };
  let rudra10Active = false;
  function setOrbit(o, instant = false) {
    Object.assign(orb.t, o);
    if (o.target) orb.t.target = o.target.slice();
    if (instant) {
      Object.assign(orb, { theta: orb.t.theta, phi: orb.t.phi, r: orb.t.r, target: orb.t.target.slice() });
    }
  }
  function updateOrbit(dt) {
    const k = 7;
    orb.theta = damp(orb.theta, orb.t.theta, k, dt);
    orb.phi = damp(orb.phi, orb.t.phi, k, dt);
    orb.r = damp(orb.r, orb.t.r, k, dt);
    for (let i = 0; i < 3; i++) orb.target[i] = damp(orb.target[i], orb.t.target[i], k, dt);
    const sp = Math.sin(orb.phi);
    const radius = rudra10Active ? orb.r * Math.max(1, innerHeight / innerWidth) : orb.r;
    cam.eye = [orb.target[0] + radius * sp * Math.sin(orb.theta), orb.target[1] + radius * Math.cos(orb.phi), orb.target[2] + radius * sp * Math.cos(orb.theta)];
    if (!inLab() && cam.eye[1] < 12) {
      cam.eye[1] = 12;
    }
    cam.target = orb.target;
  }
  var mode = "class";
  const inLab = () => rudra10Active ? rudra10UI.view === "lab" : mode === "lab";
  var st = { focus: null, open: false, iso: null, section: false, flip: false, explode: 0, armed: false, propsOut: true, sticks: false, rf: false, pip: false, quiz: null, servoLink: false };
  var settings = { labels: true, density: "key", coverClear: false, xray: false, wires: true, dims: false, shadows: true, quality: new URLSearchParams(location.search).get("q") || "fast", appearance: "dark", float: true, autorot: false, ghost: false, units: "mm", theme: "stealth", spread: 1.3, designators: false, ctrl: "rf", video: "analog" };
  {
    const c = new URLSearchParams(location.search).get("cfg");
    if (c) {
      const [a, b] = c.split("-");
      if (a === "rf" || a === "of") settings.ctrl = a;
      if (b === "analog" || b === "digital") settings.video = b;
    }
  }
  function setAppearance(appearance) {
    settings.appearance = appearance;
    const light = appearance === "light";
    document.body.classList.toggle("light", light);
    document.body.classList.toggle("dark", !light);
    for (const themes of [showroomThemes, rudra10ShowroomThemes]) {
      if (!themes) continue;
      themes.light.visible = light;
      themes.dark.visible = !light;
    }
  }
  let activeClassroomTransition;
  function transitionView(apply, kind = "appearance") {
    if (!window.__classroomReady || !document.startViewTransition ||
        matchMedia("(prefers-reduced-motion: reduce)").matches) {
      apply();
      return;
    }
    const root = document.documentElement;
    root.dataset.classroomTransition = kind;
    const transition = document.startViewTransition(() => {
      if (!apply()) return;
      // Paint the destination camera and scene before the browser captures the new view.
      if (inLab()) lab.render(cam);
      else R2.render(rudra10Active ? rudra10Scene : scene, cam);
    });
    activeClassroomTransition = transition;
    const clear = () => {
      if (activeClassroomTransition === transition) delete root.dataset.classroomTransition;
    };
    transition.finished.then(clear, clear);
    // A newer selection can supersede a transition before its animation starts.
    transition.ready.catch(() => {});
  }
  let requestedAppearance = settings.appearance;
  function switchAppearance(appearance) {
    if (appearance === requestedAppearance) return;
    requestedAppearance = appearance;
    transitionView(() => {
      if (requestedAppearance !== appearance) return false;
      setAppearance(appearance);
      ui.sync();
      return true;
    });
  }
  var anim = /* @__PURE__ */ new Set();
  var tOff = /* @__PURE__ */ new Map();
  var tRoff = /* @__PURE__ */ new Map();
  var tFade = /* @__PURE__ */ new Map();
  // Some optional assemblies are absent in particular FC/config variants.
  // Never enqueue a missing/non-animatable node: animate() expects these fields.
  function setOff(n, v) {
    if (!n || !Array.isArray(n.off)) return;
    tOff.set(n, v);
    anim.add(n);
  }
  function setRoff(n, v) {
    if (!n || !Array.isArray(n.roff)) return;
    tRoff.set(n, v);
    anim.add(n);
  }
  function setFade(n, v) {
    if (!n || typeof n.fade !== "number") return;
    tFade.set(n, v);
    anim.add(n);
  }
  var motorNodes = MOTORS.map((m) => ctx.motors[m.k]);
  var batG = ctx.battery.parent;
  function stateTargets() {
    tOff.clear();
    tRoff.clear();
    tFade.clear();
    const f = st.focus;
    const k = f ? f.key : null;
    const open = st.open;
    const sp = settings.spread;
    const cover = () => {
      setOff(ctx.cover, [0, 100, 0]);
      setOff(batG, [0, 175, 0]);
      setOff(ctx.xt.ud.female, [0, -14, 172]);
    };
    const E = st.explode;
    if (E > 1e-3) {
      setOff(ctx.frame || drone.find("bottomPlate"), [0, -38 * E, 0]);
      drone.find("bottomPlate") && setOff(drone.find("bottomPlate"), [0, -40 * E, 0]);
      for (const m of MOTORS) {
        const a = ctx.arms[m.k];
        const [ux, uz] = a.ud.dir;
        setOff(a, [ux * 34 * E, -14 * E, uz * 34 * E]);
      }
      setOff(drone.find("midPlate"), [0, 6 * E, 0]);
      setOff(drone.find("standoffs"), [0, 26 * E, 0]);
      drone.traverse((n) => {
        if (n.name === "sidePlate") setOff(n, [Math.sign(n.pos[0]) * 26 * E, 30 * E, 0]);
        if (n.name === "bscrews") setOff(n, [0, -70 * E, 0]);
      });
      for (const shell of ctx.sideShrouds) setOff(shell, [Math.sign(shell.pos[0]) * 75 * E, 20 * E, 0]);
      setOff(ctx.cover, [0, 150 * E, 0]);
      setOff(batG, [0, 250 * E, 0]);
      setOff(ctx.stack, [0, 40 * E, 0]);
      setOff(ctx.fc, [0, 30 * E, 0]);
      setOff(ctx.au, [0, 34 * E, 10 * E]);
      setOff(ctx.cam, [0, 34 * E, -36 * E]);
      setOff(ctx.rx, [0, 34 * E, 30 * E]);
      setOff(ctx.cap, [-24 * E, 34 * E, 0]);
      setOff(ctx.bz, [20 * E, 34 * E, 0]);
      setOff(ctx.xt, [0, 40 * E, 30 * E]);
      setOff(V.r2, [0, 34 * E, -36 * E]);
      setOff(V.hd, [0, 34 * E, -36 * E]);
      setOff(V.un, [0, 34 * E, 10 * E]);
      setOff(V.assy, [0, -90 * E, 0]);
      setOff(V.spool, [0, -40 * E, 0]);
      setOff(V.smC, [0, 0, -46 * E]);
      setOff(V.smH, [0, 0, -46 * E]);
      for (const mn of motorNodes) explodeMotor(mn, E);
    }
    if (f && open) {
      const lift = (n, v) => setOff(n, v);
      if (["fc", "esc", "stack", "rx", "vtx", "cam", "cap", "buzzer", "topPlate", "xt60", "antL", "antR", "rxAnt", "gps", "gpsMast", "camAnalog", "camHD", "vtxAnalog", "antSMA"].includes(k) || f.parentKey && ["fc", "esc", "vtx", "vtxAnalog"].includes(f.parentKey)) cover();
      if (k === "camAnalog") lift(V.r2, [0, 12, -36 * sp]);
      if (k === "camHD") lift(V.hd, [0, 12, -36 * sp]);
      if (k === "vtxAnalog" || f.parentKey === "vtxAnalog") {
        lift(V.un, [0, 30 * sp, 0]);
        setOff(V.un.ud.deck, [0, 14 * sp, 0]);
      }
      if (k === "spool" || f.parentKey === "spool") {
        const u = V.spool.ud;
        for (const n of meshesOf(u.canG)) setFade(n, 0.05);
        setOff(u.canG, [0, 0, 36 * sp]);
        setOff(u.rearG, [0, 0, 60 * sp]);
        for (const n of meshesOf(u.halves.Rt)) setFade(n, 0.1);
        setOff(V.smC, [0, 0, -30 * sp]);
        setOff(V.smH, [0, 0, -30 * sp]);
      }
      if (["skyModule", "skyModuleHD"].includes(k) || ["skyModule", "skyModuleHD"].includes(f.parentKey)) {
        const m = k === "skyModuleHD" || f.parentKey === "skyModuleHD" ? V.smH : V.smC;
        setOff(m, [0, 0, -40 * sp]);
        setOff(m.ud.lid, [0, 22 * sp, 0]);
        setOff(m.ud.fins, [0, 22 * sp, 0]);
        setFade(m.ud.shell, 0.12);
        setFade(m.ud.front, 0.12);
      }
      if (["fc", "esc", "stack", "vtx"].includes(k) || ["fc", "esc", "vtx"].includes(f.parentKey)) {
        for (const shell of ctx.sideShrouds) lift(shell, [Math.sign(shell.pos[0]) * 55 * sp, 0, 0]);
      }
      if (k === "fc" || f.parentKey === "fc") {
        lift(ctx.fc, [0, (st.flip ? 62 : 46) * sp, 0]);
        if (st.flip) {
          setRoff(ctx.fc, [0, 0, Math.PI]);
          for (const w of harness.list) {
            const e = w.pts[w.pts.length - 1];
            if (Array.isArray(e) && e[0] === ctx.fc) setFade(w.node, 0.12);
          }
        }
      }
      if (k === "esc" || f.parentKey === "esc") {
        lift(ctx.fc, [0, 82 * sp, 56 * sp]);
        for (const h2 of ctx.esc.ud.hs) setOff(h2, [0, 20 * sp, 0]);
      }
      if (k === "stack") {
        lift(ctx.fc, [0, 62 * sp, 0]);
      }
      if (k === "rx") lift(ctx.rx, [0, 30 * sp, 0]);
      if (k === "vtx" || f.parentKey === "vtx") {
        lift(ctx.au, [0, 34 * sp, 0]);
        setOff(ctx.au.find("vtxHeatsink"), [0, 16 * sp, 0]);
      }
      if (k === "cam") lift(ctx.cam, [0, 12, -36 * sp]);
      if (k === "cap") lift(ctx.cap, [0, 26 * sp, 0]);
      if (k === "buzzer") lift(ctx.bz, [0, 28 * sp, 0]);
      if (k === "gps") {
        lift(ctx.gps, [0, 34 * sp, 0]);
        setFade(ctx.gps.ud.enclosure, 0.14);
        setFade(ctx.gps.ud.gpsMarking, 0);
      }
      if (k === "xt60" || f.parentKey === "xt60") {
        setOff(ctx.xt.ud.female, [0, 0, 24 * sp]);
        for (const n of ctx.xt.ud.shrink) setFade(n, 0.22);
      }
      if (k === "servoLink") {
        setOff(svMount, [0, -10 * sp, 0]);
      }
      if (k === "battery" || f.parentKey === "battery") {
        setOff(batG, [0, 150 * sp, 0]);
        setOff(ctx.xt.ud.female, [0, -14, 147 * sp]);
        setFade(ctx.battery.ud.wrap, 0.1);
        setFade(ctx.battery.ud.top, 0);
        setFade(ctx.battery.ud.stripe, 0.15);
      }
      if (k && k.startsWith("motor")) explodeMotor(ctx.motors[k.slice(5)], 1);
      if (k && k.startsWith("prop")) {
        const mn = ctx.motors[k.slice(4)];
        setOff(mn.ud.spin, [0, 40, 0]);
        setOff(mn.ud.nut, [0, 16, 0]);
        setOff(mn.ud.nyl, [0, 16, 0]);
        setOff(mn.ud.wash, [0, 9, 0]);
      }
      if (k && /^armM\d$/.test(k)) {
        const a = ctx.arms[k.slice(3)];
        const [ux, uz] = a.ud.dir;
        setOff(a, [ux * 30, -10, uz * 30]);
      }
      if (k === "frame") {
        st.explode = Math.max(st.explode, 0);
      }
      if (k === "servo" || f.parentKey === "servo") explodeServo(1);
    }
    if (settings.coverClear) {
      for (const n of meshesOf(ctx.cover)) setFade(n, 0.16);
      for (const n of meshesOf(batG)) if (!tFade.has(n)) setFade(n, 0.16);
    }
    ctx.battery.ud.cells.visible = !!(f && open && (k === "battery" || f.parentKey === "battery")) || settings.coverClear || settings.xray;
    V.spool.ud.inner.visible = !!(f && open && (k === "spool" || f.parentKey === "spool"));
    for (const [m, kk] of [[V.smC, "skyModule"], [V.smH, "skyModuleHD"]]) m.ud.inner.visible = !!(f && open && (k === kk || f.parentKey === kk));
    if (st.flip && (k === "radio" || f?.parentKey === "radio")) {
      setRoff(radio, [Math.PI, 0, 0]);
      setOff(radio, [0, 71, 0]);
    }
    if (settings.xray) {
      for (const n of frameMeshes) setFade(n, 0.14);
    }
    if (f && !f.pointOnly && !st.quiz && !["topPlate", "frame"].includes(f.key)) dimOthers(f.node);
    else if (f && f.pointOnly) dimOthers(f.node);
    for (const n of anim) {
      if (!tOff.has(n)) tOff.set(n, [0, 0, 0]);
      if (!tRoff.has(n)) tRoff.set(n, [0, 0, 0]);
      if (!tFade.has(n)) tFade.set(n, 1);
    }
  }
  function explodeMotor(mn, e) {
    const u = mn.ud;
    e *= settings.spread;
    setOff(u.bell, [0, 58 * e, 0]);
    setOff(u.spin, [0, 118 * e, 0]);
    setOff(u.nut, [0, 26 * e, 0]);
    setOff(u.nyl, [0, 26 * e, 0]);
    setOff(u.wash, [0, 14 * e, 0]);
    setOff(u.clip, [0, -20 * e, 0]);
    setOff(u.brgL, [0, -11 * e, 0]);
    setOff(u.brgU, [0, 36 * e, 0]);
    setOff(u.stator, [0, 4 * e, 0]);
  }
  function explodeServo(e) {
    const u = servo.ud;
    e *= settings.spread;
    setOff(u.upper, [0, 30 * e, 0]);
    setOff(u.out, [0, 42 * e, 0]);
    setOff(u.g3, [0, 24 * e, 0]);
    setOff(u.g2, [0, 16 * e, 0]);
    setOff(u.g1, [0, 8 * e, 0]);
    setOff(u.motor, [-26 * e, 0, 0]);
    setOff(u.pot, [0, 0, 20 * e]);
    setOff(u.pcb, [0, -1.5 * e, -20 * e]);
    setOff(u.lower, [0, 0, 0]);
    setFade(u.lower, e > 0 ? 0.35 : 1);
    setFade(u.ears, e > 0 ? 0.35 : 1);
  }
  function meshesOf(n) {
    const out = [];
    n.traverse((c) => {
      if (c.geo) out.push(c);
    });
    return out;
  }
  var frameMeshes = [];
  ["bottomPlate", "midPlate", "sidePlate", "topPlate"].forEach(() => {
  });
  drone.traverse((n) => {
    if (n.geo && n.mat === MAT.carbon || n.mat === MAT.carbonEdge) frameMeshes.push(n);
  });
  function dimOthers(target) {
    const path = [];
    let n = target;
    while (n) {
      path.push(n);
      n = n.parent;
    }
    const pathSet = new Set(path);
    for (const a of path.slice(1)) {
      if (a === scene) break;
      for (const c of a.children) {
        if (pathSet.has(c) || c.ud.always) continue;
        if (c.ud.wire) {
          if (tFade.has(c)) continue;
          const sp = c.ud.wire;
          const rel = sp.pts.some((p) => Array.isArray(p) && p[0] && p[0].world && isDesc(p[0], target));
          setFade(c, rel ? 1 : 0.06);
          continue;
        }
        setFade(c, c === drone || c === world ? 1 : 0.07);
      }
    }
  }
  function isDesc(n, anc) {
    while (n) {
      if (n === anc) return true;
      n = n.parent;
    }
    return false;
  }
  ctx.frame = drone.find("frame");
  ctx.stack = drone.find("stack");
  function animate(dt) {
    let moving = false;
    for (const n of anim) {
      const to = tOff.get(n) || [0, 0, 0], tr = tRoff.get(n) || [0, 0, 0], tf = tFade.get(n) ?? 1;
      for (let i = 0; i < 3; i++) {
        const a = n.off[i];
        n.off[i] = damp(a, to[i], 6, dt);
        if (Math.abs(n.off[i] - to[i]) > 0.02) moving = true;
        else n.off[i] = to[i];
        const b = n.roff[i];
        n.roff[i] = damp(b, tr[i], 6, dt);
        if (Math.abs(n.roff[i] - tr[i]) > 5e-4) moving = true;
        else n.roff[i] = tr[i];
      }
      n.fade = damp(n.fade, tf, 7, dt);
      if (Math.abs(n.fade - tf) > 4e-3) moving = true;
      else n.fade = tf;
    }
    return moving;
  }
  var allMeshes = [];
  function computeSys() {
    allMeshes.length = 0;
    const walk = (n, cur) => {
      let s = cur;
      if (n.ud.part && !n.ud.part.pointOnly) s = n.ud.part.sys;
      else if (n.ud.sys) s = n.ud.sys;
      if (n.ud.always) s = "*";
      n.ud.sysEff = s;
      if (n.geo) allMeshes.push(n);
      for (const c of n.children) walk(c, s);
    };
    walk(world, null);
  }
  computeSys();
  function applyIso() {
    const sys = st.iso;
    for (const n of allMeshes) {
      if (n.ud.hidden || n.ud.off || hiddenUnder(n)) {
        n.visible = false;
        continue;
      }
      if (!sys) {
        n.visible = true;
        n.ud.isoFade = 1;
        continue;
      }
      const s = n.ud.sysEff;
      const inSys = s === "*" || Array.isArray(s) && s.includes(sys);
      if (settings.ghost) {
        n.visible = true;
        n.ud.isoFade = inSys ? 1 : 0.07;
        if (!inSys) {
          setFade(n, 0.07);
        } else setFade(n, tFade.get(n) ?? 1);
      } else n.visible = inSys;
    }
    for (const w of harness.list) if (!settings.wires && !sys || w.node.ud.hidden || w.node.ud.off) w.node.visible = false;
    for (const w of gHarness.list) if (w.node.ud.hidden || w.node.ud.off) w.node.visible = false;
    harness.update(true);
    gHarness.update(true);
  }
  function hiddenUnder(n) {
    let p = n.parent;
    while (p) {
      if (p.ud.hidden || p.ud.off) return true;
      p = p.parent;
    }
    return false;
  }
  function offNode(n) {
    while (n) {
      if (n.ud.off) return true;
      n = n.parent;
    }
    return false;
  }
  var cfgOn = (tags) => !tags || tags.every((t) => t === settings.ctrl || t === settings.video);
  var camNode = () => settings.ctrl === "rf" ? ctx.cam : settings.video === "digital" ? V.hd : V.r2;
  var payoutKm = 0;
  var balloonA = 0;
  function applyConfig(prev, quiet = false) {
    for (const n of V.tagged) {
      const on = cfgOn(n.ud.cfg);
      n.ud.off = !on;
      n.visible = on;
    }
    for (const w of [...harness.list, ...gHarness.list]) if (w.cfg) {
      const on = cfgOn(w.cfg);
      w.node.ud.off = !on;
      if (w.fillet) w.fillet.ud.off = !on;
    }
    const pose = SERVO_POSE[settings.ctrl];
    svMount.pos = pose.mount.pos.slice();
    svMount.rot = pose.mount.rot.slice();
    svJR.pos = pose.jr.pos.slice();
    svJR.rot = pose.jr.rot.slice();
    for (const [w, base] of svlRF) {
      w.pts = settings.ctrl === "of" ? servoRouteOF(+w.key.slice(4), svHdr, ctx.fc) : base;
      w.last = null;
    }
    if (settings.ctrl === "rf") payoutKm = 0;
    if (st.focus && offNode(st.focus.pointOnly ? byKey[st.focus.parentKey].node : st.focus.node)) back();
    if (st.quiz) endQuiz();
    scene.update(null);
    applyIso();
    stateTargets();
    if (!quiet) ui.onConfig(prev);
    else ui.syncConfig();
  }
  function setCfg(k, v) {
    if (settings[k] === v) return;
    const prev = { ctrl: settings.ctrl, video: settings.video };
    settings[k] = v;
    applyConfig(prev);
  }
  function setServoLink(on) {
    st.servoLink = on;
    svMount.visible = on;
    svJR.visible = on;
    for (const w of svLinkWires) {
      w.node.ud.hidden = !on;
      if (w.fillet) w.fillet.ud.hidden = !on;
    }
    applyIso();
    ui.sync();
    if (on) {
      if (st.focus) back();
      const of = settings.ctrl === "of";
      setOrbit(of ? { theta: 1.2, phi: 1.62, r: 420, target: drone.wp([40, -26, 0]) } : { theta: 0.42, phi: 1.74, r: 360, target: drone.wp([8, -12, 18]) });
      ui.toast("Servo demo linked. Move the PWM slider to watch the servo respond.", 4200);
    }
  }
  var bboxCache = /* @__PURE__ */ new WeakMap();
  function geoBox(g) {
    if (!bboxCache.has(g)) bboxCache.set(g, G2.bbox(g));
    return bboxCache.get(g);
  }
  function worldBox(node, skipDecal = true) {
    const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
    node.traverse((n) => {
      if (!n.visible) return false;
      if (n.ud.wire) return false;
      if (n.ud.noFrame) return false;
      if (!n.geo || skipDecal && n.mat && n.mat.decal || n.name === "blur") return;
      if (n.name === "propMesh" && skipDecal !== "prop") {
        const c = n.wp([0, 4, 0]);
        for (let k = 0; k < 3; k++) {
          mn[k] = Math.min(mn[k], c[k] - 9);
          mx[k] = Math.max(mx[k], c[k] + 9);
        }
        return;
      }
      const [a, b] = geoBox(n.geo);
      for (let i = 0; i < 8; i++) {
        const p = m4.point(n.world, [i & 1 ? b[0] : a[0], i & 2 ? b[1] : a[1], i & 4 ? b[2] : a[2]]);
        for (let k = 0; k < 3; k++) {
          mn[k] = Math.min(mn[k], p[k]);
          mx[k] = Math.max(mx[k], p[k]);
        }
      }
    });
    if (mn[0] === Infinity) {
      const p = node.wp();
      return { c: p, r: 20 };
    }
    return { c: v3.scale(v3.add(mn, mx), 0.5), r: Math.max(6, v3.len(v3.sub(mx, mn)) / 2) };
  }
  function cablePts(w) {
    return (w.cur || w.H.resolve(w)).map((q) => m4.point(w.H.root.world, q));
  }
  function focusBox(p) {
    const node = p.pointOnly ? byKey[p.parentKey].node : p.node;
    if (p.key.startsWith("motor")) {
      const u = node.ud;
      const bs = [u.base, u.stator, u.bell, u.clip].map((n) => worldBox(n));
      const mn = [0, 1, 2].map((i) => Math.min(...bs.map((x) => x.c[i] - x.r * 0.6))), mx = [0, 1, 2].map((i) => Math.max(...bs.map((x) => x.c[i] + x.r * 0.6)));
      const c = v3.scale(v3.add(mn, mx), 0.5);
      const o = node.wp();
      return { c: [o[0], c[1], o[2]], r: v3.len(v3.sub(mx, mn)) / 2 };
    }
    if (p.key.startsWith("prop")) {
      const o = node.wp([0, 4, 0]);
      return { c: o, r: 130 };
    }
    if (p.cable) {
      const pts = cablePts(p.cable);
      const mn = [0, 1, 2].map((i) => Math.min(...pts.map((q) => q[i]))), mx = [0, 1, 2].map((i) => Math.max(...pts.map((q) => q[i])));
      return { c: v3.scale(v3.add(mn, mx), 0.5), r: Math.max(30, v3.len(v3.sub(mx, mn)) / 2) };
    }
    return worldBox(node);
  }
  var VIEW = {
    // preferred view angles per part key prefix
    fc: { phi: 0.62 },
    esc: { phi: 0.7 },
    stack: { phi: 0.9 },
    battery: { phi: 0.85 },
    servo: { phi: 1.05 },
    radio: { phi: 0.82, theta: 2.91 },
    goggles: { phi: 0.98, theta: 2.77 },
    rx: { phi: 0.75 },
    gps: { phi: 0.8 },
    vtx: { phi: 0.7 },
    cam: { phi: 1.15, theta: 2.7 },
    motor: { phi: 1.2 },
    prop: { phi: 0.8 },
    topPlate: { phi: 0.9 },
    frame: { phi: 0.9 },
    xt60: { phi: 1 },
    servoLink: { phi: 1.45 },
    spool: { phi: 1.32, theta: 1.25 },
    skyModule: { phi: 1.5, theta: 3 },
    skyModuleHD: { phi: 1.5, theta: 3 },
    groundStation: { phi: 0.85 },
    groundStationHD: { phi: 0.85 },
    goggles04: { phi: 1.15, theta: 2.05 },
    camAnalog: { phi: 1.15, theta: 2.7 },
    camHD: { phi: 1.15, theta: 2.7 },
    vtxAnalog: { phi: 0.7 },
    spoolSled: { phi: 1.6 }
  };
  var followFocus = null;
  function focusPart(p, opt = {}) {
    if (!p) return;
    if (st.quiz && !opt.quiz) endQuiz();
    st.focus = p;
    st.open = opt.open ?? !p.pointOnly;
    st.section = false;
    st.flip = false;
    R2.clip = null;
    clearClip();
    if (p.pointOnly) {
      const par = byKey[p.parentKey];
      st.focus = par;
      st.open = true;
      stateTargets();
      st.focus = p;
      if (p.flipOnly) {
        st.focus = par;
        st.flip = true;
        stateTargets();
        st.focus = p;
      }
    } else stateTargets();
    if (p.key === "frame") {
      st.explode = 0.85;
      ui.sync();
      stateTargets();
    }
    followFocus = { p, t: 0 };
    ui.focus(p);
    ui.callout(p);
    syncHash();
  }
  function frameFocus(p, instant = false) {
    const node = p.pointOnly ? byKey[p.parentKey].node : p.node;
    scene.update(null);
    const b = focusBox(p);
    let center = b.c, rad = b.r;
    if (p.key === "topPlate") {
      center = drone.wp([0, 45, 0]);
      rad = 175;
    }
    if (p.pointOnly) {
      center = node.wp(p.anchor);
      rad = Math.max(8, byKey[p.parentKey].node === ctx.fc || byKey[p.parentKey].node === ctx.esc ? 16 : 14);
    }
    const pre = VIEW[p.key] || VIEW[(p.key.match(/^[a-z]+/) || [""])[0]] || {};
    const boardish = ["fc", "esc", "rx", "gps", "radio", "goggles", "goggles04", "groundStation", "groundStationHD"].includes(p.key);
    const framing = p.pointOnly ? 1.25 : ["radio", "goggles"].includes(p.key) ? 0.68 : boardish ? 0.82 : 1;
    const dist = rad / Math.tan(cam.fov / 2) * framing + 12;
    const t = { target: center, r: clamp(dist, 40, 4e3) };
    if (pre.phi !== void 0) t.phi = pre.phi;
    const viewKey = p.parentKey || p.key;
    const rearAccessory = st.flip && ["radio", "goggles"].includes(viewKey);
    if (pre.theta !== void 0) t.theta = pre.theta + (rearAccessory ? Math.PI : 0);
    if (rearAccessory && viewKey === "goggles") t.phi = 1.37;
    setOrbit(t, instant);
  }
  function back() {
    if (st.quiz) {
      endQuiz();
      return;
    }
    if (st.focus && st.focus.pointOnly) {
      focusPart(byKey[st.focus.parentKey]);
      return;
    }
    st.focus = null;
    st.open = false;
    st.section = false;
    st.flip = false;
    R2.clip = null;
    clearClip();
    followFocus = null;
    stateTargets();
    ui.focus(null);
    ui.callout(null);
    setOrbit({ ...HOME, theta: orb.t.theta });
    syncHash();
  }
  function clearClip() {
    scene.traverse((n) => {
      n.clip = false;
    });
  }
  function toggleSection() {
    st.section = !st.section;
    clearClip();
    if (st.section && st.focus) {
      const p = st.focus.pointOnly ? byKey[st.focus.parentKey] : st.focus;
      const node = p.node;
      node.clip = true;
      scene.update(null);
      const b = focusBox(p);
      const tc = v3.sub(cam.eye, b.c);
      tc[1] *= 0.25;
      const nrm = v3.norm(tc);
      R2.clip = [nrm[0], nrm[1], nrm[2], -v3.dot(nrm, b.c)];
    } else R2.clip = null;
    ui.sync();
  }
  function toggleOpen() {
    st.open = !st.open;
    stateTargets();
    ui.sync();
  }
  function toggleFlip() {
    st.flip = !st.flip;
    st.open = true;
    const f = st.focus;
    st.focus = f.pointOnly ? byKey[f.parentKey] : f;
    stateTargets();
    st.focus = f;
    ui.sync();
    if (f.key === "radio" || f.parentKey === "radio") {
      radio.roff[0] = st.flip ? Math.PI : 0;
      radio.off[1] = st.flip ? 71 : 0;
      followFocus = null;
      frameFocus(byKey.radio);
    } else if (f.key === "goggles" || f.parentKey === "goggles") {
      followFocus = null;
      frameFocus(byKey.goggles);
    } else setOrbit({ phi: 0.62 });
  }
  var ptr = { down: false, x: 0, y: 0, sx: 0, sy: 0, btn: 0, moved: false, touches: /* @__PURE__ */ new Map(), pinch: 0 };
  var hoverId = 0;
  var lastPick = 0;
  var pickDirty = true;
  var hoverPart = null;
  const aircraftButtons = [...document.querySelectorAll("#aircraftSwitch button")];
  let requestedAircraft = "rudra5";
  let rudra10Ready;
  function prepareRudra10() {
    if (rudra10Ready) return rudra10Ready;
    rudra10ShowroomThemes = { dark: buildShowroom("dark", "rudra10"), light: buildShowroom("light", "rudra10") };
    rudra10Scene.add(rudra10ShowroomThemes.dark, rudra10ShowroomThemes.light);
    setAppearance(settings.appearance);
    rudra10Rig = buildRudra10ClassroomScene(rudra10Scene, HOVER);
    rudra10UI = new Rudra10Classroom(rudra10Rig, { setOrbit, home: rudra10Home, settings, syncSettings: () => ui.sync(),
      openLab: openRudra10Lab, closeLab: closeRudra10Lab });
    rudra10Ready = Promise.all([rudra10ShowroomThemes.light.ud.muralReady, rudra10ShowroomThemes.dark.ud.muralReady]);
    return rudra10Ready;
  }
  async function switchAircraft(aircraft) {
    if (requestedAircraft === aircraft) return;
    requestedAircraft = aircraft;
    const nextIsRudra10 = aircraft === "rudra10";
    if (nextIsRudra10) await prepareRudra10();
    if (requestedAircraft !== aircraft || rudra10Active === nextIsRudra10) return;

    transitionView(() => {
      if (requestedAircraft !== aircraft || rudra10Active === nextIsRudra10) return false;
      if (rudra10Active && inLab()) closeRudra10Lab();
      rudra10Active = nextIsRudra10;
      orb = rudra10Active ? rudra10Orbit : rudra5Orbit;
      updateOrbit(0);
      pickDirty = true;
      lastPick = -Infinity;
      canvas.classList.remove("hov");
      document.body.classList.toggle("rudra10-active", rudra10Active);
      $3("#rudra10Tools").hidden = !rudra10Active;
      for (const button of aircraftButtons) {
        button.setAttribute("aria-pressed", String(button.dataset.aircraft === aircraft));
      }
      return true;
    }, "aircraft");
  }
  for (const button of aircraftButtons) {
    button.addEventListener("click", () => switchAircraft(button.dataset.aircraft));
  }
  function pickNow() {
    scene.update(null);
    R2.render(scene, cam, { noUpdate: true, noShadow: true });
    R2.renderPick(0.5);
    lastPick = performance.now();
    pickDirty = false;
  }
  canvas.addEventListener("contextmenu", (e) => e.preventDefault());
  canvas.addEventListener("pointerdown", (e) => {
    canvas.setPointerCapture(e.pointerId);
    ptr.touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
    ptr.down = true;
    ptr.btn = e.button;
    ptr.x = ptr.sx = e.clientX;
    ptr.y = ptr.sy = e.clientY;
    ptr.moved = false;
    if (!rudra10Active) ui.hideHint();
    if (inLab()) {
      lab.pointer("down", e);
      return;
    }
    if (!rudra10Active) followFocus = null;
    canvas.classList.add("drag");
  });
  canvas.addEventListener("pointermove", (e) => {
    const tp = ptr.touches.get(e.pointerId);
    if (tp) {
      tp.px = tp.x;
      tp.py = tp.y;
      tp.x = e.clientX;
      tp.y = e.clientY;
    }
    if (inLab()) {
      lab.pointer("move", e);
      if (lab.wantsOrbit && ptr.down) orbitDrag(e);
      return;
    }
    if (!ptr.down) {
      if (!rudra10Active) hoverAt(e.clientX, e.clientY);
      return;
    }
    orbitDrag(e);
  });
  function orbitDrag(e) {
    const dx = e.clientX - ptr.x, dy = e.clientY - ptr.y;
    ptr.x = e.clientX;
    ptr.y = e.clientY;
    if (Math.hypot(e.clientX - ptr.sx, e.clientY - ptr.sy) > 4) ptr.moved = true;
    if (ptr.touches.size >= 2) {
      const ts = [...ptr.touches.values()];
      const d = Math.hypot(ts[0].x - ts[1].x, ts[0].y - ts[1].y);
      if (ptr.pinch) {
        orb.t.r = clamp(orb.t.r * ptr.pinch / d, 30, 4e3);
      }
      ptr.pinch = d;
      pan(dx * 0.5, dy * 0.5);
      return;
    }
    if (ptr.btn === 2 || ptr.btn === 1 || e.shiftKey) pan(dx, dy);
    else {
      orb.t.theta -= dx * 62e-4;
      orb.t.phi = clamp(orb.t.phi - dy * 55e-4, 0.06, inLab() ? 1.45 : 2.25);
    }
    pickDirty = true;
  }
  function pan(dx, dy) {
    const fwd = v3.norm(v3.sub(cam.target, cam.eye));
    const right = v3.norm(v3.cross(fwd, [0, 1, 0]));
    const up = v3.cross(right, fwd);
    const s = (rudra10Active ? v3.dist(cam.eye, cam.target) : orb.r) * 16e-4;
    orb.t.target = v3.add(orb.t.target, v3.add(v3.scale(right, -dx * s), v3.scale(up, dy * s)));
  }
  canvas.addEventListener("pointerup", (e) => {
    ptr.touches.delete(e.pointerId);
    if (ptr.touches.size < 2) ptr.pinch = 0;
    canvas.classList.remove("drag");
    if (inLab()) {
      lab.pointer("up", e);
      ptr.down = false;
      return;
    }
    if (ptr.down && !ptr.moved && e.button === 0) {
      if (rudra10Active) {
        R2.render(rudra10Scene, cam);
        R2.renderPick(0.5);
        const id = R2.pickAt(e.clientX, e.clientY);
        const hit = rudra10Rig.pickTargets[id];
        if (hit) rudra10UI.select(hit.part, hit.node);
      } else click(e.clientX, e.clientY);
    }
    ptr.down = false;
  });
  canvas.addEventListener("dblclick", (e) => {
    if (rudra10Active || inLab()) return;
    pickNow();
    const id = R2.pickAt(e.clientX, e.clientY);
    if (!id) back();
  });
  canvas.addEventListener("wheel", (e) => {
    e.preventDefault();
    if (!rudra10Active) followFocus = null;
    const f = Math.exp(e.deltaY * 11e-4);
    orb.t.r = clamp(orb.t.r * f, inLab() ? 22 : 25, 4500);
    pickDirty = true;
  }, { passive: false });
  function hoverAt(x, y) {
    if (performance.now() - lastPick > 60 || pickDirty) pickNow();
    const id = R2.pickAt(x, y);
    if (id !== hoverId) {
      if (hoverPart) setHL(hoverPart, false);
      hoverId = id;
      hoverPart = byId[id] || null;
      if (hoverPart) setHL(hoverPart, true);
      canvas.classList.toggle("hov", !!hoverPart);
      ui.hover(hoverPart, x, y);
    } else if (hoverPart) ui.hover(hoverPart, x, y);
  }
  function setHL(p, on) {
    p.node.hl = on ? [0.035, 0.06, 0.11] : null;
  }
  function click(x, y) {
    pickNow();
    const id = R2.pickAt(x, y);
    const p = byId[id];
    if (st.quiz) {
      return;
    }
    if (!p) {
      if (!st.focus) ui.callout(null);
      return;
    }
    if (st.focus && st.focus === p && !p.pointOnly) {
      ui.callout(p);
      return;
    }
    focusPart(p);
  }
  var sticks = { thr: 0, yaw: 0, pitch: 0, roll: 0 };
  var motorOut = [0, 0, 0, 0];
  var att = { r: 0, p: 0, y: 0 };
  function mixer() {
    const T2 = st.sticks ? 0.18 + sticks.thr * 0.72 : st.armed ? 0.35 : 0;
    const r = sticks.roll * 0.18, p = sticks.pitch * 0.18, y = sticks.yaw * 0.16;
    MOTORS.forEach((motor, i) => {
      const roll = motor.x > 0 ? -r : r;
      const pitch = motor.z > 0 ? p : -p;
      motorOut[i] = clamp(T2 + roll + pitch - motorSpin(motor, st.propsOut) * y, 0, 1);
    });
    return motorOut;
  }
  function hoverHeight(t) {
    return HOVER + (settings.float ? Math.sin(t * 1.3) * 1.6 + Math.sin(t * 0.7) * 0.8 : 0);
  }
  function updateProps(dt, t) {
    const armed = st.armed || st.sticks;
    mixer();
    MOTORS.forEach((m, i) => {
      const mn = ctx.motors[m.k];
      const u = mn.ud;
      const dir = motorSpin(m, st.propsOut);
      const spd = armed ? 8 + motorOut[i] * 30 : 0;
      u.spinAng = (u.spinAng || 0) + dir * spd * dt;
      u.spin.rot[1] = u.spinAng;
      u.bell.rot[1] = u.spinAng;
      const prop = u.prop;
      const blurOn = armed && motorOut[i] > 0.02;
      prop.ud.blur.visible = blurOn;
      prop.ud.mesh.fade = blurOn ? 0.18 : 1;
      if (blurOn) {
        prop.ud.blur.mat = MAT.propBlur;
        prop.ud.blur.fade = 0.3 + motorOut[i] * 0.45;
      }
      if (st.propsOut !== !!u.flipped) {
        u.flipped = st.propsOut;
        prop.ud.mesh.scl = [1, 1, st.propsOut ? -1 : 1];
      }
    });
    const tr = st.sticks ? sticks.roll * 0.22 : 0, tp = st.sticks ? sticks.pitch * 0.2 : 0;
    att.r = damp(att.r, tr, 4, dt);
    att.p = damp(att.p, tp, 4, dt);
    if (st.sticks) att.y += sticks.yaw * dt * 0.9;
    else att.y = damp(att.y, 0, 2, dt);
    drone.rot = [-att.p, att.y, -att.r];
    drone.pos[1] = hoverHeight(t) + (st.sticks ? sticks.thr * 6 : 0);
    radio.ud.gl.ud.stick.rot = [-(sticks.thr * 2 - 1) * 0.35 * (st.sticks ? 1 : 0), 0, -sticks.yaw * 0.35];
    radio.ud.gr.ud.stick.rot = [sticks.pitch * 0.35, 0, -sticks.roll * 0.35];
  }
  var rfPool = [];
  var rfGroup = N("rf");
  world.add(rfGroup);
  var rfMat = { rc: { ...MAT.w_blue, unlit: true, emis: [0.05, 0.25, 0.9], color: hex("#3a8bff") }, vid: { ...MAT.w_orange, unlit: true, emis: [0.75, 0.16, 0], color: hex("#ff6a00") }, sig: { ...MAT.w_yellow, unlit: true, emis: [1.2, 1, 0.1], color: hex("#ffd21a") }, mot: { ...MAT.w_green, unlit: true, emis: [0.1, 1.2, 0.3], color: hex("#28d36a") } };
  var sphG = G2.sphere(1, 10, 8);
  for (let i = 0; i < 130; i++) {
    const n = N("rfp", sphG, rfMat.rc);
    n.cast = false;
    n.visible = false;
    n.ud.nopick = true;
    rfGroup.add(n);
    rfPool.push(n);
  }
  function wPts(w) {
    // RF overlays are optional: some wiring variants do not create every
    // harness segment. Never let a missing wire stop the render loop.
    if (!w || !w.H || !w.H.root || !w.H.root.world) return [];
    let local;
    try {
      local = Array.isArray(w.cur) && w.cur.length ? w.cur : w.H.resolve(w);
    } catch (err) {
      return [];
    }
    if (!Array.isArray(local) || local.length < 2) return [];
    const out = [];
    for (const p of local) {
      if (!Array.isArray(p) || p.length < 3 || !p.every(Number.isFinite)) continue;
      const q = m4.point(w.H.root.world, p);
      if (Array.isArray(q) && q.length >= 3 && q.every(Number.isFinite)) out.push(q);
    }
    return out.length >= 2 ? out : [];
  }
  function rfPaths() {
    const wp = (k) => harness.list.find((w) => w.key === k) || gHarness.list.find((w) => w.key === k);
    const up = (a, b, h2) => [a, v3.add(v3.lerp(a, b, 0.5), [0, h2, 0]), b];
    const paths = [];
    const of = settings.ctrl === "of", ana = settings.video === "analog";
    if (!of) {
      const controller = radio.ud.antenna.wp([0, 9, 0]);
      const frontAntenna = ctx.antL.wp([54, 0, 0]);
      const rearAntenna = ctx.antR.wp([-165, 0, 0]);
      for (const [antenna, height] of [[frontAntenna, 86], [rearAntenna, 140]]) {
        paths.push({ pts: up(controller, antenna, height), mat: rfMat.rc, n: 16, speed: 0.44, size: 3.1 });
      }
      for (const key of ["antc-1", "antc1"]) {
        paths.push({ pts: wPts(wp(key)).reverse(), mat: rfMat.rc, n: 8, speed: 0.55, size: 1.4 });
      }
      paths.push({ pts: wPts(wp("vtx_3")), mat: rfMat.sig, n: 8, speed: 0.6, size: 1.1 });
      if (ana) {
        const a = ctx.antV.ud.cap.wp([0, 6, 0]), g = goggles2.ud.receiver.wp([-14, 7.5, -2.85]);
        paths.push({ pts: up(a, g, 70), mat: rfMat.vid, n: 14, speed: 0.45, size: 2.6 }, { pts: wPts(wp("vtx_1")).reverse(), mat: rfMat.vid, n: 6, speed: 0.5, size: 1 }, { pts: wPts(wp("cam_2")), mat: rfMat.vid, n: 6, speed: 0.5, size: 1 });
      } else {
        const gg = goggles2.ud.receiver.wp([0, 3, -2.7]);
        const auA = ctx.antR.wp([201, 0, 0]);
        const auB = ctx.antL.wp([54, 0, 0]);
        paths.push({ pts: up(auA, gg, 70), mat: rfMat.vid, n: 12, speed: 0.45, size: 2.6 }, { pts: up(auB, gg, 50), mat: rfMat.vid, n: 8, speed: 0.45, size: 2.2 }, { pts: wPts(wp("mipi")), mat: rfMat.vid, n: 6, speed: 0.5, size: 1 });
      }
    } else {
      const fib = wPts(wp("fibreLink")), pc = wPts(wp("patchCord")), cr = wPts(wp("crsfCable"));
      const down = [...cr, ...pc.slice().reverse(), ...fib.slice().reverse()];
      paths.push({ pts: down, mat: rfMat.rc, n: 22, speed: 0.16, size: 2.2 });
      const v = ana ? "c" : "h";
      paths.push({ pts: wPts(wp("sky" + v + "_2")).reverse(), mat: rfMat.sig, n: 8, speed: 0.6, size: 1 });
      const back2 = [...fib, ...pc, ...wPts(wp(ana ? "avCable" : "hdmiCable"))];
      paths.push({ pts: back2, mat: rfMat.vid, n: 22, speed: 0.13, size: 2.2 });
      paths.push({ pts: ana ? wPts(wp("ca_2")) : wPts(wp("hdmiFPC")), mat: rfMat.vid, n: 6, speed: 0.5, size: 1 });
      if (ana) paths.push({ pts: wPts(wp("skyc_5")).reverse(), mat: rfMat.vid, n: 6, speed: 0.5, size: 1 });
    }
    paths.push({ pts: wPts(wp("h8_3")), mat: rfMat.sig, n: 3, speed: 0.7, size: 0.9, rev: true });
    for (const m of MOTORS) paths.push({ pts: wPts(wp(m.k + "A")).slice().reverse(), mat: rfMat.mot, n: 5, speed: 0.6, size: 1.2 });
    if (st.servoLink) paths.push({ pts: wPts(wp("svl_2")), mat: rfMat.sig, n: 6, speed: 0.8, size: 1 });
    return paths;
  }
  function updateRF(t) {
    if (!st.rf) {
      for (const n of rfPool) n.visible = false;
      return;
    }
    const paths = rfPaths();
    let idx = 0;
    for (const p of paths) {
      if (!p || !Array.isArray(p.pts) || p.pts.length < 2) continue;
      const path = G2.catmull(p.pts, 6);
      for (let k = 0; k < p.n && idx < rfPool.length; k++) {
        const n = rfPool[idx++];
        let u = (t * p.speed + k / p.n) % 1;
        if (p.rev) u = 1 - u;
        const f = u * (path.length - 1);
        const i0 = Math.floor(f), i1 = Math.min(path.length - 1, i0 + 1);
        n.pos = v3.lerp(path[i0], path[i1], f - i0);
        n.scl = [p.size, p.size, p.size];
        n.mat = p.mat;
        n.visible = true;
      }
    }
    for (; idx < rfPool.length; idx++) rfPool[idx].visible = false;
  }
  var pipEnv = N("pipEnv");
  pipEnv.visible = false;
  world.add(pipEnv);
  {
    const sky = document.createElement("canvas");
    sky.width = 8;
    sky.height = 256;
    const sx = sky.getContext("2d");
    const g = sx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "#9fb4c8");
    g.addColorStop(0.5, "#cfdbe6");
    g.addColorStop(0.52, "#e6ebef");
    g.addColorStop(1, "#5d7f9f");
    sx.fillStyle = g;
    sx.fillRect(0, 0, 8, 256);
    const dome = N("sky", G2.sphere(7e3, 24, 16), { ...MAT.white, map: R2.tex(sky, { repeat: false }), unlit: true, side: true, color: [1, 1, 1] });
    dome.cast = false;
    dome.recv = false;
    pipEnv.add(dome);
    const fl = document.createElement("canvas");
    fl.width = fl.height = 256;
    const fx = fl.getContext("2d");
    fx.fillStyle = "#9a9c9a";
    fx.fillRect(0, 0, 256, 256);
    fx.fillStyle = "#8f918f";
    for (let i = 0; i < 256; i += 32) for (let j = 0; j < 256; j += 32) if ((i + j) / 32 % 2) fx.fillRect(i, j, 32, 32);
    const floor = N("floor", G2.plane(16e3, 16e3, 1 / 600), { ...MAT.table, map: R2.tex(fl), color: [1, 1, 1], rough: 0.8 });
    floor.pos = [0, -752, 0];
    floor.cast = false;
    pipEnv.add(floor);
    for (let k = 0; k < 6; k++) {
      const wall = N("wall", G2.box(3e3, 2600, 40), { ...MAT.table, color: hex(k % 2 ? "#d9dde2" : "#e3e6ea") });
      const a = k / 6 * Math.PI * 2;
      wall.pos = [Math.sin(a) * 4500, 550, Math.cos(a) * 4500];
      wall.rot = [0, a, 0];
      wall.cast = false;
      pipEnv.add(wall);
    }
  }
  var dims = N("dims");
  dims.visible = false;
  world.add(dims);
  var dimList = [];
  function dimLine(a, b, label2) {
    const g = G2.tube([a, b], 0.6, 6);
    const n = N("dim", g, MAT.dimLine);
    n.cast = false;
    n.ud.nopick = true;
    dims.add(n);
    for (const e of [a, b]) {
      const c = N("dimEnd", G2.sphere(1.6, 10, 6), MAT.dimLine);
      c.pos = e;
      c.cast = false;
      dims.add(c);
    }
    dimList.push({ a, b, label: label2 });
  }
  function buildDims() {
    scene.update(null);
    const mw = (k) => ctx.motors[k].wp([0, 40, 0]);
    const off = (p, d) => v3.add(p, d);
    dimLine(off(mw("M2"), [0, 30, 0]), off(mw("M3"), [0, 30, 0]), (u) => "Approx. model diagonal " + u(v3.dist(mw("M2"), mw("M3"))));
    dimLine(off(mw("M4"), [0, 18, -24]), off(mw("M2"), [0, 18, -24]), (u) => "Motor-to-motor " + u(v3.dist(mw("M4"), mw("M2"))));
    dimLine(off(mw("M2"), [28, 18, 0]), off(mw("M1"), [28, 18, 0]), (u) => u(v3.dist(mw("M2"), mw("M1"))));
    const m1 = ctx.motors.M1.wp([0, 44, 0]);
    dimLine(off(m1, [-63.5, 6, 0]), off(m1, [63.5, 6, 0]), (u) => "Prop \xD8 " + u(127));
    const b0 = drone.wp([0, 0, -90]), b1 = drone.wp([0, 50.5, -90]);
    dimLine(off(b0, [-40, 0, 0]), off(b1, [-40, 0, 0]), (u) => "Frame " + u(v3.dist(b0, b1)));
  }
  var lab = new Lab(R2, () => mode);
  var api = {
    R: R2,
    scene,
    world,
    drone,
    ctx,
    lab: null,
    harness,
    parts,
    byKey,
    byId,
    st,
    settings,
    cam,
    orb,
    servo,
    radio,
    goggles: goggles2,
    focusPart,
    back,
    toggleSection,
    stopFollow() {
      followFocus = null;
    },
    toggleOpen,
    toggleFlip,
    frameFocus,
    setOrbit,
    switchAppearance,
    HOME,
    stateTargets,
    applyIso,
    sticks,
    motorOut,
    dimList,
    dims,
    buildDims,
    setIso(sys) {
      st.iso = sys;
      if (st.focus) back();
      applyIso();
      stateTargets();
      ui.sync();
      if (sys) {
        const b = isoBox(sys);
        setOrbit({ target: b.c, r: clamp(b.r / Math.tan(cam.fov / 2) * 0.78 + 30, 120, 2500) });
      } else setOrbit(HOME);
      syncHash();
    },
    setMode(m) {
      if (rudra10Active && inLab() && m === "class") closeRudra10Lab();
      else setMode(m);
    },
    startQuiz,
    answerQuiz,
    endQuiz,
    servoPWM(us) {
      servoPW = us;
    },
    setServoLink,
    get servoPW() {
      return servoPW;
    },
    setTheme(k) {
      settings.theme = k;
      applyTheme(k);
    },
    setSpread(v) {
      settings.spread = v;
      stateTargets();
    },
    get mode() {
      return mode;
    },
    gHarness,
    V,
    offNode,
    setCfg,
    cablePts,
    get payoutKm() {
      return payoutKm;
    },
    get cfg() {
      return { ctrl: settings.ctrl, video: settings.video };
    },
    applyConfig,
    reset() {
      st.explode = 0;
      back();
      setOrbit(HOME);
      ui.sync();
    }
  };
  function isoBox(sys) {
    scene.update(null);
    const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
    for (const n of allMeshes) {
      if (!n.visible || n.ud.sysEff === "*" || n.ud.wire) continue;
      const [a, b] = geoBox(n.geo);
      for (let i = 0; i < 8; i++) {
        const p = m4.point(n.world, [i & 1 ? b[0] : a[0], i & 2 ? b[1] : a[1], i & 4 ? b[2] : a[2]]);
        for (let k = 0; k < 3; k++) {
          mn[k] = Math.min(mn[k], p[k]);
          mx[k] = Math.max(mx[k], p[k]);
        }
      }
    }
    if (mn[0] === Infinity) return { c: HOME.target, r: 400 };
    return { c: v3.scale(v3.add(mn, mx), 0.5), r: v3.len(v3.sub(mx, mn)) / 2 };
  }
  var ui = new UI(api);
  api.lab = lab;
  api.ui = ui;
  function startQuiz() {
    if (st.focus) back();
    const pool = parts.filter((p2) => !p2.pointOnly && !p2.cable && p2.node.visible && !offNode(p2.node) && !p2.key.startsWith("side") && !/M[234]$/.test(p2.key) && !(p2.key === "servoLink" && !st.servoLink));
    const p = pool[Math.floor(Math.random() * pool.length)];
    const names = /* @__PURE__ */ new Set([p.name]);
    const opts = [p];
    while (opts.length < 4) {
      const q = pool[Math.floor(Math.random() * pool.length)];
      if (!names.has(q.name)) {
        names.add(q.name);
        opts.push(q);
      }
    }
    opts.sort(() => Math.random() - 0.5);
    st.quiz = { p, opts, score: st.quiz ? st.quiz.score : 0, n: st.quiz ? st.quiz.n : 0, answered: false };
    st.focus = p;
    st.open = false;
    stateTargets();
    followFocus = { p, t: 0 };
    ui.quiz(st.quiz);
  }
  function answerQuiz(i) {
    const q = st.quiz;
    if (!q || q.answered) return;
    q.answered = true;
    q.n++;
    const ok = q.opts[i] === q.p;
    if (ok) q.score++;
    ui.quiz(q, i);
  }
  function endQuiz() {
    const q = st.quiz;
    st.quiz = null;
    if (q) setHL(q.p, false);
    st.focus = null;
    stateTargets();
    ui.quiz(null);
    setOrbit(HOME);
  }
  function setMode(m) {
    if (m === mode) return;
    mode = m;
    if (m === "lab") {
      ui.callout(null);
      savedOrbit = { theta: orb.t.theta, phi: orb.t.phi, r: orb.t.r, target: orb.t.target.slice() };
      lab.enter(orb, setOrbit);
    } else {
      lab.exit();
      setOrbit(savedOrbit || HOME);
      R2.shadowBox = { c: [0, 120, 0], r: 640 };
      R2.clip = null;
    }
    ui.sync();
  }
  var savedOrbit = null;
  let rudra10BeforeLab;
  function openRudra10Lab() {
    rudra10BeforeLab = { view: rudra10UI.view, orbit: { ...orb.t, target: orb.t.target.slice() } };
    rudra10UI.view = "lab";
    rudra10UI.sync();
    if (mode === "lab") setOrbit({ theta: 0.42, phi: 0.95, r: 190, target: [0, 4, 4] });
    else lab.enter(orb, setOrbit);
  }
  function closeRudra10Lab() {
    ui.closeGuide();
    if (mode !== "lab") {
      lab.exit();
      R2.shadowBox = { c: [0, 120, 0], r: 640 };
    }
    rudra10UI.view = rudra10BeforeLab.view;
    rudra10UI.sync();
    setOrbit(rudra10BeforeLab.orbit);
  }
  function syncHash() {
    const h2 = st.focus ? "part=" + st.focus.key : st.iso ? "sys=" + st.iso : "";
    history.replaceState(null, "", h2 ? "#" + h2 : location.pathname);
  }
  var servoPW = 1500;
  var servoAng = 0;
  var DTCAP = +(new URLSearchParams(location.search).get("dtcap") || 0.05);
  var last = performance.now();
  var t0 = last;
  var dyn = { scale: 1, acc: 0, n: 0 };
  function targetRatio() {
    const dpr = devicePixelRatio || 1;
    const q = settings.quality;
    if (q === "ultra") return Math.min(3, Math.max(dpr, 3840 / Math.max(640, innerWidth)));
    if (q === "high") return Math.min(dpr, 2);
    if (q === "balanced") return Math.min(dpr, 1.25);
    return 1;
  }
  function quality(q) {
    settings.quality = q;
    dyn.scale = 1;
    R2.pixelRatio = targetRatio();
    R2.shadowOn = q !== "fast" && settings.shadows;
    const ss = q === "ultra" ? 4096 : 2048;
    if (R2.shadowSize !== ss) {
      R2.shadowSize = ss;
      R2.initShadow();
    }
  }
  function governor(dtMs) {
    if (settings.quality !== "ultra" && settings.quality !== "high") return;
    dyn.acc += dtMs;
    dyn.n++;
    if (dyn.n < 24 && dyn.acc < 600) return;
    const avg = dyn.acc / dyn.n;
    dyn.acc = 0;
    dyn.n = 0;
    const floor = Math.min(1, (devicePixelRatio || 1) / targetRatio());
    if (avg > 90) dyn.scale = Math.max(floor * 0.8, dyn.scale * 0.6);
    else if (avg > 25) dyn.scale = Math.max(floor * 0.8, dyn.scale * 0.85);
    else if (avg < 15) dyn.scale = Math.min(1, dyn.scale * 1.08);
    const pr = targetRatio() * dyn.scale;
    if (Math.abs(pr - R2.pixelRatio) > 0.02) R2.pixelRatio = pr;
  }
  window.addEventListener("resize", () => {
    R2.pixelRatio = targetRatio() * dyn.scale;
  });
  api.quality = quality;
  function loop(now) {
    const rawMs = now - last;
    const dt = Math.min(DTCAP, rawMs / 1e3);
    last = now;
    const t = (now - t0) / 1e3;
    governor(rawMs);
    if (rudra10Active && !inLab()) {
      rudra10UI.update(dt, t, hoverHeight(t));
      updateOrbit(dt);
      R2.render(rudra10Scene, cam);
      if (settings.labels && !ptr.down && now - lastPick > 220) {
        R2.renderPick(0.35);
        lastPick = now;
      }
      rudra10UI.drawMarkers(R2, ptr.down);
      if (!rudra10UI.video.hidden) drawCameraPreview(rudra10Rig.fpvCamera, rudra10UI.video, rudra10Rig.videoScene);
    } else if (!inLab()) {
      if (settings.autorot && !ptr.down && !st.focus) orb.t.theta += dt * 0.12;
      updateProps(dt, t);
      const targetAng = (servoPW - 1500) / 1e3 * Math.PI;
      servoAng = damp(servoAng, targetAng, 8, dt);
      for (const sv of [servo, dServo]) {
        sv.ud.out.rot[1] = -servoAng;
        sv.ud.g3.rot[1] = servoAng * 3.3;
        sv.ud.g2.rot[1] = -servoAng * 11;
        sv.ud.g1.rot[1] = servoAng * 36;
        sv.ud.motor.rot[1] = -servoAng * 130;
      }
      const moving = animate(dt);
      if (settings.ctrl === "of") {
        const rate = st.armed ? 1.6 : st.rf ? 0.5 : 0;
        balloonA -= dt * rate * Math.PI * 2;
        V.spool.ud.balloon.rot = [0, 0, balloonA];
        if (st.armed) payoutKm = Math.min(V.SPOOL.km, payoutKm + dt * 0.015);
      }
      scene.update(null);
      harness.update();
      gHarness.update();
      if (followFocus) {
        followFocus.t += dt;
        if (followFocus.t < 1.2 || moving && followFocus.t < 3) frameFocus(followFocus.p);
        else followFocus = null;
      }
      updateOrbit(dt);
      updateRF(t);
      scene.update(null);
      R2.render(scene, cam, { noUpdate: true });
      if (st.pip) renderPip(t);
      if (now - lastPick > 220 && !ptr.down) {
        R2.renderPick(0.35);
        lastPick = now;
      }
      ui.frame(dt, t);
    } else {
      lab.camRef = cam;
      lab.update(dt, t, orb);
      updateOrbit(dt);
      lab.render(cam);
      if (!rudra10Active) ui.frame(dt, t);
    }
    if (!window.__classroomReady) {
      window.__classroomReady = true;
      // Prepare the second exhibit after the first frame so the first switch can fade straight to it.
      if (window.requestIdleCallback) requestIdleCallback(prepareRudra10, { timeout: 1400 });
      else setTimeout(prepareRudra10, 0);
      const loader = $3("#loader");
      if (loader) {
        loader.style.opacity = 0;
        setTimeout(() => loader.remove(), 600);
      }
    }
    requestAnimationFrame(loop);
  }
  function drawCameraPreview(cameraNode, display, root) {
    const r = display.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const pr = R2.pixelRatio;
    const ch = canvas.height;
    const vp = [Math.round(r.left * pr), Math.round(ch - r.bottom * pr), Math.round(r.width * pr), Math.round(r.height * pr)];
    const cw = cameraNode.world;
    const eye = m4.point(cw, [0, 0, -16]);
    const fwd = v3.norm(m4.dir(cw, [0, 0, -1]));
    const up = v3.norm(m4.dir(cw, [0, 1, 0]));
    const fcam = { fov: 78 * Math.PI / 180, near: 1.5, far: 16e3, eye, target: v3.add(eye, v3.scale(fwd, 100)), up };
    R2.render(root, fcam, { noShadow: true, viewport: vp, clear: [0.86, 0.88, 0.9, 1] });
  }
  function renderPip() {
    const cn = camNode();
    const cameraVisible = cn.visible;
    pipEnv.visible = true;
    showroom.visible = false;
    cn.visible = false;
    drawCameraPreview(cn, $3("#pip"), scene);
    pipEnv.visible = false;
    showroom.visible = true;
    cn.visible = cameraVisible;
  }
  setAppearance(settings.appearance);
  quality(settings.quality);
  applyTheme(settings.theme);
  stateTargets();
  applyIso();
  setOrbit(HOME);
  ui.build();
  applyConfig(null, true);
  // The loader is dismissed by the first successful render, not by a timer.
  requestAnimationFrame((n) => {
    last = n;
    requestAnimationFrame(loop);
  });
  var h = location.hash.slice(1);
  if (h.startsWith("part=") && byKey[h.slice(5)]) setTimeout(() => {
    if (!rudra10Active) focusPart(byKey[h.slice(5)]);
  }, 600);
  else if (h.startsWith("sys=")) setTimeout(() => {
    if (!rudra10Active) api.setIso(h.slice(4));
  }, 600);
  window.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT" || e.target.tagName === "SELECT") return;
    if (rudra10Active) {
      if (inLab()) return lab.key(e);
      if (e.key === "Escape") rudra10UI.dismiss();
      if (e.key.toLowerCase() === "h") rudra10UI.reset();
      if (e.key.toLowerCase() === "x") rudra10UI.toggleXray();
      if (e.key.toLowerCase() === "l") ui.toggleLabels();
      return;
    }
    if (e.key === "Escape") {
      if (mode === "lab") return lab.key(e);
      back();
    }
    if (mode === "lab") return lab.key(e);
    if (e.key === "h" || e.key === "H") api.reset();
    if (e.key.toLowerCase() === "l") ui.toggleLabels();
    if (e.key === "x" || e.key === "X") {
      settings.xray = !settings.xray;
      stateTargets();
      ui.sync();
    }
    if (e.key === "s" && st.focus) toggleSection();
    if (e.key === "o" && st.focus) toggleOpen();
  });
  window.__app = api;
