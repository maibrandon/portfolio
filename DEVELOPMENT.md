# portfolio

## Brandon’s Pub

Run with Node 22.12+ and a recent SHA-256 capable Git (2.55 tested).

    npm ci
    npm run dev
    npm run lint
    npm test
    npm run build

Vite writes a static site to dist. No API keys, backend, external assets or generation services are required. The first visit downloads the 3D renderer separately from the React navigation.

## Editing the world

- Section assignments live in src/world.ts and display order in src/QuickView.tsx. The root plays the intro. /outside opens the street and /pub the booth. Home in navigation goes to the booth. The internal Home scene key means the street. Navigation preserves mode: immersive section items open playbooks (Home goes to the booth), Simplified items stay in Simplified Mode, and only the mode switch changes worlds. Legacy #contact links land on About. The other sections have /pub#section and /quick#section links. Check Back, Forward, reload and the original camera after closing a book.
- For a decorative object, export a GLB from Blender with the pivot at its base. Place it in public/models and add an entry to props, for example `{scene:'booth',url:'/models/cup.glb',position:[0.5,1.88,2],scale:1}`. Y points up. Add `section:'Interests'` to make it open that existing section. Use a matching HTML action for new destinations.
- The interactive pub stays at the origin. Edit the two neighboring storefronts in `src/block.ts`. To replace the bookshop, change its entry to `{ x: -13, z: 0, url: '/models/shop.glb', scale: 1 }`. Use a ground-level pivot centered on the footprint, face +Z, and aim for a footprint of 12 × 7 world units. The sidewalk starts at Z = 3. Use the existing street props list in `src/world.ts` for additional interactive objects. The shop windows and neighboring doors are decorative.
- Replace Figure inside Guest in src/Interior.tsx with a Suspense-wrapped Model using your GLB. Keep Guest for positioning, pointer events and hover feedback. Import Model from src/SceneProps.tsx. Model uses Drei useGLTF and Clone. Keep textures small, reuse materials and test on mobile. No GLB is bundled yet.
- Work history, leadership and contact pages are populated. Before publishing, confirm dates, current roles, claims and profile links with the owner. Keep private résumé files out of the repo.
- Check desktop and phone layouts. Try entering by door and scroll, skip, select each guest, return, and use keyboard navigation with reduced motion. Verify direct links in the menu while the scene loads.

## Interior layout and guests

- `src/roomPlan.ts` defines the rectangular bounds, secondary booths, tables, bar and pendant positions for `src/PubRoom.tsx`. Preserve the aisle and keep animated doors outside static batches. Inspect the near-wall cutaway at both low and overhead angles. Check the widest interior framing on phone and desktop before changing room bounds.
- `src/FriendModel.tsx` supplies the same Ted and Barney models and legs to both scenes. `src/BoothFriends.tsx` defines the other seated guests. Preserve the named hip, leg, neck and sleeve pivots when swapping a walker model, or adapt `src/useBoothWalk.ts` at the same time.
- The five chairs at the main table move independently. Keep Ted and Barney on the ends. `src/barTrip.ts` specifies each route, the friends who make room and the order of visits. Ted starts at ten seconds, then each friend gets one turn with a 32-second break between trips. Changing the table or stool placement requires rerunning `tests/barTrip.test.mjs` and checking clearance in the overhead camera.
- `src/useBoothWalk.ts` coordinates the door, Tracy’s walk from `src/arrival.ts`, Ted’s glance and Carl’s handoff on one timeline. It pauses on guest hover or section selection. Returning from a section resumes the same visit. Returning from the street starts a new visit. Reduced motion leaves Tracy on the mat, doors closed and guests seated.
- Test the opening view, a guest selection away from the table, the half-turn view, touch selection and the second zoom-out gesture before release. The jukebox notes are silent and pause offscreen. The seated regulars in `src/PubLife.tsx` share the outdoor WinterFigure without street picking or drag handlers.

## Review workflow

Use focused branches and commits. For stacked PRs review foundation, exterior, then booth. Retarget dependent PRs to main as their bases land. See DESIGN.md for the visitor goals.

## Camera controls

Drag or twist to orbit. Wheel or pinch to zoom. Reverse the gesture without lifting your fingers. Check both zoom limits and camera tilt. Tap the door or choose Go inside to enter. Inside, try zooming out, pausing and continuing toward the street. Outside also exits the booth.

