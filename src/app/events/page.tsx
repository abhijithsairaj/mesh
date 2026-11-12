"use client";

import { useState, useEffect } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  initialRunOfShowCues,
  initialRosterEntries,
  initialVendorRouting,
  initialBudgetLines,
} from "@/lib/terminal-mock-data";
import { RunOfShowCue, RosterEntry, VendorRoutingRecord, BudgetLine } from "@/types/mesh-terminal";
import { SyncEngine } from "@/lib/sync-engine";
import { EventCuesTable } from "@/components/events/event-cues-table";
import {
  EventRosterTable,
  EventVendorsTable,
  EventBudgetTable,
} from "@/components/events/event-roster-vendors-tables";
import {
  Calendar,
  Radio,
  Clock,
  Play,
  CheckCircle2,
  Users,
  Truck,
  DollarSign,
  Sparkles,
} from "lucide-react";

export default function EventsPodPage() {
  const [cues, setCues] = useState<RunOfShowCue[]>(initialRunOfShowCues);
  const [roster, setRoster] = useState<RosterEntry[]>(initialRosterEntries);
  const [vendors, setVendors] = useState<VendorRoutingRecord[]>(initialVendorRouting);
  const [budget, setBudget] = useState<BudgetLine[]>(initialBudgetLines);

  const [activeTab, setActiveTab] = useState<"cues" | "roster" | "vendors" | "budget">("cues");
  const [liveClock, setLiveClock] = useState("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setLiveClock(now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const activeCue = cues.find((c) => c.status === "live") || cues[0];
  const nextCue = cues.find((c) => c.status === "pending");

  const handleTakeLive = async (cueId: string) => {
    const updated = cues.map((c) => {
      if (c.id === cueId) return { ...c, status: "live" as const };
      if (c.status === "live") return { ...c, status: "done" as const };
      return c;
    });
    setCues(updated);
    setToastMessage(`Cue #${cues.find((c) => c.id === cueId)?.cueNumber} is now LIVE ON-AIR.`);
    setTimeout(() => setToastMessage(null), 3000);

    const targetCue = updated.find((c) => c.id === cueId);
    if (targetCue) {
      await SyncEngine.enqueueOrPush("run_of_show_cues", "update", {
        id: targetCue.id,
        status: "live",
        cueNumber: targetCue.cueNumber,
        title: targetCue.title,
      });
    }
  };

  const handleWrapLive = async (cueId: string) => {
    const updated = cues.map((c) =>
      c.id === cueId ? { ...c, status: "done" as const } : c
    );
    setCues(updated);
    setToastMessage(`Cue wrapped and marked complete.`);
    setTimeout(() => setToastMessage(null), 3000);

    const targetCue = updated.find((c) => c.id === cueId);
    if (targetCue) {
      await SyncEngine.enqueueOrPush("run_of_show_cues", "update", {
        id: targetCue.id,
        status: "done",
        cueNumber: targetCue.cueNumber,
        title: targetCue.title,
      });
    }
  };

  const handleCheckIn = async (rosterId: string) => {
    const timestamp = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const updated = roster.map((r) =>
      r.id === rosterId
        ? {
            ...r,
            status: "on_site" as const,
            checkInTimestamp: timestamp,
            geoStamp: "12.9716° N, 77.5946° E (Geo-Fence Verified)",
          }
        : r
    );
    setRoster(updated);
    setToastMessage("Crew member verified on-site via RFID/Geo-fence.");
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleAdvanceVendor = async (vendorId: string) => {
    const updated: VendorRoutingRecord[] = vendors.map((v) => {
      if (v.id === vendorId) {
        const nextStatus: VendorRoutingRecord["status"] =
          v.status === "pending" ? "en_route" : v.status === "en_route" ? "checked_in" : "completed";
        return { ...v, status: nextStatus };
      }
      return v;
    });
    setVendors(updated);
    setToastMessage("Vendor dock status advanced.");
    setTimeout(() => setToastMessage(null), 3000);
  };

  const onSiteCount = roster.filter((r) => r.status === "on_site").length;
  const totalPlanned = budget.reduce((sum, b) => sum + b.plannedAmount, 0);
  const totalActual = budget.reduce((sum, b) => sum + b.actualAmount, 0);
  const budgetVariance = totalActual - totalPlanned;

  return (
    <MeshShell>
      <div className="space-y-8 max-w-7xl mx-auto pb-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border/80">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Calendar className="h-5 w-5 text-rose-600" />
              <h1 className="text-2xl lg:text-3xl font-extrabold tracking-tight text-foreground">
                Live Events & Production Command
              </h1>
            </div>
            <p className="text-xs text-muted-foreground">
              Run-of-show cue telemetry, GPS-verified crew roster, loading bay dock management, and budget tracking.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-600 font-mono text-xs font-bold">
              <Radio className="h-4 w-4 animate-pulse" />
              <span>ON AIR</span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border/80 bg-card font-mono text-xs font-semibold text-foreground">
              <Clock className="h-3.5 w-3.5 text-primary" />
              <span>{liveClock || "00:00:00"}</span>
            </div>
          </div>
        </div>

        {/* Sync Toast Feedback */}
        {toastMessage && (
          <div className="p-3.5 rounded-xl bg-primary/10 border border-primary/30 text-xs font-medium text-foreground flex items-center justify-between animate-in fade-in">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary shrink-0" />
              <span>{toastMessage}</span>
            </div>
            <button onClick={() => setToastMessage(null)} className="text-[11px] font-bold opacity-70 hover:opacity-100">
              ✕
            </button>
          </div>
        )}

        {/* Live Cue Banner Strip */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="bg-card/90 border-border/80 shadow-xs relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-emerald-500" />
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded">
                  Current Live Cue • #{activeCue?.cueNumber || "1"}
                </span>
                <Badge variant="outline" className="font-mono text-[10px]">
                  {activeCue?.durationMinutes || 0}m Duration
                </Badge>
              </div>
              <CardTitle className="text-lg font-bold text-foreground mt-1">
                {activeCue?.title || "Introductory Video & Main Stage Walk-On"}
              </CardTitle>
              <CardDescription className="text-xs line-clamp-2">
                {activeCue?.description}
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-2 flex items-center justify-between">
              <Badge variant="outline" className="text-xs bg-muted/40 font-semibold">
                Lead: {activeCue?.ownerRole}
              </Badge>
              {activeCue?.status === "live" && (
                <Button
                  size="sm"
                  onClick={() => handleWrapLive(activeCue.id)}
                  className="gap-1.5 text-xs bg-amber-600 hover:bg-amber-700 text-white font-semibold active:scale-[0.97]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" /> Wrap Cue
                </Button>
              )}
            </CardContent>
          </Card>

          <Card className="bg-card/90 border-border/80 shadow-xs relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-primary/40" />
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground bg-muted px-2 py-0.5 rounded">
                  Next Up • Cue {nextCue?.cueNumber || "-"}
                </span>
                <Badge variant="outline" className="font-mono text-[10px]">
                  {nextCue?.scheduledAt || "End of Show"}
                </Badge>
              </div>
              <CardTitle className="text-lg font-bold text-foreground mt-1">
                {nextCue?.title || "No pending cues remaining"}
              </CardTitle>
              <CardDescription className="text-xs line-clamp-2">
                {nextCue?.description || "All cues wrapped."}
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-2 flex items-center justify-between">
              <Badge variant="outline" className="text-xs bg-muted/40 font-semibold">
                Lead: {nextCue?.ownerRole || "---"}
              </Badge>
              {nextCue && (
                <Button
                  size="sm"
                  onClick={() => handleTakeLive(nextCue.id)}
                  className="gap-1.5 text-xs font-semibold active:scale-[0.97]"
                >
                  <Play className="h-3.5 w-3.5" /> Take Live
                </Button>
              )}
            </CardContent>
          </Card>
        </div>

        {/* High-Level Event Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-1.5 pt-4 px-4">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Show Progress</span>
                <Clock className="h-4 w-4 text-primary" />
              </CardDescription>
              <CardTitle className="text-2xl font-black text-foreground pt-0.5 tracking-tight">
                {cues.filter((c) => c.status === "done").length} / {cues.length} Cues
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-3.5">
              <p className="text-xs text-muted-foreground">
                {Math.round((cues.filter((c) => c.status === "done").length / cues.length) * 100)}% show completed
              </p>
            </CardContent>
          </Card>

          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-1.5 pt-4 px-4">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Staff On-Site</span>
                <Users className="h-4 w-4 text-emerald-600" />
              </CardDescription>
              <CardTitle className="text-2xl font-black text-emerald-600 pt-0.5 tracking-tight">
                {onSiteCount} / {roster.length} Checked In
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-3.5">
              <p className="text-xs text-emerald-600 font-medium">All technical leads present</p>
            </CardContent>
          </Card>

          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-1.5 pt-4 px-4">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Vendor Deliveries</span>
                <Truck className="h-4 w-4 text-blue-600" />
              </CardDescription>
              <CardTitle className="text-2xl font-black text-blue-600 pt-0.5 tracking-tight">
                {vendors.filter((v) => v.status === "completed").length} / {vendors.length} Docks
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-3.5">
              <p className="text-xs text-muted-foreground">AV & Catering on schedule</p>
            </CardContent>
          </Card>

          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-1.5 pt-4 px-4">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Budget Variance</span>
                <DollarSign className="h-4 w-4 text-primary" />
              </CardDescription>
              <CardTitle className="text-2xl font-black text-foreground pt-0.5 tracking-tight">
                {budgetVariance >= 0 ? `+₹${budgetVariance.toLocaleString()}` : `-₹${Math.abs(budgetVariance).toLocaleString()}`}
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-3.5">
              <p className={`text-xs font-medium ${budgetVariance > 0 ? "text-amber-600" : "text-emerald-600"}`}>
                {budgetVariance > 0 ? "Over budget on venue diesel" : "On target"}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Tab Controls */}
        <div className="flex border-b border-border/80 space-x-2">
          <button
            type="button"
            onClick={() => setActiveTab("cues")}
            className={`pb-3 px-3 text-xs font-semibold border-b-2 transition-colors ${
              activeTab === "cues" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Run of Show Cues ({cues.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("roster")}
            className={`pb-3 px-3 text-xs font-semibold border-b-2 transition-colors ${
              activeTab === "roster" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Crew Roster ({roster.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("vendors")}
            className={`pb-3 px-3 text-xs font-semibold border-b-2 transition-colors ${
              activeTab === "vendors" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Vendor Docks ({vendors.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("budget")}
            className={`pb-3 px-3 text-xs font-semibold border-b-2 transition-colors ${
              activeTab === "budget" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Budget Variance ({budget.length})
          </button>
        </div>

        {/* Active Tab View */}
        {activeTab === "cues" ? (
          <EventCuesTable
            cues={cues}
            activeCueNumber={activeCue?.cueNumber}
            onTakeLive={handleTakeLive}
            onWrapLive={handleWrapLive}
          />
        ) : activeTab === "roster" ? (
          <EventRosterTable roster={roster} onCheckIn={handleCheckIn} />
        ) : activeTab === "vendors" ? (
          <EventVendorsTable vendors={vendors} onAdvanceVendor={handleAdvanceVendor} />
        ) : (
          <EventBudgetTable budget={budget} totalActual={totalActual} />
        )}
      </div>
    </MeshShell>
  );
}
