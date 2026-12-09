# DroneVerse 3D Classroom

DroneVerse personal and for trainers interactive classroom

The RUDRA MR1- 5 classroom covers component identification, system diagrams, wiring exercises, and a quiz.

## Open or share

Open [the standalone classroom](release/RUDRA_MR1-5_DroneVerse_3D_Classroom.html) in a browser with WebGL 2. You can send the HTML file by itself. Its JavaScript, styles, and artwork are embedded, so it can open from disk without a server.

## Edit and build

Use Node.js to run the build from the project directory. The build has no package dependencies.

```sh
node scripts/build.mjs
node scripts/build.mjs --check
```

The first command updates the HTML in `release/` at the same path. The second checks that the release matches the source and that the bundled script parses. Make changes in `src/` or `assets/` and include the refreshed release with each verified change.

| Location | What to edit |
| --- | --- |
| `src/index.html` and `src/styles/` | Page markup and visual styles |
| `src/engine/` | WebGL, geometry, textures, and math |
| `src/aircraft/rudra-mr1-5/` | Airframe, electronics, wiring, and accessories |
| `src/aircraft/shared/` | Reusable parts and legacy equipment models |
| `src/content/rudra-mr1-5/` | Component guides and configuration references |
| `src/features/` | Classroom UI and soldering lab |
| `src/app/` | Startup diagnostics, scene state, and input handling |
| `src/environment/` | Classroom floor, murals, and airframe graphics |
| `assets/` | Embedded DroneVerse logo and showroom murals |

The first release reproduces the uploaded v19 HTML. The source sections still share v19's JavaScript scope. When adding a section, include it in build order in `scripts/build.mjs`.

Before sharing a changed release, open it from disk and exercise the affected controls. For changes to the shared scene or input handling, also check startup, component selection, exploded view, soldering lab, and quiz scoring.

## Showroom artwork

The murals were made with built-in ImageGen. The airframe study and floor markings are drawn in the classroom. The build embeds both murals in the standalone HTML.

**Flight mural prompt**

Use case: ads-marketing. Create a new, text-free wide landscape mural for a premium DroneVerse aviation classroom. The supplied references are style cues. Use the compact square-guard carbon FPV quadcopter in the RUDRA 5 reference as the visual subject, with clear three-blade props, two striped battery straps, a single forward camera and a short rear antenna. Frame it alone on the right half, big and tack sharp, at a low three-quarter angle on an unoccupied dark stone overlook in misty mountain terrain. The left 45% should be dark quiet negative space for typography to be added in code. Use warm gold dawn rim light, deep charcoal, restrained blue-grey shadows, realistic materials, and a refined high-contrast editorial photography finish. Wide 2:1 composition, flat full-bleed art viewed directly, edge-safe subject. No text, logo, symbols, type, people, military emblems, overlays or frames.

**Terrain mural prompt**

Use case: illustration-story. Create a new, text-free panoramic backdrop for a premium aviation engineering display based on the supplied DroneVerse style references. Show only layers of remote mountain terrain, nearly black foreground slopes, indigo mist, a low cool backlight and subtle amber glow far on the horizon. Rich realistic rock contours and atmospheric depth, restrained contrast and plenty of quiet dark area for clean engineering line art and lettering added later in code. Wide 2:1 landscape, direct flat artwork, no frames, letters, symbols, products, people or buildings.
