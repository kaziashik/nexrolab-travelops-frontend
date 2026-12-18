# TravelOps — Figma Audit & Design Tokens

**Figma File:** `TravelOps Enterprise SaaS Platform`

## 1. Screen Inventory (10 Responsive Frames)
1. **01 — Agency Owner Dashboard** (KPI cards, application status chart, recent activity, upcoming deadlines)
2. **02 — Client Management & Profile** (searchable/filterable client directory + full client profile)
3. **03 — Visa Application Management** (application list, status badges, detail page, stepper, document checklist, timeline)
4. **04 — Secure Document Center** (folder tree, document list, details panel, permission modal)
5. **05 — Country Officer Portal** (assigned applications & document review: Approve, Reject, Request correction)
6. **06 — Advanced Task Management** (List view, Kanban board, task detail drawer with subtasks)
7. **07 — Team Management** *(Bonus)*
8. **08 — Workflow Automation** *(Bonus: When → If → Then)*
9. **09 — Roles & Permissions** *(Bonus: RBAC matrix)*
10. **10 — Audit Logs & Notifications** *(Bonus)*

## 2. Design Tokens
- **Sidebar / Top Header:** `#0F172A` (Slate 900) with `#1E293B` hover and `#2563EB` active accent
- **Page Background:** `#F8FAFC` (Slate 50)
- **Card Surface:** `#FFFFFF` with `1px solid #E2E8F0` border and subtle shadow
- **Primary Brand Blue:** `#2563EB` (hover `#1D4ED8`, soft `#EFF6FF`)
- **Typography:** `Inter` (`font-sans`), clean hierarchy (`text-2xl font-semibold` page titles, `text-sm` body, `text-xs font-medium` badges/labels)
- **Border Radius:** Cards `12px` (`rounded-xl`), inputs/buttons `8px` (`rounded-lg`), badges `9999px` (`rounded-full`)

## 3. Responsive Breakpoints
- **Desktop (`1440px` / `1280px`):** Full persistent sidebar + multi-column grids
- **Tablet (`768px`):** Collapsible sidebar + adjusted 2-column grids
- **Mobile (`390px`):** Slide-over navigation drawer, tables stacked as cards, full-screen task/detail drawers, zero horizontal body scroll
