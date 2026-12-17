"use client";

import { useState, useEffect } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GcodePreviewModal } from "@/components/cam/gcode-preview-modal";
import { ReleaseCamModal } from "@/components/cam/release-cam-modal";
import { EngineeringStore, CamProgram } from "@/lib/engineering-store";
import {
  FileCode,
  Download,
  CheckCircle2,
  AlertCircle,
  Cpu,
  Layers,
  Settings,
  Plus,
  Eye,
  Sparkles,
} from "lucide-react";

export default function CamProgrammingPage() {
  const [programs, setPrograms] = useState<CamProgram[]>([]);
  const [selectedProgram, setSelectedProgram] = useState<CamProgram | null>(null);
  const [isReleaseOpen, setIsReleaseOpen] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    setPrograms(EngineeringStore.getCamPrograms());
    const unsub = EngineeringStore.subscribe(() => {
      setPrograms(EngineeringStore.getCamPrograms());
    });
    return unsub;
  }, []);

  const handleReleaseSubmit = (data: Omit<CamProgram, "id" | "updatedAt">) => {
    const created = EngineeringStore.addCamProgram(data);
    setFeedback(`CAM Program ${created.code} released successfully to DNC network!`);
    setTimeout(() => setFeedback(null), 3500);
  };

  return (
    <MeshShell>
      <div className="space-y-6 max-w-7xl mx-auto pb-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border/80">
          <div>
            <div className="flex items-center gap-2">
              <FileCode className="h-5 w-5 text-primary" />
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                CAM Toolpathing, Slicing & Setup Sheets
              </h1>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Multi-Axis VMC, Swiss Sliding Headstock, Wire EDM, Sinker EDM Sparking & Fiber Laser Marking Programs.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              onClick={() => setIsReleaseOpen(true)}
              className="gap-1.5 text-xs font-semibold shadow-xs active:scale-[0.97]"
            >
              <Plus className="h-3.5 w-3.5" /> Release New CNC Program
            </Button>
          </div>
        </div>

        {/* Feedback Alert */}
        {feedback && (
          <div className="p-3.5 rounded-xl bg-primary/10 border border-primary/30 text-xs text-foreground flex items-center justify-between animate-in fade-in">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary shrink-0" />
              <span>{feedback}</span>
            </div>
            <button onClick={() => setFeedback(null)} className="text-[11px] font-bold opacity-70">
              ✕
            </button>
          </div>
        )}

        {/* Machine CAM Program Library */}
        <Card className="shadow-2xs">
          <CardHeader className="pb-3 border-b border-border/60">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base font-bold text-foreground">
                  Released Machine Programs & Setup Sheets
                </CardTitle>
                <CardDescription className="text-xs">
                  Version-controlled G-code and ISO NC files with verified zero-datum coordinates.
                </CardDescription>
              </div>
              <Badge variant="outline" className="text-xs font-mono">
                {programs.length} Released Programs
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Program Code</TableHead>
                  <TableHead>Operation Name</TableHead>
                  <TableHead>Target Station</TableHead>
                  <TableHead>Linked Runcard</TableHead>
                  <TableHead>Est. Cycle Time</TableHead>
                  <TableHead>Revision</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {programs.map((prog) => (
                  <TableRow key={prog.id}>
                    <TableCell className="font-mono text-xs font-bold text-primary">
                      {prog.code}
                    </TableCell>
                    <TableCell>
                      <div className="text-xs font-medium">{prog.name}</div>
                      <div className="text-[10px] text-muted-foreground font-mono">{prog.gCodeFileName}</div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[10px]">
                        {prog.machineType}
                      </Badge>
                      <span className="block text-[10px] text-muted-foreground font-mono mt-0.5">
                        {prog.targetMachine}
                      </span>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {prog.runcardId}
                    </TableCell>
                    <TableCell className="font-mono text-xs font-bold text-foreground">
                      {prog.cycleTimeMin}m
                    </TableCell>
                    <TableCell className="text-xs font-mono">{prog.version}</TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={`text-[10px] ${
                          prog.status === "released"
                            ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30"
                            : "bg-amber-500/10 text-amber-600 border-amber-500/30"
                        }`}
                      >
                        {prog.status.toUpperCase()}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedProgram(prog)}
                        className="h-7 text-xs gap-1 active:scale-[0.97]"
                      >
                        <Eye className="h-3 w-3" /> Inspect G-Code
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Modal: G-Code Inspector & DNC Transfer */}
        {selectedProgram && (
          <GcodePreviewModal
            program={selectedProgram as any}
            isOpen={!!selectedProgram}
            onClose={() => setSelectedProgram(null)}
          />
        )}

        {/* Modal: Release New CAM Program */}
        <ReleaseCamModal
          isOpen={isReleaseOpen}
          onClose={() => setIsReleaseOpen(false)}
          onSubmit={handleReleaseSubmit}
        />
      </div>
    </MeshShell>
  );
}
