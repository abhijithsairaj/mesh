"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Archetype } from "@/types/mesh-terminal";
import { OperatorStore } from "@/lib/operator-store";
import {
  Building2,
  ShieldCheck,
  Layers,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Check,
  X,
  Briefcase,
  Stethoscope,
  Shirt,
  Calendar,
  Coffee,
  Factory,
} from "lucide-react";

export interface CompanyProfile {
  companyName: string;
  facilityUnit: string;
  gs1Prefix: string;
  qualityStandard: string;
  primaryArchetype: Archetype;
  expandedArchetypes: Archetype[];
  configuredAt: string;
}

export const DEFAULT_COMPANY_PROFILE: CompanyProfile = {
  companyName: "Jayon Surgical Systems Pvt. Ltd.",
  facilityUnit: "Unit 1: Implants, CNC & Cleanroom",
  gs1Prefix: "8901234",
  qualityStandard: "ISO 13485:2016 & 21 CFR Part 11",
  primaryArchetype: "manufacturing",
  expandedArchetypes: ["manufacturing"],
  configuredAt: "2026-11-23",
};

interface CompanySetupWizardProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete?: (profile: CompanyProfile) => void;
}

export function CompanySetupWizard({ isOpen, onClose, onComplete }: CompanySetupWizardProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [profile, setProfile] = useState<CompanyProfile>(DEFAULT_COMPANY_PROFILE);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("mesh_company_profile_v1");
      if (saved) {
        setProfile(JSON.parse(saved));
      }
    } catch {
      // ignore
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const archetypesList: { id: Archetype; label: string; desc: string; icon: any }[] = [
    {
      id: "manufacturing",
      label: "Manufacturing & Production",
      desc: "Precision CNC fleet, shopfloor runcards, raw material store, ISO Class 7 cleanroom, QC/QA eDHR.",
      icon: Factory,
    },
    {
      id: "services",
      label: "Professional Services & Billing",
      desc: "Gauzy-grade client invoicing, 18% GST quotes, expense claims, contractor rate cards, and project tasks.",
      icon: Briefcase,
    },
    {
      id: "healthcare",
      label: "Healthcare & Clinical PSI",
      desc: "Patient-Specific Implants, surgeon consultations, bio-design review, and medical regulatory clearances.",
      icon: Stethoscope,
    },
    {
      id: "events",
      label: "Events & Live Production",
      desc: "Run of show cue advancement, crew geo-roster, loading bay vendor routing, and budget tracking.",
      icon: Calendar,
    },
    {
      id: "apparel",
      label: "Apparel & Technical Garments",
      desc: "Graded size-run tech packs, cut-make-trim pipeline, and automated BOM costing margin sheets.",
      icon: Shirt,
    },
    {
      id: "hospitality",
      label: "Hospitality & Kiosk POS",
      desc: "Point of Sale counter terminal, automated ingredient depletion, and shift cash drawer handoffs.",
      icon: Coffee,
    },
  ];

  const toggleExpansion = (arch: Archetype) => {
    if (arch === profile.primaryArchetype) return; // Primary archetype is always enabled
    let next: Archetype[];
    if (profile.expandedArchetypes.includes(arch)) {
      next = profile.expandedArchetypes.filter((a) => a !== arch);
    } else {
      next = [...profile.expandedArchetypes, arch];
    }
    setProfile({ ...profile, expandedArchetypes: next });
  };

  const handleFinish = () => {
    const finalProfile: CompanyProfile = {
      ...profile,
      configuredAt: new Date().toISOString().substring(0, 10),
    };

    try {
      localStorage.setItem("mesh_company_profile_v1", JSON.stringify(finalProfile));
      localStorage.setItem("mesh_company_setup_completed", "true");
    } catch {
      // storage quota fallback
    }

    const currentOp = OperatorStore.getActiveOperator();
    if (currentOp.badgeId === "ADM-GLOBAL") {
      OperatorStore.setCustomArchetypes(finalProfile.expandedArchetypes);
    }

    window.dispatchEvent(new CustomEvent("mesh-company-configured", { detail: finalProfile }));
    if (onComplete) onComplete(finalProfile);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-md p-4 animate-in fade-in select-none">
      <div className="relative w-full max-w-2xl bg-card border border-border/80 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Wizard Top Header */}
        <div className="px-6 py-4 border-b border-border/80 flex items-center justify-between bg-muted/30">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shadow-inner">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-extrabold text-foreground tracking-tight">
                  Company Setup & Sector Expansion Wizard
                </h2>
                <Badge variant="outline" className="text-[10px] uppercase font-mono px-2 py-0">
                  Step {step} of 4
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                Provision organization profile, primary sector, and multi-archetype growth
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="h-8 w-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Wizard Step Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* STEP 1: ORGANIZATION & FACILITY */}
          {step === 1 && (
            <div className="space-y-4 animate-in fade-in">
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-foreground">Step 1: Facility Profile & Governance</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Enter your legal entity and quality certifications tied to generated Device History Records (eDHR).
                </p>
              </div>

              <div className="space-y-3 pt-2">
                <div>
                  <Label className="text-xs font-semibold">Legal Entity Name</Label>
                  <Input
                    value={profile.companyName}
                    onChange={(e) => setProfile({ ...profile, companyName: e.target.value })}
                    className="mt-1 text-xs h-9"
                    placeholder="e.g. Jayon Surgical Systems Pvt. Ltd."
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs font-semibold">Facility Unit / Campus</Label>
                    <Input
                      value={profile.facilityUnit}
                      onChange={(e) => setProfile({ ...profile, facilityUnit: e.target.value })}
                      className="mt-1 text-xs h-9"
                      placeholder="e.g. Unit 1: Implants & Cleanroom"
                    />
                  </div>
                  <div>
                    <Label className="text-xs font-semibold">GS1 UDI Prefix</Label>
                    <Input
                      value={profile.gs1Prefix}
                      onChange={(e) => setProfile({ ...profile, gs1Prefix: e.target.value })}
                      className="mt-1 text-xs h-9 font-mono"
                      placeholder="e.g. 8901234"
                    />
                  </div>
                </div>

                <div>
                  <Label className="text-xs font-semibold">Quality & Regulatory Standard</Label>
                  <Input
                    value={profile.qualityStandard}
                    onChange={(e) => setProfile({ ...profile, qualityStandard: e.target.value })}
                    className="mt-1 text-xs h-9"
                    placeholder="e.g. ISO 13485:2016, 21 CFR Part 11"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: PRIMARY ARCHETYPE */}
          {step === 2 && (
            <div className="space-y-4 animate-in fade-in">
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-foreground">Step 2: Core Starting Archetype</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Select the primary operational model for this facility. By default, Jayon Surgical operates as Manufacturing & Production.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {archetypesList.map((item) => {
                  const Icon = item.icon;
                  const isSelected = profile.primaryArchetype === item.id;
                  return (
                    <div
                      key={item.id}
                      onClick={() =>
                        setProfile({
                          ...profile,
                          primaryArchetype: item.id,
                          expandedArchetypes: [item.id],
                        })
                      }
                      className={`p-3.5 rounded-2xl border cursor-pointer transition-all duration-150 flex flex-col justify-between gap-2.5 ${
                        isSelected
                          ? "border-primary bg-primary/10 shadow-sm ring-1 ring-primary"
                          : "border-border/70 hover:border-border hover:bg-muted/30"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`h-8 w-8 rounded-xl flex items-center justify-center shrink-0 ${
                            isSelected ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-bold text-xs text-foreground truncate">{item.label}</div>
                          {item.id === "manufacturing" && (
                            <Badge variant="outline" className="text-[9px] px-1.5 py-0 bg-primary/10 text-primary border-primary/20">
                              Core Facility
                            </Badge>
                          )}
                        </div>
                      </div>
                      <p className="text-[11px] text-muted-foreground line-clamp-2 leading-relaxed">{item.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 3: SECTOR EXPANSION */}
          {step === 3 && (
            <div className="space-y-4 animate-in fade-in">
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-foreground">Step 3: Multi-Sector Expansion</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  As your enterprise scales beyond manufacturing into medical contracting, hospital services, or apparel, enable additional operational strands.
                </p>
              </div>

              <div className="space-y-2.5 pt-2">
                {archetypesList.map((item) => {
                  const Icon = item.icon;
                  const isPrimary = profile.primaryArchetype === item.id;
                  const isEnabled = profile.expandedArchetypes.includes(item.id);

                  return (
                    <div
                      key={item.id}
                      onClick={() => !isPrimary && toggleExpansion(item.id)}
                      className={`p-3 rounded-xl border flex items-center justify-between gap-3 transition-colors ${
                        isPrimary
                          ? "bg-primary/5 border-primary/40 cursor-default"
                          : isEnabled
                          ? "bg-muted/40 border-primary/50 cursor-pointer"
                          : "bg-background border-border/70 hover:bg-muted/20 cursor-pointer opacity-75"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${
                            isEnabled ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-xs text-foreground truncate">{item.label}</span>
                            {isPrimary && (
                              <Badge variant="outline" className="text-[9px] px-1 py-0 bg-primary/10 text-primary font-mono">
                                Primary Core
                              </Badge>
                            )}
                          </div>
                          <p className="text-[11px] text-muted-foreground truncate">{item.desc}</p>
                        </div>
                      </div>

                      <div className="shrink-0">
                        {isPrimary ? (
                          <Badge variant="outline" className="text-[10px] text-emerald-600 bg-emerald-500/10 border-emerald-500/30">
                            Always Active
                          </Badge>
                        ) : isEnabled ? (
                          <Button size="sm" variant="outline" className="h-7 text-xs gap-1 border-primary/40 text-primary">
                            <Check className="h-3 w-3" /> Enabled
                          </Button>
                        ) : (
                          <Button size="sm" variant="ghost" className="h-7 text-xs text-muted-foreground">
                            + Add Sector
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 4: CLEARANCE GOVERNANCE */}
          {step === 4 && (
            <div className="space-y-4 animate-in fade-in">
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-foreground">Step 4: Clearance & Administrator Provisioning</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Verify the dual-administrator governance structure. Plant Director holds manufacturing-only clearance, while Executive Chairman holds multi-sector governance.
                </p>
              </div>

              <div className="space-y-3 pt-2">
                <Card className="p-3.5 border-border/80 bg-muted/20">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-bold text-xs text-foreground">Director Swaminathan (ADM-MFG)</div>
                      <div className="text-[11px] text-muted-foreground">Plant Director · PIN: 1111</div>
                    </div>
                    <Badge variant="outline" className="text-[10px] bg-blue-500/10 text-blue-600 border-blue-500/20 font-bold">
                      Manufacturing Only
                    </Badge>
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-2 leading-relaxed">
                    Dedicated strictly to shopfloor execution, CNC fleet, raw material crib, ISO cleanroom, and QA eDHR release.
                  </p>
                </Card>

                <Card className="p-3.5 border-border/80 bg-muted/20">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-bold text-xs text-foreground">Dr. Vikram Sethi (ADM-GLOBAL)</div>
                      <div className="text-[11px] text-muted-foreground">Executive Chairman · PIN: 8888</div>
                    </div>
                    <Badge variant="outline" className="text-[10px] bg-purple-500/10 text-purple-600 border-purple-500/20 font-bold">
                      Multi-Sector Super Admin
                    </Badge>
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-2 leading-relaxed">
                    Authorized across all {profile.expandedArchetypes.length} enabled sector strands with company-wide administrative authority.
                  </p>
                </Card>
              </div>
            </div>
          )}
        </div>

        {/* Wizard Footer Navigation */}
        <div className="px-6 py-4 border-t border-border/80 bg-muted/20 flex items-center justify-between">
          {step > 1 ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setStep((prev) => (prev - 1) as any)}
              className="h-9 px-3 text-xs gap-1.5"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back
            </Button>
          ) : (
            <div />
          )}

          {step < 4 ? (
            <Button
              size="sm"
              onClick={() => setStep((prev) => (prev + 1) as any)}
              className="h-9 px-4 text-xs font-bold gap-1.5 bg-primary text-primary-foreground"
            >
              Next Step <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          ) : (
            <Button
              size="sm"
              onClick={handleFinish}
              className="h-9 px-4 text-xs font-bold gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs"
            >
              <Check className="h-3.5 w-3.5" /> Save Configuration & Apply
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
