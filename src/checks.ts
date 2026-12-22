import {classes} from './ships'
import {voyages} from './voyages'
import {scenes} from './scenes'

// One row per distinct behaviour. The first field is also the persistent review key.
const manual=`
#Helm and navigation
Set heading|Turn through north. The order marker leads the needle, then they meet.
Align to glass|Look off the bow and align. The hull turns and the offset closes.
Accelerate|Increase engine order. Speed and distance build progressively.
Stop engines|Reduce order to zero. Travel coasts to a stop.
Reverse|Cross zero and verify negative speed and backward chart travel.
Dive|Order a deeper level. Check the target mark, trim and level-off.
Return to eight metres|Use the depth shortcut and verify the needle meets the scope mark.
Surface|Check the ascent, water crossing, bridge and deck access.
Plot passage|Select open water beyond a headland. Check all legs for land clearance.
Queue legs|Append waypoints and check each active leg advances.
Cancel passage|Issue a manual helm order. Check that steering passes back to you.
Port approach|Watch the pilot turn in shoal water and moor inside the green circle at Pula.
Chart scale|Wheel over open water, then near the boat. Check pointer focus, boat lock and the full chart limit.
Chart contacts|Select a vessel and verify the glass turns to its bearing.
Time compression|Cycle rates on chart. Return to optics and check normal speed.
Shallow water|Watch keel clearance and the warning before bottom contact.
Route blocked|Check the boat stops when safe clearance is lost.
Grounding|Touch bottom. Check speed zero, damage and the recovery prompt.
Refloat|Back off and verify the hull returns to clear water.
Lost on shoal|Check the loss report following fatal grounding.
#Watch and traffic
Bridge lookout|Inspect the bridge fittings and wake, then look ahead. Use the camera button to try Orbit and Stern zoom.
Binoculars|At 15 kt, follow foam past the bow at 4× and 2×. Look abeam, then lower the binoculars.
Periscope sweep|Rotate continuously across north and verify the compass wraps.
Magnification|Compare the approach at 9 kt at 4×, 2× and 1×. Stop and compare wave drift with forward motion.
Focus|Change lens range then return to automatic focus.
Lens wash|Watch high crests cross the glass and clear.
Submerged glass|Dive past viewing depth and verify contacts disappear.
Recognition|Hold a ship in view. Check class, speed, tonnage and estimated distance.
Log contact|Mark the sighting and check the log or objective.
Hydrophones|Sweep across a bearing, listen and verify plotted reports.
Silent running|Slow to 3 kt. Check that silent running starts automatically, then increase speed to leave it.
Convoy formation|Watch the fastest ship keep pace with the slowest.
Merchant evasion|Disturb a group and check separation and turns.
Damage slowdown|Compare the same contact before and after a hit.
Port traffic|Follow an arrival, layover and departure in the register.
Radio traffic|Check weather, harbour notices and distress updates against the clock.
Detection|Compare exposure on the surface and below it.
Escort pursuit|Check the escort breaks away and closes on the last report.
Escort withdrawal|Wait for contact to lapse and check the warning clears.
Air patrol|Three aircraft attack. Man the flak, dodge bombs and a torpedo, and shoot one down.
#Weapons and defence
Tube release|Fire on open water. Check alarm, stores, bow bearing and track.
Multiple runs|Fire successive tubes and verify independent tracks.
Reload|Watch a spent tube count down and return to ready if reserves remain.
Flooded stores|Check firing and reloading stop until the compartment drains.
Empty stores|Check firing is blocked without ammunition.
Torpedo camera|Enable tracking and follow a run through impact and return.
Water miss|Verify wake decay and the miss message.
Land impact|Check the run ends at the coast.
Dud on legacy save|With unreliability enabled in an old save, check small splash and no damage.
Deck interlock|Check that diving closes gun access.
Traverse|Drag right and left. The gun follows the drag without firing. Right-click or tap Sight for 3×.
Elevation|Drag up to increase range. Check 10 m wheel steps, then 5 m in the 3× sight.
Gun discharge|Fire at the crossing liner. Listen for the shell strike and falling metal. Follow the stern fire as the ship passes.
Near hull interception|Fire once at the weakened ship, then again after reload. Both hits should land on exposed steel. Only the first scores a sinking.
Gun reload|Check the sliding breech, ejected brass and locking sound. Only one round should be spent during reload.
Spotting|Compare short, long and lateral misses against the selected vessel.
Incoming hit|Compare the direction cue, flash, damage and log.
Incoming miss|Check splash and absence of hull loss.
Ramming|Watch an escort close, make contact or miss, and turn away.
Decoy|Release during a pursuit. Check the count, redirected wake and withdrawal.
Tanker slick|Fire at the preset 180 m setting. Check the cold slick catches fire where the shell lands.
Watch sinking|Select a loss, change camera and return to the boat.
Rescue|Approach survivors on the surface at low speed. Collect the seven survivors. Open Stations, check the count and release the group in a lifeboat.
#Machinery and damage
Diesel burn|Check fuel use follows engine load on the surface.
Recharge|Check battery recovery while surfaced with fuel.
Electric drive|Compare submerged endurance at two speeds.
Battery exhausted|Verify automatic ascent and normal time.
Air supply|Check depletion below, forced ascent and recovery above.
Power lost|Exhaust fuel and battery and verify the loss report.
Damage drill|Start a drill and inspect fire, water and blackout indicators.
Bulkheads|Close a gate and check water stops moving across it.
Leak repair|Assign the affected compartment and check leak rate falls.
Pumping|Watch water drain and trim change.
Fire control|Check smoke, air loss, extinguishing and ventilation.
Power restoration|Check limited propulsion, blackout and restoration call.
Temporary patch|Assign a plate to a dry compartment and verify repair and inventory.
Test depth|Check reduced depth limit and hull loss below it.
Hull failure|Check the watch ends and the report preserves the last events.
#Environment and cameras
Moving front|Advance the clock and check gradual rain, fog and sea changes.
Rain on glass|Check drops and streaks against the horizon at different zooms.
Lightning|Check illumination, delay and thunder in a storm.
Day cycle|Follow changing light through dawn, noon, dusk and night.
Coastal shallows|Compare shoal colour and foam with the chart.
Harbour activity|Look for moving skiffs, crane movement and quay figures.
Wildlife|Observe birds above the harbour and underwater life near the boat.
Ballast bubbles|Watch vents during a depth change.
Sediment|Pass just above the bottom and check agitation behind the boat.
Exterior orbit|Orbit the hull, select stern and return to the previous station.
Photo mode|Move the camera and return without advancing the watch.
Replay|Scrub recent history and return to the live position.
#Career and records
New career|Verify boat, area, time and difficulty carry into the opening orders.
First contact|Start the first watch with a reachable crossing and no escort.
Escorted crossing|Check the second watch starts ahead of traffic.
Survey|Reach the survey marker and check return orders.
Dispatch|Surface at the delivery point and check completion.
Convoy inspection|Log a contact near the rendezvous.
Island supply|Surface at the island marker and check handover.
Standalone mission|Check scenario orders, spawn and quota without overwriting career.
Last escort|Leave one convoy ship afloat. Check that the mission stays open.
Continue playing|Stay on station after victory, then finish later. Check supplies and score change only once.
Practice|Check target behaviour and training restrictions.
Return to base|Surface at the base and verify debrief.
Replenishment|Verify torpedoes, ammunition, fuel, air and repairs after servicing.
Refit|Compare battery, tank or pump performance after selection.
Yard repairs|Compare repair time, leave, temporary plates and switching boats.
Patrol history|Check chart trail, score, tonnage, rank and medals after a patrol.
Campaign transition|Check date, next orders, shipping disruption and retained wrecks.
End of service|Check the final record and Hall of Fame.
#Interface and audio
Save and resume|Compare position, depth, time, damage and pending runs after loading.
Export and import|Round-trip a slot and check invalid file handling.
Ship gallery|Rotate, zoom and reset all six hulls.
Recognition school|Complete six identifications and check feedback.
Manual|Navigate chapters and return to the current station.
Graphics|Compare four presets, water mode, extra sampling and frame statistics.
Adaptive resolution|Watch resolution react to sustained load.
Audio|Check mute, music, spoken reports, propulsion and weather independently.
Contact sounds|Compare nearby and distant gunfire, impacts, metal strain and rescue calls.
Touch controls|Repeat steering, aiming, zoom and station changes on a narrow screen.
`
export const checks=[...scenes]
let group=''
for(const line of manual.trim().split('\n')){
 if(line.startsWith('#'))group=line.slice(1)
 else {const [title,note]=line.split('|');checks.push([group,title,note,0])}
}
for(const [title,,type,note] of voyages)checks.push(['Special assignments',title,type+' · '+note,0])

