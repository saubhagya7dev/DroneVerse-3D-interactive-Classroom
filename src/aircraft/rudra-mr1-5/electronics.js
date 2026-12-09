  // src/elec.js
  var PPM = () => QUAL.hi ? 52 : 32;
  function qfpPads(P, u, v, w, d, n, pitch) {
    const span = (n - 1) * pitch;
    for (let k = 0; k < n; k++) {
      const t = -span / 2 + k * pitch;
      P.pad(u + t, v - d / 2 - 0.75, pitch * 0.55, 1.1);
      P.pad(u + t, v + d / 2 + 0.75, pitch * 0.55, 1.1);
      P.pad(u - w / 2 - 0.75, v + t, 1.1, pitch * 0.55);
      P.pad(u + w / 2 + 0.75, v + t, 1.1, pitch * 0.55);
    }
  }
  function sidePads(P, u, v, w, d, n, pitch) {
    const span = (n - 1) * pitch;
    for (let k = 0; k < n; k++) {
      const t = -span / 2 + k * pitch;
      P.pad(u - w / 2 - 0.7, v + t, 1.2, pitch * 0.5);
      P.pad(u + w / 2 + 0.7, v + t, 1.2, pitch * 0.5);
    }
  }
  function inductor(code, s = 4) {
    const n = N("ind");
    n.add(N("indBody", G2.rbox(s, 2.1, s, 0.5, 2), M({ color: hex("#2b2c2e"), rough: 0.75 })));
    n.children[0].pos = [0, 1.05, 0];
    const dc = decal(s * 0.85, s * 0.85, chipMark(s * 0.85, s * 0.85, [{ t: code, s: 1, w: 700 }], { ppm: 60, dot: null, color: "rgba(230,230,230,0.9)" }));
    dc.pos = [0, 2.106, 0];
    n.add(dc);
    return n;
  }
  var sot = (name, pins, mark) => ic(name, 1.6, 2.9, 1, { type: "sot", pitch: 0.95, nz: pins > 3 ? 3 : 2, leadL: 0.7, mark, lh: 0.7, dot: mark ? void 0 : false });
  function shConn(pins, color) {
    const w = pins - 1 + 3;
    const n = N("sh" + pins);
    const body = N("shBody", G2.rbox(w, 2.9, 4.25, 0.2, 1), color || MAT.connBeige);
    body.pos = [0, 1.45, 0];
    n.add(body);
    const cav = N("shCav", G2.box(w - 1.2, 0.2, 3.2), MAT.plasticDark);
    cav.pos = [0, 2.92, -0.2];
    n.add(cav);
    const pb = new Batch();
    for (let k = 0; k < pins; k++) pb.add(MAT.gold, cg("shpin", () => G2.box(0.3, 2.2, 0.3)), [-(pins - 1) / 2 + k, 1.9, -0.2]);
    for (const nd of pb.nodes()) n.add(nd);
    return n;
  }
  function led0603(col) {
    const n = N("led");
    const b = N("ledBody", G2.box(1.6, 0.55, 0.8), MAT.ledOff);
    b.pos = [0, 0.275, 0];
    n.add(b);
    const top = N("ledTop", G2.box(1, 0.06, 0.65), M({ color: hex(col), emis: hex(col).map((x) => x * 0.6), rough: 0.3 }));
    top.pos = [0, 0.58, 0];
    n.add(top);
    n.ud.top = top;
    return n;
  }
  function diode(name, L, Wd, h2, band = true) {
    const n = N(name);
    const b = N(name + "B", G2.rbox(L, h2, Wd, 0.12, 1), MAT.ic);
    b.pos = [0, h2 / 2, 0];
    n.add(b);
    if (band) {
      const k = N("band", G2.box(L * 0.14, 0.02, Wd * 0.96), M({ color: hex("#c9c9c9"), rough: 0.5 }));
      k.pos = [-L * 0.36, h2 + 0.01, 0];
      n.add(k);
    }
    const eb = new Batch();
    for (const s of [-1, 1]) eb.add(MAT.tin, cg("dl" + L, () => G2.box(0.6, 0.25, Wd * 0.6)), [s * (L / 2 + 0.15), 0.12, 0]);
    for (const x of eb.nodes()) n.add(x);
    return n;
  }
  var Placer = class {
    constructor(root, P, W, H, y0, bottom = false) {
      this.root = root;
      this.P = P;
      this.W = W;
      this.H = H;
      this.y0 = y0;
      this.bot = bottom;
      this.b = new Batch();
      this.list = [];
    }
    X(u) {
      return u - this.W / 2;
    }
    Z(v) {
      return this.bot ? -(v - this.H / 2) : v - this.H / 2;
    }
    pu(u) {
      return this.bot ? this.W - u : u;
    }
    smd(des, kind, code, u, v, rot, val, fn, grp) {
      const [L, Wd, Hh] = SMD[code];
      const pu = this.pu(u);
      if (rot) {
        this.P.pad(pu, v - L * 0.42, Wd * 1.1, L * 0.3);
        this.P.pad(pu, v + L * 0.42, Wd * 1.1, L * 0.3);
      } else {
        this.P.pad(pu - L * 0.42, v, L * 0.3, Wd * 1.1);
        this.P.pad(pu + L * 0.42, v, L * 0.3, Wd * 1.1);
      }
      addSMD(this.b, kind, code, this.X(u), this.Z(v), this.y0, rot ? Math.PI / 2 : 0);
      this.list.push({ des, val, fn, u, v, h: Hh, grp, code, bot: this.bot });
    }
    node(des, n, u, v, rot, h2, val, fn, grp) {
      n.pos = [this.X(u), this.y0, this.Z(v)];
      n.rot = [0, rot || 0, 0];
      this.root.add(n);
      this.list.push({ des, val, fn, u, v, h: h2, grp, bot: this.bot });
      return n;
    }
    finish(name) {
      for (const nd of this.b.nodes(name)) this.root.add(nd);
    }
  };
  function microPoints(board2, list, prefix, parentKey, t, sysDef) {
    for (const c of list) {
      const y = c.bot ? -(c.h + 0.35) : t + c.h + 0.35;
      point(board2, [c.u - board2.ud.W / 2, y, c.v - board2.ud.H / 2], { key: prefix + "." + c.des, name: c.des + " \xB7 " + c.val, parentKey, micro: true, flipOnly: !!c.bot, short: c.fn, lines: [c.fn, (c.code ? c.code + " package" : "Package as shown") + (c.grp ? " \xB7 part of: " + c.grp : "")], sys: sysDef });
    }
  }
  function buildFC() {
    const W = 41.6, H = 39.4, t = 1.6;
    const holes = [[5.55, 4.45], [36.05, 4.45], [5.55, 34.95], [36.05, 34.95]];
    const P = new PCBPainter(W, H, PPM(), { mask: "#0c0e11", seed: 5 });
    P.randomTraces(140, [2, 2, W - 2, H - 2]);
    for (let k = 0; k < 70; k++) P.via(2.5 + P.R() * (W - 5), 2.5 + P.R() * (H - 5), 0.4);
    for (const [u, v] of holes) P.ring(u, v, 6, 4);
    const front = ["GND", "VBAT", "MOT1", "MOT2", "MOT3", "MOT4", "TEL", "CUR"];
    front.forEach((s, i) => {
      const u = 10.2 + i * 2.95;
      P.pad(u, 1.9, 2.1, 2.6);
      P.silk(s, u, 4.05, 0.92);
    });
    const rear = ["VBAT", "TX1", "GND", "GPIO2", "GPIO3", "GPIO4", "GPIO1"];
    rear.forEach((s, i) => {
      const u = 10.2 + i * 2.95;
      P.pad(u, 37.7, 2.1, 2.6);
      P.silk(s, u, 35.65, s.length > 2 ? 0.72 : 0.9);
    });
    ["BZ+", "BZ-", "LED"].forEach((s, i) => {
      const v = 8.7 + i * 2.6;
      P.pad(1.75, v, 2.5, 1.9);
      P.silk(s, 4.5, v, 0.8);
    });
    const leftB = ["+5V", "GND", "SCL", "SDA", "TX3", "RX3"];
    leftB.forEach((s, i) => {
      const v = 25.6 + i * 2.35;
      P.pad(1.75, v, 2.5, 1.75);
      P.silk(s, 4.5, v, 0.75);
    });
    const right = ["+5V", "GND", "VID1", "+5V", "GND", "VID2", "+5V", "GND", "VID", "VBAT", "TX1", "RX1"];
    right.forEach((s, i) => {
      const v = 8.2 + i * 2;
      P.pad(39.85, v, 2.5, 1.55);
      P.silk(s, 37, v, s.length > 3 ? 0.55 : 0.66);
    });
    [[1.5, 1.6], [40.1, 1.6], [1.5, 37.8], [40.1, 37.8]].forEach(([u, v], i) => {
      P.pad(u, v, 1.4, 1.4, { round: true });
      P.silk("L" + (i + 1), u + (u < 20 ? 2 : -2), v + (v < 20 ? 1.6 : -1.6), 0.55);
    });
    P.silk("Orqa FC 3030 F405", 21.3, 27.35, 0.92, { w: 800 });
    P.silk("\u25B2", 21.5, 5.6, 1.4);
    P.silk("BOOT", 10.6, 17.8, 0.62);
    P.silk("VBAT", 10.6, 28.6, 0.6);
    P.silk("GPS / I2C", 16.1, 34.3, 0.6);
    P.silk("AIR UNIT", 28, 34.3, 0.6);
    P.silk("5V", 32.4, 14.55, 0.45);
    P.silk("LED", 34, 14.55, 0.45);
    P.silk("IMU", 7, 12.3, 0.5);
    P.silk("F405", 7, 13.6, 0.5);
    P.silkRect(21.5, 19.5, 13, 13, 0.1);
    P.silkCircle(15.4, 13.4, 0.35, true);
    qfpPads(P, 21.5, 19.5, 10, 10, 16, 0.5);
    sidePads(P, 32.6, 24.5, 4.4, 9.7, 14, 0.65);
    const PB = buildFCBottomPainter(W, H, holes);
    const brd = board("fcBoard", W, H, t, holes.map(([u, v]) => [u, v, 4]), P, PB);
    const fc = N("fc");
    fc.add(brd);
    fc.ud.W = W;
    fc.ud.H = H;
    const y0 = t;
    const C2 = new Placer(fc, P, W, H, y0);
    const mcu = C2.node("U1", ic("MCU", 10, 10, 1.4, { type: "qfp", pitch: 0.5, nx: 16, nz: 16, mark: [{ t: "STM32F405", s: 0.8, w: 700 }, { t: "RGT6", s: 0.8, w: 700 }, { t: "GH24V 93", s: 0.6 }, { t: "CHN 409", s: 0.6 }], lh: 1.7 }), 21.5, 19.5, 0, 1.55, "STM32F405", "Main flight-control MCU; further detail not specified", "MCU");
    const gyro = C2.node("U2", ic("ICM42688P", 2.5, 3, 0.91, { type: "lga", nside: 4, mark: [{ t: "42688-P", s: 0.62 }, { t: "TDK", s: 0.55 }], ppm: 90 }), 21.5, 8.6, 0, 0.95, "ICM-42688-P", "IMU \u2013 3-axis gyro + accelerometer (SPI1)", "Gyro");
    const baro = C2.node("U4", ic("BARO", 2, 2.5, 1, { type: "lga", nside: 3, lid: true }), 30.5, 9.2, 0, 1.1, "Barometric altimeter", "Onboard pressure sensor; exact component model not specified", "Baro");
    const osd = C2.node("U5", ic("OSD", 4.4, 9.7, 1.1, { type: "tssop", pitch: 0.65, nz: 14, leadL: 0.8, mark: [{ t: "OSD", s: 0.55, w: 700 }], lh: 1.4 }), 32.6, 24.5, 0, 1.2, "Standard OSD", "Onboard OSD implementation not specified", "OSD");
    const ble = C2.node("U6", ic("FLASH", 4, 4, 0.85, { type: "qfn", nside: 6, mark: false, dot: true, ppm: 70 }), 12, 10.5, 0, 0.9, "16MByte serial flash", "Onboard serial flash storage", "Serial flash / status");
    C2.node("ANT1", N("chipAnt", G2.rbox(3.2, 1, 1.6, 0.15, 1), MAT.white), 12.6, 5.6, 0, 1, "Signal trace", "Illustrative PCB feature", "Serial flash / status").pos[1] += 0.5;
    C2.node("Y2", N("xtal32", G2.rbox(2, 0.6, 1.6, 0.12, 1), MAT.steel), 16.2, 12, 0, 0.6, "Reference component", "Illustrative PCB feature; component details not published", "Serial flash / status").pos[1] += 0.3;
    const usb = N("usbc");
    {
      const shell = N("usbShell", G2.rbox(7.35, 3.26, 8.94, 1.55, 3), MAT.steel);
      shell.pos = [0, 1.63, 0];
      usb.add(shell);
      const mouth = N("usbMouth", G2.rbox(0.4, 2.4, 8.1, 1.1, 2), MAT.plasticBlack);
      mouth.pos = [-3.5, 1.63, 0];
      usb.add(mouth);
      const tg = N("usbTongue", G2.box(2.4, 0.7, 6.6), MAT.plasticDark);
      tg.pos = [-2.4, 1.63, 0];
      usb.add(tg);
    }
    C2.node("J1", usb, 3.1, 19.7, 0, 3.3, "USB-C receptacle", "Configurator / DFU flashing / 5 V bench power", "USB");
    const btn = N("boot");
    {
      const f = N("btnFrame", G2.rbox(3, 1.4, 2, 0.2, 1), MAT.steel);
      f.pos = [0, 0.7, 0];
      btn.add(f);
      const k = N("btnKey", G2.cyl(0.55, 0.6, 12), MAT.plasticBlack);
      k.pos = [0, 1.6, 0];
      btn.add(k);
    }
    C2.node("SW1", btn, 10.6, 16, 0, 1.9, "BOOT tact switch", "Holds BOOT0 high \u2192 STM32 DFU mode", "Boot");
    C2.node("U3", sot("LDO33", 5), 10.1, 22.8, Math.PI / 2, 1.1, "3.3 V LDO", "Main 3V3 rail \u2013 MCU, SD, sensors", "3V3 LDO");
    C2.node("U7", sot("LDOgyro", 5), 16.6, 8.2, 0, 1.1, "Power component", "Illustrative board-level component; rail details not supplied", "Gyro");
    const xt8 = C2.node("Y1", N("xtal8", G2.rbox(3.2, 0.8, 2.5, 0.2, 1), MAT.steel), 29.8, 16, 0, 1.2, "8.000 MHz crystal", "MCU HSE clock (PLL \u2192 168 MHz)", "MCU clock");
    xt8.pos[1] += 0.4;
    {
      const dc = decal(2.8, 2, chipMark(2.8, 2, [{ t: "CLK", s: 0.8, w: 700 }], { ppm: 80, dot: null, color: "rgba(60,60,60,0.9)" }));
      dc.pos = [29.8 - W / 2, y0 + 0.81, 16 - H / 2];
      fc.add(dc);
    }
    const xt27 = C2.node("Y3", N("xtal27", G2.rbox(3.2, 0.8, 2.5, 0.2, 1), MAT.steel), 34.3, 16.4, 0, 1.2, "Clock component", "Illustrative component; exact type and frequency not published", "OSD");
    xt27.pos[1] += 0.4;
    {
      const dc = decal(2.8, 2, chipMark(2.8, 2, [{ t: "CLK", s: 0.72, w: 700 }], { ppm: 80, dot: null, color: "rgba(60,60,60,0.9)" }));
      dc.pos = [34.3 - W / 2, y0 + 0.81, 16.4 - H / 2];
      fc.add(dc);
    }
    C2.node("L1", inductor("4R7"), 17.5, 30.3, 0, 2.1, "4.7 \xB5H shielded inductor", "Illustrative power component", "Power circuitry · unspecified");
    C2.node("L2", inductor("100"), 24.6, 30.3, 0, 2.1, "10 \xB5H shielded inductor", "Illustrative power component; exact specification not published", "5V BEC");
    C2.node("U8", sot("BUCK9", 6), 13.4, 30.4, 0, 1.1, "Power regulation component", "Board power circuitry; exact regulator and rail not identified", "Power circuitry");
    C2.node("U9", sot("BUCK5", 6), 28.8, 30.4, 0, 1.1, "5V BEC", "5V 2A regulated output", "5V BEC");
    C2.node("U10", sot("ESD", 6), 7.5, 18.6, 0, 1.1, "USB ESD protection array", "Clamps static on D+/D\u2212/VBUS", "USB");
    C2.node("Q1", sot("Qbz", 3), 6.8, 9.6, 0, 1.1, "N-MOSFET", "Switches BZ\u2212 to ground (buzzer driver)", "Buzzer driver");
    C2.node("Q2", sot("Qpinio", 3), 21.05, 30.3, 0, 1.1, "P-MOSFET", "PINIO switch \u2013 turns the 9 V VTX rail on/off (USER1)", "VTX power switch");
    C2.node("D1", diode("D1", 2.7, 1.6, 1.1), 7.6, 25.5, 0, 1.1, "Schottky diode", "Stops the 5 V BEC back-feeding the USB host", "USB");
    const leds = [];
    ["#ff2a2a", "#ffb000", "#ffe600", "#22ff55"].forEach((c, i) => {
      leds.push(C2.node("LED" + (i + 4), led0603(c), 8.6 + i * 1.35, 27.4, Math.PI / 2, 0.6, ["Red", "Amber", "Yellow", "Green"][i] + " LED 0603", "Status indicator", "Battery level LEDs"));
    });
    const stat = C2.node("LED2", led0603("#2a7bff"), 8.6, 13.6, 0, 0.6, "Blue LED", "FC status (firmware)", "Status LEDs");
    const btl = C2.node("LED3", led0603("#25e05a"), 8.6, 12.3, 0, 0.6, "Green LED", "FC status indication", "Status LEDs");
    const pwr = C2.node("LED1", led0603("#ff3030"), 32.4, 13.4, 0, 0.6, "Red LED", "Power present", "Status LEDs");
    const ledm = C2.node("LED8", led0603("#ff8a1a"), 33.9, 13.4, 0, 0.6, "Orange LED", "LED-strip mode (SB_LED)", "Status LEDs");
    const S3 = (des, kind, code, u, v, rot, val, fn, grp) => C2.smd(des, kind, code, u, v, rot, val, fn, grp);
    S3("C1", "cap", "0402", 13.4, 14, 1, "100 nF", "MCU VDD decoupling (pin 19)", "MCU decoupling");
    S3("C2", "cap", "0402", 13.4, 17, 1, "100 nF", "MCU VDD decoupling (pin 32)", "MCU decoupling");
    S3("C3", "cap", "0402", 13.4, 20, 1, "4.7 \xB5F", "MCU bulk VDD capacitor", "MCU decoupling");
    S3("C4", "cap", "0402", 13.4, 23, 1, "100 nF", "MCU VDD decoupling (pin 48)", "MCU decoupling");
    S3("C5", "cap", "0402", 19, 11.6, 0, "100 nF", "MCU VDD decoupling (pin 64)", "MCU decoupling");
    S3("C6", "cap", "0402", 24, 11.6, 0, "2.2 \xB5F", "VCAP1 \u2013 internal 1.2 V core regulator", "MCU decoupling");
    S3("C7", "cap", "0402", 26.5, 11.6, 0, "2.2 \xB5F", "VCAP2 \u2013 internal 1.2 V core regulator", "MCU decoupling");
    S3("C8", "cap", "0402", 28.8, 19, 1, "100 nF", "VDDA (analog supply, ADC) decoupling", "MCU decoupling");
    S3("C9", "cap", "0402", 28.8, 21.6, 1, "1 \xB5F", "VDDA bulk", "MCU decoupling");
    S3("C10", "cap", "0402", 29, 14, 0, "20 pF", "8 MHz crystal load capacitor", "MCU clock");
    S3("C11", "cap", "0402", 30.6, 14, 0, "20 pF", "8 MHz crystal load capacitor", "MCU clock");
    S3("R1", "res", "0402", 12.2, 18.9, 0, "10 k\u03A9", "BOOT0 pull-down (normal boot)", "Boot");
    S3("C12", "cap", "0402", 13.4, 25.6, 1, "100 nF", "NRST filter (clean reset)", "MCU decoupling");
    S3("C13", "cap", "0402", 19.4, 8.6, 1, "100 nF", "Gyro VDD decoupling", "Gyro");
    S3("C14", "cap", "0402", 23.6, 8.6, 1, "100 nF", "Gyro VDDIO decoupling", "Gyro");
    S3("C15", "cap", "0402", 16.6, 5.4, 0, "1 \xB5F", "Gyro LDO input", "Gyro");
    S3("C16", "cap", "0402", 16.6, 10.6, 0, "1 \xB5F", "Gyro LDO output", "Gyro");
    S3("C17", "cap", "0402", 30.5, 7, 0, "100 nF", "Baro decoupling", "Baro");
    S3("R2", "res", "0402", 33, 8.4, 0, "4.7 k\u03A9", "I2C SCL pull-up", "Baro");
    S3("R3", "res", "0402", 33, 9.8, 0, "4.7 k\u03A9", "I2C SDA pull-up", "Baro");
    S3("C18", "cap", "0402", 31.2, 30.6, 1, "100 nF", "OSD DVDD decoupling", "OSD");
    S3("C19", "cap", "0402", 32.4, 30.6, 1, "100 nF", "OSD AVDD decoupling", "OSD");
    S3("C20", "cap", "0402", 33.6, 30.6, 1, "100 nF", "OSD PVDD decoupling", "OSD");
    S3("R5", "res", "0402", 7.3, 21.6, 1, "5.1 k\u03A9", "USB-C CC1 pull-down (identifies as a device)", "USB");
    S3("R6", "res", "0402", 7.3, 23.4, 1, "5.1 k\u03A9", "USB-C CC2 pull-down", "USB");
    S3("C22", "cap", "0402", 14.8, 11.4, 1, "100 nF", "Illustrative passive component; function not published", "Serial flash / status");
    S3("L3", "res", "0402", 15.3, 6, 0, "2.2 nH", "Illustrative passive component; function not published", "Serial flash / status");
    S3("C23", "cap", "0402", 9.4, 7, 0, "1.0 pF", "Illustrative passive component; function not published", "Serial flash / status");
    S3("C24", "cap", "0402", 8.9, 9.6, 1, "1 \xB5F", "Illustrative passive component; function not published", "Serial flash / status");
    S3("C25", "cap", "1206", 14, 33.9, 0, "10 \xB5F 35 V", "Illustrative passive component; value/function not published", "Power circuitry · unspecified");
    S3("C26", "cap", "1206", 17.4, 33.9, 0, "22 \xB5F 16 V", "Illustrative passive component; value/function not published", "Power circuitry · unspecified");
    S3("C27", "cap", "1206", 20.8, 33.9, 0, "22 \xB5F 10 V", "5 V output capacitor", "5V BEC");
    S3("C28", "cap", "0402", 14.2, 27.9, 0, "100 nF", "Illustrative passive component; value/function not published", "Power circuitry · unspecified");
    S3("R7", "res", "0402", 12.8, 32.4, 0, "100 k\u03A9", "Illustrative passive component; value/function not published", "Power circuitry · unspecified");
    S3("R8", "res", "0402", 14.4, 32.4, 0, "10 k\u03A9", "Illustrative passive component; value/function not published", "Power circuitry · unspecified");
    S3("C29", "cap", "0402", 27.9, 28.3, 0, "100 nF", "5 V buck bootstrap capacitor", "5V BEC");
    S3("C30", "cap", "0805", 31.6, 33.4, 0, "10 \xB5F 35 V", "5 V buck input capacitor", "5V BEC");
    S3("R9", "res", "0402", 27, 33.2, 0, "52.3 k\u03A9", "5 V feedback divider (top)", "5V BEC");
    S3("R10", "res", "0402", 28.6, 33.2, 0, "10 k\u03A9", "5 V feedback divider (bottom)", "5V BEC");
    S3("C31", "cap", "0402", 10.4, 20.5, 0, "1 \xB5F", "Illustrative passive component; function not published", "3V3 LDO");
    S3("C32", "cap", "0402", 10.6, 24.9, 0, "2.2 \xB5F", "Illustrative passive component; function not published", "3V3 LDO");
    S3("R11", "res", "0402", 9.2, 31.6, 0, "10 k\u03A9", "VBAT divider top (battery voltage sense)", "VBAT sense");
    S3("R12", "res", "0402", 9.2, 32.8, 0, "1 k\u03A9", "VBAT divider bottom \u2192 ADC (scale 110)", "VBAT sense");
    S3("C33", "cap", "0402", 10.6, 32.2, 1, "100 nF", "VBAT ADC filter", "VBAT sense");
    S3("R14", "res", "0402", 6.4, 12.6, 1, "1 k\u03A9", "Buzzer MOSFET gate resistor", "Buzzer driver");
    for (let i = 0; i < 4; i++) S3("R" + (15 + i), "res", "0402", 7.4 + i * 1.2, 29.7, 1, "1 k\u03A9", "Series resistor for battery-level LED" + (i + 4), "Battery level LEDs");
    S3("R21", "res", "0402", 32.4, 12.1, 0, "1 k\u03A9", "Series resistor \u2013 power LED", "Status LEDs");
    S3("R22", "res", "0402", 33.9, 12.1, 0, "1 k\u03A9", "Series resistor \u2013 LED-mode LED", "Status LEDs");
    S3("R23", "res", "0402", 21, 32.6, 0, "10 k\u03A9", "PINIO P-MOSFET gate pull-up (VTX on by default)", "VTX power switch");
    C2.finish("fcPassives");
    fc.ud = Object.assign(fc.ud, { W, H, t, leds, stat, pwr, mcu });
    const padL = (u, v) => [u - W / 2, t + 0.05, v - H / 2];
    fc.ud.pads = {};
    front.forEach((s, i) => {
      fc.ud.pads["F_" + i] = padL(10.2 + i * 2.95, 1.9);
    });
    rear.forEach((s, i) => {
      fc.ud.pads["B_" + i] = padL(10.2 + i * 2.95, 37.7);
    });
    ["BZ+", "BZ-", "LED"].forEach((s, i) => {
      fc.ud.pads[s] = padL(1.75, 8.7 + i * 2.6);
    });
    leftB.forEach((s, i) => {
      fc.ud.pads["L_" + s] = padL(1.75, 25.6 + i * 2.35);
    });
    const rightPadCounts = {};
    right.forEach((s, i) => {
      const base = "R_" + s;
      const count = (rightPadCounts[base] || 0) + 1;
      rightPadCounts[base] = count;
      fc.ud.pads[count === 1 ? base : base + "_" + count] = padL(39.85, 8.2 + i * 2);
    });
    fc.ud.pads["5V"] = fc.ud.pads["L_+5V"];
    fc.ud.pads.G = fc.ud.pads["L_GND"];
    fc.ud.pads.SCL = fc.ud.pads["L_SCL"];
    fc.ud.pads.SDA = fc.ud.pads["L_SDA"];
    fc.ud.pads.TX3 = fc.ud.pads["L_TX3"];
    fc.ud.pads.RX3 = fc.ud.pads["L_RX3"];
    fc.ud.pads.TX1 = fc.ud.pads.R_TX1;
    fc.ud.pads.RX1 = fc.ud.pads.R_RX1;
    fc.ud.pads.R_VBAT = fc.ud.pads.R_VBAT;
    fc.ud.pads.R_GND = fc.ud.pads.R_GND;
    fc.ud.pads.R_VID = fc.ud.pads.R_VID;
    fc.ud.pads.B_TX1 = fc.ud.pads.B_1;
    fc.ud.dji = [10.5 - W / 2, -0.2, 33.6 - H / 2];
    fc.ud.esc8 = [20.8 - W / 2, -0.2, 6.2 - H / 2];
    fc.ud.painter = P;
    const botList = addFCBottom(fc, PB);
    fc.ud.comps = [...C2.list, ...botList];
    const L = (u, v, y = 1.2) => [u - W / 2, t + y, v - H / 2];
    const pp = (key, name, anchor, short, lines, extra = {}) => point(fc, anchor, Object.assign({ key: "fc." + key, name, parentKey: "fc", short, lines, sys: ["control"] }, extra));
    pp("mcu", "U1 · STM32F405 processor", L(21.5, 19.5, 1.5), "STM32F405 flight-control MCU", ["The FC manual specifies an STM32F405 processor.", "The FC manual lists Betaflight and iNav support; the aircraft manual also lists ArduPilot as an option.", "Exact package suffix and clock configuration are not supplied."]);
    pp("dec", "Passive components · illustrative layout", L(13.4, 18.5, 0.8), "Values and reference designators not published", ["The supplied FC manual does not publish a component-level bill of materials or internal passive-component values.", "Component shapes and positions in this 3D view are illustrative only; do not use them for board repair."]);
    pp("gyro", "U2 · ICM-42688 IMU", L(21.5, 8.6, 1), "ICM-42688 inertial measurement unit", ["The FC manual specifies an ICM-42688 IMU.", "The manual does not publish additional sensor range, package or bus-rate detail in its specifications list."]);
    pp("baro", "Onboard barometric altimeter", L(30.5, 9.2, 1.1), "FC feature listed in manual", ["The FC manual confirms an onboard barometric altimeter.", "Sensor manufacturer, exact part number and circuit implementation are not specified."]);
    pp("osd", "U5 · Standard OSD", L(32.6, 24.5, 1.2), "Standard OSD; controller details not specified", ["Overlays text on an analog camera feed (CAM pad \u2192 VTX pad)", "The FC manual lists standard OSD; detailed implementation is not specified.", "TSSOP-28, 0.65 mm pitch \xB7 C18\u2013C20 decoupling"]);
    pp("ble", "U6 · Serial flash memory", L(12, 10.5, 1), "16MByte onboard memory", ["The FC manual specifies 16MByte serial flash memory.", "The exact flash-chip part number and detailed memory-bus layout are not identified."]);
    pp("usb", "J1 · USB-C connector", L(3.1, 19.7, 1.8), "USB-C · connector details not otherwise specified", ["USB-C is listed in the FC manual.", "The supplied manual does not document the protection components, CC resistors or exact USB power behaviour."]);
    pp("boot", "SW1 \xB7 BOOT button", L(10.6, 16, 1.6), "DFU entry \xB7 LED mode", ["Hold while powering on \u2192 STM32 DFU mode (R1 normally keeps BOOT0 low)", "In standby: short press cycles LED modes; hold \u22483 s toggles BF_LED / SB_LED"]);
    pp("leds", "Status indicators · illustrative", L(20, 13, 0.8), "Exact LED colours and functions not specified", ["Small indicator components are shown for visual context only.", "The supplied FC manual does not provide an LED colour/function table."]);
    pp("xtal", "Clock circuitry · illustrative", L(29.8, 16, 1), "Clock component details not published", ["The FC manual does not specify the crystal, clock frequency or PLL settings."]);
    pp("bec9", "Power regulation · details not published", L(15.4, 30.3, 2), "Only the 5V 2A BEC is specified in the FC manual", ["The supplied FC manual specifies a 5V 2A BEC output.", "It does not identify a dedicated 9V rail or the individual regulator components.", "This visual component is illustrative and is not a 9V power source."]);
    pp("bec5", "U9 + L2 \xB7 5 V BEC", L(26.7, 30.3, 2), "5 V 2 A BEC · FC manual specification", ["5V regulated rail for supported FC peripherals; total BEC rating is 2A.", '"4R7" = 4.7 \xB5H, "100" = 10 \xB5H inductor codes']);
    pp("ldo", "U3 \xB7 3.3 V LDO", L(10.1, 22.8, 1.1), "3V3 500 mA \xB7 C31/C32", ["Linear regulator for MCU, SD card and sensors", "Separate low-noise LDO U7 feeds the gyro"]);
    pp("vbat", "Voltage & current sensing", L(9.6, 32.2, 0.8), "FC calibration starting values · voltage 112 · current 108 / offset 0", ["The FC manual gives Betaflight voltage-sensor settings: scale 112, divider 1 and multiplier 12.", "For current sensing, the manual gives scale 108 and offset 0 as starting values.", "The exact divider-resistor values and filter-component design are not published."]);
    pp("buz", "Onboard AC beeper", L(6.8, 10.4, 1), "FC feature listed in manual", ["The FC manual specifies an onboard AC beeper.", "The circuit implementation and external buzzer pinout are not specified in the supplied manual."]);
    pp("batlv", "Board indicators · illustrative", L(10.6, 27.4, 0.8), "Indicator circuit details not published", ["The supplied FC manual does not document a four-level battery indicator.", "These visual elements are not functional battery-state indicators."]);
    pp("padsF", "ESC · 8-pin JST-GH connector", L(19, 1.9, 0.3), "GND · VBAT · MOT1–MOT4 · TEL · CUR", ["Pin 1 GND, pin 2 VBAT, pins 3–6 MOT1–MOT4, pin 7 ESC telemetry, pin 8 current sense.", "The FC manual notes that ESC telemetry is not typically used when using Bidirectional DShot."], { sys: ["control", "motors", "power"] });
    pp("padsB", "GPS / Magnetometer · 6-pin JST-GH", L(19, 37.7, 0.3), "+5V · GND · SCL · SDA · TX3 · RX3", ["The FC manual identifies a dedicated GPS/Magnetometer connector.", "Confirm the installed GPS module's own connector orientation and pin labels before connection."], { sys: ["control", "nav"] });
    pp("padsR", "SiK radio · 4-pin JST-GH", L(39.8, 19.2, 0.3), "+5V · TX6 · RX6 · GND", ["The FC manual identifies this interface for a two-way telemetry modem.", "The connector is specified as +5V, UART6 TX, UART6 RX and GND."]);
    pp("padsL", "Payload / MFC · 7-pin JST-GH", L(1.8, 19, 0.3), "VBAT · TX1 · GND · GPIO2 · GPIO3 · GPIO4 · GPIO1", ["The MFC is a general-purpose I/O connector with a duplicated TX1 line and four GPIOs.", "The FC manual notes that firmware changes are required to configure GPIOs as motor outputs.", "Do not assume a servo output or accessory-specific function without checking the installed firmware and wiring."]);
    pp("sd", "16MByte serial flash memory", [0, -1.2, 1.5], "Onboard serial flash", ["16MByte serial flash memory is specified in the FC manual.", "The exact chip model is not identified."], { flipOnly: true });
    pp("dji", "6-pin JST-GH VTX connector", [fc.ud.dji[0], -1.6, fc.ud.dji[2]], "+5V · GND · VID · VBAT · TX1 · RX1", ["The FC manual identifies this as a six-pin JST-GH VTX / serial-receiver connector.", "For the 5W Air Unit hybrid cable, FC +5V is not connected; GND, VID, VBAT and TX1 are used. RX1 is not used by the default Betaflight/iNav connection."], { flipOnly: true, sys: ["control", "video"] });
    pp("esc8", "ESC 8-pin connector (bottom)", [fc.ud.esc8[0], -1.6, fc.ud.esc8[2]], "G \xB7 BAT \xB7 M1 \xB7 M2 \xB7 M3 \xB7 M4 \xB7 CUR \xB7 TEL", ["8-pin JST-GH cable to the 4-in-1 ESC", "GND, VBAT, four motor outputs, telemetry and current sense"], { flipOnly: true, sys: ["control", "motors"] });
    microPoints(fc, fc.ud.comps, "fc", "fc", t, ["control"]);
    return fc;
  }
  function buildFCBottomPainter(W, H, holes) {
    const P = new PCBPainter(W, H, QUAL.hi ? 36 : 18, { mask: "#0c0e11", seed: 8 });
    P.randomTraces(110);
    for (const [u, v] of holes) P.ring(W - u, v, 6, 4);
    P.silkRect(W / 2, 21, 14.6, 15.6, 0.12);
    P.silk("16MB FLASH", W / 2, 30.4, 0.9);
    P.silk("VTX / RX", W - 10.5, 30.6, 0.9);
    ["+5V", "GND", "VID", "VBAT", "TX1", "RX1"].forEach((s, i) => P.silk(s, W - 10.5 - 2.5 + i, 36.6, 0.35));
    P.silk("ESC", W - 20.8, 9.4, 0.9);
    ["GND", "VBAT", "M1", "M2", "M3", "M4", "TEL", "CUR"].forEach((s, i) => P.silk(s, W - 20.8 - 3.5 + i, 2.6, 0.32));
    P.silk("ORQA FC 3030 F405", W / 2, 37.6, 0.8);
    ["G", "BAT", "M1", "M2", "M3", "M4", "CUR", "TEL"].forEach((s, i) => {
      const bx = W - 20.8 - 9.5 + i * 2.7;
      P.pad(bx, 4.6, 1.6, 1.4);
      P.silk(s, bx, 6.2, 0.42);
    });
    for (let k = 0; k < 36; k++) P.via(3 + P.R() * (W - 6), 3 + P.R() * (H - 6), 0.4);
    return P;
  }
  function addFCBottom(fc, PB) {
    const { W, H } = fc.ud;
    const bot = N("fcBottom");
    bot.rot = [Math.PI, 0, 0];
    fc.add(bot);
    const C2 = new Placer(bot, PB, W, H, 0, true);
    const sd = N("serialFlash");
    {
      const s = N("sd", G2.rbox(14, 1.85, 15.2, 0.3, 1), MAT.steel);
      s.pos = [0, 0.95, 0];
      sd.add(s);
      const l = decal(9, 4, label(360, 160, [{ t: "FLASH", s: 70, w: 700, c: "rgba(70,70,70,0.9)" }]));
      l.pos = [0, 1.88, 0];
      sd.add(l);
      const card = N("16MB FLASH", G2.rbox(11, 0.75, 4.2, 0.3, 1), MAT.plasticBlack);
      card.pos = [0, 0.95, -9.4];
      sd.add(card);
      const cl = decal(9, 3.4, label(360, 136, [{ t: "16MB SERIAL FLASH", s: 52, w: 700, c: "#d33" }]));
      cl.pos = [0, 1.33, -9.4];
      sd.add(cl);
    }
    C2.node("J4", sd, W / 2, 21, 0, 1.9, "16MByte serial flash memory", "Onboard non-removable serial flash storage; not a microSD socket", "Serial flash");
    const dji = jstGH(6);
    C2.node("J3", dji, fc.ud.dji[0] + W / 2, fc.ud.dji[2] + H / 2, Math.PI, 2.9, "JST-GH 6-pin", "FC VTX / serial receiver connector", "Connectors");
    const e8 = jstGH(8);
    C2.node("J2", e8, fc.ud.esc8[0] + W / 2, fc.ud.esc8[2] + H / 2, 0, 2.9, "JST-GH 8-pin", "ESC interface: GND, VBAT, MOT1–MOT4, TEL, CUR", "Connectors");
    C2.node("D2", diode("tvs", 4.3, 2.6, 2.1), 32.6, 27.4, 0, 2.1, "TVS diode (SMB)", "Clamps battery-input spikes before the BECs", "Input protection");
    C2.node("U11", sot("INV", 5), 33.4, 12.6, 0, 1.1, "Single inverter", "Inverts SBUS so the F405 UART can read it", "SBUS inverter");
    const S3 = (des, kind, code, u, v, rot, val, fn, grp) => C2.smd(des, kind, code, u, v, rot, val, fn, grp);
    S3("C40", "cap", "0402", 13, 15, 1, "100 nF", "SD card decoupling", "SD card");
    S3("C41", "cap", "0402", 13, 17.4, 1, "10 \xB5F", "SD card bulk (write current)", "SD card");
    for (let i = 0; i < 4; i++) S3("R" + (40 + i), "res", "0402", 30, 15.4 + i * 1.3, 0, "10 k\u03A9", "SD SPI line pull-up (" + ["CS", "MOSI", "MISO", "CLK"][i] + ")", "SD card");
    S3("C42", "cap", "0402", 36.6, 21.4, 1, "100 nF", "CAM video input coupling capacitor", "Analog video");
    S3("R44", "res", "0402", 36.6, 23.6, 1, "75 \u03A9", "Video termination (75 \u03A9)", "Analog video");
    S3("R45", "res", "0402", 17, 10, 0, "1 k\u03A9", "ESC current-sense filter", "Current sense");
    S3("C43", "cap", "0402", 17, 11.4, 0, "100 nF", "Current-sense filter capacitor", "Current sense");
    S3("C44", "cap", "0402", 33.4, 10.2, 0, "100 nF", "Inverter decoupling", "SBUS inverter");
    S3("R19", "res", "0402", 9.6, 13, 1, "1 k\u03A9", "Series resistor \u2013 FC status LED", "Status LEDs");
    S3("R20", "res", "0402", 10.8, 13, 1, "1 k\u03A9", "Series resistor \u2013 BT LED", "Status LEDs");
    S3("C45", "cap", "0402", 21.5, 9.6, 0, "100 nF", "MCU VDD decoupling (under MCU)", "MCU decoupling");
    S3("C46", "cap", "0402", 21.5, 29.4, 0, "100 nF", "MCU VDD decoupling (under MCU)", "MCU decoupling");
    S3("C47", "cap", "0805", 30.2, 31.6, 0, "10 \xB5F 35 V", "Battery input bulk next to the TVS", "Input protection");
    C2.finish("fcBotPassives");
    fc.ud.bottom = bot;
    return C2.list;
  }
  function buildESC() {
    const W = 45.6, H = 44, t = 1.6;
    const holes = [[7.55, 6.75], [38.05, 6.75], [7.55, 37.25], [38.05, 37.25]];
    const P = new PCBPainter(W, H, QUAL.hi ? 46 : 30, { mask: "#0d0f12", seed: 15 });
    P.randomTraces(100);
    for (const [u, v] of holes) P.ring(u, v, 6, 4);
    P.pour(33, 9, 12, 26);
    P.pour(0.6, 9, 12, 26);
    P.pour(12, 35, 22, 8.5);
    P.pad(16, 40.7, 7.4, 5.4, { r: 0.6 });
    P.pad(29.6, 40.7, 7.4, 5.4, { r: 0.6 });
    P.silk("\u2212", 16, 36.8, 2.6, { w: 900 });
    P.silk("+", 29.6, 36.8, 2.6, { w: 900 });
    P.silk("BAT 3-6S", 22.8, 38.1, 0.7);
    P.ring(21.1, 41.2, 1.9, 1);
    P.ring(24.5, 41.2, 1.9, 1);
    P.silk("CAP", 22.8, 43.2, 0.6);
    P.silk("G", 21.1, 39.7, 0.5);
    P.silk("+", 24.5, 39.7, 0.6);
    const mpads = {};
    for (const [mk, side, frontCh] of [["M2", 1, true], ["M1", 1, false], ["M4", -1, true], ["M3", -1, false]]) {
      const u = side > 0 ? 43.4 : 2.2;
      const v0 = frontCh ? 11.8 : 25;
      mpads[mk] = [];
      for (let k = 0; k < 3; k++) {
        const v = v0 + k * 3.6;
        P.pad(u, v, 3.4, 2.8, { r: 0.4 });
        mpads[mk].push([u, v]);
      }
      P.silk(mk, side > 0 ? 39 : 6.6, frontCh ? 9.4 : 35, 1.2, { w: 800 });
    }
    P.silk("60A AM32", 22.8, 10.9, 1.6, { w: 900 });
    P.silk("Orqa", 22.8, 8.6, 1.1, { w: 700 });
    const esc3 = N("esc");
    const y0 = t;
    const chans = [["M2", 1, 15], ["M1", 1, 29], ["M4", -1, 15], ["M3", -1, 29]];
    for (const [, s, vc] of chans) for (const du of [13.6, 17.2]) for (const dv of [-3.6, 0, 3.6]) {
      const u = 22.8 + s * du, v = vc + dv;
      P.pad(u, v, 3.4, 3.4, { r: 0.2 });
    }
    const B = new PCBPainter(W, H, QUAL.hi ? 26 : 14, { mask: "#0d0f12", seed: 3 });
    B.randomTraces(60);
    for (const [u, v] of holes) B.ring(W - u, v, 6, 4);
    B.pad(W - 16, 40.7, 7.4, 5.4);
    B.pad(W - 29.6, 40.7, 7.4, 5.4);
    B.silk("60A AM32 30\xD730", W / 2, 22, 2, { w: 800 });
    B.silk("4 in 1 \xB7 AM32", W / 2, 25, 1);
    const C2 = new Placer(esc3, P, W, H, y0);
    const comps = C2.list;
    const fets = new Batch();
    const mcus = [], drivers = [];
    let qn = 1, rn = 1, cn = 1;
    for (const [mk, s, vc] of chans) {
      const g = "Channel " + mk;
      for (const [ci, du] of [[0, 13.6], [1, 17.2]]) for (const [pi, dv] of [[0, -3.6], [1, 0], [2, 3.6]]) {
        const u = 22.8 + s * du, v = vc + dv;
        fets.add(MAT.ic, cg("fet", () => G2.rbox(3.1, 0.95, 3.1, 0.1, 1)), [u - W / 2, y0 + 0.5, v - H / 2]);
        fets.add(MAT.tin, cg("fetTab", () => G2.box(3.3, 0.2, 0.9)), [u - W / 2, y0 + 0.1, v - H / 2 + 1.3]);
        comps.push({ des: "Q" + qn++, val: "N-MOSFET 40 V", fn: (ci === 0 ? "Low" : "High") + "-side switch, phase " + "ABC"[pi] + " (" + mk + ")", u, v, h: 0.95, grp: g, code: "PDFN 3.3\xD73.3" });
      }
      mcus.push(C2.node("U" + (mk === "M1" ? 1 : mk === "M2" ? 2 : mk === "M3" ? 3 : 4), ic("AM32-" + mk, 3, 3, 0.85, { type: "qfn", nside: 5, mark: [{ t: "AM32", s: 0.62, w: 700 }], ppm: 100 }), 22.8 + s * 5, vc, 0, 0.9, "AM32", "AM32 firmware; ESC MCU model not specified", g));
      drivers.push(C2.node("U" + (mk === "M1" ? 5 : mk === "M2" ? 6 : mk === "M3" ? 7 : 8), ic("GATE-" + mk, 4, 4, 0.85, { type: "qfn", nside: 6, mark: [{ t: "DRIVER", s: 0.6, w: 700 }], ppm: 80 }), 22.8 + s * 9.6, vc, 0, 0.9, "Gate driver", "Illustrative gate-driver component; exact type not specified", g));
      for (let k = 0; k < 3; k++) C2.smd("C" + cn++, "cap", "0603", 22.8 + s * (8.2 + k * 1.6), vc - 3.3, 1, "1 \xB5F 25 V", "Bootstrap capacitor, phase " + "ABC"[k] + " high-side gate drive", g);
      C2.smd("C" + cn++, "cap", "0603", 22.8 + s * 9.6, vc - 5, 0, "10 \xB5F", "Gate-driver VCC decoupling", g);
      for (let k = 0; k < 6; k++) C2.smd("R" + rn++, "res", "0402", 22.8 + s * (7.1 + k * 0.9), vc + 3.3, 1, "10 \u03A9", "Gate resistor " + (k % 2 ? "low" : "high") + "-side, phase " + "ABC"[k >> 1], g);
      for (let k = 0; k < 3; k++) C2.smd("R" + rn++, "res", "0402", 22.8 + s * (3 + k * 1), vc - 2.7, 1, "10 k\u03A9", "Back-EMF divider (top), phase " + "ABC"[k], g);
      for (let k = 0; k < 3; k++) C2.smd("R" + rn++, "res", "0402", 22.8 + s * (3 + k * 1), vc + 2.7, 1, "3.3 k\u03A9", "Back-EMF divider (bottom) \u2192 comparator, phase " + "ABC"[k], g);
      C2.smd("C" + cn++, "cap", "0402", 22.8 + s * 6.4, vc - 2.7, 1, "100 nF", "MCU decoupling (" + mk + ")", g);
      C2.smd("R" + rn++, "res", "0402", 22.8 + s * 6.4, vc + 2.7, 1, "1 k\u03A9", "Virtual-neutral (star) resistor network", g);
    }
    for (const nd of fets.nodes("fets")) esc3.add(nd);
    C2.node("R" + rn++, N("shunt", G2.rbox(6.3, 0.65, 3.2, 0.1, 1), MAT.resTop), 22.8, 34.6, 0, 0.7, "0.5 m\u03A9 shunt (2512)", "Total battery current sense", "Current sense").pos[1] += 0.33;
    {
      const dc = decal(5, 2.6, chipMark(5, 2.6, [{ t: "R0005", s: 0.9, w: 700 }], { ppm: 60, dot: null }));
      dc.pos = [0, y0 + 0.67, 34.6 - H / 2];
      esc3.add(dc);
    }
    C2.node("U9", sot("CSA", 6), 22.8, 31.6, 0, 1.1, "Current-sense amplifier", "Amplifies the shunt voltage \u2192 CUR pin", "Current sense");
    C2.node("D1", diode("tvs", 4.6, 3.9, 2.3), 22.8, 25, 0, 2.3, "TVS diode SMBJ33A", "Clamps supply spikes above \u2248 36 V", "Input protection");
    C2.node("U10", N("ldo", G2.rbox(4.5, 1.5, 2.5, 0.15, 1), MAT.ic), 22.8, 20.2, 0, 1.5, "Linear regulator (SOT-89)", "Logic supply for the 4 MCUs", "Logic supply").pos[1] += 0.75;
    C2.smd("C" + cn++, "cap", "0805", 19.4, 20.2, 1, "10 \xB5F 35 V", "Regulator input", "Logic supply");
    C2.smd("C" + cn++, "cap", "0805", 26.2, 20.2, 1, "10 \xB5F", "Regulator output", "Logic supply");
    const conn = jstGH(8);
    C2.node("J1", conn, 22.8, 4.4, 0, 2.9, "JST-GH 8-pin", "FC connector: GND · VBAT · MOT1–MOT4 · TEL · CUR", "Connectors");
    for (const u of [11.6, 14.4, 31.2, 34]) C2.smd("C" + cn++, "cap", "1210", u, 36.3, 1, "10 \xB5F 35 V", "Bulk MLCC across the battery rails (low ESR)", "Bulk capacitors");
    C2.finish("escPassives");
    const brd = board("escBoard", W, H, t, holes.map(([u, v]) => [u, v, 4]), P, B);
    esc3.add(brd);
    const hs = [];
    for (const s of [1, -1]) {
      const h2 = N("heatsink");
      const baseG = G2.rbox(7.8, 1.4, 25.4, 0.4, 2);
      G2.xf(baseG, [0, 0.7, 0]);
      const fins = [];
      for (let k = 0; k < 4; k++) {
        const f = G2.rbox(1.1, 2.2, 25.4, 0.3, 1);
        G2.xf(f, [-2.85 + k * 1.9, 2.4, 0]);
        fins.push(f);
      }
      h2.add(N("hsBody", G2.merge([baseG, ...fins]), MAT.aluHeat));
      const pad = N("thermalPad", G2.box(7.6, 0.5, 25), M({ color: hex("#7d8794"), rough: 0.85 }));
      pad.pos = [0, -0.25, 0];
      h2.add(pad);
      h2.pos = [22.8 + s * 15.4 - W / 2, y0 + 1.5, 22 - H / 2];
      esc3.add(h2);
      hs.push(h2);
    }
    esc3.ud = { W, H, t, hs, mpads, mcus, drivers, comps };
    const padL = (u, v) => [u - W / 2, t + 0.05, v - H / 2];
    esc3.ud.batNeg = padL(16, 40.7);
    esc3.ud.batPos = padL(29.6, 40.7);
    esc3.ud.capNeg = padL(21.1, 41.2);
    esc3.ud.capPos = padL(24.5, 41.2);
    esc3.ud.mp = {};
    for (const k in mpads) esc3.ud.mp[k] = mpads[k].map(([u, v]) => padL(u, v));
    esc3.ud.conn = padL(22.8, 4.4);
    const L = (u, v, y = 1.2) => [u - W / 2, t + y, v - H / 2];
    const pp = (key, name, anchor, short, lines, extra = {}) => point(esc3, anchor, Object.assign({ key: "esc." + key, name, parentKey: "esc", short, lines, sys: ["motors"] }, extra));
    pp("mcu", "U1\u2013U4 \xB7 ESC MCUs EFM8BB21F16G", L(27.8, 15, 1), "Silicon Labs 8-bit \xB7 runs AM32", ["One MCU per motor (BB21 = EFM8 Busy Bee, 48 MHz 8051 core)", "Decodes DShot300/600 frames from the FC", "Sensorless commutation: reads back-EMF zero crossings through the divider network", "Firmware AM32 J-H-40 (Bluejay can be flashed for RPM filtering)"]);
    pp("drv", "U5\u2013U8 \xB7 Gate drivers FD6288Q", L(32.4, 29, 1), "Fortior 3-phase half-bridge drivers", ["Level-shift MCU logic to 10\u201312 V gate drive; bootstrap caps power the high side", "Gate resistors (10 \u03A9) tame switching edges and ringing"]);
    pp("fet", "Q1\u2013Q24 \xB7 Power MOSFETs (under heatsink)", L(37.4, 22, 4.8), "6 per motor = 3 half-bridges", ["Each motor phase: one high-side + one low-side N-channel MOSFET", "They switch battery current into the windings (up to 55 A per channel)", "Heat goes through a thermal pad into the aluminium heatsink"], { sys: ["motors", "power"] });
    pp("bemf", "Back-EMF networks", L(25.8, 12.3, 0.7), "10 k / 3.3 k dividers + star resistors", ["Scale each 25 V phase down to MCU levels", "The MCU compares each phase to the virtual neutral to know when to commutate"]);
    pp("pads", "Motor pads M1\u2013M4", L(43.4, 28.6, 0.4), "3 pads per motor (phases A/B/C)", ["Motor wires can go in any order \u2013 direction is fixed in software", "Tin pads first, use a 60 W+ iron with a chisel tip"], { sys: ["motors"] });
    pp("bat", "Battery pads", L(16, 40.7, 0.4), "XT60 pigtail (12 AWG, 70 mm)", ["BAT\u2212 (left) and BAT+ (right), marked on silkscreen", "Reversed polarity here destroys the ESC instantly \u2013 check twice"], { sys: ["power"] });
    pp("cap", "Capacitor pin holes", L(22.8, 41.2, 0.4), "GND \xB7 BAT+ through-holes", ["The 35 V 1000 \xB5F low-ESR capacitor goes here (stripe/short leg to GND)", "Manufacturer strongly recommends it: power-up voltage spikes can burn the stack"], { sys: ["power"] });
    pp("bulk", "C \xB7 Bulk MLCCs 1210", L(12.9, 36.3, 1.6), "4 \xD7 10 \xB5F 35 V", ["Supply the MOSFET switching current locally; work with the electrolytic capacitor"]);
    pp("shunt", "Current sense \xB7 shunt + U9", L(22.8, 34.6, 0.9), "0.5 m\u03A9 shunt + amplifier \u2192 CUR pin", ["Voltage across the shunt \u221D total battery current", "Betaflight: Current meter = ADC, scale 400, offset 0"], { sys: ["power"] });
    pp("tvs", "D1 \xB7 TVS diode SMBJ33A", L(22.8, 25, 2.5), "Clamps voltage spikes", ["Transient-voltage-suppression diode across the supply (stand-off 33 V)", "Works together with the 1000 \xB5F capacitor"]);
    pp("ldo", "U10 \xB7 Logic regulator", L(22.8, 20.2, 1.8), "Supplies the 4 MCUs", ["Linear regulator from battery to MCU logic voltage", "C in/out 10 \xB5F"]);
    pp("conn", "J1 \xB7 8-pin FC connector", L(22.8, 4.4, 3), "SH1.0 to flight controller", ["GND \xB7 BAT(CURRENT) \xB7 S4 S3 S2 S1 \xB7 VBAT \xB7 GND (ESC labels)", "Pin order is mirrored between ESC and FC labels \u2013 use the supplied cable"], { sys: ["motors", "control"] });
    pp("hs", "Aluminium heatsink", [0, 3.6, 0], "Spreads MOSFET heat", ["Two finned bars over the MOSFET banks", "Needs airflow: long-range cruise at 15\u201325 A per motor is fine"], { sys: ["motors", "power"], anchorNode: hs[0] });
    microPoints(esc3, comps, "esc", "esc", t, ["motors"]);
    return esc3;
  }

