"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Cpu, LayoutDashboard } from "lucide-react";

export function LandingNavbar() {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="h-9 w-9 rounded-xl bg-primary text-primary-foreground flex items-center justify-center font-black text-base tracking-wider shadow-sm transition-transform group-hover:scale-105">
            M
          </div>
          <div className="leading-tight">
            <span className="font-extrabold text-sm tracking-tight text-foreground block">
              MESH
            </span>
            <span className="text-[10px] text-muted-foreground font-mono uppercase tracking-wider hidden sm:block">
              Manufacturing Execution
            </span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-xs font-medium text-muted-foreground">
          <a href="#features" className="hover:text-foreground transition-colors">
            Features
          </a>
          <a href="#shift-handover" className="hover:text-foreground transition-colors">
            Shift Handover
          </a>
          <a href="#roles" className="hover:text-foreground transition-colors">
            Role Workspaces
          </a>
          <a href="#modules" className="hover:text-foreground transition-colors">
            Platform Suite
          </a>
        </nav>

        <div className="flex items-center gap-2.5">
          <Link href="/production">
            <Button variant="outline" size="sm" className="h-9 text-xs font-semibold gap-1.5 hidden sm:inline-flex">
              <Cpu className="h-3.5 w-3.5 text-primary" />
              Floor Kiosk
            </Button>
          </Link>
          <Link href="/dashboard">
            <Button size="sm" className="h-9 text-xs font-semibold gap-1.5 shadow-xs">
              <LayoutDashboard className="h-3.5 w-3.5" />
              Open App
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
