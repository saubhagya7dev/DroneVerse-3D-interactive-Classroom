// Exterior photographs and Orqa MRM2-10 User Manual v1.4.1, §§2.2–2.3.
const RUDRA10_COMPONENTS = [
  { id: "frame", nodes: ["upperCarbonPlate", "lowerCarbonPlate", "carbonArm", "undersideCenterBlock"], name: "Carbon-fibre frame", qty: "1 assembly", type: "Airframe", deck: "465 mm motor diagonal · upper and lower plates", detail: "Carbon-fibre plates and arms. The documented diagonal motor spacing is 465 mm." },
  { id: "prop", nodes: ["twoBladePropeller"], name: "Two-blade propellers", qty: "4", type: "Airframe", deck: "10-inch two-blade", detail: "10-inch propellers. The classroom animation illustrates differential motor response." },
  { id: "motor", nodes: ["rudra10Motor"], name: "Brushless motors", qty: "4", type: "Airframe", deck: "880 kV · manual lists 2814 and 2819", detail: "The specifications table lists 2814-class motors at 880 kV. The component drawing labels them 2819. X-ray separates the vented bell, stator, copper windings, bearings, shaft, washer and propeller locknut." },
  { id: "fasteners", nodes: ["plateScrew", "lowerPlateFastener", "motorMountBolt"], name: "Frame and motor screws", qty: "1 set", type: "Airframe", deck: "Recessed steel screws · frame and motor mounts", detail: "Recessed socket heads on the carbon plates and four motor-mount screws per arm are visible in the reference photos. The classroom shows the heads, threads and mounting bores. Thread pitch and lengths are visually approximated." },
  { id: "strap", nodes: ["wovenBatteryStrap", "batteryPad"], name: "Battery pads and straps", qty: "3 pads · 2 straps", type: "Airframe", deck: "Upper deck grip pads and four strap slots", detail: "The photographs show three grip pads and four slots in the upper plate for the two straps." },
  { id: "battery", nodes: ["rudra10Battery"], name: "Li-ion flight battery", qty: "1 · separate", type: "Electronics", deck: "6S4P 21700 Li-ion · recommended configuration", detail: "The aircraft manual recommends a 6S4P pack with Samsung 40T 21700 cells. The compact classroom pack sits on the deck pads beneath both straps." },
  { id: "power", nodes: ["rearPowerPanel"], name: "Power connector bank", qty: "3", type: "Electronics", deck: "1 × XT90 and 2 × XT60", detail: "A central XT90 and two smaller XT60 connectors sit across the rear plate." },
  { id: "fc", nodes: ["rudra10FlightController"], name: "Flight controller · FC", qty: "1", type: "Electronics", deck: "H7 QuadCore · STM32H743 · 30 × 30 mm", detail: "Orqa H7 QuadCore. STM32H743 Cortex-M7, ICM-42688 IMU, 30 × 30 mm mounting pattern, and 2S–6S support. The board has switchable dual camera inputs, text and graphics OSD, GPS/compass and CAN interfaces, three full UARTs, eight logical motor outputs and two servo outputs. It uses locking JST-GH connectors and includes USB-C, a BOOT button and a microSD slot for Blackbox logs." },
  { id: "esc", nodes: ["rudra10ESC"], name: "Electronic speed controller · ESC", qty: "1 assembly", type: "Electronics", deck: "ESC 3030 v2 · AM32 · 4-in-1 · 70 A per motor", detail: "Orqa ESC 3030 v2. Four-channel 70 A AM32 unit with 2S–6S support, a 30 × 30 mm mounting pattern, a locking JST-GH connector and DShot 600/1200. The aircraft manual lists 70 A continuous per motor and 80 A burst. The finned heat sink sits below the H7." },
  { id: "stackMounts", nodes: ["rudra10StackHardware"], name: "Avionics mounting hardware", qty: "4 mounts", type: "Electronics", deck: "30 × 30 mm · grommets, spacers and retainers", detail: "Inspect the modeled grommets, screws, spacers, washers and retaining nuts for the 30 × 30 mm board stack. The stack hardware illustrates the mounting arrangement and uses approximate lengths." },
  { id: "vtx", nodes: ["rudra10VideoTransmitter"], name: "IRONghost Air Unit DS 5W", qty: "1", type: "Electronics", deck: "Dual control receiver and analog transmitter", detail: "Combined dual control receiver and analog video transmitter beside the rear power ports. The finned unit has separate connections for two control antennas and one video antenna. Exploded View shows all three as schematic leads." },
  { id: "service", nodes: ["sideAccessFrame"], name: "Service access", qty: "1 area", type: "Electronics", deck: "USB-C, DFU and Bind", detail: "The component drawing identifies USB-C, DFU, and Bind controls along the body." },
  { id: "gps", nodes: ["gpsCover"], name: "GPS cover and sensors", qty: "1", type: "Electronics", deck: "GPS, compass and auxiliary barometer", detail: "The GPS module includes a compass and the aircraft has an auxiliary barometer." },
  { id: "camera", nodes: ["cameraAssembly"], name: "Orqa Justice FPV camera", qty: "1", type: "Electronics", deck: "1200 TVL analog", detail: "Front-mounted 1200 TVL analog camera. The simulated video preview uses its viewpoint." },
  { id: "rx", nodes: ["receiverAntenna"], name: "Control receiver antennas", qty: "2", type: "Electronics", deck: "Two front control receiver antenna mounts", detail: "The two color-coded mounts serve the aircraft’s dual control link." },
  { id: "video", nodes: ["rearVideoAntenna"], name: "Analog video antenna", qty: "1", type: "Electronics", deck: "Hinged rear antenna · 5.8 GHz analog", detail: "The hinged rear antenna represents the aircraft’s 5.8 GHz analog video link." },
  { id: "radio", nodes: ["radio"], name: RUDRA_CONTROLLER.name, qty: "1 demo handset", type: "Equipment", deck: "Reused RUDRA 5 controller model", detail: "The classroom reuses the RUDRA 5 handset for visual demonstrations. Compatibility depends on the installed control module." },
  { id: "goggles", nodes: ["goggles"], name: PILOT_GOGGLES.name, qty: "1 demo headset", type: "Equipment", deck: "Reused FPV.One Pilot goggles model", detail: PILOT_GOGGLES.receiver }
];

