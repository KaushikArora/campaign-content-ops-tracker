# Campaign Content Ops Tracker

A React + TypeScript operations governance dashboard for **CMS (Adobe Experience Manager — AEM)** and **CRM (Salesforce Marketing Cloud — SFMC)** campaign delivery, Agile sprint tracking, QA sign-off enforcement, SLA delay flagging, and multi-sheet Excel (`.xlsx`) status reporting.

## Key Capabilities

- **CMS (AEM) & CRM (SFMC) Content Operations**: Track Landing Pages, Experience Fragments, Content Fragments, DAM Assets, Email Templates, Journey Builder Flows, CloudPages, and SMS/Push deliverables with environment (`Author`/`Stage`/`Publish`, `Draft`/`QA`/`Live`), locale, and CMS path / SFMC asset ID metadata.
- **Agile Sprint Tracking**: Switch between **Operations Table** and **Sprint Board** views, filter by sprint, platform, workflow status, or SLA health, and advance deliverables across workflow stages (`Backlog` -> `In Authoring` -> `In QA` -> `QA Approved` -> `Published` / `Blocked`).
- **QA Sign-Off Governance Gate**: Enforces a 4-point QA checklist (*Copy & Brand*, *Responsive & Links*, *Analytics/UTM*, *Accessibility & Legal*) before any deliverable can transition to `QA Approved` or `Published`.
- **Automated SLA Delay Flagging**: Dynamically evaluates due dates and completion timestamps into `On Track`, `At Risk` (`<= 24h` remaining), and `SLA Breached` states with live KPI compliance metrics.
- **Multi-Sheet Excel (`.xlsx`) Reporting**: Exports filtered or full operational state via SheetJS (`xlsx`) into a 3-sheet workbook:
  1. `Executive Summary`
  2. `Campaign Deliverables`
  3. `SLA & Blockers`

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite
- **Icons**: `lucide-react`
- **Reporting**: `xlsx` (SheetJS)
- **Testing & Linting**: Vitest, oxlint

## Getting Started

```bash
npm install
npm run dev
```

## Verification Commands

```bash
# Run unit tests (SLA evaluation, QA gate enforcement, filtering, KPI aggregation)
npm test

# Lint codebase
npm run lint

# Typecheck and build production bundle
npm run build
```

## Project Structure

```text
src/
├── components/
│   ├── DeliverableDrawer.tsx     # QA sign-off checklist, status gate & blocker notes
│   ├── DeliverablesTable.tsx     # Filterable CMS/CRM governance table
│   ├── FilterBar.tsx             # Search, filters, view toggle, .xlsx export
│   ├── KpiHeader.tsx             # Executive SLA, QA, and sprint velocity KPIs
│   ├── NewDeliverableModal.tsx   # Create new AEM / SFMC deliverable
│   └── SprintBoard.tsx           # Agile Kanban board with QA-gated transitions
├── data/
│   └── seedDeliverables.ts       # Realistic AEM & SFMC sprint seed data
├── types/
│   └── ops.ts                    # Domain types & interfaces
├── utils/
│   ├── __tests__/sla.test.ts     # Vitest unit tests
│   ├── excelExport.ts            # Multi-sheet .xlsx report generator
│   └── sla.ts                    # SLA, QA gate, filter, and KPI logic
├── App.tsx
├── index.css
└── main.tsx
```
