"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  LayoutDashboard,
  Box,
  Receipt,
  Wallet,
  Contact,
  Stethoscope,
  MessageSquare,
  Mail,
  FolderKanban,
  Wrench,
  Timer,
  Settings,
  Users,
  AlertTriangle,
  Play,
  Pause,
  X,
  Command,
} from "lucide-react";

interface PaletteItem {
  id: string;
  title: string;
  category: "Navigation" | "Quick Action";
  href?: string;
  action?: () => void;
  icon: React.ComponentType<{ className?: string }>;
  shortcut?: string;
}

export function MeshCommandPalette() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement | null>(null);

  const items: PaletteItem[] = [
    // Navigation
    { id: "dash", title: "User Dashboard & Glancable Widgets", category: "Navigation", href: "/dashboard", icon: LayoutDashboard },
    { id: "projects", title: "Projects & Tasks / To-Do", category: "Navigation", href: "/projects", icon: FolderKanban, shortcut: "P" },
    { id: "invoices", title: "Client Invoicing & Billing", category: "Navigation", href: "/invoices", icon: Receipt },
    { id: "expenses", title: "Expense Claims & Reimbursements", category: "Navigation", href: "/expenses", icon: Wallet },
    { id: "clients", title: "Client Accounts CRM Directory", category: "Navigation", href: "/clients", icon: Contact },
    { id: "clinical", title: "Clinical Cases & Patient PSI Clearances", category: "Navigation", href: "/clinical", icon: Stethoscope },
    { id: "chat", title: "Team Chat & Channels", category: "Navigation", href: "/chat", icon: MessageSquare, shortcut: "C" },
    { id: "mail", title: "Company Mail & Clinical Inboxes", category: "Navigation", href: "/mail", icon: Mail, shortcut: "M" },
    { id: "orders", title: "Work Orders & Runcards", category: "Navigation", href: "/orders", icon: Box },
    { id: "timesheets", title: "Operator Timesheets & Punch Clock", category: "Navigation", href: "/timesheets", icon: Timer, shortcut: "T" },
    { id: "maintenance", title: "Preventative Maintenance & PM Routines", category: "Navigation", href: "/maintenance", icon: Wrench },
    { id: "people", title: "Operators & Terminal People Directory", category: "Navigation", href: "/people", icon: Users },
    { id: "settings", title: "Settings & Company Archetype Setup", category: "Navigation", href: "/settings", icon: Settings, shortcut: "S" },

    // Quick Actions
    {
      id: "act-sidebar",
      title: "Toggle Navigation Sidebar",
      category: "Quick Action",
      action: () => {
        let isCollapsed = false;
        try {
          isCollapsed = localStorage.getItem("mesh_sidebar_collapsed") === "true";
        } catch {
          // ignore
        }
        const next = !isCollapsed;
        try {
          localStorage.setItem("mesh_sidebar_collapsed", next ? "true" : "false");
        } catch {
          // ignore
        }
        window.dispatchEvent(new CustomEvent("mesh-sidebar-toggle", { detail: { isCollapsed: next } }));
      },
      icon: Command,
      shortcut: "Ctrl+B",
    },
    {
      id: "act-lock",
      title: "Switch User / Lock Kiosk",
      category: "Quick Action",
      action: () => {
        window.dispatchEvent(new Event("mesh-lock-kiosk"));
      },
      icon: Users,
    },
    {
      id: "act-fault",
      title: "Log Emergency Machine Breakdown",
      category: "Quick Action",
      action: () => {
        router.push("/maintenance");
      },
      icon: AlertTriangle,
    },
  ];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };

    const handleCustomOpen = () => {
      setIsOpen(true);
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("mesh-open-command-palette", handleCustomOpen);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("mesh-open-command-palette", handleCustomOpen);
    };
  }, []);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery("");
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const filtered = items.filter((item) =>
    item.title.toLowerCase().includes(query.toLowerCase()) ||
    item.category.toLowerCase().includes(query.toLowerCase())
  );

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (filtered.length > 0 ? (prev + 1) % filtered.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (filtered[selectedIndex]) {
        handleSelect(filtered[selectedIndex]);
      }
    }
  };

  const handleSelect = (item: PaletteItem) => {
    setIsOpen(false);
    if (item.href) {
      router.push(item.href);
    } else if (item.action) {
      item.action();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
      <div className="relative w-full max-w-xl bg-card border border-border/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[70vh]">
        {/* Search Bar */}
        <div className="p-3.5 border-b border-border/80 flex items-center gap-3 bg-background">
          <Search className="h-4 w-4 text-primary shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleInputKeyDown}
            placeholder="Search commands, workstations, actions... (or press Esc to exit)"
            className="w-full bg-transparent text-xs text-foreground placeholder:text-muted-foreground outline-hidden font-medium"
          />
          <kbd className="hidden sm:inline-flex text-[10px] font-mono px-1.5 py-0.5 rounded bg-muted text-muted-foreground border border-border/60">
            ESC
          </kbd>
        </div>

        {/* Results List */}
        <div className="p-2 overflow-y-auto space-y-1">
          {filtered.length === 0 ? (
            <div className="p-6 text-center text-xs text-muted-foreground">
              No matching commands or navigation routes found.
            </div>
          ) : (
            filtered.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelect(item)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`w-full p-2.5 rounded-xl transition-colors flex items-center justify-between gap-3 text-left group cursor-pointer ${
                    isSelected ? "bg-primary/10 border border-primary/20 text-foreground" : "hover:bg-muted/60 text-muted-foreground"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 transition-transform ${
                      isSelected ? "bg-primary text-primary-foreground scale-105" : "bg-primary/10 text-primary group-hover:scale-105"
                    }`}>
                      <Icon className="h-3.5 w-3.5" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold text-xs text-foreground truncate">{item.title}</div>
                      <span className="text-[10px] text-muted-foreground font-mono">{item.category}</span>
                    </div>
                  </div>

                  {item.shortcut && (
                    <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-muted/70 text-muted-foreground border border-border/60">
                      {item.shortcut}
                    </kbd>
                  )}
                </button>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-2.5 border-t border-border/60 bg-muted/20 text-[11px] text-muted-foreground flex items-center justify-between">
          <span>Use <kbd className="font-mono text-[10px]">↑</kbd> <kbd className="font-mono text-[10px]">↓</kbd> to navigate, <kbd className="font-mono text-[10px]">↵ Enter</kbd> to select</span>
          <span className="font-mono text-[10px]">MESH Spotlight v0.09</span>
        </div>
      </div>
    </div>
  );
}
