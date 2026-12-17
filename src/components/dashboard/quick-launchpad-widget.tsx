"use client";

import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TerminalRole } from "@/types/mesh-terminal";
import { isRouteAllowed } from "@/lib/rbac";
import {
  Box,
  AlertTriangle,
  Wrench,
  Package,
  Timer,
  Lock,
  ArrowRight,
  Zap,
} from "lucide-react";

export function QuickLaunchpadWidget({ userRole = "operator" }: { userRole?: TerminalRole }) {
  const allActions = [
    {
      id: "orders",
      title: "Work Orders & Runcards",
      desc: "Advance stage or print eDHR traveler",
      href: "/orders",
      hotkey: "Alt + O",
      icon: Box,
      color: "text-blue-600 bg-blue-500/10 border-blue-500/20",
    },
    {
      id: "ncr",
      title: "Log Quality NCR",
      desc: "Quarantine out-of-spec feature",
      href: "/quality/ncr",
      hotkey: "Alt + Q",
      icon: AlertTriangle,
      color: "text-rose-600 bg-rose-500/10 border-rose-500/20",
    },
    {
      id: "breakdown",
      title: "Report Machine Breakdown",
      desc: "Halt station & alert maintenance",
      href: "/maintenance",
      hotkey: "Alt + M",
      icon: Wrench,
      color: "text-amber-600 bg-amber-500/10 border-amber-500/20",
    },
    {
      id: "tooling",
      title: "Request Tooling / Inserts",
      desc: "Sandvik endmills & carbide drills",
      href: "/store/tooling",
      hotkey: "Alt + L",
      icon: Package,
      color: "text-indigo-600 bg-indigo-500/10 border-indigo-500/20",
    },
    {
      id: "timesheets",
      title: "Shift Punch Timesheets",
      desc: "Review daily rate cards & logs",
      href: "/timesheets",
      hotkey: "Alt + T",
      icon: Timer,
      color: "text-emerald-600 bg-emerald-500/10 border-emerald-500/20",
    },
    {
      id: "lock",
      title: "Lock Kiosk / Switch Operator",
      desc: "Enter 4-digit PIN or RFID tap",
      onClick: () => window.dispatchEvent(new Event("mesh-lock-kiosk")),
      hotkey: "Alt + K",
      icon: Lock,
      color: "text-purple-600 bg-purple-500/10 border-purple-500/20",
    },
  ];

  const actions = allActions.filter((act) => !act.href || isRouteAllowed(act.href, userRole));

  return (
    <Card className="rounded-2xl border border-border/80 bg-card/80 shadow-xs taste-card overflow-hidden">
      <CardHeader className="p-4 pb-2 border-b border-border/70 flex flex-row items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold">
            <Zap className="h-4 w-4" />
          </div>
          <div>
            <CardTitle className="text-sm font-bold text-foreground">Operational Action Launchpad</CardTitle>
            <CardDescription className="text-xs">Rapid triggers for shopfloor execution and quality interlocks</CardDescription>
          </div>
        </div>
        <Badge variant="outline" className="text-[10px] font-mono hidden sm:inline-flex">
          Hotkeys Active
        </Badge>
      </CardHeader>

      <CardContent className="p-4 pt-3.5">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {actions.map((act) => {
            const Icon = act.icon;
            const content = (
              <div className="h-full p-3 rounded-xl border border-border/70 bg-muted/20 hover:bg-muted/40 hover:border-primary/40 transition-all flex flex-col justify-between gap-2.5 active:scale-[0.97] group cursor-pointer">
                <div className="flex items-center justify-between">
                  <div className={`h-8 w-8 rounded-lg ${act.color} flex items-center justify-center border shrink-0 transition-transform group-hover:scale-105`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <kbd className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-muted/80 text-muted-foreground border border-border/60">
                    {act.hotkey}
                  </kbd>
                </div>
                <div>
                  <div className="font-bold text-xs text-foreground group-hover:text-primary transition-colors leading-snug line-clamp-1">
                    {act.title}
                  </div>
                  <p className="text-[10px] text-muted-foreground line-clamp-1 mt-0.5">{act.desc}</p>
                </div>
              </div>
            );

            if (act.href) {
              return (
                <Link key={act.id} href={act.href} className="block h-full">
                  {content}
                </Link>
              );
            }

            return (
              <div key={act.id} onClick={act.onClick} className="block h-full">
                {content}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
