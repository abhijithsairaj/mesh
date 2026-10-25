"use client";

import Link from "next/link";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
  ExternalLink,
  Calendar,
  Shirt,
  Coffee,
  Users,
  ShieldAlert,
  GitPullRequest,
} from "lucide-react";

export default function MeshLandingPage() {
  return (
    <MeshShell>
      <div className="space-y-10 max-w-7xl mx-auto">
        {/* Banner Section with open, airy layout */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-border/80">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-bold uppercase tracking-widest text-primary bg-primary/10 px-2.5 py-1 rounded-md">
                Jayon Surgical Systems
              </span>
              <Badge variant="outline" className="text-xs px-2.5 py-0.5">
                Facility Unit 1: Implants & Cleanroom
              </Badge>
            </div>
            <h1 className="text-3xl lg:text-4xl font-extrabold tracking-tight text-foreground">
              MESH Enterprise Operations & MES
            </h1>
            <p className="text-sm lg:text-base text-muted-foreground max-w-2xl leading-relaxed">
              Precision surgical device manufacturing platform. Real-time machine fleet telemetry, materials & tooling crib, multi-stage finishing, ISO 13485 regulatory DHR, and dispatch.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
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
          </div>
        </div>

        {/* Live Factory Telemetry Cards — Spacious 4-Col Grid */}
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
              <p className="text-xs text-muted-foreground">
                Swiss CNC, Turning, VMC & Wire EDM Running
              </p>
            </CardContent>
          </Card>

          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Material Store Quality</span>
                <Warehouse className="h-4 w-4 text-amber-500" />
              </CardDescription>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-amber-600 pt-1">
                1 Q-Hold
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">
                SS 316LVM sheet awaiting spectrometry
              </p>
            </CardContent>
          </Card>

          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>ISO 13485 Quality Yield</span>
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
              </CardDescription>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-foreground pt-1">
                98.9%
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-emerald-600 font-medium">
                1 Minor NCR Resolved (PEEK Feed Rate)
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Section: Operational Departments — Spacious 3-Col Layout */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
                <Layers className="h-5 w-5 text-primary" />
                Operational Modules & Shopfloor Departments
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Navigate directly to any workstation or administrative division
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* 1. Executive Cockpit */}
            <Link href="/executive" className="group block">
              <Card className="h-full border-border/80 bg-card hover:border-primary/50 transition-all hover:shadow-md">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="h-10 w-10 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center transition-transform group-hover:scale-105">
                      <LayoutDashboard className="h-5 w-5" />
                    </div>
                    <Badge variant="outline" className="text-[10px] font-semibold">Leadership</Badge>
                  </div>
                  <CardTitle className="text-base font-bold text-foreground group-hover:text-primary transition-colors">
                    Executive Cockpit
                  </CardTitle>
                  <CardDescription className="text-xs leading-relaxed text-muted-foreground">
                    Overall equipment effectiveness (OEE), work-in-progress (WIP) valuation, bottleneck radar, and CAPA.
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-2">
                  <div className="text-xs text-primary font-semibold flex items-center gap-1.5">
                    Open Cockpit <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </CardContent>
              </Card>
            </Link>

            {/* 2. Bio-Design & Review */}
            <Link href="/engineering/design" className="group block">
              <Card className="h-full border-border/80 bg-card hover:border-primary/50 transition-all hover:shadow-md">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="h-10 w-10 rounded-xl bg-indigo-500/10 text-indigo-600 flex items-center justify-center transition-transform group-hover:scale-105">
                      <Compass className="h-5 w-5" />
                    </div>
                    <Badge variant="secondary" className="text-[10px] font-semibold">1 Case Pending</Badge>
                  </div>
                  <CardTitle className="text-base font-bold text-foreground group-hover:text-primary transition-colors">
                    Bio-Design Review
                  </CardTitle>
                  <CardDescription className="text-xs leading-relaxed text-muted-foreground">
                    Interactive 3D model viewer (.STL / .STEP), clinical review notes, and dual-key design freeze.
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-2">
                  <div className="text-xs text-primary font-semibold flex items-center gap-1.5">
                    Review Cranial Mesh <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </CardContent>
              </Card>
            </Link>

            {/* 3. CAM & Programmers */}
            <Link href="/engineering/cam" className="group block">
              <Card className="h-full border-border/80 bg-card hover:border-primary/50 transition-all hover:shadow-md">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="h-10 w-10 rounded-xl bg-violet-500/10 text-violet-600 flex items-center justify-center transition-transform group-hover:scale-105">
                      <FileCode className="h-5 w-5" />
                    </div>
                    <Badge variant="outline" className="text-[10px] font-semibold">Programmers</Badge>
                  </div>
                  <CardTitle className="text-base font-bold text-foreground group-hover:text-primary transition-colors">
                    CAM & Machine Setup Sheets
                  </CardTitle>
                  <CardDescription className="text-xs leading-relaxed text-muted-foreground">
                    Version-controlled G-codes for Swiss CNC, VMC, Wire EDM, zero datums, and ECN logs.
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-2">
                  <div className="text-xs text-primary font-semibold flex items-center gap-1.5">
                    Manage Toolpaths <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </CardContent>
              </Card>
            </Link>

            {/* 4. Raw Material Store */}
            <Link href="/store/raw-materials" className="group block">
              <Card className="h-full border-border/80 bg-card hover:border-primary/50 transition-all hover:shadow-md">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="h-10 w-10 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center transition-transform group-hover:scale-105">
                      <Warehouse className="h-5 w-5" />
                    </div>
                    <Badge variant="warning" className="text-[10px] font-semibold">MTC Vault</Badge>
                  </div>
                  <CardTitle className="text-base font-bold text-foreground group-hover:text-primary transition-colors">
                    Raw Material Store
                  </CardTitle>
                  <CardDescription className="text-xs leading-relaxed text-muted-foreground">
                    Certified Titanium Gr 23, PEEK & SS 316LVM lots, Mill Test Certificates, GRN quarantine, and bar stock issue.
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-2">
                  <div className="text-xs text-primary font-semibold flex items-center gap-1.5">
                    Manage Lots <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </CardContent>
              </Card>
            </Link>

            {/* 5. Tools & Accessories */}
            <Link href="/store/tooling" className="group block">
              <Card className="h-full border-border/80 bg-card hover:border-primary/50 transition-all hover:shadow-md">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="h-10 w-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center transition-transform group-hover:scale-105">
                      <Wrench className="h-5 w-5" />
                    </div>
                    <Badge variant="outline" className="text-[10px] font-semibold">Tool Crib</Badge>
                  </div>
                  <CardTitle className="text-base font-bold text-foreground group-hover:text-primary transition-colors">
                    Tools & Accessories Crib
                  </CardTitle>
                  <CardDescription className="text-xs leading-relaxed text-muted-foreground">
                    Bone screw thread whirling rings, carbide micro end mills, EDM brass wire, and gauge calibration lockouts.
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-2">
                  <div className="text-xs text-primary font-semibold flex items-center gap-1.5">
                    Access Tool Crib <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </CardContent>
              </Card>
            </Link>

            {/* 6. Machine Fleet Kiosk */}
            <Link href="/production" className="group block">
              <Card className="h-full border-border/80 bg-card hover:border-primary/50 transition-all hover:shadow-md">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="h-10 w-10 rounded-xl bg-sky-500/10 text-sky-600 flex items-center justify-center transition-transform group-hover:scale-105">
                      <Cpu className="h-5 w-5" />
                    </div>
                    <Badge variant="success" className="text-[10px] font-semibold">10 Machines</Badge>
                  </div>
                  <CardTitle className="text-base font-bold text-foreground group-hover:text-primary transition-colors">
                    Machine Fleet Kiosk
                  </CardTitle>
                  <CardDescription className="text-xs leading-relaxed text-muted-foreground">
                    Manual Lathes, Geedee, DRO, Grinding, Swiss CNC, Turning Centre, VMC, Wire EDM, Sparking EDM & Laser.
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-2">
                  <div className="text-xs text-primary font-semibold flex items-center gap-1.5">
                    Open Fleet Kiosk <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </CardContent>
              </Card>
            </Link>

            {/* 7. Finishing Line */}
            <Link href="/operations/cleaning" className="group block">
              <Card className="h-full border-border/80 bg-card hover:border-primary/50 transition-all hover:shadow-md">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="h-10 w-10 rounded-xl bg-teal-500/10 text-teal-600 flex items-center justify-center transition-transform group-hover:scale-105">
                      <Droplets className="h-5 w-5" />
                    </div>
                    <Badge variant="outline" className="text-[10px] font-semibold">Finishing</Badge>
                  </div>
                  <CardTitle className="text-base font-bold text-foreground group-hover:text-primary transition-colors">
                    Deburring, Cleaning & Buffing
                  </CardTitle>
                  <CardDescription className="text-xs leading-relaxed text-muted-foreground">
                    20x microscope deburring, ASTM F86 ultrasonic acid passivation, mirror polishing, and Ra profiling.
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-2">
                  <div className="text-xs text-primary font-semibold flex items-center gap-1.5">
                    View Finishing Lines <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </CardContent>
              </Card>
            </Link>

            {/* 8. Laser Marking & UDI */}
            <Link href="/operations/laser-marking" className="group block">
              <Card className="h-full border-border/80 bg-card hover:border-primary/50 transition-all hover:shadow-md">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="h-10 w-10 rounded-xl bg-cyan-500/10 text-cyan-600 flex items-center justify-center transition-transform group-hover:scale-105">
                      <QrCode className="h-5 w-5" />
                    </div>
                    <Badge variant="outline" className="text-[10px] font-semibold">Laser Station</Badge>
                  </div>
                  <CardTitle className="text-base font-bold text-foreground group-hover:text-primary transition-colors">
                    Laser Marking & UDI
                  </CardTitle>
                  <CardDescription className="text-xs leading-relaxed text-muted-foreground">
                    Fiber laser annealing of GS1 2D DataMatrix barcodes, serial numbers, and Grade A scan verification.
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-2">
                  <div className="text-xs text-primary font-semibold flex items-center gap-1.5">
                    Laser Console <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </CardContent>
              </Card>
            </Link>

            {/* 9. Quality & QA eDHR Release */}
            <Link href="/quality/qa" className="group block">
              <Card className="h-full border-border/80 bg-card hover:border-primary/50 transition-all hover:shadow-md">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="h-10 w-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center transition-transform group-hover:scale-105">
                      <FileBadge className="h-5 w-5" />
                    </div>
                    <Badge variant="success" className="text-[10px] font-semibold">ISO 13485</Badge>
                  </div>
                  <CardTitle className="text-base font-bold text-foreground group-hover:text-primary transition-colors">
                    Quality & eDHR Release
                  </CardTitle>
                  <CardDescription className="text-xs leading-relaxed text-muted-foreground">
                    In-process FAI, Final CMM inspection, NCR scrap board, and electronic Device History Record sign-offs.
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-2">
                  <div className="text-xs text-primary font-semibold flex items-center gap-1.5">
                    Review eDHR Vault <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </CardContent>
              </Card>
            </Link>

            {/* 10. Events Pod */}
            <Link href="/events" className="group block">
              <Card className="h-full border-border/80 bg-card hover:border-rose-500/50 transition-all hover:shadow-md">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="h-10 w-10 rounded-xl bg-rose-500/10 text-rose-600 flex items-center justify-center transition-transform group-hover:scale-105">
                      <Calendar className="h-5 w-5" />
                    </div>
                    <Badge variant="outline" className="text-[10px] font-semibold text-rose-600 border-rose-500/30 bg-rose-500/10">ON AIR</Badge>
                  </div>
                  <CardTitle className="text-base font-bold text-foreground group-hover:text-rose-600 transition-colors">
                    Events Command Center
                  </CardTitle>
                  <CardDescription className="text-xs leading-relaxed text-muted-foreground">
                    Live run-of-show cue advancement (TAKE LIVE/WRAP), geo-stamped crew roster, loading bay routing, and budget variance.
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-2">
                  <div className="text-xs text-rose-600 font-semibold flex items-center gap-1.5">
                    Launch Show Cues <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </CardContent>
              </Card>
            </Link>

            {/* 11. Apparel Pod */}
            <Link href="/apparel" className="group block">
              <Card className="h-full border-border/80 bg-card hover:border-primary/50 transition-all hover:shadow-md">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="h-10 w-10 rounded-xl bg-violet-500/10 text-violet-600 flex items-center justify-center transition-transform group-hover:scale-105">
                      <Shirt className="h-5 w-5" />
                    </div>
                    <Badge variant="outline" className="text-[10px] font-semibold">Technical Apparel</Badge>
                  </div>
                  <CardTitle className="text-base font-bold text-foreground group-hover:text-primary transition-colors">
                    Apparel & Tech Packs
                  </CardTitle>
                  <CardDescription className="text-xs leading-relaxed text-muted-foreground">
                    Graded size-run tech packs, Cut-Make-Trim (CMT) pipeline, automatic BOM costing margin sheets, and sample gates.
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-2">
                  <div className="text-xs text-primary font-semibold flex items-center gap-1.5">
                    Open Apparel Pod <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </CardContent>
              </Card>
            </Link>

            {/* 12. Hospitality Pod */}
            <Link href="/hospitality" className="group block">
              <Card className="h-full border-border/80 bg-card hover:border-primary/50 transition-all hover:shadow-md">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="h-10 w-10 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center transition-transform group-hover:scale-105">
                      <Coffee className="h-5 w-5" />
                    </div>
                    <Badge variant="outline" className="text-[10px] font-semibold">Kiosk POS</Badge>
                  </div>
                  <CardTitle className="text-base font-bold text-foreground group-hover:text-primary transition-colors">
                    Hospitality & POS
                  </CardTitle>
                  <CardDescription className="text-xs leading-relaxed text-muted-foreground">
                    Counter POS terminal, automatic ingredient stock depletion, 7am–10pm sales strip, and shift cash handoffs.
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-2">
                  <div className="text-xs text-primary font-semibold flex items-center gap-1.5">
                    Open POS Terminal <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </CardContent>
              </Card>
            </Link>

            {/* 13. Safety & LOTO */}
            <Link href="/safety/loto" className="group block">
              <Card className="h-full border-border/80 bg-card hover:border-primary/50 transition-all hover:shadow-md">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="h-10 w-10 rounded-xl bg-rose-500/10 text-rose-600 flex items-center justify-center transition-transform group-hover:scale-105">
                      <ShieldAlert className="h-5 w-5" />
                    </div>
                    <Badge variant="outline" className="text-[10px] font-semibold">OSHA 1910.147</Badge>
                  </div>
                  <CardTitle className="text-base font-bold text-foreground group-hover:text-primary transition-colors">
                    Safety & LOTO Control
                  </CardTitle>
                  <CardDescription className="text-xs leading-relaxed text-muted-foreground">
                    Lockout/Tagout energy isolation, dual-PIN physical padlocks, safety near-miss logging, and live timers.
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-2">
                  <div className="text-xs text-primary font-semibold flex items-center gap-1.5">
                    Manage Safety <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </CardContent>
              </Card>
            </Link>

            {/* 14. ECN Change Control */}
            <Link href="/engineering/ecn" className="group block">
              <Card className="h-full border-border/80 bg-card hover:border-primary/50 transition-all hover:shadow-md">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="h-10 w-10 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center transition-transform group-hover:scale-105">
                      <GitPullRequest className="h-5 w-5" />
                    </div>
                    <Badge variant="outline" className="text-[10px] font-semibold">ECN Control</Badge>
                  </div>
                  <CardTitle className="text-base font-bold text-foreground group-hover:text-primary transition-colors">
                    ECN Engineering Changes
                  </CardTitle>
                  <CardDescription className="text-xs leading-relaxed text-muted-foreground">
                    Engineering Change Notices, CAD model rev shifts (Rev D → E), and multi-lead QA sign-offs.
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-2">
                  <div className="text-xs text-primary font-semibold flex items-center gap-1.5">
                    Review ECNs <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </CardContent>
              </Card>
            </Link>

            {/* 15. Operators & People Directory */}
            <Link href="/people" className="group block">
              <Card className="h-full border-border/80 bg-card hover:border-primary/50 transition-all hover:shadow-md">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="h-10 w-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center transition-transform group-hover:scale-105">
                      <Users className="h-5 w-5" />
                    </div>
                    <Badge variant="outline" className="text-[10px] font-semibold">People</Badge>
                  </div>
                  <CardTitle className="text-base font-bold text-foreground group-hover:text-primary transition-colors">
                    Operators & People Directory
                  </CardTitle>
                  <CardDescription className="text-xs leading-relaxed text-muted-foreground">
                    Kiosk credentials, 4-digit PIN authentication, machine line bindings, and archetype permissions.
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-2">
                  <div className="text-xs text-primary font-semibold flex items-center gap-1.5">
                    View Roster <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>
      </div>
    </MeshShell>
  );
}
