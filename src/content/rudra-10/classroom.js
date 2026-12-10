// Exterior photographs and Orqa MRM2-10 User Manual v1.4.1, §§2.2–2.3.
const RUDRA10_COMPONENTS = [
  { id: "frame", nodes: ["upperCarbonPlate", "lowerCarbonPlate", "carbonArm", "undersideCenterBlock"], name: "Carbon-fibre frame", qty: "1 assembly", type: "Airframe", detail: "Carbon-fibre plates and arms. The documented diagonal motor spacing is 465 mm." },
  { id: "prop", nodes: ["twoBladePropeller"], name: "Two-blade propellers", qty: "4", type: "Airframe", detail: "10-inch propellers. The classroom animation illustrates differential motor response." },
  { id: "motor", nodes: ["rudra10Motor"], name: "Brushless motors", qty: "4", type: "Airframe", detail: "The specifications table lists 2814-class motors at 880 kV. The component drawing labels them 2819." },
  { id: "strap", nodes: ["wovenBatteryStrap", "batteryPad"], name: "Battery pads and straps", qty: "3 pads · 2 straps", type: "Airframe", detail: "The photographs show three grip pads and four slots in the upper plate for the two straps." },
  { id: "battery", nodes: ["rudra10Battery"], name: "Li-ion flight battery", qty: "1 · separate", type: "Electronics", detail: "The aircraft manual recommends a 6S4P pack with Samsung 40T 21700 cells. The classroom pack is sized to the deck pads and two straps." },
  { id: "power", nodes: ["rearPowerPanel"], name: "Power connector bank", qty: "3", type: "Electronics", detail: "A central XT90 and two smaller XT60 connectors sit across the rear plate." },
  { id: "fc", nodes: ["rudra10FlightController"], name: "Flight controller · FC", qty: "1", type: "Electronics", detail: "Orqa H7 QuadCore. STM32H743 Cortex-M7, ICM-42688 IMU, 30 × 30 mm mounting pattern, and 2S–6S support. The board has switchable dual camera inputs, OSD, GPS/compass and CAN interfaces, three full UARTs, eight logical motor outputs, two servo outputs, USB-C and a microSD slot." },
  { id: "esc", nodes: ["rudra10ESC"], name: "Electronic speed controller · ESC", qty: "1 assembly", type: "Electronics", detail: "Orqa ESC 3030 v2. Four-channel 70 A AM32 unit with 2S–6S support, a 30 × 30 mm mounting pattern and DShot 600/1200. Its finned heat sink sits between the ESC board and the H7 above it." },
  { id: "vtx", nodes: ["rudra10VideoTransmitter"], name: "IRONghost Air Unit DS 5W", qty: "1", type: "Electronics", detail: "Combined control receiver and analog video transmitter beside the rear power ports. Exploded View shows two control antenna leads and a separate video antenna lead. Lead curves are schematic." },
  { id: "service", nodes: ["sideAccessFrame"], name: "Service access", qty: "1 area", type: "Electronics", detail: "The component drawing identifies USB-C, DFU, and Bind controls along the body." },
  { id: "gps", nodes: ["gpsCover"], name: "GPS cover and sensors", qty: "1", type: "Electronics", detail: "The GPS module includes a compass and the aircraft has an auxiliary barometer." },
  { id: "camera", nodes: ["cameraAssembly"], name: "Orqa Justice FPV camera", qty: "1", type: "Electronics", detail: "Front-mounted 1200 TVL analog camera. The simulated video preview uses its viewpoint." },
  { id: "rx", nodes: ["receiverAntenna"], name: "Control receiver antennas", qty: "2", type: "Electronics", detail: "The two color-coded mounts serve the aircraft’s dual control link." },
  { id: "video", nodes: ["rearVideoAntenna"], name: "Analog video antenna", qty: "1", type: "Electronics", detail: "The hinged rear antenna represents the aircraft’s 5.8 GHz analog video link." },
  { id: "radio", nodes: ["radio"], name: RUDRA_CONTROLLER.name, qty: "1 demo handset", type: "Equipment", detail: "The classroom reuses the RUDRA 5 handset for visual demonstrations. Compatibility depends on the installed control module." },
  { id: "goggles", nodes: ["goggles"], name: PILOT_GOGGLES.name, qty: "1 demo headset", type: "Equipment", detail: PILOT_GOGGLES.receiver }
];

const RUDRA10_INSPECTIONS = [
  { prompt: "A propeller station shows a loose motor lead. Select the assembly you would inspect.", target: "motor", answer: "The motor and its lead are the inspection point for this fault." },
  { prompt: "The nose camera has an intermittent picture. Select the part to inspect first.", target: "camera", answer: "The FPV camera is the starting point for this simulated fault." },
  { prompt: "A damaged socket is reported on the rear deck. Select the assembly to check.", target: "power", answer: "The rear connector bank groups the three power sockets." },
  { prompt: "The headset has no simulated video. Locate the aircraft’s video antenna.", target: "video", answer: "The rear antenna is the airframe’s analog video output in the diagram." }
];
