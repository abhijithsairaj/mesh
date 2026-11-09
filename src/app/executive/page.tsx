"use client";

import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard,
  TrendingUp,
  Cpu,
  ShieldCheck,
  AlertTriangle,
  ArrowUpRight,
  Activity,
  Layers,
  Zap,
} from "lucide-react";

export default function ExecutiveCockpitPage() {
  return (
    <MeshShell>
      <div className="space-y-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <LayoutDashboard className="h-5 w-5 text-primary" />
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                Executive Leadership & Operational Cockpit
              </h1>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              High-level OEE, Yield, Work-in-Progress (WIP) Valuation, Bottleneck Radar & Regulatory Governance.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="px-3 py-1 text-xs">
              Factory Unit 1 — Live Telemetry
            </Badge>
          </div>
        </div>

        {/* Top KPI Cards - Focal Point Hierarchy */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Primary Hero Focal Point: OEE */}
          <Card className="bg-card border-primary/30 shadow-xs md:col-span-1 ring-1 ring-primary/10">
            <CardHeader className="pb-1.5">
              <div className="flex items-center justify-between">
                <CardDescription className="text-xs font-semibold text-foreground">
                  Overall Equipment Effectiveness
                </CardDescription>
                <Badge variant="success" className="text-[10px] font-mono px-1.5 py-0">
                  Target &gt; 85%
                </Badge>
              </div>
              <CardTitle className="text-3xl font-bold font-mono tracking-tight text-emerald-600 dark:text-emerald-400 tabular-nums pt-1">
                91.4%
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-2 border-t border-border/50 text-[11px] text-muted-foreground space-y-1 font-mono">
              <div className="flex justify-between">
                <span>Availability:</span>
                <strong className="text-foreground">94.2%</strong>
              </div>
              <div className="flex justify-between">
                <span>Performance:</span>
                <strong className="text-foreground">97.8%</strong>
              </div>
              <div className="flex justify-between">
                <span>Quality (Yield):</span>
                <strong className="text-foreground">99.2%</strong>
              </div>
            </CardContent>
          </Card>

          {/* Secondary KPIs: Restrained, Tinted Neutrals */}
          <Card className="bg-card border-border/70 shadow-xs">
            <CardHeader className="pb-1.5">
              <CardDescription className="text-xs font-medium">Floor WIP Capital Valuation</CardDescription>
              <CardTitle className="text-2xl font-bold font-mono tracking-tight text-foreground tabular-nums pt-1">
                ₹34,80,000
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-2 border-t border-border/50 text-[11px] text-muted-foreground">
              <span>Titanium & PEEK active lots (4 Runcards)</span>
            </CardContent>
          </Card>

          <Card className="bg-card border-border/70 shadow-xs">
            <CardHeader className="pb-1.5">
              <CardDescription className="text-xs font-medium">On-Time Hospital Delivery (OTD)</CardDescription>
              <CardTitle className="text-2xl font-bold font-mono tracking-tight text-foreground tabular-nums pt-1">
                98.2%
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-2 border-t border-border/50 text-[11px] text-muted-foreground">
              <span>Avg PSI turnaround: <strong className="text-foreground font-mono">4.2 days</strong></span>
            </CardContent>
          </Card>

          <Card className="bg-card border-border/70 shadow-xs">
            <CardHeader className="pb-1.5">
              <CardDescription className="text-xs font-medium">First-Pass Quality Yield (FPY)</CardDescription>
              <CardTitle className="text-2xl font-bold font-mono tracking-tight text-foreground tabular-nums pt-1">
                99.2%
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-2 border-t border-border/50 text-[11px] text-muted-foreground">
              <span>Scrap rate: <strong className="text-foreground font-mono">0.8%</strong> of gross output</span>
            </CardContent>
          </Card>
        </div>

        {/* Machine Fleet Utilization Matrix */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="border-border">
            <CardHeader className="pb-3 border-b border-border">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Cpu className="h-4 w-4 text-primary" />
                Fleet Utilization by Discipline
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-4 text-xs">
              <div className="space-y-1">
                <div className="flex justify-between font-medium">
                  <span>Sliding Headstock Swiss CNC Line</span>
                  <span className="font-bold text-emerald-600">96% Capacity</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div className="bg-emerald-500 h-2 rounded-full" style={{ width: "96%" }} />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between font-medium">
                  <span>5-Axis VMC Machining (Plates & Cages)</span>
                  <span className="font-bold text-blue-600">88% Capacity</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div className="bg-blue-500 h-2 rounded-full" style={{ width: "88%" }} />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between font-medium">
                  <span>Wire EDM & Sinker EDM Sparking</span>
                  <span className="font-bold text-indigo-600">75% Capacity</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div className="bg-indigo-500 h-2 rounded-full" style={{ width: "75%" }} />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between font-medium">
                  <span>Manual Lathes, Geedee, DRO & Grinding</span>
                  <span className="font-bold text-amber-600">62% Capacity</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div className="bg-amber-500 h-2 rounded-full" style={{ width: "62%" }} />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Bottleneck Radar & Surge Demand Pipeline */}
          <Card className="border-border">
            <CardHeader className="pb-3 border-b border-border">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Activity className="h-4 w-4 text-primary" />
                Shopfloor Bottleneck Radar
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-3 text-xs">
              <div className="p-3 bg-muted/40 rounded-lg flex items-start gap-2 border-l-2 border-amber-500">
                <AlertTriangle className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />
                <div>
                  <div className="font-semibold text-foreground">Passivation Tank Capacity Warning</div>
                  <div className="text-muted-foreground text-[11px] mt-0.5">
                    Ultrasonic ASTM F86 nitric passivation bath is running near peak queue (3 batches queued for Shift 2). Recommended second immersion basket.
                  </div>
                </div>
              </div>

              <div className="p-3 bg-muted/40 rounded-lg flex items-start gap-2 border-l-2 border-emerald-500">
                <ShieldCheck className="h-4 w-4 text-emerald-600 mt-0.5 shrink-0" />
                <div>
                  <div className="font-semibold text-foreground">Zero Critical Regulatory Deviations</div>
                  <div className="text-muted-foreground text-[11px] mt-0.5">
                    All calibration logs, operator sign-offs, and cleanroom particulate air counts conform strictly to ISO 13485:2016 and CDSCO Class C/D medical device rules.
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </MeshShell>
  );
}
