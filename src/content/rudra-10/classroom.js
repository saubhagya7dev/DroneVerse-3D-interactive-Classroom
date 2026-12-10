// Exterior photographs and Orqa MRM2-10 User Manual v1.4.1, §§2.2–2.3.
const RUDRA10_COMPONENTS = [
  { id: "frame", nodes: ["upperCarbonPlate", "lowerCarbonPlate", "carbonArm", "undersideCenterBlock"], name: "Carbon-fibre frame", qty: "1 assembly", type: "Airframe", detail: "Carbon-fibre plates and arms. The documented diagonal motor spacing is 465 mm." },
  { id: "prop", nodes: ["twoBladePropeller"], name: "Two-blade propellers", qty: "4", type: "Airframe", detail: "10-inch propellers. The classroom animation illustrates differential motor response." },
  { id: "motor", nodes: ["rudra10Motor"], name: "Brushless motors", qty: "4", type: "Airframe", detail: "The specifications table lists 2814-class motors at 880 kV. The component drawing labels them 2819." },
  { id: "strap", nodes: ["wovenBatteryStrap", "batteryPad"], name: "Battery pads and straps", qty: "3 pads · 2 straps", type: "Airframe", detail: "The photographs show three grip pads and four slots in the upper plate for the two straps." },
  { id: "power", nodes: ["rearPowerPanel"], name: "Power connector bank", qty: "3", type: "Electronics", detail: "A central XT90 and two smaller XT60 connectors sit across the rear plate." },
  { id: "fc", nodes: ["rudra10FlightController"], name: "H7 QuadCore flight controller", qty: "1", type: "Electronics", detail: "The manual specifies an STM32H743 processor. Exploded View shows an illustrative board layer." },
  { id: "esc", nodes: ["rudra10ESC"], name: "AM32 electronic speed controller", qty: "1 assembly", type: "Electronics", detail: "The 30 × 30 system controls the motors. Exploded View shows its position schematically." },
  { id: "vtx", nodes: ["rudra10VideoTransmitter"], name: "Analog video transmitter", qty: "1", type: "Electronics", detail: "The manual lists an onboard 5.8 GHz analog video transmitter. Its board in Exploded View is illustrative." },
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
