# CampusNav 3D – FTMK Edition product requirements

## Status and authority

Prepared on 26 November 2026 from the user's confirmed requirements and schedule. The architecture is approved in principle. This PRD is the primary source of truth for product requirements and takes precedence over conflicting scope statements in supporting documents. UI details, proposed schema additions and delivery estimates are design proposals for review.

Phase 01 builds and tests the application with an internal fictional building before integrating actual FTMK plans. Step 07 covers the fictional dataset, procedural geometry, and navigation records for later tests. Production acceptance still requires authorized FTMK geometry, room records, and verified public routes. The [roadmap](ROADMAP.md) records the user-supplied schedule in Asia/Kuala_Lumpur (UTC+8). Earlier preparation and any work after the confirmed build dates remain subject to organizer rules.

## Objective and users

Build a mobile-first, interactive 3D academic wayfinding website for UTeM students. Students should be able to identify an approved destination, understand its floor and block, select a starting point, and read directions along verified public routes. The primary users are students navigating FTMK with a phone. Desktop users need the same room, exploration and direction functions.

The MVP should support the following tasks.

- Find an approved lab or classroom by its name, source-provided code or approved alias.
- Explore a simplified four-floor building and open room information from either the scene or the result list.
- Select a known public starting point manually.
- Follow the route's ordered text steps and inspect its floor segments in the scene.
- Find approved official lecturer office information when it is available and associated with a verified room.

## Confirmed MVP and acceptance

| ID | Requirement | Acceptance evidence planned for implementation |
|---|---|---|
| M01 | Procedurally generated low-poly 3D building with four-floor support | Generate the floor and room geometry at runtime from structured, editable data. Four configured levels can be selected independently. Approved floor/block associations and geometry are traceable to their sources. Mark approved approximate geometry as schematic and omit unsupported geometry. The MVP builds, runs, and tests without Blender or any GLB/glTF export. |
| M02 | Single Floor View is the default | A fresh session opens one selected floor in Single Floor View. The initial floor uses a documented source-approved choice. The lowest configured level is the proposed fallback if no entry floor is designated. |
| M03 | Exploded View for exploration | Four floor groups separate in their correct order with labels and aligned markers. Returning to Single Floor View preserves the active selection and route. Display offsets never alter routing distances or node coordinates. |
| M04 | Searchable approved labs and classrooms | Approved names, codes and aliases match consistently, with room type, block and floor context. Search results do not imply that a route exists. Malay/English source names can be indexed where approved and accurately transcribed. |
| M05 | Interactive room information | Selecting a room via an HTML control or the 3D scene opens the same approved information. Missing optional information is omitted. Missing route information leaves room details available. |
| M06 | Navigation using verified public routes | Dijkstra returns the shortest eligible directed path by measured positive distance. Text directions and overlays agree on endpoints and transitions. Invalid, missing and disconnected routes produce an explicit unavailable result. |
| M07 | Manual starting-point selection | Users can choose and change a verified public start independently of QR availability. Selected start and destination are visible before calculating a route. |
| M09 | Approved official lecturer office information when available | The data and UI can associate approved professional display names with approved office rooms. Actual records appear only after an authorized official source confirms the association and permitted audience. Acceptance can verify conditional behavior using clearly marked test fixtures without claiming real office data exists. |
| M10 | Responsive desktop and mobile interfaces | Search, floor/view controls, room details, route selection and text directions are operable through touch and keyboard. WebGL or scene failures retain an accessible text experience. Verify narrow screens, desktop layout, zoom, reduced motion, contrast and screen-reader behavior. Measure scene responsiveness on representative mobile hardware. |

Real university feature acceptance requires the approved source and verification evidence. Synthetic fixtures can validate program behavior but do not establish real FTMK room, route, office or marker correctness. The [existing readiness report](ARCHITECTURE_READINESS.md) supplies additional planned type, build, routing, accessibility and performance checks.

## Optional P1 QR integration

