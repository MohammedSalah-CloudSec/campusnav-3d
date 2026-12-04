# CampusNav 3D – FTMK Edition

## Project gates

- Treat [docs/PRD.md](docs/PRD.md) as the primary source of truth for product requirements, including feature priority and conditional data availability.
- The user approved the technology stack and base architecture. Complete the architecture review and obtain confirmation of the permitted hackathon development period before initializing the application, writing application code, installing project dependencies or downloading Playwright browsers. Record the organizer's rules and start/end times with their timezone in the readiness report. If the period is unclear, keep work at the documentation stage.
- Use only authorized university records and assets. Verify that permission covers each field, the intended audience, and the proposed use. Use clearly marked artificial geometry and data confined to tests or an internal prototype when needed. Never present fixtures, inferred room assignments, or unverified paths as university information.
- Keep final university modeling gated on an approved source, redistribution scope, and documented route verification. Keep ILMUcode deferred. Publishing and creating a public repository are outside this project's current authorization.
- Complete and validate the internal prototype with explicitly fictional datasets first. Step 07 covers demo geometry and graph fixtures only. Authorized FTMK integration is a required later product milestone and keeps its separate approval and verification gates.

## Approved architecture

- Build a mobile-first React SPA with Vite, strict TypeScript, and Tailwind CSS. Generate low-poly floor and room geometry from editable, validated data using Three.js through React Three Fiber and Drei. Keep Blender optional for complex assets and preserve optional GLB/glTF loading. The MVP builds, runs, and tests without Blender or model exports.
- Keep HTML interaction, scene rendering, domain logic, and data adapters separate. Domain logic stays independent of React, Three.js, browser APIs, and storage. Route and search services use the public dataset contract. A JSON repository serves the MVP and a future repository adapter can replace it behind the same interface.
- Support exactly four configured floor slots for this edition. Use Single Floor View by default and provide an Exploded View. Select rooms by stable ID from the scene or HTML controls. Generate the active floor first and build the others on demand. Display transforms belong to the renderer. They never change route distance, a node's floor, or a resolved position.
- Compute Dijkstra routes from positive, finite edge distances over verified, authorized public connections only. Treat directed links as directed, keep disconnected routes honest, and fail closed when source or approval checks fail. Room details may be available even when routing is unavailable.
- Keep manual start selection mandatory. M08 QR fixes are optional P1. Preserve the position-source/resolver interfaces and QR anchor contract, and implement scanning only after the core MVP is complete and tested. Resolve QR anchors as discrete user-initiated position fixes. Do not implement continuous tracking, geolocation permissions, or automatic movement inference. Use accessible HTML navigation and directions when WebGL, gestures, or models are unavailable.
- Default to local search and route calculation, same-origin assets, and no telemetry or accounts for the MVP. Keep private approval records, restricted geometry, secrets, and personal data out of public bundles and test output.

## Verification

- Run strict type checking with the TypeScript compiler separately from the Vite production build. Use Vitest for routing, search, schema, and position resolution. Use Playwright for browser flows and perform manual keyboard, assistive technology, and mobile rendering checks.
- Start from the reviewed candidate versions, recheck registry metadata and advisories before installing, and use a reviewed lockfile and reproducible `npm ci` after the project gates open. Review both runtime and development dependency trees. Record actual results and limitations.
- Follow [architecture](docs/ARCHITECTURE.md), [data schema](docs/DATA_SCHEMA.md), [design](docs/DESIGN.md), and [readiness and acceptance criteria](docs/ARCHITECTURE_READINESS.md). Use the workstation-local `ENVIRONMENT_REPORT.md` for host validation history.

## Git workflow

- Review the working tree with `git status` before starting each step. Implement only the step the user approved.
- Update [CHANGELOG.md](CHANGELOG.md) with completed milestones. Run all checks relevant to the step, report the actual results, and wait for the user's approval of that step before committing or pushing.
- After approval, review `git status`, the diff, and the staged diff. Make a focused commit with a meaningful Conventional Commit message such as `feat:`, `fix:`, `docs:`, or `chore:`. Use actual timestamps and never fabricate commits or backdate them.
- Confirm the GitHub repository is private before pushing to `origin/main`. After the push, verify that local `HEAD` matches both `origin/main` and GitHub's `main`.
- Keep secrets, personal or confidential information, and unauthorized university records or assets out of commits and uploads. Inspect staged content even where ignore rules exist.
- Keep the GitHub repository private. Request approval before publishing or changing repository visibility. Never force-push. Never rewrite history without explicit approval.
