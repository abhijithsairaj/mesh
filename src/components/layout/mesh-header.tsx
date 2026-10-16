"use client";

import { useState } from "react";
import { UserRole } from "@/types/mesh";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Scan,
  UserCheck,
  Clock,
  ShieldCheck,
  ChevronDown,
} from "lucide-react";

interface MeshHeaderProps {
  currentRole?: UserRole;
  onRoleChange?: (role: UserRole) => void;
}

const roleNames: Record<UserRole, string> = {
  admin: "Executive & Admin",
  designer: "Bio-CAD Designer",
  programmer: "CAM / CNC Programmer",
  store_keeper: "Raw Material & Tool Store",
  supervisor: "Shopfloor Supervisor",
  operator: "Machine Operator",
  deburrer: "Deburring Technician",
  cleaner: "Ultrasonic Cleaning Tech",
  buffer: "Buffing & Polishing Tech",
  laser_operator: "Laser Marking Tech",
  qc_inspector: "QC Lead Inspector",
  qa_manager: "QA & Regulatory Head",
  packer: "Cleanroom Packaging Tech",
  dispatcher: "Logistics & Dispatch",
  accountant: "Cost Accountant & ERP Bridge",
  hr_manager: "HR & Regulatory Training Lead",
};

export function MeshHeader({ currentRole = "admin", onRoleChange }: MeshHeaderProps) {
  const [role, setRole] = useState<UserRole>(currentRole);
  const [searchBarcode, setSearchBarcode] = useState("");

  const handleRoleSelect = (newRole: UserRole) => {
    setRole(newRole);
    if (onRoleChange) onRoleChange(newRole);
  };

  return (
    <header className="h-16 border-b border-border/80 bg-card/60 backdrop-blur-md px-8 flex items-center justify-between sticky top-0 z-30 transition-all">
      {/* Search & Barcode Quick Scan — Generous Width & Spacing */}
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

      {/* Middle Status Indicators — Spacious & Elevated */}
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

      {/* Persona Role Switcher */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2.5 bg-muted/50 hover:bg-muted/80 px-3 py-1.5 rounded-xl border border-border/80 text-xs transition-all shadow-2xs">
          <div className="h-7 w-7 rounded-lg bg-primary text-primary-foreground flex items-center justify-center font-bold text-xs shrink-0">
            <UserCheck className="h-3.5 w-3.5" />
          </div>
          <div className="flex flex-col">
            <span className="text-[9px] uppercase font-bold text-muted-foreground tracking-wider leading-none">Role Context</span>
            <select
              value={role}
              onChange={(e) => handleRoleSelect(e.target.value as UserRole)}
              className="bg-transparent text-xs font-semibold text-foreground outline-none cursor-pointer pr-1 mt-0.5"
            >
              {Object.entries(roleNames).map(([key, name]) => (
                <option key={key} value={key} className="bg-popover text-popover-foreground">
                  {name}
                </option>
              ))}
            </select>
          </div>
          <ChevronDown className="h-3.5 w-3.5 text-muted-foreground ml-1" />
        </div>
      </div>
    </header>
  );
}
