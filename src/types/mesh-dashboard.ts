// MESH USER DASHBOARD WIDGETS CONTRACT
export type DashboardWidgetId =
  | "live_timer"
  | "quick_actions"
  | "my_tasks"
  | "kpi_overview"
  | "fleet_status"
  | "invoicing_glance"
  | "expenses_glance"
  | "clinical_cases"
  | "comms_highlights";

export interface DashboardWidgetConfig {
  id: DashboardWidgetId;
  title: string;
  description: string;
  enabled: boolean;
  order: number;
  category: "core" | "operations" | "finance" | "clinical";
}

export const defaultDashboardWidgets: DashboardWidgetConfig[] = [
  {
    id: "live_timer",
    title: "Shift Punch-Clock & Live Timer",
    description: "Active elapsed work timer with 1-click play/pause and runcard assignment",
    enabled: true,
    order: 1,
    category: "core",
  },
  {
    id: "kpi_overview",
    title: "Executive & Operational KPIs",
    description: "Glancable metrics for shift hours, active runcards, revenue, and quality release",
    enabled: true,
    order: 2,
    category: "core",
  },
  {
    id: "quick_actions",
    title: "Shopfloor Quick Actions",
    description: "Fast-trigger shortcuts for machine breakdown, new task, new invoice, and claims",
    enabled: true,
    order: 3,
    category: "operations",
  },
  {
    id: "my_tasks",
    title: "My Assigned Tasks & Subtasks",
    description: "Interactive checklist to-dos and NPI project milestone tickets",
    enabled: true,
    order: 4,
    category: "operations",
  },
  {
    id: "fleet_status",
    title: "CNC Machine Fleet Telemetry",
    description: "Live spindle status, rpm, feed rate, and telemetry radar for active stations",
    enabled: true,
    order: 5,
    category: "operations",
  },
  {
    id: "invoicing_glance",
    title: "Invoices & Revenue Inflow",
    description: "Recent client billing items, Net30 collections, and overdue payment alerts",
    enabled: true,
    order: 6,
    category: "finance",
  },
  {
    id: "expenses_glance",
    title: "Pending Expense Claims",
    description: "Tooling purchases, travel reimbursements, and manager approvals queue",
    enabled: true,
    order: 7,
    category: "finance",
  },
  {
    id: "clinical_cases",
    title: "Urgent Clinical PSI Cases",
    description: "Surgeon clearance queue, 3D anatomical models, and planned surgery dates",
    enabled: true,
    order: 8,
    category: "clinical",
  },
  {
    id: "comms_highlights",
    title: "Team Collaboration Highlights",
    description: "Real-time #general & #cnc-pod-1 chatter and high-priority company mail",
    enabled: true,
    order: 9,
    category: "core",
  },
];
