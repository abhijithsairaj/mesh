"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Archetype } from "@/types/mesh-terminal";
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
} from "lucide-react";

interface NavItem {
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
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
      { title: "Executive Cockpit", href: "/executive", icon: LayoutDashboard },
      { title: "Work Orders & Runcards", href: "/orders", icon: Box, badge: "4 Active" },
      { title: "Job Costing & Valuation", href: "/costing", icon: Coins },
    ],
  },
  {
    label: "Engineering & CAD/CAM",
    archetype: "manufacturing",
    items: [
      { title: "Bio-Design Review", href: "/engineering/design", icon: Compass, badge: "1 New" },
      { title: "CAM & Machine Setup", href: "/engineering/cam", icon: FileCode },
      { title: "ECN Change Control", href: "/engineering/ecn", icon: GitPullRequest, badge: "2 ECN" },
    ],
  },
  {
    label: "Inventory & Tool Crib",
    archetype: "manufacturing",
    items: [
      { title: "Raw Material Store", href: "/store/raw-materials", icon: Warehouse, badge: "1 Q-Hold" },
      { title: "Tools & Accessories", href: "/store/tooling", icon: Wrench },
    ],
  },
  {
    label: "Shopfloor & Maintenance",
    archetype: "manufacturing",
    items: [
      { title: "Supervisor Dispatch", href: "/supervisor", icon: CalendarClock },
      { title: "Machine Fleet Kiosk", href: "/production", icon: Cpu, badge: "8 Running" },
      { title: "Operator Timesheets", href: "/timesheets", icon: Timer },
      { title: "Preventative Maintenance", href: "/maintenance", icon: Wrench, badge: "2 Due" },
    ],
  },
  {
    label: "Finishing & Post-Processing",
    archetype: "manufacturing",
    items: [
      { title: "Deburring Bench", href: "/operations/deburring", icon: Scissors },
      { title: "Cleaning & Passivation", href: "/operations/cleaning", icon: Droplets },
      { title: "Buffing & Surface Finishing", href: "/operations/buffing", icon: Sparkles },
      { title: "Fiber Laser Marking & UDI", href: "/operations/laser-marking", icon: QrCode },
    ],
  },
  {
    label: "Quality & Safety Compliance",
    archetype: "manufacturing",
    items: [
      { title: "QC Inspection (FAI / Final)", href: "/quality/qc", icon: CheckCircle2 },
      { title: "NCR Disposition Board", href: "/quality/ncr", icon: AlertTriangle, badge: "1 Logged" },
      { title: "QA eDHR Batch Release", href: "/quality/qa", icon: FileBadge },
      { title: "LOTO Safety & Lockout PIN", href: "/safety/loto", icon: ShieldAlert, badge: "1 Active" },
      { title: "Competency & Certifications", href: "/compliance/competency", icon: Award },
    ],
  },
  {
    label: "Cleanroom, Delivery & ERP",
    archetype: "manufacturing",
    items: [
      { title: "Cleanroom Environmental", href: "/cleanroom", icon: Wind, badge: "Class 7" },
      { title: "Cleanroom Packaging", href: "/packaging", icon: PackageCheck },
      { title: "Dispatch & Logistics", href: "/dispatch", icon: Truck },
      { title: "Accounting & ERP Bridge", href: "/accounting", icon: FileSpreadsheet },
    ],
  },

  // ── EVENTS POD ──
  {
    label: "Events & Live Production",
    archetype: "events",
    items: [
      { title: "Event Command Center", href: "/events", icon: Calendar, badge: "ON AIR" },
    ],
  },

  // ── APPAREL POD ──
  {
    label: "Apparel & Technical Garments",
    archetype: "apparel",
    items: [
      { title: "Tech Packs & CMT Pipeline", href: "/apparel", icon: Shirt, badge: "2 Active" },
    ],
  },

  // ── HOSPITALITY POD ──
  {
    label: "Hospitality & Kiosk POS",
    archetype: "hospitality",
    items: [
      { title: "POS & Stock Par Control", href: "/hospitality", icon: Coffee, badge: "Live POS" },
    ],
  },

  // ── UNIVERSAL PEOPLE & PLATFORM ──
  {
    label: "People & Directory",
    archetype: "universal",
    items: [
      { title: "Operators & Terminal Roster", href: "/people", icon: Users, badge: "4 Active" },
    ],
  },
];

export function MeshSidebar() {
  const pathname = usePathname();
  const [activeArchetypes, setActiveArchetypes] = useState<Archetype[]>([
    "manufacturing",
    "events",
    "apparel",
    "hospitality",
  ]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("mesh_active_archetypes");
      if (saved) {
        setActiveArchetypes(JSON.parse(saved));
      }
    } catch (e) {
      // ignore
    }

    const handler = (e: any) => {
      if (e.detail) {
        setActiveArchetypes(e.detail);
      }
    };

    window.addEventListener("mesh-archetypes-changed", handler);
    return () => window.removeEventListener("mesh-archetypes-changed", handler);
  }, []);

  // Filter groups according to active archetypes
  const visibleGroups = allNavGroups.filter(
    (g) => g.archetype === "universal" || activeArchetypes.includes(g.archetype as Archetype)
  );

  return (
    <aside className="w-72 border-r border-border/80 bg-card/75 backdrop-blur-md flex flex-col h-screen sticky top-0 select-none transition-all">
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
              <Building2 className="h-3.5 w-3.5 text-primary/70" /> Enterprise Terminal
            </p>
          </div>
        </Link>
      </div>

      {/* Nav Groups with generous vertical breathing room */}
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
                      "flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all",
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

      {/* Footer System Status & Settings Link */}
      <div className="p-4 border-t border-border/80 bg-muted/20 space-y-2">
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
            <span>Settings & Facility Info</span>
          </div>
          <span className="text-[11px] font-mono opacity-80">v0.09</span>
        </Link>

        <div className="px-3 pt-2 flex items-center justify-between text-[11px] text-muted-foreground border-t border-border/40">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="font-medium text-foreground/80">Offline-First Engine</span>
          </div>
          <span className="font-mono text-[10px]">Port 3001</span>
        </div>
      </div>
    </aside>
  );
}
