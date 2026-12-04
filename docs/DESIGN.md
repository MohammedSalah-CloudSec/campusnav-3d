# CampusNav 3D – FTMK Edition design

Make it easy to find a room or academic entry, see its floor, and choose a public route. The plan uses familiar map controls with a text interface covering the same core tasks. Use neutral project styling until an authorized university brand kit is available. Room names, university visuals and floor labels come from approved data.

## Layout and interaction

| Area | Narrow screens | Wider screens |
|---|---|---|
| Search | Visible at the top. Results appear in a scrollable list with approved labels, category and floor when available. | Search and filter controls in a persistent side panel. |
| Floor controls | One labeled control set shows the four floors and the current view mode. Keep it usable with the on-screen keyboard open. | Keep the same controls next to the map and retain text labels. |
| Map | Single Floor View opens by default. Use a compact viewport with zoom and reset controls. | Give the scene more space and keep route steps and search available alongside it. |
| Details and directions | Inline panel below the controls and scene, visible through ordinary page scrolling. | Adjacent details panel; route steps stay accessible when the map has focus. |

Use semantic headings, labeled forms and native controls where possible. Let Enter submit a search and allow keyboard navigation through result buttons and details. Choosing a room on another floor switches the active floor and shows the approved details. Keep the result visible or restore focus after closing details. For a selected academic result, list all approved associated rooms so users can choose the relevant destination.

## Navigation views

- **Single Floor View** shows one procedurally generated floor, its approved public points, and the route segment on that floor. The floor selector and a “Show this floor” action on route steps let users inspect the route. Selecting a rendered room opens the same details as selecting it in HTML. If floor geometry is unavailable, retain its approved text details.
- **Exploded View** separates the four floors vertically while preserving their order. Label each floor, keep the active selection identifiable, and show transition markers in pairs. Floor switching and view switching preserve the route. Use a short motion transition only when motion is allowed, with an immediate change under reduced-motion preferences.
- **Text view** provides floor selection, details, and ordered route steps. If an approved flat floor image exists, use it as supporting context. For WebGL initialization failure, context loss, or a recoverable scene failure, keep controls working and offer a retry alongside the textual experience. Put essential controls and directions in HTML so they are available without focusing or manipulating the canvas.

## Indoor map clarity

- Use the shared map palette for labs, classrooms, offices, other spaces, corridors, stairs and elevators. Distinguish adjacent spaces with polygon borders even when they share a category. Show the selected room with a teal fill and a darker perimeter. Apply wall styling only to walls supported by the dataset.
- In Exploded View, emphasize the active floor with a blue perimeter, stronger room colors, and an explicit Active label. In Single Floor and Top-down, fit the scene to its bounds and leave space for the controls.
- Use compact room identifiers. Keep selection and focused labels available when in view, suppress competing labels, and allow closer label spacing when zoomed in. Search and the HTML directory provide access to places with hidden map labels.
- Provide a compact, collapsible legend for symbols and categories in the current view. Connector icons in Atlas and Annex use fictional dataset locations. The local FTMK preview constructs shallow blue-gray steps between the existing PDF tread lines. Contrasting tread edges help in Top-down view. Small icons mark source stair locations where there is room, and the icons recede at close zoom to expose the treads. Tier heights are illustrative and stair geometry stays inside the traced flights. The preview omits lifts, entrances and other connector markers without source evidence, and stair geometry is separate from navigable connectors.

## Route and position states

| State | User sees |
|---|---|
| Loading or unavailable data | A status message and retry for a recoverable load failure. Search and routes wait for a valid release. |
| Search has no results | “No matching results” and a way to change or clear the query. |
| No approved destination anchor | Approved details remain visible, with “Directions unavailable for this location.” |
| Start required | A labeled selector of verified public starting points. Keep route action disabled until both endpoints are valid. |
| Route available | Ordered text steps using approved labels when present, floor changes, transition type and approximate total distance. For any length not displayed exactly, state the rounding consistently. |
| Same start and destination | “Start and destination are the same point.” Show no movement steps. |
| No verified connection | “No verified public route found.” Keep the selected endpoints and make changing them easy. |
| Future successful QR scan | “Start set from this QR marker” with the approved location label and a clear/edit action. If a label is unavailable use an approved floor label and a neutral marker description. |
| Future invalid, expired, or unknown QR | “This QR marker could not set your start” and a direct manual selection action. |

QR positioning is prepared at the interface level. The planned MVP shows manual start selection. If a later approved QR integration is activated, it sets the start once and clearly identifies the source. Route UI never presents a moving location dot, location confidence animation or language suggesting continuous location tracking.

## Accessibility and performance targets

- Target [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/). Use visible focus, logical reading order, standard contrast ratios, text labels as well as color for routes and state, and at least 44 by 44 CSS pixels for primary touch controls. At 320 CSS pixels and at high zoom, preserve access to information and controls without horizontal page scrolling.
- Announce route completion or failure and changes to the active floor through polite status messages. Avoid announcing camera frames or every search keystroke. Check keyboard operation, screen-reader names, reduced motion, and legibility with the 3D scene unavailable.
- Load the app shell and public data, then generate the current floor first. Generate the other floors when the user selects them or opens Exploded View. Offer zoom and reset controls distinct from drag gestures and leave ordinary scrolling and browser zoom available. Cap mobile scene pixel ratio at 1.5 initially and measure before adjusting it.
- Treat initial asset and interaction budgets in the [readiness report](ARCHITECTURE_READINESS.md) as provisional until representative devices and approved geometry are available. Keep text search, floor labels, and route steps usable during scene preparation.
