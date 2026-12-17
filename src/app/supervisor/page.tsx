"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  CalendarClock,
  UserCheck,
  CheckCircle2,
  AlertCircle,
  Plus,
  Play,
  ArrowRight,
  ShieldCheck,
  Check,
  Clock,
  ExternalLink,
} from "lucide-react";
import { SupervisorStore, ShiftRosterAllocation, LineClearanceItem } from "@/lib/supervisor-store";
import { AllocateRosterModal } from "@/components/supervisor/allocate-roster-modal";
import { OperatorStore } from "@/lib/operator-store";

export default function SupervisorDispatchPage() {
  const [roster, setRoster] = useState<ShiftRosterAllocation[]>([]);
  const [clearanceItems, setClearanceItems] = useState<LineClearanceItem[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    setRoster(SupervisorStore.getRoster());
    setClearanceItems(SupervisorStore.getLineClearance());

    const unsub = SupervisorStore.subscribe(() => {
      setRoster(SupervisorStore.getRoster());
      setClearanceItems(SupervisorStore.getLineClearance());
    });

    return () => unsub();
  }, []);

  const handleAllocate = (
    operatorId: string,
    stationId: string,
    shift: ShiftRosterAllocation["shift"]
  ) => {
    SupervisorStore.updateRosterAllocation(operatorId, stationId, shift);
    setFeedback("Shift roster allocation saved and operator station binding updated.");
    setTimeout(() => setFeedback(null), 3500);
  };

  const handleToggleClearance = (id: string) => {
    const activeOp = OperatorStore.getActiveOperator();
    SupervisorStore.toggleLineClearance(id, activeOp?.name || "Shift Supervisor");
  };

  const allClear = clearanceItems.length > 0 && clearanceItems.every((c) => c.checked);

  return (
    <MeshShell>
      <div className="space-y-6 max-w-7xl mx-auto pb-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border/80">
          <div>
            <div className="flex items-center gap-2">
              <CalendarClock className="h-5 w-5 text-primary" />
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                Supervisor Shift Planning & Dispatch Board
              </h1>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Shift Rostering, Operator Skill Matrix, Machine Station Assignment & Line Clearance Checks.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              onClick={() => setIsModalOpen(true)}
              className="gap-1.5 text-xs font-semibold shadow-xs active:scale-[0.97]"
            >
              <Plus className="h-3.5 w-3.5" /> Allocate Shift Roster
            </Button>
          </div>
        </div>

        {/* Feedback Alert */}
        {feedback && (
          <div className="p-3 rounded-xl bg-primary/10 border border-primary/30 text-xs text-foreground flex items-center justify-between animate-in fade-in">
            <div className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary shrink-0" />
              <span>{feedback}</span>
            </div>
            <button onClick={() => setFeedback(null)} className="text-[11px] font-bold opacity-70">
              ✕
            </button>
          </div>
        )}

        {/* Shift Roster & Line Clearance Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Shift Roster Column */}
          <Card className="border-border lg:col-span-1 shadow-2xs">
            <CardHeader className="pb-3 border-b border-border/60">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <UserCheck className="h-4 w-4 text-emerald-600" />
                  Active Shift 1 Roster
                </CardTitle>
                <Badge variant="outline" className="text-[10px] font-mono">
                  {roster.length} Assigned
                </Badge>
              </div>
              <CardDescription className="text-xs">
                Station bindings actively enforced on Operator Panels.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-3 space-y-2 text-xs">
              {roster.map((item) => (
                <div
                  key={item.id}
                  className="p-2.5 bg-muted/40 rounded-xl border border-border/50 flex flex-col gap-1.5 hover:bg-muted/70 transition-colors"
                >
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-foreground flex items-center gap-1.5">
                      {item.operatorName}
                      <span className="text-[10px] text-muted-foreground font-mono">({item.badgeId})</span>
                    </span>
                    {item.isOnLeave ? (
                      <Badge variant="destructive" className="text-[10px]">
                        On Leave
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-[10px] bg-emerald-500/10 text-emerald-600 border-emerald-500/30">
                        Active
                      </Badge>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-[11px] pt-1 border-t border-border/40">
                    <span className="text-muted-foreground font-mono font-medium">
                      Station: <strong className="text-primary">{item.stationCode}</strong>
                    </span>
                    <span className="text-[10px] text-muted-foreground truncate max-w-[130px]">
                      {item.stationName}
                    </span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Line Clearance Protocol */}
          <Card className="border-border lg:col-span-2 shadow-2xs">
            <CardHeader className="pb-3 border-b border-border/60">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                  Line Clearance Protocols (Pre-Shift Checklist)
                </CardTitle>
                <Badge
                  variant={allClear ? "outline" : "destructive"}
                  className={`text-[10px] ${
                    allClear
                      ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30 font-semibold"
                      : ""
                  }`}
                >
                  {allClear ? "All Checks Verified" : "Checks Incomplete"}
                </Badge>
              </div>
              <CardDescription className="text-xs">
                Mandatory verification to ensure zero cross-contamination of previous job parts, chips, or labels.
              </CardDescription>
            </CardHeader>

            <CardContent className="pt-4 space-y-3 text-xs">
              <div className="space-y-2">
                {clearanceItems.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => handleToggleClearance(item.id)}
                    className={`p-3 rounded-xl border transition-all cursor-pointer select-none flex items-start gap-3 ${
                      item.checked
                        ? "bg-muted/30 border-border/80"
                        : "bg-destructive/5 border-destructive/30"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={() => {}} // handled by parent div
                      className="mt-0.5 rounded text-primary focus:ring-primary h-4 w-4 shrink-0 pointer-events-none"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] font-bold text-primary">
                          {item.stationCode}:
                        </span>
                        <span className="text-foreground text-xs">{item.requirement}</span>
                      </div>
                      {item.checked && item.verifiedBy && (
                        <div className="text-[10px] text-muted-foreground mt-1 flex items-center gap-2">
                          <Check className="h-3 w-3 text-emerald-600" />
                          <span>Verified by {item.verifiedBy} at {item.verifiedAt}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-3 bg-muted/40 rounded-xl border border-border/60 text-[11px] text-muted-foreground flex flex-col sm:flex-row sm:items-center justify-between gap-2 mt-4">
                <span>
                  Authorized Sign-off: <strong>G. Venkatesh (Shopfloor Supervisor)</strong>
                </span>
                <span className="font-mono text-[10px]">
                  {allClear ? "Line Clearance Pass Confirmed" : "Verification In Progress"}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Allocate Roster Modal */}
        <AllocateRosterModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onAllocate={handleAllocate}
        />
      </div>
    </MeshShell>
  );
}
