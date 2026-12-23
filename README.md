# Eternal Patrol: Adriatic

A single-player submarine game set in the Adriatic. Choose one of three boats, explore the coastline, or take on a career with changing weather, single-captain control and port calls. Built with Three.js, TypeScript and Web Audio.

**[Play in the browser](https://eternal-service.cardie.games/)** · [Download the game](output/Eternal-Patrol-Adriatic.html?raw=true) · [Developer guide](src/README.md)

![Dawn on the deck during the opening career assignment](docs/deck.jpg)

## Play

Choose a captain’s name in New career or Missions. Completed patrols appear in the local Hall of Fame.

Download `Eternal-Patrol-Adriatic.html` and open it in a browser with WebGL 2. The file includes the game, map, fonts and sounds. For a first session, choose **New career**. For a shorter session choose **Missions → Practice run**. The **Captain’s Manual** covers the controls and patrol modes.

Choose **Take the scope** to start stopped at 8 m with ships already crossing your bow. One hit unlocks **Finish patrol**. The second watch adds a destroyer and two decoys. After your attack, four steps on the patrol panel show you how to escape. Port departures begin on patrol three.

A torpedo runs at 70 kt, so you must fire ahead of a ship. On Easy, a **LEAD** flag in the scope shows the necessary bow angle. Use **Bow** and **Stern**, or press **C**, to choose the tubes that fire.

From patrol three, Command compares the tonnage that you sink with a target. **Standing** is the trust that Command has in you, from zero to five. A missed target or a lost boat decreases your standing. At zero, your career ends. On Easy, standing cannot fall below one. Sunk tonnage and completed patrols give you yard credits. Spend them on upgrades in **Naval station → Yard shop**. You lose the upgrades if you lose the boat.

Standalone convoy missions count every ship, including the escort. Choose **Continue playing** after victory to stay at sea. Choose **Finish** on the chart to file the report later.

Choose **Watch sinking** near a sinking ship and drag to orbit. To rescue survivors, surface within 180 m and slow to 3 kt or less.

Saves are local to the browser. Use **Export** and **Import** to move a patrol between browsers or from a local file to a hosted copy.

## Single command and motion trials

[Download the matched motion comparison](output/Trials.html?raw=true) and open it locally. Step through the same fire, splash and sinking scenes in both builds. The evidence page includes the measurement method and rendering cost.

One captain controls the boat. One repair crew does one job at a time, in the order that you choose. Use **Watch menu → Watch replay** for the most recent 150 seconds in memory. In **Sound**, drag the listening dial over a trace. **Logbook → Radio traffic** keeps the latest messages. **Naval station → War room** shows disrupted ports and hull finishes.

## Graphics

From the **Watch menu**, choose Low, Medium, High (default) or Cinematic. For maximum detail choose **Cinematic → Anti-aliasing · Extra sampling** and leave adaptive resolution off. For slower devices enable adaptive resolution or switch to Medium. Frame stats shows timing and internal resolution.

[Compare the eight new graphics scenes](output/Visuals.html?raw=true) in the downloadable slider. Watch for breaking surf, hull shadows, falling cargo, lifeboats and steam. Submerge near a recent loss to find the original class of ship on the seabed. The game uses procedural visual effects for flooding, foam and light. Existing saves without class data retain their older wreck models.

## Sea trials and repairs

[Download the before-and-after comparison](output/Comparison.html?raw=true) and open it locally to compare eight scenes. Drag across the image to switch between the two renders.

In **Stations → Repairs**, select **Fix first** to choose what the crew repairs first. Use **Fit plate** for temporary repairs below 95% hull. At debrief, compare boats and shore leave periods to see their effects on departure condition. The watch menu lets you turn music off separately from other sounds.

## Special assignments and shore leave

![Eternal Patrol: Adriatic title screen](docs/naval-station.jpg)

Choose **Missions → Special assignments** to try nine rescue, courier, supply, investigation, reconnaissance, emergency, storm, evacuation and return voyages. The opening two career watches still start with an approaching convoy. After those watches, request a posting through **Naval station → Orders** or follow automatic orders.

At the naval station, inspect the boat from the quay, review shipping disruption, buy upgrades and review earlier patrols. The watch menu includes a torpedo follow camera and a photo mode. During a sinking you can switch between surface and underwater views.

## Exterior and lookout

Press **X** to inspect your boat. At 8 m the orbit camera follows the raised periscope. Choose **Stern** for a submerged view of the twin propellers. Scars on the plating reflect hull condition and disappear after repairs.

![Raised periscope and wake at 8 m](docs/waterline.jpg)

![Twin propellers from the stern camera](docs/stern.jpg)

The log shows metres travelled this patrol. The first tab changes from Scope to Bridge at the surface. Choose **Binoculars** or press **B** on the bridge to raise and lower the glasses. Gun Deck appears alongside Bridge until you order a dive. In all three views the lookout reports estimated distance and speed for the ship in view, adding class and tonnage once identified. Practice ships are stationary. Choose a mission or career to watch moving ships.

On **Gun Deck**, drag to aim. Up increases range. Adjust by 10 m with the wheel or ↑ / ↓. Right-click, press Z or tap **Sight 3×** to switch to 5 m steps. Click the view, press Space or tap **Fire**. Target is an estimate and Gun is your manual setting. More difficult watches give slower, less precise range reports and fewer corrections after a miss.

**Aircraft** attack surfaced boats by day. In a career, the attacks start on patrol three. In other missions, they start on Normal difficulty. Bombers drop three bombs on each pass. Torpedo planes fly low and drop one torpedo. To avoid the torpedo, turn the bow toward its track or dive below 7 m.

The **flak gun** is the small, fast gun behind the bridge. Select **Flak** or press **T** on the surface. Move the mouse to aim. Hold the mouse button or Space to fire. Press R to change the drum. On a touch screen, drag to aim and hold the Fire button. Aim ahead of an aircraft that crosses your view. The crew fires the gun when you are at a different station.

## Coastal towns

Look toward Komiža through the binoculars to see tiled roofs, stone quays and moored boats. The game places towns along the mapped coast and lights their windows after sunset. Buildings and harbour fittings are decorative and procedurally generated.

![Komiža waterfront, rendered with the game camera](docs/harbour.jpg)

## Ship gallery

Choose **Ship gallery** to rotate and zoom all ten vessels. Open **Recognition school** for a shuffled ten-ship challenge. Explore fictional naval crossings in **Flight deck**, **Iron line** and **Fast division**. Try **The island pair**, **Midnight express** and **Liberty run** for three different convoy speeds. Patrols begin submerged. Watch the status on the patrol panel for changes during encounters. The voice reports are rendered locally with Kokoro and play offline.

![Liberty ship in the ship gallery](docs/fleet.jpg)

## Run locally

From the repository root, serve the included build with Python.

```sh
python3 -m http.server 3000 --bind 127.0.0.1 --directory output
```

Open [localhost:3000](http://localhost:3000/). The title screen has links to the standalone game and its source archive.

## Rebuild and test

Use Node.js 22 or later and Python 3.10 or later. Run these commands from the repository root.

```sh
cd src
npm ci
python3 build.py
node events.cjs
node services.cjs
```

For local testing, run `python3 build.py --local` from `src` and serve only `local/` on loopback. Open `/#sound` or `/#review` for the private review tools. Keep these files outside the player server.

The default build writes `output/Eternal-Patrol-Adriatic.html`. With the local server running and Chromium installed at `/usr/bin/chromium`, run `node controls.cjs` and `node verify.cjs` from `src/` for the desktop and mobile checks.

The source download is a snapshot. To refresh it after committing changes to `src/`, run `git archive --format=zip --output=output/Source.zip HEAD:src` from the repository root.

## Credits

The Adriatic coast and terrain come from [0xCardiE/adriatic1575](https://github.com/0xCardiE/adriatic1575/tree/main/game/public/maps). See the [map credits](src/README.md#chart-data-and-licenses), [third-party notices](src/NOTICES.txt) and [simulation notes](src/COVERAGE.md). The charts are for gameplay only.