| ID | Priority and requirement | Acceptance evidence if P1 is implemented |
|---|---|---|
| M08 | Optional P1 QR-based position fixes | A user-initiated QR interaction resolves a valid marker against the active dataset, shows its approved label/floor, and lets the user use it as the start. Invalid/expired/unknown markers preserve a usable manual flow. The fix remains at the scanned marker until replaced or cleared. No continuous movement inference is performed. |

Implement QR scanning only after the core MVP is complete and tested. Core acceptance covers M01–M07, M09 subject to approved data availability, and M10. M08 is not a core-MVP acceptance gate. Preserve the existing position-source/resolver interfaces and QR anchor contract for future integration. Camera scanning, decoder selection and marker deployment belong to the optional P1 phase. Core screens use mandatory manual start selection. QR actions appear only if P1 is implemented and enabled.

## Future features

Weekly academic timetables, CSV and Excel imports, personal student timetables, an admin dashboard, database integration, continuous indoor positioning, and a native mobile application are future scope. Database compatibility is prepared through the repository interface. Continuous indoor positioning would need a separate positioning technology, privacy assessment and approval. Optional P1 QR marker fixes provide a discrete start selection.

## Constraints and working model

- One developer uses Codex as the primary coding agent. The user reported on December 4, 2026 that organizers confirmed AI development tools are permitted. Confirm earlier preparation, qualifying commit evidence and private judging access separately. Keep genuine work timestamps and review generated changes.
- Supervisor approval has been obtained according to the user. Publication and redistribution permissions require separate confirmation for source documents, derivative geometry, branding, rooms, lecturer information and each intended audience.
- Keep the Git repository private. Repository or artifact sharing must use the authorized private audience and approved contents. Publication is a separate decision.
- Use the FTMK PDF as a primary design reference during authorized FTMK integration. The internal fictional building is authored independently. Preserve editable geometry records, stable IDs and source annotations. Keep geometry separate from academic records and application logic. Blender and GLB/glTF assets are optional for future additions. Retain the original reference locally while its upload/redistribution permission is pending.
- Every university field and public route requires evidence and appropriate permission. Do not fill missing names, room codes, floor heights, office assignments, academic facts, path distances or access status by inference. Record unresolved facts as gaps.
- Keep ILMUcode deferred until onboarding. Use local JSON data, local search and local routing in the approved React/TypeScript/Vite stack. Keep domain logic, data adapters, HTML UI and Three.js rendering separate.
- For optional P1 QR scanning, camera access belongs to an explicit scan action. Process QR frames locally, stop camera use on success, cancel, navigation away, error or loss of the scanning screen, and preserve mandatory manual start selection. Keep observations and route choices in memory. No university or location data is sent to an external service as part of the proposed MVP.

## Primary reference review

The locally available reference is `FTMK_Labs-and-Sharing-Spaces_Malay_English_2411152.pdf` in the developer's Downloads folder. Its SHA-256 is `E023BF77FBE6991E565127BC417F7EE3872EB060911781447A9ABDB5FD723DE4`. The four pages were text-extracted and visually inspected. Text extraction produced font-encoding warnings and damaged some superscript block labels, so transcription must be checked against the rendered source.

| PDF page | Visible level heading | Design evidence available |
|---|---|---|
| 1 | ARAS 1 / Level 1 | Schematic blocks, numbered spaces and Malay/English lists |
| 2 | ARAS 2 / Level 2 | Schematic blocks, numbered spaces and Malay/English lists |
| 3 | ARAS 3 / Level 3 | Schematic blocks, numbered spaces and Malay/English lists |
| 4 | ARAS 4 / Level 4 | Schematic blocks, numbered spaces and Malay/English lists |

Room numbering repeats between blocks and floors. Numbering by itself is not a globally unique room ID. Preserve exact source labels and keep floor/block context in review records, search results, details and geometry annotations. Superscripts and multilingual names require visual verification.

The PDF supplies schematic layout and room-list references. It does not establish measured scale, floor heights, current walkable paths, route distances, current public access, approved QR installations or lecturer-office assignments. Those require additional authorized evidence. Presence in the reference does not establish permission to publish or redistribute a record, a logo, the PDF, or derivative assets. The source's currentness and permitted use must be confirmed before dataset acceptance.

