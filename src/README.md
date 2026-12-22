# Eternal Patrol: Adriatic — Career and coastal update

An original, fictional single-player submarine game built with Three.js, TypeScript, Web Audio and the Adriatic map from 0xCardiE/adriatic1575. Open Eternal-Patrol-Adriatic.html in a modern WebGL 2 browser. The game embeds the charts, depth survey, terrain, artwork, fonts and code. Use the title screen's Captain’s Manual for the complete controls and patrol guide.

The game has six starting areas, three fictional hulls, a dated career, eleven convoy missions, nine special assignments and a practice run. The navigable area spans the Adriatic and extends to the Ionian islands. Patrol and career include 72 service vessels on recurring port routes in addition to the local group. Training and standalone encounters have their own casts. The boat follows a queue of straight route legs. Combat is a fictional points mechanic. This game does not model historical weapons, actual ship performance, or historical battles.

The game stores automatic and numbered saves locally. Export JSON to move between browsers. Saves from the earlier photography prototype are incompatible.

Read COVERAGE.md for the feature-by-feature comparison with the research and screenshots. The simulation includes one captain, leaks and outages, weather fronts, settlements, port registers, a watch manual and offline synthesized reports. Other features include real-time optical stations, a four-position loading display, animated weather, non-looping sea audio, a five-compartment damage station, base resupply and refits.

## Build

Use Node.js 22+ and Python 3.10+. Unzip into a work directory and run

    npm ci
    python3 build.py

The result is ../output/Eternal-Patrol-Adriatic.html. To host the game at the root URL, copy that HTML to ../output/index.html and place the supplied Source.zip beside it for the optional download link. Run

    python3 -m http.server 3000 --directory ../output

Open http://localhost:3000/ in a browser. The Playwright check uses /usr/bin/chromium, localhost port 3000 and the index page. Run node verify.cjs to exercise a practice session. Run node check.cjs for desktop screenshots.

## Files

- conditions.ts sets daylight and weather. instruments.ts draws the extra gauges, bridge and cutaway.
- game.ts handles the watch clock, boat orders, encounters, stations and local saves.
- world.ts indexes shorelines, reads tiled bathymetry and provides terrain samples.
- view.ts renders the sky, sea, terrain, ships and effects.
- sound.ts synthesizes the engine, water, ballast and action sounds.
- manual.ts contains the 19 chapters of the in-game guide.
- index.html and style.css define the instrument panels, menus and layout.
- cover.jpg is original generated menu art.

## Chart data and licenses

The included map.json, depth.gz, relief.gz and tiles are the adriatic.json, depth.bin.gz, terrain/overview.bin.gz and selected terrain/1 tiles from https://github.com/0xCardiE/adriatic1575/tree/main/game/public/maps . terrain.json is the original terrain index.

Coastline © OpenStreetMap contributors, ODbL 1.0, https://www.openstreetmap.org/copyright . The bundled chart includes all 2,040 polygon rings and 71 named ports. Depth from EMODnet Bathymetry, CC BY 4.0, https://creativecommons.org/licenses/by/4.0/ . Terrain from Copernicus GLO-30 © DLR e.V. 2010–2014 and © Airbus Defence and Space GmbH 2014–2018, provided under COPERNICUS by the European Union and ESA.

The 480 m world grid and selected 120 m tiles are interpolated and stylized for the scene. The shallow-water survey supplements the relief grid. Deep soundings are capped at 300 m. The data and synthetic port approaches are for gameplay only. Never use as a navigation chart.

Three.js and bundled font licenses are in NOTICES.txt.

Additional browser checks include node audio.cjs for sound output and muting, and node long.cjs for accelerated chart navigation. These checks use the same local setup as verify.cjs.

Use node stations.cjs to exercise all stations including a drill and chart visit. Use node modes.cjs for training, career and standalone encounters. The tests take screenshots in the working directory.


## Simulation files

- crew.ts manages leaks, recovery and motion. repairs.ts builds the repair list and gives the crew its next job.
- traffic.ts uses lanes.json for regular sailings and local routes. harbour.ts renders stylized settlements and beacons near ports.
- voices.json contains 21 offline Kokoro clips. The game plays the bundled audio with Web Audio.
- The data files are included. Optional route regeneration uses bash paths.sh after building. To render the voice lines again, install kokoro-onnx==0.6.1 and FFmpeg, download kokoro-v1.0.onnx and voices-v1.0.bin from the [v1.0 model release](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0) outside the repository and run `python3 voices.py /path/to/models`. The voice is am_michael at speed 1.0.
- node watch.cjs checks career orders, a first hit, leave, single command, damage and save recovery. node routes.cjs checks manual length and saved chart legs.
- Keep a backup of earlier saves. Importing a third-edition patrol initializes command and schedules and can reposition its traffic.

