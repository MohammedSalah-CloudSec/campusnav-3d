# CampusNav 3D – FTMK Edition data schema

This document defines the proposed public dataset version 1 and the procedural geometry extension planned for its successor. No university records are included. The first production dataset must come from an authorized source, with separate approval for geometry, room and academic records, paths, markers, and distribution scope.

## Release envelope

| Field | Type | Rule |
|---|---|---|
| `schemaVersion` | integer | Required and equal to `1`. Unsupported versions fail validation. |
| `datasetId`, `releaseId` | ID strings | Required. Dataset ID remains stable across releases. Release ID is immutable and identifies a snapshot of records and asset references. |
| `publishedAt` | RFC 3339 UTC timestamp | Required. Time the dataset release was produced. |
| `frame` | object | Required. Version 1 declares `originId`, `units: "m"`, `upAxis: "Y"`, and `handedness: "right"`. |
| `floors`, `rooms`, `academicEntries`, `routeNodes`, `routeEdges`, `assets`, `sources` | arrays | Required. The floor array contains exactly four entries. Other entity arrays may be empty. |
| `qrAnchors` | array | Required. May be empty while QR deployment is deferred. |

An ID is an opaque, nonempty ASCII key using letters, digits, underscores, or hyphens. IDs are case sensitive and unique within their entity type. Keep IDs stable across releases, never recycle retired IDs, and use IDs for references even when a public label changes. `Vec3` is `[x, y, z]` of finite numbers in meters in the building-local runtime frame. The authorized geometry source determines the physical origin and plan orientation. Each floor uses the same frame. Domain data never incorporates the renderer's Exploded View offsets.

## Records

Fields are required unless marked optional. Omit absent optional fields. User-facing strings are approved, nonblank plain text. An explicitly empty collection conveys that there is no published record of that kind in this release.

| Entity | Fields | Validation and meaning |
|---|---|---|
| Floor | `id`, `label`, `order` (0–3), `elevationM` (number), `sourceId`, optional `modelAssetId`, `mapAssetId` | Orders cover 0–3 exactly and increase with physical elevation. Asset references match the same floor and their respective `kind`. Display labels are supplied by the approved source. Model references are for optional supplemental assets. |
| Room | `id`, `floorId`, `label`, `sourceId`, optional `code`, `aliases` (string array), `category`, `description`, `routeNodeId` | `routeNodeId`, when present, refers to a public eligible doorway or approach on the same floor. An absent route anchor allows discovery without directions. Display duplicate labels/codes with approved floor context. |
| Academic entry | `id`, `title`, `kind`, `sourceId`, optional `summary`, `aliases` (string array), `roomIds` (ID array), `officialUrl`, `validThrough` (RFC 3339 UTC) | `kind` is `program`, `department`, or `service`. Publish approved room associations only. Omit expired entries from the public snapshot when the supplied validity ends. `officialUrl` must be HTTPS on a university-confirmed allowlist. No academic status, records, or personal schedules. |
| Route node | `id`, `floorId`, `position` (Vec3), `kind`, `sourceId`, `verifiedAt`, optional `label` | `kind` is `junction`, `entrance`, `room-approach`, or `transition`. A start selection uses a labeled, eligible public point. Public, verified status is established during dataset curation and validation. |
| Route edge | `id`, `fromNodeId`, `toNodeId`, `kind`, `distanceM`, `access`, `verification`, `verifiedAt`, `sourceId`, optional `waypoints` (Vec3 array), `stepFree` (boolean) | `kind` is `walkway`, `ramp`, `stairs`, or `lift`. Publish only `access: "public"` and `verification: "verified"`. Each edge is directed and has finite distance greater than zero. Omit `stepFree` when the attribute is unknown. |
| Asset | `id`, `floorId`, `kind`, `path`, `sha256`, `byteLength`, `sourceId` | `kind` is `glb` or `map-image`. `path` is a release-relative, allowlisted path under that release's asset folder. Allow `.glb` for models and `.png` or `.webp` for static maps. Validate media type, positive integer byte length and 64-character hex SHA-256 during release preparation. A floor has at most one designated asset of each kind. |
| Source | `id`, `label`, `reviewedAt`, optional `publicUrl` | The source label and any public HTTPS reference must themselves be approved for distribution. Retain detailed source-to-record and authorization evidence outside the web bundle. |
| QR anchor | `id`, `token`, `routeNodeId`, `sourceId`, `verifiedAt`, optional `expiresAt` | `token` is an opaque, unique marker locator, never a credential. Only deploy a token after verifying the physical installation and its public route node. Remove retired anchors in the next approved snapshot. |

The source record describes provenance; its presence alone does not confer permission. The release maintainer must record internally who authorized distribution, which versions and fields were approved, the intended audience, and the verification or expiry rule. Record and route validations use these approvals before export. Future `verifiedAt` or `reviewedAt` values are rejected. If an approval is revoked, remove the affected entities and their dependents and issue a fresh release.

## Cross-record rules

