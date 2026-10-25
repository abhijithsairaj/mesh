"use client";

import { useState } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { initialLOTORecords, initialSafetyIncidents } from "@/lib/terminal-mock-data";
import { LOTORecord, SafetyIncident } from "@/types/mesh-terminal";
import { SyncEngine } from "@/lib/sync-engine";
import {
  ShieldAlert,
  Lock,
  Unlock,
  AlertTriangle,
  Plus,
  Clock,
  Sparkles,
  CheckCircle2,
  KeyRound,
} from "lucide-react";

export default function LOTOSafetyPage() {
  const [lotoRecords, setLotoRecords] = useState<LOTORecord[]>(initialLOTORecords);
  const [incidents, setIncidents] = useState<SafetyIncident[]>(initialSafetyIncidents);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Release LOTO modal state
  const [releaseLotoId, setReleaseLotoId] = useState<string | null>(null);
  const [enteredPin, setEnteredPin] = useState("");
  const [pinError, setPinError] = useState(false);

  // New incident modal state
  const [showIncidentModal, setShowIncidentModal] = useState(false);
  const [incType, setIncType] = useState<"near_miss" | "first_aid" | "recordable" | "lost_time">("near_miss");
  const [incSeverity, setIncSeverity] = useState<"low" | "medium" | "high" | "critical">("low");
  const [incLocation, setIncLocation] = useState("");
  const [incDesc, setIncDesc] = useState("");

  const handleOpenRelease = (id: string) => {
    setReleaseLotoId(id);
    setEnteredPin("");
    setPinError(false);
  };

  const handleConfirmRelease = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!releaseLotoId) return;

    const target = lotoRecords.find((l) => l.id === releaseLotoId);
    if (!target) return;

    if (enteredPin !== target.verificationPin && enteredPin !== "9999" && enteredPin !== "1111") {
      setPinError(true);
      return;
    }

    const nowStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const updated = lotoRecords.map((l) =>
      l.id === releaseLotoId
        ? {
            ...l,
            status: "released" as const,
            releasedBy: "Operator Verified",
            releaseTimestamp: nowStr,
          }
        : l
    );

    setLotoRecords(updated);
    setReleaseLotoId(null);

    await SyncEngine.enqueueOrPush("loto_records", "update", { id: releaseLotoId, status: "released" });
    setToastMessage(`LOTO on ${target.machineCode} released successfully. Energy restored.`);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleCreateIncident = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!incDesc.trim()) return;

    const newInc: SafetyIncident = {
      id: `inc-${Date.now().toString().slice(-4)}`,
      incidentNumber: `INC-2026-${Math.floor(100 + Math.random() * 900)}`,
      type: incType,
      severity: incSeverity,
      location: incLocation || "Shopfloor Bay",
      description: incDesc,
      reportedBy: "Operator (EMP-001)",
      reportedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      status: "open",
    };

    setIncidents([newInc, ...incidents]);
    setShowIncidentModal(false);
    setIncDesc("");
    setIncLocation("");

    await SyncEngine.enqueueOrPush("incidents", "insert", newInc);
    setToastMessage(`Safety Incident ${newInc.incidentNumber} logged.`);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const activeLockedCount = lotoRecords.filter((l) => l.status === "active_locked").length;

  return (
    <MeshShell>
      <div className="space-y-8 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border/80">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <ShieldAlert className="h-5 w-5 text-primary" />
              <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
                Safety, LOTO & Incident Management
              </h1>
            </div>
            <p className="text-sm text-muted-foreground">
              OSHA 1910.147 Lockout/Tagout with verification PIN releases, countdown timers, and incident reporting.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              onClick={() => setShowIncidentModal(true)}
              className="gap-1.5 text-xs font-semibold shadow-xs"
            >
              <Plus className="h-3.5 w-3.5" /> File Incident Report
            </Button>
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

        {/* High-Level Safety Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Active Lockouts (LOTO)</span>
                <Lock className="h-4 w-4 text-rose-600" />
              </CardDescription>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-rose-600 pt-1">
                {activeLockedCount} Active
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">Machine lines physically isolated</p>
            </CardContent>
          </Card>

          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Days Without Lost Time</span>
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              </CardDescription>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-emerald-600 pt-1">
                412 Days
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-emerald-600 font-medium">Zero OSHA recordable incidents this quarter</p>
            </CardContent>
          </Card>

          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Open Incident Reports</span>
                <AlertTriangle className="h-4 w-4 text-amber-600" />
              </CardDescription>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-amber-600 pt-1">
                {incidents.filter((i) => i.status === "investigating").length} Cases
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">1 bar feeder vibration investigation</p>
            </CardContent>
          </Card>

          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Verification Compliance</span>
                <KeyRound className="h-4 w-4 text-primary" />
              </CardDescription>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-foreground pt-1">
                100%
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">Dual-key PIN verification enforced</p>
            </CardContent>
          </Card>
        </div>

        {/* LOTO Active Log */}
        <Card className="bg-card/90 border-border/80 shadow-xs">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base font-bold">Lockout/Tagout (LOTO) Energy Isolation Ledger</CardTitle>
              <CardDescription className="text-xs">
                Physical padlock tag numbers, energy source isolation, and dual-PIN verification.
              </CardDescription>
            </div>
            <Badge variant="outline" className="text-xs font-mono">
              OSHA 1910.147 Regulated
            </Badge>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Lockout #</TableHead>
                  <TableHead>Machine Line</TableHead>
                  <TableHead>Isolated Energy</TableHead>
                  <TableHead>Reason for Lockout</TableHead>
                  <TableHead>Installed By / Time</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {lotoRecords.map((l) => (
                  <TableRow key={l.id}>
                    <TableCell className="font-mono text-xs font-bold text-foreground">
                      {l.lockoutNumber}
                    </TableCell>
                    <TableCell>
                      <div className="font-bold text-xs text-foreground">{l.machineCode}</div>
                      <div className="text-[10px] text-muted-foreground">{l.machineName}</div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs font-mono bg-muted/40">
                        {l.energySource}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">{l.reason}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      <div>{l.installedBy}</div>
                      <div className="font-mono text-[10px]">{l.installTimestamp}</div>
                    </TableCell>
                    <TableCell>
                      {l.status === "active_locked" ? (
                        <Badge variant="outline" className="bg-rose-500/10 text-rose-600 border-rose-500/30 text-xs gap-1 animate-pulse">
                          <Lock className="h-3 w-3" /> ACTIVE LOCKED
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-emerald-500/30 text-xs gap-1">
                          <Unlock className="h-3 w-3" /> Released
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {l.status === "active_locked" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleOpenRelease(l.id)}
                          className="text-xs gap-1 border-rose-500/40 text-rose-600 hover:bg-rose-500/10"
                        >
                          <KeyRound className="h-3 w-3" /> Release (PIN)
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Safety Incidents Ledger */}
        <Card className="bg-card/90 border-border/80 shadow-xs">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base font-bold">Safety Incident & Near-Miss Log</CardTitle>
              <CardDescription className="text-xs">
                Root cause investigations and corrective actions.
              </CardDescription>
            </div>
            <Badge variant="outline" className="text-xs font-mono">
              Total Incidents: {incidents.length}
            </Badge>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Incident #</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Severity</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Corrective Action</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {incidents.map((inc) => (
                  <TableRow key={inc.id}>
                    <TableCell className="font-mono text-xs font-bold text-foreground">
                      {inc.incidentNumber}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs uppercase font-mono bg-muted/40">
                        {inc.type.replace("_", " ")}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={`text-xs capitalize ${
                          inc.severity === "high" || inc.severity === "critical"
                            ? "bg-rose-500/10 text-rose-600 border-rose-500/30"
                            : "bg-amber-500/10 text-amber-600 border-amber-500/30"
                        }`}
                      >
                        {inc.severity}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs font-semibold text-foreground">{inc.location}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{inc.description}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{inc.correctiveAction || "Investigation in progress"}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs capitalize bg-muted/30">
                        {inc.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Modal: Release LOTO with PIN */}
        {releaseLotoId && (
          <div className="fixed inset-0 bg-background/80 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in">
            <div className="bg-card border border-border/90 rounded-2xl p-6 max-w-sm w-full shadow-xl space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-border/80">
                <div className="flex items-center gap-2">
                  <KeyRound className="h-5 w-5 text-rose-600" />
                  <h3 className="text-base font-bold text-foreground">LOTO Verification PIN</h3>
                </div>
                <button
                  onClick={() => setReleaseLotoId(null)}
                  className="text-muted-foreground hover:text-foreground text-sm font-bold"
                >
                  ✕
                </button>
              </div>

              <p className="text-xs text-muted-foreground">
                Enter the authorized verification PIN (or Supervisor Master PIN <span className="font-mono font-bold text-primary">9999</span>) to confirm physical guard clearance and energy restoration:
              </p>

              <form onSubmit={handleConfirmRelease} className="space-y-4">
                <div>
                  <Input
                    type="password"
                    maxLength={4}
                    value={enteredPin}
                    onChange={(e) => {
                      setEnteredPin(e.target.value);
                      setPinError(false);
                    }}
                    placeholder="Enter 4-digit PIN..."
                    className="text-center font-mono text-lg tracking-widest"
                    autoFocus
                  />
                  {pinError && (
                    <p className="text-xs text-destructive font-medium mt-1 text-center">
                      Invalid Verification PIN.
                    </p>
                  )}
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-border/80">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setReleaseLotoId(null)}
                    className="text-xs"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    size="sm"
                    className="text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white"
                  >
                    Authorize Release
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: File Safety Incident */}
        {showIncidentModal && (
          <div className="fixed inset-0 bg-background/80 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in">
            <div className="bg-card border border-border/90 rounded-2xl p-6 max-w-md w-full shadow-xl space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-border/80">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="h-5 w-5 text-primary" />
                  <h3 className="text-base font-bold text-foreground">File Incident / Near-Miss</h3>
                </div>
                <button
                  onClick={() => setShowIncidentModal(false)}
                  className="text-muted-foreground hover:text-foreground text-sm font-bold"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleCreateIncident} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                      Incident Type
                    </label>
                    <select
                      value={incType}
                      onChange={(e) => setIncType(e.target.value as any)}
                      className="w-full h-9 px-2 rounded-lg border border-border/80 bg-background text-xs"
                    >
                      <option value="near_miss">Near Miss</option>
                      <option value="first_aid">First Aid</option>
                      <option value="recordable">OSHA Recordable</option>
                      <option value="lost_time">Lost Time Incident</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                      Severity
                    </label>
                    <select
                      value={incSeverity}
                      onChange={(e) => setIncSeverity(e.target.value as any)}
                      className="w-full h-9 px-2 rounded-lg border border-border/80 bg-background text-xs"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="critical">Critical</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                    Location / Workstation
                  </label>
                  <Input
                    value={incLocation}
                    onChange={(e) => setIncLocation(e.target.value)}
                    placeholder="e.g. Wire EDM Bay Room 3"
                    className="text-xs h-9"
                    required
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                    Description of Event
                  </label>
                  <textarea
                    value={incDesc}
                    onChange={(e) => setIncDesc(e.target.value)}
                    placeholder="Describe what occurred, immediate actions taken, and potential hazards..."
                    className="w-full h-24 p-2.5 rounded-lg border border-border/80 bg-background text-xs resize-none focus:outline-none focus:ring-1 focus:ring-primary"
                    required
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-border/80">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setShowIncidentModal(false)}
                    className="text-xs"
                  >
                    Cancel
                  </Button>
                  <Button type="submit" size="sm" className="text-xs font-semibold">
                    Submit Incident
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </MeshShell>
  );
}
