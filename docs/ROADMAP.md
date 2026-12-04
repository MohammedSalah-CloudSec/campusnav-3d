# CampusNav 3D – FTMK Edition roadmap

Status as of 26 November 2026. This is a proposed delivery plan for one developer using Codex as the primary coding agent, subject to competition rules. Milestones describe intended work and evidence. Their status is planned unless explicitly recorded otherwise.

## Confirmed schedule

The user supplied the official schedule in **Asia/Kuala_Lumpur (UTC+8)**.

| Event | Schedule | Interpretation |
|---|---|---|
| Build starts | December 1, 2026, at 00:00 (`2026-12-01T00:00:00+08:00`) | Earliest stated build start. Early implementation permission remains unconfirmed. |
| Required GitHub commits | December 1–7, 2026 | Required date range. Exact cadence and qualifying commit evidence need organizer confirmation. |
| Submission deadline | December 8, 2026, at 12:00 (`2026-12-08T12:00:00+08:00`) | Submission cutoff. Permission to implement or make qualifying fixes after December 7 remains unspecified. |

The user has authorized implementation one step at a time inside the stated build window. On December 4, 2026, the user reported that the organizers confirmed AI development tools are permitted and authorized Step 08. Rules for early work, qualifying commits, and judging access still need confirmation.

## Before December 1

| Work | Current status | Completion evidence |
|---|---|---|
| Environment inspection and tools | Completed previously, with ILMUcode deferred | Existing environment report and smoke-test results |
| Architecture review | Completed previously and approved in principle | Existing architecture, schema, design and readiness documents |
| Missing PRD, roadmap and README | Created in this documentation phase | Current files and their cross-links |
| Scope and architecture consistency review | Completed in this documentation phase | PRD consistency table and documented source limitations |
| UI/UX requirements | Defined for review in this documentation phase | Main screens, user flows, layout rules, tokens, components and state requirements in PRD |
| University source review | Four-page FTMK PDF inspected locally | Source identity and page mapping in PRD. Current routes, lecturer records and publication rights remain unverified. |
| Competition and publication permissions | Pending | Rules covering Codex, early work, qualifying commits, private judging access, and any publication or redistribution |

Prepare content approvals and source annotations as documentation. Record verified facts separately from unanswered questions about geometry, scale, public access, office assignments and QR placement. The FTMK PDF provides the primary design reference. Retain its local original and record page references before transferring any permitted content into a later dataset.

## Planned December 1–7 build sequence

Each day's work assumes the build window and agent use are permitted. Maintain genuine, reviewable Git history in a private repository during the required dates. A practical target is meaningful progress commits each working day. This is a planning choice, not an inferred organizer minimum. Preserve actual timestamps and confirm how judges will inspect the private repository.

| Timing (UTC+8 for dates) | Planned milestone | Evidence required before marking complete |
|---|---|---|
| December 1 | Initialize the approved application, resolve exact dependencies, create a reviewed lockfile, and establish the strict TypeScript build and test setup. Create/connect a private GitHub repository only when authorized. | Clean install and type check/build results, initial test runner result, dependency review, private visibility and qualifying commit evidence |
| December 2 | Build the accessible application shell, four-floor controls, search and details. Formalize the schema additions identified in the PRD. | Mobile/desktop flows, schema validation, deterministic search tests, and clearly separated test fixtures |
| Step 07 | Build and test the four-floor fictional building with editable polygons, room metadata, and directed graph fixtures. | Valid datasets, screenshot review, alternate dataset load, and desktop/mobile tests |
| Step 07.1 | Improve indoor map clarity in Atlas, Annex, and the isolated FTMK preview. | Before-and-after visual review, recognizable room and floor selection, mobile legend checks, and a production build without FTMK records |
| Later authorized steps | Implement and test route calculation, manual-start directions, and route overlays against fictional data. Complete responsive, keyboard, screen-reader, error-state and device performance checks. | Directed and multi-floor routing tests, unavailable-route handling, and browser and physical-device test results |
| Mandatory FTMK integration | After internal validation and source authorization, load approved FTMK geometry and room data, verify public routes, and add official office associations when approved. | Approved data manifest, geometry alignment, on-site route verification, and product acceptance results |
| By the authorized cutoff | Review acceptance, fix permitted defects, and prepare the private judging package. Disclose any pending FTMK integration. | Requirements-to-test checklist, actual limitations, reproducible build and qualifying commits |

