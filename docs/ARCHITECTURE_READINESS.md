# CampusNav 3D – FTMK Edition architecture readiness

**Review date** 26 November 2026 (Asia/Singapore)

**Decision** The architecture review is complete. The approved stack is suitable for the proposed static MVP based on declared compatibility. Application development is on hold because the permitted hackathon development period has not been confirmed. The university dataset and final model have independent authorization and verification gates.

## Documentation and scope review

| Input | Result |
|---|---|
| `ENVIRONMENT_REPORT.md` | Read in full. Records working Windows 11 x64, Node.js, npm, VS Code, Git, and a Blender background GLB smoke test. Application tests and ILMUcode are deferred. Its environment checks predate this review. |
| `AGENTS.md` | Absent at intake. Created with the approved architecture and explicit implementation gates. No ancestor `AGENTS.md` was present at the checked workspace levels. |
| `PRD.md`, `README.md`, `ROADMAP.md` | Absent at intake. Product scope and gates came from the user's instructions. Reconcile these documents if they become available. |
| University source data and hackathon rules | No authorized floor plans, datasets, route verification records, QR registry, or identified event rules were available in the workspace. |

The review produced [architecture and folder structure](ARCHITECTURE.md), [data contract](DATA_SCHEMA.md), [design](DESIGN.md), this report, and [workspace instructions](../AGENTS.md). The [environment report](../ENVIRONMENT_REPORT.md) remains the environment record. No application, manifest, lockfile, dependency installation, browser download, or final university asset was created during the review. ILMUcode remains deferred and nothing was published.

## Stable dependency candidates

