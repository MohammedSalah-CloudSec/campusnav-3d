# CampusNav 3D – FTMK Edition

An interactive, mobile-first indoor wayfinding prototype for Universiti Teknikal Malaysia Melaka (UTeM). The project starts with the Faculty of Information and Communication Technology (FTMK), with a longer-term vision of supporting navigation across the university.

## The problem

Finding an unfamiliar classroom, laboratory or facility can take time, especially when visiting a building for the first time. CampusNav 3D aims to make indoor navigation easier by combining room search, interactive floor maps and route guidance in a single interface.

## Features

- Interactive 3D building exploration with zoom and floor selection.
- Single Floor, Exploded and top-down views.
- Searchable room directory and room details.
- Manual starting-point and destination selection.
- Shortest-path routing and visual route overlays on connected demo routes.
- Text-based navigation fallback and responsive controls.

## Technology

React · TypeScript · Vite · Tailwind CSS · Three.js · React Three Fiber · Drei

Routing uses Dijkstra's algorithm. Unit and browser tests use Vitest and Playwright.

## Run locally

Use Node.js 26 and npm. From the repository root:

```bash
cd app
npm ci
npm run dev
```

Open the local URL printed by Vite. The public source includes fictional Atlas and Annex demo datasets. The real FTMK model requires separately authorized data and is not distributed with this repository.

## Project status

CampusNav 3D is a student-developed prototype. Demo navigation is implemented; real-world route coverage and physical-device validation are separate milestones. Distances in the demo are illustrative, not measured campus distances. The application does not represent an official university navigation service.

## Project team

CampusNav 3D team, UTeM.

AI-assisted development tools were used during the project. University source materials and restricted datasets are kept outside this public source distribution.

