# Working on the portfolio

Read DESIGN.md for visitor goals and DEVELOPMENT.md for implementation and profiling. Check the branch, working tree, issue discussion and PR base before editing. Keep unrelated edits and local notes out of commits. Leave README.md alone unless specifically requested.

## Where to start

- Navigation and recovery live in src/main.tsx and src/worldRoute.ts. Keep direct /quick visits independent of Three.js, the intro and WebGL. Preserve the originating view when leaving a book or Simplified Mode.
- Use src/stories.ts and src/experience.ts for shared content. Review both src/Playbook.tsx and src/QuickView.tsx. Keep names, metrics and destinations verifiable.
- For scene changes start with src/Stage.tsx, src/roomPlan.ts or src/districtPlan.ts. Preserve demand rendering and named animation pivots. Keep decorative geometry separate from hit targets. Include a static reduced-motion state.
- Use Node 22.12+ and npm ci on a clean checkout. Run npm run dev for a local preview. Match the existing TypeScript style. Node tests import pure modules with explicit .ts extensions.

## Review

Run npm run lint, npm test and npm run build. CI repeats these on pull requests. For UI changes check keyboard, touch, narrow portrait, landscape, desktop and reduced motion. For camera work test zoom reversal, orbit, entry, opening a book and returning. Record what was emulated and what was tested on hardware.

Prefer focused branches. Identify the base of a dependent PR, list the visible changes, verification and open risks, and recheck the diff when retargeting. Keep planning notes, credentials and private assets local. Follow the requested review and merge scope.