## Main screens

These are user-facing views within the proposed SPA, rather than a commitment to separate browser routes.

| Screen/view | Required information and actions |
|---|---|
| Explore | Building scene, four-floor control, Single Floor/Exploded selector, search entry, zoom/reset controls, selected room and text-view entry. Initial floor choice follows M02. |
| Search and results | Labeled query input, approved lab/classroom categories and floor filtering, result count/status, contextual result buttons and clear action. Include an office filter only when approved office records exist. |
| Room/office details | Approved room label and code if available, block, floor, approved description, official office association if available, source reference when permitted, Show on map and Directions actions. |
| Plan route and directions | Destination, mandatory manual start selector, start-source label, Calculate action, ordered text steps, floor transitions, approximate distance and clear/change actions. Add Scan QR only when optional P1 is implemented and enabled. |
| Optional P1 QR scan and confirmation | After core-MVP completion and testing, explicit camera start, scanning instructions, cancel control, local success/failure status, resolved marker/floor preview and Use as start action. Provide a paste-marker payload fallback when scanning is unavailable. |
| Text view and data status | Search, floor selection, details and directions in HTML. Show loading/unavailable status and retry where recovery is possible. Include an approved static floor image only if one is available. |

## User flows

1. **Find a room.** Open Explore in Single Floor View, enter an approved room name/code, review contextual results, select a result, inspect details, and optionally select Directions. A selection on another floor activates that floor without losing the selected destination.
2. **Explore four floors.** Select a floor, inspect rooms, switch to Exploded View, choose a room/floor, and return to Single Floor View. Selection and route survive view changes. Camera and floor changes do not change the user's chosen start.
3. **Route from a manual start.** Open Directions for a destination, choose a verified public start, calculate, and read ordered steps. Show the relevant segment when the user chooses a step on another floor. A disconnected graph shows No verified public route found and offers endpoint changes.
4. **Optional P1 route from QR.** After core-MVP completion and testing, choose the enabled Scan QR action, explicitly enable the camera, decode locally, validate the marker and active release, inspect the approved location, and choose Use as start. Close scanning and return to the route form. After Calculate, show route steps. Cancel or rejected input preserves the prior start and the mandatory manual selector.
5. **Find an approved office.** When office records are available, search the official professional display name, choose a contextual office result, open its associated room, and request a route if that room has an eligible approach node. When records are unavailable, ordinary room search remains usable.
6. **Recover from visual failure.** If WebGL or a floor scene fails, show a retry control and keep search, floor controls, details and text directions usable. Retry does not reset valid endpoint choices.

## Responsive layouts

The following breakpoints are proposals chosen for the application content.

| Width | Layout requirements |
|---|---|
| 320–767 CSS px | Single column with search and four-floor/view controls above a compact scene. Use an inline details/directions panel in normal scrolling flow. Keep primary actions reachable with the on-screen keyboard open. The optional P1 scanner uses an accessible modal or dedicated full-height view with a visible cancel action. |
| 768–1199 CSS px | Use a flexible split between controls/details and map when space permits. Reflow to a single column when zoom or text size requires it. |
| 1200 CSS px and wider | Persistent search/details panel around 320–384 CSS px with the remaining width for the scene. Keep route steps adjacent to the map and allow the panel to scroll independently where focus remains visible. |

Provide at least 44 by 44 CSS px targets, with 48 px primary controls. At 320 CSS px and at high zoom, essential information reflows without horizontal page scrolling. Preserve browser zoom, native page scrolling and a text alternative to gesture-dependent tasks. Floor and view controls retain visible labels rather than relying on color or icons.

## Proposed design system

Use a neutral, light default theme with restrained blue actions and teal routes. These tokens are project proposals and are not a university brand specification. Use authorized university marks only after confirming permission.

