"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GoalObjective } from "@/types/mesh-goals";
import { GoalsStore, initialGoals } from "@/lib/goals-store";
import { Target, TrendingUp, CheckCircle2, AlertTriangle, Sparkles, Award } from "lucide-react";

export function StrategicOkrWidget() {
  const [goals, setGoals] = useState<GoalObjective[]>(initialGoals);

  useEffect(() => {
    setGoals(GoalsStore.getGoals());
    const unsub = GoalsStore.subscribe(() => {
      setGoals(GoalsStore.getGoals());
    });
    return () => unsub();
  }, []);

  const handleBumpProgress = (id: string, current: number) => {
    const next = current >= 100 ? 50 : Math.min(100, current + 10);
    GoalsStore.updateProgress(id, next);
  };

  return (
    <Card className="border border-border/80 bg-card shadow-xs rounded-2xl overflow-hidden">
      <CardHeader className="pb-3 border-b border-border/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <Target className="h-4 w-4 text-primary" /> Strategic Facility Objectives & OKRs
          </CardTitle>
          <CardDescription className="text-[11px]">
            Gauzy-inspired OKR tracking for ISO 13485 quality, FAI yield, and PSI delivery targets.
          </CardDescription>
        </div>
        <Badge variant="outline" className="text-[10px] font-mono bg-primary/10 text-primary border-primary/20 w-fit">
          Q4 2026 Active Cycle
        </Badge>
      </CardHeader>

      <CardContent className="pt-4 space-y-3.5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {goals.map((goal) => {
            const isExceeded = goal.status === "exceeded";
            const isAtRisk = goal.status === "at_risk";

            return (
              <div
                key={goal.id}
                className="p-3.5 rounded-xl border border-border/70 bg-muted/20 hover:border-primary/40 transition-all space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-0.5">
                    <span className="text-[9px] uppercase font-mono font-bold text-muted-foreground tracking-wider">
                      {goal.category.replace("_", " ")}
                    </span>
                    <h4 className="text-xs font-bold text-foreground leading-snug">
                      {goal.title}
                    </h4>
                  </div>
                  <Badge
                    variant="outline"
                    className={`text-[9px] font-mono font-semibold uppercase shrink-0 ${
                      isExceeded
                        ? "bg-purple-500/10 text-purple-600 border-purple-500/30"
                        : isAtRisk
                        ? "bg-rose-500/10 text-rose-600 border-rose-500/30"
                        : "bg-emerald-500/10 text-emerald-600 border-emerald-500/30"
                    }`}
                  >
                    {goal.status.replace("_", " ")}
                  </Badge>
                </div>

                {/* Progress Bar & Percentage */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-[10px] font-mono">
                    <span className="text-muted-foreground">Owner: {goal.ownerName}</span>
                    <span className="font-bold text-foreground">{goal.progressPct}%</span>
                  </div>
                  <div className="h-2 w-full bg-muted/60 rounded-full overflow-hidden border border-border/40">
                    <div
                      className={`h-full transition-all duration-300 rounded-full ${
                        isExceeded
                          ? "bg-purple-600"
                          : isAtRisk
                          ? "bg-rose-500"
                          : "bg-emerald-500"
                      }`}
                      style={{ width: `${Math.min(100, goal.progressPct)}%` }}
                    />
                  </div>
                </div>

                {/* Key Results Breakdown */}
                <div className="space-y-1 pt-1 border-t border-border/40">
                  {goal.keyResults.map((kr) => (
                    <div key={kr.id} className="flex justify-between items-center text-[10px] text-muted-foreground">
                      <span className="truncate pr-2">{kr.metricName}</span>
                      <span className="font-mono font-semibold text-foreground shrink-0">
                        {kr.currentVal} / {kr.targetVal} {kr.unit}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-1 flex justify-end">
                  <Button
                    size="xs"
                    variant="ghost"
                    onClick={() => handleBumpProgress(goal.id, goal.progressPct)}
                    className="h-6 px-2 text-[10px] text-primary hover:bg-primary/10 font-semibold"
                  >
                    + Progress Step
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
