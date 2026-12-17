# Adriatic Watch | Design reference checklist

This edition adapts the supplied research into an original Adriatic game. The reference folder describes several different games and optional additions. The table separates working features from approximations and outstanding work.

| Reference | In this edition | Limits |
| --- | --- | --- |
| 01 · Identity | Career, eleven standalone missions, random mission and practice run, four difficulty settings, local save slots, hall of fame | The encounters are original Adriatic stories. Difficulty changes selected variables. It does not duplicate every legacy switch. |
| 02 · Boat | Three selectable fictional hulls, gradual turns, throttle, depth, air, charge, fuel, hull integrity, two alternating watches with fatigue, injuries, experience and morale, blackouts, smoke, fire, flooding, compartment doors, trim gauge, test depth and repairs | Numerical room model. Trim is indicative. Individual radio, optics, battery-bank, diving-plane, and diving gear failures are not individually simulated. |
| 03 · World and patrol | Full repository coastline, shallow survey and relief, 71 named ports, six starting areas, multileg chart routes, time controls, dated career orders and encounter cards, limited chart range, tracks and wrecks | The 72 regular vessels persist on 24 recurring lanes. Ports have stylized buildings and lights. No political control of ports. |
| 04 · Career | Calendar with selectable shore leave and four rotating tasks from June 1940, north and south assignments, changes in group size, promotion, medals, cumulative tonnage, points, local top ten, port report | Simplified calendar and fictional rewards. No historical captain scores, citation ladder or complete port and class chronology. |
| 05 · Stations | Optical scope, zoom, sound display, reports, contact marking, four loading indicators, timed reloads, visible wakes and surface-only deck action | Abstract arcade mechanics. No real-world firing computer, equipment procedures, realistic weapon settings or physical guidance model. |
| 06 · Encounters | Turning and fleeing vessels, moving contacts, animated trails, misses, explosions, sinking and temporary wrecks. Class-specific durability, independent straight wakes and open-water misses, an escort leaving its route, and a one-use debris event. | Pursuit lasts for a limited time and follows simplified paths. No tactical anti-submarine warfare simulation, air assault or realistic detection model. |
| 07 · Ships and battles | Six classes and named regular services, rotatable 3D ship gallery and quiz, eleven authored Adriatic encounters plus random selection | The plates are stylized. Three-dimensional ships share a base mesh. No Pacific roster or historic battle recreations. |
| 08 · Look, sound and feel | Brass scope, instruments, surface deck, 3D sea and ships, terrain, weather, spray, storm light, night sky, layered procedural waves, rain, engines, cues, mute, fog, moonlight, synthesized voices, a 19-chapter manual | Short synthetic phrases and a voice toggle. No per-category mixers. All boat choices share a procedural 3D hull and deck. |
| 09 · What to keep | Stations, passage clock, return to base, replenishment, gauges, patrol reports, damage control and limited visibility | The full set of legacy difficulty rules and AI behaviours is not present. |
| 10 · Gulf | Full Adriatic, seasonal calendar, time of day, Italian and Dalmatian ports, islands and shallows | Fictional deployments and offshore supply points. Historic fronts and real orders of battle are not implemented. |
| 11 · Convoys | Group size varies in career and authored encounters. Contact report, accept or pass, course changes, hull damage and flight | No persistent shipping economy, historical Pacific shipping lanes. |
| 12 · Optional additions | Time reduction on arrival and grounding, saved reports with ages, waypoint queues, sound room, flooding, refits, recent chart track playback, additional scenarios | No full event replay, special rescue objectives, full thermocline model, or manual firing calculations. |
| 13 · Technical direction | Three.js, TypeScript compiled by esbuild, native HTML controls, offline static file, regional height tiles, full overview, automatic saves and JSON portability | Uses browser local storage and esbuild. No IndexedDB, Vite or Rust. The overview samples 480 m cells with selected 120 m tiles. |

## Four visual references

The reference images are from [the linked post](https://x.com/aiwithphil/status/2132320084047872440). No image or game asset from that post is distributed here.

1. Scope includes a circular brass rim, compass tape, reticle, zoom, depth, air, battery, engine, bearing and heading indicators. The header shows Scope when diving or submerged and Bridge and Gun Deck when fully surfaced. Chart and Stations are always available. The camera button opens an orbit or stern view. Narrow screens condense the controls.
2. Four loading indicators and an automatic progress display sit in the footer. The surface Arc slider changes a visual game effect.
3. Stations → Damage shows a five-room cutaway, door states, water levels, trim, fire and repair assignments. The practice drill can cause damage within the game.
4. Bridge provides the surface deck view, a modeled deck and railings, weather, and a dive order. It automatically closes on a dive order.