| Token/category | Proposed value and use |
|---|---|
| Canvas and surfaces | Page `#F8FAFC`, panels `#FFFFFF`, subdued surfaces `#F1F5F9` |
| Text | Main `#0F172A`, secondary `#475569`. Keep essential labels at readable contrast. |
| Actions and focus | Primary `#1D4ED8` with white text, hover `#1E40AF`. Use a 3 px visible focus outline with a 2 px offset. |
| Route and selection | Route `#0F766E` with directional symbols and text. Identify a selection with an outline and an HTML label. |
| Status | Error `#B91C1C`, warning `#92400E`, success `#166534` on white, paired with clear text and a distinct symbol. |
| Boundaries | Interactive borders `#64748B`, decorative separators `#E2E8F0`. Disabled controls retain a textual reason where needed. |
| Typography | System UI sans serif. Body 16 px with 1.5 line height, secondary labels 14 px minimum, headings around 24 px on mobile and 32 px on desktop. Preserve source spelling. English UI copy is the initial proposal; retain approved Malay/English room labels without inventing translations. |
| Spacing and shape | 4, 8, 12, 16, 24, 32 and 48 px spacing steps. Controls use 8 px corners and panels 12 px. Shadows are subtle and never the sole boundary cue. |
| Motion | Optional short 150–200 ms view transitions. Under reduced motion, apply view changes immediately. Keep the idle scene still. |

Use the existing WCAG 2.2 AA design target. Check text contrast, focus visibility, non-color cues, keyboard reachability and screen-reader labels during design and implementation. Label each floor and route transition. A neutral 3D material palette must preserve label legibility and not imply access or room usage through arbitrary colors.

## Component requirements

| Component | Contract and behavior |
|---|---|
| App shell | Owns responsive regions, clear headings and consistent loading/error presentation. Keep selected data in shared app state. |
| Search form and result list | Native labeled input, clear/submit actions and contextual result buttons. Deterministic ranking comes from the domain service. Search results remain keyboard accessible. |
| Floor picker | Four source-backed labels in a labeled radio group or equivalent accessible selector. Floor order is explicit. |
| View switch | Labeled Single Floor and Exploded options with visible selection and reduced-motion support. |
| Scene viewport | Receives selected floor/entity, route and view state. Emits approved entity IDs on selection. Exposes loading, unavailable and retry states to HTML. |
| Room/office panel | Receives approved records and associations. Renders optional fields only when present and provides Show on map/Directions actions. Restore focus when closing. |
| Start/destination form | Presents the destination and a mandatory verified manual start selector, and exposes the selected source and clear/change actions. Preserve an integration point for optional P1 QR start confirmation. |
| Route summary and steps | Receives a domain route result. Announces completion/failure politely, uses approved location labels and lets users reveal floor segments. |
| Optional P1 QR input and preview | After core-MVP completion and testing, owns explicit camera lifecycle or payload paste, emits a decoded observation to the preserved resolver interface, and confirms Use as start. It never infers movement. |
| Status and fallback panel | Reuses consistent progress, empty, unavailable and error messages, with retry/clear/manual actions appropriate to the failure. |

Prefer native HTML semantics. Reserve modal focus trapping for a true modal scanner, expose a clear close control, and return focus to the invoking action. The canvas does not carry the only copy of an essential label or direction.

## Loading, empty and error states

| Condition | Presentation | Recovery/state handling |
|---|---|---|
| Dataset loading | Short loading status with `aria-busy` on the affected region | Wait for a validated snapshot before exposing its search or route records. |
| Invalid/unavailable dataset | Clear data-unavailable message | Offer retry for a recoverable fetch. Keep invalid records excluded. |
| Scene preparation | Labeled progress or placeholder in the scene region | Keep valid text controls, details and directions usable. |
| WebGL/scene failure | Scene-unavailable status with Text view and Retry | Preserve valid selection and endpoint state. |
| Empty query | Prompt to search or explore the floor | Do not claim that the source contains no rooms. |
| No results or no approved room records | No matching results or No approved room information available, as appropriate | Clear/change query or explore available approved records. |
| Office records unavailable | Ordinary room experience with office controls omitted | Conditional office support remains part of the data/UI contract. |
| Start missing | Explain that a start is required | Offer mandatory manual choice and disable Calculate until valid. Offer Scan QR only when optional P1 is implemented and enabled. |
| Route calculating | Brief calculating status | Prevent duplicate requests and discard stale results if endpoints change. |
| No anchor/no verified route | Directions unavailable or No verified public route found | Keep details, preserve endpoints and offer endpoint changes. |
| Same start/destination | Indicate that both refer to the same point | Show no movement steps. |
| Optional P1 camera denied/unavailable | Explain scanning is unavailable | Offer permission retry where supported, payload paste and mandatory manual start selection. |
| Optional P1 QR invalid/unknown/expired | Indicate the marker could not set the start | Allow rescan, cancel or manual selection. Preserve the previous valid start. |
| Optional P1 QR accepted | Show the approved marker/floor preview and Use as start | After confirmation show a fixed QR start label with clear/change actions. |
| Dataset release changes | Announce refreshed information | Invalidate stale position and route records and ask the user to reselect endpoints. |

