"use client";

import { useState, useEffect } from "react";
import { MeshMailStore } from "@/lib/mail-store";
import { CommunicationModulesConfig } from "@/types/mesh-mail";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  MessageSquare,
  Mail,
  Calendar,
  Users,
  Sparkles,
  Check,
  ShieldCheck,
  Sliders,
} from "lucide-react";

export function CommunicationModulesCard() {
  const [config, setConfig] = useState<CommunicationModulesConfig>(
    MeshMailStore.getState().modulesConfig
  );
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const unsub = MeshMailStore.subscribe(() => {
      setConfig({ ...MeshMailStore.getState().modulesConfig });
    });
    return unsub;
  }, []);

  const handleToggle = (key: keyof CommunicationModulesConfig) => {
    const nextVal = !config[key];
    MeshMailStore.updateModulesConfig({ [key]: nextVal });
    setToast(`Module configuration updated.`);
    setTimeout(() => setToast(null), 2500);
  };

  const handleApplyPreset = (preset: "shopfloor_kiosk" | "office_quality" | "executive_suite") => {
    if (preset === "shopfloor_kiosk") {
      MeshMailStore.updateModulesConfig({
        chatEnabled: true,
        agenticActionsEnabled: true,
        mailEnabled: false,
        calendarEnabled: false,
        directoryEnabled: false,
        preset: "shopfloor_kiosk",
      });
      setToast("Preset applied: Shopfloor Kiosk (Chat-Only).");
    } else if (preset === "office_quality") {
      MeshMailStore.updateModulesConfig({
        chatEnabled: true,
        agenticActionsEnabled: true,
        mailEnabled: true,
        calendarEnabled: true,
        directoryEnabled: true,
        preset: "office_quality",
      });
      setToast("Preset applied: Office & Quality (Full Suite).");
    } else {
      MeshMailStore.updateModulesConfig({
        chatEnabled: true,
        agenticActionsEnabled: true,
        mailEnabled: true,
        calendarEnabled: true,
        directoryEnabled: true,
        preset: "executive_suite",
      });
      setToast("Preset applied: Executive Leadership Suite.");
    }
    setTimeout(() => setToast(null), 2500);
  };

  return (
    <Card className="border-border/80 shadow-xs">
      <CardHeader className="pb-3 border-b border-border/70">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Sliders className="h-4 w-4 text-primary" />
              Communication & Collaboration Modules (Chat & Company Mail)
            </CardTitle>
            <CardDescription className="text-xs">
              Configure real-time shopfloor chat, enterprise 3-pane email, plant calendar, and contacts per workstation profile.
            </CardDescription>
          </div>
          {toast && (
            <Badge variant="outline" className="text-xs text-emerald-600 border-emerald-500/40 bg-emerald-500/10 font-medium">
              {toast}
            </Badge>
          )}
        </div>
      </CardHeader>

      <CardContent className="pt-4 space-y-4 text-xs">
        {/* Preset Selector */}
        <div className="flex items-center gap-2 p-2.5 rounded-xl bg-muted/40 border border-border/60 overflow-x-auto">
          <span className="text-[11px] font-semibold text-muted-foreground shrink-0">
            Profile Presets:
          </span>
          <button
            type="button"
            onClick={() => handleApplyPreset("shopfloor_kiosk")}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors shrink-0 ${
              config.preset === "shopfloor_kiosk"
                ? "bg-background text-foreground shadow-xs font-semibold"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            🏭 Shopfloor Kiosk (Chat-Only)
          </button>
          <button
            type="button"
            onClick={() => handleApplyPreset("office_quality")}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors shrink-0 ${
              config.preset === "office_quality"
                ? "bg-background text-foreground shadow-xs font-semibold"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            📋 Office & Quality (Full Suite)
          </button>
          <button
            type="button"
            onClick={() => handleApplyPreset("executive_suite")}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors shrink-0 ${
              config.preset === "executive_suite"
                ? "bg-background text-foreground shadow-xs font-semibold"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            💼 Executive Leadership
          </button>
        </div>

        {/* Modules Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {/* Module 1: Chatto Chat */}
          <div className="p-3 rounded-xl border border-border/70 bg-card flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <MessageSquare className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="font-semibold text-xs text-foreground truncate">Chatto Team Chat</div>
                <div className="text-[11px] text-muted-foreground truncate">Real-time channels, DMs & threads</div>
              </div>
            </div>
            <Button
              size="xs"
              variant={config.chatEnabled ? "default" : "outline"}
              onClick={() => handleToggle("chatEnabled")}
              className="text-xs h-7"
            >
              {config.chatEnabled ? "Enabled" : "Disabled"}
            </Button>
          </div>

          {/* Module 2: Buzz Agentic Actions */}
          <div className="p-3 rounded-xl border border-border/70 bg-card flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <Sparkles className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="font-semibold text-xs text-foreground truncate">Buzz Agentic Actions</div>
                <div className="text-[11px] text-muted-foreground truncate">/runcard, /machine & /ncr slash cards</div>
              </div>
            </div>
            <Button
              size="xs"
              variant={config.agenticActionsEnabled ? "default" : "outline"}
              onClick={() => handleToggle("agenticActionsEnabled")}
              className="text-xs h-7"
            >
              {config.agenticActionsEnabled ? "Enabled" : "Disabled"}
            </Button>
          </div>

          {/* Module 3: MESH Company Email */}
          <div className="p-3 rounded-xl border border-border/70 bg-card flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="h-8 w-8 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
                <Mail className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="font-semibold text-xs text-foreground truncate">MESH Company Email (3-Pane)</div>
                <div className="text-[11px] text-muted-foreground truncate">Standard folders, drafts & dual view</div>
              </div>
            </div>
            <Button
              size="xs"
              variant={config.mailEnabled ? "default" : "outline"}
              onClick={() => handleToggle("mailEnabled")}
              className="text-xs h-7"
            >
              {config.mailEnabled ? "Enabled" : "Disabled"}
            </Button>
          </div>

          {/* Module 4: Plant Calendar */}
          <div className="p-3 rounded-xl border border-border/70 bg-card flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="h-8 w-8 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
                <Calendar className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="font-semibold text-xs text-foreground truncate">Plant Calendar & Agenda</div>
                <div className="text-[11px] text-muted-foreground truncate">O.T. surgeries, audits & PM windows</div>
              </div>
            </div>
            <Button
              size="xs"
              variant={config.calendarEnabled ? "default" : "outline"}
              onClick={() => handleToggle("calendarEnabled")}
              className="text-xs h-7"
            >
              {config.calendarEnabled ? "Enabled" : "Disabled"}
            </Button>
          </div>

          {/* Module 5: Contacts Directory */}
          <div className="p-3 rounded-xl border border-border/70 bg-card flex items-center justify-between gap-3 md:col-span-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="h-8 w-8 rounded-lg bg-indigo-500/10 text-indigo-500 flex items-center justify-center shrink-0">
                <Users className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="font-semibold text-xs text-foreground truncate">Clinical & Supplier Directory</div>
                <div className="text-[11px] text-muted-foreground truncate">Surgeon contacts, titanium raw material vendors & Notified Body auditors</div>
              </div>
            </div>
            <Button
              size="xs"
              variant={config.directoryEnabled ? "default" : "outline"}
              onClick={() => handleToggle("directoryEnabled")}
              className="text-xs h-7"
            >
              {config.directoryEnabled ? "Enabled" : "Disabled"}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
