class Rudra10Classroom {
  constructor(rig, { setOrbit, home, openLab, closeLab }) {
    Object.assign(this, { rig, setOrbit, home, openLab, closeLab });
    this.view = "class";
    this.demos = new Set();
    this.focused = null;
    this.xray = false;
    this.explosion = 0;
    this.controls = { thr: 0, yaw: 0, pitch: 0, roll: 0 };
    this.buttons = new Map();
    this.markers = new Map();
    this.build();
  }

  build() {
    const master = $("#rudra10Master"), trigger = $("#rudra10MasterTab"), menu = $("#rudra10MasterMenu");
    this.toggleMenu = (open) => {
      master.classList.toggle("open", open);
      trigger.setAttribute("aria-expanded", String(open));
      menu.inert = !open;
    };
    trigger.onclick = () => this.toggleMenu(!master.classList.contains("open"));
    this.toggleMenu(false);
    const actions = [
      ["class", "Classroom", () => this.reset()],
      ["radio", RUDRA_CONTROLLER.name, () => this.focus("radio")],
      ["goggles", PILOT_GOGGLES.name, () => this.focus("goggles")],
      ["lab", "Soldering lab", () => this.openLab()],
      ["inspect", "Aircraft diagnostics", () => this.startPractice(false)],
      ["servo", "Servo bench", () => this.showServo()],
      ["servoLink", "Connect to simulated FC", () => this.toggleServoLink()],
      ["sticks", "Flight dynamics", () => this.toggleView("sticks")],
      ["rf", "Control & video link", () => this.toggleView("rf")],
      ["explode", "Exploded view", () => this.toggleView("explode")],
      ["xray", "X-ray", () => this.toggleXray()],
      ["bom", "Parts list", () => this.partsList()],
      ["quiz", "Quiz", () => this.startPractice(true)]
    ];
    menu.append(el("div", "mhead", "MASTER LINKS · RUDRA 10"));
    for (const [key, label, action] of actions) {
      const icon = { radio: "sticks", inspect: "hw", xray: "hw", servoLink: "rf" }[key] || key;
      const button = el("button", "mi", `${svg(icon)}<span>${label}</span>`);
      button.type = "button";
      button.dataset.k = key;
      button.onclick = () => {
        this.toggleMenu(false);
        if (this.view === "lab") {
          if (key === "lab") return;
          this.closeLab();
        }
        action();
      };
      this.buttons.set(key, button);
      menu.append(button);
    }

    const rail = $("#rudra10Rail");
    for (const [type, icon] of [["Airframe", "hw"], ["Electronics", "el"]]) {
      const group = el("div", "rgrp");
      const button = el("button", "rbtn", `${svg(icon)}<b>${type.toUpperCase()}</b>`);
      const list = el("div", "rlist");
      list.inert = true;
      button.setAttribute("aria-expanded", "false");
      button.onclick = () => {
        const open = group.classList.toggle("open");
        list.inert = !open;
        button.setAttribute("aria-expanded", String(open));
      };
      for (const part of this.rig.parts.filter(part => part.type === type)) {
        const row = el("button", "ri", part.name);
        row.onclick = () => { button.click(); this.select(part); };
        list.append(row);
      }
      group.append(button, list);
      rail.append(group);
    }

    this.panel = $("#rudra10Panel");
    this.panelTitle = $("#rudra10PanelTitle");
    this.panelBody = $("#rudra10PanelBody");
    $("#rudra10PanelClose").onclick = () => this.closePanel();
    this.legend = $("#rudra10FlowLegend");
    this.video = $("#rudra10Video");
    this.flightHud = $("#rudra10Flight");
    this.leftStick = makeClassroomStick("L", this.controls);
    this.rightStick = makeClassroomStick("R", this.controls);
    const readouts = el("div", "mixReadouts");
    this.motorMeters = this.rig.motors.map(({ name }, index) => {
      const entry = el("div", "", `<span>M${index + 1} ${name}</span><output>0%</output><div class="bar"><i></i></div>`);
      readouts.append(entry);
      return { text: entry.querySelector("output"), bar: entry.querySelector("i") };
    });
    this.flightHud.append(this.leftStick, this.rightStick, readouts);
    for (const id of ["frame", "prop", "battery", "power", "gps", "camera", "radio", "goggles", "fc", "esc", "vtx"]) {
      const part = this.part(id);
      const marker = el("button", "mk", `<i></i><span>${part.name}</span>`);
      marker.type = "button";
      marker.onclick = () => this.select(part);
      this.markers.set(part, marker);
      $("#rudra10Markers").append(marker);
    }
    this.sync();
  }

