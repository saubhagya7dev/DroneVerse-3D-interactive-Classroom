  // src/config.js
  var esc2 = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  var SHORT = { rf: "IRONghost EW", of: "inactive", analog: "analog", digital: "inactive" };
  var cfgLabel = (c) => "IRONghost dual sub-GHz control · 5.8GHz analog video";
  var VTXTABLE = [
    "# RUDRA MR1- 5 uses the integrated IRONghost Air Unit DS 5W analog VTX.",
    "# Select band, channel and output power through the compatible Ghost / IRONghost controller menu.",
    "# Do not load a generic SmartAudio VTX table for this integrated Air Unit configuration.",
    "# Available output selections in the Air Unit manual: 25mW, 100mW, 350mW, 1W, 1.5W, 2.5W, 5W."
  ];
  function betaflight(c) {
    return [
      "# RUDRA MR1- 5 · Droneverse classroom reference",
      "# Flight controller: Orqa FC 3030 F405",
      "# Confirm the installed firmware target and wiring against the exact FC revision before flashing.",
      "# Control: IRONghost Air Unit DS 5W integrated receiver; GHST protocol.",
      "# For Betaflight/iNav, Air Unit S connects to an FC UART TX pin (TX1 is shown in the Air Unit manual).",
      "# Video: Orqa Justice analog camera -> FC camera/OSD path -> integrated IRONghost 5.8GHz analog VTX.",
      "# Air Unit power must be direct VBAT. Do not use the FC 5V output as its supply.",
      "# GPS: use the FC 6-pin GPS/Magnetometer connector and verify the installed GPS pinout.",
      "# Motor layout: four motors, 5-inch props, props-out. Verify each motor direction with props removed.",
      "# ESC: 30x30 60A AM32 as stated in the aircraft manual. Apply only the matching ESC configuration.",
      "# This reference intentionally avoids executable CLI commands because UART resource indices and the exact firmware target must be verified on the installed FC."
    ].join("\\n");
  }
  function ports(c) {
    return [
      ["Air Unit serial", "GHST · S wire → FC UART TX for Betaflight/iNav"],
      ["Air Unit video", "GND / VID / VBAT / S on the 5-pin hybrid connection"],
      ["Air Unit T wire", "Not currently used (Air Unit manual)"],
      ["GPS / Magnetometer", "+5V · GND · SCL · SDA · TX3 · RX3"],
      ["ESC connector", "GND · VBAT · MOT1–MOT4 · TEL · CUR"],
      ["Camera connector", "Two switchable camera inputs · +5V / GND / VID"],
      ["Power", "Direct VBAT to Air Unit; FC 5V 2A BEC for supported peripherals"]
    ];
  }
  function edgetx(c) {
    return [["Controller", "Compatible IRONghost EW controller (aircraft reference)"], ["Receiver", "IRONghost Air Unit DS 5W integrated dual sub-GHz receiver"], ["Default bands", "915MHz primary + 433MHz secondary/shadow"], ["Protocol", "GHST"], ["Binding", "New aircraft enter binding mode on first power-up; allow approximately 30 seconds"], ["Safety", "Throttle low and arm switch disengaged before binding"]];
  }
  function goggles(c) {
    return [["Video format", "5.8GHz analog"], ["Transmitter", "IRONghost Air Unit DS 5W integrated analog VTX"], ["Receiver", "Compatible analog 5.8GHz FPV goggles"], ["Channel / power", "Set through the compatible controller menu"], ["Goggles model", "Not specified in the supplied manuals"]];
  }
  function ardupilot(c) {
    return [["Flight controller", "Orqa FC 3030 F405 · STM32F405"], ["Firmware note", "The aircraft manual lists ArduPilot as an option; confirm exact target/connector wiring"], ["Control receiver", "IRONghost GHST · check UART direction for firmware"], ["GPS", "Use dedicated GPS/Magnetometer connector"], ["Motor layout", "4 motors · props-out · verify motor mapping with props removed"]];
  }
  function checks(c) {
    return [
      "Remove propellers for every bench test and first-power inspection.",
      "Check the P50B 4S1P battery, XT60 connector, strap security and polarity.",
      "Verify the Orqa FC 3030 F405 / 60A AM32 ESC JST-GH connection is fully seated.",
      "Confirm Air Unit direct-VBAT wiring; never power it from the FC 5V BEC.",
      "Fit the correct antennas before powering the IRONghost Air Unit DS 5W.",
      "Ensure airflow when testing the 5.8GHz transmitter; avoid extended high-power bench operation.",
      "Bind with the compatible EW controller, keep throttle low and arm switch disengaged during binding.",
      "Verify GHST control, failsafe, GPS reception and camera video before flight.",
      "Confirm 5144 / 5144R props-out rotation and motor order before fitting propellers.",
      "Keep payload centre of gravity near the aircraft centre and do not exceed the 1kg recommended payload."
    ];
  }
  function swDiff(a, b) { return ["This RUDRA MR1- 5 classroom is configured for IRONghost EW control and 5.8GHz analog video; alternate legacy variants are disabled."]; }
  function cliHTML(c) { return `<pre class="cli">${esc2(betaflight(c))}</pre>`; }
  function tableHTML(rows, h2 = ["Setting", "Value"]) {
    return `<table class="gt"><tr><th>${h2[0]}</th><th>${h2[1]}</th></tr>${rows.map((r) => `<tr><td><b>${esc2(r[0])}</b></td><td>${esc2(r[1])}</td></tr>`).join("")}</table>`;
  }

