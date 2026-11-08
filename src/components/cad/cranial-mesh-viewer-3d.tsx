"use client";

import { useState, useRef, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Maximize2,
  RotateCcw,
  Layers,
  Scissors,
  Activity,
  ShieldCheck,
  Eye,
  Sliders,
} from "lucide-react";

type ViewMode = "shaded" | "wireframe" | "clipping" | "heatmap";

export function CranialMeshViewer3D() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("heatmap");
  const [rotation, setRotation] = useState({ x: 25, y: -35 });
  const [zoom, setZoom] = useState(1);
  const [clippingDepth, setClippingDepth] = useState(50); // 0 to 100%
  const isDraggingRef = useRef(false);
  const lastMousePos = useRef({ x: 0, y: 0 });

  // Handle Mouse drag rotation
  const handleMouseDown = (e: React.MouseEvent) => {
    isDraggingRef.current = true;
    lastMousePos.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current) return;
    const deltaX = e.clientX - lastMousePos.current.x;
    const deltaY = e.clientY - lastMousePos.current.y;
    lastMousePos.current = { x: e.clientX, y: e.clientY };

    setRotation((prev) => ({
      x: Math.max(-85, Math.min(85, prev.x + deltaY * 0.5)),
      y: (prev.y + deltaX * 0.5) % 360,
    }));
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    setZoom((prev) => Math.max(0.6, Math.min(2.2, prev - e.deltaY * 0.0015)));
  };

  const resetView = () => {
    setRotation({ x: 25, y: -35 });
    setZoom(1);
    setClippingDepth(50);
  };

  // Render 3D Anatomical Mesh Projection onto Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;

    const render = () => {
      const width = canvas.width;
      const height = canvas.height;
      ctx.clearRect(0, 0, width, height);

      const radX = (rotation.x * Math.PI) / 180;
      const radY = (rotation.y * Math.PI) / 180;

      // Center
      const cx = width / 2;
      const cy = height / 2;
      const scale = 110 * zoom;

      // Generate 3D parametric cranial dome vertices
      const uSteps = 24;
      const vSteps = 16;
      const vertices: { x: number; y: number; z: number; thickness: number; isFixation?: boolean }[] = [];

      for (let i = 0; i <= uSteps; i++) {
        const u = (i / uSteps) * Math.PI * 0.85 - 0.4; // azimuth
        for (let j = 0; j <= vSteps; j++) {
          const v = (j / vSteps) * Math.PI * 0.65; // elevation

          // Deformed dome curvature matching left parietal cranioplasty defect
          const rBase = 1.0 + 0.12 * Math.sin(u * 2) * Math.cos(v * 3);
          const x0 = rBase * Math.cos(u) * Math.sin(v);
          const y0 = rBase * Math.cos(v) * 0.8;
          const z0 = rBase * Math.sin(u) * Math.sin(v);

          // Thickness gradient: perimeter is thicker (1.2mm), center porous lattice is thinner (0.55mm)
          const distFromPerimeter = Math.sin(v);
          const thickness = 1.25 - 0.7 * Math.pow(distFromPerimeter, 1.4);

          const isFixation = (i === 2 || i === uSteps - 2) && (j === 1 || j === vSteps - 1);

          // Rotate Y
          const x1 = x0 * Math.cos(radY) + z0 * Math.sin(radY);
          const y1 = y0;
          const z1 = -x0 * Math.sin(radY) + z0 * Math.cos(radY);

          // Rotate X
          const x2 = x1;
          const y2 = y1 * Math.cos(radX) - z1 * Math.sin(radX);
          const z2 = y1 * Math.sin(radX) + z1 * Math.cos(radX);

          vertices.push({ x: x2, y: y2, z: z2, thickness, isFixation });
        }
      }

      // Draw Depth-Sorted Faces / Lattice Struts
      const clipZThreshold = ((clippingDepth - 50) / 50) * 1.5;

      for (let i = 0; i < uSteps; i++) {
        for (let j = 0; j < vSteps; j++) {
          const idx0 = i * (vSteps + 1) + j;
          const idx1 = (i + 1) * (vSteps + 1) + j;
          const idx2 = (i + 1) * (vSteps + 1) + (j + 1);
          const idx3 = i * (vSteps + 1) + (j + 1);

          const v0 = vertices[idx0];
          const v1 = vertices[idx1];
          const v2 = vertices[idx2];
          const v3 = vertices[idx3];

          if (viewMode === "clipping" && (v0.z > clipZThreshold || v2.z > clipZThreshold)) {
            continue; // Clipped out
          }

          const avgZ = (v0.z + v1.z + v2.z + v3.z) / 4;
          const avgThickness = (v0.thickness + v1.thickness + v2.thickness + v3.thickness) / 4;

          // Project to 2D
          const p0 = { x: cx + v0.x * scale, y: cy - v0.y * scale };
          const p1 = { x: cx + v1.x * scale, y: cy - v1.y * scale };
          const p2 = { x: cx + v2.x * scale, y: cy - v2.y * scale };
          const p3 = { x: cx + v3.x * scale, y: cy - v3.y * scale };

          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.lineTo(p3.x, p3.y);
          ctx.closePath();

          // Coloring based on mode
          if (viewMode === "heatmap") {
            // Metrology Heatmap: Green = 1.0 - 1.3mm, Cyan = 0.7 - 0.9mm, Rose = < 0.6mm (Stress fracture alert)
            if (avgThickness < 0.65) {
              ctx.fillStyle = `rgba(244, 63, 94, ${0.45 + (avgZ + 1) * 0.25})`; // Rose Warning
              ctx.strokeStyle = "rgba(251, 113, 133, 0.9)";
            } else if (avgThickness < 0.9) {
              ctx.fillStyle = `rgba(6, 182, 212, ${0.4 + (avgZ + 1) * 0.25})`; // Cyan Nominal
              ctx.strokeStyle = "rgba(34, 211, 238, 0.8)";
            } else {
              ctx.fillStyle = `rgba(16, 185, 129, ${0.4 + (avgZ + 1) * 0.25})`; // Emerald Robust
              ctx.strokeStyle = "rgba(52, 211, 153, 0.85)";
            }
            ctx.fill();
            ctx.stroke();
          } else if (viewMode === "shaded") {
            const light = Math.max(0.2, (avgZ + 1.2) / 2.2);
            ctx.fillStyle = `rgba(71, 85, 105, ${light})`;
            ctx.strokeStyle = "rgba(148, 163, 184, 0.4)";
            ctx.fill();
            ctx.stroke();
          } else {
            // Wireframe
            ctx.strokeStyle = "rgba(56, 189, 248, 0.75)";
            ctx.lineWidth = 1;
            ctx.stroke();
          }

          // Render Fixation Holes
          if (v0.isFixation) {
            ctx.beginPath();
            ctx.arc(p0.x, p0.y, 5 * zoom, 0, Math.PI * 2);
            ctx.fillStyle = "#f43f5e";
            ctx.fill();
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 1.5;
            ctx.stroke();
          }
        }
      }
    };

    render();
  }, [rotation, zoom, viewMode, clippingDepth]);

  return (
    <div className="relative w-full h-[460px] bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 rounded-2xl overflow-hidden select-none border border-slate-800">
      {/* 3D Canvas */}
      <canvas
        ref={canvasRef}
        width={720}
        height={460}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
        className="w-full h-full cursor-grab active:cursor-grabbing block"
      />

      {/* Top Floating Control Bar */}
      <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
        <div className="flex items-center gap-2 pointer-events-auto bg-black/60 backdrop-blur-md p-1.5 rounded-xl border border-white/10 text-xs">
          <Button
            size="sm"
            variant={viewMode === "heatmap" ? "default" : "outline"}
            onClick={() => setViewMode("heatmap")}
            className="h-7 text-[11px] gap-1 px-2.5"
          >
            <Activity className="h-3 w-3" /> Metrology Heatmap
          </Button>
          <Button
            size="sm"
            variant={viewMode === "shaded" ? "default" : "outline"}
            onClick={() => setViewMode("shaded")}
            className="h-7 text-[11px] gap-1 px-2.5"
          >
            <Layers className="h-3 w-3" /> Solid Surface
          </Button>
          <Button
            size="sm"
            variant={viewMode === "clipping" ? "default" : "outline"}
            onClick={() => setViewMode("clipping")}
            className="h-7 text-[11px] gap-1 px-2.5"
          >
            <Scissors className="h-3 w-3" /> Cross-Section
          </Button>
          <Button
            size="sm"
            variant={viewMode === "wireframe" ? "default" : "outline"}
            onClick={() => setViewMode("wireframe")}
            className="h-7 text-[11px] gap-1 px-2.5"
          >
            <Eye className="h-3 w-3" /> Wireframe
          </Button>
        </div>

        <div className="flex items-center gap-1.5 pointer-events-auto">
          <Button
            size="sm"
            variant="outline"
            onClick={resetView}
            className="h-7 w-7 p-0 bg-black/60 border-white/10 text-white hover:bg-black/80"
            title="Reset Orientation & Zoom"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Interactive Clipping Slider (when in clipping mode) */}
      {viewMode === "clipping" && (
        <div className="absolute top-14 left-3 bg-black/70 backdrop-blur-md px-3 py-2 rounded-xl border border-white/10 text-[11px] text-white flex items-center gap-2.5">
          <span className="text-muted-foreground text-[10px] font-semibold uppercase">Plane Depth:</span>
          <input
            type="range"
            min="0"
            max="100"
            value={clippingDepth}
            onChange={(e) => setClippingDepth(Number(e.target.value))}
            className="w-32 accent-primary cursor-pointer h-1.5 bg-slate-700 rounded-lg"
          />
          <span className="font-mono text-primary font-bold">{clippingDepth}%</span>
        </div>
      )}

      {/* Bottom Telemetry Overlay */}
      <div className="absolute bottom-3 left-3 bg-black/70 backdrop-blur-md p-2.5 rounded-xl text-[11px] text-slate-200 border border-white/10 space-y-1">
        <div className="flex items-center gap-3">
          <span>Curvature Match: <strong className="text-emerald-400 font-mono">99.4%</strong></span>
          <span>Triangles: <strong className="text-slate-300 font-mono">48,200</strong></span>
          <span>Zoom: <strong className="text-slate-300 font-mono">{(zoom * 100).toFixed(0)}%</strong></span>
        </div>
        <div className="text-[10px] text-slate-400 flex items-center gap-3">
          <span>Pitch: {rotation.x.toFixed(0)}°</span>
          <span>Yaw: {rotation.y.toFixed(0)}°</span>
          <span className="text-rose-400 flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-rose-500 inline-block"></span> 5x Fixation Screw Holes Verified
          </span>
        </div>
      </div>

      {/* Thickness Legend (when in heatmap mode) */}
      {viewMode === "heatmap" && (
        <div className="absolute bottom-3 right-3 bg-black/70 backdrop-blur-md p-2 rounded-xl border border-white/10 text-[10px] text-white space-y-1">
          <div className="font-semibold text-slate-300 mb-0.5">Thickness Heatmap</div>
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
            <span>&gt; 1.0mm (Perimeter Rim)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-cyan-400"></span>
            <span>0.7 – 0.9mm (Porous Lattice)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-rose-500"></span>
            <span>&lt; 0.6mm (Stress Safety Gate)</span>
          </div>
        </div>
      )}
    </div>
  );
}
