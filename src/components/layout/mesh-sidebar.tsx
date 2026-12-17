"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Archetype, TerminalRole, TerminalOperator } from "@/types/mesh-terminal";
import { OperatorStore, defaultBaseOperators } from "@/lib/operator-store";
import { useCompanyProfile } from "@/lib/company-profile-store";
import { allNavGroups, NavGroup } from "./mesh-nav-data";
import {
  Building2,
  Settings,
  PanelLeftClose,
  PanelLeft,
  Layers,
} from "lucide-react";

export function MeshSidebar() {
  const pathname = usePathname();
  const companyProfile = useCompanyProfile();
  const [operator, setOperator] = useState<TerminalOperator>(defaultBaseOperators[3]);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activeArchetypes, setActiveArchetypes] = useState<Archetype[]>(["manufacturing"]);
  const [mounted, setMounted] = useState(false);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const activeItemRef = useRef<HTMLAnchorElement | null>(null);

  const toggleCollapse = useCallback(() => {
    setIsCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("mesh_sidebar_collapsed", next ? "true" : "false");
      } catch (e) {
        // ignore
      }
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent("mesh-sidebar-toggle", { detail: { isCollapsed: next } }));
      }, 0);
      return next;
    });
  }, []);

  // Auto-scroll active section to vertical center of sidepanel
  useEffect(() => {
    if (activeItemRef.current && scrollContainerRef.current) {
      const timer = setTimeout(() => {
        activeItemRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
          inline: "nearest",
        });
      }, 80);
      return () => clearTimeout(timer);
    }
  }, [pathname, isCollapsed]);

  useEffect(() => {
    setMounted(true);
    try {
      const activeOp = OperatorStore.getActiveOperator();
      if (activeOp) {
        setOperator(activeOp);
        if (activeOp.badgeId === "ADM-MFG") {
          setActiveArchetypes(["manufacturing"]);
        } else if (activeOp.activeArchetypes && activeOp.activeArchetypes.length > 0) {
          setActiveArchetypes(activeOp.activeArchetypes);
        } else {
          const savedArch = localStorage.getItem("mesh_active_archetypes");
          if (savedArch) setActiveArchetypes(JSON.parse(savedArch));
        }
      }

      const savedCollapsed = localStorage.getItem("mesh_sidebar_collapsed");
      if (savedCollapsed === "true") setIsCollapsed(true);
    } catch (e) {
      // ignore
    }

    const opHandler = (e: any) => {
      if (e.detail) {
        setOperator(e.detail);
        if (e.detail.badgeId === "ADM-MFG") {
          setActiveArchetypes(["manufacturing"]);
        } else if (e.detail.activeArchetypes && Array.isArray(e.detail.activeArchetypes)) {
          setActiveArchetypes(e.detail.activeArchetypes);
        }
      }
    };

    const archHandler = (e: any) => {
      if (e.detail) {
        const currentOp = OperatorStore.getActiveOperator();
        if (currentOp.badgeId === "ADM-MFG") {
          setActiveArchetypes(["manufacturing"]);
        } else {
          setActiveArchetypes(e.detail);
        }
      }
    };

    const sidebarHandler = (e: any) => {
      if (e.detail && typeof e.detail.isCollapsed === "boolean") {
        setIsCollapsed((curr) => (curr === e.detail.isCollapsed ? curr : e.detail.isCollapsed));
      }
    };

    const unsubStore = OperatorStore.subscribe(() => {
      const activeOp = OperatorStore.getActiveOperator();
      if (activeOp) {
        setOperator(activeOp);
        if (activeOp.badgeId === "ADM-MFG") {
          setActiveArchetypes(["manufacturing"]);
        } else if (activeOp.activeArchetypes && activeOp.activeArchetypes.length > 0) {
          setActiveArchetypes(activeOp.activeArchetypes);
        }
      }
    });

    const keyHandler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        toggleCollapse();
      }
    };

    window.addEventListener("mesh-operator-changed", opHandler);
    window.addEventListener("mesh-archetypes-changed", archHandler);
    window.addEventListener("mesh-sidebar-toggle", sidebarHandler);
    window.addEventListener("keydown", keyHandler);

    return () => {
      unsubStore();
      window.removeEventListener("mesh-operator-changed", opHandler);
      window.removeEventListener("mesh-archetypes-changed", archHandler);
      window.removeEventListener("mesh-sidebar-toggle", sidebarHandler);
      window.removeEventListener("keydown", keyHandler);
    };
  }, [toggleCollapse]);

  const userRole = operator.role || "operator";

  // Filter groups by user role and company-provisioned archetypes
  const visibleGroups = allNavGroups
    .filter((g) => g.archetype === "universal" || activeArchetypes.includes(g.archetype as Archetype))
    .map((g) => ({
      ...g,
      items: g.items.filter((item) => item.roles.includes(userRole)),
    }))
    .filter((g) => g.items.length > 0);

  return (
    <aside
      className={cn(
        "border-r border-border/70 bg-card/80 backdrop-blur-md flex flex-col h-screen sticky top-0 select-none transition-[width] duration-200 ease-in-out shrink-0 z-40",
        isCollapsed ? "w-[64px]" : "w-64"
      )}
    >
      {/* Brand Header */}
      <div className={cn("border-b border-border/80 flex items-center justify-between", isCollapsed ? "p-3.5" : "p-4")}>
        <Link href="/" className="flex items-center gap-2.5 group overflow-hidden" title="MESH Enterprise (Ctrl+B)">
          <div className="h-9 w-9 rounded-xl bg-primary flex items-center justify-center text-primary-foreground font-black text-lg tracking-wider shadow-sm transition-transform group-hover:scale-105 shrink-0">
            M
          </div>
          {!isCollapsed && (
            <div className="min-w-0">
              <div className="font-bold text-sm tracking-tight text-foreground flex items-center gap-1.5">
                <span>MESH</span>
              </div>
              <p className="text-[11px] text-muted-foreground flex items-center gap-1 font-medium truncate">
                <Building2 className="h-3 w-3 text-primary/70 shrink-0" />
                <span className="truncate">{companyProfile.companyName}</span>
              </p>
            </div>
          )}
        </Link>

        {/* Toggle Button */}
        <button
          onClick={toggleCollapse}
          className="h-7 w-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors active:scale-[0.95]"
          title={isCollapsed ? "Expand Sidebar (Ctrl+B)" : "Collapse to Rail (Ctrl+B)"}
        >
          {isCollapsed ? <PanelLeft className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
        </button>
      </div>

      {/* Nav Groups filtered by Role & Active Archetypes (Auto-scrolled to Center) */}
      <div
        ref={scrollContainerRef}
        className={cn("flex-1 overflow-y-auto space-y-5 scroll-smooth", isCollapsed ? "px-2 py-4" : "px-3.5 py-4")}
      >
        {visibleGroups.map((group) => {
          const isGroupActive = group.items.some(
            (item) => pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href))
          );

          return (
            <div key={group.label} className="space-y-1">
              {!isCollapsed ? (
                <div
                  className={cn(
                    "px-2.5 text-[10px] font-bold tracking-wider uppercase flex items-center justify-between transition-colors",
                    isGroupActive ? "text-primary font-extrabold" : "text-muted-foreground opacity-80"
                  )}
                >
                  <div className="flex items-center gap-1.5">
                    {isGroupActive && <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />}
                    <span>{group.label}</span>
                  </div>
                  {isGroupActive ? (
                    <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-primary/10 text-primary font-mono lowercase">
                      active
                    </span>
                  ) : group.archetype !== "universal" ? (
                    <span className="text-[9px] lowercase font-mono opacity-50">{group.archetype}</span>
                  ) : null}
                </div>
              ) : (
                <div className="h-px bg-border/60 mx-1 my-1.5" />
              )}

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      ref={isActive ? activeItemRef : undefined}
                      title={isCollapsed ? `${item.title}${item.badge ? ` (${item.badge})` : ""}` : undefined}
                      className={cn(
                        "flex items-center rounded-lg text-xs font-medium transition-[background-color,color,transform] duration-150 ease-out active:scale-[0.97] relative group",
                        isCollapsed ? "justify-center p-2.5" : "justify-between px-2.5 py-2",
                        isActive
                          ? "bg-primary text-primary-foreground shadow-xs font-semibold ring-1 ring-primary/40 ring-offset-1 ring-offset-background"
                          : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                      )}
                    >
                      <div className={cn("flex items-center", isCollapsed ? "justify-center" : "gap-2.5 min-w-0")}>
                        <Icon
                          className={cn(
                            "h-4 w-4 shrink-0 transition-transform group-hover:scale-105",
                            isActive ? "text-primary-foreground" : "text-muted-foreground"
                          )}
                        />
                        {!isCollapsed && <span className="truncate">{item.title}</span>}
                      </div>

                      {!isCollapsed && item.badge && (
                        <span
                          className={cn(
                            "text-[9px] font-semibold px-1.5 py-0.5 rounded-full shrink-0 font-mono",
                            isActive
                              ? "bg-primary-foreground/20 text-primary-foreground"
                              : "bg-muted text-muted-foreground"
                          )}
                        >
                          {item.badge}
                        </span>
                      )}

                      {isCollapsed && item.badge && (
                        <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-primary ring-2 ring-background" />
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer System Status & Settings Link */}
      <div className={cn("border-t border-border/80 bg-muted/20 space-y-2", isCollapsed ? "p-2 text-center" : "p-3")}>
        {userRole === "admin" ? (
          <Link
            href="/settings"
            title="Settings & Archetypes"
            className={cn(
              "flex items-center rounded-lg text-xs font-medium transition-colors",
              isCollapsed ? "justify-center p-2" : "justify-between px-2.5 py-1.5",
              pathname === "/settings"
                ? "bg-primary text-primary-foreground font-semibold"
                : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
            )}
          >
            <div className="flex items-center gap-2">
              <Settings className="h-4 w-4 shrink-0" />
              {!isCollapsed && <span>Settings</span>}
            </div>
            {!isCollapsed && <span className="text-[10px] font-mono opacity-80">v0.09</span>}
          </Link>
        ) : (
          <div
            className={cn(
              "rounded-lg bg-card border border-border/60 text-xs flex items-center gap-2",
              isCollapsed ? "justify-center p-2" : "justify-between px-2.5 py-1.5"
            )}
            title={`${operator.name} (${userRole})`}
          >
            <div className="flex items-center gap-1.5 min-w-0 flex-1">
              <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0"></span>
              {!isCollapsed && <span className="font-semibold text-foreground truncate">{operator.name}</span>}
            </div>
            {!isCollapsed && (
              <span className="text-[9px] uppercase font-mono font-bold text-muted-foreground shrink-0">
                {userRole}
              </span>
            )}
          </div>
        )}

        {!isCollapsed && (
          <div className="px-2 pt-1 flex items-center justify-between text-[10px] text-muted-foreground border-t border-border/40">
            <div className="flex items-center gap-1.5">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="font-medium text-foreground/80">Local Core</span>
            </div>
            <span className="font-mono text-[9px]">Port 3001</span>
          </div>
        )}
      </div>
    </aside>
  );
}
