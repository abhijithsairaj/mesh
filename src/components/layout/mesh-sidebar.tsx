"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Archetype, TerminalRole, TerminalOperator } from "@/types/mesh-terminal";
import { initialOperators } from "@/lib/terminal-mock-data";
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
  Building2,
  Settings,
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
  Lock,
  MessageSquare,
  Mail,
} from "lucide-react";

interface NavItem {
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  roles: TerminalRole[];
}

interface NavGroup {
  label: string;
  archetype: Archetype | "universal";
  items: NavItem[];
}

const allNavGroups: NavGroup[] = [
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
    ],
  },
  {
    label: "Shopfloor Operations",
    archetype: "manufacturing",
    items: [
      { title: "Supervisor Dispatch", href: "/supervisor", icon: CalendarClock, roles: ["supervisor", "admin"] },
      { title: "Machine Fleet Kiosk", href: "/production", icon: Cpu, badge: "8 Running", roles: ["operator", "supervisor", "admin", "maintenance"] },
      { title: "Operator Timesheets", href: "/timesheets", icon: Timer, roles: ["operator", "supervisor", "admin"] },
      { title: "Preventative Maintenance", href: "/maintenance", icon: Wrench, badge: "2 Due", roles: ["supervisor", "admin", "maintenance"] },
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
    label: "Cleanroom, Delivery & ERP",
    archetype: "manufacturing",
    items: [
      { title: "Cleanroom Environmental", href: "/cleanroom", icon: Wind, badge: "Class 7", roles: ["supervisor", "admin"] },
      { title: "Cleanroom Packaging", href: "/packaging", icon: PackageCheck, roles: ["operator", "supervisor", "admin"] },
      { title: "Dispatch & Logistics", href: "/dispatch", icon: Truck, roles: ["admin"] },
      { title: "Accounting & ERP Bridge", href: "/accounting", icon: FileSpreadsheet, roles: ["admin"] },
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
    ],
  },
];

export function MeshSidebar() {
  const pathname = usePathname();
  const [operator, setOperator] = useState<TerminalOperator>(initialOperators[0]);
  const [activeArchetypes, setActiveArchetypes] = useState<Archetype[]>([
    "manufacturing",
    "events",
    "apparel",
    "hospitality",
  ]);

  useEffect(() => {
    try {
      const savedOp = localStorage.getItem("mesh_active_operator");
      if (savedOp) {
        setOperator(JSON.parse(savedOp));
      }
      const savedArch = localStorage.getItem("mesh_active_archetypes");
      if (savedArch) {
        setActiveArchetypes(JSON.parse(savedArch));
      }
    } catch (e) {
      // ignore
    }

    const opHandler = (e: any) => {
      if (e.detail) setOperator(e.detail);
    };

    const archHandler = (e: any) => {
      if (e.detail) setActiveArchetypes(e.detail);
    };

    window.addEventListener("mesh-operator-changed", opHandler);
    window.addEventListener("mesh-archetypes-changed", archHandler);

    return () => {
      window.removeEventListener("mesh-operator-changed", opHandler);
      window.removeEventListener("mesh-archetypes-changed", archHandler);
    };
  }, []);

  const userRole = operator.role || "operator";

  // Filter groups:
  // 1. Archetype must be active (or universal)
  // 2. Filter items by user role
  // 3. Drop empty groups
  const visibleGroups = allNavGroups
    .filter((g) => g.archetype === "universal" || activeArchetypes.includes(g.archetype as Archetype))
    .map((g) => ({
      ...g,
      items: g.items.filter((item) => item.roles.includes(userRole)),
    }))
    .filter((g) => g.items.length > 0);

  return (
    <aside className="w-72 border-r border-border/80 bg-card/75 backdrop-blur-md flex flex-col h-screen sticky top-0 select-none transition-colors">
      {/* Brand Header */}
      <div className="p-5 border-b border-border/80 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center text-primary-foreground font-black text-xl tracking-wider shadow-sm transition-transform group-hover:scale-105">
            M
          </div>
          <div>
            <div className="font-bold text-base tracking-tight text-foreground flex items-center gap-2">
              <span>MESH</span>
            </div>
            <p className="text-xs text-muted-foreground flex items-center gap-1 font-medium mt-0.5">
              <Building2 className="h-3.5 w-3.5 text-primary/70" /> Jayon Surgical MES
            </p>
          </div>
        </Link>
      </div>

      {/* Nav Groups filtered by Role & Active Archetypes */}
      <div className="flex-1 overflow-y-auto px-4 py-5 space-y-6">
        {visibleGroups.map((group) => (
          <div key={group.label} className="space-y-1.5">
            <div className="px-3 text-[10px] font-bold tracking-wider text-muted-foreground uppercase opacity-80 flex items-center justify-between">
              <span>{group.label}</span>
              {group.archetype !== "universal" && (
                <span className="text-[9px] lowercase font-mono opacity-50">
                  {group.archetype}
                </span>
              )}
            </div>
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-[background-color,color,transform] duration-100 ease-out active:scale-[0.98]",
                      isActive
                        ? "bg-primary text-primary-foreground shadow-xs font-semibold"
                        : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <Icon
                        className={cn(
                          "h-4 w-4 shrink-0",
                          isActive ? "text-primary-foreground" : "text-muted-foreground"
                        )}
                      />
                      <span className="truncate">{item.title}</span>
                    </div>
                    {item.badge && (
                      <span
                        className={cn(
                          "text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0",
                          isActive
                            ? "bg-primary-foreground/20 text-primary-foreground"
                            : "bg-muted text-muted-foreground"
                        )}
                      >
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Footer System Status & Settings Link (Admin Only) */}
      <div className="p-4 border-t border-border/80 bg-muted/20 space-y-2">
        {userRole === "admin" ? (
          <Link
            href="/settings"
            className={cn(
              "flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors",
              pathname === "/settings"
                ? "bg-primary text-primary-foreground font-semibold"
                : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
            )}
          >
            <div className="flex items-center gap-3">
              <Settings className="h-4 w-4" />
              <span>Settings & Archetypes</span>
            </div>
            <span className="text-[11px] font-mono opacity-80">v0.09</span>
          </Link>
        ) : (
          <div className="px-3 py-2 rounded-lg bg-card border border-border/60 text-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
              <span className="font-semibold text-foreground truncate">{operator.name}</span>
            </div>
            <span className="text-[10px] uppercase font-mono font-bold text-muted-foreground">
              {userRole}
            </span>
          </div>
        )}

        <div className="px-3 pt-2 flex items-center justify-between text-[11px] text-muted-foreground border-t border-border/40">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="font-medium text-foreground/80">Local Core Active</span>
          </div>
          <span className="font-mono text-[10px]">Port 3001</span>
        </div>
      </div>
    </aside>
  );
}
