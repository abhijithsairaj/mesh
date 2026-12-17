"use client";

import { useState, useEffect } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Archetype, TerminalOperator } from "@/types/mesh-terminal";
import { OperatorStore, defaultBaseOperators } from "@/lib/operator-store";
import { CommunicationModulesCard } from "@/components/settings/communication-modules-card";
import { CompanySetupWizard } from "@/components/settings/company-setup-wizard";
import { SyncDiagnosticsDrawer } from "@/components/settings/sync-diagnostics-drawer";
import { useCompanyProfile } from "@/lib/company-profile-store";
import {
  Settings,
  ShieldCheck,
  GitBranch,
  CloudOff,
  Server,
  Building2,
  Layers,
  Terminal,
  Calendar,
  Shirt,
  Coffee,
  Check,
  Sparkles,
  Briefcase,
  Stethoscope,
  Keyboard,
  Download,
} from "lucide-react";

export default function SettingsPage() {
  const companyProfile = useCompanyProfile();
  const [operator, setOperator] = useState<TerminalOperator>(defaultBaseOperators[3]);
  const [activeArchetypes, setActiveArchetypes] = useState<Archetype[]>(["manufacturing"]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [isSyncDrawerOpen, setIsSyncDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      const activeOp = OperatorStore.getActiveOperator();
      if (activeOp) {
        setOperator(activeOp);
        if (activeOp.activeArchetypes && activeOp.activeArchetypes.length > 0) {
          setActiveArchetypes(activeOp.activeArchetypes);
        }
      }
      const saved = localStorage.getItem("mesh_active_archetypes");
      if (saved) {
        setActiveArchetypes(JSON.parse(saved));
      }
    } catch (e) {
      // ignore
    }

    const opHandler = (e: any) => {
      if (e.detail) {
        setOperator(e.detail);
        if (e.detail.activeArchetypes) {
          setActiveArchetypes(e.detail.activeArchetypes);
        }
      }
    };
    const archHandler = (e: any) => {
      if (e.detail) setActiveArchetypes(e.detail);
    };

    window.addEventListener("mesh-operator-changed", opHandler);
    window.addEventListener("mesh-archetypes-changed", archHandler);
    return () => {
      window.removeEventListener("mesh-operator-changed", opHandler);
      window.removeEventListener("mesh-archetypes-changed", archHandler);
    };
  }, []);

  const toggleArchetype = (arch: Archetype) => {
    if (operator.badgeId === "ADM-MFG") {
      setToastMessage("Plant Director (ADM-MFG) is strictly bound to Manufacturing Pod. Switch to Super Admin ADM-GLOBAL (PIN: 8888) to expand sectors.");
      setTimeout(() => setToastMessage(null), 4500);
      return;
    }

    let next: Archetype[];
    if (activeArchetypes.includes(arch)) {
      if (activeArchetypes.length === 1) return; // Keep at least one archetype active
      next = activeArchetypes.filter((a) => a !== arch);
    } else {
      next = [...activeArchetypes, arch];
    }

    setActiveArchetypes(next);
    OperatorStore.setCustomArchetypes(next);

    setToastMessage(`Workspace archetypes updated. Navigation strands dynamically synchronized.`);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const archetypeList: {
    id: Archetype;
    title: string;
    description: string;
    isPrimary?: boolean;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      id: "manufacturing",
      title: "Manufacturing Pod (Core Facility MES)",
      description: "Precision CNC fleet (Swiss, 5-Axis VMC, Wire EDM), Raw Material Store, Cleanroom ISO Class 7, QC FAI, LOTO Safety & ECN.",
      isPrimary: true,
      icon: Building2,
    },
    {
      id: "services",
      title: "Professional Services & Contracting Pod (Gauzy ERP)",
      description: "Client Invoicing & Billing, Expense Claims & Reimbursements, Client CRM Directory, Contractor Rate Cards, and Project Portfolios.",
      icon: Briefcase,
    },
    {
      id: "healthcare",
      title: "Healthcare & Clinical Case Pod",
      description: "Patient-Specific Implants (PSI) clearances, Doctor & Surgeon Consultations, Bio-Design Reviews, and Medical Regulatory Filings.",
      icon: Stethoscope,
    },
    {
      id: "events",
      title: "Events & Live Production Pod",
      description: "Run of show cues, live cue advancement, geo-stamped crew roster, loading bay vendor routing, and budget variance tracker.",
      icon: Calendar,
    },
    {
      id: "apparel",
      title: "Apparel & Technical Garments Pod",
      description: "Graded size-run tech packs, Cut-Make-Trim (CMT) production line, automated BOM costing margin sheets, and sample gates.",
      icon: Shirt,
    },
    {
      id: "hospitality",
      title: "Hospitality & Kiosk POS Pod",
      description: "Point of Sale counter terminal, automated ingredient stock depletion, 7am–10pm sales strip, and shift cash drawer handoffs.",
      icon: Coffee,
    },
  ];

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
              Mesh Enterprise Platform environment settings, system version, archetype provisioning, and facility profile.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              onClick={() => setIsWizardOpen(true)}
              className="gap-1.5 h-8 text-xs font-bold bg-primary text-primary-foreground shadow-xs active:scale-[0.97]"
            >
              <Building2 className="h-3.5 w-3.5" /> Launch Setup Wizard
            </Button>
            <Badge variant="outline" className="px-3 py-1 font-mono text-xs">
              Build Rev: 2026.10-a9
            </Badge>
          </div>
        </div>

        {/* Sync Toast Feedback */}
        {toastMessage && (
          <div className="p-3.5 rounded-xl bg-primary/10 border border-primary/30 text-xs font-medium text-foreground flex items-center justify-between animate-in fade-in">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary shrink-0" />
              <span>{toastMessage}</span>
            </div>
            <button onClick={() => setToastMessage(null)} className="text-[11px] font-bold opacity-70 hover:opacity-100">
              ✕
            </button>
          </div>
        )}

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
                Active development iteration. Clean role-based authorization (RBAC) active.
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
              <div className="mt-3 pt-2 border-t border-border/50 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-[11px] text-amber-600 font-medium">
                  <CloudOff className="h-3.5 w-3.5" />
                  <span>Cloudflare: Edge Mock</span>
                </div>
                <Button
                  size="xs"
                  variant="outline"
                  onClick={() => setIsSyncDrawerOpen(true)}
                  className="h-6 text-[10px] gap-1 px-2 active:scale-[0.97]"
                >
                  <Server className="h-3 w-3 text-primary" /> Sync Queue
                </Button>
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
          {/* Workspace Archetype Management (Admin Provisioning) */}
          <Card className="border-border/80 bg-card shadow-xs">
            <CardHeader className="pb-3 border-b border-border/70">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base font-semibold flex items-center gap-2">
                    <Layers className="h-4 w-4 text-primary" />
                    Workspace Archetype Management (Admin Control)
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Select the operational archetypes provisioned on this facility terminal. The navigation strand router dynamically adjusts visible tabs based on these settings.
                  </CardDescription>
                </div>
                <Badge variant="outline" className="text-xs font-mono">
                  {activeArchetypes.length} Active Archetypes
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-4 space-y-3">
              {operator.badgeId === "ADM-MFG" ? (
                <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-xs flex items-center justify-between">
                  <div className="flex items-center gap-2 text-amber-800 dark:text-amber-200">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-amber-600" />
                    <span>Active Clearance: <strong>Plant Director (ADM-MFG)</strong> — Restricted to Manufacturing Pod only. For full multi-archetype executive governance, switch to <strong>ADM-GLOBAL (PIN: 8888)</strong>.</span>
                  </div>
                </div>
              ) : (
                <div className="p-3 bg-purple-500/10 border border-purple-500/30 rounded-xl text-xs flex items-center justify-between">
                  <div className="flex items-center gap-2 text-purple-800 dark:text-purple-200">
                    <Sparkles className="h-4 w-4 shrink-0 text-purple-600" />
                    <span>Active Clearance: <strong>Executive Chairman (ADM-GLOBAL)</strong> — Full multi-sector authority provisioned across all 6 enterprise pods.</span>
                  </div>
                </div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {archetypeList.map((arch) => {
                  const Icon = arch.icon;
                  const isActive = activeArchetypes.includes(arch.id);
                  return (
                    <div
                      key={arch.id}
                      className={`p-4 rounded-xl border transition-[border-color,background-color] duration-150 ease-out flex flex-col justify-between gap-3 ${
                        isActive
                          ? "border-primary/50 bg-primary/5 shadow-2xs"
                          : "border-border/70 bg-muted/20 opacity-75"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${
                            isActive
                              ? "bg-primary text-primary-foreground shadow-xs"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-xs text-foreground">{arch.title}</span>
                            {arch.isPrimary && (
                              <Badge variant="outline" className="text-[9px] bg-primary/10 text-primary border-primary/30 font-mono">
                                Core Primary
                              </Badge>
                            )}
                          </div>
                          <p className="text-[11px] text-muted-foreground leading-relaxed">
                            {arch.description}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-border/50">
                        <Badge
                          variant="outline"
                          className={`text-[10px] capitalize ${
                            isActive
                              ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30 font-semibold"
                              : "text-muted-foreground bg-muted/30"
                          }`}
                        >
                          {isActive ? "Active in Terminal" : "Disabled"}
                        </Badge>
                        <Button
                          size="sm"
                          variant={isActive ? "outline" : "default"}
                          onClick={() => toggleArchetype(arch.id)}
                          className="h-8 text-xs font-semibold gap-1.5"
                        >
                          {isActive ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-600" /> Enabled
                            </>
                          ) : (
                            "Enable Strand"
                          )}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Communication & Collaboration Modules (Chat & Company Mail) */}
          <CommunicationModulesCard />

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
                  <div className="font-semibold text-sm">{companyProfile.companyName}</div>
                  <div className="text-muted-foreground">{companyProfile.facilityUnit}</div>
                </div>

                <div className="p-3 bg-muted/40 rounded-xl space-y-1">
                  <span className="text-muted-foreground text-[10px] uppercase font-bold tracking-wider">Quality Standard</span>
                  <div className="font-semibold text-sm flex items-center gap-1.5 text-emerald-600">
                    <ShieldCheck className="h-4 w-4" /> {companyProfile.qualityStandard}
                  </div>
                  <div className="text-muted-foreground">Certified Production Facility</div>
                </div>

                <div className="p-3 bg-muted/40 rounded-xl space-y-1">
                  <span className="text-muted-foreground text-[10px] uppercase font-bold tracking-wider">Facility Unit</span>
                  <div className="font-semibold text-sm">{companyProfile.facilityUnit}</div>
                  <div className="text-muted-foreground">Cleanroom Ambient: ISO Class 7 Validated</div>
                </div>

                <div className="p-3 bg-muted/40 rounded-xl space-y-1">
                  <span className="text-muted-foreground text-[10px] uppercase font-bold tracking-wider">UDI Barcode Issuing Agency</span>
                  <div className="font-semibold text-sm">GS1 (Prefix: {companyProfile.gs1Prefix})</div>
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

          {/* Platform Hotkeys Cheatsheet */}
          <Card className="border-border/80">
            <CardHeader className="pb-3 border-b border-border/70 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <Keyboard className="h-4 w-4 text-primary" />
                  Platform Keyboard Hotkeys & Shortcuts
                </CardTitle>
                <CardDescription className="text-xs">
                  Global keystrokes for rapid workstation navigation and timer control.
                </CardDescription>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => window.dispatchEvent(new Event("mesh-open-shortcuts-dialog"))}
                className="h-7 text-xs"
              >
                Open Cheatsheet
              </Button>
            </CardHeader>
            <CardContent className="pt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              {[
                { k: "Ctrl + K / ⌘K", a: "Universal Spotlight Command Palette" },
                { k: "Ctrl + B / ⌘B", a: "Toggle Navigation Rail (Compact)" },
                { k: "Alt + T", a: "Play / Pause Active Shift Timer" },
                { k: "Alt + K", a: "Instant Kiosk Lock / Operator PIN" },
                { k: "Alt + D", a: "Jump to Glancable Dashboard" },
                { k: "Alt + P", a: "Jump to Machine Fleet Kiosk" },
              ].map((item) => (
                <div key={item.k} className="p-2.5 rounded-xl border border-border/60 bg-muted/20 flex items-center justify-between">
                  <span className="text-muted-foreground font-medium">{item.a}</span>
                  <kbd className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-muted text-foreground border border-border/60">
                    {item.k}
                  </kbd>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      <CompanySetupWizard
        isOpen={isWizardOpen}
        onClose={() => setIsWizardOpen(false)}
      />

      <SyncDiagnosticsDrawer
        isOpen={isSyncDrawerOpen}
        onClose={() => setIsSyncDrawerOpen(false)}
      />
    </MeshShell>
  );
}
