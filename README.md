# TravelOps — Enterprise Travel Agency CRM & Visa Operations Platform

A multi-tenant B2B CRM and visa operations frontend for travel agencies. It manages clients, visa applications, secure documents, team tasks, and audit history. Built as a frontend-only intern assessment using realistic mock data (no backend).

## Links

- **GitHub repository:** [https://github.com/kaziashik/nexrolab-travelops-frontend](https://github.com/kaziashik/nexrolab-travelops-frontend)
- **Live demo (Vercel):** [https://travelops-six.vercel.app](https://travelops-six.vercel.app)
- **Design reference:** [TravelOps Figma](https://www.figma.com/design/oew5IvXOomNpGJaVJDNKJF/TravelOps-Enterprise-SaaS-Platform)

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack)
- **Language:** TypeScript (strict)
- **Styling:** Tailwind CSS v4 with custom design tokens (`src/app/globals.css`)
- **Icons:** `lucide-react`
- **Charts:** `recharts`
- **Class utilities:** `clsx` + `tailwind-merge` via `cn()`
- **Data:** Static TypeScript mock datasets in `src/data/` (no backend)

---

## Setup & Local Development

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev

# 3. Run ESLint
npm run lint

# 4. Create a production build
npm run build
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## How to Review the App (Quick Tour)

1. **Owner view (default):** Open `/`. The sidebar shows every section.
2. **Officer view:** Use the **Role Switcher** in the header and pick `Alistair Sterling` or `Meera Nair`. The nav shrinks to Officer Portal, Visa Applications, and Document Center, and only assigned cases appear.
3. **Restricted access:** As an officer, open `/tasks` or `/audit` directly, or open an application that is not assigned to you. A restricted-access screen appears.
4. **Status flow:** Open any application in `/applications`, then click **Move to Next Status**. The stepper and timeline update.

---

## Completed Core Features

### 1. App Layout, Agency Switcher & Role Switcher
- Dark navy sidebar (`#0F172A`) with an **Agency Switcher** (Meridian Global Mobility, Atlas Visa Partners, Horizon Relocation Desk).
- Header with a dynamic breadcrumb, **global search**, **Role Switcher**, notification bell, and user menu.
- Sidebar collapses on tablet (`768px`) and becomes a slide-over drawer on mobile (`390px`).

### 2. Role-Based Access
- **Agency Owner (`Elena Rostova`):** Full view of every section.
- **Country Processing Officer (`Alistair Sterling`, `Meera Nair`):** Sees only applications and documents explicitly listed in their `assignedApplicationIds`. Belonging to a country does not grant access to all of its cases.
- Owner-only routes show a `RestrictedAccess` state to officers, with buttons to switch roles.

### 3. Owner Dashboard (`/`)
- 4 KPI cards: Active Clients, Active Applications, Documents Pending Review, Visa Approval Rate.
- Application status chart (bar chart) covering all 9 statuses.
- Upcoming Deadlines with priority badges and days-left countdowns.
- Recent Agency Activity feed.
- **Refresh** (loading skeleton) and **Simulate Error** (error state with retry) demo controls.

### 4. Clients (`/clients`, `/clients/[id]`)
- Search, destination and status filters, and pagination (8 per page).
- Desktop table converts to stacked cards on mobile.
- Client profile with passport and contact details, linked applications, linked documents, and internal case notes (Applications, Documents, and Notes tabs).

### 5. Visa Applications (`/applications`, `/applications/[id]`)
- Filterable, paginated list scoped to the active role.
- Application detail with a status stepper (`Inquiry` → `Documents Pending` → `Document Verification` → `Officer Review` → `Submitted` → `Processing` → `Approved` / `Rejected` / `Cancelled`).
- **Move to Next Status** updates the stepper and appends a timeline event.
- Document checklist and case timeline.

### 6. Secure Document Center (`/documents`)
- Folder navigation with live counts, including an empty-folder state.
- Searchable document list and details panel (slide-over drawer on tablet and mobile).
- **Permission Modal** covering all 7 permissions (`View`, `Download`, `Upload`, `Replace`, `Approve`, `Reject`, `Delete`) across Owner, Officer, and Client roles.
- Actions: `Approve`, `Reject`, `Replace`, and `Delete` (with a confirmation modal).

### 7. Task Management (`/tasks`)
- Toggle between **Kanban Board** (`To Do`, `In Progress`, `Review`, `Done`) and **List View**.
- Search and priority filters, loading skeleton, and empty state.
- **Task Detail Drawer** (full-screen on mobile) with status and priority selectors, assignees, due date, progress bar, and interactive subtask checkboxes.

### 8. Country Officer Portal (`/officer`)
- Assigned applications list with click-to-filter document review queue.
- **Approve**, **Request Correction**, and **Reject** actions. Rejections and correction requests require a reason in a modal.

### 9. Responsive Design
- **Desktop (`1440px` / `1280px`):** Full persistent sidebar and multi-column grids.
- **Tablet (`768px`):** Collapsible sidebar and 2-column grids.
- **Mobile (`390px`):** Navigation drawer, tables as stacked cards, full-screen drawers, and no horizontal body scroll.

### 10. Reusable UI Components
- `DataTable` (table on desktop, cards on mobile), `Badge`, `Button`, `Input` / `SearchInput`, `Select`, `Avatar`, `Tabs`, `Card` / `KpiCard`, `Pagination`, `Modal`, `Drawer`, `Skeleton`.
- Shared state views: `EmptyState`, `ErrorState` (with retry), `RestrictedAccess`.

---

## Completed Bonus Features

### B1. Drag and Drop on the Kanban Board
- Native HTML5 drag-and-drop between columns, with highlighted drop zones and a confirmation message.

### B2. Calendar View & Task Dependencies
- **Calendar** view (December 2026) alongside Kanban and List. Clicking a task opens its drawer.
- Tasks can depend on other tasks. The drawer shows `Resolved` or `Blocked` badges with click-to-jump links.

### B3. Team Management & Roles/Permissions Matrix (`/team`, owner only)
- Team directory with roles and assigned case counts.
- Interactive roles and permissions matrix across Agency Owner, Country Officer, and Operations Coordinator, with toggles.

### B4. Workflow Automation Builder (`/automation`, owner only)
- **When → If → Then** rule builder: trigger, condition, and action.
- Live preview of how many current cases match the condition.
- Rules can be enabled, disabled, or deleted. Each rule shows a plain-language summary.
- **Run Simulation** applies enabled rules to mock cases and writes results to an Execution Log.

### B5. Audit Logs & Notification Center
- **Audit Logs** (`/audit`, owner only): search, category filter (Application, Document, Task, Permission, Team, Client), pagination, and CSV export.
- Important actions are logged: approvals, rejections, correction requests, document changes, permission changes, status advances, and task status changes.
- **Notification Center:** bell icon with an unread badge, a dropdown, per-item read toggle, and "Mark all read".

---

## Assumptions Made

1. **No backend or real authentication:** The role and agency switchers simulate the two roles. All changes live in client-side React state and reset on a full page reload.
2. **Explicit officer assignment:** Officers see only cases listed in `user.assignedApplicationIds`, as the spec requires.
3. **Mock data:** 16 clients, 20 visa applications, 16 documents, 14 tasks, and sample audit and notification events. All content is realistic sample data, with no lorem ipsum.
4. **No real file storage:** Upload, Replace, and Download are simulated. No files are actually stored or transferred.
5. **Permissions matrix is for display and demo:** Toggling a permission updates the UI and audit log, but does not change real server-side access.
6. **Automation runs are simulated:** Rules are applied to mock data on demand. Nothing runs in the background.

---

## Known Limitations

- Data is not persisted. A page reload restores the seed data.
- No real authentication, authorization, or API layer.
- Client-side role checks are for demo purposes and are not secure.

---

## Pending Features

- None. All 12 core requirements and all 5 bonus features are implemented.

---

## Folder Structure

```text
src/
├── app/
│   ├── (dashboard)/
│   │   ├── applications/      # list + [id] detail
│   │   ├── audit/             # Audit Logs (owner only)
│   │   ├── automation/        # Workflow Automation (owner only)
│   │   ├── clients/           # list + [id] profile
│   │   ├── documents/         # Document Center
│   │   ├── officer/           # Officer Portal
│   │   ├── tasks/             # Task Management (owner only)
│   │   ├── team/              # Team & Roles (owner only)
│   │   ├── layout.tsx         # wraps pages in AppShell
│   │   └── page.tsx           # Owner Dashboard
│   ├── globals.css            # design tokens
│   ├── icon.svg               # favicon
│   └── layout.tsx             # root layout, Inter font, AppProvider
├── components/
│   ├── layout/                # AppShell, Sidebar, Header, NotificationCenter, RoleGuard, nav-config
│   ├── shared/                # EmptyState, ErrorState, RestrictedAccess
│   └── ui/                    # Button, Input, Select, Avatar, Tabs, Badge, Card, DataTable, Pagination, Modal, Drawer, Skeleton
├── data/                      # mock datasets: agencies, clients, applications, documents, tasks, activity, audit
├── features/                  # dashboard, clients, applications, documents, tasks, officer, team, automation, audit
├── hooks/                     # use-app-context.tsx (roles, agencies, search, audit log, notifications)
├── lib/                       # cn() utility
└── types/                     # TypeScript interfaces and status constants
```
