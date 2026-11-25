"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TerminalOperator, Archetype } from "@/types/mesh-terminal";
import { OperatorStore, defaultBaseOperators } from "@/lib/operator-store";
import { moduleCards } from "@/lib/home-module-data";
import {
  LayoutDashboard,
  Box,
  CalendarClock,
  Cpu,
  ArrowRight,
  Activity,
  ShieldCheck,
  FolderKanban,
  MessageSquare,
  Wrench,
  Clock,
  Building2,
} from "lucide-react";

export default function MeshLandingPage() {
  const [operator, setOperator] = useState<TerminalOperator>(defaultBaseOperators[3]);
  const [activeArchetypes, setActiveArchetypes] = useState<Archetype[]>(["manufacturing"]);

  useEffect(() => {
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

    window.addEventListener("mesh-operator-changed", opHandler);
    window.addEventListener("mesh-archetypes-changed", archHandler);

    return () => {
      unsubStore();
      window.removeEventListener("mesh-operator-changed", opHandler);
      window.removeEventListener("mesh-archetypes-changed", archHandler);
    };
  }, []);

  const userRole = operator.role || "operator";

  // Filter modules visible to this user
  const visibleCards = moduleCards.filter((c) => {
    const roleMatches = c.roles.includes(userRole);
    const archetypeMatches = c.archetype === "universal" || activeArchetypes.includes(c.archetype as Archetype);
    return roleMatches && archetypeMatches;
  });

  return (
    <MeshShell>
      <div className="space-y-8 max-w-7xl mx-auto pb-10">
        {/* Banner Section with dynamic role context */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-border/80">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-bold uppercase tracking-widest text-primary bg-primary/10 px-2.5 py-1 rounded-md">
                Jayon Surgical Systems
              </span>
              <Badge variant="outline" className="text-xs px-2.5 py-0.5">
                Facility Unit 1: Implants & Cleanroom
              </Badge>
              <Badge
                variant="outline"
                className={`text-xs uppercase font-mono px-2 py-0.5 font-bold ${
                  userRole === "admin"
                    ? "bg-purple-500/10 text-purple-600 border-purple-500/30"
                    : userRole === "supervisor"
                    ? "bg-amber-500/10 text-amber-600 border-amber-500/30"
                    : "bg-emerald-500/10 text-emerald-600 border-emerald-500/30"
                }`}
              >
                Clearance: {userRole}
              </Badge>
            </div>
            <h1 className="text-3xl lg:text-4xl font-extrabold tracking-tight text-foreground">
              MESH Enterprise Operations Platform
            </h1>
            <p className="text-sm text-muted-foreground max-w-2xl leading-relaxed">
              Medical grade execution system compliant with ISO 13485:2016 and 21 CFR Part 11. Custom cranial implants, spinal pedicle screws, real-time CNC telemetry, and sterile packaging.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link href="/dashboard">
              <Button size="lg" className="gap-2 text-xs font-semibold px-4 h-10 shadow-xs active:scale-[0.97]">
                <LayoutDashboard className="h-4 w-4" /> Open User Dashboard
              </Button>
            </Link>
            {userRole === "operator" ? (
              <>
                <Link href="/production">
                  <Button size="lg" variant="outline" className="gap-2 text-xs font-semibold px-4 h-10 border-border/80 active:scale-[0.97]">
                    <Cpu className="h-4 w-4" /> Open Floor Kiosk
                  </Button>
                </Link>
                <Link href="/chat">
                  <Button size="lg" variant="outline" className="gap-2 text-xs font-medium px-4 h-10 border-border/80 active:scale-[0.97]">
                    <MessageSquare className="h-4 w-4 text-primary" /> Team Chat
                  </Button>
                </Link>
              </>
            ) : userRole === "supervisor" ? (
              <>
                <Link href="/projects">
                  <Button size="lg" variant="outline" className="gap-2 text-xs font-semibold px-4 h-10 border-border/80 active:scale-[0.97]">
                    <FolderKanban className="h-4 w-4" /> Projects & To-Dos
                  </Button>
                </Link>
                <Link href="/supervisor">
                  <Button size="lg" variant="outline" className="gap-2 text-xs font-medium px-4 h-10 border-border/80 active:scale-[0.97]">
                    <CalendarClock className="h-4 w-4" /> Dispatch
                  </Button>
                </Link>
              </>
            ) : (
              <>
                <Link href="/projects">
                  <Button size="lg" variant="outline" className="gap-2 text-xs font-semibold px-4 h-10 border-border/80 active:scale-[0.97]">
                    <FolderKanban className="h-4 w-4" /> Projects & Tasks
                  </Button>
                </Link>
                <Link href="/executive">
                  <Button size="lg" variant="outline" className="gap-2 text-xs font-medium px-4 h-10 border-border/80 active:scale-[0.97]">
                    <LayoutDashboard className="h-4 w-4" /> Executive Cockpit
                  </Button>
                </Link>
                <Link href="/settings">
                  <Button size="lg" variant="outline" className="gap-2 text-xs font-medium px-4 h-10 border-border/80 active:scale-[0.97]">
                    <Building2 className="h-4 w-4 text-primary" /> Setup & Archetypes
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Live Factory Telemetry Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-card/80 border-border/80 shadow-xs taste-card">
            <CardHeader className="pb-1.5 pt-4 px-4">
              <CardDescription className="text-xs font-medium flex items-center justify-between text-muted-foreground">
                <span>Active Work Orders</span>
                <Activity className="h-4 w-4 text-primary" />
              </CardDescription>
              <CardTitle className="text-2xl font-black text-foreground pt-0.5 tracking-tight">
                4 Orders
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-3.5">
              <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-rose-500 shrink-0"></span>
                <span><strong>1 PSI Emergency:</strong> Cranial Mesh</span>
              </p>
            </CardContent>
          </Card>

          <Card className="bg-card/80 border-border/80 shadow-xs taste-card">
            <CardHeader className="pb-1.5 pt-4 px-4">
              <CardDescription className="text-xs font-medium flex items-center justify-between text-muted-foreground">
                <span>Machine Fleet Utilization</span>
                <Cpu className="h-4 w-4 text-emerald-600" />
              </CardDescription>
              <CardTitle className="text-2xl font-black text-emerald-600 pt-0.5 tracking-tight">
                8 / 10 Active
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-3.5">
              <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0"></span>
                <span>Star Swiss SR-20R In Cycle</span>
              </p>
            </CardContent>
          </Card>

          <Card className="bg-card/80 border-border/80 shadow-xs taste-card">
            <CardHeader className="pb-1.5 pt-4 px-4">
              <CardDescription className="text-xs font-medium flex items-center justify-between text-muted-foreground">
                <span>Projects & To-Dos</span>
                <FolderKanban className="h-4 w-4 text-indigo-600" />
              </CardDescription>
              <CardTitle className="text-2xl font-black text-foreground pt-0.5 tracking-tight">
                4 Programs
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-3.5">
              <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-indigo-500 shrink-0"></span>
                <span>MDR Annex IX & PSI Active</span>
              </p>
            </CardContent>
          </Card>

          <Card className="bg-card/80 border-border/80 shadow-xs taste-card">
            <CardHeader className="pb-1.5 pt-4 px-4">
              <CardDescription className="text-xs font-medium flex items-center justify-between text-muted-foreground">
                <span>Quality & Compliance</span>
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
              </CardDescription>
              <CardTitle className="text-2xl font-black text-emerald-600 pt-0.5 tracking-tight">
                ISO 13485
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-3.5">
              <p className="text-xs text-emerald-600 font-medium">Class 7 Cleanroom Certified</p>
            </CardContent>
          </Card>
        </div>

        {/* Dynamic Module Grid Filtered by Role */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-foreground">
                {userRole === "operator"
                  ? "Assigned Operator Workstations"
                  : userRole === "supervisor"
                  ? "Supervisor Management & Dispatch"
                  : "All Facility Divisions & Cockpits"}
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Screens accessible based on your verified {userRole} authorization
              </p>
            </div>
            <Badge variant="outline" className="text-xs font-mono">
              {visibleCards.length} Accessible Screens
            </Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {visibleCards.map((card) => {
              const Icon = card.icon;
              return (
                <Link key={card.id} href={card.href} className="group block">
                  <Card className="h-full border-border/80 bg-card hover:border-primary/50 transition-all duration-150 ease-out hover:shadow-md flex flex-col justify-between taste-card">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between mb-2">
                        <div
                          className={`h-9 w-9 rounded-xl ${card.iconBg} ${card.iconColor} flex items-center justify-center transition-transform group-hover:scale-105`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <Badge variant="outline" className="text-[10px] font-semibold">
                          {card.badge}
                        </Badge>
                      </div>
                      <CardTitle className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">
                        {card.title}
                      </CardTitle>
                      <CardDescription className="text-xs leading-relaxed text-muted-foreground">
                        {card.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-2">
                      <div className="text-xs text-primary font-semibold flex items-center gap-1.5">
                        {card.actionText}{" "}
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </MeshShell>
  );
}
