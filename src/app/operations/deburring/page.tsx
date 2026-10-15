"use client";

import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Scissors,
  CheckCircle2,
  Microscope,
  ShieldCheck,
  RotateCcw,
} from "lucide-react";

export default function DeburringBenchPage() {
  return (
    <MeshShell>
      <div className="space-y-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Scissors className="h-5 w-5 text-primary" />
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                Deburring Bench & Micro-Finishing
              </h1>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Microscope Inspection (20x), Edge Radiusing, Support Removal & Particulate Elimination.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="success" className="px-3 py-1 text-xs">
              Station D-01: Active
            </Badge>
          </div>
        </div>

        {/* Deburring Work Area */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="border-border md:col-span-2">
            <CardHeader className="pb-3 border-b border-border">
              <div className="flex justify-between items-center">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <Microscope className="h-4 w-4 text-primary" />
                  Active Job: Patient-Specific Cranial Mesh (RC-2026-001)
                </CardTitle>
                <Badge variant="outline">Titanium Gr 23</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 pt-4 text-xs">
              <div className="space-y-2">
                <div className="font-semibold text-[11px] uppercase text-muted-foreground">
                  Microscopic Finishing Inspection Criteria
                </div>
                <div className="space-y-2 p-3 bg-muted/40 rounded-lg">
                  <label className="flex items-center gap-2">
                    <input type="checkbox" defaultChecked className="rounded text-primary" />
                    <span>Perimeter rim edge break: R0.3mm minimum radius verified under 20x microscope</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" defaultChecked className="rounded text-primary" />
                    <span>Lattice node junctions: Zero loose micro-sintered particles or burrs</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" defaultChecked className="rounded text-primary" />
                    <span>Countersunk screw holes: Internal threads cleared of machining feather edges</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" defaultChecked className="rounded text-primary" />
                    <span>Media clean: Part blown down with clean dry nitrogen</span>
                  </label>
                </div>
              </div>

              <div className="flex justify-between items-center pt-2">
                <span className="text-muted-foreground">Technician: R. Selvam (Certified Micro-Deburrer)</span>
                <Button size="sm" className="gap-1 text-xs">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Sign-off & Pass to Cleaning Bath
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">Media & Tools in Use</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs">
              <div className="p-2 bg-muted/40 rounded">
                <span className="font-medium block">Ceramic Fiber Stones #1200</span>
                <span className="text-[10px] text-muted-foreground">For delicate lattice smoothing</span>
              </div>
              <div className="p-2 bg-muted/40 rounded">
                <span className="font-medium block">Micro Diamond Ball Burrs (Dia 0.8mm)</span>
                <span className="text-[10px] text-muted-foreground">For contour blend</span>
              </div>
              <div className="p-2 bg-muted/40 rounded">
                <span className="font-medium block">Olympus SZ61 Stereo Zoom Microscope</span>
                <span className="text-[10px] text-emerald-600 font-semibold">Magnification: 20x-45x</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </MeshShell>
  );
}