Exact candidate versions are for later installation. Each was the `latest` stable version returned by the [public npm registry](https://registry.npmjs.org/) on the review date. The registry metadata for all 16 included `dist.integrity` and a license identifier, and none of the exact manifests was marked deprecated. These are metadata checks. Tarballs and transitive licenses were not verified.

| Install group | Package | Candidate | Role |
|---|---|---:|---|
| Runtime | `react` | `19.3.1` | DOM UI and shared component state |
| Runtime | `react-dom` | `19.3.1` | React browser entry point |
| Runtime | `three` | `0.187.0` | WebGL rendering and GLB loading |
| Runtime | `@react-three/fiber` | `9.8.2` | React 19 renderer for Three.js |
| Runtime | `@react-three/drei` | `10.7.9` | Selected scene helpers |
| Development | `typescript` | `7.0.2` | Native compiler for strict type checks |
| Development | `vite` | `8.4.0` | Development server and static build |
| Development | `@vitejs/plugin-react` | `6.3.0` | React integration and Fast Refresh |
| Development | `tailwindcss` | `4.3.5` | Build-time CSS generation |
| Development | `@tailwindcss/vite` | `4.3.5` | Tailwind integration for Vite |
| Development | `vitest` | `5.1.2` | Unit and integration tests |
| Development | `@playwright/test` | `1.65.1` | Browser tests |
| Development | `@types/react` | `19.3.3` | React/JSX declarations |
| Development | `@types/react-dom` | `19.3.0` | React DOM declarations |
| Development | `@types/three` | `0.187.0` | Three.js declarations aligned with runtime revision |
| Development | `@types/node` | `26.6.11` | Node 26 declarations for tooling and test configs |

The baseline is standalone Node.js LTS `26.13.1` and npm `11.20.0`, both rechecked by executable path. Node 26 meets the tested TypeScript, Vite, React plugin, Vitest, Playwright, and Tailwind Oxide engine ranges. Windows 11 x64 meets Playwright's documented host requirement. The prior report verifies Blender `5.3.0` with embedded Python `3.13.13`. Blender and its exporter are separate from the npm runtime. [Vite requirements](https://vite.dev/blog/announcing-vite8) · [Playwright requirements](https://playwright.dev/docs/intro) · [glTF 2.0 specification](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html)

### Compatibility checks

- All 19 semver assertions passed using the `semver` library bundled with the installed npm CLI and version ranges read from public manifests. They cover the main Node engines and the queried React/React DOM, Fiber, Drei, Three.js, Vite/plugin, Vitest, and type-package relations. In particular, Fiber 9.8.2 declares React/React DOM `>=19 <19.4`, Drei requires Fiber `^9.0.0`, and `0.187.0` satisfies their Three.js minima and those of the two sampled Drei helpers. [Fiber installation guide](https://r3f.docs.pmnd.rs/getting-started/installation)
- Optional Expo/React Native peers, React Compiler/Babel transforms, and optional Vitest browser/mocking features are outside the initial scope. The initial Vitest project can run domain tests in Node. Playwright covers browser flows separately.
- TypeScript 7.0 uses the native compiler and lacks a programmatic compiler API. Run the standalone `tsc` CLI, use explicit app/tooling configs, and check VS Code language service and TS-consuming plugins when implementation begins. The installed ESLint editor extension does not require introducing a TypeScript ESLint dependency now. If a required plugin needs the old API, verify a compatible supported compiler before adjusting the pins. [TypeScript 7.0 release notes](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/)
- Tailwind v4 relies on modern browser features. Its published floors are Chrome 111, Safari 16.4, and Firefox 128. Qualify the app on current mobile Safari and Android Chrome plus desktop browser engines. Text mode covers WebGL limitations on supported browsers. It does not establish support for browsers below the CSS or build baseline. [Tailwind compatibility](https://tailwindcss.com/docs/compatibility)
- Manifest ranges do not establish that strict JSX type checking, native packages on every CI platform, the Vite build, or rendering on a physical phone will pass. Verify a clean Windows install and build, plus a clean install on the eventual CI platform, when the project gates open.

## Dependency security review

| Check performed | Result and scope |
|---|---|
| OSV batch query for the 16 exact candidate versions | 0 advisory matches. The independent `vite@5.0.0` test returned advisory IDs, confirming the lookup could detect a known affected version. [OSV API](https://google.github.io/osv.dev/post-v1-querybatch/) |
| GitHub Advisory Database lookups for the same exact versions | HTTP 200 and 0 reviewed or unreviewed matches, with no additional result pages. A `vite@5.0.0` comparison produced reviewed advisories. This check did not query GitHub's separate malware category. [Global advisories API](https://docs.github.com/en/rest/security-advisories/global-advisories) |
| OSV sample of eight companion package versions | 0 advisory matches for `playwright` and `playwright-core` `1.65.1`, `@vitest/mocker` `5.1.2`, `@tailwindcss/node` and `@tailwindcss/oxide` `4.3.5`, `@typescript/typescript-win32-x64` `7.0.2`, and the declared minimum versions `three-mesh-bvh` `0.8.3` and `three-stdlib` `2.35.6`. The last two are samples, not resolved versions. |
| Resolved production and development trees | Pending. `npm audit` requires a project manifest and lockfile. Advisory matches, dependency provenance, lifecycle scripts, native binaries, and full transitive compatibility still need release-level review. [npm audit guide](https://docs.npmjs.com/getting-started/running-a-security-audit/) |

After the development gate opens, refresh advisory and package metadata, resolve exact direct pins on the public npm registry, and review the generated lockfile. Check package identity, resolved hosts, tarball integrity, licenses, and required scripts across both trees. Verify `npm ci` reproduces the reviewed tree. Run `npm audit` for the complete tree and `npm audit --omit=dev` for runtime separately. Resolve or document findings before release, with unresolved high and critical findings blocking release. Keep the Vite development server local by default. Keep React Server Components and their server packages outside this client-only MVP. [React security guidance](https://react.dev/blog/2025/12/11/denial-of-service-and-source-code-exposure-in-react-server-components)

## Testing and acceptance criteria

These tests are planned. Existing environment smoke tests are the only runtime evidence. Use fabricated fixtures labeled test-only for deterministic cases and exclude them from the distributed build.

| Area | Method | Acceptance evidence |
|---|---|---|
| Strict types and build | `tsc --noEmit`, Vite production build on Windows, repeat on CI target | Zero type errors and a runnable static build. Artifacts contain only intended app code and authorized release data/assets. |
| Schema and repository | Vitest unit and integration | Valid four-floor releases load. Reject 3/5 floors, duplicate IDs/orders, dangling references, unknown schema versions, invalid dates, restricted/unverified edges, and invalid asset paths. Failed fetch, cancellation, stale release and invalid data have distinct behavior. |
| Dijkstra | Vitest | Pick the shortest route by positive measured distance across alternatives, even when it uses more edges. Cover directed and multi-floor edges, deterministic ties, missing endpoints, disconnected components, and same-origin/destination. Explicitly reject nonpositive and nonfinite weights. Results never include an ineligible link. |
| Search and details | Vitest and Playwright | Exact codes, aliases, prefixes, and tokens find approved records with deterministic order. Empty and no-result states work. Approved academic associations lead to the intended room. Details without an eligible route anchor still display. |
| Views and scene | Playwright and physical device check | All four floor controls work. Single Floor View shows only the requested floor model and segment. Exploded View aligns markers/segments with their floor model. View changes preserve route state and distances. GLB failure, context loss, and unavailable WebGL leave search, floors, and text directions operable. |
| QR contracts and privacy | Vitest and Playwright | Valid fixture payload maps to one eligible anchor in the currently loaded release. Invalid/unknown/expired payload leaves manual state usable. Position clears on release change. No QR observation alone triggers camera, geolocation, remote requests, or continuous updates. A real QR flow requires separately authorized markers and on-site verification. |
| Responsive and accessibility | Playwright at narrow and desktop viewports plus manual keyboard, screen reader, zoom, contrast and reduced-motion checks | Complete search, floor switching, route selection and reading directions using HTML controls. Preserve focus and clear status announcements. No horizontal page scrolling at 320 CSS pixels. Check WCAG 2.2 AA targets and actual Safari on iOS and Chrome on Android. Emulation supports regression tests and does not replace physical-device QA. [WCAG 2.2](https://www.w3.org/TR/WCAG22/) |
| Asset and release checks | Blender Python export checks and dataset review | All published GLBs use approved geometry, align with authorized anchors and match manifest lengths/hashes. Review bounds, rendering, transition directions and public routes against authorized source material before a campus-facing release. |
| Performance | Production build on a named mid-range phone and a documented mobile connection profile | Provisional targets are first-floor GLB ≤2 MiB, all four GLBs ≤8 MiB, median cold-load LCP ≤2.5 s across five runs, and route computation/renderable result preparation ≤100 ms at the 95th percentile over representative approved routes. Verify other floor models are fetched on demand and the text UI remains interactive during loading. Revisit budgets against measured real inputs and record the results. |
| Supply chain and package resolution | Exact pin refresh, lockfile review, clean `npm ci`, full and runtime-only npm audits | Reproducible install with no unsupported overrides and no unresolved high/critical advisories. Document any lower findings with their exposure and disposition. Run Chromium, Firefox, and WebKit regression projects using the browsers selected by the pinned Playwright release. |

## Assumptions, risks, and remaining blockers

| Item | Assessment and next evidence |
|---|---|
| Hackathon development window | The user supplied the December 1, 2026 at 00:00 build start, December 1–7 GitHub commit period, and December 8 at 12:00 submission deadline in Asia/Kuala_Lumpur (UTC+8). On December 4 the user reported that organizers confirmed AI development tools are permitted, and authorized Step 08. Rules on earlier preparation, exact qualifying commit cadence, judging access, and post-December-7 changes remain open. |
| Missing project documents | The user supplied the scope for this review. If PRD, README, or roadmap arrive with different requirements, reconcile the differences before relying on them. |
| University records and access rights | **Block the university model and campus-facing data.** Obtain authorized geometry, public route verification, room/academic approvals, labels, and intended audience and distribution rights. Four floors are a product requirement and do not establish names or layout. |
| QR inventory and placement | MVP scope is the position interface plus manual start selection. Actual scans and marker deployment await approved marker data and physical placement verification. Position is a point-in-time estimate from a fixed marker, not a tracking service. |
| Routing ground truth | A disconnected or incomplete verified graph can leave destinations without routes. Display the absence explicitly. Route verification does not establish real-time venue access or step-free suitability. |
| Device and asset performance | Static JSON, one active model and a text fallback are review decisions. Representative campus GLBs and mobile devices are needed to validate the provisional budgets and GPU behavior. |
| Dependency maturity | TypeScript 7 native tooling, Vite native packages, and Three.js helper runtime compatibility remain trial points. Metadata checks establish declared ranges only. Test before relying on the candidate pins. |
| ILMUcode and publishing | ILMUcode is deferred at the user's request and is not required by the architecture. Publication or public repository creation is outside current authorization. |
