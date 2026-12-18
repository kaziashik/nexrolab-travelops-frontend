import type { AppNotification, AuditEvent } from "@/types";

export const AUDIT_SEED: AuditEvent[] = [
  { id: "aud-01", timestamp: "2026-12-18 09:14", actor: "Alistair Sterling", action: "Approved document", target: "Certificate of Sponsorship — Amara Okafor", category: "Document" },
  { id: "aud-02", timestamp: "2026-12-18 08:52", actor: "Meera Nair", action: "Moved to Officer Review", target: "CA-2026-102", category: "Application" },
  { id: "aud-03", timestamp: "2026-12-17 17:30", actor: "Elena Rostova", action: "Assigned task", target: "Verify NHS Trust letter for Priya Raman", category: "Task" },
  { id: "aud-04", timestamp: "2026-12-17 15:05", actor: "Alistair Sterling", action: "Requested correction", target: "Bank statement — Fatima Al-Zahra", category: "Document" },
  { id: "aud-05", timestamp: "2026-12-17 11:48", actor: "Elena Rostova", action: "Onboarded client", target: "Kofi Asante", category: "Client" },
  { id: "aud-06", timestamp: "2026-12-16 16:20", actor: "Meera Nair", action: "Submitted to portal", target: "AU-2026-105", category: "Application" },
  { id: "aud-07", timestamp: "2026-12-16 10:02", actor: "Elena Rostova", action: "Updated permissions", target: "Passeport scan — Priya Raman", category: "Permission" },
  { id: "aud-08", timestamp: "2026-12-15 13:40", actor: "Alistair Sterling", action: "Rejected document", target: "Anabin_University_Recognition.pdf", category: "Document" },
  { id: "aud-09", timestamp: "2026-12-14 09:30", actor: "Elena Rostova", action: "Changed priority to Urgent", target: "Complete UKVI compliance check", category: "Task" },
  { id: "aud-10", timestamp: "2026-12-12 14:15", actor: "Meera Nair", action: "Lodged with Home Affairs", target: "AU-2026-114", category: "Application" },
  { id: "aud-11", timestamp: "2026-12-10 10:00", actor: "Elena Rostova", action: "Updated team role", target: "Country Officer — Canada & Australia", category: "Team" },
  { id: "aud-12", timestamp: "2026-12-05 18:45", actor: "Alistair Sterling", action: "Closed file", target: "ES-2026-107", category: "Application" },
];

export const NOTIFICATIONS_SEED: AppNotification[] = [
  {
    id: "ntf-01",
    kind: "alert",
    title: "Correction requested",
    body: "Bank statement for Fatima Al-Zahra covers 25 days; UKVI requires 28.",
    time: "4 hours ago",
    read: false,
  },
  {
    id: "ntf-02",
    kind: "approval",
    title: "Document approved",
    body: "Certificate of Sponsorship for Amara Okafor was approved by Alistair Sterling.",
    time: "18 mins ago",
    read: false,
  },
  {
    id: "ntf-03",
    kind: "task",
    title: "Task due in 2 days",
    body: "UKVI compliance check for Amara Okafor is due on 2026-12-20.",
    time: "1 hour ago",
    read: false,
  },
  {
    id: "ntf-04",
    kind: "system",
    title: "Team role updated",
    body: "Country Officer permissions for Canada & Australia were updated.",
    time: "Yesterday",
    read: true,
  },
  {
    id: "ntf-05",
    kind: "alert",
    title: "Unassigned case",
    body: "Mateo Silva (US-2026-110) has no processing officer assigned yet.",
    time: "Yesterday",
    read: true,
  },
];
