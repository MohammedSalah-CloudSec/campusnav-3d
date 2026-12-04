# CampusNav 3D – FTMK Edition

CampusNav 3D is a planned mobile-first, interactive 3D academic wayfinding website for UTeM students. It will help students explore FTMK's four floors, find approved labs and classrooms, read room information, and navigate using verified public connections.

## Current status

Phase 01 has a working responsive shell and an interactive 3D preview with editable fictional geometry. Search, floor switching, room selection, manual start selection, and text fallback are available. See [CHANGELOG.md](CHANGELOG.md) for completed milestones.

## Hackathon schedule

All competition dates use **Asia/Kuala_Lumpur (UTC+8)**. These are the official schedule details supplied by the user. On December 4, 2026, the user reported that the organizers confirmed AI development tools are permitted. An organizer rules document or event URL has not yet been supplied.

| Milestone | Supplied schedule |
|---|---|
| Build starts | December 1, 2026, at 00:00 (`2026-12-01T00:00:00+08:00`) |
| Required GitHub commits | December 1–7, 2026, inclusive calendar dates |
| Submission deadline | December 8, 2026, at 12:00 (`2026-12-08T12:00:00+08:00`) |
| Early implementation permission | Not yet confirmed |

Follow the approved development scope and the organizer's rules. The submission deadline does not establish permission to code or make qualifying commits on December 8. Confirm commit cadence, judging access to a private repository, and any post-December-7 change rules with the organizer.

## Confirmed MVP

- A simplified low-poly, editable building model supporting four floors.
- Single Floor View by default and Exploded View for exploration.
- Search of approved labs and classrooms with interactive room information.
- Dijkstra navigation over verified public routes.
- Mandatory manual starting-point selection.
- Approved official lecturer office information when available.
- Responsive mobile and desktop layouts with accessible HTML controls and text directions.

QR-based, one-time position fixes are optional P1, implemented only after the core MVP is complete and tested. Preserve the existing QR integration capability. Future features include weekly academic timetables, CSV and Excel imports, personal student timetables, an admin dashboard, database integration, continuous indoor positioning, and a native mobile application. These are recorded as future scope in the PRD.

## Project documents

| Document | Purpose |
|---|---|
| [Product requirements](docs/PRD.md) | Confirmed scope, source constraints, UI/UX specification, acceptance criteria, and the current consistency review |
| [Roadmap](docs/ROADMAP.md) | Solo-developer plan, build-window gates, daily targets and remaining blockers |
| [Architecture](docs/ARCHITECTURE.md) | Layer boundaries, 3D views, repository interfaces and proposed folder structure |
| [Data schema](docs/DATA_SCHEMA.md) | Existing version 1 JSON contract and validation rules |
| [Design](docs/DESIGN.md) | Earlier layout, interaction, accessibility and fallback design |
| [Architecture readiness](docs/ARCHITECTURE_READINESS.md) | Prior dependency compatibility/security review and planned tests |
| [Agent instructions](AGENTS.md) | Coding-agent boundaries and verification requirements |
| Local `ENVIRONMENT_REPORT.md` | Historical host checks kept on the development workstation |

The PRD is the primary source of truth for product requirements. Read its consistency review before implementation and use the roadmap for the supplied schedule. QR fixes are optional P1 after core-MVP completion and testing, manual start selection is mandatory, and lecturer-office support remains conditional on approved data. The existing architecture documents are preserved and their outstanding schema and design differences are recorded in the PRD.

## Technical approach

The stack uses React, strict TypeScript, Vite, Tailwind CSS, Three.js, React Three Fiber, and Drei. The preview generates meshes from typed geometry data. The MVP plans a JSON repository behind an interface suitable for future database integration. Blender is optional for future supplemental assets. Vitest covers unit behavior, and Playwright covers browser flows.

## Local development

Use Node.js 26 and npm. From the repository root in PowerShell:

```powershell
Set-Location app
npm ci
npm run dev -- --host 127.0.0.1
```

Open the local URL shown by Vite. From `app/`, run the checks:

```powershell
npm run typecheck
npm run lint
npm run build
npm test
npm run test:e2e
npm audit
```

The browser suite needs the Chromium revision supported by the project's Playwright version. If it is missing, use `npx playwright install chromium` in an authorized setup environment. In PowerShell, set `$env:CAMPUSNAV_SOFTWARE_WEBGL = '1'` if testing with SwiftShader. If Vite is already serving the app, set `$env:CAMPUSNAV_E2E_URL = 'http://127.0.0.1:5173/'` to reuse that server.

## Project structure

- `app/src/app/` wires the shell and shared state.
- `app/src/ui/` and `app/src/styles/` define the interface.
- `app/src/scene/` handles procedural rendering, the camera, and map labels.
- `app/src/domain/` and `app/src/data/` hold domain types and fictional preview inputs.
- `app/tests/` contains unit and browser tests. `docs/` contains the product and architecture documents.

## Known limitations

Atlas and Annex offer fictional routes with manual start selection, room destinations, text instructions, and 3D overlays. Costs are in demo units. The workstation-local FTMK preview keeps routing disabled pending verified public routes and data approval. QR remains optional P1 after core MVP testing. The renderer requires WebGL 2. Text view supports room browsing and demo directions without it. Physical mobile graphics performance is still unverified.

## Information, permissions and repository

The FTMK PDF is the primary design reference. Its inspected pages and limitations are recorded in the PRD. Keep source files and unapproved derivatives local until redistribution is authorized.

Supervisor approval has been obtained, as reported by the user. Confirm publication, redistribution, university branding, and judging-access permissions separately. Use only authorized, verified university information, and record the evidence supporting published fields and routes. Keep the repository private and restrict its contents and access to the authorized audience. Private hosting alone does not establish permission to upload source documents, staff details, or university assets.

The project has one developer, with Codex as the primary coding agent under the user-reported organizer confirmation. ILMUcode remains deferred until onboarding. Publishing, deployment, and repository visibility changes require separate approval.

## Documentation verification

The restored documents passed checks for local Markdown links, UTF-8 text, schedule references and requirement entries. M08 is now optional P1 and M09 remains conditional on approved data. Hash comparisons confirmed that the four existing architecture documents and the environment report were preserved. Ten proposed foreground/background color combinations met their checked text or interface contrast thresholds. These checks cover the written specification. Full accessibility and application acceptance remain implementation-phase work.
