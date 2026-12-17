"use client";

import { useState } from "react";
import { X, CalendarClock, UserCheck, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { OperatorStore } from "@/lib/operator-store";
import { MeshStore } from "@/lib/mesh-store";
import { ShiftRosterAllocation } from "@/lib/supervisor-store";
import { TerminalOperator } from "@/types/mesh-terminal";

interface AllocateRosterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAllocate: (
    operatorId: string,
    stationId: string,
    shift: ShiftRosterAllocation["shift"]
  ) => void;
}

export function AllocateRosterModal({
  isOpen,
  onClose,
  onAllocate,
}: AllocateRosterModalProps) {
  const operators = OperatorStore.getOperators();
  const machines = MeshStore.getMachines();

  const [operatorId, setOperatorId] = useState(operators[0]?.id || "op-1");
  const [stationId, setStationId] = useState(machines[0]?.id || "m-05");
  const [shift, setShift] = useState<ShiftRosterAllocation["shift"]>(
    "Shift 1 (07:00 - 15:30)"
  );

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAllocate(operatorId, stationId, shift);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in">
      <div className="bg-card border border-border/90 rounded-2xl p-6 max-w-md w-full shadow-xl space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-border/80">
          <div className="flex items-center gap-2 text-primary">
            <CalendarClock className="h-5 w-5" />
            <h3 className="text-base font-bold text-foreground">Allocate Operator Shift & Station</h3>
          </div>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground text-sm font-bold"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="text-xs text-muted-foreground">
          Assign certified operator to machinery work center. Station binding is dynamically updated on the operator&apos;s machine panel.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
              Select Operator
            </label>
            <select
              value={operatorId}
              onChange={(e) => setOperatorId(e.target.value)}
              className="w-full h-9 px-2 rounded-lg border border-border/80 bg-background text-xs text-foreground"
            >
              {operators.map((op: TerminalOperator) => (
                <option key={op.id} value={op.id}>
                  {op.name} ({op.badgeId}) — {op.role.toUpperCase()}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
              Target Machine Work Center
            </label>
            <select
              value={stationId}
              onChange={(e) => setStationId(e.target.value)}
              className="w-full h-9 px-2 rounded-lg border border-border/80 bg-background text-xs text-foreground"
            >
              {machines.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.code} — {m.name} ({m.status.toUpperCase()})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
              Shift Timing
            </label>
            <select
              value={shift}
              onChange={(e) => setShift(e.target.value as any)}
              className="w-full h-9 px-2 rounded-lg border border-border/80 bg-background text-xs text-foreground"
            >
              <option value="Shift 1 (07:00 - 15:30)">Shift 1 (07:00 - 15:30)</option>
              <option value="Shift 2 (15:30 - 00:00)">Shift 2 (15:30 - 00:00)</option>
              <option value="Shift 3 (00:00 - 07:00)">Shift 3 (00:00 - 07:00)</option>
            </select>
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
            <Button type="submit" size="sm" className="text-xs font-semibold shadow-xs">
              Confirm Station Binding
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
