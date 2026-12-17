"use client";

import { useState, useEffect } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LOTORecord, SafetyIncident } from "@/types/mesh-terminal";
import { SafetyStore } from "@/lib/safety-store";
import { LotoReleaseModal, FileIncidentModal, InitiateLotoModal } from "@/components/safety/safety-modals";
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
  const [lotoRecords, setLotoRecords] = useState<LOTORecord[]>([]);
  const [incidents, setIncidents] = useState<SafetyIncident[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modals state
  const [releaseLotoId, setReleaseLotoId] = useState<string | null>(null);
  const [showIncidentModal, setShowIncidentModal] = useState(false);
  const [showInitiateModal, setShowInitiateModal] = useState(false);

  useEffect(() => {
    setLotoRecords(SafetyStore.getLotoRecords());
    setIncidents(SafetyStore.getIncidents());

    const unsub = SafetyStore.subscribe(() => {
      setLotoRecords(SafetyStore.getLotoRecords());
      setIncidents(SafetyStore.getIncidents());
    });

    return () => unsub();
  }, []);

  const handleOpenRelease = (id: string) => {
    setReleaseLotoId(id);
  };

  const handleConfirmReleaseWithPin = (enteredPin: string): boolean => {
    if (!releaseLotoId) return false;

    const res = SafetyStore.releaseLoto(releaseLotoId, enteredPin, "Operator Verified");
    if (!res.success) {
      return false;
    }

    setReleaseLotoId(null);
    setToastMessage(`LOTO released successfully. Machine safety interlock cleared.`);
    setTimeout(() => setToastMessage(null), 3500);
    return true;
  };

  const handleInitiateLotoSubmit = (data: {
    machineId?: string;
    machineCode: string;
    machineName: string;
    reason: string;
    lockTagNumber: string;
    lockedBy: string;
    expectedClearanceHours: number;
    verificationPin: string;
  }) => {
    SafetyStore.initiateLoto(data);
    setToastMessage(`LOTO Isolation applied on ${data.machineCode}. Machine locked out.`);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleCreateIncidentSubmit = (data: {
    type: SafetyIncident["type"];
    severity: SafetyIncident["severity"];
    location: string;
    description: string;
  }) => {
    const newInc = SafetyStore.fileIncident({
      type: data.type,
      severity: data.severity,
      location: data.location,
      description: data.description,
      reportedBy: "Operator (EMP-001)",
    });

    setShowIncidentModal(false);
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
              variant="outline"
              onClick={() => setShowInitiateModal(true)}
              className="gap-1.5 text-xs font-semibold border-rose-500/30 text-rose-600 hover:bg-rose-500/10 active:scale-[0.97]"
            >
              <Lock className="h-3.5 w-3.5" /> Initiate LOTO Isolation
            </Button>
            <Button
              size="sm"
              onClick={() => setShowIncidentModal(true)}
              className="gap-1.5 text-xs font-semibold shadow-xs active:scale-[0.97]"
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
          <LotoReleaseModal
            record={lotoRecords.find((l) => l.id === releaseLotoId)!}
            isOpen={!!releaseLotoId}
            onClose={() => setReleaseLotoId(null)}
            onConfirm={handleConfirmReleaseWithPin}
          />
        )}

        {/* Modal: File Safety Incident */}
        {showIncidentModal && (
          <FileIncidentModal
            isOpen={showIncidentModal}
            onClose={() => setShowIncidentModal(false)}
            onSubmit={handleCreateIncidentSubmit}
          />
        )}

        {/* Modal: Initiate LOTO Isolation */}
        {showInitiateModal && (
          <InitiateLotoModal
            isOpen={showInitiateModal}
            onClose={() => setShowInitiateModal(false)}
            onSubmit={handleInitiateLotoSubmit}
          />
        )}
      </div>
    </MeshShell>
  );
}