## Eighth edition

The top bar switches from Scope to Bridge at zero depth. Gun Deck is available only while fully surfaced. Chart and Stations remain available at any depth. Run `node watch-view.cjs` to test these transitions and save restoration. Run `node binoculars.cjs` to check the binoculars, mobile controls and event sounds. The camera icon opens the orbit and stern views. The stern view shows animated propellers. Press X to switch back. Scope, Gun Deck, Bridge and the exterior camera run at normal speed. The chart and interior stations have time controls with a 60× maximum.

Tap a reading to set a precise order. orders.ts provides the draggable compass, telegraph and depth gauge, held buttons and instrument markers. The scope readout separates heading, viewing angle and offset. Align or F turns the boat toward the current viewing angle. The BOW marker tracks heading on the compass strip. Select it to turn the glass to the bow. Chart wheel zoom follows the boat. Run node display.cjs to check incoming warnings and zoom. interface.ts provides the custom option picker. Run node menu.cjs to check career progress, missions, steering and the outdoor deck view. Run node controls.cjs against the hosted build to check the controls, cameras and narrow layouts.
Actions use fictional geometry and compressed time. No timing meter, distance selector or selected contact is required. Multiple wakes can travel independently. A convoy can split up and rejoin its original route. Its escort can leave the route to pursue the player. A sinking vessel stays visible for up to 70 game seconds. Training retains stationary practice ships.

Run node events.cjs to exercise collisions, misses, optional failures, escape and escort behavior in six areas. Run node services.cjs for regular traffic. Run node verify.cjs against the hosted build to exercise the navigation, cameras, open-water actions, saves and mobile layout. The three hull choices use different performance settings and share a stylized exterior.

## Fleet and sound update

Open **Ship gallery** from the main menu to rotate the original ship meshes. The gallery and patrol renderer share geometry from fleet.ts. The sea and moving waterline use a common swell pattern. Hull motion uses 27 samples and a smoothed bank during turns. This is a visual approximation of buoyancy. The two close camera modes still use the existing submarine model.

