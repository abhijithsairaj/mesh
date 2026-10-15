"use client";

import { useState } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Compass,
  FileCheck,
  CheckCircle2,
  Lock,
  Upload,
  User,
  Calendar,
  Layers,
  ArrowRight,
  ShieldCheck,
  Eye,
} from "lucide-react";

export default function BioDesignReviewPage() {
  const [isFrozen, setIsFrozen] = useState(false);
  const [leadDesignerApproved, setLeadDesignerApproved] = useState(true);
  const [consultantApproved, setConsultantApproved] = useState(false);

  const handleSignOff = () => {
    setConsultantApproved(true);
    setIsFrozen(true);
  };

  return (
    <MeshShell>
      <div className="space-y-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Compass className="h-5 w-5 text-primary" />
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                Bio-Design & CAD Engineering Review
              </h1>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Surge Case Ingestion, 3D Anatomical Reconstruction, Clinical Approvals & Design Freeze.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="gap-1.5 text-xs">
              <Upload className="h-3.5 w-3.5" /> Upload Revised .STL / .STEP
            </Button>
            <Button
              size="sm"
              disabled={isFrozen}
              onClick={handleSignOff}
              className={`gap-1.5 text-xs ${isFrozen ? "bg-emerald-600 text-white" : ""}`}
            >
              <Lock className="h-3.5 w-3.5" />
              {isFrozen ? "Design Frozen & Released to CAM" : "Approve & Freeze Design"}
            </Button>
          </div>
        </div>

        {/* Case Info Banner */}
        <Card className="border-border bg-card">
          <CardHeader className="pb-3">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Badge variant="default" className="text-xs">
                  Case ID: SURGE-REQ-9840
                </Badge>
                <span className="text-xs font-mono font-semibold text-muted-foreground">
                  Runcard: RC-2026-001
                </span>
                <Badge variant="warning" className="text-xs">
                  Emergency PSI
                </Badge>
              </div>
              <div className="text-xs text-muted-foreground flex items-center gap-4">
                <span>Hospital: <strong>AIIMS Neuro Center</strong></span>
                <span>Patient: <strong>Anita M. (Parietal Cranioplasty)</strong></span>
                <span>Target Surgery: <strong>Oct 24, 2026</strong></span>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* 3D Visualizer & Inspection Checklist */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Interactive 3D Model View Simulation */}
          <Card className="lg:col-span-2 border-border overflow-hidden flex flex-col">
            <CardHeader className="border-b border-border bg-muted/20 py-3">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-sm font-semibold flex items-center gap-2">
                    <Eye className="h-4 w-4 text-primary" />
                    3D Model Viewer — Cranial Mesh Ti-Gr23
                  </CardTitle>
                  <CardDescription className="text-xs">
                    File: <code>cranial_mesh_anita_m_v2.stl</code> (3.8 MB, 48,200 Triangles)
                  </CardDescription>
                </div>
                <Badge variant="outline" className="text-[10px]">
                  Mesh Resolution: 0.1mm
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="p-0 flex-1 relative bg-gradient-to-b from-slate-900 to-slate-950 flex flex-col items-center justify-center min-h-[380px] text-white">
              {/* Simulated 3D Surgical Mesh Wireframe SVG */}
              <div className="relative w-72 h-72 flex items-center justify-center">
                <svg
                  viewBox="0 0 200 200"
                  className="w-full h-full text-cyan-400 opacity-90 drop-shadow-[0_0_15px_rgba(6,182,212,0.4)] animate-pulse"
                >
                  {/* Skull Defect Outer Boundary */}
                  <path
                    d="M 40,70 Q 30,120 70,160 Q 130,170 160,130 Q 170,70 120,40 Q 70,30 40,70 Z"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                  />
                  {/* Lattice Mesh Ribs */}
                  <path
                    d="M 50,80 L 150,120 M 60,60 L 140,140 M 80,45 L 120,155 M 100,40 L 90,165"
                    stroke="#38bdf8"
                    strokeWidth="1.2"
                    strokeDasharray="4 2"
                  />
                  {/* Micro-porous Hexagonal Scaffold */}
                  <circle cx="85" cy="85" r="12" fill="none" stroke="#22d3ee" strokeWidth="1" />
                  <circle cx="115" cy="90" r="12" fill="none" stroke="#22d3ee" strokeWidth="1" />
                  <circle cx="100" cy="115" r="12" fill="none" stroke="#22d3ee" strokeWidth="1" />
                  <circle cx="75" cy="115" r="12" fill="none" stroke="#22d3ee" strokeWidth="1" />
                  <circle cx="130" cy="115" r="12" fill="none" stroke="#22d3ee" strokeWidth="1" />

                  {/* Fixation Screw Holes */}
                  <circle cx="50" cy="72" r="4" fill="#f43f5e" stroke="#fff" strokeWidth="1" />
                  <circle cx="65" cy="150" r="4" fill="#f43f5e" stroke="#fff" strokeWidth="1" />
                  <circle cx="150" cy="135" r="4" fill="#f43f5e" stroke="#fff" strokeWidth="1" />
                  <circle cx="155" cy="75" r="4" fill="#f43f5e" stroke="#fff" strokeWidth="1" />
                  <circle cx="110" cy="42" r="4" fill="#f43f5e" stroke="#fff" strokeWidth="1" />
                </svg>
              </div>

              {/* Viewport Overlay Controls */}
              <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-xs p-2 rounded-lg text-[10px] text-slate-300 space-y-0.5 border border-white/10">
                <div>Thickness: <strong>1.2mm Perimeter / 0.6mm Lattice</strong></div>
                <div>Volume: <strong>4.82 cm³ Titanium Ti-6Al-4V ELI</strong></div>
                <div>Fixation: <strong>5 x 1.5mm Self-Tapping Screws</strong></div>
              </div>

              <div className="absolute top-3 right-3 flex items-center gap-2">
                <Badge variant="outline" className="bg-black/60 text-cyan-400 border-cyan-400/40 text-[10px]">
                  Curvature Match: 99.4%
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Clinical Review & Sign-off Panel */}
          <div className="space-y-4">
            <Card className="border-border">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Surgeon Review Notes (from Surge)</CardTitle>
                <CardDescription className="text-xs">
                  Submitted by Dr. Anita (Chief of Neurosurgery)
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                <div className="p-3 bg-muted/40 rounded-lg text-foreground italic border-l-2 border-primary">
                  &ldquo;Left parietal decompressive defect. Ensure smooth temporal contouring with no sharp ridge near the temporalis muscle. Screw holes should maintain at least 4mm clearance from the coronal suture.&rdquo;
                </div>

                <div className="space-y-2">
                  <div className="font-semibold text-[11px] uppercase text-muted-foreground">
                    Engineering Checkpoints
                  </div>
                  <div className="space-y-1.5">
                    <label className="flex items-center gap-2 text-xs">
                      <input type="checkbox" defaultChecked className="rounded text-primary" />
                      <span>Anatomical contour aligned with contralateral CT</span>
                    </label>
                    <label className="flex items-center gap-2 text-xs">
                      <input type="checkbox" defaultChecked className="rounded text-primary" />
                      <span>Min 4mm clearance from coronal suture confirmed</span>
                    </label>
                    <label className="flex items-center gap-2 text-xs">
                      <input type="checkbox" defaultChecked className="rounded text-primary" />
                      <span>Edge radiusing R0.5mm applied to eliminate sharp burrs</span>
                    </label>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Dual-Key Sign-off Status */}
            <Card className="border-border">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-primary" />
                  Dual-Key Design Freeze Approval
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-xs">
                <div className="flex items-center justify-between p-2 bg-muted/40 rounded">
                  <span className="font-medium">1. Bio-CAD Lead (Dr. Arvind)</span>
                  <Badge variant={leadDesignerApproved ? "success" : "outline"} className="text-[10px]">
                    {leadDesignerApproved ? "Approved" : "Pending"}
                  </Badge>
                </div>
                <div className="flex items-center justify-between p-2 bg-muted/40 rounded">
                  <span className="font-medium">2. Medical Consultant</span>
                  <Badge variant={consultantApproved ? "success" : "outline"} className="text-[10px]">
                    {consultantApproved ? "Approved" : "Pending Sign-off"}
                  </Badge>
                </div>

                <div className="pt-2">
                  <Button
                    size="sm"
                    className="w-full gap-1.5 text-xs"
                    disabled={isFrozen}
                    onClick={handleSignOff}
                  >
                    <FileCheck className="h-3.5 w-3.5" />
                    {isFrozen ? "Design Freeze Locked" : "Sign & Lock Design for CAM"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </MeshShell>
  );
}