1. Reject unknown fields, invalid enums, duplicate IDs, nonfinite numbers, unsupported versions, and dangling references. Loader errors are typed, and critical errors prevent exposure of the affected dataset. Treat cancellation separately from a validation failure. An unavailable scene or missing supplemental asset leaves text access available for otherwise valid data.
2. Require approved geometry alignment within a documented tolerance, stable floor ordering and verified, positive measured route distances. Ordinary walkways stay on one floor. A cross-floor edge connects two transition nodes and uses `stairs`, `lift`, or a verified cross-floor `ramp`. Disallow self-edges. `waypoints` contains interior positions in travel order for same-floor segments. An empty array explicitly records a verified straight segment. Omitting `waypoints` means there is no approved line to draw, so show only text and eligible markers. Transitions use labeled endpoints. Never assume the reverse edge exists.
3. `stepFree: true` means the specific segment was verified for step-free movement. Missing values are unknown. Any future step-free mode requires every selected edge and the endpoint approaches to be verified for that use. Until then the application describes public connections and their approved transition kinds without promising accessible traversal.
4. Use one release at a time. Resolve all references, assets, routes, and positions against that release. Asset paths allow only a known directory prefix and a normalized relative path with expected file extension. Reject absolute, encoded traversal, query, fragment and external asset references. GLB files must not reference external resources.
5. Confirm text and asset provenance before producing the public projection. Keep private source documents, raw floor plans, unpublished room assignments, personal data, restricted paths, and approvals outside the public release folder. Use versioned paths so stale GLBs do not silently accompany a newer dataset.

## Procedural geometry extension (proposed version 2)

Step 07 defines a separate internal fictional dataset with `kind: "fictional"` and `frame: "local-xz-arbitrary-units"`. Its four floor records hold slab and corridor polygons, room polygons keyed by place ID, label anchors, and doorway gaps measured along indexed polygon edges. Stair and lift display records have stable connector IDs. Place metadata and the `demo-only` graph are separate collections. Nodes record floor-local X/Z positions and refer to rooms or connectors as applicable.

Step 08 adds a finite, strictly positive `cost` in demo units to each directed edge. Corridor costs use the authored fictional node positions. Each adjacent-floor transition has an explicit demo cost of 6 for stairs and 4 for an elevator, independent of exploded-view floor spacing. Reverse edges are explicit. Each routable room has one approach node. The engine returns ordered edges, total demo cost, and ordered walk segments and connector transitions. The fixture contract remains separate from the authorized production release and its measured distances.

Add a separate `floorGeometry` collection to the planned version 2 release. Version 1 retains its strict field checks. An empty collection represents no approved geometry. A floor can still provide approved text details when its geometry is absent.

| Record | Fields | Validation and meaning |
|---|---|---|
| Floor geometry | `floorId`, `sourceId`, `fidelity` (`measured` or `schematic`), `footprints` (array) | At most one geometry record per configured floor. Each footprint uses the release's building-local X/Z frame and the floor's approved elevation. Mark approved approximations as schematic. |
| Footprint | `id`, `kind` (`floor` or `room`), `outline` (ordered X/Z pairs), `sourceId`, optional `roomId`, `heightM` | Require a simple polygon with at least three distinct finite vertices, nonzero area and no self-intersections. A room footprint must reference a room on the same floor. A supplied height must be approved, finite and positive. Without a height, render the footprint flat. |

Generate meshes from these records in the scene layer. Keep room labels and academic details in their existing records, referenced by stable IDs. Omit unsupported outlines and dimensions instead of estimating them. Draw route overlays only when alignment is verified. Routing distances and access still come from verified route records. Keep the optional asset contract for supplemental GLB files and define validation for standalone glTF before accepting it in a release.

## Position schema and behavior

Design the future version 1 payload as the exact prefix `campusnav:v1:` followed by a 16–64 character base64url token (`[A-Za-z0-9_-]`). It is a plain, case-sensitive string. The resolver treats the payload as data and performs a lookup against the active release. URL wrappers and scanning hardware are separate integration choices for a later phase.

An observation supplies the payload and a finite local observation time. A position fix records `source: "qr"`, `anchorId`, `nodeId`, `floorId`, `observedAt`, and `releaseId` in session memory. Check exact payload shape, known token, anchor expiry, current release and public node validity. Use distinct outcomes for `invalid-payload`, `unknown-anchor`, `expired-anchor`, and `unavailable`. A rejected scan leaves the previous start unchanged and offers manual selection. A successful fix proposes a start at that marker once. Building movement is never inferred from elapsed time or subsequent UI actions. A copied QR payload can be reused, so positions cannot prove identity, authorization, or physical presence. No token, observation time or route is logged or sent to a server.

## Future persistence

Keep IDs, foreign keys and release semantics stable if replacing JSON with relational storage. A future API can return a snapshot compatible with this contract, or a successor version with an explicit migration adapter. The repository continues validating response shape and visibility, and routing remains bound to one consistent dataset release. No database service is needed to use version 1.
