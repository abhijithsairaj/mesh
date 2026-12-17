"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCompanyProfile } from "@/lib/company-profile-store";
import { X, Printer, Copy, Check } from "lucide-react";

interface KioskZplModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function KioskZplModal({ isOpen, onClose }: KioskZplModalProps) {
  const companyProfile = useCompanyProfile();
  const [zplRuncardId, setZplRuncardId] = useState("RC-2026-001");
  const [zplLotNumber, setZplLotNumber] = useState("LOT-TI-2026-092");
  const [copiedZpl, setCopiedZpl] = useState(false);
  const [isDispatched, setIsDispatched] = useState(false);

  if (!isOpen) return null;

  const generateZplCode = () => {
    const cleanCompany = companyProfile.companyName.toUpperCase().replace(/[^A-Z0-9\s]/g, "");
    return `^XA
^PW812
^LL1218
^FO50,50^A0N,40,40^FD${cleanCompany}^FS
^FO50,105^A0N,28,28^FDMEDICAL DEVICE LOT UDI BARCODE^FS
^FO50,150^GB712,3,3^FS
^FO50,180^A0N,32,32^FDRUNCARD: ${zplRuncardId}^FS
^FO50,225^A0N,26,26^FDLOT: ${zplLotNumber} | ASTM F136 Ti-6Al-4V ELI^FS
^FO50,270^A0N,24,24^FDPART: CRANIAL MESH 1.5MM | STERILE R1^FS
^FO50,330^BXN,10,200^FD+H${companyProfile.gs1Prefix}${zplRuncardId}1+$$3261128${zplLotNumber}^FS
^FO320,350^A0N,24,24^FD(01) 0${companyProfile.gs1Prefix}901287^FS
^FO320,385^A0N,24,24^FD(17) 291128^FS
^FO320,420^A0N,24,24^FD(10) ${zplLotNumber}^FS
^FO320,455^A0N,24,24^FD(21) ${zplRuncardId}-001^FS
^FO50,580^GB712,2,2^FS
^FO50,600^A0N,20,20^FD${companyProfile.qualityStandard.toUpperCase()} | FOR PROFESSIONAL SURGICAL USE ONLY^FS
^XZ`;
  };

  const handleCopyZpl = () => {
    navigator.clipboard.writeText(generateZplCode());
    setCopiedZpl(true);
    setTimeout(() => setCopiedZpl(false), 2000);
  };

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-3xl p-6 max-w-lg w-full shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between pb-2 border-b border-border/60">
          <div className="flex items-center gap-2 text-primary">
            <Printer className="h-5 w-5" />
            <h3 className="font-bold text-base text-foreground">Zebra ZPL-II UDI Label Generator</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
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
              <div className="font-extrabold text-xs tracking-wider">{companyProfile.companyName.toUpperCase()}</div>
              <div className="font-bold text-sm text-gray-900 mt-0.5">{zplRuncardId}</div>
              <div className="text-[10px] text-gray-700">LOT: {zplLotNumber} | ASTM F136 Ti-6Al-4V ELI</div>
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

        {isDispatched && (
          <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 text-xs font-semibold flex items-center gap-2 animate-in fade-in">
            <Check className="h-4 w-4 shrink-0" />
            <span>ZPL Print Job dispatched to Zebra ZT410 Thermal Printer.</span>
          </div>
        )}

        <div className="pt-2 flex items-center justify-end gap-2">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={isDispatched}
            onClick={() => {
              setIsDispatched(true);
              setTimeout(() => {
                setIsDispatched(false);
                onClose();
              }, 1200);
            }}
            className="font-semibold gap-1.5 active:scale-[0.97]"
          >
            {isDispatched ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Printer className="h-3.5 w-3.5" />}
            {isDispatched ? "Dispatched" : "Dispatch Print Job"}
          </Button>
        </div>
      </div>
    </div>
  );
}
