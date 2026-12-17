"use client";

import { useState } from "react";
import { KeyRound, ShieldAlert, X, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LOTORecord, SafetyIncident } from "@/types/mesh-terminal";
import { MeshStore } from "@/lib/mesh-store";

interface LotoReleaseModalProps {
  record: LOTORecord;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (enteredPin: string) => boolean;
}

export function LotoReleaseModal({
  record,
  isOpen,
  onClose,
  onConfirm,
}: LotoReleaseModalProps) {
  const [enteredPin, setEnteredPin] = useState("");
  const [pinError, setPinError] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const success = onConfirm(enteredPin);
    if (!success) {
      setPinError(true);
    }
  };

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in">
      <div className="bg-card border border-border/90 rounded-2xl p-6 max-w-sm w-full shadow-xl space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-border/80">
          <div className="flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-rose-600" />
            <h3 className="text-base font-bold text-foreground">LOTO Verification PIN</h3>
          </div>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground text-sm font-bold"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="text-xs text-muted-foreground">
          Enter the authorized 4-digit verification PIN issued by{" "}
          <span className="font-semibold text-foreground">{record.installedBy}</span> to confirm
          physical guard clearance and energy restoration:
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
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
              onClick={onClose}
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
  );
}

interface FileIncidentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (incident: {
    type: SafetyIncident["type"];
    severity: SafetyIncident["severity"];
    location: string;
    description: string;
  }) => void;
}

export function FileIncidentModal({
  isOpen,
  onClose,
  onSubmit,
}: FileIncidentModalProps) {
  const [incType, setIncType] = useState<SafetyIncident["type"]>("near_miss");
  const [incSeverity, setIncSeverity] = useState<SafetyIncident["severity"]>("low");
  const [incLocation, setIncLocation] = useState("");
  const [incDesc, setIncDesc] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!incDesc.trim()) return;
    onSubmit({
      type: incType,
      severity: incSeverity,
      location: incLocation || "Shopfloor Bay",
      description: incDesc,
    });
    setIncDesc("");
    setIncLocation("");
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in">
      <div className="bg-card border border-border/90 rounded-2xl p-6 max-w-md w-full shadow-xl space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-border/80">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-primary" />
            <h3 className="text-base font-bold text-foreground">File Incident / Near-Miss</h3>
          </div>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground text-sm font-bold"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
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
              onClick={onClose}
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
  );
}

interface InitiateLotoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: {
    machineId?: string;
    machineCode: string;
    machineName: string;
    reason: string;
    lockTagNumber: string;
    lockedBy: string;
    expectedClearanceHours: number;
    verificationPin: string;
  }) => void;
}

export function InitiateLotoModal({ isOpen, onClose, onSubmit }: InitiateLotoModalProps) {
  const machines = MeshStore.getMachines();
  const [selectedMachineId, setSelectedMachineId] = useState(machines[0]?.id || "m-05");
  const [reason, setReason] = useState("");
  const [lockTagNumber, setLockTagNumber] = useState(`TAG-2026-${Math.floor(100 + Math.random() * 900)}`);
  const [lockedBy, setLockedBy] = useState("Shift Safety Lead");
  const [clearanceHours, setClearanceHours] = useState(4);
  const [verificationPin, setVerificationPin] = useState(String(Math.floor(1000 + Math.random() * 9000)));

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) return;

    const targetMachine = machines.find((m) => m.id === selectedMachineId);
    onSubmit({
      machineId: selectedMachineId,
      machineCode: targetMachine ? targetMachine.code : "M-GENERIC",
      machineName: targetMachine ? targetMachine.name : "Station Line",
      reason,
      lockTagNumber,
      lockedBy,
      expectedClearanceHours: Number(clearanceHours) || 4,
      verificationPin,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in">
      <div className="bg-card border border-border/90 rounded-2xl p-6 max-w-md w-full shadow-xl space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-border/80">
          <div className="flex items-center gap-2 text-rose-600">
            <Lock className="h-5 w-5" />
            <h3 className="text-base font-bold text-foreground">Initiate OSHA LOTO Isolation</h3>
          </div>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground text-sm font-bold"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="text-xs text-muted-foreground">
          Physically lockout machinery, disconnect prime energy sources, and apply lockout padlock with tamper-evident tag.
        </p>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
              Select Machine / Asset
            </label>
            <select
              value={selectedMachineId}
              onChange={(e) => setSelectedMachineId(e.target.value)}
              className="w-full h-9 px-2 rounded-lg border border-border/80 bg-background text-xs"
            >
              {machines.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.code} — {m.name} ({m.status.toUpperCase()})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                Padlock / Tag Number
              </label>
              <Input
                value={lockTagNumber}
                onChange={(e) => setLockTagNumber(e.target.value)}
                className="text-xs h-9 font-mono"
                required
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                Expected Downtime (Hours)
              </label>
              <Input
                type="number"
                min={1}
                max={48}
                value={clearanceHours}
                onChange={(e) => setClearanceHours(Number(e.target.value))}
                className="text-xs h-9"
                required
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
              Isolation Reason & Scope of Work
            </label>
            <Input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Spindle hydraulic coupling leak repair"
              className="text-xs h-9"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                Authorized Lockout By
              </label>
              <Input
                value={lockedBy}
                onChange={(e) => setLockedBy(e.target.value)}
                className="text-xs h-9"
                required
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                4-Digit Release PIN
              </label>
              <Input
                type="password"
                maxLength={4}
                value={verificationPin}
                onChange={(e) => setVerificationPin(e.target.value)}
                className="text-xs h-9 font-mono text-center tracking-widest font-bold"
                required
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-border/80">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              className="text-xs"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              className="text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white"
            >
              Apply Lockout & Interlock
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

