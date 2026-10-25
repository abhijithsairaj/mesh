"use client";

import { useState } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { initialECNRecords } from "@/lib/terminal-mock-data";
import { ECNRecord } from "@/types/mesh-terminal";
import { SyncEngine } from "@/lib/sync-engine";
import {
  GitPullRequest,
  CheckCircle2,
  Clock,
  Sparkles,
  ArrowRight,
  Plus,
  FileText,
  ShieldCheck,
} from "lucide-react";

export default function ECNPage() {
  const [ecns, setEcns] = useState<ECNRecord[]>(initialECNRecords);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Status advancement
  const handleAdvanceECN = async (ecnId: string) => {
    const nextStatus: Record<string, "review" | "approved" | "effective"> = {
      draft: "review",
      review: "approved",
      approved: "effective",
    };

    const updated = ecns.map((e) => {
      if (e.id === ecnId) {
        const next = nextStatus[e.status] || "effective";
        return {
          ...e,
          status: next,
          effectiveDate: next === "effective" ? new Date().toISOString().slice(0, 10) : e.effectiveDate,
        };
      }
      return e;
    });

    setEcns(updated);

    const target = ecns.find((e) => e.id === ecnId);
    await SyncEngine.enqueueOrPush("ecn_records", "update", { id: ecnId });
    setToastMessage(`ECN ${target?.ecnNumber} status advanced to ${nextStatus[target?.status || ""]?.toUpperCase()}.`);
    setTimeout(() => setToastMessage(null), 3000);
  };

  return (
    <MeshShell>
      <div className="space-y-8 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border/80">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <GitPullRequest className="h-5 w-5 text-primary" />
              <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
                Engineering Change Notice (ECN) Control
              </h1>
            </div>
            <p className="text-sm text-muted-foreground">
              Formal ISO 13485 design transfer revisions, CAD model change logs, and manufacturing process sign-offs.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="px-3 py-1 font-mono text-xs bg-muted/30">
              Active ECNs: {ecns.length}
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

        {/* High-Level ECN Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Total ECN Filings</span>
                <FileText className="h-4 w-4 text-primary" />
              </CardDescription>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-foreground pt-1">
                {ecns.length} Filings
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">Across implants & surgical tooling</p>
            </CardContent>
          </Card>

          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Approved & Effective</span>
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              </CardDescription>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-emerald-600 pt-1">
                {ecns.filter((e) => e.status === "approved" || e.status === "effective").length}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-emerald-600 font-medium">Released to CNC shopfloor</p>
            </CardContent>
          </Card>

          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Under QA Review</span>
                <Clock className="h-4 w-4 text-amber-600" />
              </CardDescription>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-amber-600 pt-1">
                {ecns.filter((e) => e.status === "review").length}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-amber-600 font-medium">Thread whirling tolerance review</p>
            </CardContent>
          </Card>

          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Regulatory Compliance</span>
                <ShieldCheck className="h-4 w-4 text-blue-600" />
              </CardDescription>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-blue-600 pt-1">
                ISO 13485
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">Clause 7.3.9 Control of Design Changes</p>
            </CardContent>
          </Card>
        </div>

        {/* ECN Ledger Table */}
        <Card className="bg-card/90 border-border/80 shadow-xs">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base font-bold">Design & Process Change Ledger</CardTitle>
              <CardDescription className="text-xs">
                Audited version transitions, clinical rationale, and manufacturing impact.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ECN #</TableHead>
                  <TableHead>Part Number / Title</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Revision Shift</TableHead>
                  <TableHead>Clinical / Process Rationale</TableHead>
                  <TableHead>Author</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ecns.map((e) => (
                  <TableRow key={e.id}>
                    <TableCell className="font-mono text-xs font-bold text-foreground">
                      {e.ecnNumber}
                    </TableCell>
                    <TableCell>
                      <div className="font-bold text-xs text-foreground">{e.title}</div>
                      <div className="text-[10px] text-primary font-mono">{e.partNumber}</div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs bg-muted/40 font-mono">
                        {e.category}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className="font-mono text-xs font-bold text-muted-foreground">
                        {e.currentRevision}
                      </span>{" "}
                      <span className="text-primary font-bold">→</span>{" "}
                      <span className="font-mono text-xs font-extrabold text-foreground">
                        {e.newRevision}
                      </span>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground max-w-xs">
                      {e.reasonForChange}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">{e.author}</TableCell>
                    <TableCell>
                      {e.status === "effective" && (
                        <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-emerald-500/30 text-xs">
                          Effective
                        </Badge>
                      )}
                      {e.status === "approved" && (
                        <Badge variant="outline" className="bg-blue-500/10 text-blue-600 border-blue-500/30 text-xs">
                          Approved
                        </Badge>
                      )}
                      {e.status === "review" && (
                        <Badge variant="outline" className="bg-amber-500/10 text-amber-600 border-amber-500/30 text-xs">
                          In Review
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {e.status !== "effective" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleAdvanceECN(e.id)}
                          className="text-xs gap-1"
                        >
                          <span>Sign-Off</span>
                          <ArrowRight className="h-3 w-3" />
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </MeshShell>
  );
}