  part(id) {
    return this.rig.parts.find(part => part.id === id);
  }

  sync() {
    const inLab = this.view === "lab";
    const rf = this.demos.has("rf") && !inLab;
    const flight = this.demos.has("sticks") && !inLab;
    for (const [key, button] of this.buttons) {
      const toggle = ["rf", "sticks", "explode", "servoLink", "xray"].includes(key);
      const active = key === "xray" ? this.xray : toggle ? this.demos.has(key) : this.view === key || this.focused?.id === key;
      button.classList.toggle("on", active);
      if (toggle) button.setAttribute("aria-pressed", String(active));
    }
    this.xrayButton?.setAttribute("aria-pressed", String(this.xray));
    this.legend.hidden = this.video.hidden = !rf;
    this.flightHud.hidden = !flight;
    this.legend.classList.toggle("with-flight", flight);
    this.video.classList.toggle("with-flight", flight);
    this.rig.links.visible = rf;
    this.rig.servoSignals.visible = !inLab && this.demos.has("servoLink");
    this.rig.servoBench.visible = !inLab && (this.view === "servo" || this.rig.servoSignals.visible);
    document.body.classList.toggle("rudra10-lab", inLab);
  }

  setView(view) {
    this.view = view;
    this.practice = null;
    this.clearFocus();
    this.panel.hidden = true;
    this.sync();
  }

  reset() {
    this.demos.clear();
    Object.assign(this.controls, { thr: 0, yaw: 0, pitch: 0, roll: 0 });
    this.setView("class");
    this.setOrbit(this.home);
  }

  toggleView(view) {
    if (this.demos.delete(view)) {
      if (view === "sticks") Object.assign(this.controls, { thr: 0, yaw: 0, pitch: 0, roll: 0 });
      if (view === "explode" && this.inspectNode) this.frameInspection();
      if (!this.demos.size && !this.focused) this.setOrbit(this.home);
      this.sync();
      return;
    }
    this.demos.add(view);
    if (view === "explode" && this.inspectNode) {
      this.frameInspection();
      this.sync();
      return;
    }
    const combined = this.demos.has("rf") && this.demos.size > 1;
    const views = {
      sticks: { ...this.home, r: 1120, target: [0, 349, 0] },
      explode: { ...this.home, r: 1330, target: [0, 360, 0] },
      rf: { ...this.home, r: 1740, target: [0, 250, 95] }
    };
    this.setOrbit(combined ? { ...this.home, r: 1710, target: [0, 285, 65] } : views[view]);
    this.sync();
  }

  openPanel(title) {
    this.panelTitle.textContent = title;
    this.panelBody.replaceChildren();
    this.panel.hidden = false;
    return this.panelBody;
  }

  closePanel() {
    if (this.view === "quiz" || this.view === "inspect" || this.view === "servo") {
      this.setView("class");
    } else {
      this.panel.hidden = true;
      const wasInspecting = !!this.inspectNode;
      this.clearFocus();
      if (wasInspecting && !this.demos.size) this.setOrbit(this.home);
      this.sync();
    }
  }

  clearFocus() {
    for (const part of this.rig.parts) for (const node of part.objects) node.hl = null;
    this.focused = null;
    this.inspectNode = null;
    this.boardSide = "top";
    this.xray = false;
    this.xrayButton = null;
  }

  highlight(part) {
    this.clearFocus();
    this.focused = part;
    for (const node of part.objects) node.hl = [0.13, 0.09, 0.025];
  }

  select(part, node) {
    if (this.practice && this.view === "inspect") this.answer(part.id);
    else if (this.view !== "quiz") this.focus(part.id, node);
  }