Visual references include [SS Jeremiah O’Brien](https://commons.wikimedia.org/wiki/File:Jeremiah_O.Brien_2022-c.jpg), [Hat Creek](https://commons.wikimedia.org/wiki/File:Type_T2-SE-A1_tanker_Hat_Creek_underway_at_sea_on_16_August_1943.jpg), [HMCS Regina](https://commons.wikimedia.org/wiki/File:HMCS_Regina_K234_CT-252.jpg) and the [Three.js water masking discussion](https://discourse.threejs.org/t/parametric-boat-with-dynamic-water-masking/88150). No photos or marketplace meshes are embedded.

Run `node fleet.cjs` to check the gallery, mission start, exposure state and return to submerged play. Practice remains a separate exercise. Existing saves preserve their current depth.

### Exterior checks

Run `node screws.cjs` to test the full swept radius of both rotors against the hull. With the built game served on port 3000, run `node exterior.cjs` for the waterline, damage, mobile layout, and travel at 13 and 14 kt. The test compares positions with elapsed game time and checks both stationary and moving lookout reports.

### Scope motion and deck animation

With the game on port 3000, run `node sea-motion.cjs` to sample consecutive sea frames at 8 m and 9 kt across all three zoom settings. The test checks temporal contrast in a water-only crop. Run `node deck-view.cjs` for the rotating mount, shot animation and portrait layout. Set `CAPTURE` to a temporary path prefix to save the frames.

### Ship waterline and sinking checks

Run `node bow-view.cjs` to check the bow foam as an approaching vessel crosses the centre line at 2× and 4×. The test compares frames with nearly identical geometry and a fixed wave clock, then tests the particle loops. Run `node loss-view.cjs` to check flame pixels during a broadside sinking. Both tests take an optional `CAPTURE` path prefix. With the build on port 3000, `node sinking.cjs` checks the metal resonance channels during a saved sinking.

Run `node classes.cjs` with the preview on port 3000 to test the six models, recognition challenge and three new mission reloads. Independent class ratings live in ships.ts. Regular services and mission formations follow the slowest vessel.

## Coastal scenery

The port renderer uses chart land polygons to orient waterfronts and the terrain height field to seat buildings. Town layouts, piers, fishing craft, towers and beacon positions are procedural scenery. They do not change navigation, collision or mooring coordinates. Run `node harbours.cjs` to check every port for a land anchor, finite geometry, submerged visibility and release of distant town meshes.

Run `node onboarding.cjs` to check the opening crossings for both patrols, all six areas and three hulls, plus attack resolution, decoys, gun splash reports and survivor timers.

### Animated scenery

- `life.ts` batches articulated deck and shore figures, crane parts and fishing launches. Their positions use local ship or quay coordinates. The harbour renderer checks for open water before creating a launch route. Fishing boats are scenery and stay off the tactical chart.
- `scenery.ts` follows the terrain mesh for tree placement. The underwater camera uses the chart depth grid for the bottom, rocks and seagrass. Completed sinkings leave a procedural wreck based on the saved course and hull scale. Old wreck records use a default heading and size. These visual details do not change collision or depth calculations.
- `foundering.ts` uses short density samples inside billboard plumes. Wind also drives the flames and funnel exhaust.

Run `node scenery.cjs` to sample harbour motion and check crew poses, wind and wreck timing. Run `node loss-view.cjs` to verify fire visibility during a sinking in WebGL.

### Submarine shelters

The first two career watches offer **Watch departure** when the assigned port has a pen. **Take the scope** still starts immediately. Later career departures and resupply stops at these bases play a skippable 14-second sequence. The camera follows a temporary copy of the boat while the simulation clock stays fixed.

Komiža, Vis and Kotor have hillside shelters. Pula, Trieste, Brindisi and Bari have industrial pens. These are fictional scenery placed near the chart shoreline. Navigation, docking triggers and soundings still use the original port approaches.

Run `node pens-view.cjs` to check the seven launch paths and render the shelters. With the game on localhost:3000, run `node departure.cjs` to check the opening watch, skipping and the next chart route.


## Career and coastal update

- `voyages.ts` defines nine service orders, boarding and observation rules, and the career archive. The first two watches still begin at an interception. The first optional posting can be requested after the second watch.
- `presentation.ts` draws a schematic briefing and runs the naval station, illustrated using the same real-time renderer as the main menu. The quay camera travels between fixed bow, midships and stern viewpoints.
- `adriatic.ts` renders ambient traffic, wildlife, rescue markers and debris. Ferries are scenic. `airraid.ts` moves the aircraft, the bombs and the air-dropped torpedoes. `flak.ts` moves the flak shells and holds the ammunition. `airview.ts` draws all of them. Run `node air-test.cjs` to test the raids and the flak gun. Port-specific architecture in `landmarks.ts` uses approximate local silhouettes on available building plots. The sky and water effects are procedural.
- The follow camera and photo mode are optional in the watch menu. The career film uses log entries, and patrol replay uses sampled positions. Neither records video.
- Run `node voyages.cjs` from this folder to exercise all nine routes with accelerated test ticks, then inspect camera transitions and career save/resume. Set CAPTURE to a path prefix for screenshots. Like the other browser checks, this uses Chromium and Playwright.

## Graphics, sea trials and maintenance

The standalone comparison in `output/Comparison.html` pairs staged game renders with those from 1166fe6. Run `node bench.cjs tag-` from src to capture the seeded scenes in /tmp. Each scene uses 960 × 540 and the spectral ocean. The console reports milliseconds per frame, averaging three synchronous renders after warm-up, including one pixel readback per frame. Software WebGL timings are machine-specific. Use a longer run on your GPU to assess playability.

`node ride.cjs` measures RMS heave error against a wave plane fitted across the hull and RMS vertical acceleration from centered second differences. The reference course is due east at 7.2 m/s, sampled at 15 Hz for 36 seconds. The first four seconds are excluded. This measures the game model's response, not agreement with instrumented submarines. The heavy sea reference changed from 0.20165 m to 0.18298 m error and from 0.17945 m/s² to 0.16530 m/s² acceleration. `node hull-motion.cjs` checks frame-rate independence and hull inclinations.

`node maintenance.cjs` covers interrupted work, kit progress, repair time and switching commands. Yard progress is tracked by boat model. Selecting another command or taking leave advances work on idle hulls. Music can be disabled independently from the watch menu. The adaptive score and pressure sounds are synthesized.

## Graphics checks

Run `node quality.cjs` with the latest game served at localhost on port 3000. It switches all four profiles during a patrol, checks sampling and stats, and reloads the game to test saved preferences. Run `node scenery.cjs` and `node loss-view.cjs` for scenery and fire checks.

The paired captures use `visuals.cjs`. For the earlier build, copy the harness into the d3400d4 source directory, remove the graphics import and setLevel call, and omit the type field on the staged wreck. Run `node visuals.cjs old30- >/tmp/old30`. In the updated source run `node visuals.cjs final30- >/tmp/final30`, then `python3 visual_report.py`. Use the same browser and device for both runs and run the scenes separately from other tests. The report uses software rendering and GPU readback, so its timings are useful for comparing these scenes only.

## Motion trials and command checks

Use Node.js, Chromium with SwiftShader, the project packages and Python with Pillow and NumPy. In a separate checkout of fb930b8 copy over trials.cjs, build that version, and run `node trials.cjs pre31 >/tmp/pre31`. In this source folder run `node trials.cjs done31 >/tmp/done31` and `python3 evidence.py`. The two runs must use the same machine and browser. Trials.html is a standalone paired frame viewer. Animation samples are real Three.js frames at selected simulation times. The loss sequence is time compressed and the scenes omit the game HUD.

Acceptance checks for this release

* `node mechanics.cjs` tests 72 combinations of class, heading and damage position at 60 samples per second. It checks impact transforms, pitch direction and the uninterrupted base sinking curve. It also checks aircraft, radio-range listening, disrupted trade recovery and the replay buffer.
* `node loss-view.cjs` checks fire visibility in twelve frames. The lower crop must have no bright orange fire pixels. `evidence.py` requires the blue spray coverage threshold in at least 16 of 18 frames, an improvement over the baseline.
* With the build served at localhost on port 3000, run `node command.cjs` for roster migration, optics, replay, signals and listening. `node voyages.cjs` covers the nine special assignments and a finish change between patrols.
* The base pose check excludes waves, weapon-specific split geometry and seabed collision. The coverage test is for one fixed view. These checks do not prove photographic realism or fluid accuracy.

## Simulation review

Select **Simulation review** on the title screen or open the HTML file with the fragment `#review/1`. The review entry point is separate from the patrol loop. Staged, silent clips use the game renderer. The 133 interactive exercises open a temporary game in the review pane. Click inside for keyboard and audio input. Expand for a larger view or restart to reset. Switching exercises discards the temporary game. Filter the list, hold a frame, drag the timeline, change playback speed or zoom, and mark items Open, Pass or Fix. Notes and verdicts use browser storage. Export downloads the whole review as JSON.

Run `node seabed-test.cjs` to check hull contact, `node exercise-test.cjs` for exercise initialization and `node live-test.cjs` against localhost port 3000 for boarding and restart. Run `node review-list.cjs` after building to regenerate the checklist. Run `node review-test.cjs` for one rendered frame per clip, or pass zero-based scene numbers. With the game served at localhost port 3000, run `node review-ui.cjs` for checklist persistence and `node completion.cjs` for gun hits and mission continuation. Run `node shell-test.cjs` for model intersections and misses. These checks do not replace reviewing the animations.


### Ship impacts and wildlife

Gun rounds use the rendered hull's roll, pitch and independently settling tanker sections. Outside the view, the same sinking model runs without wave motion. A hit on a sinking ship records damage while preserving the original breach, score, loss time and survivor state. The 16 most recent marks and up to eight separate fire sites are stored in ship coordinates. Nearby ignitions merge. Probability varies with the ship and the part struck. The builder in fleet.ts records triangle ranges for assemblies and plating before merging the ship. breakage.ts animates those ranges on individual geometry copies. The same transformations drive shell hits and wrecks. Structure IDs are positional, so keep the order of geometry creation stable when adding new parts or version the saved IDs. A fire can cause one delayed deck failure. Funnel loss reduces propulsion and deckhouse damage increases the interval between escort attacks. Small sparks and loose fragments remain cosmetic.

Review 19 shows multiple structural failures, 20 shows a non-igniting impact, 26 cycles through gun elevation, and 91 starts with a ship one hit from sinking for repeat fire. Run `node shell-test.cjs` for collision, damage and wildlife checks. Run `node exercise-test.cjs` for the two-shot exercise and scoring assertions.

Run `node destruction-test.cjs` to check geometry isolation, save round-trips, sighted funnel removal, deck loss and muzzle movement.

Run `node torpedo-lead-test.cjs` to fire at each convoy crossing with and without lead at all four difficulty levels. Run `node career-test.cjs` to check the career rules and the escape watch in all six areas. Run `node career-ui.cjs` with the game on port 3000 to check the yard shop, a lost boat and saved games in a browser. Run `node wreckage-test.cjs` to check how the lost boat breaks, sinks and lands in all six areas.
