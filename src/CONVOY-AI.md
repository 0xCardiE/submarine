# Convoy behavior and testing

From Missions, choose **Convoy drill** for a moving, alerted Istrian convoy. Select Easy for passive weapons. Practice run still uses stationary targets. The first scripted career encounters have separate tutorial rules.

## Private chart inspector

Run `python build.py --local` from this folder. In the local build, open Chart and press **I**. Choose a ship to see its current order, reason, recent decisions and candidate routes. Orange circles represent remembered danger. The dashed segment points to a committed lane intercept when one exists. Otherwise it projects the current steering order. It does not predict the entire trip. Press **I** again to close. The player build excludes the inspector.

## Decision flow

- `lookout.ts` gates contact by machinery noise, weather, line of sight, active echoes, damage and radar availability.
- `encounter.ts` sends immediate local warnings and delayed reports to more distant merchants. A projectile hit estimates a bearing. Audible or visible contacts can refresh a report. A guard needs local contact to fire. One attack warning is resolved at a time.
- `decisions.ts` stores up to five recent areas per captain. Repeated incidents, uncertainty, hull condition, vessel class and difficulty change the clearance. Recent wrecks contribute a separate, smaller danger area. Steering evaluates projected traffic, burning slicks, bottom depth and land.
- `traffic.ts` freezes merchant timetable progress during escape. It compares fixed intercepts toward either endpoint of the existing lane. Candidates must clear remembered danger on approach and along the next 900 m. At sea it checks again after rejoining. Close turns reduce speed so the ship can actually reach the intercept.
- `seamanship.ts` supplies stable variation, reaction delays and wake avoidance. The emergency helm can override the ordinary course.
- `damage.ts` applies a brief crew bonus when another merchant can safely assist nearby. Destroyed propulsion still prevents travel.

## Repeatable checks

Run the following from the source directory with the existing dependencies.

- `node voyages-ai-test.cjs` runs five merchant types, eight locations and six relative bearings for 900 simulation seconds each. It flags a return inside 700 m after reaching 1,050 m. The original build failed in 24 cases. This uses a stationary reported position.
- `node convoy-ai-test.cjs` checks delayed reports, saved state, increased risk after repeat attacks, expiry, damaged ships and separate convoy cover. It then runs all 11 crossings at three difficulties in 250 ms steps. The submarine moves, dives and stops. A close return here is inside 700 m after reaching 1,250 m. A separation under 28 m flags a possible overlap. This is a center-distance check, not a 3D hull test.
- `node hunt-test.cjs`, `node coordination-test.cjs`, `node watch-test.cjs` and `node opponent-test.cjs` cover detection, handover, search and engagement behavior.
- Build both editions, then run `node convoy-ui-test.cjs` to exercise the mission menu, chart and private inspector in Chromium.

The test matrix cannot establish safe paths around every headland or eliminate accidental encounters with a submarine that moved unseen. Rejoining is constrained to the original service. There is no global rerouting between arbitrary harbors.