  focus(id, pickedNode) {
    const part = this.part(id);
    this.setView("class");
    this.focused = part;
    const panel = this.openPanel(part.name);
    panel.append(el("p", "", part.detail));
    const node = pickedNode || part.objects[0];
    const equipment = part.type === "Equipment";
    this.inspectNode = node;
    this.xray = ["motor", "prop", "fc", "esc", "vtx", "stackMounts", "fasteners"].includes(id);
    this.frameInspection();
    if (!equipment) {
      this.xrayButton = el("button", "btnw r10-xray", "X-ray");
      this.xrayButton.type = "button";
      this.xrayButton.onclick = () => this.toggleXray();
      panel.append(this.xrayButton);
    }
    if (id === "fc" || id === "esc") {
      const sides = el("label", "r10-station", "Board face");
      const select = document.createElement("select");
      select.add(new Option("Top", "top"));
      select.add(new Option("Underside", "bottom"));
      select.onchange = () => {
        this.boardSide = select.value;
        this.frameInspection();
      };
      sides.append(select);
      panel.append(sides);
    }
    if (id === "motor" || id === "prop") {
      const label = el("label", "r10-station", "Motor station");
      const select = document.createElement("select");
      const stations = this.rig.motors.map(({ name, node: motor }) => [
        name, id === "motor" ? motor : motor.find("twoBladePropeller")
      ]);
      for (const [index, [name, station]] of stations.entries()) {
        const option = new Option(name, index, false, station === node);
        select.add(option);
      }
      select.onchange = () => {
        this.inspectNode = stations[Number(select.value)][1];
        this.frameInspection();
      };
      label.append(select);
      panel.append(label);
    }
    if (equipment) {
      const target = node.wp([0, 35, 0]);
      const alternate = el("button", "btnw", id === "radio" ? "View rear" : "View eyepieces");
      alternate.onclick = () => this.setOrbit({ theta: node.rot[1] + (id === "radio" ? 0 : Math.PI), phi: 1.18, r: 330, target });
      panel.append(alternate);
      const specs = id === "radio" ? [["Size", RUDRA_CONTROLLER.shell], ["Power", RUDRA_CONTROLLER.power],
        ["Module", RUDRA_CONTROLLER.radio]] : PILOT_GOGGLES.specs;
      for (const [label, value] of specs) panel.append(el("div", "hw", `<b>${label}</b><span>${value}</span>`));
    }
    this.sync();
  }

  frameInspection() {
    const node = this.inspectNode;
    const part = this.focused;
    if (!node || !part) return;
    const id = part.id;
    const exploded = this.demos.has("explode");
    const opened = this.xray || exploded;
    const motorDetail = id === "motor" || id === "prop";
    let target, r, phi;
    if (motorDetail) {
      const motor = id === "motor" ? node : node.parent.parent;
      target = this.rig.inspectionCenter(motor, opened ? 57 : 21, exploded);
      r = opened ? 325 : 250;
      phi = 1.08;
    } else if (this.isBoard(id)) {
      const lift = this.xray && !exploded ? 27 : 0;
      const centerHeight = id === "stackMounts" ? 24 : id === "esc" && opened ? 7 : 2;
      target = this.rig.inspectionCenter(node, lift + centerHeight, exploded);
      r = id === "stackMounts" ? 212 : id === "esc" ? 190 : 152;
      phi = this.boardSide === "bottom" ? 2.43 : 0.66;
    } else {
      target = id === "frame" ? this.rig.drone.wp([0, 36, 0]) :
        this.rig.inspectionCenter(node, part.type === "Equipment" ? 35 : 8, exploded);
      r = part.type === "Equipment" ? 390 : id === "frame" ? 760 : id === "fasteners" ? 140 : 285;
      phi = id === "fasteners" ? (node.rot[0] > 1.5 ? 2.38 : 0.7) : this.home.phi;
    }
    this.setOrbit({ ...this.home, target, r, phi });
  }

  toggleXray() {
    this.xray = !this.xray;
    this.frameInspection();
    this.sync();
  }

