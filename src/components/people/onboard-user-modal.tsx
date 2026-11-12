"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { TerminalOperator, TerminalRole, Archetype } from "@/types/mesh-terminal";
import { X, UserPlus, ShieldCheck, Cpu } from "lucide-react";

interface OnboardUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddUser: (operator: TerminalOperator) => void;
}

export function OnboardUserModal({ isOpen, onClose, onAddUser }: OnboardUserModalProps) {
  const [name, setName] = useState("");
  const [badgeId, setBadgeId] = useState("");
  const [pin, setPin] = useState("1234");
  const [role, setRole] = useState<TerminalRole>("operator");
  const [boundMachines, setBoundMachines] = useState<string[]>(["VMC-5AX-01"]);
  const [activeArchetypes, setActiveArchetypes] = useState<Archetype[]>([
    "manufacturing",
    "services",
  ]);

  if (!isOpen) return null;

  const availableMachines = [
    "VMC-5AX-01",
    "STAR-SWISS-01",
    "WEDM-01",
    "SEDM-01",
    "LATHE-GD02",
    "CLEANROOM-PKG",
  ];

  const availableArchetypes: { id: Archetype; label: string }[] = [
    { id: "manufacturing", label: "Manufacturing (Core MES)" },
    { id: "services", label: "Professional Services & Billing" },
    { id: "healthcare", label: "Healthcare & Clinical PSI" },
    { id: "events", label: "Events & Live Production" },
    { id: "apparel", label: "Apparel & Technical Garments" },
    { id: "hospitality", label: "Hospitality & Kiosk POS" },
  ];

  const toggleMachine = (code: string) => {
    if (boundMachines.includes(code)) {
      setBoundMachines(boundMachines.filter((m) => m !== code));
    } else {
      setBoundMachines([...boundMachines, code]);
    }
  };

  const toggleArchetype = (arch: Archetype) => {
    if (activeArchetypes.includes(arch)) {
      if (activeArchetypes.length <= 1) return;
      setActiveArchetypes(activeArchetypes.filter((a) => a !== arch));
    } else {
      setActiveArchetypes([...activeArchetypes, arch]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newOp: TerminalOperator = {
      id: `op-${Date.now()}`,
      badgeId: badgeId.trim() || `EMP-${Math.floor(100 + Math.random() * 900)}`,
      name: name.trim(),
      pin: pin.trim().slice(0, 4) || "0000",
      role,
      boundMachines,
      activeArchetypes,
    };

    onAddUser(newOp);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
      <div className="relative w-full max-w-lg bg-card border border-border/80 rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 border-b border-border/80 flex items-center justify-between bg-muted/30">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
              <UserPlus className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-foreground">Onboard New Operator / User</h2>
              <p className="text-xs text-muted-foreground">Admin Provisioning & Kiosk Authentication</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="h-8 w-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Full Name</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Dr. Priya Nair"
                required
                className="h-8 text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Badge ID</Label>
              <Input
                value={badgeId}
                onChange={(e) => setBadgeId(e.target.value)}
                placeholder="e.g. EMP-005"
                required
                className="h-8 text-xs font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Kiosk Authentication PIN</Label>
              <Input
                type="password"
                maxLength={4}
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
                placeholder="4-digit PIN"
                required
                className="h-8 text-xs font-mono tracking-widest"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Terminal Access Role</Label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as TerminalRole)}
                className="w-full h-8 px-2.5 rounded-lg border border-border/80 bg-background text-xs"
              >
                <option value="operator">Operator (Floor Execution)</option>
                <option value="supervisor">Supervisor (Dual-Key Auth)</option>
                <option value="maintenance">Maintenance Technician</option>
                <option value="admin">Administrator (Full Access)</option>
              </select>
            </div>
          </div>

          {/* Bound Machine Stations */}
          <div className="space-y-1.5 pt-1 border-t border-border/60">
            <Label className="text-xs font-semibold flex items-center gap-1.5">
              <Cpu className="h-3.5 w-3.5 text-primary" /> Bound Station Lines (Kiosk Access)
            </Label>
            <div className="flex flex-wrap gap-1.5">
              {availableMachines.map((m) => {
                const isSelected = boundMachines.includes(m);
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => toggleMachine(m)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-medium transition-colors border ${
                      isSelected
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-muted/30 text-muted-foreground border-border/70 hover:bg-muted"
                    }`}
                  >
                    {m}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Archetype Permissions */}
          <div className="space-y-1.5 pt-1 border-t border-border/60">
            <Label className="text-xs font-semibold flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-primary" /> Provisioned Workspace Archetypes
            </Label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {availableArchetypes.map((arch) => {
                const isChecked = activeArchetypes.includes(arch.id);
                return (
                  <label
                    key={arch.id}
                    className={`flex items-center gap-2 p-2 rounded-xl border text-xs cursor-pointer transition-colors ${
                      isChecked
                        ? "bg-primary/5 border-primary/40 font-semibold text-foreground"
                        : "bg-muted/20 border-border/60 text-muted-foreground"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleArchetype(arch.id)}
                      className="h-3.5 w-3.5 rounded-sm accent-primary"
                    />
                    <span className="truncate">{arch.label}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex justify-end gap-2 pt-3 border-t border-border/60">
            <Button type="button" variant="outline" size="sm" onClick={onClose} className="h-8 text-xs">
              Cancel
            </Button>
            <Button type="submit" size="sm" className="h-8 text-xs font-bold gap-1 bg-primary text-primary-foreground">
              <UserPlus className="h-3.5 w-3.5" /> Onboard Operator
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
