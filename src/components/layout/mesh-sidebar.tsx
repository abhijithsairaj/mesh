"use client";

import { useState, useEffect, useCallback } from "react";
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
  MessageSquare,
  Mail,
  FolderKanban,
  PanelLeftClose,
  PanelLeft,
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
      { title: "Projects & Tasks / To-Do", href: "/projects", icon: FolderKanban, badge: "4 Active", roles: ["operator", "supervisor", "admin", "maintenance"] },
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
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activeArchetypes, setActiveArchetypes] = useState<Archetype[]>([
    "manufacturing",
    "events",
    "apparel",
    "hospitality",
  ]);

  const toggleCollapse = useCallback(() => {
    setIsCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("mesh_sidebar_collapsed", next ? "true" : "false");
      } catch (e) {
        // ignore
      }
      window.dispatchEvent(new CustomEvent("mesh-sidebar-toggle", { detail: { isCollapsed: next } }));
      return next;
    });
  }, []);

  useEffect(() => {
    try {
      const savedOp = localStorage.getItem("mesh_active_operator");
      if (savedOp) setOperator(JSON.parse(savedOp));

      const savedArch = localStorage.getItem("mesh_active_archetypes");
      if (savedArch) setActiveArchetypes(JSON.parse(savedArch));

      const savedCollapsed = localStorage.getItem("mesh_sidebar_collapsed");
      if (savedCollapsed === "true") setIsCollapsed(true);
    } catch (e) {
      // ignore
    }

    const opHandler = (e: any) => {
      if (e.detail) setOperator(e.detail);
    };

    const archHandler = (e: any) => {
      if (e.detail) setActiveArchetypes(e.detail);
    };

    const sidebarHandler = (e: any) => {
      if (e.detail && typeof e.detail.isCollapsed === "boolean") {
        setIsCollapsed(e.detail.isCollapsed);
      }
    };

    const keyHandler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        toggleCollapse();
      }
    };

    window.addEventListener("mesh-operator-changed", opHandler);
    window.addEventListener("mesh-archetypes-changed", archHandler);
    window.addEventListener("mesh-sidebar-toggle", sidebarHandler);
    window.addEventListener("keydown", keyHandler);

    return () => {
      window.removeEventListener("mesh-operator-changed", opHandler);
      window.removeEventListener("mesh-archetypes-changed", archHandler);
      window.removeEventListener("mesh-sidebar-toggle", sidebarHandler);
      window.removeEventListener("keydown", keyHandler);
    };
  }, [toggleCollapse]);

  const userRole = operator.role || "operator";

  const visibleGroups = allNavGroups
    .filter((g) => g.archetype === "universal" || activeArchetypes.includes(g.archetype as Archetype))
    .map((g) => ({
      ...g,
      items: g.items.filter((item) => item.roles.includes(userRole)),
    }))
    .filter((g) => g.items.length > 0);

  return (
    <aside
      className={cn(
        "border-r border-border/80 bg-card/75 backdrop-blur-md flex flex-col h-screen sticky top-0 select-none transition-[width] duration-200 ease-in-out shrink-0 z-40",
        isCollapsed ? "w-[68px]" : "w-72"
      )}
    >
      {/* Brand Header */}
      <div className={cn("border-b border-border/80 flex items-center justify-between", isCollapsed ? "p-3.5" : "p-4")}>
        <Link href="/" className="flex items-center gap-2.5 group overflow-hidden" title="MESH Enterprise (Ctrl+B)">
          <div className="h-9 w-9 rounded-xl bg-primary flex items-center justify-center text-primary-foreground font-black text-lg tracking-wider shadow-sm transition-transform group-hover:scale-105 shrink-0">
            M
          </div>
          {!isCollapsed && (
            <div className="min-w-0">
              <div className="font-bold text-sm tracking-tight text-foreground flex items-center gap-1.5">
                <span>MESH</span>
              </div>
              <p className="text-[11px] text-muted-foreground flex items-center gap-1 font-medium truncate">
                <Building2 className="h-3 w-3 text-primary/70 shrink-0" /> Jayon Surgical
              </p>
            </div>
          )}
        </Link>

        {/* Toggle Button */}
        <button
          onClick={toggleCollapse}
          className="h-7 w-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors active:scale-[0.95]"
          title={isCollapsed ? "Expand Sidebar (Ctrl+B)" : "Collapse to Rail (Ctrl+B)"}
        >
          {isCollapsed ? <PanelLeft className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
        </button>
      </div>

      {/* Nav Groups filtered by Role & Active Archetypes */}
      <div className={cn("flex-1 overflow-y-auto space-y-5", isCollapsed ? "px-2 py-4" : "px-3.5 py-4")}>
        {visibleGroups.map((group) => (
          <div key={group.label} className="space-y-1">
            {!isCollapsed ? (
              <div className="px-2.5 text-[10px] font-bold tracking-wider text-muted-foreground uppercase opacity-80 flex items-center justify-between">
                <span>{group.label}</span>
                {group.archetype !== "universal" && (
                  <span className="text-[9px] lowercase font-mono opacity-50">
                    {group.archetype}
                  </span>
                )}
              </div>
            ) : (
              <div className="h-px bg-border/60 mx-1 my-1.5" />
            )}
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    title={isCollapsed ? `${item.title}${item.badge ? ` (${item.badge})` : ""}` : undefined}
                    className={cn(
                      "flex items-center rounded-lg text-xs font-medium transition-[background-color,color,transform] duration-100 ease-out active:scale-[0.97] relative group",
                      isCollapsed ? "justify-center p-2.5" : "justify-between px-2.5 py-2",
                      isActive
                        ? "bg-primary text-primary-foreground shadow-xs font-semibold"
                        : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                    )}
                  >
                    <div className={cn("flex items-center", isCollapsed ? "justify-center" : "gap-2.5 min-w-0")}>
                      <Icon
                        className={cn(
                          "h-4 w-4 shrink-0",
                          isActive ? "text-primary-foreground" : "text-muted-foreground"
                        )}
                      />
                      {!isCollapsed && <span className="truncate">{item.title}</span>}
                    </div>

                    {!isCollapsed && item.badge && (
                      <span
                        className={cn(
                          "text-[9px] font-semibold px-1.5 py-0.5 rounded-full shrink-0 font-mono",
                          isActive
                            ? "bg-primary-foreground/20 text-primary-foreground"
                            : "bg-muted text-muted-foreground"
                        )}
                      >
                        {item.badge}
                      </span>
                    )}

                    {isCollapsed && item.badge && (
                      <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-primary" />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Footer System Status & Settings Link */}
      <div className={cn("border-t border-border/80 bg-muted/20 space-y-2", isCollapsed ? "p-2 text-center" : "p-3")}>
        {userRole === "admin" ? (
          <Link
            href="/settings"
            title="Settings & Archetypes"
            className={cn(
              "flex items-center rounded-lg text-xs font-medium transition-colors",
              isCollapsed ? "justify-center p-2" : "justify-between px-2.5 py-1.5",
              pathname === "/settings"
                ? "bg-primary text-primary-foreground font-semibold"
                : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
            )}
          >
            <div className="flex items-center gap-2">
              <Settings className="h-4 w-4 shrink-0" />
              {!isCollapsed && <span>Settings</span>}
            </div>
            {!isCollapsed && <span className="text-[10px] font-mono opacity-80">v0.09</span>}
          </Link>
        ) : (
          <div
            className={cn(
              "rounded-lg bg-card border border-border/60 text-xs flex items-center",
              isCollapsed ? "justify-center p-2" : "justify-between px-2.5 py-1.5"
            )}
            title={`${operator.name} (${userRole})`}
          >
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0"></span>
              {!isCollapsed && <span className="font-semibold text-foreground truncate">{operator.name}</span>}
            </div>
            {!isCollapsed && (
              <span className="text-[9px] uppercase font-mono font-bold text-muted-foreground">
                {userRole}
              </span>
            )}
          </div>
        )}

        {!isCollapsed && (
          <div className="px-2 pt-1 flex items-center justify-between text-[10px] text-muted-foreground border-t border-border/40">
            <div className="flex items-center gap-1.5">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="font-medium text-foreground/80">Local Core</span>
            </div>
            <span className="font-mono text-[9px]">Port 3001</span>
          </div>
        )}
      </div>
    </aside>
  );
}