Left and right arrows orbit in 15° steps. Shift with up or down changes elevation. Inside, up and down adjust zoom. Tab exposes camera actions and Throw dart. Escape closes a book to its origin. Keep browser zoom available on HTML panels and check that focused inputs own their arrow keys.

Run the gesture tests with `node --experimental-strip-types --test tests/orbit.test.mjs`.

## Dundas Street

The pub crossing is mid-block. Side streets intersect Dundas beyond the storefronts. Edit tracks, overhead spans and passing times in `src/transit.ts`. Each service crosses X = 0 at its configured second and repeats after its period. Speeds use world units per second. Keep the wrap point beyond the camera view and check spacing before adding traffic.

`src/Dundas.tsx` builds the street furniture and wires. `src/Traffic.tsx` renders the vehicles. Reduced motion holds them still. Check both modes, including the zoomed-out view, and run all tests with `node --experimental-strip-types --test tests/*.test.mjs`.

## Neighbourhood and holidays

- Edit `src/districtPlan.ts` to move surrounding buildings, parks and the holiday displays. Each background building uses X, Z, width, depth, storeys and a style. Choose `bay`, `brick` or `glass`. Keep side roads and sidewalk approaches clear. For a custom GLB, remove the matching generated building and place the model through the street prop configuration.
- `District.tsx` batches street geometry and landscaping with `Blocks.tsx`. `Gardens.tsx` builds the illuminated conservatory and fountain. The painted path coordinates are local to the garden.
- `Promenade.tsx` batches the holiday bulbs and halos across the walkway and storefronts. Tree and bench positions are relative to the promenade center. Bench sides are −1 for the garden and +1 for the shops.
- The decorative people in `Neighbours.tsx` use the `neighbours` array. The wave respects reduced motion. Keep the glowing pub door clear when changing their positions.

## Profiling the street

Build with `npm run build`. The optional local diagnostic needs Chrome and Playwright Core. Install the latter outside the project to keep the portfolio dependencies unchanged.

```sh
npm install --prefix /tmp/portfolio-profile playwright-core@1.66.1
NODE_PATH=/tmp/portfolio-profile/node_modules npm run benchmark -- dist
NODE_PATH=/tmp/portfolio-profile/node_modules node scripts/recovery.mjs
NODE_PATH=/tmp/portfolio-profile/node_modules node scripts/profile.mjs draws dist
NODE_PATH=/tmp/portfolio-profile/node_modules CPU=4 node scripts/profile.mjs orbit dist
```

Pass multiple build directories after the mode to compare revisions. Run several times in alternating order on the same power settings. The harness serves build files through Playwright routing. No server or deployment is needed.

- `npm run benchmark -- baseline/dist dist` compares production directories in alternating order. Each gets one warmup and ten measured fresh desktop contexts (override with `RUNS`). Reduced motion isolates time to the first instanced scene draw submission. This excludes real network latency and does not measure GPU completion or time to interaction. The report includes total gzipped JS asset bytes, post-GC JS heap and backing storage, excluding GPU memory. A missing scene or page error fails the run.
- `recovery.mjs` runs a temporary Vite preview of the production build. It checks a suspended intro and simulates a failed scene download, retired scene chunk, module evaluation error, unavailable texture canvas and unavailable WebGL in separate Chrome contexts. Each fault lasts one page load. The check visits Experience in Simplified Mode and verifies manual reload recovery. These controlled faults do not estimate real failure rates.
- `draws` samples reduced-motion views. Add main and other (offscreen) for total WebGL calls. Triangle counts include instance multiplicity. Compare identical camera poses.
- `orbit` measures 160 synthetic pointer updates with motion enabled. It reports a blank page callback baseline, then counts intervals exceeding 60, 120, 144 and 240 Hz budgets by more than 0.25 ms. These comparisons cannot establish the physical refresh rate. It also reports animation frame intervals, intervals above 25 ms and Chrome main-thread task and script time per update. CPU throttling defaults to 4×. Use CPU=1 for native speed. The phone viewport shares the desktop GPU. Verify touch latency, thermals and frame pacing separately on devices.
- Wrap only rigid, noninteractive parts in `StaticParts`. A parent can move, but animated joints and hit targets belong outside. Only the shared solid procedural shapes are eligible. Keep static comparisons separate from design changes.

### What we learned in issue #21