Source approval and public-route verification are the core critical path. Reorder work within the allowed window when needed. Artificial fixtures can verify algorithms and interaction behavior in an internal prototype, but they cannot satisfy acceptance of real FTMK rooms or routes. If approved inputs are unavailable, record the affected feature as blocked and disclose the limitation in the submission.

M08 QR position fixes are optional P1. Implement scanning only after the core MVP is complete and tested, and only if time, permissions and verified marker inputs allow it. Preserve the existing QR interfaces while prioritizing mandatory manual start selection. P1 may be deferred beyond the hackathon without preventing core-MVP acceptance. The PRD is the primary source of truth for product requirements.

## December 8 submission

Prepare the submission before **12:00 UTC+8 on December 8, 2026**. Check the required deliverables, authorized reviewer access, screenshots/video scope, and the exact commit/build being submitted. Record submission receipt only after an actual submission. The public/private visibility and distribution rights of every artifact must match the confirmed permissions. No December 8 implementation is assumed by this plan.

## Milestone acceptance gates

1. **Implementation gate.** The permitted period is active, competition rules for Codex and earlier preparation have been checked, and the user authorizes implementation. Dependency candidates are rechecked at installation time.
2. **Information gate.** Each displayed university field, geometry record, floor/block association, lecturer-office association, optional model asset, route edge and QR anchor has appropriate provenance, current verification and permission for its intended audience.
3. **MVP gate.** M01–M07 and M10 have passing acceptance evidence. M09 lecturer information is supported and populated only when approved information is available. M08 QR fixes are optional P1 and do not block core-MVP acceptance. Implement QR scanning only after the core MVP is complete and tested.
4. **Submission gate.** Qualifying history, build/test evidence, data limitations, private reviewer access and artifact permissions have been checked against organizer requirements.

## Future features

After the MVP and a separate scope decision, consider weekly academic timetables, CSV and Excel imports, personal student timetables, an admin dashboard, database integration, continuous indoor positioning, and a native mobile application. Each needs its own data, privacy, architecture, effort and permission review. No delivery dates or completion claims are assigned to them.

## Remaining blockers and owners

| Blocker | Owner or source | Next evidence |
|---|---|---|
| Early implementation rules | Developer with organizer | Confirmation of what earlier preparation counts |
| Commit cadence and private judging access | Developer with organizer | Qualifying commit definition, applicable timezone, reviewer access and artifact requirements |
| Changes after December 7 | Developer with organizer | Whether fixes/build changes are allowed before the December 8 submission cutoff |
| Publication and redistribution rights | Developer with university/supervisor | Specific scope covering PDF-derived assets, university branding, room and staff information, and submission audience |
| Current measured geometry and public routes | Authorized university source or approved verifier | Confirmed floor/block mapping, measurements or explicitly schematic treatment, valid entrances and transitions |
| Optional P1 QR anchors and conditional office records | Authorized university source | Verified marker placement for P1 and official office associations when available, with review dates |
| Optional P1 QR decoder and schema revision | Developer during permitted implementation | Decoder selection after core-MVP completion/testing, and approved contract update for procedural geometry, block context and conditional office entries |
| Representative test devices | Developer | Available Android/iOS/desktop devices and a recorded performance profile |

References are the [PRD](PRD.md), [architecture](ARCHITECTURE.md), [data schema](DATA_SCHEMA.md), [design](DESIGN.md), [prior readiness review](ARCHITECTURE_READINESS.md), and [environment report](../ENVIRONMENT_REPORT.md).
