import type { BadgeTone } from "@/components/ui/badge";

export type UserRole = "owner" | "officer";

export interface Agency {
  id: string;
  name: string;
  code: string;
  headquarters: string;
  activeClients: number;
  plan: "Enterprise" | "Growth";
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  title: string;
  agencyId: string;
  countrySpecialty?: string;
  /** Explicit case assignments — belonging to a country alone does NOT grant access. */
  assignedApplicationIds: string[];
}

export type ClientStatus = "Active" | "Onboarding" | "Inactive";

export interface Client {
  id: string;
  agencyId: string;
  fullName: string;
  email: string;
  phone: string;
  nationality: string;
  destinationCountry: string;
  passportNumber: string;
  passportExpiry: string;
  status: ClientStatus;
  createdAt: string;
  notes: string;
}

export const APPLICATION_STATUS_FLOW = [
  "Inquiry",
  "Documents Pending",
  "Document Verification",
  "Officer Review",
  "Submitted",
  "Processing",
  "Approved",
  "Rejected",
  "Cancelled",
] as const;

export type ApplicationStatus = (typeof APPLICATION_STATUS_FLOW)[number];

export const ACTIVE_STATUS_STEPS: ApplicationStatus[] = [
  "Inquiry",
  "Documents Pending",
  "Document Verification",
  "Officer Review",
  "Submitted",
  "Processing",
  "Approved",
];

export const APPLICATION_STATUS_TONE: Record<ApplicationStatus, BadgeTone> = {
  Inquiry: "neutral",
  "Documents Pending": "warning",
  "Document Verification": "warning",
  "Officer Review": "info",
  Submitted: "primary",
  Processing: "primary",
  Approved: "success",
  Rejected: "danger",
  Cancelled: "neutral",
};

export type ChecklistItemStatus = "Required" | "Uploaded" | "Verified" | "Correction Requested" | "Rejected";

export interface ApplicationChecklistItem {
  id: string;
  label: string;
  required: boolean;
  status: ChecklistItemStatus;
  documentId?: string;
  updatedAt?: string;
}

export interface ApplicationTimelineEvent {
  id: string;
  date: string;
  actor: string;
  title: string;
  description: string;
}

export interface VisaApplication {
  id: string;
  referenceCode: string;
  agencyId: string;
  clientId: string;
  clientName: string;
  destinationCountry: string;
  visaType: string;
  status: ApplicationStatus;
  assignedOfficerId: string | null;
  assignedOfficerName: string | null;
  submittedDate: string;
  targetDecisionDate: string;
  feeUsd: number;
  checklist: ApplicationChecklistItem[];
  timeline: ApplicationTimelineEvent[];
}

export type DocumentPermission =
  | "View"
  | "Download"
  | "Upload"
  | "Replace"
  | "Approve"
  | "Reject"
  | "Delete";

export const ALL_DOCUMENT_PERMISSIONS: DocumentPermission[] = [
  "View",
  "Download",
  "Upload",
  "Replace",
  "Approve",
  "Reject",
  "Delete",
];

export type DocumentReviewStatus =
  | "Pending Review"
  | "Approved"
  | "Rejected"
  | "Correction Requested";

export interface DocumentFolder {
  id: string;
  name: string;
  parentId: string | null;
  country?: string;
}

export interface DocumentItem {
  id: string;
  folderId: string;
  applicationId: string;
  clientId: string;
  clientName: string;
  name: string;
  category: string;
  fileType: "PDF" | "JPG" | "PNG" | "DOCX";
  sizeKb: number;
  uploadedBy: string;
  uploadedAt: string;
  status: DocumentReviewStatus;
  reviewNote?: string;
  permissions: {
    owner: DocumentPermission[];
    officer: DocumentPermission[];
    client: DocumentPermission[];
  };
}

export type TaskStatus = "To Do" | "In Progress" | "Review" | "Done";
export type TaskPriority = "Low" | "Medium" | "High" | "Urgent";

export interface TaskSubtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface TaskItem {
  id: string;
  agencyId: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignees: string[];
  dueDate: string;
  applicationId?: string;
  clientName?: string;
  dependsOn?: string[];
  subtasks: TaskSubtask[];
}

export interface ActivityItem {
  id: string;
  agencyId: string;
  actor: string;
  action: string;
  target: string;
  timestamp: string;
  type: "application" | "document" | "task" | "client";
}

export interface DeadlineItem {
  id: string;
  agencyId: string;
  title: string;
  clientName: string;
  applicationId: string;
  dueDate: string;
  daysLeft: number;
  priority: TaskPriority;
}

export type AuditCategory =
  | "Application"
  | "Document"
  | "Task"
  | "Permission"
  | "Team"
  | "Client";

export interface AuditEvent {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  target: string;
  category: AuditCategory;
}

export type NotificationKind = "approval" | "alert" | "task" | "system";

export interface AppNotification {
  id: string;
  kind: NotificationKind;
  title: string;
  body: string;
  time: string;
  read: boolean;
}