const RUDRA10_BOM_SECTIONS = [
  ["FRAME & MOUNTING", [
    ["Carbon-fibre airframe", "465 mm motor diagonal"],
    ["Propellers", "4 × 10-inch two-blade · 2 CW and 2 CCW"],
    ["Motor reference", "880 kV · 2814 in specifications, 2819 in drawing"],
    ["Battery retention", "2 straps and 3 deck pads"],
    ["Stack hardware", "30 × 30 mm mounting pattern"]
  ]],
  [RUDRA_CONTROLLER.name.toUpperCase(), [
    ["Dimensions", RUDRA_CONTROLLER.shell], ["Weight", RUDRA_CONTROLLER.weight],
    ["Charging", RUDRA_CONTROLLER.charge], ["Reference module", RUDRA_CONTROLLER.radio]
  ]],
  ["ELECTRONICS & POWER", [
    ["H7 QuadCore", "STM32H743 · ICM-42688 IMU · microSD"],
    ["ESC 3030 v2", "4-in-1 AM32 · 70 A continuous per motor"],
    ["IRONghost Air Unit DS 5W", "Dual control receiver · analog video"],
    ["FPV camera", "Orqa Justice · 1200 TVL analog"],
    ["Navigation", "GPS, compass and auxiliary barometer"],
    ["Recommended battery", "6S4P Li-ion · Samsung 40T 21700 · supplied separately"],
    ["Rear connector bank", "1 × XT90 and 2 × XT60"]
  ]],
  [PILOT_GOGGLES.name.toUpperCase(), PILOT_GOGGLES.specs],
  ["SIMULATED SIGNAL FLOW", [
    ["Control", "Handset → Air Unit → FC"],
    ["Motor commands", "FC → ESC → four motors"],
    ["FPV video", "Camera → FC → Air Unit → goggles"],
    ["Navigation", "GPS and compass → FC"],
    ["Power", "Battery → rear power bank"]
  ]]
];