  partsList() {
    this.setView("class");
    const panel = this.openPanel("RUDRA 10 parts list");
    for (const type of ["Airframe", "Electronics", "Equipment"]) {
      panel.append(el("div", "bomh", type.toUpperCase()));
      for (const part of this.rig.parts.filter(part => part.type === type)) {
        const row = el("button", "bom r10-part", `<div><b>${part.name}</b><span>${part.detail}</span></div><em>${part.qty}</em>`);
        row.dataset.part = part.id;
        row.onclick = () => this.focus(part.id);
        panel.append(row);
      }
    }
    panel.append(el("p", "r10-source", "Sources · Orqa MRM2-10 v1.4.1, H7 QuadCore v1.1, ESC 3030 v2 v1.3 and IRONghost Air Unit DS 5W v1.1."));
  }

  showServo() {
    this.setView("servo");
    this.setOrbit({ ...this.home, target: [-318, 50, -224], r: 400 });
    const panel = this.openPanel("Servo bench");
    panel.append(el("p", "", "Optional classroom servo. Use the slider to see the simulated PWM response."));
    const label = el("label", "r10-servo-label", 'Simulated PWM <output>1500 µs</output><input type="range" min="1000" max="2000" value="1500" step="5">');
    const input = label.querySelector("input"), output = label.querySelector("output");
    const drive = this.servoDrive = el("button", "btnw", "Connect to simulated FC");
    const active = this.demos.has("servoLink");
    drive.setAttribute("aria-pressed", String(active));
    drive.textContent = active ? "Disconnect simulated FC" : "Connect to simulated FC";
    drive.onclick = () => this.toggleServoLink();
    this.rig.servo.ud.out.rot[1] = 0;
    input.oninput = () => {
      output.textContent = `${input.value} µs`;
      const angle = (Number(input.value) - 1500) / 1000 * Math.PI;
      const { out, g1, g2, g3 } = this.rig.servo.ud;
      out.rot[1] = -angle;
      g1.rot[1] = angle * 36;
      g2.rot[1] = -angle * 11;
      g3.rot[1] = angle * 3.3;
    };
    panel.append(label, drive);
  }

  toggleServoLink() {
    const alreadyActive = this.demos.delete("servoLink");
    if (!alreadyActive) {
      this.demos.add("servoLink");
      this.setOrbit({ ...this.home, target: [-150, 157, -105], r: 1450 });
    }
    const active = !alreadyActive;
    if (this.servoDrive) {
      this.servoDrive.setAttribute("aria-pressed", String(active));
      this.servoDrive.textContent = active ? "Disconnect simulated FC" : "Connect to simulated FC";
    }
    this.sync();
  }

  startPractice(quiz) {
    this.setView(quiz ? "quiz" : "inspect");
    this.setOrbit(this.home);
    this.practice = { index: 0, score: 0, answered: false };
    this.showQuestion();
  }

  showQuestion() {
    const state = this.practice, quiz = this.view === "quiz";
    const question = RUDRA10_INSPECTIONS[state.index];
    if (quiz) this.highlight(this.part(question.target));
    const panel = this.openPanel(quiz ? "Identify the highlighted part" : "Aircraft diagnostics");
    panel.append(el("p", "r10-source", `${state.index + 1} of ${RUDRA10_INSPECTIONS.length} · Score ${state.score}`));
    if (!quiz) panel.append(el("p", "", question.prompt));
    const answers = [question.target, ...["camera", "power", "video", "motor"].filter(id => id !== question.target)];
    const order = answers.slice(state.index).concat(answers.slice(0, state.index));
    for (const id of order) {
      const option = el("button", "qopt", this.part(id).name);
      option.dataset.part = id;
      option.onclick = () => this.answer(id);
      panel.append(option);
    }
  }

