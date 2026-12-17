import { TerminalRole } from "@/types/mesh-terminal";

export interface RoutePermission {
  pattern: RegExp | string;
  allowedRoles: TerminalRole[];
  title: string;
}

// Exact route permission mapping
export const routePermissions: RoutePermission[] = [
  // Admin Only
  { pattern: /^\/executive/, allowedRoles: ["admin"], title: "Executive Cockpit" },
  { pattern: /^\/costing/, allowedRoles: ["admin"], title: "Job Costing Valuation" },
  { pattern: /^\/accounting/, allowedRoles: ["admin"], title: "Accounting & ERP Bridge" },
  { pattern: /^\/quality\/qa/, allowedRoles: ["admin"], title: "QA eDHR Batch Release" },
  { pattern: /^\/engineering\/design/, allowedRoles: ["admin"], title: "Bio-Design CAD Review" },
  { pattern: /^\/engineering\/cam/, allowedRoles: ["admin"], title: "CAM & Machine Setup" },
  { pattern: /^\/engineering\/ecn/, allowedRoles: ["admin"], title: "ECN Change Control" },
  { pattern: /^\/engineering\/bom/, allowedRoles: ["admin", "supervisor", "store"], title: "Multi-Level BOM & Reservation" },
  { pattern: /^\/compliance\/competency/, allowedRoles: ["admin"], title: "ISO 13485 Qualifications" },
  { pattern: /^\/dispatch/, allowedRoles: ["admin"], title: "Dispatch & Logistics" },
  { pattern: /^\/people/, allowedRoles: ["admin"], title: "People & Operator Directory" },
  { pattern: /^\/settings/, allowedRoles: ["admin"], title: "Settings & System Config" },

  // Supervisor & Admin & Floor
  { pattern: /^\/dashboard/, allowedRoles: ["operator", "supervisor", "admin", "maintenance", "store"], title: "User Dashboard & Cockpit" },
  { pattern: /^\/projects/, allowedRoles: ["operator", "supervisor", "admin", "maintenance", "store"], title: "Projects & Tasks / To-Do" },
  { pattern: /^\/invoices/, allowedRoles: ["supervisor", "admin"], title: "Client Invoicing & Billing" },
  { pattern: /^\/expenses/, allowedRoles: ["operator", "supervisor", "admin", "maintenance", "store"], title: "Expense Claims & Reimbursements" },
  { pattern: /^\/clients/, allowedRoles: ["supervisor", "admin"], title: "Client Accounts CRM" },
  { pattern: /^\/clinical/, allowedRoles: ["supervisor", "admin"], title: "Clinical Cases & PSI Clearances" },
  { pattern: /^\/chat/, allowedRoles: ["operator", "supervisor", "admin", "maintenance", "store"], title: "Team Chat & Channels" },
  { pattern: /^\/mail/, allowedRoles: ["operator", "supervisor", "admin", "maintenance", "store"], title: "Company Mail & Inboxes" },
  { pattern: /^\/orders/, allowedRoles: ["supervisor", "admin"], title: "Work Orders & Runcards" },
  { pattern: /^\/supervisor/, allowedRoles: ["supervisor", "admin"], title: "Supervisor Dispatch" },
  { pattern: /^\/maintenance/, allowedRoles: ["supervisor", "admin", "maintenance"], title: "Preventative Maintenance" },
  { pattern: /^\/quality\/qc/, allowedRoles: ["supervisor", "admin"], title: "QC Inspection (FAI)" },
  { pattern: /^\/quality\/ncr/, allowedRoles: ["supervisor", "admin"], title: "NCR Disposition Board" },
  { pattern: /^\/quality\/capa/, allowedRoles: ["supervisor", "admin"], title: "Closed-Loop CAPA" },
  { pattern: /^\/quality\/traceability/, allowedRoles: ["supervisor", "admin"], title: "Lot & UDI Traceability" },
  { pattern: /^\/safety\/loto/, allowedRoles: ["supervisor", "admin", "maintenance"], title: "LOTO Safety Isolation" },
  { pattern: /^\/store\/raw-materials/, allowedRoles: ["supervisor", "admin", "store"], title: "Raw Material Store" },
  { pattern: /^\/store\/tooling/, allowedRoles: ["supervisor", "admin", "store"], title: "Tooling & Accessories Crib" },
  { pattern: /^\/vendors/, allowedRoles: ["supervisor", "admin", "store"], title: "Vendors & Suppliers" },
  { pattern: /^\/cleanroom/, allowedRoles: ["supervisor", "admin"], title: "Cleanroom Environmental Telemetry" },

  // Operator, Supervisor, Admin (Floor Execution)
  { pattern: /^\/production/, allowedRoles: ["operator", "supervisor", "admin", "maintenance"], title: "Machine Fleet Kiosk" },
  { pattern: /^\/timesheets/, allowedRoles: ["operator", "supervisor", "admin"], title: "Operator Timesheets" },
  { pattern: /^\/operations\/deburring/, allowedRoles: ["operator", "supervisor", "admin"], title: "Deburring Bench" },
  { pattern: /^\/operations\/cleaning/, allowedRoles: ["operator", "supervisor", "admin"], title: "Cleaning & Passivation" },
  { pattern: /^\/operations\/buffing/, allowedRoles: ["operator", "supervisor", "admin"], title: "Buffing & Polishing" },
  { pattern: /^\/operations\/laser-marking/, allowedRoles: ["operator", "supervisor", "admin"], title: "Laser Marking & UDI" },
  { pattern: /^\/packaging/, allowedRoles: ["operator", "supervisor", "admin"], title: "Cleanroom Packaging" },

  // Other Pods (Accessible to all roles when archetype is enabled)
  { pattern: /^\/events/, allowedRoles: ["operator", "supervisor", "admin"], title: "Events Command" },
  { pattern: /^\/apparel/, allowedRoles: ["operator", "supervisor", "admin"], title: "Apparel & CMT" },
  { pattern: /^\/hospitality/, allowedRoles: ["operator", "supervisor", "admin"], title: "Hospitality POS" },
];

export function isRouteAllowed(pathname: string, role: TerminalRole = "operator"): boolean {
  if (role === "admin") return true;
  if (pathname === "/" || pathname === "/_not-found") return true;

  const matched = routePermissions.find((p) =>
    typeof p.pattern === "string" ? p.pattern === pathname : p.pattern.test(pathname)
  );

  if (!matched) return true; // default allow if unspecified
  return matched.allowedRoles.includes(role);
}

export function getRouteTitle(pathname: string): string {
  const matched = routePermissions.find((p) =>
    typeof p.pattern === "string" ? p.pattern === pathname : p.pattern.test(pathname)
  );
  return matched?.title || "Operational Terminal";
}

export function getAllowedRoles(pathname: string): TerminalRole[] {
  const matched = routePermissions.find((p) =>
    typeof p.pattern === "string" ? p.pattern === pathname : p.pattern.test(pathname)
  );
  return matched?.allowedRoles || ["admin"];
}
