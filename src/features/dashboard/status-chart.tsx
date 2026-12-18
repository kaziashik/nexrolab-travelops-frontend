"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { APPLICATION_STATUS_FLOW, type ApplicationStatus, type VisaApplication } from "@/types";

const STATUS_BAR_COLORS: Record<ApplicationStatus, string> = {
  Inquiry: "#94a3b8",
  "Documents Pending": "#f59e0b",
  "Document Verification": "#d97706",
  "Officer Review": "#4f46e5",
  Submitted: "#3b82f6",
  Processing: "#2563eb",
  Approved: "#059669",
  Rejected: "#dc2626",
  Cancelled: "#64748b",
};

const SHORT_LABELS: Record<ApplicationStatus, string> = {
  Inquiry: "Inquiry",
  "Documents Pending": "Docs Pending",
  "Document Verification": "Verification",
  "Officer Review": "Officer Rev.",
  Submitted: "Submitted",
  Processing: "Processing",
  Approved: "Approved",
  Rejected: "Rejected",
  Cancelled: "Cancelled",
};

export function ApplicationStatusChart({ applications }: { applications: VisaApplication[] }) {
  const data = APPLICATION_STATUS_FLOW.map((status) => ({
    status,
    shortLabel: SHORT_LABELS[status],
    count: applications.filter((app) => app.status === status).length,
    color: STATUS_BAR_COLORS[status],
  }));

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 12, left: -18, bottom: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
          <XAxis
            dataKey="shortLabel"
            tick={{ fontSize: 11, fill: "#64748b" }}
            axisLine={{ stroke: "#e2e8f0" }}
            tickLine={false}
            interval={0}
            angle={-22}
            textAnchor="end"
            height={52}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fontSize: 12, fill: "#64748b" }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            cursor={{ fill: "#f1f5f9" }}
            contentStyle={{
              backgroundColor: "#ffffff",
              borderColor: "#e2e8f0",
              borderRadius: "0.5rem",
              fontSize: "12px",
            }}
            formatter={(value) => [`${value} applications`, "Count"]}
            labelFormatter={(_, payload) => payload?.[0]?.payload?.status ?? ""}
          />
          <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={36}>
            {data.map((entry) => (
              <Cell key={entry.status} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
