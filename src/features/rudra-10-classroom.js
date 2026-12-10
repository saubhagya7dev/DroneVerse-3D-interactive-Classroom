class Rudra10Classroom {
  constructor(rig, { setOrbit, home, openLab, closeLab, settings, syncSettings }) {
    Object.assign(this, { rig, setOrbit, home, openLab, closeLab, settings, syncSettings });
    this.view = "class";
    this.demos = new Set();
    this.focused = null;
    this.xray = false;
    this.explosion = 0;
    this.controls = { thr: 0, yaw: 0, pitch: 0, roll: 0 };
    this.markers = [];
    this.markerText = document.createElement("canvas").getContext("2d");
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
    const actions = {
      class: () => this.reset(),
      radio: () => this.focus("radio"),
      goggles: () => this.focus("goggles"),
      lab: () => this.openLab(),
      servo: () => this.showServo(),
      servoLink: () => this.toggleServoLink(),
      sticks: () => this.toggleView("sticks"),
      rf: () => this.toggleView("rf"),
      explode: () => this.toggleView("explode"),
      bom: () => this.partsList(),
      quiz: () => this.startPractice(true),
      inspect: () => this.startPractice(false),
      xray: () => this.toggleXray()
    };
    this.buttons = buildClassroomMaster(menu, "RUDRA 10", key => {
      this.toggleMenu(false);
      if (this.view === "lab") {
        if (key === "lab") return;
        this.closeLab();
      }
      actions[key]();
    }, [
      ["inspect", "Aircraft diagnostics", "find the fault", false, "hw"],
      ["xray", "X-ray", "see inside", false, "hw"]
    ]);
    this.buttons.get("bom").setAttribute("aria-controls", "rudra10Bom");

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
    this.bomPanel = $("#rudra10Bom");
    this.bomBody = $("#rudra10BomBody");
    this.bomRows = new Map();
    $("#rudra10BomClose").onclick = () => this.closePartsList(true);
    this.narrowPartsList = matchMedia("(max-width: 900px)");
    this.buildPartsList();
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
    this.buildMarkers();
    this.sync();
  }

  buildMarkers() {
    const { parts, motors, nodes, harness } = this.rig;
    const layer = $("#rudra10Markers");
    const colors = { control: "#3a8bff", video: "#ff8a25", power: "#e9c052", data: "#55d1a5" };
    const add = marker => {
      const { title, short, kind, part, detail, node, motor, wire, key } = marker;
      const element = el(wire ? "div" : "button",
        "mk" + (kind === "detail" ? " minor pt" : kind === "wire" ? " wire minor" : !key ? " minor" : ""));
      if (!wire) element.type = "button";
      element.hidden = true;
      element.dataset.marker = kind;
      if (part) element.dataset.part = part.id;
      const dot = document.createElement("i"), text = document.createElement("span");
      dot.setAttribute("aria-hidden", "true");
      const labelText = document.createTextNode(title);
      text.append(labelText);
      if (short) {
        const subtitle = document.createElement("small");
        subtitle.textContent = short;
        text.append(subtitle);
      }
      element.setAttribute("aria-label", short ? title + " · " + short : title);
      element.append(dot, text);
      if (wire) {
        dot.style.borderColor = colors[marker.color];
      } else {
        element.onclick = event => {
          event.stopPropagation();
          if (detail) {
            this.markerDetailTitle.textContent = title;
            this.markerDetailBody.textContent = detail;
            this.markerDetail.hidden = false;
          } else {
            this.select(part || this.part("motor"), motor?.node || node);
          }
        };
      }
      layer.append(element);
      this.markers.push({ ...marker, element, labelText });
    };

    for (const part of parts) {
      const { title, short, anchor, anchorNode, key, each, stations, internal } = RUDRA10_LABELS[part.id];
      const occurrences = stations ? motors.map(({ node, name }) =>
        [part.id === "motor" ? node : node.find("twoBladePropeller"), name]) :
        (each ? part.objects.map((node, i) => [node, String(i + 1)]) : [[part.objects[0]]]);
      for (const [index, [node, suffix]] of occurrences.entries()) {
        const station = stations ? motors[index] : null;
        const name = part.id === "motor" ?
          "Motor " + (index + 1) + " · " + station.name.toLowerCase() + " · " + station.direction :
          suffix ? title + " · " + (stations ? "M" + (index + 1) : suffix) : title;
        const target = anchorNode ? node.find(anchorNode) || nodes.get(anchorNode)?.[0] : node;
        add({ kind: "assembly", title: name, short, part, node, target, anchor,
          key: key && (part.id === "motor" || index === 0), internal });

        const scope = part.id === "prop" ? node.parent : node;
        for (const [label, targetName, offset, detail, options = {}] of RUDRA10_DETAIL_LABELS[part.id] || []) {
          const local = [];
          scope.traverse(item => { if (item.name === targetName) local.push(item); });
          const target = local[options.index || 0] || nodes.get(targetName)?.[options.index || 0];
          if (!target) continue;
          add({ kind: "detail", title: label, part, node, target, anchor: offset, detail,
            face: options.face, designator: options.designator });
        }
      }
    }

    for (const [index, motor] of motors.entries()) {
      add({ kind: "flight", title: "M" + (index + 1), motor, target: motor.node, anchor: [0, 52, 0] });
    }
    for (const wire of harness.list) {
      const info = RUDRA10_CABLE_LABELS[wire.key.slice("rudra10".length)];
      if (!info) continue;
      const [title, color, key] = info;
      add({ kind: "wire", title, color, key, wire, target: wire.node });
    }
  }


  part(id) {
    return this.rig.parts.find(part => part.id === id);
  }

  sync() {
    const inLab = this.view === "lab";
    const rf = this.demos.has("rf") && !inLab;
    const flight = this.demos.has("sticks") && !inLab;
    const classroom = this.view === "class" && !this.focused && !this.demos.size && !this.xray;
    const listOpen = !this.bomPanel.hidden && !inLab;
    const activePanels = { class: classroom, bom: listOpen, xray: this.xray };
    for (const [key, button] of this.buttons) {
      const toggle = ["rf", "sticks", "explode", "servoLink", "xray"].includes(key);
      const active = activePanels[key] ?? (toggle ? this.demos.has(key) : this.view === key || this.focused?.id === key);
      button.classList.toggle("on", active);
      if (toggle) button.setAttribute("aria-pressed", String(active));
    }
    const inspecting = !this.panel.hidden && this.panel.classList.contains("part-inspection");
    this.bomPanel.classList.toggle("behind-panel", !this.panel.hidden);
    this.buttons.get("bom").setAttribute("aria-expanded", String(listOpen));
    for (const [id, row] of this.bomRows) {
      row.setAttribute("aria-current", String(inspecting && this.focused?.id === id));
    }
    if (this.returnToParts) this.returnToParts.hidden = this.bomPanel.hidden;
    this.xrayButton?.setAttribute("aria-pressed", String(this.xray));
    this.designatorButton?.setAttribute("aria-pressed", String(this.settings.designators));
    this.legend.hidden = this.video.hidden = !rf;
    this.flightHud.hidden = !flight;
    this.panel.classList.toggle("with-flight", flight);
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
    this.bomPanel.hidden = true;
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
    this.returnToParts = null;
    this.panel.classList.remove("part-inspection");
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
    this.equipmentRear = false;
    this.markerDetail = null;
    this.designatorButton = null;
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
    this.panel.classList.add("part-inspection");
    this.returnToParts = el("button", "btnw r10-back-to-parts", "‹ Parts list");
    this.returnToParts.type = "button";
    this.returnToParts.onclick = () => {
      this.closePanel();
      this.bomRows.get(id)?.focus({ preventScroll: true });
    };
    panel.append(this.returnToParts);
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
        this.markerDetail.hidden = true;
        this.frameInspection();
      };
      sides.append(select);
      panel.append(sides);
      this.designatorButton = el("button", "btnw r10-designators", "Component designators");
      this.designatorButton.onclick = () => {
        this.settings.designators = !this.settings.designators;
        this.syncSettings();
        this.sync();
      };
      panel.append(this.designatorButton);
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
        this.markerDetail.hidden = true;
        this.frameInspection();
      };
      label.append(select);
      panel.append(label);
    }
    if (equipment) {
      const target = node.wp([0, 35, 0]);
      const alternate = el("button", "btnw", id === "radio" ? "View rear" : "View eyepieces");
      alternate.onclick = () => {
        this.equipmentRear = !this.equipmentRear;
        alternate.textContent = this.equipmentRear ? "View front" : id === "radio" ? "View rear" : "View eyepieces";
        this.markerDetail.hidden = true;
        if (this.equipmentRear) this.setOrbit({ theta: node.rot[1] + (id === "radio" ? 0 : Math.PI), phi: 1.18, r: 330, target });
        else this.frameInspection();
      };
      panel.append(alternate);
      const specs = id === "radio" ? [["Size", RUDRA_CONTROLLER.shell], ["Power", RUDRA_CONTROLLER.power],
        ["Module", RUDRA_CONTROLLER.radio]] : PILOT_GOGGLES.specs;
      for (const [label, value] of specs) panel.append(el("div", "hw", `<b>${label}</b><span>${value}</span>`));
    }
    this.markerDetail = el("section", "r10-label-detail");
    this.markerDetail.hidden = true;
    this.markerDetail.setAttribute("aria-live", "polite");
    this.markerDetailTitle = document.createElement("b");
    this.markerDetailBody = document.createElement("p");
    this.markerDetail.append(this.markerDetailTitle, this.markerDetailBody);
    panel.append(this.markerDetail);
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

  buildPartsList() {
    for (const part of this.rig.parts) {
      const row = classroomPartRow(part.name, part.deck, part.qty, () => {
        this.focus(part.id);
        if (this.narrowPartsList.matches) this.returnToParts.focus();
      });
      row.dataset.part = part.id;
      this.bomRows.set(part.id, row);
      this.bomBody.append(row);
    }
    for (const [heading, rows] of RUDRA10_BOM_SECTIONS) appendClassroomSpecs(this.bomBody, heading, rows);
    this.bomBody.append(el("p", "r10-source", RUDRA10_BOM_SOURCES));
  }

  partsList() {
    this.bomPanel.hidden = false;
    if (this.narrowPartsList.matches && !this.panel.hidden) this.closePanel();
    this.sync();
  }

  closePartsList(returnFocus = false) {
    this.bomPanel.hidden = true;
    this.sync();
    if (returnFocus) $("#rudra10MasterTab").focus();
  }

  dismiss() {
    const trigger = $("#rudra10MasterTab");
    if (trigger.getAttribute("aria-expanded") === "true") {
      this.toggleMenu(false);
      trigger.focus();
    } else if (!this.panel.hidden) {
      const row = this.bomRows.get(this.focused?.id);
      this.closePanel();
      if (!this.bomPanel.hidden) row?.focus({ preventScroll: true });
    } else if (!this.bomPanel.hidden) this.closePartsList(true);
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
    if (quiz) this.bomPanel.hidden = true;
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

  markerVisible(marker) {
    const { settings, focused, inspectNode } = this;
    const { kind, part, node, target, key, internal, face, designator } = marker;
    if (!settings.labels || this.view === "lab" || this.view === "quiz" || !target) return false;
    for (let item = target; item; item = item.parent) {
      if (!item.visible) return false;
    }
    const all = settings.density === "all";
    const exploded = this.demos.has("explode");
    if (kind === "wire") return !focused && this.rig.links.visible && marker.wire.cur && (key || all);
    if (kind === "flight") return !focused && this.demos.has("sticks");
    if (kind === "detail") {
      if (part !== focused || !this.markerDetail) return false;
      if ((part.id === "motor" || part.id === "prop" || part.id === "rx") && node !== inspectNode) return false;
      const side = part.type === "Equipment" && this.equipmentRear ? "rear" : this.boardSide;
      if ((face || "top") !== side || (designator && !settings.designators)) return false;
      return this.xray || exploded || !["motor", "prop", "stackMounts"].includes(part.id);
    }
    if (focused) return part === focused && (node === inspectNode || !["prop", "motor", "rx"].includes(part.id));
    if (this.view === "servo") return false;
    if (part.id === "motor" && this.demos.has("sticks")) return false;
    if (internal && !exploded && !this.xray && !this.rig.links.visible) return false;
    return all || key || (exploded && part.type !== "Equipment");
  }

  drawMarkers(renderer, dragging) {
    if (!this.settings.labels) {
      for (const { element } of this.markers) element.hidden = true;
      return;
    }
    const candidates = [];
    const width = innerWidth, height = innerHeight;
    const blocked = [this.panel, this.bomPanel, this.legend, this.video, this.flightHud, $("#aircraftSwitch"), $("#title"),
      $("#viewControls"), $("#labelToggle"), $("#rudra10MasterTab"), $("#rudra10MasterMenu"), $("#rudra10Rail"), $("#settings.open")];
    const occupied = blocked.filter(Boolean).map(element => element.getBoundingClientRect())
      .filter(rect => rect.width && rect.height)
      .map(({ left, right, top, bottom }) => ({ left: left - 5, right: right + 5, top: top - 4, bottom: bottom + 4 }));
    const placed = occupied.slice();
    const reservedPins = [];
    const intersects = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;

    for (const marker of this.markers) {
      const { element, anchor, kind, wire, motor } = marker;
      const target = kind === "assembly" && marker.part.id === "fasteners" && this.focused === marker.part ?
        this.inspectNode : marker.target;
      const wp = this.markerVisible(marker) ? (wire ? this.rig.drone.wp(this.rig.harness.mid(wire)) : target.wp(anchor)) : null;
      const point = wp && renderer.project(wp, width, height);
      const pin = point && { left: point.x - 8, right: point.x + 8, top: point.y - 8, bottom: point.y + 8 };
      if (!point || point.behind || point.x < 12 || point.x > width - 12 || point.y < 12 || point.y > height - 12 ||
          occupied.some(rect => intersects(pin, rect))) {
        element.hidden = true;
        continue;
      }
      const hit = !dragging && renderer.pickBuf && !wire && !motor && this.rig.pickTargets[renderer.pickAt(point.x, point.y)];
      const owner = marker.node;
      const occluded = hit && !isAnc(owner, hit.node) && !isAnc(hit.node, owner) && !isAnc(target, hit.node);
      if (occluded && marker.part?.id !== "motor") {
        element.hidden = true;
        continue;
      }
      const title = motor ? marker.title + " · " + motor.name.toLowerCase() + " · " +
        Math.round(motor.output * 100) + "% · " + motor.direction : marker.title;
      const priority = this.focused && kind === "assembly" ? 0 : kind === "flight" || marker.part?.id === "motor" && kind === "assembly" ? 1 :
        kind === "detail" || marker.key ? 2 : kind === "assembly" ? 3 : 4;
      candidates.push({ marker, point, title, priority });
      if (priority <= 1 || marker.key) reservedPins.push(pin);
    }

    candidates.sort((a, b) => a.priority - b.priority);
    for (const { marker, point, title, priority } of candidates) {
      const { element, labelText, kind } = marker;
      const { x, y } = point;
      if (marker.measuredTitle !== title) {
        this.markerText.font = kind === "assembly" && marker.key ? "600 11px system-ui" : "600 10.5px system-ui";
        marker.labelWidth = this.markerText.measureText(title).width + 18;
        marker.measuredTitle = title;
      }
      const labelWidth = marker.labelWidth;
      const lanes = priority === 1 ? [0, -22, 22, -44, 44] : marker.key ? [0, -22, 22] : [0];
      const choices = lanes.flatMap(offset => [
        { left: x + 8, right: x + 8 + labelWidth, top: y + offset - 10, bottom: y + offset + 10, offset, leftSide: false },
        { left: x - 8 - labelWidth, right: x - 8, top: y + offset - 10, bottom: y + offset + 10, offset, leftSide: true }
      ]);
      const choice = choices.find(rect => rect.left >= 5 && rect.right <= width - 5 && rect.top >= 5 &&
        rect.bottom <= height - 5 && !placed.some(q => intersects(rect, q)) &&
        !reservedPins.some(q => intersects(rect, q)));
      const allowPin = kind === "detail" || this.settings.density === "all";
      element.hidden = !choice && !allowPin;
      element.classList.toggle("nolabel", !choice);
      element.classList.toggle("label-left", choice ? choice.leftSide : x + labelWidth + 10 > width);
      element.classList.toggle("label-offset", !!choice?.offset);
      element.classList.toggle("label-down", choice?.offset > 0);
      element.style.setProperty("--label-offset", (choice?.offset || 0) + "px");
      element.style.transform = 'translate(' + (x - 9) + 'px,' + (y - 9) + 'px)';
      if (labelText.data !== title) {
        labelText.data = title;
        element.setAttribute("aria-label", title);
      }
      if (choice) placed.push(choice);
    }
  }


  isBoard(id) {
    return id === "fc" || id === "esc" || id === "vtx" || id === "stackMounts";
  }
}
