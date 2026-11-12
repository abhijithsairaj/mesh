"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CMTStage, CostingEntry, SampleRequest, CreatorRequest } from "@/types/mesh-terminal";
import { CheckCircle2 } from "lucide-react";

export function ApparelCMTTable({
  cmtStages,
  onAdvanceCMT,
}: {
  cmtStages: CMTStage[];
  onAdvanceCMT: (id: string) => void;
}) {
  return (
    <Card className="bg-card/90 border-border/80 shadow-xs">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-bold">Cut-Make-Trim (CMT) Production Pipeline</CardTitle>
        <CardDescription className="text-xs">
          Line operations tracking from fabric spread & cutting to sewing assembly and final trimming.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Style / Lot</TableHead>
              <TableHead>Stage</TableHead>
              <TableHead className="text-right">Target</TableHead>
              <TableHead className="text-right">Completed</TableHead>
              <TableHead className="text-right">Scrap</TableHead>
              <TableHead>Operator</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {cmtStages.map((s) => (
              <TableRow key={s.id}>
                <TableCell>
                  <div className="font-bold text-xs text-foreground">{s.techPackStyleId}</div>
                  <div className="text-[10px] font-mono text-muted-foreground">{s.batchLot}</div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className="text-xs font-mono capitalize bg-muted/30">
                    {s.stage}
                  </Badge>
                </TableCell>
                <TableCell className="text-right font-mono text-xs">{s.targetUnits} pcs</TableCell>
                <TableCell className="text-right font-mono text-xs font-bold text-foreground">
                  {s.completedUnits} pcs
                </TableCell>
                <TableCell className="text-right font-mono text-xs text-rose-600">
                  {s.scrapUnits} pcs
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">{s.operatorName}</TableCell>
                <TableCell>
                  {s.status === "completed" && (
                    <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-emerald-500/30 text-xs">
                      Completed
                    </Badge>
                  )}
                  {s.status === "in_progress" && (
                    <Badge variant="outline" className="bg-blue-500/10 text-blue-600 border-blue-500/30 text-xs">
                      In Progress
                    </Badge>
                  )}
                  {s.status === "queued" && (
                    <Badge variant="outline" className="text-xs text-muted-foreground">
                      Queued
                    </Badge>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  {s.status !== "completed" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onAdvanceCMT(s.id)}
                      className="text-xs gap-1 active:scale-[0.95]"
                    >
                      <CheckCircle2 className="h-3 w-3" /> Mark Complete
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

export function ApparelCostingTable({ costing }: { costing: CostingEntry[] }) {
  return (
    <Card className="bg-card/90 border-border/80 shadow-xs">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-bold">Garment Bill of Materials (BOM) & Margin Calculator</CardTitle>
        <CardDescription className="text-xs">
          Detailed breakdowns of raw fabric, trim components, CMT direct labor, and overhead markups.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Sheet ID</TableHead>
              <TableHead>Garment Style</TableHead>
              <TableHead className="text-right">Material (₹)</TableHead>
              <TableHead className="text-right">Labor (₹)</TableHead>
              <TableHead className="text-right">Overhead (₹)</TableHead>
              <TableHead className="text-right">Total Cost (₹)</TableHead>
              <TableHead className="text-right">Wholesale (₹)</TableHead>
              <TableHead className="text-right">Retail (₹)</TableHead>
              <TableHead className="text-right">Margin</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {costing.map((c) => (
              <TableRow key={c.id}>
                <TableCell className="font-mono text-xs font-bold text-foreground">{c.sheetId}</TableCell>
                <TableCell>
                  <div className="font-semibold text-xs text-foreground">{c.styleName}</div>
                  <div className="text-[10px] text-muted-foreground font-mono">{c.styleId}</div>
                </TableCell>
                <TableCell className="text-right font-mono text-xs text-muted-foreground">
                  ₹{c.materialCost}
                </TableCell>
                <TableCell className="text-right font-mono text-xs text-muted-foreground">
                  ₹{c.laborCost}
                </TableCell>
                <TableCell className="text-right font-mono text-xs text-muted-foreground">
                  ₹{c.overheadCost}
                </TableCell>
                <TableCell className="text-right font-mono text-xs font-bold text-foreground">
                  ₹{c.subtotal}
                </TableCell>
                <TableCell className="text-right font-mono text-xs font-bold text-blue-600">
                  ₹{c.wholesalePrice}
                </TableCell>
                <TableCell className="text-right font-mono text-xs font-extrabold text-emerald-600">
                  ₹{c.retailPrice}
                </TableCell>
                <TableCell className="text-right font-mono text-xs font-bold text-emerald-600">
                  {c.marginPercent}%
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

export function ApparelSamplesTable({
  samples,
  onUpdateSample,
}: {
  samples: SampleRequest[];
  onUpdateSample: (id: string, status: "approved" | "rejected") => void;
}) {
  return (
    <Card className="bg-card/90 border-border/80 shadow-xs">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-bold">Sample Workflow (Proto, Fit, Pre-Prod, TOP)</CardTitle>
        <CardDescription className="text-xs">
          Garment prototyping review gates with 14-day turnaround tracking.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Style ID</TableHead>
              <TableHead>Sample Gate</TableHead>
              <TableHead>Requested Date</TableHead>
              <TableHead>Due Date (+14d)</TableHead>
              <TableHead>Evaluator Notes</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {samples.map((s) => (
              <TableRow key={s.id}>
                <TableCell className="font-mono text-xs font-bold text-foreground">{s.styleId}</TableCell>
                <TableCell>
                  <Badge variant="outline" className="text-xs uppercase font-mono bg-muted/40">
                    {s.sampleType} Sample
                  </Badge>
                </TableCell>
                <TableCell className="font-mono text-xs text-muted-foreground">{s.requestedDate}</TableCell>
                <TableCell className="font-mono text-xs font-semibold text-foreground">{s.dueDate}</TableCell>
                <TableCell className="text-xs text-muted-foreground">{s.evaluatorNotes || "---"}</TableCell>
                <TableCell>
                  {s.status === "approved" && (
                    <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-emerald-500/30 text-xs">
                      Approved
                    </Badge>
                  )}
                  {s.status === "in_progress" && (
                    <Badge variant="outline" className="bg-blue-500/10 text-blue-600 border-blue-500/30 text-xs">
                      In Testing
                    </Badge>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  {s.status !== "approved" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onUpdateSample(s.id, "approved")}
                      className="text-xs gap-1 active:scale-[0.95]"
                    >
                      <CheckCircle2 className="h-3 w-3" /> Approve Sample
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

export function ApparelCreatorsTable({ creatorRequests }: { creatorRequests: CreatorRequest[] }) {
  return (
    <Card className="bg-card/90 border-border/80 shadow-xs">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-bold">Creator Design Portal Submissions</CardTitle>
        <CardDescription className="text-xs">
          Submissions from external industrial textile designers and medical wear labs.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Creator / Handle</TableHead>
              <TableHead>Concept Title</TableHead>
              <TableHead>Target Collection</TableHead>
              <TableHead>Submitted Date</TableHead>
              <TableHead>Technical Feedback</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {creatorRequests.map((cr) => (
              <TableRow key={cr.id}>
                <TableCell>
                  <div className="font-bold text-xs text-foreground">{cr.creatorName}</div>
                  <div className="text-[10px] text-primary font-mono">{cr.handle}</div>
                </TableCell>
                <TableCell className="font-semibold text-xs text-foreground">{cr.conceptTitle}</TableCell>
                <TableCell className="text-xs text-muted-foreground">{cr.targetCollection}</TableCell>
                <TableCell className="font-mono text-xs text-muted-foreground">{cr.submissionDate}</TableCell>
                <TableCell className="text-xs text-muted-foreground">{cr.feedback || "---"}</TableCell>
                <TableCell>
                  <Badge variant="outline" className="bg-blue-500/10 text-blue-600 border-blue-500/30 text-xs">
                    {cr.status.replace("_", " ").toUpperCase()}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