## Consistency review and schema follow-up

The table records the current decisions and the schema work required before implementation. The architecture, data schema and design reflect the procedural geometry decision. This PRD governs product scope, including core-MVP requirements and optional P1 priority.

| Existing area | Finding | Current resolution or follow-up |
|---|---|---|
| Architecture and design QR scope | The earlier PRD made M08 mandatory, while the preserved architecture prepares future QR integration. | M08 is now optional P1, implemented only after the core MVP is complete and tested. Manual start selection remains mandatory. Preserve position-source/resolver interfaces and the QR anchor contract. Real P1 deployment requires authorized placement and verification. |
| Academic schema | Existing `academicEntries.kind` allows programs, departments and services, with no lecturer-office association. | M09 adds conditional office support. Proposed schema revision adds an `officeEntries` collection with stable `id`, approved professional `displayName`, `roomIds`, `sourceId` and optional `officialUrl`/`validThrough`. Exclude private contact details, schedules and inferred assignments. |
| Room identity and PDF blocks | Existing Room has floor and optional code but no structured block context. The PDF reuses room numbering across blocks. | Add a reviewed block reference or approved block label before real data entry. Preserve opaque unique IDs independently of visible numbering. Search/detail labels must disambiguate floor and block. |
| Strict version 1 schema | Current schema rejects unknown fields, so new office/block fields cannot simply be inserted. | Formalize a schema version revision and migration/validation rules before implementing these additions. Version 2 is the proposed next contract. Define office/room/source reference checks and block uniqueness rules at that point. |
| Four floors and views | Existing floor ordering, display transforms, route separation and view defaults match the confirmed requirement. | Use PDF Levels 1–4 as source labels pending currentness confirmation. Generate the views from editable geometry records. The M01 acceptance criteria above supersede model export requirements in the historical readiness report. |
| Information and routing | JSON repository, approved public projection, Dijkstra and typed unavailable outcomes match the MVP. | Retain verified-only routing and avoid deriving public access or distances from the schematic PDF. Programs/departments/services in the earlier schema are optional capacity, not additional MVP deliverables. |
| Earlier schedule/status reports | Prior readiness and environment reports document historical intake and approval gates. | The roadmap records the user-supplied dates and demo-first implementation sequence. Detailed competition rules and early preparation permission remain unconfirmed. |
| Permissions and operating model | Supervisor approval, private repository, solo developer/Codex role and PDF primacy were not fully recorded. | This PRD and the README record them explicitly. Publication/redistribution and AI-use rules still need separate confirmation. ILMUcode stays deferred until onboarding. |

## Assumptions and remaining blockers

The chosen screen organization, breakpoints, neutral tokens, initial English UI, optional P1 in-app QR scanner and version 2 schema direction are proposals. They support the confirmed scope and can be refined during review. No room inventory, metric model, verified route graph or lecturer-office dataset has been created in this phase.

The supplied schedule is accepted as the project planning source. Organizer permission for AI tools is user-reported. The event identifier and full rules are still needed to confirm earlier preparation, commit cadence, private judging access, required artifacts and permitted changes after December 7. Publication rights, PDF currentness and asset redistribution, current route measurements/access, office data and QR placement remain separate evidence gaps. See the roadmap for the owners and next evidence.