checks.push(
 ['Hull contact','Under the keel','Watch the freighter pass overhead. Ascend into the keel or hold depth to clear it.',0],
 ['Hull contact','Last resort','No ammunition. Close on the damaged steamer and check both hulls after contact.',0],
 ['Hull contact','Sinking alongside','Follow the sinking hull in Orbit, then select Watch sinking for a close view.',0])
checks.push(
 ['Ship damage','Follow-up torpedo','Fire straight ahead at the sinking steamer. The wake should stop at the hull. Check for new damage and only one sinking credit.',0],
 ['Ship damage','Uncontrolled flooding','Hold fire. Watch the damaged ship list and sink as its pumps fall behind.',0],
 ['Ship damage','Emergency repairs','Hold fire. Watch the crew suppress the fire, pump out water and patch part of the damage. Broken fittings stay broken.',0])
checks.push(
 ['Propulsion','Steamer screw','Inspect the turning bronze blades, shaft and rudder from below the stern.',16],
 ['Propulsion','Twin screws','Watch the liner’s two shafts turn in opposite directions.',16],
 ['Propulsion','Power loss','Watch the screws coast to a stop as the bow goes under.',28],
 ['Propulsion','Turning wake','Watch foam pass the bow during alternating turns through north.',20])
checks.push(
 ['Ship detail','Shaft failure','One shaft seizes after four seconds. Check wash on the working side and rudder motion.',16],
 ['Ship detail','Curved wake','Follow the stern through the turn. The old wake should remain behind on the water.',24],
 ['Ship detail','Power failure','Watch the lights flicker and go out as water climbs the hull. Check the flag and stays.',32],
 ['Ship detail','Seabed impact','Check for suspended sediment and trapped air as the wreck settles.',34])
