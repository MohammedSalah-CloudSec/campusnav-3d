# CampusNav 3D changelog

## Phase 01 / Step 08 approved

- Added weighted Dijkstra routes for the fictional Atlas and Annex datasets. Use a manual start and choose a destination from room search or the map.
- Added demo-unit totals, accessible text directions, and floor-aligned 3D route overlays with stair and elevator transition markers. FTMK directions remain disabled.
- Approved after strict type checking, lint, a production build, 26 Vitest tests, 7 Chromium tests and an npm audit reporting zero vulnerabilities. Physical-device performance testing remains open.

## Phase 01 / Step 07.2

- Refined the Step 07.2 local preview with stylized stair tiers built between the PDF's matching tread lines. They preserve the plan alignment, use illustrative heights, and stay separate from the navigation graph.

## Phase 01 / Step 07.1

- Added a shared category palette, room outlines, full-room selection, and stronger active-floor styling in Exploded View.
- Added a collapsible map legend, smaller zoom-aware labels, and stair and elevator symbols driven by dataset records. Atlas and Annex include fictional office and connector examples.
- Improved camera framing at narrow widths. Kept the workstation-local FTMK dataset unchanged. Its schematic preview shows source-backed outlines and omits unverified connector and corridor markers.

## Local FTMK plan review

- Added a development-only preview that reads a workstation-local floor plan and bilingual room directory. The data stays outside Git and the production bundle. The preview supports floor views, room search, and selection while Atlas and Annex remain available.
- Kept campus directions unavailable pending verified routes and permission for a production release.

## Phase 01 / Step 07 approved

- Added Atlas and Annex, two fictional four-floor buildings with 24 rooms each. The scene renders editable polygons, doorway openings, entrances, stairs, and lift bays from validated data.
- Improved compact camera framing and added a top-down camera preset. Verified the alternate dataset, room selection, and accessible WebGL fallback in Chromium. Captured four local review screenshots.
- Separated the internal directed navigation fixtures from the geometry and room directory. Documented demo-first development and the later mandatory integration of authorized FTMK data.
- Approved after type checking, lint, build, 16 Vitest tests, 5 Playwright tests, and an npm audit reporting zero known vulnerabilities. The local FTMK smoke check confirmed room search and disabled directions. Private source data and screenshots remain excluded from the checkpoint.
- Remaining limitations include physical-device performance testing, the large lazy 3D bundle, and a Three.js deprecation warning.

## Phase 01 / Step 06 approved

- Revalidated the existing interactive Three.js renderer in Chromium, including camera controls, room selection, mobile rendering, and WebGL fallback and recovery. Refreshed the local desktop and mobile screenshots for review.
- Approved after review of the desktop Single Floor, desktop Exploded View, and mobile 3D screenshots. The renderer was already present in the initial repository baseline.
- Documented the step approval and private GitHub workflow in `AGENTS.md`.

Remaining limitations:

- Mobile camera framing still needs refinement on narrow viewports.
- Physical-device graphics performance remains untested. Browser validation used Chromium with SwiftShader and mobile emulation.
- Vite warns about the lazy 3D chunk, approximately 940 kB minified and 249 kB gzip.
- Three.js emitted deprecation warnings for `THREE.Clock` in Chromium and CommonJS `require("three")` in Vitest.

## Initial repository baseline

- Established the product scope, architecture, data contract, and responsive design. Reviewed an interactive prototype with fictional rooms and floor layouts.
- Initialized the React and Vite app manually, then organized its modules and configured strict TypeScript, Tailwind, Vitest, and Playwright.
- Completed Step 05 with the responsive shell, room search and filters, floor and view controls, room details, manual start selection, and text fallback.
- Included the Step 06 renderer already present in the workspace before Git setup. Its fictional four-floor scene supports interactive camera controls, room selection, and graceful WebGL fallback.

The first commit records the existing work as a single baseline.
