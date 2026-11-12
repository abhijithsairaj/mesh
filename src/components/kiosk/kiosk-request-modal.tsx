"use client";

import { useState } from "react";
import { ItemRequestCategory } from "@/types/mesh-terminal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { X, CheckCircle2, PackagePlus } from "lucide-react";

interface KioskRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitRequest: (
    category: ItemRequestCategory,
    itemName: string,
    quantity: number,
    unit: string,
    urgency: "routine" | "urgent" | "emergency",
    runcardId?: string
  ) => void;
}

export function KioskRequestModal({
  isOpen,
  onClose,
  onSubmitRequest,
}: KioskRequestModalProps) {
  const [reqCategory, setReqCategory] = useState<ItemRequestCategory>("tool");
  const [reqItemName, setReqItemName] = useState("");
  const [reqQty, setReqQty] = useState(1);
  const [reqUnit, setReqUnit] = useState("inserts");
  const [reqUrgency, setReqUrgency] = useState<"routine" | "urgent" | "emergency">("urgent");
  const [reqRuncard, setReqRuncard] = useState("RC-2026-001");
  const [reqSuccess, setReqSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqItemName) return;

    onSubmitRequest(reqCategory, reqItemName, reqQty, reqUnit, reqUrgency, reqRuncard);
    setReqSuccess(true);
    setTimeout(() => {
      setReqSuccess(false);
      onClose();
      setReqItemName("");
    }, 1500);
  };

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between pb-2 border-b border-border/60">
          <div className="flex items-center gap-2 text-primary">
            <PackagePlus className="h-5 w-5" />
            <h3 className="font-bold text-base text-foreground">Shopfloor Item Request</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-7 w-7 rounded-full bg-muted/50 hover:bg-muted flex items-center justify-center text-muted-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {reqSuccess ? (
          <div className="py-8 text-center space-y-2">
            <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto" />
            <div className="font-bold text-sm text-foreground">Requisition Placed</div>
            <p className="text-xs text-muted-foreground">Queued in Central Store demand feed.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                  Requisition Category
                </label>
                <select
                  value={reqCategory}
                  onChange={(e) => {
                    const cat = e.target.value as ItemRequestCategory;
                    setReqCategory(cat);
                    if (cat === "tool") setReqUnit("inserts");
                    else if (cat === "material") setReqUnit("bars");
                    else setReqUnit("pcs");
                  }}
                  className="w-full bg-muted/40 border border-border rounded-xl p-2.5 text-xs text-foreground outline-none"
                >
                  <option value="tool">Tooling & Inserts</option>
                  <option value="material">Raw Material Stock</option>
                  <option value="stationary">Cleanroom Stationery</option>
                  <option value="damage">Replacement Spare</option>
                  <option value="admin">Supervisor Clearance</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                  Urgency
                </label>
                <select
                  value={reqUrgency}
                  onChange={(e) => setReqUrgency(e.target.value as any)}
                  className="w-full bg-muted/40 border border-border rounded-xl p-2.5 text-xs text-foreground outline-none"
                >
                  <option value="routine">Routine (Next Pull)</option>
                  <option value="urgent">Urgent (&lt; 15 mins)</option>
                  <option value="emergency">Emergency: Line Stopped</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                Item Description / Specification
              </label>
              <Input
                placeholder="e.g. Carbide Whirling Insert M2.0x0.4 / Dia 16mm Ti-Gr23 bar"
                value={reqItemName}
                onChange={(e) => setReqItemName(e.target.value)}
                className="text-xs h-9"
                required
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-[10px] font-semibold text-muted-foreground block mb-1">
                  Quantity
                </label>
                <Input
                  type="number"
                  min="1"
                  value={reqQty}
                  onChange={(e) => setReqQty(Number(e.target.value))}
                  className="text-xs h-8 font-mono"
                  required
                />
              </div>
              <div>
                <label className="text-[10px] font-semibold text-muted-foreground block mb-1">
                  Unit
                </label>
                <Input
                  value={reqUnit}
                  onChange={(e) => setReqUnit(e.target.value)}
                  className="text-xs h-8 font-mono"
                  required
                />
              </div>
              <div>
                <label className="text-[10px] font-semibold text-muted-foreground block mb-1">
                  Target Runcard
                </label>
                <Input
                  value={reqRuncard}
                  onChange={(e) => setReqRuncard(e.target.value)}
                  className="text-xs h-8 font-mono"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" size="sm" className="font-semibold active:scale-[0.97]">
                Submit Request
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
