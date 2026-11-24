"use client";

import { useState, useEffect } from "react";
import { ShiftProductionLog, PartOEEResult } from "@/types/machine-panel";
import { calculateShiftOEE, ALL_DOWNTIME_CATEGORIES } from "@/lib/oee-calculator";
import { DOWNTIME_CATEGORY_LABELS } from "@/types/machine-panel";
import { CompanyProfile, DEFAULT_COMPANY_PROFILE } from "@/components/settings/company-setup-wizard";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Gauge,
  Printer,
  Sparkles,
  TrendingUp,
  Activity,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Layers,
  Building2,
  ShieldCheck,
} from "lucide-react";

interface OeeReportTabProps {
  shiftLog: ShiftProductionLog;
  machineCode: string;
  machineName: string;
}

export function OeeReportTab({ shiftLog, machineCode, machineName }: OeeReportTabProps) {
  const [profile, setProfile] = useState<CompanyProfile>(DEFAULT_COMPANY_PROFILE);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("mesh_company_profile_v1");
      if (saved) setProfile(JSON.parse(saved));
    } catch {}
  }, []);

  const oeeSummary = calculateShiftOEE(shiftLog);

  const getOeeBadgeColor = (val: number) => {
    if (val >= 85) return "bg-emerald-500/10 text-emerald-600 border-emerald-500/30";
    if (val >= 70) return "bg-blue-500/10 text-blue-600 border-blue-500/30";
    if (val >= 50) return "bg-amber-500/10 text-amber-600 border-amber-500/30";
    return "bg-rose-500/10 text-rose-600 border-rose-500/30";
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 text-xs print:p-0">
      {/* Dynamic White-Label Organizational Header (Visible for Print & Export) */}
      <div className="p-4 rounded-2xl bg-card border border-border/80 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Building2 className="h-4 w-4 text-primary" />
            <h2 className="text-base font-extrabold text-foreground tracking-tight">
              {profile.companyName}
            </h2>
            <Badge variant="outline" className="text-[10px] font-mono">
              {profile.facilityUnit}
            </Badge>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground font-mono">
            <span>Machine: <strong className="text-foreground">{machineCode} ({machineName})</strong></span>
            <span>·</span>
            <span>Date: <strong className="text-foreground">{shiftLog.shiftDate}</strong></span>
            <span>·</span>
            <span>Shift: <strong className="text-foreground">{shiftLog.shiftNumber}</strong></span>
            <span>·</span>
            <span>Standard: <strong className="text-foreground">{profile.qualityStandard}</strong></span>
          </div>
        </div>

        <Button
          onClick={handlePrint}
          size="sm"
          className="h-8 text-xs font-semibold gap-1.5 bg-primary text-primary-foreground print:hidden shadow-xs active:scale-[0.97]"
        >
          <Printer className="h-3.5 w-3.5" /> Print / Export OEE Sheet
        </Button>
      </div>

      {/* 1. Shift Average Summary Block */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="rounded-2xl border border-border/80 bg-card shadow-xs p-4 flex flex-col justify-between">
          <div>
            <div className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider flex items-center justify-between">
              <span>Availability (AE %)</span>
              <Clock className="h-3.5 w-3.5 text-primary" />
            </div>
            <div className="text-3xl font-black font-mono text-foreground mt-1 tabular-nums">
              {oeeSummary.averageAvailability}%
            </div>
          </div>
          <div className="text-[10px] text-muted-foreground mt-2 pt-2 border-t border-border/60">
            Total Idle: <strong className="font-mono text-foreground">{oeeSummary.totalIdleTime}m</strong> / {oeeSummary.totalPlannedTime}m
          </div>
        </Card>

        <Card className="rounded-2xl border border-border/80 bg-card shadow-xs p-4 flex flex-col justify-between">
          <div>
            <div className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider flex items-center justify-between">
              <span>Performance (PE %)</span>
              <TrendingUp className="h-3.5 w-3.5 text-blue-600" />
            </div>
            <div className="text-3xl font-black font-mono text-blue-600 mt-1 tabular-nums">
              {oeeSummary.averagePerformance}%
            </div>
          </div>
          <div className="text-[10px] text-muted-foreground mt-2 pt-2 border-t border-border/60">
            Total Output: <strong className="font-mono text-foreground">{oeeSummary.totalProduced} pcs</strong>
          </div>
        </Card>

        <Card className="rounded-2xl border border-border/80 bg-card shadow-xs p-4 flex flex-col justify-between">
          <div>
            <div className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider flex items-center justify-between">
              <span>Quality (QE %)</span>
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            </div>
            <div className="text-3xl font-black font-mono text-emerald-600 mt-1 tabular-nums">
              {oeeSummary.averageQuality}%
            </div>
          </div>
          <div className="text-[10px] text-muted-foreground mt-2 pt-2 border-t border-border/60">
            Total Accepted: <strong className="font-mono text-emerald-600">{oeeSummary.totalAccepted} pcs</strong>
          </div>
        </Card>

        <Card className="rounded-2xl border-2 border-primary/40 bg-primary/5 shadow-xs p-4 flex flex-col justify-between">
          <div>
            <div className="text-[10px] text-primary uppercase font-extrabold tracking-wider flex items-center justify-between">
              <span>Shift Overall OEE %</span>
              <Gauge className="h-4 w-4 text-primary" />
            </div>
            <div className="text-3xl font-black font-mono text-primary mt-1 tabular-nums">
              {oeeSummary.averageOEE}%
            </div>
          </div>
          <div className="text-[10px] text-muted-foreground mt-2 pt-2 border-t border-primary/20 flex items-center justify-between">
            <span>World-Class: &gt;85%</span>
            <Badge variant="outline" className={`text-[9px] font-mono font-bold ${getOeeBadgeColor(oeeSummary.averageOEE)}`}>
              {oeeSummary.averageOEE >= 85 ? "World Class" : oeeSummary.averageOEE >= 70 ? "Good" : "Needs Review"}
            </Badge>
          </div>
        </Card>
      </div>

      {/* 2. Dynamic Per-Product / Run Card OEE Cards */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-xs font-bold text-foreground uppercase tracking-wider flex items-center gap-1.5">
            <Layers className="h-4 w-4 text-primary" />
            <span>Per-Product OEE Breakdown Sheets ({oeeSummary.parts.length} Jobs)</span>
          </h3>
          <span className="text-[10px] text-muted-foreground font-mono">
            Derived in real time from interval entries & downtime logs
          </span>
        </div>

        {oeeSummary.parts.map((part) => (
          <Card key={part.runCardNo} className="rounded-2xl border border-border/80 bg-card shadow-xs overflow-hidden">
            <CardHeader className="p-4 pb-3 border-b border-border/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-muted/20">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-black bg-primary/10 text-primary px-2 py-0.5 rounded">
                    {part.runCardNo}
                  </span>
                  <CardTitle className="text-sm font-bold text-foreground">
                    {part.productName}
                  </CardTitle>
                </div>
                <CardDescription className="text-[11px] font-mono mt-0.5">
                  Cycle Time: <strong>{part.cycleTime}m</strong> / pc · Allocated Planned Time: <strong>{part.plannedTimeMinutes}m</strong>
                </CardDescription>
              </div>

              {/* Individual Part OEE Score Pills */}
              <div className="flex items-center gap-2 font-mono">
                <div className="text-right px-2 py-1 bg-background rounded-lg border border-border/60">
                  <span className="text-[9px] text-muted-foreground uppercase block font-sans">Availability</span>
                  <span className="font-bold text-xs text-foreground">{part.availabilityPercent}%</span>
                </div>
                <div className="text-right px-2 py-1 bg-background rounded-lg border border-border/60">
                  <span className="text-[9px] text-muted-foreground uppercase block font-sans">Performance</span>
                  <span className="font-bold text-xs text-blue-600">{part.performancePercent}%</span>
                </div>
                <div className="text-right px-2 py-1 bg-background rounded-lg border border-border/60">
                  <span className="text-[9px] text-muted-foreground uppercase block font-sans">Quality</span>
                  <span className="font-bold text-xs text-emerald-600">{part.qualityPercent}%</span>
                </div>
                <div className="text-right px-2.5 py-1 bg-primary/10 rounded-lg border border-primary/30">
                  <span className="text-[9px] text-primary uppercase font-extrabold block font-sans">Part OEE</span>
                  <span className="font-black text-sm text-primary">{part.oeePercent}%</span>
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-4 space-y-4">
              {/* Quantities & Operating Time Math Summary */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 p-3 bg-muted/20 rounded-xl font-mono text-[11px] border border-border/60">
                <div>
                  <span className="text-muted-foreground uppercase block text-[9px] font-sans">Allocated Time</span>
                  <span className="font-bold text-foreground">{part.plannedTimeMinutes}m</span>
                </div>
                <div>
                  <span className="text-muted-foreground uppercase block text-[9px] font-sans">Total Idle Time</span>
                  <span className="font-bold text-rose-600">{part.totalIdleTime}m</span>
                </div>
                <div>
                  <span className="text-muted-foreground uppercase block text-[9px] font-sans">Available Time</span>
                  <span className="font-bold text-foreground">{part.availableTime}m</span>
                </div>
                <div>
                  <span className="text-muted-foreground uppercase block text-[9px] font-sans">Req Output</span>
                  <span className="font-bold text-foreground">{part.requirementOnAvailableTime} pcs</span>
                </div>
                <div>
                  <span className="text-emerald-600 uppercase block text-[9px] font-sans font-bold">Actual / Accepted</span>
                  <span className="font-black text-emerald-600">{part.actualProduction} / {part.acceptedQty} pcs</span>
                </div>
              </div>

              {/* 9 Downtime Categories Breakdown Table */}
              <div className="space-y-1.5">
                <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">
                  Downtime Classification Breakdown (Minutes)
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 font-mono text-[10px]">
                  {ALL_DOWNTIME_CATEGORIES.map((cat) => {
                    const mins = part.downtimeBreakdown[cat] || 0;
                    return (
                      <div
                        key={cat}
                        className={`p-2 rounded-lg border flex items-center justify-between ${
                          mins > 0 ? "bg-amber-500/10 border-amber-500/30 text-amber-900 dark:text-amber-200" : "bg-muted/10 border-border/50 text-muted-foreground"
                        }`}
                      >
                        <span className="font-sans truncate mr-1">{DOWNTIME_CATEGORY_LABELS[cat]}</span>
                        <strong className="font-bold">{mins}m</strong>
                      </div>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
