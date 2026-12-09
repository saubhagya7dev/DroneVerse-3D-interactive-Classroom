# DroneVerse 3D Classroom

DroneVerse personal and for trainers interactive classroom

The RUDRA MR1- 5 classroom covers component identification, system diagrams, wiring exercises, and a quiz.

## Open or share

Open [the standalone classroom](release/RUDRA_MR1-5_DroneVerse_3D_Classroom.html) in a browser with WebGL 2. You can send the HTML file by itself. Its JavaScript, styles, and logo are embedded, so it can open from disk without a server.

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
| `src/environment/` | Classroom floor and catalog walls |
| `assets/` | Embedded DroneVerse logo and catalog artwork |

The first release reproduces the uploaded v19 HTML. The source sections still share v19's JavaScript scope. When adding a section, include it in build order in `scripts/build.mjs`.

Before sharing a changed release, open it from disk and exercise the affected controls. For changes to the shared scene or input handling, also check startup, component selection, exploded view, soldering lab, and quiz scoring.
