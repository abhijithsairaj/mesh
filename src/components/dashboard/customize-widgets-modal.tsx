"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DashboardWidgetConfig, DashboardWidgetId } from "@/types/mesh-dashboard";
import { DashboardStore } from "@/lib/dashboard-store";
import { X, SlidersHorizontal, Check, RotateCcw } from "lucide-react";

interface CustomizeWidgetsModalProps {
  isOpen: boolean;
  onClose: () => void;
  widgets: DashboardWidgetConfig[];
}

export function CustomizeWidgetsModal({ isOpen, onClose, widgets }: CustomizeWidgetsModalProps) {
  if (!isOpen) return null;

  const handleToggle = (id: DashboardWidgetId) => {
    DashboardStore.toggleWidget(id);
  };

  const handleReset = () => {
    DashboardStore.resetToDefault();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
      <div className="relative w-full max-w-lg bg-card border border-border/80 rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="p-4 border-b border-border/80 flex items-center justify-between bg-muted/30">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
              <SlidersHorizontal className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-foreground">Customize Dashboard Widgets</h2>
              <p className="text-xs text-muted-foreground">Select glancable modules to show on your cockpit</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="h-8 w-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Widgets List */}
        <div className="p-4 overflow-y-auto space-y-2.5">
          {widgets.map((widget) => (
            <div
              key={widget.id}
              onClick={() => handleToggle(widget.id)}
              className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                widget.enabled
                  ? "bg-primary/5 border-primary/40 shadow-2xs"
                  : "bg-muted/20 border-border/60 opacity-60 hover:opacity-100"
              }`}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-xs text-foreground">{widget.title}</span>
                  <Badge variant="outline" className="text-[9px] uppercase font-mono px-1 py-0 bg-muted/40">
                    {widget.category}
                  </Badge>
                </div>
                <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-1">{widget.description}</p>
              </div>

              <div
                className={`h-5 w-9 rounded-full transition-colors flex items-center p-0.5 shrink-0 ${
                  widget.enabled ? "bg-primary justify-end" : "bg-muted justify-start"
                }`}
              >
                <div className="h-4 w-4 rounded-full bg-white shadow-xs" />
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-border/80 bg-muted/20 flex items-center justify-between">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleReset}
            className="h-7 text-xs gap-1 text-muted-foreground hover:text-foreground"
          >
            <RotateCcw className="h-3 w-3" /> Reset Default
          </Button>

          <Button
            type="button"
            size="sm"
            onClick={onClose}
            className="h-8 text-xs font-bold bg-primary text-primary-foreground px-4"
          >
            Done
          </Button>
        </div>
      </div>
    </div>
  );
}
