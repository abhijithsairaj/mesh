"use client";

import { useState } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GcodePreviewModal } from "@/components/cam/gcode-preview-modal";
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
} from "lucide-react";

interface CamProgram {
  id: string;
  code: string;
  name: string;
  machineType: string;
  targetMachine: string;
  runcardId: string;
  version: string;
  cycleTimeMin: number;
  zeroDatum: string;
  gCodeFileName: string;
  status: "released" | "in_review" | "obsolete";
  programmer: string;
  updatedAt: string;
}

const mockCamPrograms: CamProgram[] = [
  {
    id: "cam-01",
    code: "CAM-VMC5-CM-884",
    name: "5-Axis Contouring & Mesh Pocketing",
    machineType: "5-Axis VMC",
    targetMachine: "VMC-5AX-01",
    runcardId: "RC-2026-001",
    version: "Rev 2.1",
    cycleTimeMin: 42.5,
    zeroDatum: "G54: Top-Left Billet Corner (Z0 = Top Stock)",
    gCodeFileName: "cranial_mesh_vmc5_v2.nc",
    status: "released",
    programmer: "Vikram R. (CAM Lead)",
    updatedAt: "2026-10-12",
  },
  {
    id: "cam-02",
    code: "SWISS-STAR-SCR35",
    name: "3.5mm Cortical Bone Screw Whirling & Parting",
    machineType: "Sliding Headstock Swiss CNC",
    targetMachine: "SWISS-01",
    runcardId: "RC-2026-005",
    version: "Rev 3.0",
    cycleTimeMin: 1.45,
    zeroDatum: "Guide Bushing Face Z0 / Sub-spindle synchronized",
    gCodeFileName: "cortical_35x24_swiss.nc",
    status: "released",
    programmer: "K. Anand",
    updatedAt: "2026-10-14",
  },
  {
    id: "cam-03",
    code: "WEDM-CM-SLICE-01",
    name: "Wire EDM Contour Slicing & Support Cut",
    machineType: "Submerged Wire EDM",
    targetMachine: "WEDM-01",
    runcardId: "RC-2026-001",
    version: "Rev 1.0",
    cycleTimeMin: 18.0,
    zeroDatum: "G54: Center of Tooling Jig Bore",
    gCodeFileName: "wedm_cranial_slice.iso",
    status: "released",
    programmer: "M. Faisal",
    updatedAt: "2026-10-13",
  },
  {
    id: "cam-04",
    code: "SEDM-TORX-T15",
    name: "Die Sinker EDM Hexalobular T15 Cavity",
    machineType: "Sparking Sinker EDM",
    targetMachine: "SEDM-01",
    runcardId: "RC-2026-005",
    version: "Rev 1.2",
    cycleTimeMin: 3.2,
    zeroDatum: "Center of Screw Head Top Face",
    gCodeFileName: "spark_t15_socket.prg",
    status: "released",
    programmer: "M. Faisal",
    updatedAt: "2026-10-14",
  },
  {
    id: "cam-05",
    code: "LMARK-UDI-V2",
    name: "Fiber Laser Marking UDI & Serial Template",
    machineType: "Fiber Laser Marker",
    targetMachine: "LMARK-01",
    runcardId: "RC-2026-003",
    version: "Rev 2.0",
    cycleTimeMin: 0.35,
    zeroDatum: "Fixture Nest Locator Pin A",
    gCodeFileName: "udi_plate_template.ezd",
    status: "released",
    programmer: "Sneha Patel",
    updatedAt: "2026-10-14",
  },
];

export default function CamProgrammingPage() {
  const [programs] = useState<CamProgram[]>(mockCamPrograms);
  const [selectedProgram, setSelectedProgram] = useState<CamProgram | null>(null);

  return (
    <MeshShell>
      <div className="space-y-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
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
            <Button size="sm" className="gap-1.5 text-xs active:scale-[0.97]">
              <Plus className="h-3.5 w-3.5" /> Release New CNC Program
            </Button>
          </div>
        </div>

        {/* Machine CAM Program Library */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Released Machine Programs & Setup Sheets</CardTitle>
            <CardDescription className="text-xs">
              Version-controlled G-code and ISO NC files with verified zero-datum coordinates.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Program Code</TableHead>
                  <TableHead>Operation Name</TableHead>
                  <TableHead>Machine Type & Station</TableHead>
                  <TableHead>Zero Datum / Offset</TableHead>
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
                        Station: {prog.targetMachine}
                      </span>
                    </TableCell>
                    <TableCell className="text-xs font-mono text-muted-foreground max-w-xs truncate">
                      {prog.zeroDatum}
                    </TableCell>
                    <TableCell className="text-xs font-medium">
                      {prog.cycleTimeMin} min / pc
                    </TableCell>
                    <TableCell className="text-xs font-bold font-mono">
                      {prog.version}
                    </TableCell>
                    <TableCell>
                      <Badge variant="success" className="text-[10px]">
                        {prog.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          variant="outline"
                          size="xs"
                          onClick={() => setSelectedProgram(prog)}
                          className="gap-1 text-xs active:scale-[0.97]"
                        >
                          <Eye className="h-3 w-3" /> Inspect G-Code
                        </Button>
                        <Button
                          variant="ghost"
                          size="xs"
                          onClick={() => setSelectedProgram(prog)}
                          className="gap-1 text-xs active:scale-[0.97]"
                        >
                          <Download className="h-3.5 w-3.5" /> NC
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* ECN (Engineering Change Notice) Guidelines */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold flex items-center gap-1.5">
                <Settings className="h-4 w-4 text-primary" />
                Active Engineering Change Notices (ECN)
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs space-y-2">
              <div className="p-3 bg-muted/40 rounded-lg flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 mt-0.5 shrink-0" />
                <div>
                  <div className="font-semibold">ECN-2026-041: Cortical Screw Whirling Pitch Update</div>
                  <div className="text-muted-foreground text-[11px] mt-0.5">
                    Updated pitch clearance from 1.75mm to 1.76mm on Star Swiss CNC to enhance thread engagement in osteoporotic bone. Verified on First Article.
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold flex items-center gap-1.5">
                <AlertCircle className="h-4 w-4 text-amber-500" />
                Medical Device Machining Safeguards
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs space-y-2 text-muted-foreground">
              <p>
                <strong>Non-Chlorinated Coolant Only:</strong> Use only biocompatible synthetic cutting fluids (Brix 8–10%) to prevent stress corrosion cracking on Grade 23 Titanium.
              </p>
              <p>
                <strong>EDM Water Resistivity:</strong> De-ionized dielectric resistivity must maintain &gt; 12 MΩ·cm to avoid zinc deposition during wire EDM cutting.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* G-Code & WCS Setup Sheet Preview Modal */}
      {selectedProgram && (
        <GcodePreviewModal
          program={selectedProgram}
          isOpen={!!selectedProgram}
          onClose={() => setSelectedProgram(null)}
        />
      )}
    </MeshShell>
  );
}
