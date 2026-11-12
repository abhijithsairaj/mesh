"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TechPack } from "@/types/mesh-terminal";

interface ApparelTechpackCardsProps {
  techPacks: TechPack[];
}

export function ApparelTechpackCards({ techPacks }: ApparelTechpackCardsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {techPacks.map((tp) => (
        <Card key={tp.id} className="bg-card/90 border-border/80 shadow-xs flex flex-col justify-between">
          <CardHeader className="pb-3 border-b border-border/60">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-[11px] font-mono text-primary font-bold">
                  {tp.styleId} • {tp.revision}
                </div>
                <CardTitle className="text-base font-extrabold text-foreground mt-0.5">
                  {tp.name}
                </CardTitle>
                <CardDescription className="text-xs">
                  Season: {tp.season} • Updated {tp.updatedAt}
                </CardDescription>
              </div>
              <Badge
                variant="outline"
                className={`text-xs ${
                  tp.status === "approved"
                    ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30"
                    : "bg-amber-500/10 text-amber-600 border-amber-500/30"
                }`}
              >
                {tp.status.replace("_", " ").toUpperCase()}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="pt-4 space-y-4 flex-1">
            <div>
              <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider block mb-1">
                Fabric & Specification
              </span>
              <div className="p-2.5 rounded-lg bg-muted/30 border border-border/70 text-xs space-y-1">
                <div className="font-semibold text-foreground">{tp.fabricDetails.primaryFabric}</div>
                <div className="text-muted-foreground text-[11px]">
                  Weight: {tp.fabricDetails.gsm} GSM • Composition: {tp.fabricDetails.composition}
                </div>
                <div className="text-muted-foreground text-[11px]">
                  Colorway: {tp.fabricDetails.colorway}
                </div>
              </div>
            </div>

            <div>
              <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider block mb-1">
                Size-Run Grading Matrix (cm)
              </span>
              <div className="grid grid-cols-4 gap-2 text-center text-xs">
                {tp.sizeRunSpec.map((sz) => (
                  <div key={sz.size} className="p-2 rounded-lg bg-card border border-border/70">
                    <div className="font-bold text-primary">{sz.size}</div>
                    <div className="text-[10px] text-muted-foreground">Chest: {sz.chestCm}</div>
                    <div className="text-[10px] text-muted-foreground">Len: {sz.lengthCm}</div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
