import { Archetype, TerminalRole } from "@/types/mesh-terminal";
import {
  LayoutDashboard,
  Box,
  Compass,
  FileCode,
  Warehouse,
  Wrench,
  CalendarClock,
  Cpu,
  Scissors,
  Droplets,
  Sparkles,
  QrCode,
  CheckCircle2,
  AlertTriangle,
  FileBadge,
  PackageCheck,
  Truck,
  Coins,
  Wind,
  FileSpreadsheet,
  Timer,
  Award,
  Calendar,
  Shirt,
  Coffee,
  Users,
  ShieldAlert,
  GitPullRequest,
  MessageSquare,
  Mail,
  FolderKanban,
  Receipt,
  Wallet,
  Contact,
  Stethoscope,
  CalendarDays,
  BookOpen,
} from "lucide-react";

export interface NavItem {
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  roles: TerminalRole[];
}

export interface NavGroup {
  label: string;
  archetype: Archetype | "universal";
  items: NavItem[];
}

export const allNavGroups: NavGroup[] = [
  // ── UNIVERSAL CORE OVERVIEW ──
  {
    label: "Main Dashboard",
    archetype: "universal",
    items: [
      { title: "User Dashboard", href: "/dashboard", icon: LayoutDashboard, badge: "Live", roles: ["operator", "supervisor", "admin", "maintenance"] },
      { title: "Projects & Tasks / To-Do", href: "/projects", icon: FolderKanban, badge: "4 Active", roles: ["operator", "supervisor", "admin", "maintenance"] },
      { title: "SOP & Document Vault", href: "/documents", icon: BookOpen, badge: "ISO 13485", roles: ["operator", "supervisor", "admin", "maintenance"] },
    ],
  },

  // ── MANUFACTURING POD ──
  {
    label: "Executive & Planning",
    archetype: "manufacturing",
    items: [
      { title: "Executive Cockpit", href: "/executive", icon: LayoutDashboard, roles: ["admin"] },
      { title: "Work Orders & Runcards", href: "/orders", icon: Box, badge: "4 Active", roles: ["supervisor", "admin"] },
      { title: "Job Costing & Valuation", href: "/costing", icon: Coins, roles: ["admin"] },
    ],
  },
  {
    label: "Engineering & CAD/CAM",
    archetype: "manufacturing",
    items: [
      { title: "Bio-Design Review", href: "/engineering/design", icon: Compass, badge: "1 New", roles: ["admin"] },
      { title: "CAM & Machine Setup", href: "/engineering/cam", icon: FileCode, roles: ["admin"] },
      { title: "ECN Change Control", href: "/engineering/ecn", icon: GitPullRequest, badge: "2 ECN", roles: ["admin"] },
    ],
  },
  {
    label: "Inventory & Tool Crib",
    archetype: "manufacturing",
    items: [
      { title: "Raw Material Store", href: "/store/raw-materials", icon: Warehouse, badge: "1 Q-Hold", roles: ["supervisor", "admin"] },
      { title: "Tools & Accessories", href: "/store/tooling", icon: Wrench, roles: ["supervisor", "admin"] },
      { title: "Vendors & Supply Chain", href: "/vendors", icon: Truck, roles: ["supervisor", "admin"] },
    ],
  },
  {
    label: "Shopfloor Operations",
    archetype: "manufacturing",
    items: [
      { title: "Supervisor Dispatch", href: "/supervisor", icon: CalendarClock, roles: ["supervisor", "admin"] },
      { title: "Machine Fleet Kiosk", href: "/production", icon: Cpu, badge: "8 Running", roles: ["operator", "supervisor", "admin", "maintenance"] },
      { title: "Operator Timesheets", href: "/timesheets", icon: Timer, roles: ["operator", "supervisor", "admin"] },
      { title: "Preventative Maintenance", href: "/maintenance", icon: Wrench, badge: "2 Due", roles: ["operator", "supervisor", "admin", "maintenance"] },
    ],
  },
  {
    label: "Finishing & Post-Processing",
    archetype: "manufacturing",
    items: [
      { title: "Deburring Bench", href: "/operations/deburring", icon: Scissors, roles: ["operator", "supervisor", "admin"] },
      { title: "Cleaning & Passivation", href: "/operations/cleaning", icon: Droplets, roles: ["operator", "supervisor", "admin"] },
      { title: "Buffing & Surface Finishing", href: "/operations/buffing", icon: Sparkles, roles: ["operator", "supervisor", "admin"] },
      { title: "Fiber Laser Marking & UDI", href: "/operations/laser-marking", icon: QrCode, roles: ["operator", "supervisor", "admin"] },
    ],
  },
  {
    label: "Quality & Safety Compliance",
    archetype: "manufacturing",
    items: [
      { title: "QC Inspection (FAI / Final)", href: "/quality/qc", icon: CheckCircle2, roles: ["supervisor", "admin"] },
      { title: "NCR Disposition Board", href: "/quality/ncr", icon: AlertTriangle, badge: "1 Logged", roles: ["supervisor", "admin"] },
      { title: "QA eDHR Batch Release", href: "/quality/qa", icon: FileBadge, roles: ["admin"] },
      { title: "LOTO Safety & Isolation PIN", href: "/safety/loto", icon: ShieldAlert, badge: "1 Active", roles: ["supervisor", "admin", "maintenance"] },
      { title: "Competency & Certifications", href: "/compliance/competency", icon: Award, roles: ["admin"] },
    ],
  },
  {
    label: "Cleanroom & Logistics",
    archetype: "manufacturing",
    items: [
      { title: "Cleanroom Environmental", href: "/cleanroom", icon: Wind, badge: "Class 7", roles: ["supervisor", "admin"] },
      { title: "Cleanroom Packaging", href: "/packaging", icon: PackageCheck, roles: ["operator", "supervisor", "admin"] },
      { title: "Dispatch & Logistics", href: "/dispatch", icon: Truck, roles: ["admin"] },
      { title: "Accounting & ERP Bridge", href: "/accounting", icon: FileSpreadsheet, roles: ["admin"] },
    ],
  },

  // ── PROFESSIONAL SERVICES & AGENCY POD (Gauzy Core) ──
  {
    label: "Services & Financial Billing",
    archetype: "services",
    items: [
      { title: "Client Invoices & Billing", href: "/invoices", icon: Receipt, badge: "3 Unpaid", roles: ["supervisor", "admin"] },
      { title: "Expense Claims & Approvals", href: "/expenses", icon: Wallet, badge: "2 Due", roles: ["operator", "supervisor", "admin", "maintenance"] },
      { title: "Client Accounts CRM", href: "/clients", icon: Contact, roles: ["supervisor", "admin"] },
      { title: "Vendors & Supply Chain", href: "/vendors", icon: Truck, roles: ["supervisor", "admin"] },
      { title: "Timesheets & Rate Cards", href: "/timesheets", icon: Timer, roles: ["operator", "supervisor", "admin"] },
      { title: "Projects & Tasks / To-Do", href: "/projects", icon: FolderKanban, roles: ["operator", "supervisor", "admin", "maintenance"] },
    ],
  },

  // ── HEALTHCARE & CLINICAL POD ──
  {
    label: "Clinical Cases & PSI Clearances",
    archetype: "healthcare",
    items: [
      { title: "Clinical Cases & PSI", href: "/clinical", icon: Stethoscope, badge: "4 Active", roles: ["supervisor", "admin"] },
      { title: "Bio-Design CAD Review", href: "/engineering/design", icon: Compass, roles: ["admin"] },
      { title: "Cleanroom Environmental", href: "/cleanroom", icon: Wind, badge: "Class 7", roles: ["supervisor", "admin"] },
      { title: "QA eDHR Batch Release", href: "/quality/qa", icon: FileBadge, roles: ["admin"] },
    ],
  },

  // ── EVENTS POD ──
  {
    label: "Events & Live Production",
    archetype: "events",
    items: [
      { title: "Event Command Center", href: "/events", icon: Calendar, badge: "ON AIR", roles: ["operator", "supervisor", "admin"] },
    ],
  },

  // ── APPAREL POD ──
  {
    label: "Apparel & Technical Garments",
    archetype: "apparel",
    items: [
      { title: "Tech Packs & CMT Pipeline", href: "/apparel", icon: Shirt, badge: "2 Active", roles: ["operator", "supervisor", "admin"] },
    ],
  },

  // ── HOSPITALITY POD ──
  {
    label: "Hospitality & Kiosk POS",
    archetype: "hospitality",
    items: [
      { title: "POS & Stock Par Control", href: "/hospitality", icon: Coffee, badge: "Live POS", roles: ["operator", "supervisor", "admin"] },
    ],
  },

  // ── UNIVERSAL COMMUNICATIONS & PLATFORM ──
  {
    label: "Communications & Mail Hub",
    archetype: "universal",
    items: [
      {
        title: "Team Chat & Channels",
        href: "/chat",
        icon: MessageSquare,
        badge: "Live",
        roles: ["operator", "supervisor", "admin", "maintenance"],
      },
      {
        title: "Company Mail & Inboxes",
        href: "/mail",
        icon: Mail,
        badge: "2 New",
        roles: ["operator", "supervisor", "admin"],
      },
    ],
  },
  {
    label: "Administration & Roster",
    archetype: "universal",
    items: [
      { title: "Operators & Terminal Roster", href: "/people", icon: Users, badge: "4 Active", roles: ["admin"] },
      { title: "Leave & Time-Off Approvals", href: "/time-off", icon: CalendarDays, badge: "HRM", roles: ["operator", "supervisor", "admin", "maintenance"] },
    ],
  },
];
