import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { Script } from "node:vm";

const root = new URL("../", import.meta.url);
const releaseName = "release/RUDRA_MR1-5_DroneVerse_3D_Classroom.html";
const release = new URL(releaseName, root);

// v19's sections share a scope and initialize in this order.
const classroomSections = [
  "engine/math.js",
  "engine/gl.js",
  "engine/geometry.js",
  "engine/textures.js",
  "aircraft/shared/kit.js",
  "aircraft/shared/parts.js",
  "aircraft/rudra-mr1-5/electronics.js",
  "aircraft/rudra-mr1-5/airframe.js",
  "aircraft/rudra-mr1-5/wiring.js",
  "aircraft/shared/analog.js",
  "aircraft/shared/fibre.js",
  "aircraft/rudra-mr1-5/variants.js",
  "aircraft/rudra-mr1-5/accessories.js",
  "aircraft/rudra-mr1-5/controller.js",
  "aircraft/rudra-mr1-5/goggles.js",
  "aircraft/rudra-10/airframe.js",
  "aircraft/rudra-10/air-unit.js",
  "aircraft/rudra-10/electronics.js",
  "aircraft/rudra-10/classroom-scene.js",
  "environment/tabletop.js",
  "environment/showroom.js",
  "content/rudra-mr1-5/guides.js",
  "content/rudra-mr1-5/configuration.js",
  "content/rudra-10/classroom.js",
  "features/classroom-ui.js",
  "features/rudra-10-classroom.js",
  "features/soldering-lab.js",
  "app/classroom.js",
];

async function readSource(path) {
  return (await readFile(new URL(path, root), "utf8")).replaceAll("\r\n", "\n");
}

const [template, css, diagnostics, logo, tableMark, hero, terrain, lightHero, lightTerrain, tabletop, rudra10Cinematic, rudra10Sunset, sections] = await Promise.all([
  readSource("src/index.html"),
  readSource("src/styles/classroom.css"),
  readSource("src/app/startup-diagnostics.js"),
  readFile(new URL("assets/droneverse-logo.svg", root)),
  readSource("assets/droneverse-table-mark.svg"),
  readFile(new URL("assets/showroom-flight-mural.jpg", root)),
  readFile(new URL("assets/showroom-terrain.jpg", root)),
  readFile(new URL("assets/showroom-flight-mural-light.jpg", root)),
  readFile(new URL("assets/showroom-terrain-light.jpg", root)),
  readFile(new URL("assets/tabletop-wireframes.png", root)),
  readFile(new URL("assets/showroom-rudra-10-cinematic.jpg", root)),
  readFile(new URL("assets/showroom-rudra-10-sunset.jpg", root)),
  Promise.all(classroomSections.map((section) => readSource("src/" + section))),
]);

const svgData = (svg) => "data:image/svg+xml;base64," + Buffer.from(svg).toString("base64");
const html = template
  .replace("{{CLASSROOM_CSS}}", () => css)
  .replace("{{STARTUP_DIAGNOSTICS}}", () => diagnostics)
  .replace("{{CLASSROOM_JS}}", () => sections.join(""))
  .replaceAll("{{DRONEVERSE_LOGO}}", () => "data:image/svg+xml;base64," + logo.toString("base64"))
  .replaceAll("{{DRONEVERSE_LOGO_LIGHT}}", () => "data:image/svg+xml;base64," + Buffer.from(logo.toString("utf8").replaceAll('"white"', '"black"')).toString("base64"))
  .replace("{{TABLE_MARK_LIGHT}}", () => svgData(tableMark.replace("#ffb801", "#b87800")))
  .replace("{{TABLE_MARK_DARK}}", () => svgData(tableMark.replace("#1b2023", "#e2e9ed")))
  .replaceAll("{{SHOWROOM_RUDRA10_CINEMATIC}}", () => "data:image/jpeg;base64," + rudra10Cinematic.toString("base64"))
  .replaceAll("{{SHOWROOM_RUDRA10_SUNSET}}", () => "data:image/jpeg;base64," + rudra10Sunset.toString("base64"))
  .replaceAll("{{SHOWROOM_HERO}}", () => "data:image/jpeg;base64," + hero.toString("base64"))
  .replaceAll("{{SHOWROOM_TERRAIN}}", () => "data:image/jpeg;base64," + terrain.toString("base64"))
  .replaceAll("{{SHOWROOM_HERO_LIGHT}}", () => "data:image/jpeg;base64," + lightHero.toString("base64"))
  .replaceAll("{{TABLETOP_WIREFRAMES}}", () => "data:image/png;base64," + tabletop.toString("base64"))
  .replaceAll("{{SHOWROOM_TERRAIN_LIGHT}}", () => "data:image/jpeg;base64," + lightTerrain.toString("base64"));

if (/\{\{[A-Z_]+\}\}/.test(html)) {
  throw new Error("The release contains an unresolved build placeholder.");
}

const script = html.match(/<script>\n([\s\S]*)<\/script>/)?.[1];
if (!script || /<\/script/i.test(script)) {
  throw new Error("Expected one inline classroom script.");
}
new Script(script, { filename: releaseName });

const expected = Buffer.from(html);
const current = await readFile(release).catch((error) => {
  if (error.code !== "ENOENT") throw error;
  return null;
});

if (process.argv.includes("--check")) {
  if (!current?.equals(expected)) {
    throw new Error("The shareable HTML is out of date. Run node scripts/build.mjs.");
  }
  console.log("Verified " + releaseName);
} else {
  if (!current?.equals(expected)) {
    await mkdir(new URL("./", release), { recursive: true });
    const temporary = new URL(releaseName + "." + process.pid + ".tmp", root);
    await writeFile(temporary, expected, { flag: "wx" });
    try {
      await rename(temporary, release);
    } finally {
      await rm(temporary, { force: true });
    }
  }
  console.log("Built " + releaseName);
}
