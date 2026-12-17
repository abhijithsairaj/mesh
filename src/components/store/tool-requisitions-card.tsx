"use client";

import { useState } from "react";
import { ItemRequest } from "@/types/mesh-terminal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  PackageCheck,
  Check,
  AlertTriangle,
  Clock,
  User,
  Cpu,
  Layers,
  X,
} from "lucide-react";

interface ToolRequisitionsCardProps {
  requests: ItemRequest[];
  onFulfill: (requestId: string, toolName: string, quantity: number) => void;
}

export function ToolRequisitionsCard({ requests, onFulfill }: ToolRequisitionsCardProps) {
  const [confirmingReq, setConfirmingReq] = useState<ItemRequest | null>(null);

  const pendingRequests = requests.filter(
    (r) => (r.category === "tooling" || r.category === "tool") && (r.status === "pending" || r.status === "in_pull")
  );

  if (pendingRequests.length === 0) return null;

  const handleConfirmFulfill = () => {
    if (!confirmingReq) return;
    onFulfill(confirmingReq.id, confirmingReq.itemName, confirmingReq.quantity || 1);
    setConfirmingReq(null);
  };

  return (
    <>
      <Card className="border-amber-500/40 bg-amber-500/5 shadow-sm">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold flex items-center gap-2 text-amber-700 dark:text-amber-400">
              <PackageCheck className="h-4 w-4" />
              Active Shopfloor Tooling & Insert Requisitions ({pendingRequests.length} Pending)
            </CardTitle>
            <Badge variant="warning" className="text-[10px]">
              Confirmation Required
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-2 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {pendingRequests.map((req) => (
              <div
                key={req.id}
                className="p-3 bg-card rounded-xl border border-border flex flex-col justify-between gap-2.5 shadow-2xs hover:border-amber-500/50 transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-foreground text-xs">{req.itemName}</span>
                    <Badge
                      variant={req.urgency === "urgent" || req.urgency === "emergency" ? "destructive" : "outline"}
                      className="text-[9px] uppercase font-mono tracking-wide"
                    >
                      {req.urgency}
                    </Badge>
                  </div>

                  <div className="text-[11px] text-muted-foreground grid grid-cols-2 gap-1.5 pt-1">
                    <div className="flex items-center gap-1">
                      <span className="text-muted-foreground">Qty:</span>
                      <strong className="text-foreground">{req.quantity} {req.unit}</strong>
                    </div>
                    <div className="flex items-center gap-1">
                      <User className="h-3 w-3 text-muted-foreground" />
                      <strong className="text-foreground">{req.requestedBy}</strong>
                    </div>
                    {req.stationCode && (
                      <div className="flex items-center gap-1 font-mono">
                        <Cpu className="h-3 w-3 text-muted-foreground" />
                        <span>{req.stationCode}</span>
                      </div>
                    )}
                    {req.runcardId && (
                      <div className="flex items-center gap-1 font-mono">
                        <Layers className="h-3 w-3 text-muted-foreground" />
                        <span>{req.runcardId}</span>
                      </div>
                    )}
                  </div>

                  {req.notes && (
                    <p className="text-[10px] text-amber-600 dark:text-amber-400 font-mono bg-amber-500/10 p-1.5 rounded-md mt-1 line-clamp-2">
                      {req.notes}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between pt-1 border-t border-border/60">
                  <span className="text-[10px] text-muted-foreground font-mono flex items-center gap-1">
                    <Clock className="h-2.5 w-2.5" /> {req.requestedAt}
                  </span>
                  <Button
                    size="xs"
                    onClick={() => setConfirmingReq(req)}
                    className="gap-1 text-xs shrink-0 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold active:scale-[0.97]"
                  >
                    <Check className="h-3 w-3" /> Issue Tool
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Confirmation Modal */}
      {confirmingReq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in select-none">
          <div className="relative w-full max-w-md bg-card border border-border rounded-2xl shadow-xl overflow-hidden p-5 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-border">
              <div className="flex items-center gap-2 text-emerald-600">
                <PackageCheck className="h-5 w-5" />
                <h3 className="font-bold text-sm text-foreground">Confirm Tool Store Checkout</h3>
              </div>
              <button
                onClick={() => setConfirmingReq(null)}
                className="h-7 w-7 rounded-full bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="text-xs space-y-2.5">
              <p className="text-muted-foreground">
                You are about to issue this tool from Tool Crib inventory to the machine shopfloor:
              </p>
              <div className="p-3 bg-muted/60 rounded-xl space-y-1.5 font-mono text-xs">
                <div><strong>Item:</strong> {confirmingReq.itemName}</div>
                <div><strong>Quantity:</strong> {confirmingReq.quantity} {confirmingReq.unit}</div>
                <div><strong>Station:</strong> {confirmingReq.stationCode || "General Station"}</div>
                {confirmingReq.runcardId && <div><strong>Runcard:</strong> {confirmingReq.runcardId}</div>}
                <div><strong>Requested By:</strong> {confirmingReq.requestedBy}</div>
              </div>
              <div className="p-2.5 bg-blue-500/10 border border-blue-500/20 rounded-xl text-[11px] text-blue-700 dark:text-blue-300">
                &bull; Inventory will be automatically decremented by {confirmingReq.quantity} {confirmingReq.unit}.<br />
                &bull; Requisition status will update to fulfilled across all panels.
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
              <Button variant="outline" size="sm" onClick={() => setConfirmingReq(null)} className="text-xs h-8">
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleConfirmFulfill}
                className="text-xs h-8 bg-emerald-600 hover:bg-emerald-700 text-white font-bold active:scale-[0.97]"
              >
                Confirm & Issue Tool
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
