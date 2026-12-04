# CampusNav 3D – FTMK Edition architecture

The MVP is a mobile-first static web application. Users can browse four floors, search approved room and academic information, select their starting point, and request a route along verified public connections. An optional P1 QR workflow can supply a starting point through the same route interface. The React SPA generates building geometry from structured records in the versioned JSON release. MVP navigation runs in the browser.

## Layer boundaries

| Layer | Owns | Dependencies |
|---|---|---|
| App | Bootstrapping, shared floor/selection state, dependency wiring, and loading/error states | UI, domain, repository, and scene contracts |
| UI | Accessible search, room and academic details, floor controls, start and destination input, route steps, and text fallback | Domain types and app actions |
| Scene | Procedural mesh generation, camera, lighting, floor groups, hit testing, overlays, and optional GLB/glTF loading | Validated geometry and render props from app; Three.js, React Three Fiber, and Drei |
| Domain | Data invariants, route graph and Dijkstra, search ranking, and position resolution results | TypeScript and immutable domain values |
| Data | Load and validate the versioned JSON release, normalize records, and expose repository results | Domain interfaces and allowed same-origin static resources |

```mermaid
flowchart LR
    App[App composition] --> UI[HTML user interface]
    App --> Scene[3D renderer]
    App --> Domain[Search, Dijkstra, position resolution]
    App --> Repo[Campus repository]
    Repo --> JSON[Versioned JSON release]
    Repo -->|Validated geometry| App
    Scene -.-> Assets[Optional GLB/glTF assets]
    QR[Optional P1 QR position source] --> App
```

Use React and React DOM at the same version, Fiber 9 with React 19, and a WebGL renderer for the planned scene. Use Tailwind through its Vite plugin. Enable `strict`, `noUncheckedIndexedAccess`, and `exactOptionalPropertyTypes` in app TypeScript. Use `tsc --noEmit` for a separate type check. Browser app code uses ES modules, and Node-only types and tooling stay out of the browser entry point. Runtime validation is required at the JSON boundary because TypeScript types cannot validate incoming JSON.

## Data and application flow

1. Load the configured dataset release and validate its envelope and entity references before exposing records. Index only the approved public projection for search. Use one validated snapshot for search, routing, details, and asset lookup.
2. Search ranks exact room code, exact label or explicit alias, prefix, then token matches. Break ties consistently by label and ID. Academic entries may point to rooms when the source approves that association. A match can open details even if it has no route anchor.
3. Resolve a manual start selection or a QR fix to an eligible route node. Resolve the destination from the room or public point's approved anchor. Dijkstra uses `distanceM` on directed, verified public edges with approved endpoints. A bidirectional link is represented by two independently eligible directed edges. Break equal path costs by stable graph ordering. Return ordered edges, total meters, per-floor segments and transition steps, or an explicit unavailable/no-route result. Never derive walkable geometry from the mesh, connect floors by straight-line proximity, or fill gaps using assumptions.
4. Project the result into independent textual and graphical views. In Single Floor View generate and show the active floor with its matching markers and route segment. In Exploded View offset each floor group vertically by its display order. Apply the same offset to that floor's generated geometry, markers, and segment. Render vertical transitions as paired, labeled endpoints rather than fabricated travel paths through the display gaps. Clear stale route or position state when the dataset changes. A floor or view change alone preserves route and selection.

Use React state for the selected floor, room, view mode, search input, start, and route request. Keep GPU/camera state inside `scene`. Use a stable local route for the SPA; search terms and start/destination choices stay in memory. Scene events select existing entity IDs through app actions. Camera selection and route guidance remain operable through ordinary HTML controls.

## Repository and QR contracts

`CampusRepository.load(signal?)` returns a promise of a validated read-only snapshot or a typed `unavailable`, `invalid-data`, or `unsupported-version` outcome. The MVP implementation fetches one static JSON release. A later API/database adapter implements the same contract and preserves validation, public projection, and release consistency. `RouteService` and `SearchService` consume the snapshot and return domain results that can be rendered by either UI.

`PositionSource` is a boundary that can yield a user-initiated observation, such as a scanned payload and its local observation time. `PositionResolver` accepts an observation and the active dataset, and yields a one-time `PositionFix` or a typed failure. A fix proposes a route start only when the anchor and node are valid in that release. The user can clear or replace the start manually. Camera scanning, QR URL entry flows, and marker deployment await a separately verified source and deployment decision. See [data schema](DATA_SCHEMA.md).

## Procedural geometry and optional assets

Phase 01 uses an internal typed demo repository. It validates the fictional dataset before exposing geometry and metadata to the shell. The scene receives floor polygons and room IDs through props. It does not import a particular building or use the demo route graph. An alternate fixture can be loaded through the same repository and scene interfaces. The authorized FTMK release remains a later mandatory milestone with its own provenance, schema, and access verification.

- Generate simplified floor and room meshes in Three.js through React Three Fiber and Drei from editable, source-backed geometry records. Use the same building origin and Y-up runtime frame as route overlays. Geometry is separate from application logic and academic data. Use stable room IDs for hit testing so selecting a mesh and selecting a search result open the same room details. Omit unsupported geometry. Display approved schematic geometry as such and check overlay alignment before drawing it.
- Keep an optional GLB/glTF loading path for approved supplemental assets. Blender can author complex additions. The MVP build, runtime and tests work without Blender, its Python tools, or exported models. Future imported assets must use the same reviewable frame, carry approved provenance and pass bounds, alignment and integrity checks. Missing supplemental assets leave procedural geometry and text controls available.
- Lazy load the scene and generate the active floor first. Generate other floors on demand and reuse generated geometry and materials across view changes where practical. Keep draw calls low, cap pixel ratio on mobile, render on demand where possible, and dispose GPU resources when safely evicting cached floors. Measure scene preparation and interaction on representative mobile hardware before raising scene budgets.

## Recommended application folders

The following layout describes the planned application. The root guide and docs are the files authored in this phase.

```text
AGENTS.md
ENVIRONMENT_REPORT.md
docs/
  ARCHITECTURE.md
  DATA_SCHEMA.md
  DESIGN.md
  ARCHITECTURE_READINESS.md
src/
  app/                 entry point, state, wiring, error boundaries
  ui/                  search, floor controls, details, route steps, fallback
  scene/               canvas, procedural geometry, optional asset loader, camera, markers, overlays
  domain/              floor and data types, search/, routing/, positioning/
  data/                JSON parser, validation, static campus repository
  styles/              Tailwind entry, tokens and minimal global styles
public/campus/         authorized release JSON and any reviewed supplemental assets
tests/
  unit/                Vitest domain and validation tests
  integration/         Vitest repository and service tests
  e2e/                 Playwright user-flow tests
  fixtures/            clearly artificial data used only in tests
```

## Privacy and operations

Ship the smallest approved public data projection. Client-delivered assets can be retrieved even if hidden in UI, so restricted material is excluded at the source. Use no live location collection, analytics, cloud search, or camera access in the MVP. Keep observation times and search/route state in memory. If a later QR camera option is approved, request permission only on an explicit scan action, decode locally, release camera access afterward, and preserve manual entry. Validate asset paths and render source text as plain text. Treat QR input as untrusted and never use its contents as a URL to fetch.