These are historical comparison points for 063d68e and 7128bd3, before subsequent design changes. Chrome on Apple Metal rendered the same reduced-motion views at the existing 1.65 DPR cap. Count main and offscreen submissions together.

| View | Draws before → after | Triangles before → after |
|---|---:|---:|
| 390 × 844 opening | 1,378 → 777 | 346,290 → 300,030 |
| 1440 × 900 opening | 1,530 → 857 | 386,050 → 351,130 |
| 1440 × 900 overview | 1,875 → 1,083 | 444,484 → 438,496 |
| Booth | 630 → 330 | 137,336 → 137,336 |

Splitting every group into 16-unit cells added 139 draws in the desktop overview. Instancing by itself submitted extra triangles because a whole group stays visible when any part is in view. Combining rigid instances with 20-unit cells for sets above 500 blocks reduced both exterior counts. Recheck those cutoffs if the district grows.

Frame times varied across runs. The 6× CPU trace still had a roughly 50 ms p95 interval in both versions. Keep #21 open for hardware measurements. These counts are a baseline for experiments, not a frame rate guarantee.

### Scene review checklist

1. Compare the same build settings, camera paths, motion preference and device before and after. Measure draw calls and triangle counts separately from timings. Report median and p95, slow intervals and variability across runs.
2. Reuse geometry and materials. Batch rigid children in local space, preserve colour and shadows, and dispose of instance buffers on teardown. Keep animated joints and interactive targets independently addressable.
3. Use existing light batches and ground pools for decorative lights. Keep the demand render loop. Avoid React updates per frame and stop animation work on cleanup. Verify idle behaviour, reduced motion and repeated street-to-booth transitions.
4. Inspect close, wide, side and rear views during rotation. Adjacent surfaces should meet without competing top faces. For example, subtract tread thickness from each stair riser to avoid depth flicker.
5. Test drag, pinch with rotation, touch targets, keyboard navigation and booth entry. Compare screenshots before accepting a speedup. Preserve the lighting, resolution, gestures and visual detail.

## Moving street characters

Tap a person to wave. Drag at least five CSS pixels to pick them up. The camera still orbits from empty space. Adding a second finger cancels the pickup and starts the normal camera gesture. Reduced motion keeps the held character raised without wiggling and skips animated returns. A bench drop still gives a short seated pause.

- `src/usePickup.ts` moves one group from its ground pivot. Keep the ground shadow outside the body group. The shoulder sway and kick in `src/carry.ts` move only that group. Keep the named leftLeg and rightLeg pivots inside it and outside static batches. Pass a walker root when a companion such as a dog needs to travel with the person. Pause any timeline that writes to the same transform during pickup and return.
- `src/returnRoute.ts` defines the three home areas. The walking radius is five world units for the shops, six for the promenade, and seven for the park. Leaving either the local radius or the area's Z bounds triggers a run. The normal speed matches the strollers at 1.6 units per second. Runs cover at least six units per second and scale up on long detours.
- `src/surfaces.ts` caches a height grid on first pickup per mounted street. It approximates solid meshes with padded footprints and tracks moving vehicles separately. Mark decorative groups with `userData.noLanding` before indexing. Rebuild the cache if static geometry changes at runtime. Thin fixtures, overhang interiors and pedestrian collisions are outside this model.
- Keep the shop corners and crossing waypoints aligned with the street. `src/groundRoute.ts` plans around static scenery once on release and checks for a gap in traffic. `src/traversal.ts` samples live clearance as a fallback for unavoidable obstacles. Prefer a single drop to pavement. Only spawn the short dust effect on ground contact and cancel it on a new drag. Only display the circular marker while held.
- Define new seats in `src/districtPlan.ts` alongside their model positions. Supply cushion height, usable width and facing along Z. Check drops from both sides of a bench, over a roof edge, on a vehicle and on road paint.
- Verify a tap, short drag, distant drop, camera drag, and two-finger takeover in the same session. Grab the same character again during landing and mid-return. A tap should wave and resume the return, while a second drag should start from the current position and preserve the original destination. Check that the walker resumes their route and that dialogue reappears after both friends return.

## Character Playbooks

Start in `src/world.ts` to find the section and its data source. Ted opens About, Marshall opens Experience, Barney opens Projects, Robin opens Interests and Lily opens Leadership. About opens Ted's book in the pub and the bottom section in Simplified Mode, where the social links live. Each book opens with a generated title page. Content starts on the facing page in a spread or after one turn in single-page mode.

