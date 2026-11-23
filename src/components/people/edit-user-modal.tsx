"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { TerminalOperator, TerminalRole, Archetype } from "@/types/mesh-terminal";
import { X, UserCheck, ShieldCheck, KeyRound, Cpu, Layers } from "lucide-react";

interface EditUserModalProps {
  isOpen: boolean;
  operator: TerminalOperator | null;
  onClose: () => void;
  onSave: (updated: TerminalOperator) => void;
}

export function EditUserModal({ isOpen, operator, onClose, onSave }: EditUserModalProps) {
  const [name, setName] = useState("");
  const [badgeId, setBadgeId] = useState("");
  const [pin, setPin] = useState("");
  const [role, setRole] = useState<TerminalRole>("operator");
  const [boundMachines, setBoundMachines] = useState<string[]>([]);
  const [activeArchetypes, setActiveArchetypes] = useState<Archetype[]>(["manufacturing"]);

  useEffect(() => {
    if (operator) {
      setName(operator.name);
      setBadgeId(operator.badgeId);
      setPin(operator.pin || "0000");
      setRole(operator.role);
      setBoundMachines(operator.boundMachines || []);
      setActiveArchetypes(operator.activeArchetypes || ["manufacturing"]);
    }
  }, [operator, isOpen]);

  if (!isOpen || !operator) return null;

  const availableMachines = [
    "VMC-5AX-01",
    "SWISS-01",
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

    const updated: TerminalOperator = {
      ...operator,
      name: name.trim(),
      badgeId: badgeId.trim(),
      pin: pin.trim().slice(0, 4) || "0000",
      role,
      boundMachines,
      activeArchetypes,
    };

    onSave(updated);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150 select-none">
      <div className="relative w-full max-w-lg bg-card border border-border/80 rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 border-b border-border/80 flex items-center justify-between bg-muted/30">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
              <UserCheck className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-foreground">Edit Personnel Clearance & Station Lines</h2>
              <p className="text-xs text-muted-foreground">{operator.badgeId} · {operator.name}</p>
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
        <form onSubmit={handleSubmit} className="p-4 space-y-4 overflow-y-auto flex-1 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs font-semibold">Operator Full Name</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Anand K."
                className="mt-1 h-8 text-xs"
                required
              />
            </div>
            <div>
              <Label className="text-xs font-semibold">Badge ID / Employee Number</Label>
              <Input
                value={badgeId}
                onChange={(e) => setBadgeId(e.target.value)}
                placeholder="e.g. EMP-042"
                className="mt-1 h-8 text-xs font-mono"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs font-semibold">Kiosk 4-Digit PIN</Label>
              <Input
                type="text"
                maxLength={4}
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
                placeholder="4 digits"
                className="mt-1 h-8 text-xs font-mono tracking-widest"
                required
              />
            </div>
            <div>
              <Label className="text-xs font-semibold">Clearance Role</Label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as TerminalRole)}
                className="mt-1 w-full h-8 rounded-md border border-input bg-background px-2.5 text-xs text-foreground focus:outline-hidden focus:ring-1 focus:ring-ring"
              >
                <option value="operator">Operator (Floor Kiosk)</option>
                <option value="supervisor">Supervisor (Dual-Key Auth)</option>
                <option value="admin">Administrator (Full Access)</option>
                <option value="maintenance">Maintenance Engineer</option>
              </select>
            </div>
          </div>

          {/* Bound Station Lines */}
          <div className="space-y-1.5 pt-1">
            <Label className="text-xs font-semibold flex items-center justify-between">
              <span>Bound Machine Fleet Lines</span>
              <span className="text-[10px] text-muted-foreground font-normal">
                {boundMachines.length} Selected
              </span>
            </Label>
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {availableMachines.map((mCode) => {
                const isSelected = boundMachines.includes(mCode);
                return (
                  <button
                    key={mCode}
                    type="button"
                    onClick={() => toggleMachine(mCode)}
                    className={`px-2 py-1 rounded-md text-[11px] font-mono transition-colors border ${
                      isSelected
                        ? "bg-primary text-primary-foreground border-primary font-bold shadow-2xs"
                        : "bg-muted/40 text-muted-foreground border-border/70 hover:bg-muted/70 hover:text-foreground"
                    }`}
                  >
                    {mCode}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Provisioned Archetypes */}
          <div className="space-y-1.5 pt-1">
            <Label className="text-xs font-semibold flex items-center justify-between">
              <span>Authorized Archetype Strands</span>
              <span className="text-[10px] text-muted-foreground font-normal">
                {activeArchetypes.length} Active
              </span>
            </Label>
            <div className="grid grid-cols-2 gap-1.5 pt-0.5">
              {availableArchetypes.map((arch) => {
                const isSelected = activeArchetypes.includes(arch.id);
                return (
                  <button
                    key={arch.id}
                    type="button"
                    onClick={() => toggleArchetype(arch.id)}
                    className={`p-2 rounded-lg text-left text-xs transition-colors border flex items-center justify-between ${
                      isSelected
                        ? "bg-primary/10 border-primary text-foreground font-semibold"
                        : "bg-background border-border/70 text-muted-foreground hover:bg-muted/40"
                    }`}
                  >
                    <span className="truncate text-[11px]">{arch.label}</span>
                    <span
                      className={`h-2 w-2 rounded-full shrink-0 ml-1 ${
                        isSelected ? "bg-primary" : "bg-muted-foreground/30"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Modal Footer */}
          <div className="pt-3 border-t border-border/80 flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              className="h-8 text-xs border-border/80"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              className="h-8 text-xs font-bold bg-primary text-primary-foreground"
            >
              Save Changes
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
