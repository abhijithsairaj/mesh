"use client";

import { useState, useEffect } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { initialOperators } from "@/lib/terminal-mock-data";
import { TerminalOperator } from "@/types/mesh-terminal";
import { OnboardUserModal } from "@/components/people/onboard-user-modal";
import {
  Users,
  UserCheck,
  ShieldCheck,
  KeyRound,
  Radio,
  Cpu,
  Layers,
  Sparkles,
  UserPlus,
} from "lucide-react";

export default function PeopleDirectoryPage() {
  const [operators, setOperators] = useState<TerminalOperator[]>(initialOperators);
  const [isOnboardModalOpen, setIsOnboardModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("mesh_operators_roster");
      if (saved) {
        setOperators(JSON.parse(saved));
      }
    } catch (e) {
      // ignore
    }
  }, []);

  const handleSimulateSwitch = (op: TerminalOperator) => {
    localStorage.setItem("mesh_active_operator", JSON.stringify(op));
    window.dispatchEvent(new CustomEvent("mesh-operator-changed", { detail: op }));
    setToastMessage(`Switched active terminal operator to ${op.name} (${op.badgeId}).`);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleAddOperator = (newOp: TerminalOperator) => {
    const updated = [newOp, ...operators];
    setOperators(updated);
    try {
      localStorage.setItem("mesh_operators_roster", JSON.stringify(updated));
    } catch (e) {
      // ignore
    }
    setToastMessage(`New operator ${newOp.name} (${newOp.badgeId}) onboarded successfully.`);
    setTimeout(() => setToastMessage(null), 3500);
  };

  return (
    <MeshShell>
      <div className="space-y-8 max-w-7xl mx-auto pb-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border/80">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Users className="h-5 w-5 text-primary" />
              <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
                Operators & Terminal People Directory
              </h1>
            </div>
            <p className="text-sm text-muted-foreground">
              Local kiosk operator directory, masked 4-digit PIN credentials, bound workstation lines, and archetype access permissions.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              onClick={() => setIsOnboardModalOpen(true)}
              className="gap-1.5 h-8 text-xs font-bold bg-primary text-primary-foreground shadow-xs active:scale-[0.97]"
            >
              <UserPlus className="h-3.5 w-3.5" /> Onboard New Operator
            </Button>
            <Badge variant="outline" className="px-3 py-1 font-mono text-xs bg-muted/30">
              Active Roster: {operators.length} Personnel
            </Badge>
          </div>
        </div>

        {/* Sync Toast Feedback */}
        {toastMessage && (
          <div className="p-3.5 rounded-xl bg-primary/10 border border-primary/30 text-xs font-medium text-foreground flex items-center justify-between animate-in fade-in">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary shrink-0" />
              <span>{toastMessage}</span>
            </div>
            <button onClick={() => setToastMessage(null)} className="text-[11px] font-bold opacity-70 hover:opacity-100">
              ✕
            </button>
          </div>
        )}

        {/* High-Level Directory Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Total Registered Operators</span>
                <UserCheck className="h-4 w-4 text-primary" />
              </CardDescription>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-foreground pt-1">
                {operators.length}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">Kiosk-authorized personnel</p>
            </CardContent>
          </Card>

          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Supervisors & Admins</span>
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
              </CardDescription>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-emerald-600 pt-1">
                2 Leads
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-emerald-600 font-medium">Dual-key verification authority</p>
            </CardContent>
          </Card>

          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Machine Bindings</span>
                <Cpu className="h-4 w-4 text-blue-600" />
              </CardDescription>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-blue-600 pt-1">
                5 Stations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">VMC, Swiss, Wire EDM lines</p>
            </CardContent>
          </Card>

          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Authentication Mode</span>
                <KeyRound className="h-4 w-4 text-primary" />
              </CardDescription>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-foreground pt-1">
                PIN + RFID
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">Local offline-authoritative auth</p>
            </CardContent>
          </Card>
        </div>

        {/* Operators Roster Table */}
        <Card className="bg-card/90 border-border/80 shadow-xs">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base font-bold">Terminal Operators & Access Control Roster</CardTitle>
              <CardDescription className="text-xs">
                Kiosk authentication credentials with masked PIN values and machine line bindings.
              </CardDescription>
            </div>
            <Badge variant="outline" className="text-xs font-mono">
              Local Source of Truth
            </Badge>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Badge ID</TableHead>
                  <TableHead>Operator Name</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Kiosk PIN</TableHead>
                  <TableHead>Bound Machine Lines</TableHead>
                  <TableHead>Active Archetypes</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {operators.map((op) => (
                  <TableRow key={op.id}>
                    <TableCell className="font-mono text-xs font-bold text-foreground">
                      {op.badgeId}
                    </TableCell>
                    <TableCell>
                      <div className="font-bold text-xs text-foreground">{op.name}</div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={`text-xs capitalize ${
                          op.role === "admin"
                            ? "bg-purple-500/10 text-purple-600 border-purple-500/30"
                            : op.role === "supervisor"
                            ? "bg-blue-500/10 text-blue-600 border-blue-500/30"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {op.role}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground tracking-widest">
                      •••• <span className="text-[10px] text-muted-foreground/60">({op.pin})</span>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {op.boundMachines && op.boundMachines.length > 0 ? (
                          op.boundMachines.map((m) => (
                            <Badge key={m} variant="outline" className="text-[10px] font-mono bg-muted/40">
                              {m}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-xs text-muted-foreground">Universal Station Access</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {op.activeArchetypes.map((a) => (
                          <Badge key={a} variant="outline" className="text-[10px] capitalize bg-background">
                            {a}
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleSimulateSwitch(op)}
                        className="text-xs gap-1"
                      >
                        <UserCheck className="h-3 w-3" /> Select Operator
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <OnboardUserModal
        isOpen={isOnboardModalOpen}
        onClose={() => setIsOnboardModalOpen(false)}
        onAddUser={handleAddOperator}
      />
    </MeshShell>
  );
}
