"use client";

import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Settings,
  ShieldCheck,
  GitBranch,
  CloudOff,
  Server,
  Building2,
  Cpu,
  Layers,
  Lock,
  RefreshCw,
  Terminal,
} from "lucide-react";

export default function SettingsPage() {
  return (
    <MeshShell>
      <div className="space-y-8 max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border/80">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Settings className="h-5 w-5 text-primary" />
              <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
                Settings & System Configuration
              </h1>
            </div>
            <p className="text-sm text-muted-foreground">
              Mesh Enterprise Platform environment settings, system version, and facility profile.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="px-3 py-1 font-mono text-xs">
              Build Rev: 2026.10-a9
            </Badge>
          </div>
        </div>

        {/* Version & Release Governance */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="border-border/80 bg-card/70 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs">Software Version</CardDescription>
              <CardTitle className="text-3xl font-black text-foreground font-mono">
                v0.09
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Badge variant="warning" className="text-[11px] font-semibold">
                Pre-Release Alpha (Pre-1.0)
              </Badge>
              <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                Active development iteration. All 14 physical factory modules are staging for floor trials.
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/80 bg-card/70 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs">Deployment Mode</CardDescription>
              <CardTitle className="text-xl font-bold flex items-center gap-2">
                <Server className="h-5 w-5 text-emerald-600" />
                Local Factory Edge
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xs text-muted-foreground space-y-1">
                <div>Host: <strong>http://localhost:3001</strong></div>
                <div>Status: <span className="text-emerald-600 font-semibold">Serving Live</span></div>
              </div>
              <div className="mt-3 pt-2 border-t border-border/50 flex items-center gap-1.5 text-[11px] text-amber-600 font-medium">
                <CloudOff className="h-3.5 w-3.5" />
                <span>Cloudflare Deploy: Staged post-testing</span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/80 bg-card/70 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs">Surge Decoupling</CardDescription>
              <CardTitle className="text-xl font-bold flex items-center gap-2">
                <Layers className="h-5 w-5 text-primary" />
                Fully Decoupled
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Independent backend & database. Communicates strictly via asynchronous REST & Webhook endpoints.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Detailed Configuration Sections */}
        <div className="space-y-6">
          {/* Facility & Regulatory Profile */}
          <Card className="border-border/80">
            <CardHeader className="pb-3 border-b border-border/70">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Building2 className="h-4 w-4 text-primary" />
                Facility & Regulatory Profile
              </CardTitle>
              <CardDescription className="text-xs">
                Organization details tied to generated Device History Records (DHR) and Certificates of Conformance.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-3 bg-muted/40 rounded-xl space-y-1">
                  <span className="text-muted-foreground text-[10px] uppercase font-bold tracking-wider">Legal Entity</span>
                  <div className="font-semibold text-sm">Jayon Surgical Systems Pvt. Ltd.</div>
                  <div className="text-muted-foreground">Medical Device Manufacturing Division</div>
                </div>

                <div className="p-3 bg-muted/40 rounded-xl space-y-1">
                  <span className="text-muted-foreground text-[10px] uppercase font-bold tracking-wider">Quality Standard</span>
                  <div className="font-semibold text-sm flex items-center gap-1.5 text-emerald-600">
                    <ShieldCheck className="h-4 w-4" /> ISO 13485:2016 Certified
                  </div>
                  <div className="text-muted-foreground">Class C/D Implantable Medical Devices</div>
                </div>

                <div className="p-3 bg-muted/40 rounded-xl space-y-1">
                  <span className="text-muted-foreground text-[10px] uppercase font-bold tracking-wider">Facility Unit</span>
                  <div className="font-semibold text-sm">Unit 1: Implants, CNC & Cleanroom</div>
                  <div className="text-muted-foreground">Cleanroom Ambient: ISO Class 7 Validated</div>
                </div>

                <div className="p-3 bg-muted/40 rounded-xl space-y-1">
                  <span className="text-muted-foreground text-[10px] uppercase font-bold tracking-wider">UDI Barcode Issuing Agency</span>
                  <div className="font-semibold text-sm">GS1 India (Prefix: 8901234)</div>
                  <div className="text-muted-foreground">DataMatrix 2D & GS1-128 Compliant</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Git Repository Remote Details */}
          <Card className="border-border/80">
            <CardHeader className="pb-3 border-b border-border/70">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <GitBranch className="h-4 w-4 text-primary" />
                Git Version Control & Dedicated Repository
              </CardTitle>
              <CardDescription className="text-xs">
                Dedicated repository target for decoupled Mesh codebase.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-3 text-xs">
              <div className="p-3.5 bg-slate-950 text-slate-100 rounded-xl font-mono text-xs flex items-center justify-between border border-border/40">
                <div className="flex items-center gap-2 truncate">
                  <Terminal className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span className="text-slate-400">git remote:</span>
                  <span className="text-emerald-400 truncate">https://github.com/abhijithsairaj/mesh.git</span>
                </div>
                <Badge variant="outline" className="border-emerald-500/40 text-emerald-400 text-[10px] shrink-0">
                  Target Repo
                </Badge>
              </div>

              <p className="text-xs text-muted-foreground leading-relaxed">
                Mesh is configured to be pushed to its standalone repository at <code>https://github.com/abhijithsairaj/mesh.git</code> once the local builds and factory validations pass. Cloudflare deployment will follow subsequent operational acceptance.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </MeshShell>
  );
}
