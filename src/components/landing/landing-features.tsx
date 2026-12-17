"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Cpu,
  Gauge,
  AlertTriangle,
  Wrench,
  ShieldAlert,
  Timer,
  Layers,
  CheckCircle2,
  PackageCheck,
  CalendarClock,
} from "lucide-react";

const CORE_FEATURES = [
  {
    id: "intervals",
    title: "Smart Hourly Interval Logging & Auto-Completion",
    description:
      "Type shorthand slots like 10-11 to auto-format 10.00 - 11.00. Cycle time and overlapping downtime automatically adjust target piece counts, and completing the final balance auto-closes the run card and promotes the next queued job.",
    icon: ClockIconPlaceholder,
    badge: "Machine Panel",
    accent: "text-emerald-600 bg-emerald-500/10 border-emerald-500/20",
    highlights: ["Cycle-time target math", "Auto-close timestamping", "Next run card promotion"],
  },
  {
    id: "oee",
    title: "OEE & 9-Bucket Downtime Telemetry",
    description:
      "Track Availability, Performance, and Quality live across every shift. Categorize stoppages across tool change, setup, power failure, quality issue, or maintenance without phantom minute bleed across hour boundaries.",
    icon: Gauge,
    badge: "Live OEE",
    accent: "text-blue-600 bg-blue-500/10 border-blue-500/20",
    highlights: ["Availability x Performance x Quality", "Interval overlap deduction", "Shift-level loss breakdown"],
  },
  {
    id: "ncr",
    title: "Instant Quality NCR & Stage Interlocks",
    description:
      "Rejections logged on the machine panel immediately raise an NCR on the Disposition Board and block premature stage advancement until reviewed and resolved with documented disposition.",
    icon: AlertTriangle,
    badge: "Quality Control",
    accent: "text-rose-600 bg-rose-500/10 border-rose-500/20",
    highlights: ["Auto-raised NCR tickets", "CAPA & root-cause notes", "Stage-advance interlocks"],
  },
  {
    id: "tool-crib",
    title: "Tool-Change Sync to Tool Crib Store",
    description:
      "Logging a tool-change stoppage captures the tool code, quantity, and wear reason, dispatches an urgent requisition to the Tool Crib Store, and decrements inventory upon Store confirmation.",
    icon: PackageCheck,
    badge: "Store Sync",
    accent: "text-cyan-600 bg-cyan-500/10 border-cyan-500/20",
    highlights: ["Urgent station requisitions", "Store checkout confirmation", "Live par-level alerts"],
  },
  {
    id: "maintenance",
    title: "Preventative Maintenance & LOTO Isolation",
    description:
      "Machine maintenance stoppages flow directly to the Breakdown & CM ticket queue. Track PM routines, spares depot inventory, and Lockout/Tagout energy isolation states in one place.",
    icon: Wrench,
    badge: "Maintenance & Safety",
    accent: "text-amber-600 bg-amber-500/10 border-amber-500/20",
    highlights: ["CM breakdown dispatch", "PM schedule tracking", "LOTO isolation records"],
  },
  {
    id: "timesheets",
    title: "Unified Operator Timesheets & Punch Kiosk",
    description:
      "Synchronized roster, live shift stopwatch, and automatic interval-to-timesheet logging so supervisors see exact setup and in-cut run hours per operator, station, and run card.",
    icon: Timer,
    badge: "Labor Tracking",
    accent: "text-indigo-600 bg-indigo-500/10 border-indigo-500/20",
    highlights: ["Roster-synced punch kiosk", "Auto-logged run hours", "One-click CSV export"],
  },
];

function ClockIconPlaceholder({ className }: { className?: string }) {
  return <Layers className={className} />;
}

const SUITE_PILLARS = [
  { icon: Cpu, label: "10-Machine Fleet Kiosk" },
  { icon: CalendarClock, label: "Supervisor Shift Dispatch" },
  { icon: ShieldAlert, label: "LOTO Safety & Isolation" },
  { icon: CheckCircle2, label: "FAI / In-Process QC" },
];

export function LandingFeatures() {
  return (
    <section id="features" className="py-16 lg:py-24 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="max-w-2xl space-y-3">
          <Badge variant="outline" className="text-[11px] font-mono uppercase tracking-wider text-primary border-primary/30 bg-primary/5">
            Core Capabilities
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
            Built for the reality of the shopfloor, not a spreadsheet.
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            Every action on the machine panel connects directly to quality, maintenance, tooling, and supervisor handover — eliminating disconnected logs and conflicting totals.
          </p>
        </div>

        {/* 6-Card Feature Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {CORE_FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <Card
                key={feat.id}
                className="rounded-2xl border-border/80 bg-card/80 hover:border-primary/40 hover:shadow-md transition-all duration-150 flex flex-col justify-between"
              >
                <CardHeader className="space-y-3 pb-3">
                  <div className="flex items-center justify-between">
                    <div className={`h-10 w-10 rounded-xl border flex items-center justify-center ${feat.accent}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <Badge variant="outline" className="text-[10px] font-mono">
                      {feat.badge}
                    </Badge>
                  </div>
                  <CardTitle className="text-base font-bold text-foreground leading-snug">
                    {feat.title}
                  </CardTitle>
                  <CardDescription className="text-xs leading-relaxed">
                    {feat.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-0">
                  <ul className="space-y-1.5 pt-3 border-t border-border/60">
                    {feat.highlights.map((item) => (
                      <li key={item} className="text-[11px] text-muted-foreground flex items-center gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Platform Suite Strip */}
        <div id="modules" className="p-6 rounded-2xl border border-border/80 bg-muted/30 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-foreground">
              End-to-End Operations Connected Under One Roof
            </h3>
            <p className="text-xs text-muted-foreground">
              From Work Order release through machining, finishing, quality review, and shift handover.
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {SUITE_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.label}
                  className="px-3 py-2.5 rounded-xl bg-card border border-border/70 flex items-center gap-2 text-xs font-semibold text-foreground"
                >
                  <Icon className="h-4 w-4 text-primary shrink-0" />
                  <span className="truncate">{pillar.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
