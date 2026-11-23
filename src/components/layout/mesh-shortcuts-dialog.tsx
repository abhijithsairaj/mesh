"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { X, Keyboard, Command } from "lucide-react";

export function MeshShortcutsDialog() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Open on '?' when not typing inside an input/textarea
      const activeTag = (document.activeElement?.tagName || "").toLowerCase();
      if (e.key === "?" && activeTag !== "input" && activeTag !== "textarea") {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };

    const handleCustomOpen = () => setIsOpen(true);

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("mesh-open-shortcuts-dialog", handleCustomOpen);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("mesh-open-shortcuts-dialog", handleCustomOpen);
    };
  }, []);

  if (!isOpen) return null;

  const shortcuts = [
    { key: "Ctrl + K / ⌘K", desc: "Universal Command Palette & Spotlight Search" },
    { key: "Ctrl + B / ⌘B", desc: "Toggle Navigation Sidebar (Rail Icon Mode)" },
    { key: "Alt + T", desc: "Start / Pause Shift Work Timer" },
    { key: "Alt + K", desc: "Instant Kiosk Lock / Operator Switch (PIN)" },
    { key: "Alt + D", desc: "Jump to Glancable User Dashboard" },
    { key: "Alt + P", desc: "Jump to Machine Fleet & Kiosk" },
    { key: "Alt + O", desc: "Jump to Work Orders & Runcards" },
    { key: "? / Shift + /", desc: "Open Keyboard Hotkeys Cheatsheet" },
    { key: "Esc", desc: "Close any open modal, dialog, or drawer" },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
      <div className="relative w-full max-w-md bg-card border border-border/80 rounded-2xl shadow-xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-border/80 flex items-center justify-between bg-muted/30">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
              <Keyboard className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-foreground">Platform Keyboard Hotkeys</h2>
              <p className="text-xs text-muted-foreground">Fast navigation shortcuts for operators</p>
            </div>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="h-8 w-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Shortcuts List */}
        <div className="p-4 space-y-2.5">
          {shortcuts.map((sc) => (
            <div
              key={sc.key}
              className="p-2.5 rounded-xl border border-border/60 bg-muted/20 flex items-center justify-between gap-3 text-xs"
            >
              <span className="text-foreground font-medium">{sc.desc}</span>
              <kbd className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-md bg-muted text-foreground border border-border/70 shrink-0">
                {sc.key}
              </kbd>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-border/80 bg-muted/20 flex items-center justify-between text-xs text-muted-foreground">
          <span>Press <kbd className="font-mono text-[10px]">Esc</kbd> to close</span>
          <Button size="sm" onClick={() => setIsOpen(false)} className="h-7 text-xs px-3">
            Got it
          </Button>
        </div>
      </div>
    </div>
  );
}
