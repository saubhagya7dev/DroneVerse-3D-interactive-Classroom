  // src/variants.js
  function buildVariants({ drone: drone2, ctx: ctx2, world: world2, H, gH, radio: radio2, goggles: goggles3 }) {
    const fm = fibreMats();
    const tagged = [];
    const tag2 = (n, cfg) => {
      if (!n) return n;
      n.ud.cfg = cfg;
      tagged.push(n);
      return n;
    };
    const fc = ctx2.fc, P = fc.ud.pads;
    const requireFCPad = (key, where) => {
      const p = P[key];
      if (!Array.isArray(p) || p.length < 3 || !p.every(Number.isFinite)) {
        throw new Error(where + ": missing FC pad mapping '" + key + "'");
      }
      return p;
    };
    tag2(ctx2.rx, ["of"]);
    tag2(ctx2.rxa, ["of"]);
    tag2(ctx2.cap, ["of"]);
    tag2(ctx2.bz, ["of"]);
    tag2(ctx2.au, ["rf", "analog"]);
    tag2(ctx2.cam, ["rf", "analog"]);
    tag2(ctx2.antL, ["rf", "analog"]);
    tag2(ctx2.antR, ["rf", "analog"]);
    tag2(ctx2.antV, ["rf", "analog"]);
    tag2(ctx2.antMount, ["rf"]);
    drone2.traverse((n) => {
      if (n.name === "auHW") tag2(n, ["rf", "analog"]);
    });
    tag2(goggles3, ["rf", "analog"]);
    for (const w of H.list) {
      if (/^rx_/.test(w.key) || w.key === "rxac" || /^bal/.test(w.key) || /^cap/.test(w.key)) w.cfg = ["of"];
      if (/^vtx_/.test(w.key) || w.key === "mipi" || /^antc/.test(w.key)) w.cfg = ["rf", "analog"];
    }
    const r2 = buildRatel2();
    r2.pos = [0, 31, -67];
    r2.rot = [0.42, 0, 0];
    drone2.add(r2);
    tag2(r2, ["of"]);
    const hd = buildHDCam();
    hd.pos = [0, 31, -67];
    hd.rot = [0.42, 0, 0];
    drone2.add(hd);
    tag2(hd, ["of", "digital"]);
    part(r2, {
      key: "camAnalog",
      name: "Camera \xB7 Caddx Orqa Justice (analog)",
      cat: "el",
      sys: ["video"],
      level: 0,
      anchor: [0, 12, -4],
      short: "1/1.8\u2033 Starlight \xB7 1200TVL \xB7 2.1 mm (165\xB0)",
      lines: ["19 \xD7 19 \xD7 20 mm micro, 5.9 g \u2013 fits the 19 mm side plates on the same M2 pivot + tilt holes", "CVBS analog video, PAL/NTSC and 4:3/16:9 switchable, Super WDR, 0.0001 lux", "5\u201340 V input: red \u2192 FC 5V, black \u2192 FC G (3-pin GH1.25)", "Yellow video \u2192 FC VID1 pad \u2192 AT7456E overlays the Betaflight OSD \u2192 FC VID2 pad", "2-pin OSD lead \u2192 dedicated CC pad (not present on this FC layout) \u2013 or plug the supplied joystick board in for menus"]
    });
    part(hd, {
      key: "camHD",
      name: "Camera \xB7 HDMI board camera (fibre HD)",
      cat: "el",
      sys: ["video"],
      level: 0,
      anchor: [0, 12, -4],
      short: "1080p60 \xB7 micro-HDMI out \xB7 19 mm",
      lines: ["Generic 19 mm board camera with a micro-HDMI (Type D) output \u2013 a stand-in for the camera matched to an HDMI fibre kit", "HDMI runs on a thin FPC ribbon through the front plate slots to the HDMI sky module", "Powered from FC 5V / G (2-pin)", "No Betaflight OSD on this path: the AT7456E overlays analog video only \u2013 flight data reaches the pilot as CRSF telemetry on the GX12"]
    });
    const un = buildUnify();
    un.pos = [0, D.yMidTop + 1.6, 40];
    drone2.add(un);
    tag2(un, ["of"]);
    part(un, {
      key: "vtxAnalog",
      name: "Analog VTX \xB7 TBS IRONghost Air Unit DS 5W",
      cat: "el",
      sys: ["video"],
      level: 0,
      anchor: [0, 9, 0],
      short: "5.8 GHz \xB7 25\u20131000 mW \xB7 SmartAudio 2.1 \xB7 MMCX",
      lines: ["37 \xD7 25 \xD7 5.8 mm double-decker, 8.7 g, 6\u201336 V (2\u20136S) \u2013 fed from FC VBAT; verify the VTX input range", "Pads: VIN \xB7 GND \xB7 5V out \xB7 VIDEO \xB7 AUDIO \xB7 SmartAudio (check the silk on your board revision)", "Video in \u2190 FC VID2 pad: the camera picture with the Betaflight OSD already overlaid", "SmartAudio on UART3 (white \u2192 T3): band / channel / power from the OSD menu or the radio", "25 / 100 / 400 / 1000 mW \u2013 above 25 mW needs the right licence in many countries; PitMode for the bench", "Foam tape + zip tie on the middle plate, MMCX to the rear"]
    });
    const up = (key, name, an, anchor2, short, lines) => point(un, anchor2, { key: "vtxAnalog." + key, name, parentKey: "vtxAnalog", short, lines, sys: ["video"], cat: "el", anchorNode: an });
    up("pads", "Solder pads", un, [0, 2, -17], "VIN \xB7 GND \xB7 5V \xB7 VID \xB7 AUD \xB7 SA", ["Red VIN \u2190 9V, black GND, yellow VID \u2190 FC VTX, white SA \u2194 T3", "5V out (regulated) can power a camera \u2013 unused here, the Orqa Justice runs from the FC 5V pad"]);
    up("deck", "Upper RF deck + shield", un.ud.deck, [-2.5, 8, 6.5], "PA, MCU, shield can", ["Double-decker: lower board = power filtering, upper = RF", "Shield can keeps the 5.8 GHz oscillator clean"]);
    up("mmcx", "MMCX jack", un, [6.8, 6, 18], "Snap-on RF connector", ["Rotates freely \u2013 strain-relieve the pigtail so crashes do not pull it off"]);
    up("btn", "Button + LEDs", un.ud.deck, [-7, 8, -10], "Manual band/channel/power menu", ["Red = channel/band blinks, blue = power level (TBS LED code)"]);
    const sma = buildSMAAntenna();
    sma.pos = [0, 10, 76];
    sma.rot = [0.55, 0, 0];
    ctx2.antMount.add(sma);
    tag2(sma, ["of", "analog"]);
    part(sma, {
      key: "antSMA",
      name: "Video antenna \xB7 5.8 GHz RHCP (SMA)",
      cat: "el",
      sys: ["video"],
      level: 1,
      anchor: [0, 60, 0],
      short: "Lollipop omni on an SMA bulkhead",
      lines: ["RG178 MMCX \u2192 SMA pigtail from the VTX to an SMA bulkhead in the rear TPU mount", "Polarisation must match the goggle antennas (RHCP on both ends here)", "Analog: one antenna on the quad, receive diversity is in the goggles", "Never power the VTX without it"]
    });
    const assy = buildSpoolAssembly();
    drone2.add(assy);
    tag2(assy, ["of"]);
    const spool = assy.ud.spool;
    const smC = buildSkyModule("cvbs");
    smC.pos = [0, 2, -91];
    spool.add(smC);
    tag2(smC, ["of", "analog"]);
    const smH = buildSkyModule("hdmi");
    smH.pos = [0, 2, -91];
    spool.add(smH);
    tag2(smH, ["of", "digital"]);
    const pig = N("pigtailExt", G2.tube(G2.catmull([[0, 0, -72.4], [0.6, -8, -73], [3, -28, -74.6], [6, -46, -78], [7.5, -55, -84.5], [8, -54, -90], [8, -47.8, -91]], 6), 0.45, 7), fm.buffer900);
    spool.add(pig);
    part(spool, {
      key: "spool",
      name: "Fibre spool \xB7 5 km",
      cat: "hw",
      sys: ["fibre", "rc", "video", "mounts"],
      level: 0,
      anchor: [0, -50, 0],
      short: "G.657.A2 single-mode \xB7 static bobbin \xB7 axial payout",
      lines: ["\u2248 5 000 m of 250 \xB5m G.657.A2 bend-insensitive single-mode fibre (min. bend radius 7.5 mm)", "Precision wound on a hollow PETG bobbin: core \xD8 50 mm, pack \xD8 80 \xD7 87 mm, stepped taper at the payout end", "Static bobbin \u2013 nothing rotates: the fibre peels off the rear taper, balloons through the funnel and leaves via a zirconia eyelet, so the drone flies away from the fibre with almost no drag", "Inner end \u2192 fusion splice in the core \u2192 900 \xB5m pigtail (2 slack turns) \u2192 front-cap grommet \u2192 FC/UPC \u2192 sky module", "Outer end trails to the ground anchor \u2192 patch cord \u2192 ground module", "\u2248 0.45 kg with canister, sled and straps (fibre alone \u2248 0.33 kg) \u2013 check AUW and CG"]
    });
    const sp = (key, name, an, anchor2, short, lines) => point(spool, anchor2, { key: "spool." + key, name, parentKey: "spool", short, lines, sys: ["fibre"], cat: "hw", anchorNode: an });
    const su = spool.ud;
    sp("pack", "Wound fibre pack", su.halves.L, [-40.5, 6, -10], "\u2248 60 layers \xD7 400 turns", ["Each layer \u2248 82 m; turns laid side by side with a light binder so only one turn peels at a time", "Section face: hex-packed fibre ends (125 \xB5m glass in a 250 \xB5m acrylate coating)"]);
    sp("taper", "Payout taper", su.halves.L, [-33, 18, 37], "Layers stepped back at the rear", ["Prevents a whole layer sloughing off at once (the classic spool failure)", 'The peel point circles the bobbin as the fibre leaves \u2013 the "balloon"']);
    sp("core", "Hollow core + slot", su.halves.L, [-23.5, 8, -51], "\xD8 50 mm PETG, rounded payout nose", ["The innermost turn enters the core through a slot so the inner end is protected", "Rounded nose guides the fibre toward the eyelet without a sharp edge"]);
    sp("splice", "Fusion splice protector", su.inner, [4, 14, -20], "40 mm heat-shrink with steel rod", ["Joins the 250 \xB5m spool fibre to the 900 \xB5m pigtail (\u2248 0.02 dB loss)", "Keeps the splice straight and strain-free inside the core"]);
    sp("coil", "Pigtail slack coil", su.inner, [-15, 0, -15], "900 \xB5m tight buffer \xB7 2 turns \xB7 r 15 mm", ["Spare length for re-terminating the connector", "Radius \u226B 7.5 mm minimum: no macro-bend loss"]);
    sp("eyelet", "Zirconia eyelet + trumpet", su.bead, [0, 6, 0], "Low-friction exit", ["Polished ceramic resists the fibre sawing into it at 20 m/s payout", "Rubber trumpet stops a sharp bend as the fibre trails behind"]);
    sp("funnel", "Payout funnel", su.rearG, [0, 26, 80], "Smoked PETG, 4 ribs", ["Contains the balloon so the fibre cannot whip into the props", "Clips onto the rear ring of the canister"]);
    sp("canister", "Clear canister", su.canG, [0, 49, 30], "Polycarbonate \xD8 96 mm", ["Protects the pack from props, grass and rain while showing how much fibre is left"]);
    sp("cap", "Front cap + grommet", void 0, [30, 20, -71], "PETG \xB7 3 \xD7 M3 into the bobbin flange", ["Two brass inserts carry the sky-module standoffs", "The pigtail exits through a rubber grommet"]);
    const sledN = assy.ud.sled;
    part(sledN, {
      key: "spoolSled",
      name: "Spool sled + straps",
      cat: "hw",
      sys: ["mounts", "fibre"],
      level: 1,
      anchor: [30, -12, 30],
      short: "Printed PETG \xB7 6 \xD7 M3 \xB7 2 \xD7 20 mm straps",
      lines: ["Bolted to the rear 30.5 mm holes (4 \xD7 M3 \xD7 16 + nylocs) and the front side-plate holes (2 \xD7 M3 \xD7 16 replacing the \xD7 12)", "Curved underside matches the \xD8 96 mm canister; straps run through tunnels in the sled", "Front edge stops short of the plate slots so the module cable and HDMI ribbon can pass"]
    });
    const skyLines = (v) => ["Bi-directional single-fibre link (WDM): sends video + telemetry at 1310 nm, receives RC at 1550 nm", v === "hdmi" ? "HDMI in (mini-HDMI) from the camera ribbon; 6-pin GH: GND \xB7 VCC \u2190 FC VBAT (only with a 7–26V-compatible module) \xB7 TX \u2192 FC RX1 \xB7 RX \u2190 FC TX1 \xB7 GND (VIDEO pin unused)" : "6-pin GH: GND \xB7 VCC \u2190 FC VBAT (only with a 7–26V-compatible module) \xB7 TX \u2192 FC RX1 \xB7 RX \u2190 FC TX1 \xB7 GND \xB7 VIDEO \u2190 FC VID2 (wire colours vary by maker)", "FC/UPC bulkhead on the underside takes the spool pigtail (blue boot = UPC; never mate with green APC)", "Inside: BOSA (laser TO-can + photodiode + WDM filter), laser driver, TIA/limiting amp, MCU (UART \u2194 optical frames), " + (v === "hdmi" ? "HDMI encoder" : "video modulator") + ", buck regulator", "Two M3 nylon standoffs to the spool front cap"];
    part(smC, { key: "skyModule", name: "Fibre sky module \xB7 CVBS", cat: "el", sys: ["fibre", "rc", "video"], level: 0, anchor: [0, 22, -8], short: "Optical transceiver \xB7 TX 1310 / RX 1550 nm", lines: skyLines("cvbs") });
    part(smH, { key: "skyModuleHD", name: "Fibre sky module \xB7 HDMI", cat: "el", sys: ["fibre", "rc", "video"], level: 0, anchor: [0, 22, -8], short: "Optical transceiver \xB7 HDMI in", lines: skyLines("hdmi") });
    for (const [m, k] of [[smC, "skyModule"], [smH, "skyModuleHD"]]) {
      const mp = (key, name, an, anchor2, short, lines) => point(m, anchor2, { key: k + "." + key, name, parentKey: k, short, lines, sys: ["fibre"], cat: "el", anchorNode: an });
      mp("bosa", "BOSA \xB7 laser + photodiode", m.ud.inner, [8, 4, 0], "Bi-directional optical sub-assembly", ["TO-can laser diode (1310 nm out) and photodiode (1550 nm in) share one fibre through a WDM filter"]);
      mp("fc", "FC/UPC port", m, [14, -22, 0], "Pigtail connector from the spool", ["Clean the ferrule end-face before every mating; a speck of dust can kill the link"]);
      mp("gh", "6-pin GH", m, [-8, 22, 1], "GND VCC TX RX GND VID", ["Serial is CRSF at the FC end \u2013 set UART2 to Serial RX"]);
      mp("chips", "Driver \xB7 TIA \xB7 MCU", m.ud.inner, [-6, -3, -2], "Signal chain", ["Laser driver modulates the 1310 nm laser; TIA + limiting amp recover the 1550 nm RC data"]);
    }
    const gsG = N("groundGroup");
    gsG.pos = [-360, 0, 360];
    gsG.rot = [0, -0.785, 0];
    world2.add(gsG);
    tag2(gsG, ["of"]);
    const gsC = buildGroundStation("cvbs");
    gsG.add(gsC);
    tag2(gsC, ["of", "analog"]);
    const gsH = buildGroundStation("hdmi");
    gsG.add(gsH);
    tag2(gsH, ["of", "digital"]);
    const gsLines = (v) => ["Ground end of the link: FC/UPC fibre in \xB7 TX 1550 nm (RC) / RX 1310 nm (video + telemetry)", "CRSF IN (3-pin) from the GX12 Nano-bay adapter (most units also accept SBUS / PPM)", v === "hdmi" ? "HDMI OUT \u2192 Goggles X HDMI IN (1080p60)" : "AV OUT 3.5 mm \u2192 SKY04X Pro AV IN (CVBS)", "Powered 7\u201326 V from a 4S 1500 mAh pack via XT60 \xB7 PWR + LINK LEDs \xB7 USB-C for firmware"];
    part(gsC, { key: "groundStation", name: "Fibre ground module \xB7 CVBS", cat: "el", sys: ["fibre", "rc", "video"], level: 0, anchor: [0, 56, 0], short: "FC/UPC in \xB7 CRSF in \xB7 AV out", lines: gsLines("cvbs") });
    part(gsH, { key: "groundStationHD", name: "Fibre ground module \xB7 HDMI", cat: "el", sys: ["fibre", "rc", "video"], level: 0, anchor: [0, 56, 0], short: "FC/UPC in \xB7 CRSF in \xB7 HDMI out", lines: gsLines("hdmi") });
    const anchor = buildGroundAnchor();
    anchor.pos = [-250, 0, 250];
    anchor.rot = [0, 0.785 + Math.PI / 2 - 0.2, 0];
    world2.add(anchor);
    tag2(anchor, ["of"]);
    part(anchor, {
      key: "fibreAnchor",
      name: "Ground anchor + splice",
      cat: "hw",
      sys: ["fibre"],
      level: 1,
      anchor: [0, 16, 0],
      short: "Strain relief \xB7 splice to a 2 mm patch cord",
      lines: ["Clamp the fibre end so a pull can never reach the connector", "Bare 250 \xB5m fibre is fusion-spliced to a yellow 2 mm FC/UPC patch cord (splice under the clear lid)", "Clean and inspect the FC/UPC end-face before every mating"]
    });
    tag2(radio2.ud.scr, ["rf"]);
    const scrOF = decal(56, 18, label(1024, 330, [{ t: "GX12   \u26A17.6V   INT OFF", s: 46, w: 700, c: "#e9f3ff", f: "Consolas, monospace" }, { t: "EXT CRSF \xB7 fibre link", s: 48, w: 700, c: "#ffffff", f: "Consolas, monospace" }, { t: "TLM 22.6V  SAT 14  ALT 0m", s: 44, w: 600, c: "#cfe7ff", f: "Consolas, monospace" }, { t: "RUDRA MR1- 5", s: 44, w: 600, c: "#e9f3ff", f: "Consolas, monospace" }], { bg: "#000000" }), { unlit: true });
    scrOF.pos = radio2.ud.scr.pos.slice();
    radio2.add(scrOF);
    tag2(scrOF, ["of"]);
    part(ctx2.antMount, { key: "antMount", name: "Rear antenna mount (TPU)", cat: "hw", sys: ["mounts"], level: 1, anchor: [0, 12, 74.5], short: "Video antenna mount \xB7 RF builds only", lines: ["Printed TPU block on the two rear M3 screws", "Digital: two U.FL antenna tubes in a V \xB7 analog: one SMA bulkhead", "Not needed with fibre control \u2013 nothing radiates"] });
    const nano = buildNanoAdapter();
    nano.pos = [0, 18, -82];
    radio2.add(nano);
    tag2(nano, ["of"]);
    part(nano, {
      key: "nanoAdapter",
      name: "GX12 Nano-bay CRSF adapter",
      cat: "el",
      sys: ["fibre", "rc"],
      level: 1,
      anchor: [0, 12, 0],
      short: "External-module CRSF \u2192 ground module",
      lines: ["Plugs into the GX12 external module bay (Nano / Crossfire compatible)", "EdgeTX: Internal RF OFF \xB7 External RF CRSF at the ground module's baud rate", "3-wire lead: S (CRSF) \xB7 + (bay battery voltage, not used here) \xB7 \u2212 \u2192 ground module CRSF IN"]
    });
    const g4 = buildSky04X();
    g4.pos = goggles3.pos.slice();
    g4.rot = goggles3.rot.slice();
    world2.add(g4);
    tag2(g4, ["analog"]);
    part(g4, {
      key: "goggles04",
      name: "Goggles \xB7 Skyzone SKY04X Pro (analog)",
      cat: "el",
      sys: ["video"],
      level: 0,
      anchor: [0, 92, -10],
      short: "OLED 1920 \xD7 1080 \xB7 52\xB0 \xB7 SteadyView V3.3",
      lines: ["Dual 1920 \xD7 1080 OLED panels, 52\xB0 FOV, IPD 58\u201371 mm, adjustable focus", "SteadyView V3.3 48-ch 5.8 GHz receiver module (left bay) with 2 SMA antennas; right bay = OLED cooling fan (no quadversity)", "AV IN/OUT 3.5 mm 4-pole (Audio L \xB7 Audio R \xB7 Video \xB7 GND) \u2013 the fibre ground module plugs in here; the receiver switches off in AV IN mode", "HDMI IN 720p100 \xB7 DVR H.264 60 fps \xB7 head tracker \xB7 2\u20136S via DC 5.5 \xD7 2.1 mm", "185 \xD7 75 \xD7 67 mm \xB7 267 g (without module)"]
    });
    const avPlug = N("avPlug", (() => {
      const g = G2.lathe([[0, 0], [1.8, 0], [3.4, 1], [3.4, 13], [2.4, 16], [1.8, 20], [0, 20]], 18, { crease: 40 });
      G2.xf(g, [0, 0, 0], [0, 0, -Math.PI / 2]);
      return g;
    })(), MAT.plasticBlack);
    avPlug.pos = g4.ud.av.slice();
    g4.add(avPlug);
    tag2(avPlug, ["of", "analog"]);
    const hdPlug = N("hdmiRAplug", G2.rbox(12, 3.4, 18, 1, 2), MAT.plasticBlack);
    hdPlug.pos = [-50, 2.2, 15];
    goggles3.add(hdPlug);
    tag2(hdPlug, ["of", "digital"]);
    const gp = (key, name, an, anchor2, short, lines) => point(g4, anchor2, { key: "goggles04." + key, name, parentKey: "goggles04", short, lines, sys: ["video"], cat: "el", anchorNode: an });
    gp("mod", "SteadyView receiver", g4.ud.mod, [0, 36, -8], "Mix/diversity analog receiver", ["Set to the VTX band/channel (e.g. R1 5658 MHz); SteadyView reduces multipath tearing"]);
    gp("fan", "Cooling fan bay", g4.ud.fan, [0, 0, -4], "Keeps the OLEDs cool", ["Power/Fan button sets the fan speed"]);
    gp("ports", "Side ports", g4, [96, 40, 0], "DC \xB7 HT \xB7 USB-C \xB7 HDMI IN \xB7 AV \xB7 ear \xB7 SD", ["AV IN mode: the module powers down and NTSC/PAL is detected automatically"]);
    const W = [];
    const add = (spec) => {
      const w = H.add(spec);
      W.push(w);
      return w;
    };
    const camW = (cam2, cfg, list, pre) => list.forEach(([c, pad, lab2, conn, pi], k) => {
      const getConnector = cam2.ud && cam2.ud[conn];
      if (typeof getConnector !== "function") throw new Error("Camera wiring " + pre + k + ": connector " + conn + " is unavailable");
      const s = getConnector(pi);
      if (!Array.isArray(s) || s.length < 3 || !s.every(Number.isFinite)) throw new Error("Camera wiring " + pre + k + ": connector pin " + conn + "(" + pi + ") is invalid");
      const fp = requireFCPad(pad, "Camera wiring " + pre + k);
      const left = pad.startsWith("L_");
      const pts = [[cam2, s], [cam2, [s[0], s[1] - 0.5, s[2] + 4]], [left ? -7 - k * 0.5 : 6 + k * 0.6, 25 + k * 0.3, -46], left ? [-22 - k * 0.4, 27, -26] : [22 + k * 0.4, 27, -34], [fc, [fp[0] + (left ? -5 : 5), 3.6, fp[2] - 3]], [fc, fp]];
      add({ key: pre + k, color: c, r: 0.34, rs: 6, sys: ["video"], label: lab2, cfg, pts });
    });
    // This FC exposes +5V/GND/VID1 for camera input; it has no dedicated CC pad.
    camW(r2, ["analog"], [["red", "R_+5V", "Red · camera V+ ← FC +5V", "p3", 0], ["black", "R_GND", "Black · camera GND → FC GND", "p3", 1], ["yellow", "R_VID1", "Yellow · camera video → FC VID1", "p3", 2]], "ca_");
    camW(hd, ["of", "digital"], [["red", "R_+5V", "Red · HDMI camera 5V ← FC +5V", "p2", 0], ["black", "R_GND", "Black · HDMI camera GND → FC GND", "p2", 1]], "ch_");
    [["red", "R_VBAT", "Red · VTX VIN ← FC VBAT (verify VTX input range)", 0], ["black", "R_GND_2", "Black · VTX GND → FC GND", 1], ["yellow", "R_VID2", "Yellow · VTX video in ← FC VID2", 3], ["white", "L_TX3", "White · SmartAudio ↔ FC TX3 (UART3)", 5]].forEach(([c, pad, lab2, pi], k) => {
      const pp = un.ud.pad(pi);
      if (!Array.isArray(pp) || pp.length < 3 || !pp.every(Number.isFinite)) throw new Error("VTX wiring " + k + ": module connector pin " + pi + " is invalid");
      const fp = requireFCPad(pad, "VTX wiring " + k);
      const side = pad.startsWith("R_");
      const pts = [[un, pp], [un, [pp[0], 3.4, pp[2] - 3]], [10 + k * 0.6, 18 + k * 0.3, 16], [21 + k * 0.5, 21, 5]];
      if (side) pts.push([25 + k * 0.5, 25.5, -12], [fc, [fp[0] + 5, 3.6, fp[2] + 3]], [fc, fp]);
      else pts.push([25, 27, -24], [12, 30, -46], [fc, [fp[0], 4.5, fp[2] - 5]], [fc, fp]);
      add({ key: "ua_" + k, color: c, r: 0.36, rs: 6, sys: ["video"], label: lab2, cfg: ["rf", "analog"], pts });
    });
    add({ key: "ua_coax", color: "coax", r: 0.9, rs: 8, sys: ["video"], label: "RG178 MMCX \u2192 SMA pigtail (80 mm)", cfg: ["of", "analog"], pts: [[un, un.ud.mmcxOut], [un, [6.8, 7.2, 33]], [5, 32, 70], [3, 42, 80], [sma, [0, -26, 0]], [sma, sma.ud.rear]] });
    const skyW = [["black", "F_0", "Black · module GND → FC GND", ["fibre", "power"]], ["red", "R_VBAT", "Red · module VCC ← FC VBAT (only if module accepts 7–26V)", ["fibre", "power"]], ["green", "R_RX1", "Green · module TX → FC RX1 (CRSF)", ["fibre", "rc"]], ["white", "R_TX1", "White · module RX ← FC TX1 (CRSF telemetry)", ["fibre", "rc"]], ["black", "R_GND_2", "Black · module GND (video) → FC GND", ["fibre", "power"]], ["yellow", "R_VID2", "Yellow · module VIDEO ← FC VID2", ["fibre", "video"]]];
    for (const [mod, v, cfg] of [[smC, "c", ["of", "analog"]], [smH, "h", ["of", "digital"]]]) {
      skyW.forEach(([c, pad, lab2, sys], k) => {
        if (v === "h" && k === 5) return;
        const s = mod.ud.gh(k);
        if (!Array.isArray(s) || s.length < 3 || !s.every(Number.isFinite)) throw new Error("Fibre module wiring " + v + " pin " + k + " is invalid");
        const fp = requireFCPad(pad, "Fibre module wiring " + v + " pin " + k);
        const right = pad.startsWith("R_");
        const o = (k - 2.5) * 0.85;
        const pts = [[mod, s], [mod, [s[0], s[1] + 4, s[2]]], [-6.5 + o * 0.3, -9, -67 + o * 0.5], [-6.5 + o * 0.3, 6.5, -67 + o * 0.5], [-6.5 + o * 0.3, 17, -66]];
        if (right) pts.push([8 + k * 0.5, 20, -52], [25 + k * 0.4, 25.5, -40], [fc, [fp[0] + 5, 3.6, fp[2] - 3]], [fc, fp]);
        else pts.push([-6 + o, 22, -50], [fc, [fp[0], 4.5, fp[2] - 5]], [fc, fp]);
        add({ key: "sky" + v + "_" + k, color: c, r: 0.32, rs: 6, sys, label: lab2, cfg, pts });
      });
    }
    add({ key: "hdmiFPC", color: "coax", mat: MAT.ribbon, flat: [8, 0.3], sys: ["video", "fibre"], label: "Micro-HDMI \u2192 mini-HDMI FPC ribbon (camera \u2192 sky module)", cfg: ["of", "digital"], pts: [[hd, hd.ud.hdmi], [hd, [0, 2.4, 28]], [5, 22, -55], [6.5, 15.5, -66], [6.5, 6.5, -67], [6.5, -6, -67], [9, -18, -74], [smH, [10, 34, 1]], [smH, smH.ud.hdmiIn]] });
    const GW = [];
    const gadd = (spec) => {
      const w = gH.add(spec);
      GW.push(w);
      return w;
    };
    const wp = (p) => [world2, p];
    const fl = gadd({ key: "fibreLink", color: "white", mat: fm.fibre, r: 0.32, rs: 6, seg: 8, sys: ["fibre", "rc", "video"], label: "Fibre to ground (250 \xB5m, pays out from the spool)", cfg: ["of"], pts: [[spool, [0, 0, 103]], [spool, [0, -2, 130]], wp([-30, 150, 240]), wp([-120, 46, 262]), wp([-205, 7, 255]), [anchor, [44, 9, 0]], [anchor, anchor.ud.inFibre]] });
    const pc = gadd({ key: "patchCord", color: "yellow", mat: fm.jacket2, r: 1, rs: 8, sys: ["fibre"], label: "Yellow 2 mm FC/UPC patch cord (anchor \u2192 ground module)", cfg: ["of"], pts: [[anchor, anchor.ud.outCord], [anchor, [-40, 3, 0]], wp([-282, 2, 278]), [gsG, [-30, 3, -112]], [gsG, [-30, 24, -100]], [gsG, gsC.ud.fibreIn]] });
    const cr = gadd({ key: "crsfCable", color: "black", r: 1.5, rs: 8, sys: ["rc", "fibre"], label: "CRSF lead \xB7 GX12 Nano bay \u2192 ground module (S \xB7 + \xB7 \u2212)", cfg: ["of"], pts: [[nano, nano.ud.out], [nano, [0, 0, -46]], wp([-40, 4, 560]), wp([-200, 3, 520]), [gsG, [-12, 3, 80]], [gsG, [-12, 22, 64]], [gsG, gsC.ud.crsf]] });
    const av = gadd({ key: "avCable", color: "black", r: 1.6, rs: 8, sys: ["video", "fibre"], label: "AV cable 3.5 mm 4-pole \xB7 ground module AV OUT \u2192 SKY04X Pro AV IN", cfg: ["of", "analog"], pts: [[gsG, gsC.ud.vout], [gsG, [16, 6, 140]], wp([-520, 3, 250]), [g4, [150, 3, 10]], [g4, [g4.ud.av[0] + 30, g4.ud.av[1], 10]], [g4, [g4.ud.av[0] + 20, g4.ud.av[1], 10]]] });
    const hdc = gadd({ key: "hdmiCable", color: "black", r: 2.6, rs: 10, sys: ["video", "fibre"], label: "HDMI cable \xB7 ground module HDMI OUT \u2192 Goggles X HDMI IN", cfg: ["of", "digital"], pts: [[gsG, gsH.ud.vout], [gsG, [16, 6, 140]], wp([-520, 3, 250]), [goggles3, [-50, 3, 90]], [goggles3, [-50, 2.4, 40]], [goggles3, [-50, 2.2, 24]]] });
    for (const [c, dx, lab2] of [["red", 2.2, "Red \xB7 4S pack + \u2192 ground module XT60 +"], ["black", -2.2, "Black \xB7 4S pack \u2212 \u2192 ground module XT60 \u2212"]]) gadd({ key: "gsPwr" + c, color: c, r: 0.9, rs: 7, sys: ["fibre", "power"], label: lab2, cfg: ["of"], pts: [[gsG, [gsC.ud.batXT[0] + dx, 10, gsC.ud.batXT[2]]], [gsG, [-88 + dx, 6, -40]], [gsG, [-96 + dx, 6, 60]], [gsG, [-38 + dx, 10, 76]], [gsG, [gsC.ud.xt[0] + dx * 1.6, gsC.ud.xt[1], gsC.ud.xt[2]]]] });
    const cab = (w, key, name, short, lines) => part(w.node, { key, name, cat: "el", sys: w.sys, level: 1, anchor: [0, 0, 0], short, lines, cable: w });
    cab(fl, "fibreLink", "Fibre to ground (trailing)", "250 \xB5m G.657.A2 \xB7 pays out from the spool", ["The only link between pilot and drone: no RF emission, immune to jamming, no line-of-sight needed", "Lies on the ground behind the flight path \u2013 it can snag on trees, wires or vehicles and break", "Not re-usable once laid: budget a new spool per long flight"]);
    cab(pc, "patchCord", "Patch cord \xB7 FC/UPC", "Yellow 2 mm simplex", ["Single-mode patch cords are yellow; FC/UPC = threaded metal coupling, blue boot"]);
    cab(cr, "crsfCable", "CRSF lead (radio \u2192 ground module)", "S \xB7 + \xB7 \u2212", ["Carries the GX12 channels (CRSF) into the ground module and telemetry back to the radio screen"]);
    cab(av, "avCable", "AV cable (ground module \u2192 goggles)", "3.5 mm 4-pole", ["Pin-out: Audio L \xB7 Audio R \xB7 Video \xB7 GND (check that both ends use the same pin-out)"]);
    cab(hdc, "hdmiCable", "HDMI cable (ground module \u2192 goggles)", "Type A \u2192 Goggles X HDMI IN", ["Goggles X: select HDMI IN as the video source"]);
    return { tagged, W, GW, r2, hd, un, sma, assy, spool, smC, smH, gsG, gsC, gsH, anchor, nano, g4, fibre: fl, SPOOL };
  }
  var SERVO_POSE = {
    rf: { mount: { pos: [0, -3, 50], rot: [0, Math.PI / 2, 0] }, jr: { pos: [3, -6.5, 76], rot: [0, Math.PI, 0] } },
    of: { mount: { pos: [37, -18, 4], rot: [Math.PI / 2, 0, Math.PI / 2] }, jr: { pos: [46, -8, -18], rot: [0, Math.PI, 0] } }
  };
  function servoRouteOF(k, adapter, fc) {
    const P = fc.ud.pads;
    const pad = ["B_2", "L_+5V", "B_6"][k];
    const fp = P[pad];
    if (!Array.isArray(fp) || fp.length < 3) throw new Error("Servo route: FC pad mapping missing for " + pad);
    const o = (1 - k) * 2.54;
    const pts = [[adapter, [o, 0, 2.6]], [adapter, [o, 0.4, 8]], [44 + k * 0.6, 4, 2], [32 + k * 0.6, 14, -2], [27 + k * 0.6, 24, -6], [27 + k * 0.6, 26.5, -8]];
    pts.push(k === 2 ? [fc, [fp[0] + 5, 3.5, fp[2] + 2]] : [fc, [fp[0] + 2, 4.5, fp[2] - 5]], [fc, fp]);
    return pts;
  }