checks.push(['Debrief','Battle replay','Jump to a torpedo hit, inspect the escort response, change playback speed and compare the full track.',0])
checks.push(
 ['Flooding','Forward breach','At 2 s a torpedo tears open the forward spaces. Watch trim, list, the waterline and the bow plunge.',112],
 ['Flooding','Aft breach','Compare the same damage aft. The stern loses buoyancy first.',112],
 ['Flooding','Pump recovery','A smaller single opening admits water. Pumps arrest the list while the plate damage remains.',68],
 ['Flooding','Bow wave','Compare the spray and wash under acceleration and during the run down.',28])
checks.push(
 ['Watchkeeping','Local forecast','Open WX on the chart. Compare both sight ranges, switch on the circles and advance time.',0],
 ['Watchkeeping','Lose the escort','Run silent for six seconds at 24 m. Watch the chart change to SEARCHING. Increase speed to regain contact.',0],
 ['Watchkeeping','Passing ships','Watch both bridges turn to starboard, pass port to port and settle back on course.',114],
 ['Watchkeeping','Crossing lanes','The ship with traffic on its right should slow and pass behind the other vessel.',148],
 ['Watchkeeping','Incoming squall','Compare the same two contacts as rain and mist reduce visibility. Check the distant ship fades first.',32])
checks.push(
 ['Patrol tools','Passive plot','Listen, then plot the report. At 24 m on Advanced the estimated fix has a growing uncertainty circle. A missed scan keeps the previous fix.',0],
 ['Patrol tools','Passage planning','Compare Full, Cruise and Silent running. Check the arrival estimate and reserves, then follow both legs.',0],
 ['Patrol tools','Rescue approach','Select SOS on the chart. Approach the group slowly on the surface, then recover them and check the roster.',0],
 ['Aftermath','Drifting cargo','Watch for striped lifebelts, banded barrels, crates and boards moving away from the sinking site.',64],
 ['Aftermath','Fire across the slick','Watch oil drift, ignite and spread to a second slick. Scrub back to compare the two pools before ignition.',80])
checks.push(
 ['Opponent behaviour','Angled interception','Watch the destroyer approach from the side. Try a shot at its current bearing, then restart and allow for the turn.',0],
 ['Opponent behaviour','Scatter and regroup','Follow the merchants at 5×. Compare their headings and speed changes. Watch how they rejoin beyond the reported danger.',0],
 ['Opponent behaviour','Wake lookout','Ultimate difficulty. Align the bow with the approaching escort and fire. Watch for a delayed turn as the wake gets closer.',0])
classes.forEach(({name})=>checks.push(['Steering gear',name+' · rudder','Inspect the rising stern. Follow the fixed bearing into the hull as the blade swings through both turns. Check clearance behind the screws.',15]))
checks.push(
 ['Damage control','Tank flashover','Watch the next compartment erupt at 17 seconds and check both fires stay attached.',32],
 ['Damage control','Containment','Look for the stream across the deck after eight seconds. Watch the crew contain the fire.',32])
checks.push(['Opponent behaviour','Paired escorts','Watch one destroyer close while the other screens the merchants. Disable the lead ship and watch for a handover.',0])
