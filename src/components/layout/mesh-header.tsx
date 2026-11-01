"use client";

import { useState, useEffect } from "react";
import { TerminalOperator } from "@/types/mesh-terminal";
import { initialOperators } from "@/lib/terminal-mock-data";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Scan,
  UserCheck,
  Clock,
  ShieldCheck,
  Lock,
} from "lucide-react";

export function MeshHeader() {
  const [operator, setOperator] = useState<TerminalOperator>(initialOperators[0]);
  const [searchBarcode, setSearchBarcode] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("mesh_active_operator");
      if (saved) {
        setOperator(JSON.parse(saved));
      }
    } catch (e) {
      // ignore
    }

    const handler = (e: any) => {
      if (e.detail) setOperator(e.detail);
    };

    window.addEventListener("mesh-operator-changed", handler);
    return () => window.removeEventListener("mesh-operator-changed", handler);
  }, []);

  const handleLockKiosk = () => {
    window.dispatchEvent(new Event("mesh-lock-kiosk"));
  };

  return (
    <header className="h-16 border-b border-border/80 bg-card/60 backdrop-blur-md px-8 flex items-center justify-between sticky top-0 z-30 transition-colors select-none">
      {/* Search & Barcode Quick Scan */}
      <div className="flex items-center gap-3 w-96">
        <div className="relative w-full">
          <Scan className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            value={searchBarcode}
            onChange={(e) => setSearchBarcode(e.target.value)}
            placeholder="Scan Runcard / Material Lot / Tool Barcode..."
            className="pl-9 text-xs h-9 bg-background/90 border-border/80 rounded-lg focus-visible:ring-1"
          />
        </div>
      </div>

      {/* Middle Status Indicators */}
      <div className="hidden lg:flex items-center gap-6 text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-primary" />
          <span className="font-medium text-foreground">Shift 1 (07:00 – 15:30)</span>
        </div>
        <div className="h-4 w-px bg-border/80" />
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          <span className="font-medium text-foreground">ISO 13485:2016 Compliant</span>
        </div>
        <div className="h-4 w-px bg-border/80" />
        <Badge variant="outline" className="text-xs bg-background/70 px-2.5 py-0.5 rounded-full font-medium">
          Unit 1: Implants & CNC
        </Badge>
      </div>

      {/* Active Kiosk Operator Context & Fast PIN Lock */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2.5 bg-muted/40 px-3 py-1.5 rounded-xl border border-border/80 text-xs shadow-2xs">
          <div className="h-7 w-7 rounded-lg bg-primary text-primary-foreground flex items-center justify-center font-bold text-xs shrink-0">
            <UserCheck className="h-3.5 w-3.5" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-foreground text-xs leading-none">
                {operator.name}
              </span>
              <Badge
                variant="outline"
                className={`text-[9px] uppercase font-mono px-1 py-0 leading-tight ${
                  operator.role === "admin"
                    ? "bg-purple-500/10 text-purple-600 border-purple-500/30 font-bold"
                    : operator.role === "supervisor"
                    ? "bg-blue-500/10 text-blue-600 border-blue-500/30 font-bold"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {operator.role}
              </Badge>
            </div>
            <span className="text-[10px] text-muted-foreground font-mono mt-0.5">
              Badge: {operator.badgeId}
            </span>
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={handleLockKiosk}
          className="h-9 px-2.5 text-xs gap-1.5 border-border/80 hover:bg-muted/70 text-muted-foreground hover:text-foreground"
          title="Lock Kiosk or Switch Operator (PIN)"
        >
          <Lock className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Switch User</span>
        </Button>
      </div>
    </header>
  );
}
