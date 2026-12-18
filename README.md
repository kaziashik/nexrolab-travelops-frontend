# TravelOps — Enterprise Travel Agency CRM & Visa Operations Platform

A multi-tenant B2B CRM and visa operations frontend built for travel agencies to manage clients, visa applications, secure documents, and team tasks.

## Tech Stack
- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4
- **Icons:** `lucide-react`
- **Charts:** `recharts`
- **Data:** Realistic static/mock TypeScript datasets in `src/data/` (no backend required)

---

## Setup & Local Development

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev

# 3. Run ESLint
npm run lint

# 4. Run production build
npm run build
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Completed Core Features

### 1. App Layout & Role Switcher
- Persistent dark-navy sidebar (`#0F172A`) with **Agency Switcher** (3 agencies: Meridian Global Mobility, Atlas Visa Partners, Horizon Relocation Desk).
- Top header with dynamic breadcrumb, global search bar, **Role Switcher** (no real authentication), and user menu.
- **Role-Based Views & Guards:**
  - **Agency Owner (`Elena Rostova`):** Full access to Owner Dashboard, Clients, Visa Applications, Document Center, Task Management, and Officer Portal preview.
  - **Country Processing Officer (`Alistair Sterling` / `Meera Nair`):** Restricted access — sees **only** applications and documents explicitly assigned to them. Opening an owner-only route or an unassigned `/applications/[id]` displays a `RestrictedAccess` state.

### 2. Owner Dashboard (`/`)
- 4 KPI cards (Active Clients, Active Applications, Documents Pending Review, Visa Approval Rate).
- **Application Status Pipeline** bar chart covering all 9 stages (`Inquiry` → `Documents Pending` → `Document Verification` → `Officer Review` → `Submitted` → `Processing` → `Approved` / `Rejected` / `Cancelled`).
- Upcoming Deadlines panel with priority badges and days-left countdowns.
- Recent Agency Activity feed.
- Interactive **Refresh** (loading skeleton) and **Simulate Error** (error state with retry) controls.

### 3. Clients (`/clients` & `/clients/[id]`)
- Searchable, filterable (destination country, status), and paginated client directory.
- Responsive table that automatically converts into stacked cards on mobile (`390px`).
- Full Client Profile page with passport/contact metadata, linked visa applications, linked documents, and editable internal case notes.

### 4. Visa Applications (`/applications` & `/applications/[id]`)
- Filterable and paginated applications list scoped by active role.
- Application Detail page with interactive **Status Stepper**, **Move to Next Status** action (updates status & appends live timeline event), **Document Checklist**, and **Case Timeline**.

### 5. Secure Document Center (`/documents`)
- Folder navigation with live counts (including an empty folder state).
- Searchable document list and details panel (becomes a slide-over drawer on mobile/tablet).
- **Permission Modal** supporting all 7 permissions (`View`, `Download`, `Upload`, `Replace`, `Approve`, `Reject`, `Delete`) across Owner, Officer, and Client roles.
- Interactive `Approve`, `Reject`, `Replace`, and `Delete` (with confirmation modal) actions.

### 6. Task Management (`/tasks`)
- Toggle between **Kanban Board** (`To Do`, `In Progress`, `Review`, `Done`) and **List View**.
- Search and priority filters, loading skeleton, and empty state.
- **Task Detail Drawer** (full-screen on `390px`) with status/priority selectors, assignees, due date, progress bar, and interactive subtask checkboxes.

### 7. Country Officer Portal (`/officer`)
- Assigned applications list with click-to-filter document review queue.
- **Approve**, **Request Correction**, and **Reject** document actions, with a required **Reason Modal** for rejections and correction requests.

### 8. Responsive Design
- **Desktop (`1440px` / `1280px`):** Full persistent sidebar and multi-column grids.
- **Tablet (`768px`):** Collapsible sidebar and adjusted 2-column grids.
- **Mobile (`390px`):** Slide-over navigation drawer, tables stacked as cards, full-screen drawers, and zero horizontal body scroll.

---

## Pending / Optional Bonus Features
- Drag-and-drop on the Kanban board
- Calendar view and task dependencies
- Team management and Roles & Permissions matrix
- Workflow automation builder (`When → If → Then`)
- Audit logs and notification center

---

## Assumptions Made
1. **No Backend / Auth:** All mutations (status advances, document reviews, permission edits, subtask toggles, case notes) update client-side React state for demo purposes and reset on full page reload.
2. **Explicit Officer Assignment:** Per the specification, belonging to a country specialty does not grant access to all cases in that country; access is strictly checked against `user.assignedApplicationIds`.
3. **Mock Data:** All 16 clients, 20 visa applications, 16 documents, and 14 tasks use realistic sample data with no placeholder lorem ipsum.

---

## Folder Structure

```text
src/
├── app/
│   ├── (dashboard)/
│   │   ├── applications/
│   │   ├── clients/
│   │   ├── documents/
│   │   ├── officer/
│   │   ├── tasks/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── globals.css
│   ├── icon.svg
│   └── layout.tsx
├── components/
│   ├── layout/      # AppShell, Sidebar, Header, RoleGuard, nav-config
│   ├── shared/      # EmptyState, ErrorState, RestrictedAccess
│   └── ui/          # Button, Input, Select, Avatar, Tabs, Badge, Card, DataTable, Pagination, Modal, Drawer, Skeleton
├── data/            # Realistic mock datasets (agencies, clients, applications, documents, tasks, activity)
├── features/        # Domain modules (dashboard, clients, applications, documents, tasks, officer)
├── hooks/           # AppContext (role switcher, agency switcher, global search, access helpers)
├── lib/             # cn() utility
└── types/           # TypeScript interfaces and status flow constants
```
