"use client";

import { useState, useEffect, useRef } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CranialMeshViewer3D } from "@/components/cad/cranial-mesh-viewer-3d";
import { EngineeringStore, DesignReviewRecord } from "@/lib/engineering-store";
import { MeshStore } from "@/lib/mesh-store";
import { RunCard } from "@/types/mesh";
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
  Check,
  Sparkles,
} from "lucide-react";

export default function BioDesignReviewPage() {
  const [runcards, setRuncards] = useState<RunCard[]>([]);
  const [selectedRuncardId, setSelectedRuncardId] = useState<string>("RC-2026-001");
  const [review, setReview] = useState<DesignReviewRecord | undefined>();
  const [isFrozen, setIsFrozen] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const cards = MeshStore.getRunCards();
    setRuncards(cards);
    if (cards.length > 0 && !cards.some((c: any) => c.id === selectedRuncardId)) {
      setSelectedRuncardId(cards[0].id);
    }
  }, []);

  useEffect(() => {
    const currentReview = EngineeringStore.getDesignReviewByRuncard(selectedRuncardId);
    setReview(currentReview);
    setIsFrozen(currentReview?.frozen ?? false);

    const unsub = EngineeringStore.subscribe(() => {
      const updated = EngineeringStore.getDesignReviewByRuncard(selectedRuncardId);
      setReview(updated);
      setIsFrozen(updated?.frozen ?? false);
    });

    return () => unsub();
  }, [selectedRuncardId]);

  const handleSignOff = () => {
    EngineeringStore.freezeDesign(selectedRuncardId, "Bio-Design Engineering Lead");
    setIsFrozen(true);
    setFeedback(`Design for ${selectedRuncardId} frozen successfully! Advanced runcard to CAM programming.`);
    setTimeout(() => setFeedback(null), 4000);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedFile(file.name);
      setFeedback(`Uploaded revised geometry: ${file.name}. Surface contours re-parsed.`);
      setTimeout(() => setFeedback(null), 4000);
    }
  };

  const currentRuncard = runcards.find((r) => r.id === selectedRuncardId);

  return (
    <MeshShell>
      <div className="space-y-6 max-w-7xl mx-auto pb-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border/80">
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
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".stl,.step,.stp,.ply"
              className="hidden"
            />
            <Button
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              className="gap-1.5 text-xs hover:bg-muted active:scale-[0.97]"
            >
              <Upload className="h-3.5 w-3.5" /> Upload Revised .STL / .STEP
            </Button>
            <Button
              size="sm"
              disabled={isFrozen}
              onClick={handleSignOff}
              className={`gap-1.5 text-xs font-semibold shadow-xs active:scale-[0.97] ${
                isFrozen ? "bg-emerald-600 text-white" : ""
              }`}
            >
              <Lock className="h-3.5 w-3.5" />
              {isFrozen ? "Design Frozen & Released to CAM" : "Approve & Freeze Design"}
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

        {/* Case Info Banner with Runcard Selector */}
        <Card className="border-border bg-card shadow-2xs">
          <CardHeader className="py-3 px-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                  Select Work Order / Runcard:
                </label>
                <select
                  value={selectedRuncardId}
                  onChange={(e) => setSelectedRuncardId(e.target.value)}
                  className="h-8 px-2.5 rounded-lg border border-border bg-background text-xs font-mono font-bold text-primary focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  {runcards.map((card) => (
                    <option key={card.id} value={card.id}>
                      {card.id} — {card.productName} ({card.currentStage})
                    </option>
                  ))}
                </select>
                <Badge variant={isFrozen ? "outline" : "warning"} className="text-xs">
                  {isFrozen ? "Status: Frozen" : "Awaiting Sign-off"}
                </Badge>
              </div>
              <div className="text-xs text-muted-foreground flex items-center gap-4">
                <span>Product: <strong>{currentRuncard?.productName || "3D Cranial Titanium Mesh"}</strong></span>
                <span>Stage: <strong className="font-mono text-primary">{currentRuncard?.currentStage || "design_review"}</strong></span>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* 3D Visualizer & Inspection Checklist */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Interactive 3D Model View Simulation */}
          <Card className="lg:col-span-2 border-border overflow-hidden flex flex-col shadow-2xs">
            <CardHeader className="border-b border-border bg-muted/20 py-3 px-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-sm font-semibold flex items-center gap-2">
                    <Eye className="h-4 w-4 text-primary" />
                    3D Model Viewer — {uploadedFile || review?.cadFile || "cranial_mesh_anita_m_v2.stl"}
                  </CardTitle>
                  <CardDescription className="text-xs">
                    File: <code>{uploadedFile || review?.cadFile || "cranial_mesh_anita_m_v2.stl"}</code> (3.8 MB, 48,200 Triangles)
                  </CardDescription>
                </div>
                <Badge variant="outline" className="text-[10px] font-mono">
                  Mesh Resolution: 0.1mm
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="p-3 flex-1 relative bg-muted/10 flex flex-col items-center justify-center">
              <CranialMeshViewer3D />
            </CardContent>
          </Card>

          {/* Clinical Review & Sign-off Panel */}
          <div className="space-y-4">
            <Card className="border-border shadow-2xs">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Surgeon Clinical Review Notes</CardTitle>
                <CardDescription className="text-xs">
                  {review?.surgeonName || "Consulting Neurosurgery Department"}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                <div className="p-3 bg-muted/40 rounded-xl text-foreground italic border-l-2 border-primary">
                  &ldquo;Left parietal decompressive defect. Ensure smooth temporal contouring with no sharp ridge near the temporalis muscle. Screw holes should maintain at least 4mm clearance from the coronal suture.&rdquo;
                </div>

                <div className="space-y-2 pt-1">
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
            <Card className="border-border shadow-2xs">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-primary" />
                  Dual-Key Design Freeze Approval
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-xs">
                <div className="flex items-center justify-between p-2.5 bg-muted/40 rounded-xl">
                  <span className="font-medium">1. Bio-CAD Lead (Dr. Arvind)</span>
                  <Badge variant={review?.leadDesignerApproved ? "outline" : "outline"} className={`text-[10px] ${review?.leadDesignerApproved ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30" : ""}`}>
                    {review?.leadDesignerApproved ? "Approved" : "Pending"}
                  </Badge>
                </div>
                <div className="flex items-center justify-between p-2.5 bg-muted/40 rounded-xl">
                  <span className="font-medium">2. Medical Consultant</span>
                  <Badge variant={isFrozen ? "outline" : "outline"} className={`text-[10px] ${isFrozen ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30" : "text-amber-600 border-amber-500/30"}`}>
                    {isFrozen ? "Approved" : "Pending Sign-off"}
                  </Badge>
                </div>

                <div className="pt-2">
                  <Button
                    size="sm"
                    className="w-full gap-1.5 text-xs font-semibold active:scale-[0.97]"
                    disabled={isFrozen}
                    onClick={handleSignOff}
                  >
                    <FileCheck className="h-3.5 w-3.5" />
                    {isFrozen ? "Design Freeze Locked & Passed to CAM" : "Sign & Lock Design for CAM"}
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
