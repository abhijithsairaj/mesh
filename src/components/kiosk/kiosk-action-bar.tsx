"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { MeshStore } from "@/lib/mesh-store";
import { Machine } from "@/types/mesh";
import { ItemRequestCategory, MachineFault } from "@/types/mesh-terminal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  AlertTriangle,
  PackagePlus,
  Printer,
  Scan,
  X,
  CheckCircle2,
  ShieldAlert,
  Cpu,
  Layers,
  Copy,
  Check,
  MessageSquare,
} from "lucide-react";

export function KioskActionBar() {
  const [machines, setMachines] = useState<Machine[]>([]);
  const [activeModal, setActiveModal] = useState<"fault" | "request" | "zpl" | "scanner" | null>(null);

  // Fault form state
  const [faultMachineId, setFaultMachineId] = useState("");
  const [faultCategory, setFaultCategory] = useState<MachineFault["category"]>("mechanical");
  const [faultSeverity, setFaultSeverity] = useState<MachineFault["severity"]>("critical_halt");
  const [faultNote, setFaultNote] = useState("");
  const [faultSuccess, setFaultSuccess] = useState(false);

  // Request form state
  const [reqCategory, setReqCategory] = useState<ItemRequestCategory>("tool");
  const [reqItemName, setReqItemName] = useState("");
  const [reqQty, setReqQty] = useState(1);
  const [reqUnit, setReqUnit] = useState("inserts");
  const [reqUrgency, setReqUrgency] = useState<"routine" | "urgent" | "emergency">("urgent");
  const [reqRuncard, setReqRuncard] = useState("RC-2026-001");
  const [reqSuccess, setReqSuccess] = useState(false);

  // ZPL Label Preview state
  const [zplRuncardId, setZplRuncardId] = useState("RC-2026-001");
  const [zplLotNumber, setZplLotNumber] = useState("LOT-TI-2026-092");
  const [copiedZpl, setCopiedZpl] = useState(false);

  // Barcode Scanner simulator state
  const [scannedCode, setScannedCode] = useState("");
  const [scanResult, setScanResult] = useState<string | null>(null);

  useEffect(() => {
    setMachines(MeshStore.getMachines());
    const unsub = MeshStore.subscribe(() => {
      setMachines(MeshStore.getMachines());
    });
    return unsub;
  }, []);

  const handleFlagFault = (e: React.FormEvent) => {
    e.preventDefault();
    if (!faultMachineId) return;

    const targetMachine = machines.find((m) => m.id === faultMachineId);
    const code = targetMachine ? targetMachine.code : faultMachineId;

    MeshStore.flagMachineFault(
      faultMachineId,
      code,
      faultCategory,
      faultSeverity,
      faultNote || "Emergency station halt logged via Kiosk bottom bar",
      "Kiosk Operator"
    );

    setFaultSuccess(true);
    setTimeout(() => {
      setFaultSuccess(false);
      setActiveModal(null);
      setFaultNote("");
    }, 1500);
  };

  const handleCreateRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqItemName) return;

    MeshStore.createItemRequest(
      reqCategory,
      reqItemName,
      reqQty,
      reqUnit,
      "Kiosk Operator",
      reqUrgency,
      reqRuncard
    );

    setReqSuccess(true);
    setTimeout(() => {
      setReqSuccess(false);
      setActiveModal(null);
      setReqItemName("");
    }, 1500);
  };

  const generateZplCode = () => {
    return `^XA
^FO50,50^A0N,36,36^FDJAYON SURGICAL SYSTEMS^FS
^FO50,95^A0N,28,28^FDIMPLANT: ${zplRuncardId}^FS
^FO50,130^A0N,22,22^FDLOT: ${zplLotNumber} | GR23 ELI^FS
^FO50,160^BY2,3,40^BCN,40,Y,N,N^FD${zplRuncardId}^FS
^FO340,70^BXN,4,200^FD+H9021${zplRuncardId}/$${zplLotNumber}^FS
^FO50,225^A0N,18,18^FDISO 13485:2016 | STERILE BARRIER R1^FS
^XZ`;
  };

  const handleCopyZpl = () => {
    navigator.clipboard.writeText(generateZplCode());
    setCopiedZpl(true);
    setTimeout(() => setCopiedZpl(false), 2000);
  };

  const handleScanSimulate = (code: string) => {
    setScannedCode(code);
    if (code.startsWith("RC-")) {
      setScanResult(`Validated Runcard [${code}]: Patient-Specific Cranial Mesh (Titanium Gr23). Dispatched to Station D-01.`);
    } else if (code.startsWith("LOT-")) {
      setScanResult(`Validated Raw Material Lot [${code}]: 16mm Round Bar Ti-6Al-4V ELI (Heat #HT-9821). Released from Quarantine.`);
    } else if (code.startsWith("TOOL-")) {
      setScanResult(`Validated Tool Assembly [${code}]: Whirling Insert Unit 2.0mm. Calibration Active.`);
    } else {
      setScanResult(`Scanned Barcode [${code}]: Recorded into device scan log.`);
    }
  };

  return (
    <>
      {/* Floating Kiosk Action Bar */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 p-1.5 bg-card/90 backdrop-blur-xl border border-border/70 rounded-full shadow-xl select-none animate-in fade-in slide-in-from-bottom-3 duration-200">
        <Button
          variant="destructive"
          size="sm"
          onClick={() => setActiveModal("fault")}
          className="h-9 px-3.5 rounded-full text-xs font-semibold gap-1.5 shadow-xs"
          title="Flag machine halt or maintenance defect"
        >
          <AlertTriangle className="h-3.5 w-3.5" />
          <span>Flag Fault</span>
        </Button>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => setActiveModal("request")}
          className="h-9 px-3.5 rounded-full text-xs font-medium gap-1.5 hover:bg-muted/80"
          title="Request material, tooling, or gauges"
        >
          <PackagePlus className="h-3.5 w-3.5 text-primary" />
          <span>Request Item</span>
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={() => setActiveModal("zpl")}
          className="h-9 px-3.5 rounded-full text-xs font-medium gap-1.5 hover:bg-muted/60"
          title="Generate Zebra ZPL UDI Label"
        >
          <Printer className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="hidden sm:inline">Print Label</span>
        </Button>

        <Link href="/chat">
          <Button
            variant="ghost"
            size="sm"
            className="h-9 px-3.5 rounded-full text-xs font-semibold gap-1.5 hover:bg-muted/80 text-foreground"
            title="Open Team Chat & Agent Actions"
          >
            <MessageSquare className="h-3.5 w-3.5 text-primary" />
            <span className="hidden md:inline">Team Chat</span>
          </Button>
        </Link>

        <div className="h-4 w-px bg-border/60 mx-0.5" />

        <Button
          variant="ghost"
          size="sm"
          onClick={() => setActiveModal("scanner")}
          className="h-9 px-3 rounded-full text-xs font-medium gap-1.5 hover:bg-muted/60 text-muted-foreground"
          title="Hardware Barcode Scanner"
        >
          <Scan className="h-3.5 w-3.5 text-primary" />
          <span className="hidden md:inline">Scanner</span>
        </Button>
      </div>

      {/* MODAL 1: Flag Machine Fault & Station Halt */}
      {activeModal === "fault" && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-2 border-b border-border/60">
              <div className="flex items-center gap-2 text-destructive">
                <ShieldAlert className="h-5 w-5" />
                <h3 className="font-bold text-base text-foreground">Flag Machine Fault & Line Halt</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="h-7 w-7 rounded-full bg-muted/50 hover:bg-muted flex items-center justify-center text-muted-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {faultSuccess ? (
              <div className="py-8 text-center space-y-2">
                <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto" />
                <div className="font-bold text-sm text-foreground">Machine Fault Registered</div>
                <p className="text-xs text-muted-foreground">Station halted & maintenance work order dispatched.</p>
              </div>
            ) : (
              <form onSubmit={handleFlagFault} className="space-y-3.5 text-xs">
                <div>
                  <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                    Select Target Machine
                  </label>
                  <select
                    value={faultMachineId}
                    onChange={(e) => setFaultMachineId(e.target.value)}
                    required
                    className="w-full bg-muted/40 border border-border rounded-xl p-2.5 text-xs text-foreground outline-none"
                  >
                    <option value="">-- Choose machine --</option>
                    {machines.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.code}: {m.name} ({m.status.toUpperCase()})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                      Fault Category
                    </label>
                    <select
                      value={faultCategory}
                      onChange={(e) => setFaultCategory(e.target.value as any)}
                      className="w-full bg-muted/40 border border-border rounded-xl p-2.5 text-xs text-foreground outline-none"
                    >
                      <option value="mechanical">Mechanical Binding</option>
                      <option value="electrical">Electrical / Drive Error</option>
                      <option value="coolant">Coolant / Brix Issue</option>
                      <option value="tool_breakage">Tool Tip Breakage</option>
                      <option value="safety_guard">Safety Interlock Trip</option>
                      <option value="hydraulic">Hydraulic Pressure</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                      Severity Level
                    </label>
                    <select
                      value={faultSeverity}
                      onChange={(e) => setFaultSeverity(e.target.value as any)}
                      className="w-full bg-muted/40 border border-border rounded-xl p-2.5 text-xs text-foreground outline-none font-semibold text-destructive"
                    >
                      <option value="critical_halt">CRITICAL: Immediate Halt</option>
                      <option value="major_slowdown">Major: Complete Pass Then Stop</option>
                      <option value="minor_warning">Minor Warning: Log Only</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                    Defect Observation & Operator Note
                  </label>
                  <Input
                    placeholder="e.g. Spindle chatter, insert chipped on pass 3, axis overload..."
                    value={faultNote}
                    onChange={(e) => setFaultNote(e.target.value)}
                    className="text-xs h-9"
                    required
                  />
                </div>

                <div className="pt-2 flex items-center justify-end gap-2">
                  <Button type="button" variant="outline" size="sm" onClick={() => setActiveModal(null)}>
                    Cancel
                  </Button>
                  <Button type="submit" variant="destructive" size="sm" className="font-semibold">
                    Submit & Halt Station
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* MODAL 2: Request Item Drawer */}
      {activeModal === "request" && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-2 border-b border-border/60">
              <div className="flex items-center gap-2 text-primary">
                <PackagePlus className="h-5 w-5" />
                <h3 className="font-bold text-base text-foreground">Shopfloor Item Request</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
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
              <form onSubmit={handleCreateRequest} className="space-y-3.5 text-xs">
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
                  <Button type="button" variant="outline" size="sm" onClick={() => setActiveModal(null)}>
                    Cancel
                  </Button>
                  <Button type="submit" size="sm" className="font-semibold">
                    Submit Request
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* MODAL 3: Zebra ZPL Label Preview & Generator */}
      {activeModal === "zpl" && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-3xl p-6 max-w-lg w-full shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-2 border-b border-border/60">
              <div className="flex items-center gap-2 text-primary">
                <Printer className="h-5 w-5" />
                <h3 className="font-bold text-base text-foreground">Zebra ZPL-II UDI Label Generator</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="h-7 w-7 rounded-full bg-muted/50 hover:bg-muted flex items-center justify-center text-muted-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="text-[10px] font-semibold text-muted-foreground block mb-1">
                  Runcard ID
                </label>
                <Input
                  value={zplRuncardId}
                  onChange={(e) => setZplRuncardId(e.target.value)}
                  className="text-xs h-8 font-mono"
                />
              </div>
              <div>
                <label className="text-[10px] font-semibold text-muted-foreground block mb-1">
                  Heat / Lot Number
                </label>
                <Input
                  value={zplLotNumber}
                  onChange={(e) => setZplLotNumber(e.target.value)}
                  className="text-xs h-8 font-mono"
                />
              </div>
            </div>

            {/* Visual Label Preview */}
            <div className="p-4 rounded-2xl bg-white text-black border-2 border-dashed border-gray-400 space-y-2 select-none shadow-inner">
              <div className="flex items-start justify-between border-b pb-1">
                <div>
                  <div className="font-extrabold text-xs tracking-wider">JAYON SURGICAL SYSTEMS</div>
                  <div className="font-bold text-sm text-gray-900 mt-0.5">{zplRuncardId}</div>
                  <div className="text-[10px] text-gray-700">LOT: {zplLotNumber} | Ti Gr23 ELI</div>
                </div>
                <div className="h-12 w-12 border border-black flex items-center justify-center font-mono text-[8px] p-1 text-center bg-gray-50">
                  GS1 DataMatrix
                </div>
              </div>
              <div className="flex items-center justify-between text-[9px] text-gray-600 font-mono">
                <span>ISO 13485:2016 Compliant</span>
                <span>STERILE BARRIER R1</span>
              </div>
            </div>

            {/* Raw ZPL Output Box */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                <span className="font-semibold">Raw ZPL-II Output:</span>
                <button
                  type="button"
                  onClick={handleCopyZpl}
                  className="flex items-center gap-1 text-primary hover:underline font-medium"
                >
                  {copiedZpl ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  <span>{copiedZpl ? "Copied" : "Copy ZPL"}</span>
                </button>
              </div>
              <pre className="p-2.5 rounded-xl bg-muted/60 text-muted-foreground font-mono text-[10px] overflow-x-auto max-h-24">
                {generateZplCode()}
              </pre>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setActiveModal(null)}>
                Close
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  alert(`ZPL Label sent to Zebra ZT410 Thermal Printer (192.168.1.185:9100) for batch ${zplRuncardId}`);
                  setActiveModal(null);
                }}
                className="font-semibold gap-1.5"
              >
                <Printer className="h-3.5 w-3.5" /> Dispatch Print Job
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: Barcode Scanner Simulator */}
      {activeModal === "scanner" && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-2 border-b border-border/60">
              <div className="flex items-center gap-2 text-primary">
                <Scan className="h-5 w-5" />
                <h3 className="font-bold text-base text-foreground">Barcode / 2D Scanner Station</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="h-7 w-7 rounded-full bg-muted/50 hover:bg-muted flex items-center justify-center text-muted-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-xs text-muted-foreground">
              Simulate hardware USB HID scan or tap preset sample tags to verify line clearance.
            </p>

            <div className="space-y-2">
              <label className="text-[11px] font-semibold text-muted-foreground block">
                Direct Barcode String Entry
              </label>
              <div className="flex gap-2">
                <Input
                  placeholder="Scan or type barcode string..."
                  value={scannedCode}
                  onChange={(e) => setScannedCode(e.target.value)}
                  className="text-xs h-9 font-mono"
                />
                <Button size="sm" onClick={() => handleScanSimulate(scannedCode)}>
                  Parse
                </Button>
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">
                Quick Scan Sample Tags
              </span>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => handleScanSimulate("RC-2026-001")}
                  className="p-2 rounded-xl border border-border bg-muted/30 hover:bg-muted/70 text-left font-mono text-[11px]"
                >
                  RC-2026-001 (PSI)
                </button>
                <button
                  type="button"
                  onClick={() => handleScanSimulate("LOT-TI-2026-092")}
                  className="p-2 rounded-xl border border-border bg-muted/30 hover:bg-muted/70 text-left font-mono text-[11px]"
                >
                  LOT-TI-2026-092
                </button>
                <button
                  type="button"
                  onClick={() => handleScanSimulate("TOOL-WHIRL-02")}
                  className="p-2 rounded-xl border border-border bg-muted/30 hover:bg-muted/70 text-left font-mono text-[11px]"
                >
                  TOOL-WHIRL-02
                </button>
                <button
                  type="button"
                  onClick={() => handleScanSimulate("CAL-MIC-004")}
                  className="p-2 rounded-xl border border-border bg-muted/30 hover:bg-muted/70 text-left font-mono text-[11px]"
                >
                  CAL-MIC-004
                </button>
              </div>
            </div>

            {scanResult && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4" /> Barcode Recognized
                </div>
                <p className="text-[11px] leading-relaxed">{scanResult}</p>
              </div>
            )}

            <div className="pt-2 flex justify-end">
              <Button variant="outline" size="sm" onClick={() => setActiveModal(null)}>
                Done
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
