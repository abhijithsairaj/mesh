"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MeshStore } from "@/lib/mesh-store";
import { OperatorStore, defaultBaseOperators } from "@/lib/operator-store";
import { Machine } from "@/types/mesh";
import { ItemRequestCategory, MachineFault, TerminalOperator } from "@/types/mesh-terminal";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { KioskFaultModal } from "./kiosk-fault-modal";
import { KioskRequestModal } from "./kiosk-request-modal";
import { KioskZplModal } from "./kiosk-zpl-modal";
import { KioskScannerModal } from "./kiosk-scanner-modal";
import {
  AlertTriangle,
  PackagePlus,
  Printer,
  Scan,
  ShieldAlert,
  Cpu,
  Layers,
  MessageSquare,
} from "lucide-react";

export function KioskActionBar() {
  const pathname = usePathname();
  const [machines, setMachines] = useState<Machine[]>([]);
  const [currentOp, setCurrentOp] = useState<TerminalOperator>(defaultBaseOperators[3]);
  const [activeModal, setActiveModal] = useState<"fault" | "request" | "zpl" | "scanner" | null>(null);

  const isShopfloorRoute =
    pathname.startsWith("/production") ||
    pathname.startsWith("/orders") ||
    pathname.startsWith("/operations") ||
    pathname.startsWith("/quality") ||
    pathname.startsWith("/safety") ||
    pathname.startsWith("/store") ||
    pathname.startsWith("/maintenance") ||
    pathname.startsWith("/packaging") ||
    pathname.startsWith("/cleanroom");

  useEffect(() => {
    setMachines(MeshStore.getMachines());
    setCurrentOp(OperatorStore.getActiveOperator());

    const unsubMesh = MeshStore.subscribe(() => {
      setMachines(MeshStore.getMachines());
    });

    const unsubOp = OperatorStore.subscribe(() => {
      setCurrentOp(OperatorStore.getActiveOperator());
    });

    return () => {
      unsubMesh();
      unsubOp();
    };
  }, []);

  const handleFlagFault = (
    machineId: string,
    category: MachineFault["category"],
    severity: MachineFault["severity"],
    note: string
  ) => {
    const targetMachine = machines.find((m) => m.id === machineId);
    const code = targetMachine ? targetMachine.code : machineId;

    MeshStore.flagMachineFault(
      machineId,
      code,
      category,
      severity,
      note || "Emergency station halt logged via Kiosk bottom bar",
      currentOp ? `${currentOp.name} (${currentOp.badgeId})` : "Kiosk Operator"
    );
  };

  const handleCreateRequest = (
    category: ItemRequestCategory,
    itemName: string,
    qty: number,
    unit: string,
    urgency: "routine" | "urgent" | "emergency",
    runcardId?: string
  ) => {
    MeshStore.createItemRequest(
      category,
      itemName,
      qty,
      unit,
      currentOp ? `${currentOp.name} (${currentOp.badgeId})` : "Kiosk Operator",
      urgency,
      runcardId
    );
  };

  if (!isShopfloorRoute) return null;

  return (
    <>
      {/* Non-overlapping Sticky Shopfloor Dock */}
      <div className="shrink-0 z-20 w-full bg-card/90 backdrop-blur-md border-t border-border/70 px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3 text-xs">
        {/* Left Status Indicators */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <span className="font-bold text-foreground hidden sm:inline">Kiosk Active</span>
          </div>

          <div className="h-4 w-px bg-border hidden sm:block" />

          {/* Quick link to Team Chat */}
          <Link
            href="/chat"
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-primary/10 border border-primary/20 text-primary hover:bg-primary/20 transition-colors font-semibold"
            title="Open Team Chat"
          >
            <MessageSquare className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Team Chat</span>
          </Link>

          {/* Emergency Alert Badge */}
          {machines.some((m) => m.status === "maintenance" || m.status === "offline") && (
            <Badge variant="destructive" className="animate-pulse gap-1 text-[10px] hidden sm:flex">
              <ShieldAlert className="h-3 w-3" /> Station Halted
            </Badge>
          )}
        </div>

        {/* Right Action Trigger Buttons */}
        <div className="flex items-center gap-2">
          {/* Action 1: Flag Machine Fault */}
          <Button
            size="sm"
            variant="destructive"
            onClick={() => setActiveModal("fault")}
            className="h-8 gap-1.5 text-xs font-semibold shadow-xs active:scale-[0.97]"
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>Halt / Fault</span>
          </Button>

          {/* Action 2: Request Item */}
          <Button
            size="sm"
            variant="outline"
            onClick={() => setActiveModal("request")}
            className="h-8 gap-1.5 text-xs border-border/80 hover:bg-muted active:scale-[0.97]"
          >
            <PackagePlus className="h-3.5 w-3.5 text-primary" />
            <span className="hidden sm:inline">Request Item</span>
          </Button>

          {/* Action 3: ZPL UDI Label Generator */}
          <Button
            size="sm"
            variant="outline"
            onClick={() => setActiveModal("zpl")}
            className="h-8 gap-1.5 text-xs border-border/80 hover:bg-muted active:scale-[0.97]"
          >
            <Printer className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="hidden md:inline">Print ZPL</span>
          </Button>

          {/* Action 4: Hardware Barcode Scanner Simulation */}
          <Button
            size="sm"
            variant="outline"
            onClick={() => setActiveModal("scanner")}
            className="h-8 gap-1.5 text-xs border-border/80 hover:bg-muted active:scale-[0.97]"
          >
            <Scan className="h-3.5 w-3.5 text-primary" />
            <span className="hidden md:inline">Scan Tag</span>
          </Button>
        </div>
      </div>

      {/* Extracted Modular Modals */}
      <KioskFaultModal
        isOpen={activeModal === "fault"}
        machines={machines}
        onClose={() => setActiveModal(null)}
        onSubmitFault={handleFlagFault}
      />

      <KioskRequestModal
        isOpen={activeModal === "request"}
        onClose={() => setActiveModal(null)}
        onSubmitRequest={handleCreateRequest}
      />

      <KioskZplModal
        isOpen={activeModal === "zpl"}
        onClose={() => setActiveModal(null)}
      />

      <KioskScannerModal
        isOpen={activeModal === "scanner"}
        onClose={() => setActiveModal(null)}
      />
    </>
  );
}
