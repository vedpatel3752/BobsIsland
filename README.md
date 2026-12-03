# Bob's Island

A tiny, dependency-free browser prototype based on the pixel-art concept sheets in this repository. The prototype has one island exploration scene, selectable beach/palm grove/spring/camp locations, and food, water, wood, health, and stamina counters.

## Play

Open `index.html` in a modern browser. Choose a location, then use its action button. Each successful action advances the storm; the sky darkens, rain appears, and a storm arrives every six actions. Gather three pieces of wood at the beach and build a shelter at camp to prevent storm damage. Without shelter, each storm costs one health.

### Radio rescue

1. Select **Beach** and press **E** or click **Search Wreckage**. Wait for the 2.2-second search bar to finish.
2. At the beach, press **E** or click **Charge Radio**. Each charge takes a turn and fills one battery bar.
3. Select **Palm Grove** and press **E** or click **Rig Palm Antenna**. The climb costs two stamina and raises the signal to three bars.
4. Press **E** or click **Tune Mayday**. Press **Space** on each of the three green flashes, then press **Enter** or click **Confirm Mayday**. A missed or mistimed beat uses one battery bar and one turn; recharge at the beach and retry.

A storm that arrives before the rescue knocks down the antenna. The radio, battery, wire, and rescue boat are drawn with HTML/CSS/canvas; static, beeps, and the success chime are synthesized in the browser, so no placeholder image or audio assets are required.

## Files

- `index.html` provides the game layout and controls.
- `style.css` provides the responsive, pixel-art-inspired presentation.
- `game.js` draws the scene and manages locations, resources, shelter, and storm state.
- The PNG files are the original static concept-art sheets.