Each inner array is one page. Add a new array for another page or place two short stories in one array. Keep titles unique within a page. The renderer in `src/Playbook.tsx` uses the company field to distinguish a role from a story.

- **Experience** — Edit a Role in `src/experience.ts`. For example, to revise an internship date range, change its `dates` string and leave the surrounding page array intact. Author one role per page. Spreads group consecutive roles when their measured heights fit. Roles with Editions previews stay separate, as do roles in single-page mode. The logo key selects `public/experience/<logo>.png`. Optional Editions links use a season key for `public/experience/<season>.jpg`, a feature label and a destination URL. Check the image alt text in the renderer when adding another year.
- **Stories** — Edit `src/stories.ts` for other sections, including the shared footer URLs in `profiles`. Author one project per page. Wide spreads group projects when they fit. Each GitHub icon beside a title opens the repository, and the footer always links to the profile. An optional `website` makes the title a link to the live project. To add a project, insert a page like this in `projects`, replacing the example details with a public repository. The repo helper uses the profile URL in this file.

```ts
[{ title: 'Example project', paragraphs: ['What I built and why.'], repository: repo('example') }],
```

Run `npm run build` and preview with `npm run dev`. Open the edited book from the menu and its character when available. Check portrait and narrow views (one page), short landscape and desktop (two pages in landscape from 640 CSS pixels). Try increased text size, scrolling to the last link, turning pages by keyboard and swipe, rotating mid-page and returning with Escape. Verify images and external destinations after a turn.

## Opening title

The intro plays src/assets/umbrella.mp4 (silent H.264, 1080p, 60 fps) with
src/assets/umbrella.jpg embedded in CSS as the first frame. The title is inline SVG.
Reduced motion and blocked autoplay use the poster. The scene pauses after its first frame.
The intro holds until a visitor chooses Simplified Mode or Explore the World.

Edit scripts/intro/frame.ts and scripts/intro/introTiming.ts to change the animation.
The street is a softened orthographic render of Exterior at [0, 4.42, 6.6],
zoom 96, 2560 × 850. With Chrome, FFmpeg with libx264 and playwright-core
available as for profiling, run from the project root

    node --experimental-strip-types scripts/intro/export.mjs

The exporter samples fixed timestamps so recording speed cannot drop frames.
Commit both generated files. Verify portrait and desktop playback and skip
controls in the production build. The renderer stays outside the site bundle.

## Architecture standards

Enforced by `tests/architecture.test.mjs` in CI (`npm run check:architecture`, also part of `npm test`). Changing a standard means changing the test and this section together, with a reason.

- **Stylesheet ownership.** Every stylesheet is imported by the component(s) that render its classes, declared in the test's owner map. Never rely on an unrelated component loading your styles as a side effect — that is how removing the dart demo unstyled the Anki demo in Simplified Mode. Shared demo chrome (`projectTools.css`) is owned by `ProjectDemo.tsx` and `Darts.tsx`, its two renderers. Global sheets (`style.css`, `quick.css`, `editorial.css`) belong to `main.tsx`; `intro.css` is linked from `index.html` for the pre-bundle intro.
- **No import cycles, no orphan modules.** Every `src` module is reachable from `main.tsx`, a dynamic import, or a test.
- **Pure modules stay pure.** Data and logic modules (stories, experience, world, district/room plans, stroll, dialogue, projectTools, routing and paging helpers) import no React, Three.js, or GSAP and touch no DOM. They are shared by both modes and unit-tested directly.
- **Simplified Mode stays scene-free.** Nothing on the Simplified import path (QuickView, ProjectDemo, ProjectRow, CopyEmail, and the demo components) imports Three.js, GSAP, or scene components, so `/quick` never pays for the 3D world.
- **File-size budget.** New files stay under 600 lines. Existing larger files are capped at their current size in the test — they may shrink, never grow; lower the cap when you split one.

### Simplified browser review

After building, run `node scripts/quick-review.mjs` with Chrome installed
and playwright-core on NODE_PATH as for profiling. Install the matching
WebKit browser with `playwright-core install webkit`. The checks workflow
pins the browser tooling outside the application dependencies. It saves
Projects screenshots for seven days. These are browser emulations. Review
safe areas, swipe conflicts, text scaling and browser chrome on hardware.
