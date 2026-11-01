"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TerminalOperator, Archetype, TerminalRole } from "@/types/mesh-terminal";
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
  ArrowRight,
  Activity,
  Layers,
  ShieldCheck,
  Clock,
  Calendar,
  Shirt,
  Coffee,
  Users,
  ShieldAlert,
  GitPullRequest,
  Timer,
  Coins,
  Wind,
  FileSpreadsheet,
} from "lucide-react";

interface ModuleCardDef {
  id: string;
  title: string;
  description: string;
  href: string;
  archetype: Archetype | "universal";
  roles: TerminalRole[];
  badge: string;
  badgeVariant?: "default" | "secondary" | "destructive" | "outline";
  actionText: string;
  icon: React.ComponentType<{ className?: string }>;
  iconColor: string;
  iconBg: string;
}

const moduleCards: ModuleCardDef[] = [
  // Admin & Leadership
  {
    id: "executive",
    title: "Executive Cockpit",
    description: "Overall equipment effectiveness (OEE), work-in-progress (WIP) valuation, and bottleneck radar.",
    href: "/executive",
    archetype: "manufacturing",
    roles: ["admin"],
    badge: "Leadership",
    actionText: "Open Cockpit",
    icon: LayoutDashboard,
    iconColor: "text-blue-600",
    iconBg: "bg-blue-500/10",
  },
  {
    id: "costing",
    title: "Job Costing & Valuation",
    description: "Granular manufacturing cost accounting per surgical implant: Material + Run Hours + Overhead.",
    href: "/costing",
    archetype: "manufacturing",
    roles: ["admin"],
    badge: "Valuation",
    actionText: "View Costing Ledger",
    icon: Coins,
    iconColor: "text-emerald-600",
    iconBg: "bg-emerald-500/10",
  },
  {
    id: "accounting",
    title: "Accounting & ERP Bridge",
    description: "Automated export gateway to Tally Prime XML and Zoho Books API with HSN 9021 medical GST.",
    href: "/accounting",
    archetype: "manufacturing",
    roles: ["admin"],
    badge: "ERP Bridge",
    actionText: "Open Accounting Hub",
    icon: FileSpreadsheet,
    iconColor: "text-indigo-600",
    iconBg: "bg-indigo-500/10",
  },
  {
    id: "design",
    title: "Bio-Design Review",
    description: "Interactive 3D model viewer (.STL / .STEP), clinical review notes, and dual-key design freeze.",
    href: "/engineering/design",
    archetype: "manufacturing",
    roles: ["admin"],
    badge: "1 Pending",
    actionText: "Review Cranial Mesh",
    icon: Compass,
    iconColor: "text-indigo-600",
    iconBg: "bg-indigo-500/10",
  },
  {
    id: "cam",
    title: "CAM & Machine Setup",
    description: "Version-controlled G-codes for Swiss CNC, VMC, Wire EDM, zero datums, and setup sheets.",
    href: "/engineering/cam",
    archetype: "manufacturing",
    roles: ["admin"],
    badge: "Programmers",
    actionText: "Manage Toolpaths",
    icon: FileCode,
    iconColor: "text-violet-600",
    iconBg: "bg-violet-500/10",
  },
  {
    id: "ecn",
    title: "ECN Change Control",
    description: "Engineering Change Notices, CAD model rev shifts (Rev D → E), and multi-lead QA sign-offs.",
    href: "/engineering/ecn",
    archetype: "manufacturing",
    roles: ["admin"],
    badge: "2 ECN Active",
    actionText: "Review ECNs",
    icon: GitPullRequest,
    iconColor: "text-blue-600",
    iconBg: "bg-blue-500/10",
  },
  {
    id: "qa",
    title: "QA eDHR Batch Release",
    description: "In-process FAI, Final CMM inspection, NCR scrap board, and electronic Device History Record sign-offs.",
    href: "/quality/qa",
    archetype: "manufacturing",
    roles: ["admin"],
    badge: "ISO 13485",
    actionText: "Review eDHR Vault",
    icon: FileBadge,
    iconColor: "text-emerald-600",
    iconBg: "bg-emerald-500/10",
  },
  {
    id: "people",
    title: "Operators & Terminal Roster",
    description: "Kiosk credentials, 4-digit PIN authentication, machine line bindings, and archetype permissions.",
    href: "/people",
    archetype: "universal",
    roles: ["admin"],
    badge: "Access Roster",
    actionText: "View Directory",
    icon: Users,
    iconColor: "text-emerald-600",
    iconBg: "bg-emerald-500/10",
  },

  // Supervisor & Planning
  {
    id: "orders",
    title: "Work Orders & Runcards",
    description: "Lot genealogy, custom cranial mesh (PSI) priority dispatch, and real-time step progressions.",
    href: "/orders",
    archetype: "manufacturing",
    roles: ["supervisor", "admin"],
    badge: "4 Active",
    actionText: "View Runcards",
    icon: Box,
    iconColor: "text-primary",
    iconBg: "bg-primary/10",
  },
  {
    id: "supervisor",
    title: "Supervisor Dispatch Console",
    description: "Active line dispatch, operator machine allocation, bottleneck alerts, and shift scheduling.",
    href: "/supervisor",
    archetype: "manufacturing",
    roles: ["supervisor", "admin"],
    badge: "Shift Lead",
    actionText: "Open Dispatch Console",
    icon: CalendarClock,
    iconColor: "text-amber-600",
    iconBg: "bg-amber-500/10",
  },
  {
    id: "store_raw",
    title: "Raw Material Store",
    description: "Certified Titanium Gr 23, PEEK lots, Mill Test Certificates, GRN quarantine, and bar stock issue.",
    href: "/store/raw-materials",
    archetype: "manufacturing",
    roles: ["supervisor", "admin"],
    badge: "MTC Vault",
    actionText: "Open Materials Store",
    icon: Warehouse,
    iconColor: "text-amber-600",
    iconBg: "bg-amber-500/10",
  },
  {
    id: "tooling",
    title: "Tools & Accessories Crib",
    description: "Swiss collets, carbide endmills, wire EDM brass spools, gauge calibration lockouts.",
    href: "/store/tooling",
    archetype: "manufacturing",
    roles: ["supervisor", "admin"],
    badge: "Calibration Guard",
    actionText: "Access Tool Crib",
    icon: Wrench,
    iconColor: "text-cyan-600",
    iconBg: "bg-cyan-500/10",
  },
  {
    id: "maintenance",
    title: "Preventative Maintenance",
    description: "Spindle vibration telemetry, high-pressure Swiss oil filters, and spare parts depot.",
    href: "/maintenance",
    archetype: "manufacturing",
    roles: ["supervisor", "admin", "maintenance"],
    badge: "2 Due",
    actionText: "Open PM Depot",
    icon: Wrench,
    iconColor: "text-amber-600",
    iconBg: "bg-amber-500/10",
  },
  {
    id: "qc",
    title: "QC Inspection & FAI",
    description: "First Article Inspection (FAI), Mitutoyo digital caliper & micrometer in-process tolerance checks.",
    href: "/quality/qc",
    archetype: "manufacturing",
    roles: ["supervisor", "admin"],
    badge: "Live Tolerance",
    actionText: "Open QC Bench",
    icon: CheckCircle2,
    iconColor: "text-emerald-600",
    iconBg: "bg-emerald-500/10",
  },
  {
    id: "ncr",
    title: "NCR Disposition Board",
    description: "Non-conformance reports, defect categorization (burr, undersize, scratch), and scrap approvals.",
    href: "/quality/ncr",
    archetype: "manufacturing",
    roles: ["supervisor", "admin"],
    badge: "1 Open",
    actionText: "View NCR Board",
    icon: AlertTriangle,
    iconColor: "text-rose-600",
    iconBg: "bg-rose-500/10",
  },
  {
    id: "loto",
    title: "Safety & LOTO Isolation",
    description: "Lockout/Tagout energy isolation padlocks, dual-PIN physical keys, and safety near-miss logging.",
    href: "/safety/loto",
    archetype: "manufacturing",
    roles: ["supervisor", "admin", "maintenance"],
    badge: "OSHA 1910.147",
    actionText: "Manage Safety LOTO",
    icon: ShieldAlert,
    iconColor: "text-rose-600",
    iconBg: "bg-rose-500/10",
  },
  {
    id: "cleanroom",
    title: "Cleanroom Environmental",
    description: "ISO Class 7 particulate counter telemetry (0.5µm & 5.0µm), differential air pressure, temp & RH.",
    href: "/cleanroom",
    archetype: "manufacturing",
    roles: ["supervisor", "admin"],
    badge: "Class 7",
    actionText: "View Telemetry",
    icon: Wind,
    iconColor: "text-primary",
    iconBg: "bg-primary/10",
  },

  // Floor Execution (Operators, Supervisors, Admins)
  {
    id: "production",
    title: "Machine Fleet Kiosk",
    description: "10-machine floor telemetry: Swiss turning, 5-Axis VMC, Wire EDM, toolroom manual lathe, and grinding.",
    href: "/production",
    archetype: "manufacturing",
    roles: ["operator", "supervisor", "admin", "maintenance"],
    badge: "Floor Kiosk",
    actionText: "Open Fleet Kiosk",
    icon: Cpu,
    iconColor: "text-emerald-600",
    iconBg: "bg-emerald-500/10",
  },
  {
    id: "timesheets",
    title: "Operator Timesheets",
    description: "Interactive punch kiosk with active in-cycle stopwatch timer linked to surgical runcards.",
    href: "/timesheets",
    archetype: "manufacturing",
    roles: ["operator", "supervisor", "admin"],
    badge: "Live Punch",
    actionText: "Log Hours & Timer",
    icon: Timer,
    iconColor: "text-blue-600",
    iconBg: "bg-blue-500/10",
  },
  {
    id: "finishing",
    title: "Finishing & Passivation",
    description: "20x microscope deburring, ASTM F86 ultrasonic acid passivation, mirror polishing, and Ra profiling.",
    href: "/operations/cleaning",
    archetype: "manufacturing",
    roles: ["operator", "supervisor", "admin"],
    badge: "Finishing",
    actionText: "Open Finishing Line",
    icon: Droplets,
    iconColor: "text-teal-600",
    iconBg: "bg-teal-500/10",
  },
  {
    id: "laser",
    title: "Laser Marking & UDI",
    description: "Fiber laser annealing of GS1 2D DataMatrix barcodes, serial numbers, and Grade A scan verification.",
    href: "/operations/laser-marking",
    archetype: "manufacturing",
    roles: ["operator", "supervisor", "admin"],
    badge: "UDI Barcode",
    actionText: "Laser Console",
    icon: QrCode,
    iconColor: "text-cyan-600",
    iconBg: "bg-cyan-500/10",
  },
  {
    id: "packaging",
    title: "Cleanroom Packaging",
    description: "ISO Class 7 double-Tyvek pouching, impulse heat seal parameter logging, and carton boxing.",
    href: "/packaging",
    archetype: "manufacturing",
    roles: ["operator", "supervisor", "admin"],
    badge: "Sterile Barrier",
    actionText: "Packaging Station",
    icon: PackageCheck,
    iconColor: "text-primary",
    iconBg: "bg-primary/10",
  },

  // Events Pod
  {
    id: "events",
    title: "Events Command Center",
    description: "Live run-of-show cue advancement (TAKE LIVE/WRAP), geo-stamped crew roster, and vendor docks.",
    href: "/events",
    archetype: "events",
    roles: ["operator", "supervisor", "admin"],
    badge: "ON AIR",
    actionText: "Launch Show Cues",
    icon: Calendar,
    iconColor: "text-rose-600",
    iconBg: "bg-rose-500/10",
  },

  // Apparel Pod
  {
    id: "apparel",
    title: "Apparel & Tech Packs",
    description: "Graded size-run tech packs, Cut-Make-Trim (CMT) pipeline, automatic BOM costing margin sheets.",
    href: "/apparel",
    archetype: "apparel",
    roles: ["operator", "supervisor", "admin"],
    badge: "Technical Wear",
    actionText: "Open Apparel Pod",
    icon: Shirt,
    iconColor: "text-violet-600",
    iconBg: "bg-violet-500/10",
  },

  // Hospitality Pod
  {
    id: "hospitality",
    title: "Hospitality & Kiosk POS",
    description: "Counter POS terminal, automatic ingredient stock depletion, 7am–10pm sales strip, and shift handoff.",
    href: "/hospitality",
    archetype: "hospitality",
    roles: ["operator", "supervisor", "admin"],
    badge: "Live POS",
    actionText: "Open POS Register",
    icon: Coffee,
    iconColor: "text-amber-600",
    iconBg: "bg-amber-500/10",
  },
];