const RUDRA10_BOM_SOURCES = "Sources · Orqa MRM2-10 v1.4.1, H7 QuadCore v1.1, ESC 3030 v2 v1.3 and IRONghost Air Unit DS 5W v1.1.";

const RUDRA10_INSPECTIONS = [
  { prompt: "A propeller station shows a loose motor lead. Select the assembly you would inspect.", target: "motor", answer: "The motor and its lead are the inspection point for this fault." },
  { prompt: "The nose camera has an intermittent picture. Select the part to inspect first.", target: "camera", answer: "The FPV camera is the starting point for this simulated fault." },
  { prompt: "A damaged socket is reported on the rear deck. Select the assembly to check.", target: "power", answer: "The rear connector bank groups the three power sockets." },
  { prompt: "The headset has no simulated video. Locate the aircraft’s video antenna.", target: "video", answer: "The rear antenna is the airframe’s analog video output in the diagram." }
];

// Assembly labels have shorter wording than the parts list and point to visible surfaces.
const RUDRA10_LABELS = {
  frame: { title: "Top plate (cover)", anchor: [44, 3.6, -76], key: true },
  prop: { title: "10-inch propeller", anchor: [25, 3.5, 0], stations: true },
  motor: { title: "Motor", anchorNode: "propSeat", anchor: [0, 1.4, 0], key: true, stations: true },
  fasteners: { title: "Frame screws", anchor: [0, 1, 0] },
  strap: { title: "Battery straps", anchorNode: "strapBuckle", anchor: [-24, 105, -29] },
  battery: { title: "Battery · Li-ion pack", anchor: [0, 31, 0], key: true },
  power: { title: "Rear power bank", anchor: [15, 6.4, 0], key: true },
  fc: { title: "Flight controller", anchor: [0, 2, 0], key: true, internal: true, short: "H7 QuadCore" },
  esc: { title: "ESC", anchorNode: "escHeatSink", anchor: [0, 3.3, 0], key: true, internal: true, short: "3030 v2" },
  stackMounts: { title: "Board mounts", anchor: [-15, 14, -15], internal: true },
  vtx: { title: "IRONghost Air Unit", anchor: [0, 12.4, 0], key: true, internal: true, short: "DS 5W" },
  service: { title: "Service access", anchor: [-1.5, 1, 0] },
  gps: { title: "GPS module", short: "GPS and compass", anchor: [0, 48.7, 0], key: true },
  camera: { title: "FPV camera", anchorNode: "camGlass", anchor: [0, 0, 0], key: true, short: "Orqa Justice" },
  rx: { title: "Control antenna", anchorNode: "antennaSaddle", anchor: [0, 5, 0], key: true, each: true },
  video: { title: "Video antenna", anchorNode: "roundedAntennaCap", anchor: [0, 5, 0], key: true },
  radio: { title: "RUDRA 5 Controller", anchor: [0, 60, -8], key: true },
  goggles: { title: "FPV.One Pilot Goggles", anchor: [0, 62, 0], key: true }
};

