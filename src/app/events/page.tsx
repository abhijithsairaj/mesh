"use client";

import { useState, useEffect } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  initialRunOfShowCues,
  initialRosterEntries,
  initialVendorRouting,
  initialBudgetLines,
} from "@/lib/terminal-mock-data";
import { RunOfShowCue, RosterEntry, VendorRoutingRecord, BudgetLine } from "@/types/mesh-terminal";
import { SyncEngine } from "@/lib/sync-engine";
import {
  Calendar,
  Radio,
  Clock,
  Play,
  CheckCircle2,
  Users,
  Truck,
  DollarSign,
  TrendingUp,
  MapPin,
  Plus,
  ArrowRight,
  AlertCircle,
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

  // Live ticking clock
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

  // Advance Cue (TAKE LIVE / WRAP)
  const handleTakeLive = async (cueId: string) => {
    const updated = cues.map((c) => {
      if (c.id === cueId) return { ...c, status: "live" as const };
      if (c.status === "live") return { ...c, status: "done" as const };
      return c;
    });
    setCues(updated);

    const res = await SyncEngine.enqueueOrPush("run_of_show_cues", "update", { id: cueId, status: "live" });
    setToastMessage(`Cue transitioned to LIVE. (${res.message})`);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleWrapLive = async (cueId: string) => {
    const updated = cues.map((c) => (c.id === cueId ? { ...c, status: "done" as const } : c));
    setCues(updated);

    const res = await SyncEngine.enqueueOrPush("run_of_show_cues", "update", { id: cueId, status: "done" });
    setToastMessage(`Cue wrapped and logged as DONE. (${res.message})`);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Check-in Staff
  const handleCheckIn = async (staffId: string) => {
    const nowStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const updated = roster.map((r) =>
      r.id === staffId
        ? {
            ...r,
            status: "on_site" as const,
            checkInTimestamp: nowStr,
            geoStamp: "Main Terminal NFC Reader (Auto-Stamped)",
          }
        : r
    );
    setRoster(updated);

    await SyncEngine.enqueueOrPush("roster_entries", "update", { id: staffId, status: "on_site" });
    setToastMessage("Staff check-in recorded with geolocation timestamp.");
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Vendor Status Transition
  const handleAdvanceVendor = async (vendorId: string) => {
    const nextStates: Record<string, "en_route" | "checked_in" | "completed"> = {
      pending: "en_route",
      en_route: "checked_in",
      checked_in: "completed",
    };

    const updated = vendors.map((v) => {
      if (v.id === vendorId) {
        const next = nextStates[v.status] || "completed";
        return { ...v, status: next };
      }
      return v;
    });
    setVendors(updated);

    await SyncEngine.enqueueOrPush("vendor_routing_records", "update", { id: vendorId });
    setToastMessage("Vendor delivery status advanced.");
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Budget calculations
  const totalPlanned = budget.reduce((sum, b) => sum + b.plannedAmount, 0);
  const totalActual = budget.reduce((sum, b) => sum + b.actualAmount, 0);
  const budgetVariance = totalActual - totalPlanned;
  const onSiteCount = roster.filter((r) => r.status === "on_site").length;

  return (
    <MeshShell>
      <div className="space-y-8 max-w-7xl mx-auto">
        {/* ON AIR Live Header Banner */}
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-rose-950/40 via-card/90 to-card/80 border border-rose-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="relative flex h-3.5 w-3.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-rose-500"></span>
            </span>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs uppercase font-black tracking-widest text-rose-500 bg-rose-500/10 px-2 py-0.5 rounded-md">
                  ON AIR
                </span>
                <h1 className="text-xl sm:text-2xl font-black tracking-tight text-foreground">
                  Events & Live Production Command
                </h1>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                Main Stage Keynote & Clinical Symposium 2026 • Live cue advancement, geo roster & dock routing
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="font-mono text-xl sm:text-2xl font-black text-foreground tracking-wider">
                {liveClock || "09:14:22 AM"}
              </div>
              <span className="text-[10px] uppercase font-bold text-muted-foreground">
                Show Timer (IST)
              </span>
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

        {/* Live Cue Banner: Now Playing vs Next Up */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="bg-card/90 border-emerald-500/30 shadow-xs relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-emerald-500" />
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-black tracking-wider text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded">
                  Now Live • Cue {activeCue?.cueNumber} of {cues.length}
                </span>
                <Badge variant="outline" className="font-mono text-[10px]">
                  {activeCue?.scheduledAt} ({activeCue?.durationMinutes}m)
                </Badge>
              </div>
              <CardTitle className="text-lg font-extrabold text-foreground mt-1">
                {activeCue?.title}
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
                  className="gap-1.5 text-xs bg-amber-600 hover:bg-amber-700 text-white font-semibold"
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
                  className="gap-1.5 text-xs font-semibold"
                >
                  <Play className="h-3.5 w-3.5" /> Take Live
                </Button>
              )}
            </CardContent>
          </Card>
        </div>

        {/* High-Level Event Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Show Progress</span>
                <Clock className="h-4 w-4 text-primary" />
              </CardDescription>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-foreground pt-1">
                {cues.filter((c) => c.status === "done").length} / {cues.length} Cues
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">
                {Math.round((cues.filter((c) => c.status === "done").length / cues.length) * 100)}% show completed
              </p>
            </CardContent>
          </Card>

          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Staff On-Site</span>
                <Users className="h-4 w-4 text-emerald-600" />
              </CardDescription>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-emerald-600 pt-1">
                {onSiteCount} / {roster.length} Checked In
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-emerald-600 font-medium">All technical leads present</p>
            </CardContent>
          </Card>

          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Vendor Deliveries</span>
                <Truck className="h-4 w-4 text-blue-600" />
              </CardDescription>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-blue-600 pt-1">
                {vendors.filter((v) => v.status === "completed").length} / {vendors.length} Docks
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">AV & Catering on schedule</p>
            </CardContent>
          </Card>

          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Budget Variance</span>
                <DollarSign className="h-4 w-4 text-primary" />
              </CardDescription>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-foreground pt-1">
                {budgetVariance >= 0 ? `+₹${budgetVariance.toLocaleString()}` : `-₹${Math.abs(budgetVariance).toLocaleString()}`}
              </CardTitle>
            </CardHeader>
            <CardContent>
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
            className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-colors duration-100 ease-out ${
              activeTab === "cues"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Run of Show Cues ({cues.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("roster")}
            className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-colors duration-100 ease-out ${
              activeTab === "roster"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Crew Roster & Geo Check-In ({roster.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("vendors")}
            className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-colors duration-100 ease-out ${
              activeTab === "vendors"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Vendor Routing & Docks ({vendors.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("budget")}
            className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-colors duration-100 ease-out ${
              activeTab === "budget"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Budget & Variance ({budget.length})
          </button>
        </div>

        {/* Tab 1: Run of Show */}
        {activeTab === "cues" && (
          <Card className="bg-card/90 border-border/80 shadow-xs">
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base font-bold">Sequential Run of Show Cues</CardTitle>
                <CardDescription className="text-xs">
                  Stage direction timing, audio/lighting calls, and camera takeovers.
                </CardDescription>
              </div>
              <Badge variant="outline" className="font-mono text-xs">
                Cue {activeCue?.cueNumber} of {cues.length} Live
              </Badge>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-16">Cue #</TableHead>
                    <TableHead>Scheduled</TableHead>
                    <TableHead>Title & Description</TableHead>
                    <TableHead>Owner Role</TableHead>
                    <TableHead className="text-right">Dur.</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {cues.map((c) => (
                    <TableRow key={c.id}>
                      <TableCell className="font-mono font-bold text-xs">
                        #{c.cueNumber.toString().padStart(2, "0")}
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {c.scheduledAt}
                      </TableCell>
                      <TableCell>
                        <div className="font-bold text-xs text-foreground">{c.title}</div>
                        <div className="text-[11px] text-muted-foreground">{c.description}</div>
                        {c.notes && (
                          <div className="text-[10px] text-amber-600 font-medium mt-0.5">
                            Note: {c.notes}
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs bg-muted/30">
                          {c.ownerRole}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs">{c.durationMinutes}m</TableCell>
                      <TableCell>
                        {c.status === "live" && (
                          <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-emerald-500/30 text-xs animate-pulse">
                            ● LIVE NOW
                          </Badge>
                        )}
                        {c.status === "done" && (
                          <Badge variant="outline" className="bg-muted text-muted-foreground text-xs">
                            Done
                          </Badge>
                        )}
                        {c.status === "pending" && (
                          <Badge variant="outline" className="text-xs text-muted-foreground">
                            Queued
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        {c.status === "pending" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleTakeLive(c.id)}
                            className="text-xs gap-1"
                          >
                            <Play className="h-3 w-3" /> Take Live
                          </Button>
                        )}
                        {c.status === "live" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleWrapLive(c.id)}
                            className="text-xs gap-1 border-amber-500/50 text-amber-600 hover:bg-amber-500/10"
                          >
                            <CheckCircle2 className="h-3 w-3" /> Wrap
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}

        {/* Tab 2: Crew Roster */}
        {activeTab === "roster" && (
          <Card className="bg-card/90 border-border/80 shadow-xs">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold">Crew Roster & Geolocation Check-In</CardTitle>
              <CardDescription className="text-xs">
                Auditable presence tracking with GPS coordinates and RFID check-in timestamps.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Badge ID</TableHead>
                    <TableHead>Crew Member</TableHead>
                    <TableHead>Production Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Check-In Timestamp</TableHead>
                    <TableHead>Geo Location Stamp</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {roster.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="font-mono text-xs font-bold text-foreground">
                        {r.badgeId}
                      </TableCell>
                      <TableCell className="font-semibold text-xs text-foreground">{r.name}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{r.role}</TableCell>
                      <TableCell>
                        {r.status === "on_site" ? (
                          <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-emerald-500/30 text-xs">
                            On-Site
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-xs text-amber-600 border-amber-500/30 bg-amber-500/10">
                            Pending
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {r.checkInTimestamp || "---"}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {r.geoStamp ? (
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3 text-primary shrink-0" />
                            {r.geoStamp}
                          </span>
                        ) : (
                          "---"
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        {r.status === "pending" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleCheckIn(r.id)}
                            className="text-xs gap-1"
                          >
                            <MapPin className="h-3 w-3" /> Check In
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}

        {/* Tab 3: Vendor Routing */}
        {activeTab === "vendors" && (
          <Card className="bg-card/90 border-border/80 shadow-xs">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold">Vendor Routing & Loading Bay Dispatch</CardTitle>
              <CardDescription className="text-xs">
                Logistics staging, delivery windows, and security dock ingress.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Vendor Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Delivery Window</TableHead>
                    <TableHead>Dock Assignment</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Transition</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {vendors.map((v) => (
                    <TableRow key={v.id}>
                      <TableCell className="font-bold text-xs text-foreground">{v.vendorName}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs bg-muted/40 font-mono">
                          {v.itemCategory}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">{v.deliveryWindow}</TableCell>
                      <TableCell className="text-xs font-semibold text-foreground">{v.dockNumber}</TableCell>
                      <TableCell className="text-xs font-mono text-muted-foreground">{v.contactPhone}</TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={`text-xs capitalize ${
                            v.status === "completed"
                              ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30"
                              : v.status === "en_route"
                              ? "bg-blue-500/10 text-blue-600 border-blue-500/30"
                              : "bg-amber-500/10 text-amber-600 border-amber-500/30"
                          }`}
                        >
                          {v.status.replace("_", " ")}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {v.status !== "completed" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleAdvanceVendor(v.id)}
                            className="text-xs gap-1"
                          >
                            <span>Advance</span>
                            <ArrowRight className="h-3 w-3" />
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}

        {/* Tab 4: Budget */}
        {activeTab === "budget" && (
          <Card className="bg-card/90 border-border/80 shadow-xs">
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base font-bold">Event Budget & Variance Tracker</CardTitle>
                <CardDescription className="text-xs">
                  Planned line item estimates vs actual invoices.
                </CardDescription>
              </div>
              <Badge variant="outline" className="text-xs font-mono">
                Total Spend: ₹{totalActual.toLocaleString()}
              </Badge>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Category</TableHead>
                    <TableHead>Line Description</TableHead>
                    <TableHead className="text-right">Planned (₹)</TableHead>
                    <TableHead className="text-right">Actual (₹)</TableHead>
                    <TableHead className="text-right">Variance</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {budget.map((b) => {
                    const diff = b.actualAmount - b.plannedAmount;
                    return (
                      <TableRow key={b.id}>
                        <TableCell>
                          <Badge variant="outline" className="text-xs bg-muted/40 font-mono">
                            {b.category}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-semibold text-xs text-foreground">{b.description}</TableCell>
                        <TableCell className="text-right font-mono text-xs text-muted-foreground">
                          ₹{b.plannedAmount.toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs font-bold text-foreground">
                          ₹{b.actualAmount.toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs font-bold">
                          {diff > 0 ? (
                            <span className="text-rose-600">+₹{diff.toLocaleString()}</span>
                          ) : (
                            <span className="text-emerald-600">-₹{Math.abs(diff).toLocaleString()}</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {diff > 0 ? (
                            <Badge variant="outline" className="bg-rose-500/10 text-rose-600 border-rose-500/30 text-[10px]">
                              Over Target
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-emerald-500/30 text-[10px]">
                              On Target
                            </Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </div>
    </MeshShell>
  );
}