  answer(id) {
    const state = this.practice;
    if (state.answered) return;
    const question = RUDRA10_INSPECTIONS[state.index];
    const correct = id === question.target;
    state.answered = true;
    if (correct) state.score++;
    this.highlight(this.part(question.target));
    for (const option of this.panelBody.querySelectorAll(".qopt")) {
      option.disabled = true;
      if (option.dataset.part === question.target) option.classList.add("ok");
      else if (option.dataset.part === id) option.classList.add("no");
    }
    const feedback = el("p", "", `${correct ? "Correct." : "Review this part."} ${question.answer}`);
    feedback.setAttribute("role", "status");
    const final = state.index + 1 === RUDRA10_INSPECTIONS.length;
    const next = el("button", "btnw", final ? "See results" : "Next question");
    next.onclick = () => {
      if (final) {
        this.clearFocus();
        const panel = this.openPanel("Results");
        panel.append(el("p", "", `Score ${state.score} of ${RUDRA10_INSPECTIONS.length}`));
        const retry = el("button", "btnw", "Try again");
        retry.onclick = () => this.startPractice(this.view === "quiz");
        panel.append(retry);
      } else {
        state.index++;
        state.answered = false;
        this.clearFocus();
        this.showQuestion();
      }
    };
    this.panelBody.append(feedback, next);
  }

  update(dt, t, hover) {
    const { drone, radio, motors } = this.rig;
    const flying = this.demos.has("sticks");
    const { thr, roll, pitch, yaw } = this.controls;
    this.explosion = damp(this.explosion, Number(this.demos.has("explode")), 7, dt);
    this.rig.updateExplosion(this.explosion, this.inspectNode, this.xray);
    drone.pos[1] = hover + (flying ? thr * 8 : 0);
    drone.rot[0] = damp(drone.rot[0], flying ? -pitch * 0.26 : 0, 6, dt);
    drone.rot[2] = damp(drone.rot[2], flying ? -roll * 0.26 : 0, 6, dt);
    drone.rot[1] = flying ? drone.rot[1] + yaw * dt * 0.87 : damp(drone.rot[1], 0, 7, dt);
    radio.ud.gl.ud.stick.rot = [flying ? -(thr * 2 - 1) * 0.35 : 0, 0, -yaw * 0.35];
    radio.ud.gr.ud.stick.rot = [pitch * 0.35, 0, -roll * 0.35];
    motors.forEach((motor, index) => {
      const { node, sign, spin } = motor;
      const rollMix = -Math.sign(node.pos[0]) * roll * 0.18;
      const pitchMix = Math.sign(node.pos[2]) * pitch * 0.18;
      motor.output = flying ? clamp(0.18 + 0.72 * thr + rollMix + pitchMix - sign * yaw * 0.16, 0, 1) : 0;
      if (!flying) return;
      const angularStep = sign * (8 + motor.output * 30) * dt;
      for (const item of spin) item.rot[1] += angularStep;
      const percent = Math.round(motor.output * 100) + "%";
      const { text, bar } = this.motorMeters[index];
      if (text.value !== percent) { text.value = percent; bar.style.width = percent; }
    });
    if (flying) {
      drawClassroomStick(this.leftStick, yaw, 1 - 2 * thr);
      drawClassroomStick(this.rightStick, roll, -pitch);
    }
    this.rig.updateLinks(t);
  }

  drawMarkers(renderer) {
    const placed = [];
    for (const [part, marker] of this.markers) {
      const electronics = this.isBoard(part.id);
      const show = electronics ? this.demos.has("explode") : this.view === "class" && !this.focused && !this.demos.size;
      marker.hidden = !show;
      if (!show) continue;
      const node = part.objects[0];
      const p = renderer.project(node.wp([0, part.type === "Equipment" ? 66 : 25, 0]), innerWidth, innerHeight);
      if (!p || p.x < 48 || p.x > innerWidth - 110 || p.y < 110 || p.y > innerHeight - 38) {
        marker.hidden = true;
        continue;
      }
      const width = marker.offsetWidth;
      const x = Math.min(p.x, innerWidth - width - 56);
      marker.hidden = placed.some(([left, top, right]) => p.y < top + 21 && p.y > top - 21 && x < right && x + width > left);
      if (!marker.hidden) {
        marker.style.transform = `translate(${x}px,${p.y}px)`;
        placed.push([x, p.y, x + width]);
      }
    }
  }

  isBoard(id) {
    return id === "fc" || id === "esc" || id === "vtx" || id === "stackMounts";
  }
}