export default function MeshLandingPage() {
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
      if (savedOp) setOperator(JSON.parse(savedOp));

      const savedArch = localStorage.getItem("mesh_active_archetypes");
      if (savedArch) setActiveArchetypes(JSON.parse(savedArch));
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

  // Filter modules visible to this user
  const visibleCards = moduleCards.filter((c) => {
    const roleMatches = c.roles.includes(userRole);
    const archetypeMatches = c.archetype === "universal" || activeArchetypes.includes(c.archetype as Archetype);
    return roleMatches && archetypeMatches;
  });

  return (
    <MeshShell>
      <div className="space-y-10 max-w-7xl mx-auto">
        {/* Banner Section with dynamic role context */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-border/80">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-bold uppercase tracking-widest text-primary bg-primary/10 px-2.5 py-1 rounded-md">
                Jayon Surgical Systems
              </span>
              <Badge variant="outline" className="text-xs px-2.5 py-0.5">
                Facility Unit 1: Implants & Cleanroom
              </Badge>
              <Badge
                variant="outline"
                className={`text-xs uppercase font-mono px-2 py-0.5 font-bold ${
                  userRole === "admin"
                    ? "bg-purple-500/10 text-purple-600 border-purple-500/30"
                    : userRole === "supervisor"
                    ? "bg-blue-500/10 text-blue-600 border-blue-500/30"
                    : "bg-emerald-500/10 text-emerald-600 border-emerald-500/30"
                }`}
              >
                Logged in as {userRole}
              </Badge>
            </div>
            <h1 className="text-3xl lg:text-4xl font-extrabold tracking-tight text-foreground">
              {userRole === "operator"
                ? `Operator Workstation Kiosk (${operator.name})`
                : userRole === "supervisor"
                ? `Shopfloor Supervisor Hub`
                : `MESH Enterprise Operations Cockpit`}
            </h1>
            <p className="text-sm lg:text-base text-muted-foreground max-w-2xl leading-relaxed">
              {userRole === "operator"
                ? `Welcome, ${operator.name}. You have access to your active floor execution stations, timesheets, finishing lines, and packaging.`
                : userRole === "supervisor"
                ? `Shopfloor dispatch, line allocations, runcards, maintenance alerts, and quality inspection controls.`
                : `Precision surgical device manufacturing platform. Real-time machine fleet telemetry, materials & tooling crib, ISO 13485 regulatory DHR, and costing.`}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {userRole === "operator" ? (
              <>
                <Link href="/production">
                  <Button size="lg" className="gap-2 text-xs font-semibold px-4 h-10 shadow-xs">
                    <Cpu className="h-4 w-4" /> Open Fleet Kiosk
                  </Button>
                </Link>
                <Link href="/timesheets">
                  <Button size="lg" variant="outline" className="gap-2 text-xs font-medium px-4 h-10 border-border/80">
                    <Timer className="h-4 w-4" /> Operator Timesheets
                  </Button>
                </Link>
              </>
            ) : userRole === "supervisor" ? (
              <>
                <Link href="/supervisor">
                  <Button size="lg" className="gap-2 text-xs font-semibold px-4 h-10 shadow-xs">
                    <CalendarClock className="h-4 w-4" /> Supervisor Dispatch
                  </Button>
                </Link>
                <Link href="/orders">
                  <Button size="lg" variant="outline" className="gap-2 text-xs font-medium px-4 h-10 border-border/80">
                    <Box className="h-4 w-4" /> Work Orders ({visibleCards.length})
                  </Button>
                </Link>
              </>
            ) : (
              <>
                <Link href="/orders">
                  <Button size="lg" className="gap-2 text-xs font-semibold px-4 h-10 shadow-xs">
                    <Box className="h-4 w-4" /> Work Orders & Runcards
                  </Button>
                </Link>
                <Link href="/executive">
                  <Button size="lg" variant="outline" className="gap-2 text-xs font-medium px-4 h-10 border-border/80">
                    <LayoutDashboard className="h-4 w-4" /> Executive Cockpit
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Live Factory Telemetry Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Active Work Orders</span>
                <Activity className="h-4 w-4 text-primary" />
              </CardDescription>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-foreground pt-1">
                4 Orders
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-rose-500 shrink-0"></span>
                <span><strong>1 PSI Emergency:</strong> Cranial Mesh</span>
              </p>
            </CardContent>
          </Card>

          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Machine Fleet Utilization</span>
                <Cpu className="h-4 w-4 text-emerald-600" />
              </CardDescription>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-emerald-600 pt-1">
                8 / 10 Active
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0"></span>
                <span>Swiss, VMC & Wire EDM running</span>
              </p>
            </CardContent>
          </Card>

          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Authorized Modules</span>
                <Layers className="h-4 w-4 text-blue-600" />
              </CardDescription>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-blue-600 pt-1">
                {visibleCards.length} Stations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">Filtered for {userRole} role</p>
            </CardContent>
          </Card>

          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Quality & Compliance</span>
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
              </CardDescription>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-emerald-600 pt-1">
                ISO 13485
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-emerald-600 font-medium">Class 7 Cleanroom Certified</p>
            </CardContent>
          </Card>
        </div>

        {/* Dynamic Module Grid Filtered by Role */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-foreground">
                {userRole === "operator"
                  ? "Assigned Operator Workstations"
                  : userRole === "supervisor"
                  ? "Supervisor Management & Dispatch"
                  : "All Facility Divisions & Cockpits"}
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Screens accessible based on your verified {userRole} authorization
              </p>
            </div>
            <Badge variant="outline" className="text-xs font-mono">
              {visibleCards.length} Accessible Screens
            </Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleCards.map((card) => {
              const Icon = card.icon;
              return (
                <Link key={card.id} href={card.href} className="group block">
                  <Card className="h-full border-border/80 bg-card hover:border-primary/50 transition-[border-color,box-shadow,transform] duration-150 ease-out hover:shadow-md flex flex-col justify-between">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between mb-2">
                        <div
                          className={`h-10 w-10 rounded-xl ${card.iconBg} ${card.iconColor} flex items-center justify-center transition-transform group-hover:scale-105`}
                        >
                          <Icon className="h-5 w-5" />
                        </div>
                        <Badge variant="outline" className="text-[10px] font-semibold">
                          {card.badge}
                        </Badge>
                      </div>
                      <CardTitle className="text-base font-bold text-foreground group-hover:text-primary transition-colors">
                        {card.title}
                      </CardTitle>
                      <CardDescription className="text-xs leading-relaxed text-muted-foreground">
                        {card.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-2">
                      <div className="text-xs text-primary font-semibold flex items-center gap-1.5">
                        {card.actionText}{" "}
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </MeshShell>
  );
}
