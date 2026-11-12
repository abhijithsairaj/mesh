"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { StockItem, ShiftHandoff, ChecklistItem } from "@/types/mesh-terminal";
import { CheckCircle2 } from "lucide-react";

export function HospitalityInventoryTable({ stockItems }: { stockItems: StockItem[] }) {
  return (
    <Card className="bg-card/90 border-border/80 shadow-xs">
      <CardHeader className="pb-3 flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-base font-bold">Par Level Control & Stock Depletion</CardTitle>
          <CardDescription className="text-xs">
            Stock levels linked directly to POS sales orders and manual ingredient pulls.
          </CardDescription>
        </div>
        <Badge variant="outline" className="text-xs font-mono">
          {stockItems.length} Monitored Lines
        </Badge>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Code</TableHead>
              <TableHead>Item Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead className="text-right">Current Stock</TableHead>
              <TableHead className="text-right">Par Level</TableHead>
              <TableHead className="w-48">Stock vs Par Bar</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {stockItems.map((stk) => {
              const ratio = Math.min(100, Math.round((stk.currentQty / stk.parLevel) * 100));
              return (
                <TableRow key={stk.id}>
                  <TableCell className="font-mono text-xs font-bold text-foreground">{stk.code}</TableCell>
                  <TableCell className="font-semibold text-xs text-foreground">{stk.name}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{stk.category}</TableCell>
                  <TableCell className="text-right font-mono text-xs font-bold text-foreground">
                    {stk.currentQty} {stk.unit}
                  </TableCell>
                  <TableCell className="text-right font-mono text-xs text-muted-foreground">
                    {stk.parLevel} {stk.unit}
                  </TableCell>
                  <TableCell>
                    <div className="w-full bg-muted/60 h-2 rounded-full overflow-hidden">
                      <div
                        style={{ width: `${ratio}%` }}
                        className={`h-full rounded-full transition-all duration-200 ${
                          stk.status === "critical"
                            ? "bg-rose-500"
                            : stk.status === "low"
                            ? "bg-amber-500"
                            : "bg-emerald-500"
                        }`}
                      />
                    </div>
                  </TableCell>
                  <TableCell>
                    {stk.status === "ok" && (
                      <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-emerald-500/30 text-[10px]">
                        Adequate
                      </Badge>
                    )}
                    {stk.status === "low" && (
                      <Badge variant="outline" className="bg-amber-500/10 text-amber-600 border-amber-500/30 text-[10px]">
                        Below Par
                      </Badge>
                    )}
                    {stk.status === "critical" && (
                      <Badge variant="outline" className="bg-rose-500/10 text-rose-600 border-rose-500/30 text-[10px] animate-pulse">
                        Critical Low
                      </Badge>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

export function HospitalityHandoffTable({ handoffs }: { handoffs: ShiftHandoff[] }) {
  return (
    <Card className="bg-card/90 border-border/80 shadow-xs">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-bold">Operator Shift Handoff & Cash Variance</CardTitle>
        <CardDescription className="text-xs">
          Audited register cash drawer counts, notes from outgoing barista, and shift keys.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Shift</TableHead>
              <TableHead>Outgoing Operator</TableHead>
              <TableHead>Incoming Operator</TableHead>
              <TableHead className="text-right">Drawer Count (₹)</TableHead>
              <TableHead className="text-right">Expected (₹)</TableHead>
              <TableHead className="text-right">Cash Delta</TableHead>
              <TableHead>Handoff Notes</TableHead>
              <TableHead>Timestamp</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {handoffs.map((sh) => (
              <TableRow key={sh.id}>
                <TableCell>
                  <Badge variant="outline" className="text-xs font-mono bg-muted/40">
                    {sh.shiftKey} Shift
                  </Badge>
                </TableCell>
                <TableCell className="font-semibold text-xs text-foreground">{sh.outgoingOperator}</TableCell>
                <TableCell className="text-xs text-muted-foreground">{sh.incomingOperator}</TableCell>
                <TableCell className="text-right font-mono text-xs font-bold text-foreground">
                  ₹{sh.cashDrawerCount.toLocaleString()}
                </TableCell>
                <TableCell className="text-right font-mono text-xs text-muted-foreground">
                  ₹{sh.cashExpected.toLocaleString()}
                </TableCell>
                <TableCell className="text-right font-mono text-xs font-bold text-emerald-600">
                  +₹{sh.cashDelta}
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">{sh.notes}</TableCell>
                <TableCell className="font-mono text-xs text-muted-foreground">{sh.timestamp}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

export function HospitalityChecklistTable({
  checklists,
  onToggleChecklist,
}: {
  checklists: ChecklistItem[];
  onToggleChecklist: (id: string) => void;
}) {
  return (
    <Card className="bg-card/90 border-border/80 shadow-xs">
      <CardHeader className="pb-3 flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-base font-bold">Opening / Closing Sanitation & Safety Checklists</CardTitle>
          <CardDescription className="text-xs">
            Required checks stamped with operator initials and live time verification.
          </CardDescription>
        </div>
        <Badge variant="outline" className="text-xs font-mono">
          {checklists.filter((c) => c.isCompleted).length} / {checklists.length} Verified
        </Badge>
      </CardHeader>
      <CardContent>
        <div className="space-y-2.5">
          {checklists.map((chk) => (
            <div
              key={chk.id}
              onClick={() => onToggleChecklist(chk.id)}
              className="p-3 rounded-xl border border-border/70 bg-card hover:bg-muted/30 cursor-pointer flex items-center justify-between gap-3 transition-colors active:scale-[0.99]"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`h-5 w-5 rounded-md border flex items-center justify-center shrink-0 ${
                    chk.isCompleted
                      ? "bg-primary border-primary text-primary-foreground"
                      : "border-border/80"
                  }`}
                >
                  {chk.isCompleted && <CheckCircle2 className="h-4 w-4" />}
                </div>
                <div>
                  <div
                    className={`text-xs font-semibold ${
                      chk.isCompleted ? "line-through text-muted-foreground" : "text-foreground"
                    }`}
                  >
                    {chk.title}
                  </div>
                  <div className="text-[10px] text-muted-foreground flex items-center gap-2 mt-0.5">
                    <span className="uppercase font-mono font-bold text-primary">{chk.type}</span>
                    <span>•</span>
                    <span>Category: {chk.category}</span>
                  </div>
                </div>
              </div>

              <div className="text-right text-[11px] font-mono text-muted-foreground shrink-0">
                {chk.isCompleted ? (
                  <span className="text-emerald-600 font-semibold">
                    {chk.completedBy} at {chk.completedAt}
                  </span>
                ) : (
                  <span className="text-amber-600">Pending Check</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
