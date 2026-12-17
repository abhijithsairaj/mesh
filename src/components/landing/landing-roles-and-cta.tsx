"use client";

import { useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  Cpu,
  CalendarClock,
  Wrench,
  Warehouse,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";

interface RoleDef {
  id: string;
  label: string;
  badge: string;
  headline: string;
  summary: string;
  primaryHref: string;
  primaryLabel: string;
  capabilities: string[];
  icon: React.ComponentType<{ className?: string }>;
}

const ROLE_VIEWS: RoleDef[] = [
  {
    id: "operator",
    label: "Operator",
    badge: "EMP-001",
    headline: "Focused Machine Kiosk & Hourly Shift Logging",
    summary:
      "Operators only see their assigned machines, active run cards, hourly interval targets, downtime quick-entry, and personal shift timesheets — zero management clutter.",
    primaryHref: "/production",
    primaryLabel: "Open Machine Fleet Kiosk",
    capabilities: [
      "Auto-formatted interval slots & cycle-time target calculation",
      "Automatic run card closure & next queued job promotion",
      "One-click tool-change & maintenance downtime reporting",
    ],
    icon: Cpu,
  },
  {
    id: "supervisor",
    label: "Supervisor",
    badge: "SUP-001",
    headline: "Shift Dispatch, Line Clearance & Handover Review",
    summary:
      "Supervisors track unassigned, running, blocked, and awaiting-review work across all stations, allocate shift rosters, and inspect NCR holds before closing a shift.",
    primaryHref: "/supervisor",
    primaryLabel: "Open Supervisor Dispatch",
    capabilities: [
      "Live 10-machine fleet overview & operator allocation matrix",
      "Work Order creation with target machine & cycle time",
      "Shift handover summary & NCR disposition oversight",
    ],
    icon: CalendarClock,
  },
  {
    id: "maintenance",
    label: "Maintenance",
    badge: "MNT-001",
    headline: "Breakdown Tickets, PM Schedules & LOTO Safety",
    summary:
      "Maintenance leads receive instant breakdown tickets when operators log maintenance stoppages, manage preventative routines, and oversee LOTO isolation.",
    primaryHref: "/maintenance",
    primaryLabel: "Open Maintenance Depot",
    capabilities: [
      "Live corrective maintenance (CM) queue synced from floor",
      "Scheduled PM routines & spare parts tracking",
      "LOTO energy isolation & safety status visibility",
    ],
    icon: Wrench,
  },
  {
    id: "store",
    label: "Tool Crib Store",
    badge: "STR-001",
    headline: "Tool Requisitions, Checkout Confirmation & Par Alerts",
    summary:
      "Store in-charge personnel see incoming urgent tool requisitions from machine stoppages, confirm tool checkout, and automatically decrement crib stock.",
    primaryHref: "/store/tooling",
    primaryLabel: "Open Tool Crib Store",
    capabilities: [
      "Real-time shopfloor tool requisitions with station & run card",
      "Confirmation modal that decrements inventory on issue",
      "Raw material lots & vendor supply chain access",
    ],
    icon: Warehouse,
  },
  {
    id: "admin",
    label: "Admin / QA",
    badge: "ADM-MFG",
    headline: "Executive OEE, Quality Release & System Governance",
    summary:
      "Plant leadership gets full cross-facility visibility across OEE, job costing, QA batch review, personnel onboarding, and workspace configuration.",
    primaryHref: "/executive",
    primaryLabel: "Open Executive Cockpit",
    capabilities: [
      "Plant-wide OEE & WIP bottleneck visibility",
      "Quality NCR / QA review & electronic signature logs",
      "Operator onboarding, PIN management & site settings",
    ],
    icon: ShieldCheck,
  },
];

export function LandingRolesAndCta() {
  const [selectedRoleId, setSelectedRoleId] = useState<string>("operator");
  const activeRole = ROLE_VIEWS.find((r) => r.id === selectedRoleId) || ROLE_VIEWS[0];
  const ActiveIcon = activeRole.icon;

  return (
    <>
      {/* Role Workspaces Section */}
      <section id="roles" className="py-16 lg:py-24 border-t border-border/60 bg-muted/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <Badge variant="outline" className="text-[11px] font-mono uppercase tracking-wider text-primary border-primary/30 bg-primary/5">
                Role-Scoped Terminals
              </Badge>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
                Every team member sees only what they need.
              </h2>
            </div>
            <p className="text-xs text-muted-foreground max-w-sm">
              Select a role below to preview its dedicated workspace and jump straight into that terminal.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Role Selector Tabs */}
            <div className="lg:col-span-4 flex flex-col gap-2">
              {ROLE_VIEWS.map((role) => {
                const Icon = role.icon;
                const isSelected = role.id === activeRole.id;
                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => setSelectedRoleId(role.id)}
                    className={`w-full text-left p-4 rounded-xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                      isSelected
                        ? "bg-card border-primary shadow-sm ring-1 ring-primary/20"
                        : "bg-card/50 border-border/70 hover:bg-card hover:border-border"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 ${
                          isSelected ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-foreground">{role.label}</div>
                        <div className="text-[11px] text-muted-foreground font-mono">{role.badge}</div>
                      </div>
                    </div>
                    <ArrowRight
                      className={`h-4 w-4 shrink-0 transition-transform ${
                        isSelected ? "text-primary translate-x-0.5" : "text-muted-foreground/50"
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* Active Role Detail Card */}
            <div className="lg:col-span-8 rounded-2xl border border-border/80 bg-card p-6 sm:p-8 shadow-sm flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-primary/10 text-primary text-xs font-bold">
                    <ActiveIcon className="h-4 w-4" />
                    <span>{activeRole.label} Workspace</span>
                  </div>
                  <Badge variant="outline" className="font-mono text-xs">
                    Test ID: {activeRole.badge}
                  </Badge>
                </div>

                <h3 className="text-2xl font-extrabold tracking-tight text-foreground">
                  {activeRole.headline}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {activeRole.summary}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  {activeRole.capabilities.map((cap) => (
                    <div key={cap} className="p-3.5 rounded-xl bg-muted/40 border border-border/60 text-xs text-foreground flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span className="leading-snug">{cap}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-border/60 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-muted-foreground">
                  Switch profiles anytime from the top bar using your 4-digit PIN.
                </span>
                <Link href={activeRole.primaryHref}>
                  <Button size="sm" className="h-9 px-4 text-xs font-semibold gap-1.5">
                    {activeRole.primaryLabel}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA & Footer */}
      <section className="py-16 border-t border-border/60 bg-background">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-primary text-primary-foreground p-8 sm:p-12 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Ready to inspect the live shift floor?
              </h2>
              <p className="text-sm text-primary-foreground/80 leading-relaxed">
                Launch the Operations Dashboard or jump directly into the Machine Fleet Kiosk to test interval logging, run card auto-completion, and tool-crib sync.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link href="/dashboard">
                <Button size="lg" variant="secondary" className="h-11 px-5 text-xs font-bold gap-1.5">
                  Open Dashboard
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/production">
                <Button
                  size="lg"
                  variant="outline"
                  className="h-11 px-5 text-xs font-bold border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10"
                >
                  Floor Kiosk
                </Button>
              </Link>
            </div>
          </div>

          <footer className="mt-10 pt-6 border-t border-border/60 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
            <div className="flex items-center gap-2 font-semibold text-foreground">
              <span className="h-6 w-6 rounded-md bg-primary text-primary-foreground flex items-center justify-center text-[11px] font-black">
                M
              </span>
              <span>MESH Enterprise Operations Platform</span>
            </div>
            <div className="font-mono text-[11px]">
              v0.0.9 &bull; Shift-First Manufacturing Execution
            </div>
          </footer>
        </div>
      </section>
    </>
  );
}
