"use client";

import { useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Cpu,
  AlertTriangle,
  UserCheck,
  Sparkles,
  Play,
} from "lucide-react";

type PreviewTab = "ran" | "stopped" | "owner" | "next";

const PREVIEW_TABS: { id: PreviewTab; label: string }[] = [
  { id: "ran", label: "What Ran" },
  { id: "stopped", label: "What Stopped" },
  { id: "owner", label: "Who Owns It" },
  { id: "next", label: "What's Next" },
];

export function LandingHero() {
  const [activeTab, setActiveTab] = useState<PreviewTab>("ran");

  return (
    <section className="relative overflow-hidden border-b border-border/60 bg-gradient-to-b from-background via-background to-muted/30">
      {/* Subtle Architectural Grid Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] bg-[size:48px_48px] opacity-25 [mask-image:radial-gradient(ellipse_75%_60%_at_50%_0%,#000_70%,transparent_100%)]"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left Copy */}
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Precision Shopfloor Execution &amp; Shift Visibility</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-[3.25rem] font-extrabold tracking-tight text-foreground leading-[1.08]">
            One shared truth for every{" "}
            <span className="text-primary">shift handover.</span>
          </h1>

          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-xl">
            At shift change, see exactly <strong className="text-foreground font-semibold">what ran</strong>,{" "}
            <strong className="text-foreground font-semibold">what stopped</strong>,{" "}
            <strong className="text-foreground font-semibold">who owns the problem</strong>, and{" "}
            <strong className="text-foreground font-semibold">what happens next</strong> — unified across operators,
            supervisors, quality, maintenance, and tool crib.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link href="/dashboard">
              <Button size="lg" className="h-11 px-6 text-sm font-semibold gap-2 shadow-sm">
                Enter Operations Dashboard
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/production">
              <Button size="lg" variant="outline" className="h-11 px-6 text-sm font-semibold gap-2 bg-card/80">
                <Cpu className="h-4 w-4 text-primary" />
                Open Machine Fleet Kiosk
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-border/60 max-w-lg">
            <div>
              <div className="text-xl font-black font-mono text-foreground">10 Stations</div>
              <div className="text-xs text-muted-foreground">5-Axis, Swiss, EDM &amp; Turning</div>
            </div>
            <div>
              <div className="text-xl font-black font-mono text-foreground">Real-Time</div>
              <div className="text-xs text-muted-foreground">OEE, NCR &amp; Tool Crib Sync</div>
            </div>
            <div>
              <div className="text-xl font-black font-mono text-foreground">5 Roles</div>
              <div className="text-xs text-muted-foreground">Scoped Floor &amp; Lead Terminals</div>
            </div>
          </div>
        </div>

        {/* Right Interactive Shift Handover Preview */}
        <div id="shift-handover" className="lg:col-span-6">
          <div className="rounded-2xl border border-border/80 bg-card/95 shadow-xl overflow-hidden backdrop-blur-sm">
            {/* Mock Terminal Chrome */}
            <div className="px-4 py-3 border-b border-border/70 bg-muted/30 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-bold text-foreground font-mono">
                  SHIFT 1 HANDOVER &bull; VMC-5AX-01
                </span>
              </div>
              <Badge variant="outline" className="text-[10px] font-mono bg-background">
                RC-2026-001
              </Badge>
            </div>

            {/* Interactive Tab Switcher */}
            <div className="px-4 pt-3 pb-2 border-b border-border/60 flex flex-wrap gap-1.5 bg-muted/10">
              {PREVIEW_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    activeTab === tab.id
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/70"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="p-5 space-y-4 min-h-[260px]">
              {activeTab === "ran" && (
                <div className="space-y-4 animate-in fade-in duration-150">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs text-muted-foreground uppercase font-semibold">Active Run Card</div>
                      <div className="text-base font-bold text-foreground">
                        Titanium Cranial PSI Plate (1.5mm Mesh)
                      </div>
                    </div>
                    <Badge className="bg-emerald-600 text-white text-[10px] font-mono">IN CYCLE</Badge>
                  </div>

                  <div className="grid grid-cols-3 gap-3 text-center font-mono">
                    <div className="p-3 rounded-xl bg-muted/40 border border-border/60">
                      <div className="text-[10px] text-muted-foreground uppercase">Target</div>
                      <div className="text-xl font-black text-foreground">30 pcs</div>
                    </div>
                    <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
                      <div className="text-[10px] text-emerald-700 dark:text-emerald-300 uppercase font-bold">
                        Accepted
                      </div>
                      <div className="text-xl font-black text-emerald-600">24 pcs</div>
                    </div>
                    <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30">
                      <div className="text-[10px] text-amber-700 dark:text-amber-300 uppercase font-bold">
                        Balance
                      </div>
                      <div className="text-xl font-black text-amber-600">6 pcs</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
                    <span className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-primary" /> Cycle Time: 5.0 min/pc (12 pcs/hr)
                    </span>
                    <span className="font-mono font-semibold text-emerald-600">Est. Finish: 11.30</span>
                  </div>
                </div>
              )}

              {activeTab === "stopped" && (
                <div className="space-y-3 animate-in fade-in duration-150">
                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="text-xs font-bold text-foreground flex items-center gap-1.5">
                        <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                        Tool Wear &amp; Insert Change (12 mins)
                      </div>
                      <p className="text-[11px] text-muted-foreground">
                        08:48 – 09:00 &bull; Replaced 1.5mm carbide micro-endmill (TL-EM-012). Urgent requisition sent to Tool Crib.
                      </p>
                    </div>
                    <Badge variant="outline" className="text-[10px] font-mono shrink-0">
                      OEE: -2.5%
                    </Badge>
                  </div>

                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="text-xs font-bold text-foreground">
                        1 pc Quarantined &mdash; NCR-2026-004
                      </div>
                      <p className="text-[11px] text-muted-foreground">
                        Slot width measured 1.58mm vs 1.54mm upper limit. Radial wear offset D04 adjusted by -0.04mm.
                      </p>
                    </div>
                    <Badge variant="destructive" className="text-[10px] font-mono shrink-0">
                      HOLD
                    </Badge>
                  </div>
                </div>
              )}

              {activeTab === "owner" && (
                <div className="space-y-3 animate-in fade-in duration-150">
                  <div className="p-3.5 rounded-xl bg-muted/40 border border-border/70 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold text-xs">
                        AN
                      </div>
                      <div>
                        <div className="text-xs font-bold text-foreground">Arun Nair (EMP-001)</div>
                        <div className="text-[11px] text-muted-foreground">Assigned Operator &bull; VMC-5AX-01</div>
                      </div>
                    </div>
                    <Badge variant="outline" className="text-[10px] font-mono">Logging</Badge>
                  </div>

                  <div className="p-3.5 rounded-xl bg-muted/40 border border-border/70 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-300 flex items-center justify-center font-bold text-xs">
                        MF
                      </div>
                      <div>
                        <div className="text-xs font-bold text-foreground">M. Faisal (SUP-001)</div>
                        <div className="text-[11px] text-muted-foreground">Shift Supervisor &bull; NCR &amp; Handover Review</div>
                      </div>
                    </div>
                    <Badge variant="secondary" className="text-[10px] font-mono">Owner: NCR</Badge>
                  </div>

                  <div className="p-3.5 rounded-xl bg-muted/40 border border-border/70 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-lg bg-blue-500/15 text-blue-600 flex items-center justify-center font-bold text-xs">
                        RK
                      </div>
                      <div>
                        <div className="text-xs font-bold text-foreground">Rajesh Kumar (STR-001)</div>
                        <div className="text-[11px] text-muted-foreground">Tool Crib Store &bull; Tool Checkout Verified</div>
                      </div>
                    </div>
                    <Badge variant="outline" className="text-[10px] font-mono text-emerald-600 border-emerald-500/40">
                      Issued
                    </Badge>
                  </div>
                </div>
              )}

              {activeTab === "next" && (
                <div className="space-y-3 animate-in fade-in duration-150">
                  <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-bold text-emerald-700 dark:text-emerald-300">
                      <span className="flex items-center gap-1.5">
                        <CheckCircle2 className="h-4 w-4" /> Auto-Close at 11.30 &amp; Promote Next Job
                      </span>
                      <span className="font-mono">11.00 - 12.00</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                      When final 6 pcs complete, RC-2026-001 auto-closes with timestamp and promotes the queued job below.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-muted/40 border border-border/70 flex items-center justify-between">
                    <div>
                      <div className="text-[10px] font-mono text-muted-foreground uppercase">Next Queued Run Card</div>
                      <div className="text-xs font-bold text-foreground mt-0.5">
                        RC-2026-002 &bull; Spinal Pedicle Screw (6.5x45mm)
                      </div>
                      <div className="text-[11px] text-muted-foreground">80 pcs &bull; 6.5 min/pc</div>
                    </div>
                    <Badge variant="outline" className="gap-1 text-[10px] font-mono">
                      <Play className="h-3 w-3 text-emerald-600" /> Queued
                    </Badge>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