// Targets are component meshes or groups. Offsets are in the target's local coordinates.
const RUDRA10_DETAIL_LABELS = {
  frame: [
    ["Upper plate", "upperCarbonPlate", [18, 3, -27], "Carbon-fibre deck with two pairs of strap slots."],
    ["Lower plate", "lowerCarbonPlate", [13, 0, 31], "Lower carbon-fibre plate enclosing the central stack."],
    ["Arm laminate", "armLaminate", [112, 7, 0], "Carbon-fibre arm supporting a motor station."],
    ["Underside mount", "beveledMount", [0, 0, -18], "Central block below the lower carbon plate."]
  ],
  motor: [
    ["Vented bell", "ventedMotorCrown", [10, 2, 0], "The rotor bell has three openings over the windings."],
    ["Copper windings", "copperWindings", [11, 14, 0], "Copper coils around the laminated stator teeth."],
    ["Stator core", "motorStatorCore", [0, 6, 0], "Stationary laminated core inside the rotor."],
    ["Bearing", "bearingOuterRace", [0, 1.1, 0], "Supports the shaft while the rotor turns."],
    ["Threaded shaft", "shaftThread", [0, 36, 0], "Retains the propeller hardware."],
    ["Prop washer", "propWasher", [0, 0.4, 0], "Seats under the locknut."],
    ["Prop locknut", "propNut", [0, 4.2, 0], "Retains the propeller and washer."]
  ],
  prop: [
    ["Prop washer", "propWasher", [0, 0.4, 0], "Seats under the locknut."],
    ["Prop locknut", "propNut", [0, 4.2, 0], "Holds the propeller on the motor shaft."],
    ["Locking insert", "propLockRing", [0, 0.4, 0], "The locking insert sits at the top of the nut."]
  ],
  strap: [
    ["Strap buckle", "strapBuckle", [-24, 105, -28], "The clasp secures the strap over the battery."],
    ["Grip pad", "batteryPad", [16, 3, 57], "The pads support the pack on the top plate."]
  ],
  camera: [
    ["Camera lens", "camGlass", [0, 0, -5], "Front lens of the Orqa Justice analog camera."],
    ["Lens guard", "lensBumper", [9.1, 2.9, 0], "The guard projects ahead of the lens."]
  ],
  gps: [
    ["GPS enclosure", "facetedCap", [-14, 6.5, 8], "Protective housing above the navigation sensors."],
    ["Cover fastener", "coverFastener", [0, 1.5, 0], "Recessed screw retaining the cover."]
  ],
  battery: [["Rear power plug", "batteryPowerPlug", [0, 4, 0], "The modeled battery lead terminates at the rear power bank."]],
  power: [
    ["Centre XT90", "yellowSocket", [0, 3.2, 0], "The larger socket at the centre of the rear bank."],
    ["Outer XT60 sockets", "yellowSocket", [-17, 3.1, 0], "The two smaller sockets flank the centre connector."]
  ],
  fc: [
    ["STM32H743", "STM32H743", [0, 1.35, 0], "The main Cortex-M7 flight processor.", { designator: true }],
    ["ICM-42688 IMU", "ICM42688", [0, 0.9, 0], "The board’s inertial measurement unit.", { designator: true }],
    ["OSD circuitry", "videoProcessor", [0, 1.12, 0], "Represents the circuitry for the analog on-screen overlay.", { designator: true }],
    ["USB-C", "usbCShell", [3.6, 0.7, 0], "USB service receptacle on the board edge."],
    ["BOOT button", "bootActuator", [0, 0.24, 0], "Board-level boot button beside USB-C."],
    ["Camera connector", "cameraHousing", [-2.7, 1.35, 0], "The board groups its camera inputs here."],
    ["ESC connector", "escHousing", [2, 1.35, 0], "The modeled interconnect to the ESC."],
    ["Navigation connector", "navigationHousing", [0, 1.35, 0], "The FC interface for the GPS and compass."],
    ["Video connector", "vtxHousing", [0, 1.35, 0], "The modeled Air Unit harness connection."],
    ["microSD holder", "microSDHolder", [0, -0.85, 0], "Storage for Blackbox logs.", { face: "bottom" }],
    ["Servo connector", "servoHousing", [0, 1.25, 0], "The underside servo interface.", { face: "bottom" }]
  ],
  esc: [
    ["Finned heatsink", "escHeatSink", [0, 4.5, 0], "The removable classroom heatsink exposes the power stages."],
    ["Power stages", "powerStage", [0, 1.15, 0], "These components switch power for the motors.", { designator: true }],
    ["Motor pad banks", "edgeContact", [0, 0.24, 0], "The two banks of pads sit along the board edges."],
    ["Battery power pads", "powerContact", [0, 0.27, 0], "The larger pads are the ESC’s power input."],
    ["FC connector", "escLockingHousing", [0, 1.45, 0], "The model’s ESC-to-FC interconnect."],
    ["Gate driver packages", "gateDriver", [0, 0.86, 0], "Modeled switching-stage detail on the underside.", { face: "bottom", designator: true }]
  ],
  stackMounts: [
    ["Socket screw", "stackScrew", [0, 1.45, 0], "An elongated screw represents the board stack mount."],
    ["Retaining nut", "stackLocknut", [0, 4, 0], "The retaining nut sits above the washer."],
    ["Flat washer", "stackWasher", [0, 0.4, 0], "The washer spreads load across the mount."],
    ["Spacer", "stackSpacer", [0, 4.8, 0], "The spacer keeps the avionics boards separated."]
  ],
  vtx: [
    ["Heat-dissipation fins", "airUnitCoolingFins", [0, 12.4, 0], "Fins are modeled from the Air Unit enclosure drawings."],
    ["Control antenna 1", "airUnitControlSocket", [0, 0.9, 0], "One of the two modeled control antenna fittings.", { index: 0 }],
    ["Control antenna 2", "airUnitControlSocket", [0, 0.9, 0], "The second modeled control antenna fitting.", { index: 1 }],
    ["Video antenna socket", "airUnitVideoSocket", [0, 0.9, 0], "Fitting for the rear video antenna lead."],
    ["Air Unit harness", "airUnitHarnessHousing", [0, 1.4, 0], "The molded connector housing for the aircraft harness."]
  ],
  rx: [
    ["Antenna tip", "whipTip", [0, 4.5, 0], "End of the visible control antenna whip."],
    ["Antenna saddle", "antennaSaddle", [0, 6.5, 0], "The saddle holds the whip against the support."],
    ["Threaded mount", "threadedBase", [0, 2.5, 0], "The antenna attaches at the marked front mount."]
  ],
  video: [
    ["Antenna cap", "roundedAntennaCap", [0, 7, 0], "Upper end of the rear video antenna."],
    ["Hinged mount", "hinge", [0, 9, 0], "The support pivots at the rear bracket."],
    ["Connector collar", "connectorGrip", [0, 2.5, 0], "The grip sits immediately above the hinge."]
  ],
  radio: [
    ["Left gimbal", "hallGimbal", [0, 14, 0], "Throttle and yaw in the classroom controls.", { index: 0 }],
    ["Right gimbal", "hallGimbal", [0, 14, 0], "Pitch and roll in the classroom controls.", { index: 1 }],
    ["Rear radio module", "rearRadioModule", [0, 2, 0], "The shared controller model has a removable rear module.", { face: "rear" }]
  ],
  goggles: [
    ["Receiver bay", "receiverBay", [0, 3, -2.5], "The analog receiver is shown in the side bay."],
    ["Menu joystick", "menuJoystick", [0, 2, 0], "Menu input on the headset shell."],
    ["Eyepieces", "opticalAssembly", [0, 0, 0], "The lenses sit inside the padded faceplate.", { face: "rear" }],
    ["IPD slider", "ipdSlider", [0, 0, 0], "The slider adjusts the distance between the eyepieces.", { face: "rear" }]
  ]
};

const RUDRA10_CABLE_LABELS = {
  FcEsc: ["FC to ESC", "control", true], CameraFc: ["Camera to FC", "video", true],
  AirUnitFc: ["FC and Air Unit", "control", true], BatteryPower: ["Battery to power bank", "power", true],
  PowerBankEsc: ["Power bank to ESC", "power"], PowerBankAirUnit: ["Power bank to Air Unit", "power"],
  GpsFc: ["GPS to FC", "data"], ControlLink1: ["Control antenna 1 lead", "control"],
  ControlLink2: ["Control antenna 2 lead", "control"], VideoLink: ["Video antenna lead", "video", true],
  EscMotor1: ["Motor 1 bundle", "control"], EscMotor2: ["Motor 2 bundle", "control"],
  EscMotor3: ["Motor 3 bundle", "control"], EscMotor4: ["Motor 4 bundle", "control"]
};
