"use client";

import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sparkles,
  CheckCircle2,
  Gauge,
  Layers,
  RotateCcw,
} from "lucide-react";

export default function BuffingFinishingPage() {
  return (
    <MeshShell>
      <div className="space-y-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                Buffing, Polishing & Surface Treatment
              </h1>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Mirror Polishing, Surface Roughness (Ra) Profilometry, Glass Bead Blasting & Type II Titanium Anodizing.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="px-3 py-1 text-xs">
              Surface Profilometer: Mitutoyo Surftest SJ-210 Calibrated
            </Badge>
          </div>
        </div>

        {/* Surface Station Details */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="border-border md:col-span-2">
            <CardHeader className="pb-3 border-b border-border">
              <div className="flex justify-between items-center">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <Gauge className="h-4 w-4 text-primary" />
                  Active Job: Distal Radius Plate Ti (RC-2026-003)
                </CardTitle>
                <Badge variant="success">Ra: 0.18 µm (Target &lt; 0.4 µm)</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 pt-4 text-xs">
              <div className="grid grid-cols-3 gap-3 p-3 bg-muted/40 rounded-lg">
                <div>
                  <span className="text-muted-foreground block text-[10px] uppercase font-bold">Surface Spec</span>
                  <span className="font-semibold">Semi-Gloss Satin + Blue Anodize</span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-[10px] uppercase font-bold">Measured Ra</span>
                  <span className="font-bold text-emerald-600">0.18 µm (PASS)</span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-[10px] uppercase font-bold">Anodize Voltage</span>
                  <span className="font-semibold">24.5 V (Type II Blue)</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="font-semibold text-[11px] uppercase text-muted-foreground">
                  Finishing Inspection Gate
                </div>
                <label className="flex items-center gap-2 text-xs">
                  <input type="checkbox" defaultChecked className="rounded text-primary" />
                  <span>Uniform blue anodized passive layer without clouding or streaks</span>
                </label>
                <label className="flex items-center gap-2 text-xs">
                  <input type="checkbox" defaultChecked className="rounded text-primary" />
                  <span>Zero buffing compound or grease residue on screw countersinks</span>
                </label>
                <label className="flex items-center gap-2 text-xs">
                  <input type="checkbox" defaultChecked className="rounded text-primary" />
                  <span>Plate thickness verified post-polishing within drawing tolerance</span>
                </label>
              </div>

              <div className="flex justify-between items-center pt-2">
                <span className="text-muted-foreground">Polisher: T. Ramesh (Finishing Lead)</span>
                <Button size="sm" className="gap-1 text-xs">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Sign-off & Send to Laser Marking
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">Anodizing Color Matrix</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs">
              <div className="p-2 bg-muted/40 rounded flex justify-between items-center">
                <span>Gold / Yellow (18V)</span>
                <span className="text-muted-foreground">Dia 2.7mm Screws</span>
              </div>
              <div className="p-2 bg-muted/40 rounded flex justify-between items-center font-bold text-primary">
                <span>Blue (24.5V)</span>
                <span>Dia 3.5mm Plates/Screws</span>
              </div>
              <div className="p-2 bg-muted/40 rounded flex justify-between items-center">
                <span>Magenta / Violet (32V)</span>
                <span className="text-muted-foreground">Dia 4.5mm Screws</span>
              </div>
              <div className="p-2 bg-muted/40 rounded flex justify-between items-center">
                <span>Green (40V)</span>
                <span className="text-muted-foreground">Dia 5.0mm Cancellous</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </MeshShell>
  );
}
