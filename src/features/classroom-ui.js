  // src/ui.js
  var $ = (s) => document.querySelector(s);
  var el = (tag2, cls, html) => {
    const e = document.createElement(tag2);
    if (cls) e.className = cls;
    if (html !== void 0) e.innerHTML = html;
    return e;
  };
  var ICON = {
    class: '<path d="M3 7l9-4 9 4-9 4-9-4z"/><path d="M7 9.5V15c0 1.5 2.2 3 5 3s5-1.5 5-3V9.5"/>',
    lab: '<path d="M14 4l6 6-9 9H5v-6z"/><path d="M4 20l3-3"/>',
    servo: '<rect x="4" y="8" width="16" height="10" rx="2"/><circle cx="15" cy="8" r="3"/><path d="M15 5v-2M9 13h3"/>',
    goggles: '<path d="M3 7h18l1 8-5 2-3-3h-4l-3 3-5-2z"/><path d="M5 10h5m4 0h5"/>',
    sticks: '<rect x="2" y="7" width="20" height="12" rx="4"/><circle cx="8" cy="13" r="2"/><circle cx="16" cy="13" r="2"/><path d="M12 7V3"/>',
    rf: '<path d="M5 12a7 7 0 0 1 14 0"/><path d="M8.5 12a3.5 3.5 0 0 1 7 0"/><circle cx="12" cy="12" r="1"/><path d="M12 13v8"/>',
    bom: '<path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>',
    quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14"/><circle cx="12" cy="17" r=".6"/>',
    explode: '<path d="M12 3v6M12 15v6M3 12h6M15 12h6"/><rect x="9" y="9" width="6" height="6" rx="1"/>',
    hw: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>',
    el: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    all: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'
  };
  var svg = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICON[k] || ""}</svg>`;
  var HW = [
    ["frame", "5-inch carbon-fibre frame & body", "#3d3f44"],
    ["propulsion", "2408 motors & 5-inch props", "#2f6fd6"],
    ["power-hw", "P50B battery, straps & XT60", "#c4161c"],
    ["mounts", "Camera, GPS & antennas", "#7b3fbf"],
    ["fasteners", "FC stack isolation & fasteners", "#8a8f98"],
    ["servo", "Optional payload actuator example · not standard equipment", "#2a62d6"]
  ];
  var EL = [
    ["motors", "Motor drive chain", "#2f9e62"],
    ["power", "Power distribution", "#c4161c"],
    ["control", "Orqa FC 3030 F405", "#0a7cff"],
    ["rc", "IRONghost dual sub-GHz control", "#1f5fd1"],
    ["video", "5.8GHz analog video", "#ff7a00"],
    ["nav", "GPS & magnetometer", "#1e9b3c"],
    ["aux", "Onboard AC beeper · MFC payload I/O", "#6b6f78"]
  ];
  var ELNAME = { rc: { rf: "IRONghost dual sub-GHz control", of: "Control link disabled" }, video: { "rf-digital": "Digital video · not fitted", "rf-analog": "5.8GHz analog video", "of-analog": "Analog video · not fitted", "of-digital": "Digital video · not fitted" } };
  var SYSCFG = {
    rc: { "rf-analog": "Compatible EW controller → IRONghost Air Unit DS 5W integrated receiver → GHST serial link → Orqa FC 3030 F405. Default radio bands: 915MHz primary and 433MHz secondary/shadow. The supplied manuals identify AES256 encryption and band-switching features." },
    video: { "rf-analog": "Orqa Justice analog camera → FC camera input / OSD path → IRONghost Air Unit DS 5W integrated 5.8GHz analog VTX → suitable 5.8GHz antenna → the compatible receiver module in the FPV.One Pilot Goggles. The Air Unit offers selectable output from 25mW to 5W." },
    power: { "rf-analog": "P50B 4S1P Li-ion pack → XT60 → 30x30 60A AM32 ESC / FC battery input. The FC manual specifies 2S–6S input and a 5V 2A BEC. The IRONghost Air Unit requires a direct VBAT feed; do not route its power from the FC 5V output." },
    control: { "rf-analog": "Orqa FC 3030 F405 (STM32F405 + ICM-42688 IMU) → flight-control loop → four motor outputs → 60A AM32 ESC → four 2408 2200KV motors. GHST receiver data from the integrated IRONghost Air Unit is connected to an FC UART." },
    mounts: { "rf-analog": "Carbon-fibre 5-inch X-frame with front-mounted Orqa Justice camera, GPS module, XT60 battery connector and separate sub-GHz / 5.8GHz antenna paths. Keep payload mass centred and do not exceed the manual's 1kg recommended payload." },
    nav: { "rf-analog": "GPS module → Orqa FC 3030 F405 GPS/Magnetometer connector. The FC connector provides +5V, GND, SCL, SDA, TX3 and RX3; verify the installed GPS module pinout before connection." },
    aux: { "rf-analog": "FC onboard AC beeper and auxiliary connectors. The 3030 F405 manual also identifies a payload connector with GHST passthrough, UART and GPIO signals." }
  };
  var SYSNOTE = {
    motors: "Battery power → 30x30 60A AM32 4-in-1 ESC → three phase wires per motor. The FC provides four motor outputs through the 8-pin JST-GH ESC harness. Motor specification: 2408 2200KV; propeller size: 5-inch.",
    power: "P50B 4S1P Li-ion battery (321g) → XT60 → ESC and FC battery input. The FC supports 2S–6S and has a 5V 2A BEC. The IRONghost Air Unit DS 5W must receive direct battery voltage (2S–6S; 5S–6S highly recommended).",
    control: "Orqa FC 3030 F405 uses an STM32F405 processor and ICM-42688 IMU. It supports Betaflight and iNav in its own manual; the aircraft manual also lists ArduPilot as an option. FC outputs drive the four-in-one ESC; GPS and payload interfaces are provided on JST-GH connectors.",
    rc: "Compatible EW controller → IRONghost Air Unit DS 5W integrated control receiver → GHST serial data → FC UART. Default system bands are 915MHz primary and 433MHz secondary/shadow. Do not confuse this integrated receiver with a separate ELRS receiver.",
    video: "Orqa Justice analog camera (1200 TVL; 4:3 / 16:9 switchable) → FC camera input / OSD → IRONghost Air Unit DS 5W 5.8GHz analog transmitter → MMCX antenna. The Air Unit offers 25mW, 100mW, 350mW, 1W, 1.5W, 2.5W and 5W output selections.",
    nav: "GPS module → dedicated GPS/Magnetometer connector on the FC: +5V, GND, SCL, SDA, TX3 and RX3. The aircraft manual does not specify the GPS module brand or chipset.",
    aux: "The FC has an onboard AC beeper. Its 7-pin payload/MFC connector provides GHST passthrough, UART and four GPIOs; check the installed accessory pinout before use.",
    frame: "RUDRA MR1- 5 is represented as a five-inch carbon-fibre quad frame with four replaceable motor/arm assemblies. The supplied aircraft manual does not state wheelbase or plate thicknesses; model dimensions are a visual approximation.",
    propulsion: "4 × 2408 2200KV brushless motors with 5-inch propellers. The reference aircraft uses props-out: CW on M2 and M3; CCW on M1 and M4. Markings: 5144R = CW, 5144 = CCW.",
    "power-hw": "P50B 4S1P Li-ion battery is supplied (321g) and connects by XT60. P50B 4S2P or a similar pack is recommended for best range with a typical payload.",
    mounts: "Front camera mount for the Orqa Justice analog camera, elevated GPS module, two sub-GHz antenna paths and one 5.8GHz video antenna path. Maintain clearance from carbon, battery leads and moving propellers.",
    fasteners: "Use the correct supplied mounting hardware. FC isolation gummies reduce propeller-induced sensor noise and help protect the IMU from shock. The supplied manuals do not publish all frame screw lengths or plate thicknesses.",
    servo: "Payload options depend on the installed accessory. The FC manual documents a 7-pin payload connector with GHST passthrough, UART and GPIOs; no servo model is specified for RUDRA MR1- 5."
  };
  function makeClassroomStick(side, controls) {
    const wrapper = el("div"), pad = el("div", "stk"), knob = el("b");
    const left = side === "L";
    const label = left ? "Throttle · Yaw" : "Pitch · Roll";
    pad.tabIndex = 0;
    pad.setAttribute("aria-label", `${label}. Use arrow keys or drag.`);
    pad.append(knob);
    wrapper.append(pad, el("div", "stkl", label.toUpperCase()));
    const set = event => {
      const r = pad.getBoundingClientRect();
      const x = clamp((event.clientX - r.left) / r.width * 2 - 1, -1, 1);
      const y = clamp((event.clientY - r.top) / r.height * 2 - 1, -1, 1);
      if (left) {
        controls.yaw = x;
        controls.thr = (1 - y) / 2;
      } else {
        controls.roll = x;
        controls.pitch = -y;
      }
    };
    pad.onpointerdown = event => { pad.setPointerCapture(event.pointerId); set(event); };
    pad.onpointermove = event => { if (pad.hasPointerCapture(event.pointerId)) set(event); };
    const center = () => {
      if (left) controls.yaw = 0;
      else controls.roll = controls.pitch = 0;
    };
    pad.onpointerup = pad.onpointercancel = pad.onblur = center;
    pad.onkeydown = event => {
      const axis = { ArrowLeft: ["yaw", "roll", -1], ArrowRight: ["yaw", "roll", 1],
        ArrowUp: ["thr", "pitch", 1], ArrowDown: ["thr", "pitch", -1] }[event.key];
      if (!axis) return;
      const key = axis[left ? 0 : 1];
      controls[key] = clamp(controls[key] + axis[2] * 0.14, key === "thr" ? 0 : -1, 1);
      event.preventDefault();
    };
    pad.onkeyup = event => { if (event.key.startsWith("Arrow")) center(); };
    wrapper._knob = knob;
    wrapper._pad = pad;
    return wrapper;
  }

  function drawClassroomStick(wrapper, x, y) {
    wrapper._knob.style.transform = `translate(${x * 22}px,${y * 22}px)`;
  }


  const CLASSROOM_MASTER_ITEMS = [["class", "Classroom", "explain parts"], ["radio", RUDRA_CONTROLLER.name, "inspect the handset"], ["goggles", PILOT_GOGGLES.name, "inspect optics and controls"], ["lab", "Soldering lab", "repair trials"], ["servo", "Servo bench", "open & drive"], ["servoLink", "Connect to drone FC", "live PWM", true], ["sticks", "Flight dynamics", "sticks \u2192 motors"], ["rf", "Control & video link", "signal flow"], ["explode", "Exploded view", "all parts"], ["bom", "Parts list", "BOM & specs"], ["quiz", "Quiz", "name the part"]];

  function buildClassroomMaster(menu, title, activate, extraItems = []) {
    const entries = new Map();
    menu.append(el("div", "mhead", "MASTER LINKS · " + title));
    const items = [...CLASSROOM_MASTER_ITEMS, ...extraItems];
    for (const [index, [key, label, hint, nested, icon = key]] of items.entries()) {
      if (index === CLASSROOM_MASTER_ITEMS.length) menu.append(el("div", "msep"));
      const row = el("button", "mi" + (nested ? " sub" : ""));
      row.type = "button";
      row.dataset.k = key;
      row.innerHTML = nested ? '<b class="tw" aria-hidden="true">↳</b>' : svg(icon);
      const name = document.createElement("span"), description = document.createElement("em");
      name.textContent = label;
      description.textContent = hint;
      row.append(name, description);
      row.onclick = () => activate(key);
      entries.set(key, row);
      menu.append(row);
      if (key === "class") menu.append(el("div", "msep"));
    }
    return entries;
  }

  function classroomPartRow(name, summary, quantity, action) {
    const row = el("button", "bom");
    row.type = "button";
    const copy = document.createElement("div");
    const title = document.createElement("b"), detail = document.createElement("span");
    const count = document.createElement("em");
    title.textContent = name;
    detail.textContent = summary;
    count.textContent = quantity;
    copy.append(title, detail);
    row.append(copy, count);
    row.onclick = action;
    return row;
  }

  function appendClassroomSpecs(body, heading, rows) {
    const title = el("h3", "bomh");
    title.textContent = heading;
    body.append(title);
    for (const [name, value] of rows) {
      const row = el("div", "hw");
      const term = document.createElement("span"), detail = document.createElement("b");
      term.textContent = name;
      detail.textContent = value;
      row.append(term, detail);
      body.append(row);
    }
  }

  var UI = class {
    constructor(api2) {
      this.a = api2;
      this.mk = /* @__PURE__ */ new Map();
      this.wireMk = [];
      this.dimMk = [];
      this.motorMk = [];
      this.hintHidden = false;
      this.coPart = null;
      this.batt = 25;
    }
    build() {
      const a = this.a;
      const mm = $("#masterMenu");
      buildClassroomMaster(mm, "RUDRA MR1- 5", key => this.master(key));
      $("#masterTab").onclick = () => $("#master").classList.toggle("open");
      const rail = $("#rail");
      for (const [gk, name, list] of [["hw", "HARDWARE", HW], ["el", "ELECTRONICS", EL]]) {
        const g = el("div", "rgrp");
        g.dataset.g = gk;
        const btn = el("button", "rbtn glass", `${svg(gk)}<b>${name}</b>`);
        btn.onclick = () => {
          const o = g.classList.contains("open");
          document.querySelectorAll("#rail .rgrp").forEach((x) => x.classList.remove("open"));
          if (!o) g.classList.add("open");
        };
        const ls = el("div", "rlist glass");
        const all = el("button", "ri", `<i style="background:conic-gradient(#0a7cff,#2f9e62,#ff7a00,#c4161c,#0a7cff)"></i>Show complete drone`);
        all.onclick = () => a.setIso(null);
        ls.append(all);
        for (const [k, t, c] of list) {
          const b = el("button", "ri", `<i style="background:${c}"></i>${t}`);
          b.dataset.sys = k;
          b.onclick = () => a.setIso(a.st.iso === k ? null : k);
          ls.append(b);
        }
        g.append(btn, ls);
        rail.append(g);
      }
      $("#gear").onclick = () => {
        $("#settings").classList.toggle("open");
        $("#gear").classList.toggle("open");
      };
      $("#labelToggle").onclick = () => this.toggleLabels();
      this.buildAppearanceOptions($("#viewAppearance"));
      this.buildSettings();
      $("#co .x").onclick = () => this.callout(null);
      $("#pclose").onclick = () => {
        $("#panel").classList.remove("on");
        if (a.st.quiz) a.endQuiz();
      };
      $("#dlg .dx").onclick = () => this.closeGuide();
      $("#dlgbg").onclick = () => this.closeGuide();
      this.buildServoPanel();
      const layer = $("#mk");
      for (const p of a.parts) {
        const m = el("div", "mk" + (p.pointOnly ? " minor pt" : p.level > 0 ? " minor" : ""), `<i></i><span>${p.name}${p.short ? `<small>${p.short}</small>` : ""}</span>`);
        m.onclick = (e) => {
          e.stopPropagation();
          this.markerClick(p);
        };
        layer.append(m);
        this.mk.set(p, m);
      }
      for (const w of a.harness.list) {
        const m = el("div", "mk wire", `<i style="border-color:${WIRE[w.color] || "#999"}"></i><span>${w.label}</span>`);
        layer.append(m);
        this.wireMk.push({ w, m });
      }
      MOTORS.forEach((mo, i) => {
        const m = el("div", "mk minor", `<i></i><span>${mo.k}</span>`);
        layer.append(m);
        this.motorMk.push({ i, m, k: mo.k });
      });
      this.buildSticks();
      this.sync();
      setTimeout(() => this.hideHint(), 9e3);
    }
    hideHint() {
      if (this.hintHidden) return;
      this.hintHidden = true;
      const h2 = $("#hint");
      h2.style.opacity = 0;
      setTimeout(() => h2.style.display = "none", 700);
    }
    toast(msg, ms = 2200) {
      const t = $("#toast");
      t.textContent = msg;
      t.classList.add("on");
      clearTimeout(this._tt);
      this._tt = setTimeout(() => t.classList.remove("on"), ms);
    }
    master(k) {
      const a = this.a;
      const st2 = a.st;
      $("#master").classList.remove("open");
      if (k !== "lab" && a.mode === "lab") a.setMode("class");
      if (k === "class") {
        st2.sticks = false;
        st2.rf = false;
        st2.pip = false;
        a.setIso(null);
        a.reset();
      }
      if (k === "lab") {
        a.setMode("lab");
      }
      if (k === "radio" || k === "goggles") {
        this.hideHint();
        a.focusPart(a.byKey[k]);
      }
      if (k === "servo") {
        if (a.st.servoLink) a.setServoLink(false);
        a.focusPart(a.byKey.servo);
      }
      if (k === "servoLink") {
        a.setServoLink(!a.st.servoLink);
      }
      if (k === "sticks") {
        st2.sticks = !st2.sticks;
        if (st2.sticks) {
          if (st2.focus) a.back();
          a.setOrbit({ ...a.HOME, r: 760 });
          this.toast("Drag the sticks \xB7 watch motor outputs and props");
        }
      }
      if (k === "rf") {
        st2.rf = !st2.rf;
        st2.pip = st2.rf;
        if (st2.rf) {
          if (st2.focus) a.back();
          if (st2.iso) a.setIso(null);
          this.hideHint();
          const of = a.settings.ctrl === "of";
          a.setOrbit(of ? { theta: 2.05, phi: 0.9, r: 1900, target: [-170, 120, 230] } : { theta: 2.54, phi: 0.95, r: 1140, target: [-170, 60, 185] });
          if (of) this.toast( "Blue = RC over fibre (1550 nm down) \xB7 orange = video back (1310 nm) \xB7 yellow = serial on the drone \xB7 green = motor phases", 4600);
        }
      }
      if (k === "explode") {
        st2.explode = st2.explode > 0.5 ? 0 : 1;
        if (st2.focus) a.back();
        a.stateTargets();
        a.setOrbit({ ...a.HOME, r: 1150, target: [0, 330, 10] });
      }
      if (k === "bom") this.bom();
      if (k === "quiz") {
        $("#panel").classList.add("on");
        a.startQuiz();
      }
      this.sync();
    }
    buildAppearanceOptions(group) {
      const icons = {
        light: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2.5m0 15V22M2 12h2.5m15 0H22M4.93 4.93l1.77 1.77m10.6 10.6 1.77 1.77M4.93 19.07 6.7 17.3M17.3 6.7l1.77-1.77"/>',
        dark: '<path d="M20.8 15.5A8.8 8.8 0 0 1 8.5 3.2a9.1 9.1 0 1 0 12.3 12.3Z"/>'
      };
      for (const [value, label] of [["light", "Light mode"], ["dark", "Dark mode"]]) {
        const button = el("button", "", `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[value]}</svg>`);
        button.type = "button";
        button.setAttribute("aria-label", label);
        button.title = label;
        button.dataset.appearance = value;
        button.onclick = () => {
          this.a.setAppearance(value);
          this.sync();
        };
        group.append(button);
      }
    }
    buildSettings() {
      const a = this.a, s = a.settings, box2 = $("#settings");
      box2.innerHTML = "";
      const sec = (t) => box2.append(el("div", "sh", t));
      const tog = (label2, key, after) => {
        const r = el("div", "row", `<label>${label2}</label>`);
        const t = el("button", "tg" + (s[key] ? " on" : ""));
        r.dataset.setting = key;
        t.setAttribute("aria-label", label2);
        t.onclick = () => {
          s[key] = !s[key];
          t.classList.toggle("on", s[key]);
          after && after();
          this.sync();
        };
        r.append(t);
        box2.append(r);
        return t;
      };
      const seg = (label2, key, opts, after) => {
        const r = el("div", "row", `<label>${label2}</label>`);
        const g = el("div", "seg");
        r.dataset.setting = key;
        g.setAttribute("role", "group");
        g.setAttribute("aria-label", label2);
        for (const [v, t] of opts) {
          const b = el("button", s[key] === v ? "on" : "", t);
          b.dataset.value = v;
          b.onclick = () => {
            s[key] = v;
            g.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b));
            after && after(v);
            this.sync();
          };
          g.append(b);
        }
        r.append(g);
        box2.append(r);
      };
      const appearanceRow = el("div", "row appearance-row", "<label>Appearance</label>");
      const appearanceOptions = el("div", "appearance-options");
      appearanceOptions.setAttribute("role", "group");
      appearanceOptions.setAttribute("aria-label", "Classroom appearance");
      this.buildAppearanceOptions(appearanceOptions);
      appearanceRow.append(appearanceOptions);
      box2.append(appearanceRow);
      sec("SYSTEM");
      const link = (key, title, opts) => {
        const wrap = el("div", "cfgl");
        const head = el("button", "cfgh", `<span>${title}</span><em></em><i>\u203A</i>`);
        const body = el("div", "cfgb");
        head.onclick = () => wrap.classList.toggle("open");
        for (const [v, t, d] of opts) {
          const b = el("button", "cfgo", `<b>${t}</b><small>${d}</small>`);
          b.dataset.v = v;
          b.onclick = () => {
            a.setCfg(key, v);
          };
          body.append(b);
        }
        wrap.append(head, body);
        box2.append(wrap);
        wrap.dataset.k = key;
        return wrap;
      };
      this.cfgLinks = [link("ctrl", "Control system", [["rf", "IRONghost EW control", "Integrated receiver · GHST"]]), link("video", "Video system", [["analog", "5.8GHz analog video", "IRONghost Air Unit DS 5W · Orqa Justice camera"]])];
      {
        const b = el("button", "btnw", "Software configuration \u203A");
        b.onclick = () => this.openConfig("changes");
        box2.append(b);
      }
      sec("VIEW");
      tog("Labels & markers", "labels");
      seg("Label density", "density", [["key", "Key"], ["all", "All"]]);
      tog("Transparent top cover", "coverClear", () => a.stateTargets());
      tog("X-ray carbon frame", "xray", () => a.stateTargets());
      tog("Show wiring", "wires", () => {
        for (const w of a.harness.list) w.node.visible = s.wires || !!a.st.iso;
        a.harness.update(true);
      });
      tog("Dimensions overlay", "dims", () => {
        if (s.dims && !a.dimList.length) a.buildDims();
        a.dims.visible = s.dims;
        this.buildDimMk();
      });
      tog("Ghost context in system views", "ghost", () => a.applyIso());
      tog("Component designators", "designators");
      sec("MOTION");
      {
        const r = el("div", "row", "<label>Open-up separation</label>");
        const sp = el("input");
        sp.type = "range";
        sp.min = 60;
        sp.max = 220;
        sp.value = Math.round(s.spread * 100);
        sp.oninput = () => a.setSpread(sp.value / 100);
        r.append(sp);
        box2.append(r);
      }
      const r1 = el("div", "row", "<label>Exploded view</label>");
      const ex = el("input");
      ex.type = "range";
      ex.min = 0;
      ex.max = 100;
      ex.value = 0;
      ex.oninput = () => {
        a.st.explode = ex.value / 100;
        a.stateTargets();
      };
      r1.append(ex);
      box2.append(r1);
      this.exSlider = ex;
      tog("Hover float", "float");
      tog("Auto-rotate", "autorot");
      const rArm = el("div", "row", "<label>Arm motors (props spin)</label>");
      const tA = el("button", "tg");
      tA.onclick = () => {
        a.st.armed = !a.st.armed;
        tA.classList.toggle("on", a.st.armed);
      };
      rArm.append(tA);
      box2.append(rArm);
      this.armTg = tA;
      const rPO = el("div", "row", "<label>Props-out (reversed)</label>");
      const tP = el("button", "tg");
      tP.onclick = () => {
        a.st.propsOut = !a.st.propsOut;
        tP.classList.toggle("on", a.st.propsOut);
        this.toast(a.st.propsOut ? "Props-out selected · verify the four motor directions against the RUDRA MR1- 5 layout before fitting propellers." : "Props-in selected · not the documented RUDRA MR1- 5 layout.", 3500);
      };
      rPO.append(tP);
      box2.append(rPO);
      sec("RENDER");
      seg("Quality", "quality", [["ultra", "4K"], ["high", "High"], ["balanced", "Bal."], ["fast", "Fast"]], (v) => a.quality(v));
      {
        const r = el("div", "row", "<label>Hardware colours</label>");
        const sel = el("select", "sel");
        for (const [k, t] of Object.entries(THEMES)) {
          const o = el("option", "", t.name);
          o.value = k;
          if (s.theme === k) o.selected = true;
          sel.append(o);
        }
        sel.onchange = () => {
          a.setTheme(sel.value);
          this.toast("Hardware colours: " + THEMES[sel.value].name + " \xB7 wire colours stay standard");
        };
        r.append(sel);
        box2.append(r);
      }
      tog("Shadows", "shadows", () => a.quality(s.quality));
      seg("Units", "units", [["mm", "mm"], ["in", "inch"]]);
      const rb = el("button", "btnw", "Reset view  (H)");
      rb.onclick = () => a.reset();
      box2.append(rb);
      box2.append(el("div", "sh", "KEYS"), el("div", "", '<span style="color:var(--ink2);font-size:11.5px">Esc back \xB7 O open/close \xB7 S section \xB7 X x-ray \xB7 L labels \xB7 H home \xB7 double-click empty space = back</span>'));
    }
    toggleLabels() {
      this.a.settings.labels = !this.a.settings.labels;
      this.sync();
    }
    sync() {
      const a = this.a, st2 = a.st, s = a.settings;
      const labels = $("#labelToggle");
      labels.setAttribute("aria-pressed", String(s.labels));
      labels.title = s.labels ? "Hide labels (L)" : "Show labels (L)";
      for (const button of document.querySelectorAll('#settings :is([data-setting="labels"],[data-setting="density"],[data-setting="designators"]) button')) {
        const key = button.closest("[data-setting]").dataset.setting;
        const active = button.dataset.value ? s[key] === button.dataset.value : s[key];
        button.classList.toggle("on", active);
        button.setAttribute("aria-pressed", String(active));
      }
      $("#rudra10Panel .r10-designators")?.setAttribute("aria-pressed", String(s.designators));
      document.querySelectorAll("[data-appearance]").forEach(button => {
        const active = button.dataset.appearance === s.appearance;
        button.classList.toggle("on", active);
        button.setAttribute("aria-pressed", String(active));
      });
      document.querySelectorAll("#masterMenu .mi").forEach((b) => {
        const k = b.dataset.k;
        b.classList.toggle("on", k === "lab" && a.mode === "lab" || k === "sticks" && st2.sticks || k === "rf" && st2.rf || k === "explode" && st2.explode > 0.5 || k === "servoLink" && st2.servoLink || k === "class" && a.mode === "class" && !st2.sticks && !st2.rf && st2.explode < 0.5);
      });
      document.querySelectorAll("#rail .ri").forEach((b) => b.classList.toggle("on", b.dataset.sys ? st2.iso === b.dataset.sys : false));
      const fb = document.querySelector('.ri[data-sys="fibre"]');
      if (fb) fb.style.display = s.ctrl === "of" ? "" : "none";
      document.querySelectorAll("#rail .rgrp").forEach((g) => {
        const list = g.dataset.g === "hw" ? HW : EL;
        g.classList.toggle("act", !!list.find(([k]) => k === st2.iso));
      });
      $("#sticks").classList.toggle("on", st2.sticks && a.mode === "class");
      $("#pip").classList.toggle("on", st2.pip && a.mode === "class");
      $("#flowLegend").hidden = !st2.rf || a.mode !== "class" || s.ctrl === "of";
      $("#svp").classList.toggle("on", !!st2.servoLink && a.mode === "class");
      this.syncServoPanel();
      if (this.exSlider) this.exSlider.value = Math.round(st2.explode * 100);
      const lab2 = a.mode === "lab";
      for (const id of ["#rail", "#fbar"]) $(id).style.display = lab2 ? "none" : "";
      $("#crumb").textContent = lab2 ? "\xB7 Soldering lab" : st2.focus ? "\xB7 " + st2.focus.name : st2.iso ? "\xB7 " + this.sysName(st2.iso) : "";
      this.renderFbar();
      if (st2.iso) this.sysCallout(st2.iso);
      else if (this.coSys) {
        this.coSys = null;
        if (!this.coPart) $("#co").classList.remove("on");
      }
    }
    // ---------------- focus bar ----------------
    focus(p) {
      this.renderFbar();
      this.sync();
    }
    renderFbar() {
      const a = this.a, st2 = a.st, p = st2.focus, bar = $("#fbar");
      if (!p || st2.quiz || a.mode === "lab") {
        bar.classList.remove("on");
        return;
      }
      bar.innerHTML = "";
      const btn = (t, fn, on, cls = "") => {
        const b = el("button", "fb " + cls + (on ? " on" : ""), t);
        b.onclick = fn;
        bar.append(b);
        return b;
      };
      btn("\u2039 Back", () => a.back(), false, "back");
      bar.append(el("span", "nm", p.name));
      bar.append(el("span", "fsep"));
      const base = p.pointOnly ? a.byKey[p.parentKey] : p;
      if (!p.pointOnly) btn(st2.open ? "Close" : "Open up", () => a.toggleOpen(), st2.open);
      btn("Section cut", () => a.toggleSection(), st2.section);
      if (base.key === "fc") btn(st2.flip ? "Top side" : "Flip (bottom)", () => a.toggleFlip(), st2.flip);
      if (base.key === "radio") btn(st2.flip ? "View front" : "View rear", () => a.toggleFlip(), st2.flip);
      if (base.key === "fc" || base.key === "esc") btn("Designators", () => {
        a.settings.designators = !a.settings.designators;
        this.renderFbar();
      }, a.settings.designators);
      if (base.key === "goggles") btn(st2.flip ? "View front" : "View eyepieces", () => a.toggleFlip(), st2.flip);
      if (guideFor(base.key)) btn(base.key === "radio" ? "Controller guide" : base.key === "goggles" ? "Goggles guide" : "How to build", () => this.openGuide(base.key));
      btn("Info", () => this.callout(this.coPart ? null : p), !!this.coPart);
      if (base.sys && base.sys.length) {
        const s0 = base.sys[0];
        btn("System view", () => a.setIso(s0));
      }
      if (base.key === "servo" || base.key === "servoLink") {
        bar.append(el("span", "fsep"));
        const pw = a.servoPW;
        const lbl3 = el("span", "nm", "PWM " + pw + " \xB5s");
        lbl3.style.fontWeight = 600;
        lbl3.style.fontSize = "11.5px";
        const r = el("input");
        r.type = "range";
        r.min = 1e3;
        r.max = 2e3;
        r.value = pw;
        r.oninput = () => {
          a.servoPWM(+r.value);
          lbl3.textContent = "PWM " + r.value + " \xB5s \u2192 " + Math.round((r.value - 1e3) / 1e3 * 180) + "\xB0";
          this.syncServoPanel();
        };
        bar.append(r, lbl3);
        btn(a.st.servoLink ? "Unlink from FC" : "Connect to FC \u203A", () => a.setServoLink(!a.st.servoLink), a.st.servoLink);
      }
      bar.classList.add("on");
    }
    // ---------------- callouts ----------------
    callout(p) {
      const co = $("#co");
      this.coPart = p;
      this.coSys = null;
      if (!p) {
        co.classList.remove("on");
        this.renderFbar();
        return;
      }
      const a = this.a;
      const wires = this.wiresOf(p);
      co.querySelector(".in").innerHTML = `<h4>${p.name}</h4>${p.short ? `<div class="s">${p.short}</div>` : ""}<ul>${p.lines.map((l) => `<li>${l}</li>`).join("")}</ul>` + (wires.length ? `<div class="wires">${wires.map((w) => `<span class="wc"><i style="background:${WIRE[w.color] || "#ccc"}"></i>${w.label}</span>`).join("")}</div>` : "") + (guideFor(p.key) ? `<div class="acts"><button class="hb" data-k="${p.key}">${p.key.startsWith("radio") ? "Controller guide" : p.key.startsWith("goggles") ? "Goggles guide" : "How to build it"} \u203A</button></div>` : "");
      const hb = co.querySelector(".hb");
      if (hb) hb.onclick = () => this.openGuide(hb.dataset.k);
      co.classList.add("on");
      this.renderFbar();
    }
    sysCallout(sys) {
      const co = $("#co");
      const it = [...HW, ...EL].find(([k]) => k === sys);
      if (!it) return;
      this.coSys = sys;
      this.coPart = null;
      const wires = [...this.a.harness.list, ...this.a.gHarness.list].filter((w) => (w.sys || []).includes(sys) && !w.node.ud.off && !w.node.ud.hidden);
      const seen = /* @__PURE__ */ new Set();
      const chips = [];
      for (const w of wires) {
        let lab2 = w.label.replace(/^M\d phase [ABC] /, "Motor phase ");
        if (/8-pin/.test(lab2)) lab2 = "8-pin SH1.0 FC\u21C4ESC (GND\xB7BAT\xB7M1\u2013M4\xB7CUR\xB7TEL)";
        if (/^Balance/.test(lab2)) lab2 = "Balance lead JST-XH 7P (black \u2212, red cell taps)";
        const key = w.color + "|" + lab2;
        if (seen.has(key)) continue;
        seen.add(key);
        chips.push({ color: w.color, label: lab2 });
      }
      co.querySelector(".in").innerHTML = `<h4>${this.sysName(sys)}</h4><div class="s">System view \xB7 other parts removed</div><ul><li>${this.sysNote(sys)}</li></ul>` + (chips.length ? `<div class="wires">${chips.slice(0, 16).map((w) => `<span class="wc"><i style="background:${WIRE[w.color] || "#ccc"}"></i>${w.label}</span>`).join("")}</div>` : "") + (guideFor(sys) ? `<div class="acts"><button class="hb">How to build it \u203A</button></div>` : "");
      const hb = co.querySelector(".hb");
      if (hb) hb.onclick = () => this.openGuide(sys);
      co.classList.add("on");
    }
    wiresOf(p) {
      const node = p.pointOnly ? null : p.node;
      if (!node) return [];
      const isDesc2 = (n) => {
        while (n) {
          if (n === node) return true;
          n = n.parent;
        }
        return false;
      };
      const out = [];
      const seen = /* @__PURE__ */ new Set();
      for (const w of [...this.a.harness.list, ...this.a.gHarness.list]) {
        if (w.node.ud.off || w.node.ud.hidden) continue;
        const ends = [w.pts[0], w.pts[w.pts.length - 1]];
        if (ends.some((e) => Array.isArray(e) && e[0] && e[0].world && isDesc2(e[0]))) {
          let lab2 = w.label.replace(/^M\d phase [ABC] /, "Phase ");
          if (/8-pin/.test(lab2)) lab2 = "8-pin SH1.0 harness \u21C4 ESC";
          if (/^Balance/.test(lab2)) lab2 = "Balance lead JST-XH 7P";
          const k = w.color + lab2;
          if (!seen.has(k)) {
            seen.add(k);
            out.push({ color: w.color, label: lab2 });
          }
        }
      }
      return out.slice(0, 9);
    }
    markerClick(p) {
      this.a.focusPart(p);
      if (p.pointOnly) this.callout(p);
    }
    hover(p, x, y) {
    }
    // ---------------- BOM / quiz panel ----------------
    bom() {
      const a = this.a, c = a.cfg;
      $("#ptitle").textContent = "Parts list \xB7 5-inch " + cfgLabel(c);
      const body = $("#pbody");
      body.innerHTML = "";
      const rows = [
        ["frame", "1"], ["motorM1", "4"], ["propM1", "4 (2 CW + 2 CCW)"],
        ["battery", "1 · P50B 4S1P"], ["straps", "2"], ["xt60", "1 pair"],
        ["fc", "1 · FC 3030 F405"], ["esc", "1 · 60A AM32"],
        ["vtx", "1 · integrated IRONghost Air Unit DS 5W"],
        ["cam", "1 · Orqa Justice analog"], ["gps", "1 · model unspecified"],
        ["antL", "1 · sub-GHz primary"], ["antR", "1 · sub-GHz secondary"], ["antV", "1 · 5.8GHz video" ]
      ];
      for (const [k, q] of rows) {
        const p = a.byKey[k];
        if (!p) continue;
        const name = p.name.replace(/ \((M\d|L|R)\)|Motor 1 · rear right · CCW/, m => m.includes("Motor") ? "Motor · 2408 2200KV" : "");
        body.append(classroomPartRow(name, p.short, "× " + q, () => {
          if (!p.cable) a.focusPart(p);
        }));
      }
      const sec = (title, details) => appendClassroomSpecs(body, title, details);
      sec("RUDRA MR1- 5 FRAME & MOUNTING", [["Carbon-fibre body and arms", "5-inch platform"], ["Battery straps", "2 illustrated"], ["Payload mounting", "Steel cable ties + screws recommended"], ["Payload balance", "Keep centre of gravity near aircraft centre"], ["Maximum recommended payload", "1kg"], ["Propeller layout", "Props-out · 5144R CW / 5144 CCW"]]);
      sec(RUDRA_CONTROLLER.name.toUpperCase(), [["Dimensions", RUDRA_CONTROLLER.shell], ["Weight", RUDRA_CONTROLLER.weight], ["Charging", RUDRA_CONTROLLER.charge], ["Reference module", RUDRA_CONTROLLER.radio]]);
      sec("ELECTRONICS & CONNECTOR KIT", [["Orqa FC 3030 F405", "30.5 × 30.5mm mounting centres"], ["FC-to-ESC lead", "8-pin JST-GH · 60mm"], ["IRONghost Hybrid 5W cable", "FC 6-pin → Air Unit 5-pin · 60mm"], ["GPS cable options", "6-pin to open wire / JST-GH"], ["Camera cable", "6-pin to dual 3-pin camera connectors"], ["SiK telemetry cable", "4-pin to open wire"], ["Battery connection", "XT60"]]);
      const sund = [["Steel cable ties + screws for payload", "Recommended mounting method"], ["Battery straps", "Secure battery pack"], ["FC mounting gummies", "Use to isolate FC from vibration"], ["Correct JST-GH connector leads", "Use documented pinouts"], ["5.8GHz antenna", "Connect before powering Air Unit"]];
      sec(PILOT_GOGGLES.name.toUpperCase(), PILOT_GOGGLES.specs);
      sec("MOUNTING & SAFETY ITEMS", sund);
      const wg = [["FC-to-ESC", "8-pin JST-GH · GND / VBAT / MOT1–MOT4 / TEL / CUR"], ["Air Unit", "GND / VID / VBAT / S / T (T not currently used)"], ["GPS / Magnetometer", "+5V / GND / SCL / SDA / TX3 / RX3"], ["Camera input", "+5V / GND / VID1 or VID2"], ["Controller link", "GHST · Air Unit S → FC UART TX (Betaflight/iNav)"]];
      sec("CONNECTOR SIGNAL REFERENCE", wg);
      body.append(el("div", "", `<p style="color:var(--ink3);font-size:11px;padding:8px 6px">Aircraft mass without battery: 562g (ISM) / 590g (EW); supplied battery mass: 321g. Approximate sum before accessories or payload: 883g (ISM) / 911g (EW). XT60 polarity and connector orientation must be checked against the actual assembly.</p>`));
      $("#panel").classList.add("on");
    }
    quiz(q, picked) {
      const panel = $("#panel");
      if (!q) {
        panel.classList.remove("on");
        return;
      }
      $("#ptitle").textContent = `Quiz \xB7 score ${q.score}/${q.n}`;
      const body = $("#pbody");
      body.innerHTML = '<p style="margin:6px 4px 8px;color:var(--ink2)">Which part is highlighted?</p>';
      q.opts.forEach((o, i) => {
        const b = el("button", "qopt", o.name);
        if (picked !== void 0) {
          if (o === q.p) b.classList.add("ok");
          else if (i === picked) b.classList.add("no");
        }
        b.onclick = () => this.a.answerQuiz(i);
        body.append(b);
      });
      if (picked !== void 0) {
        const info = el("div", "", `<p style="color:var(--ink2);font-size:12px;margin:8px 4px">${q.p.short}. ${q.p.lines[0] || ""}</p>`);
        const nx = el("button", "btnw", "Next part \u2192");
        nx.onclick = () => this.a.startQuiz();
        body.append(info, nx);
      }
      panel.classList.add("on");
      q.p.node.hl = [0.25, 0.12, 0];
    }
    // ---------------- sticks ----------------
    buildSticks() {
      const box2 = $("#sticks");
      const a = this.a;
      this.stL = makeClassroomStick("L", a.sticks);
      this.stR = makeClassroomStick("R", a.sticks);
      this.mixEl = el("div", "");
      this.mixEl.id = "mix";
      box2.append(this.stL, this.stR, this.mixEl);
    }
    // ---------------- dimensions ----------------
    buildDimMk() {
      for (const d of this.dimMk) d.m.remove();
      this.dimMk = [];
      if (!this.a.settings.dims) return;
      for (const d of this.a.dimList) {
        const m = el("div", "mk minor", `<i style="border-color:#2b6cff"></i><span style="color:#1d4fd6"></span>`);
        $("#mk").append(m);
        this.dimMk.push({ d, m });
      }
    }
    // ---------------- "How to build it" dialog ----------------
    openGuide(key, tab = "overview") {
      const g = guideFor(key);
      if (!g) return;
      this.gkey = key;
      $("#dlgt").textContent = g.specs ? g.title : "How to build it \xB7 " + g.title;
      const tabs = $("#dlgtabs");
      tabs.innerHTML = "";
      const guideTabs = g.specs
        ? [["overview", "Overview"], ["specs", "Specifications"], ["build", "Setup"], ["diagram", "Layout"], ["tips", "Care"]]
        : [["overview", "Overview"], ["market", "Market options"], ["build", "How to build"], ["diagram", "Diagram"], ["tips", "Tips & safety"]];
      for (const [k, t] of guideTabs) {
        const b = el("button", k === tab ? "on" : "", t);
        b.onclick = () => this.openGuide(key, k);
        tabs.append(b);
      }
      $("#dlgbody").innerHTML = renderGuide(g, tab);
      $("#dlg").classList.add("on");
      $("#dlgbg").classList.add("on");
    }
    closeGuide() {
      $("#dlg").classList.remove("on");
      $("#dlgbg").classList.remove("on");
    }
    // ---------------- servo → FC live panel ----------------
    buildServoPanel() {
      const p = $("#svp");
      const a = this.a;
      p.innerHTML = `<div class="svh"><b>Servo \u2192 FC \xB7 live</b><button class="x2" title="Unlink">\xD7</button></div>
      <div class="svc"><span>Simulated PWM</span><i>\u203A</i><span>FC output</span><i>\u203A</i><span>SG90</span></div>
      <canvas id="svscope" width="560" height="120"></canvas>
      <div class="svr"><label>Simulated PWM</label><input type="range" min="1000" max="2000" value="1500" id="svs"><b id="svv">1500 \xB5s</b></div>
      <div class="svb"><button id="svdrop">Release / reset</button><button id="svctr">Centre</button><button id="svhow">How to build</button></div>`;
      p.querySelector(".x2").onclick = () => a.setServoLink(false);
      const r = p.querySelector("#svs");
      r.oninput = () => {
        a.servoPWM(+r.value);
        this.syncServoPanel();
        this.renderFbar();
      };
      p.querySelector("#svdrop").onclick = () => {
        a.servoPWM(a.servoPW < 1750 ? 2e3 : 1e3);
        this.syncServoPanel();
        this.renderFbar();
      };
      p.querySelector("#svctr").onclick = () => {
        a.servoPWM(1500);
        this.syncServoPanel();
        this.renderFbar();
      };
      p.querySelector("#svhow").onclick = () => this.openGuide("servo");
    }
    syncServoPanel() {
      const a = this.a;
      const pw = a.servoPW;
      const r = $("#svs");
      if (!r) return;
      r.value = pw;
      $("#svv").textContent = `${pw} \xB5s \xB7 ${Math.round((pw - 1e3) / 1e3 * 180)}\xB0`;
      const c = $("#svscope");
      const x = c.getContext("2d");
      const W = c.width, H = c.height;
      x.fillStyle = "#0d1a14";
      x.fillRect(0, 0, W, H);
      x.strokeStyle = "rgba(80,255,160,0.12)";
      x.lineWidth = 1;
      for (let i = 0; i <= 10; i++) {
        x.beginPath();
        x.moveTo(i * W / 10, 0);
        x.lineTo(i * W / 10, H);
        x.stroke();
      }
      for (let j = 0; j <= 4; j++) {
        x.beginPath();
        x.moveTo(0, j * H / 4);
        x.lineTo(W, j * H / 4);
        x.stroke();
      }
      x.strokeStyle = "#4dff9a";
      x.lineWidth = 2.5;
      x.beginPath();
      const hi = 26, lo = H - 22;
      const per = W / 2.5;
      x.moveTo(0, lo);
      for (let k = 0; k < 3; k++) {
        const x0 = 18 + k * per;
        const w = per * pw / 2e4;
        x.lineTo(x0, lo);
        x.lineTo(x0, hi);
        x.lineTo(x0 + w, hi);
        x.lineTo(x0 + w, lo);
      }
      x.lineTo(W, lo);
      x.stroke();
      x.fillStyle = "#9fffc6";
      x.font = "600 18px ui-monospace,Consolas,monospace";
      x.fillText(`S9 \xB7 50 Hz \xB7 ${(pw / 1e3).toFixed(3)} ms \xB7 3.3 V logic`, 14, H - 4);
    }
    // ---------------- configuration (control mode × video standard) ----------------
    cfgKey() {
      const s = this.a.settings;
      return s.ctrl + "-" + s.video;
    }
    sysName(sys) {
      const it = [...HW, ...EL].find(([k]) => k === sys);
      if (!it) return "";
      const n = ELNAME[sys];
      if (!n) return it[1];
      return n[this.cfgKey()] || n[this.a.settings.ctrl] || it[1];
    }
    sysNote(sys) {
      const c = SYSCFG[sys];
      return c && (c[this.cfgKey()] || c[this.a.settings.ctrl]) || SYSNOTE[sys] || "";
    }
    cableMid(w) {
      const pts = this.a.cablePts(w);
      return pts[Math.floor(pts.length * 0.5)];
    }
    fitted(n, c) {
      while (n) {
        if (n.ud.cfg && !n.ud.cfg.every((t) => t === c.ctrl || t === c.video)) return false;
        n = n.parent;
      }
      return true;
    }
    wireOn(w, c) {
      return (!w.cfg || w.cfg.every((t) => t === c.ctrl || t === c.video)) && this.fitted(w.node.parent, c);
    }
    partsFor(c) {
      return this.a.parts.filter((p) => !p.pointOnly && !(p.key === "servoLink") && !/M[234]$/.test(p.key) && this.fitted(p.node, c));
    }
    diffCfg(prev, next) {
      const A = new Set(this.partsFor(prev)), B = new Set(this.partsFor(next));
      const removed = [...A].filter((p) => !B.has(p)), added = [...B].filter((p) => !A.has(p));
      const W = [...this.a.harness.list, ...this.a.gHarness.list].filter((w) => !/^sv/.test(w.key));
      const wr = W.filter((w) => this.wireOn(w, prev) && !this.wireOn(w, next)), wa = W.filter((w) => !this.wireOn(w, prev) && this.wireOn(w, next));
      return { prev, next, removed, added, wr, wa, sw: swDiff(prev, next) };
    }
    syncConfig() {
      const a = this.a, s = a.settings;
      const c = a.cfg;
      setGuideCfg(c);
      const t = document.getElementById("cfgPill");
      if (t) t.textContent = "5-inch platform \xB7 " + cfgLabel(c);
      for (const w of this.cfgLinks || []) {
        const k = w.dataset.k;
        w.querySelector("em").textContent = k === "ctrl" ? s.ctrl === "rf" ? "RF" : "Optical fibre" : s.video === "analog" ? "Analog" : "Digital";
        w.querySelectorAll(".cfgo").forEach((b) => b.classList.toggle("on", b.dataset.v === s[k]));
      }
      document.querySelectorAll(".ri[data-sys]").forEach((b) => {
        const k = b.dataset.sys;
        if (ELNAME[k]) b.lastChild.textContent = this.sysName(k);
      });
      if ($("#panel").classList.contains("on") && $("#ptitle").textContent.startsWith("Parts list")) this.bom();
      this.sync();
    }
    onConfig(prev) {
      this.syncConfig();
      if (!prev) return;
      this.lastChange = this.diffCfg(prev, this.a.cfg);
      const d = this.lastChange;
      this.toast(`${SHORT[prev.ctrl]} \xB7 ${prev.video} \u2192 ${SHORT[d.next.ctrl]} \xB7 ${d.next.video}: ${d.removed.length} parts out, ${d.added.length} in, ${d.wr.length + d.wa.length} wires changed`, 3600);
      this.openConfig("changes");
    }
    openConfig(tab = "changes") {
      const a = this.a, c = a.cfg;
      this.gkey = null;
      this.cfgTab = tab;
      $("#dlgt").textContent = "Configuration \xB7 " + cfgLabel(c);
      const tabs = $("#dlgtabs");
      tabs.innerHTML = "";
      for (const [k, t] of [["changes", "What changed"], ["hardware", "Hardware"], ["wiring", "Wiring"], ["betaflight", "Betaflight"], ["edgetx", "Radio (EdgeTX)"], ["goggles", "Goggles"], ["ardupilot", "ArduPilot / iNav"], ["checks", "Pre-flight checks"]]) {
        const b = el("button", k === tab ? "on" : "", t);
        b.onclick = () => this.openConfig(k);
        tabs.append(b);
      }
      const E = esc2;
      const chip = (w) => `<span class="wc"><i style="background:${WIRE[w.color] || "#ccc"}"></i>${E(w.label)}</span>`;
      const plist = (L) => L.length ? `<ul class="gs">${L.map((p) => `<li><b>${E(p.name)}</b> <span class="gn">${E(p.short || "")}</span></li>`).join("")}</ul>` : '<p class="gn">\u2014 none \u2014</p>';
      let h2 = "";
      if (tab === "changes") {
        const d = this.lastChange && this.lastChange.next.ctrl === c.ctrl && this.lastChange.next.video === c.video ? this.lastChange : this.diffCfg({ ctrl: "rf", video: "analog" }, c);
        h2 += `<p class="gi">From <b>${E(cfgLabel(d.prev))}</b> to <b>${E(cfgLabel(d.next))}</b>. Hardware is swapped in the 3D model, the wiring is re-run pad by pad and the software settings below change with it.</p>`;
        if (!d.removed.length && !d.added.length) h2 += '<p class="gn">This is the stock build \u2013 change Control mode or Video standard in Settings to see a comparison.</p>';
        h2 += `<div class="cfgcols"><div><h5>Removed (not needed)</h5>${plist(d.removed)}</div><div><h5>Added (required)</h5>${plist(d.added)}</div></div>`;
        if (d.wr.length || d.wa.length) h2 += `<h5>Wiring</h5><div class="cfgcols"><div><div class="gn">Unsoldered</div><div class="wires">${d.wr.map(chip).join("")}</div></div><div><div class="gn">New connections</div><div class="wires">${d.wa.map(chip).join("")}</div></div></div>`;
        if (d.sw.length) h2 += `<h5>Software</h5><ul class="gs">${d.sw.map((x) => `<li>${E(x)}</li>`).join("")}</ul>`;
        h2 += `<div class="acts2"><button data-t="betaflight">Betaflight CLI \u203A</button><button data-t="wiring">Full wiring \u203A</button><button data-t="checks">Pre-flight checks \u203A</button><button data-g="show">Show in 3D</button></div>`;
      } else if (tab === "hardware") {
        const on = this.partsFor(c);
        const off = a.parts.filter((p) => !p.pointOnly && !this.fitted(p.node, c) && (p.node.ud.cfg || p.cable));
        h2 += `<div class="cfgcols"><div><h5>Fitted in this configuration (${on.length})</h5>${plist(on)}</div><div><h5>Not fitted (other configurations)</h5>${plist(off)}</div></div>`;
      } else if (tab === "wiring") {
        const W = [...a.harness.list, ...a.gHarness.list].filter((w) => this.wireOn(w, c) && !w.node.ud.hidden && !/phase [BC]/.test(w.label) && !/^bal[1-6]|^h8_[1-7]/.test(w.key));
        const groups = [["power", "Power"], ["rc", "Control link"], ["video", "Video"], ["fibre", "Fibre link"], ["nav", "GPS & compass"], ["aux", "Buzzer"], ["motors", "Motors & ESC"]];
        const seen = /* @__PURE__ */ new Set();
        for (const [g, t] of groups) {
          const L = W.filter((w) => (w.sys || []).includes(g) && !seen.has(w));
          if (!L.length) continue;
          L.forEach((w) => seen.add(w));
          h2 += `<h5>${t}</h5><div class="wires">${L.map((w) => chip({ color: w.color, label: w.label.replace(/^M1 phase A /, "Motor phases (\xD73 per motor) ").replace(/\(8-pin SH1.0\)$/, "\xB7 8-pin SH1.0 FC\u21C4ESC") })).join("")}</div>`;
        }
        h2 += '<p class="gn">Hook-up wire colours other than power (red/black) are conventions \u2013 identify every lead by the pad label on both ends before soldering. Fibre module lead colours vary by maker.</p>';
      } else if (tab === "betaflight") h2 += `<p class="gi">Ports, OSD and VTX settings for this hardware. Paste into the Betaflight CLI and type <code>save</code>.</p>` + tableHTML(ports(c), ["Port / pad", "Assignment"]) + cliHTML(c);
      else if (tab === "edgetx") h2 += tableHTML(edgetx(c));
      else if (tab === "goggles") h2 += tableHTML(goggles(c));
      else if (tab === "ardupilot") h2 += '<p class="gi">The Orqa FC 3030 F405 also runs ArduPilot and iNav. The same hardware maps to these parameters:</p>' + tableHTML(ardupilot(c), ["Function", "Parameter"]);
      else if (tab === "checks") h2 += `<ol class="gs">${checks(c).map((x) => `<li>${E(x)}</li>`).join("")}</ol>`;
      $("#dlgbody").innerHTML = h2;
      $("#dlgbody").querySelectorAll("[data-t]").forEach((b) => {
        b.onclick = () => this.openConfig(b.dataset.t);
      });
      const sh = $("#dlgbody").querySelector('[data-g="show"]');
      if (sh) sh.onclick = () => {
        this.closeGuide();
        this.showConfig3D();
      };
      $("#dlg").classList.add("on");
      $("#dlgbg").classList.add("on");
    }
    showConfig3D() {
      const a = this.a;
      if (a.st.focus) a.back();
      if (a.settings.ctrl === "of") a.setOrbit({ theta: 1.05, phi: 1.62, r: 900, target: a.drone.wp([0, -40, 20]) });
      else if (a.settings.video === "analog") a.setOrbit({ theta: 2.5, phi: 0.75, r: 520, target: a.drone.wp([0, 30, 10]) });
      else a.setOrbit({ ...a.HOME });
    }
    // ---------------- per-frame ----------------
    frame(dt, t) {
      const a = this.a, R3 = a.R, st2 = a.st, s = a.settings;
      const W = innerWidth, H = innerHeight;
      const lab2 = a.mode === "lab";
      const placed = [];
      const overlaps = (r) => placed.some((q) => !(r[2] < q[0] || r[0] > q[2] || r[3] < q[1] || r[1] > q[3]));
      const showList = [];
      const f = st2.focus;
      for (const [p, m] of this.mk) {
        let vis = s.labels && !lab2 && !st2.quiz;
        if (vis) {
          if (f) {
            const base = f.pointOnly ? a.byKey[f.parentKey] : f;
            vis = p === base || p.parentKey === base.key && st2.open && !!p.flipOnly === !!st2.flip && (!p.micro || s.designators) || base.key.startsWith("motor") && p.key === "prop" + base.key.slice(5);
            if (vis && p.micro && f.pointOnly && f !== p && !f.micro) vis = s.designators;
            if (base.key === "frame") vis = ["frame", "bottomPlate", "midPlate", "topPlate", "standoffs", "sidePlateL", "armM2", "armM3"].includes(p.key);
          } else if (st2.iso) vis = !p.pointOnly && p.sys.includes(st2.iso) && (p.level === 0 || s.density === "all" || p.level === 1) && !/M[234]$/.test(p.key) || st2.iso === "propulsion" && p.key === "motorM2";
          else vis = !p.pointOnly && (p.level === 0 || s.density === "all") && !(p.key === "servoLink" && !st2.servoLink);
          if (st2.sticks && !f) vis = vis && !p.key.startsWith("motor");
          if (vis && !p.pointOnly && (!p.node.visible || a.offNode(p.node))) vis = false;
          if (vis && !p.pointOnly && p.node.fade < 0.3 && p !== f) vis = false;
        }
        if (!vis) {
          hide(m);
          continue;
        }
        const wp = p.cable ? this.cableMid(p.cable) : (p.anchorNode || p.node).wp(p.anchor);
        const sp = R3.project(wp, W, H);
        if (sp.behind || sp.x < -50 || sp.y < -30 || sp.x > W + 50 || sp.y > H + 30) {
          hide(m);
          continue;
        }
        showList.push({ p, m, sp, pri: f && p === f ? 0 : p.pointOnly ? 1 : p.level });
      }
      showList.sort((x, y) => x.pri - y.pri);
      for (const it of showList) {
        const { p, m, sp } = it;
        let occ = false;
        if (R3.pickBuf) {
          const id = R3.pickAt(sp.x, sp.y);
          if (id) {
            const hit = a.byId[id];
            if (p.pointOnly) occ = hit && hit !== a.byKey[p.parentKey] && !isAnc(a.byKey[p.parentKey].node, hit.node);
            else occ = hit && hit !== p && !isAnc(p.node, hit.node) && !(hit.node && isAnc(hit.node, p.node));
          }
        }
        show(m);
        m.style.opacity = occ ? 0.35 : 1;
        m.style.transform = `translate(${sp.x - 5.5}px,${sp.y - 5.5}px)`;
        const wlab = Math.min(260, (p.name.length + (p.short && p === f ? 0 : 0)) * 6.4 + 18);
        const r = [sp.x + 8, sp.y - 10, sp.x + 8 + wlab, sp.y + 10];
        const hideLabel = occ || overlaps(r);
        m.classList.toggle("nolabel", hideLabel);
        if (!hideLabel) placed.push(r);
      }
      for (const { w, m } of this.wireMk) {
        const vis = s.labels && !lab2 && st2.iso && (w.sys || []).includes(st2.iso) && w.node.visible && !/phase [BC]/.test(w.label) && !(/^h8_[1-7]/.test(w.key) && st2.iso !== "control") && !/^bal[1-6]/.test(w.key);
        if (!vis) {
          hide(m);
          continue;
        }
        const mp = a.harness.mid(w, w.key.startsWith("M") ? 0.4 : 0.55);
        const wp = m4.point(a.drone.world, mp);
        const sp = R3.project(wp, W, H);
        if (sp.behind) {
          hide(m);
          continue;
        }
        show(m);
        m.style.transform = `translate(${sp.x - 4}px,${sp.y - 4}px)`;
        const r = [sp.x + 6, sp.y - 9, sp.x + 6 + w.label.length * 5.6, sp.y + 9];
        const hl = overlaps(r);
        m.classList.toggle("nolabel", hl);
        if (!hl) placed.push(r);
      }
      const showMot = s.labels && st2.sticks && !lab2 && !f;
      for (const { i, m, k } of this.motorMk) {
        if (!showMot) {
          hide(m);
          continue;
        }
        const mo = a.ctx.motors[k];
        const sp = R3.project(mo.wp([0, 70, 0]), W, H);
        show(m);
        m.style.transform = `translate(${sp.x - 4}px,${sp.y - 4}px)`;
        m.querySelector("span").textContent = `${k} ${Math.round(a.motorOut[i] * 100)}% \xB7 ${motorDirection(MOTORS[i], st2.propsOut)}`;
      }
      for (const { d, m } of this.dimMk) {
        if (!s.dims || lab2) {
          hide(m);
          continue;
        }
        const mid = v3.lerp(d.a, d.b, 0.5);
        const sp = R3.project(mid, W, H);
        show(m);
        m.style.transform = `translate(${sp.x - 4}px,${sp.y - 4}px)`;
        m.querySelector("span").textContent = d.label((mm) => s.units === "mm" ? `${mm.toFixed(mm < 100 ? 1 : 0)} mm` : `${(mm / 25.4).toFixed(2)}\u2033`);
      }
      const co = $("#co");
      if (co.classList.contains("on")) {
        let x = W - 320, y = 60;
        if (this.coPart && !lab2 && this.coPart === a.st.focus && !this.coPart.pointOnly) {
          x = W - 352;
          y = 58;
          if (W < 800) {
            x = 10;
            y = H - co.offsetHeight - 70;
          }
        } else if (this.coPart && !lab2) {
          const p = this.coPart;
          const sp = R3.project(p.cable ? this.cableMid(p.cable) : (p.anchorNode || p.node).wp(p.anchor), W, H);
          x = sp.x + 26;
          y = sp.y - 40;
          if (x + 300 > W - 60) x = sp.x - 326;
          x = clamp(x, 56, W - 356);
          y = clamp(y, 52, H - co.offsetHeight - 70);
        } else if (this.coSys) {
          x = W - 360;
          y = 56;
          if (W < 800) {
            x = 10;
            y = H - co.offsetHeight - 10;
          }
        }
        co.style.transform = `translate(${x}px,${y}px)`;
      }
      if (st2.sticks) {
        const k = (w, sx, sy) => {
          w._knob.style.left = 33 + sx * 30 + "px";
          w._knob.style.top = 33 + sy * 30 + "px";
        };
        k(this.stL, a.sticks.yaw, 1 - a.sticks.thr * 2);
        k(this.stR, a.sticks.roll, -a.sticks.pitch);
        this.mixEl.innerHTML = MOTORS.map((mo, i) => `${mo.k} ${mo.k === "M1" ? "RR" : mo.k === "M2" ? "FR" : mo.k === "M3" ? "RL" : "FL"} ${String(Math.round(a.motorOut[i] * 100)).padStart(3)}%<div class="bar"><i style="width:${a.motorOut[i] * 100}%"></i></div>`).join("") + `<span style="font-weight:500">T ${a.sticks.thr * 100 | 0} R ${a.sticks.roll * 100 | 0} P ${a.sticks.pitch * 100 | 0} Y ${a.sticks.yaw * 100 | 0}</span>`;
      }
      if (st2.pip) {
        this.batt = Math.max(19.2, this.batt - dt * 4e-3);
        const mm = Math.floor(t / 60), ss = Math.floor(t % 60);
        const c = a.cfg;
        const of = c.ctrl === "of", ana = c.video === "analog";
        const pip = $("#pip");
        pip.classList.toggle("ana", ana);
        pip.classList.toggle("hdmi", of && !ana);
        const arm = st2.armed || st2.sticks ? "ARMED" : "DISARMED";
        const tm = `${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
        const link = of ? `FIBRE LINK OK<br>${a.payoutKm.toFixed(2)}/5.00 KM OUT` : ana ? "RSSI 99 \xB7 LQ 100<br>VTX R1 25MW" : "RSSI -62dBm \xB7 LQ 100<br>AVATAR 1080/100 \xB7 25Mb";
        if (of && !ana) $("#pipOsd").innerHTML = `<div class="tl">HDMI 1080P60 \xB7 FIBRE</div><div class="tr">${a.payoutKm.toFixed(2)} km paid out</div><div class="bl">no FC OSD on HDMI<br>telemetry \u2192 GX12</div><div class="br">${tm}</div>`;
        else $("#pipOsd").innerHTML = `<div class="tl">${this.batt.toFixed(1)}V  ${(this.batt / 6).toFixed(2)}V/c<br>${(st2.sticks ? 6 + a.sticks.thr * 30 : 2.1).toFixed(1)}A  ${320 + t * 3 | 0}mAh</div><div class="tr">${link}</div><div class="c">+</div><div class="bl">ANGLE \xB7 ${arm}<br>SAT 14 \xB7 3D</div><div class="br">${tm}<br>ALT 0.3m</div>`;
      }
    }
  };
  function hide(m) {
    if (m.style.display !== "none") m.style.display = "none";
  }
  function show(m) {
    if (m.style.display === "none") m.style.display = "";
  }
  function isAnc(anc, n) {
    while (n) {
      if (n === anc) return true;
      n = n.parent;
    }
    return false;
  }

