"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RunOfShowCue } from "@/types/mesh-terminal";
import { Play, CheckCircle2 } from "lucide-react";

interface EventCuesTableProps {
  cues: RunOfShowCue[];
  activeCueNumber?: number;
  onTakeLive: (id: string) => void;
  onWrapLive: (id: string) => void;
}

export function EventCuesTable({
  cues,
  activeCueNumber,
  onTakeLive,
  onWrapLive,
}: EventCuesTableProps) {
  return (
    <Card className="bg-card/90 border-border/80 shadow-xs">
      <CardHeader className="pb-3 flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-base font-bold">Sequential Run of Show Cues</CardTitle>
          <CardDescription className="text-xs">
            Stage direction timing, audio/lighting calls, and camera takeovers.
          </CardDescription>
        </div>
        <Badge variant="outline" className="font-mono text-xs">
          Cue {activeCueNumber || 1} of {cues.length} Live
        </Badge>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-16">Cue #</TableHead>
              <TableHead>Scheduled</TableHead>
              <TableHead>Title & Description</TableHead>
              <TableHead>Owner Role</TableHead>
              <TableHead className="text-right">Dur.</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {cues.map((c) => (
              <TableRow key={c.id}>
                <TableCell className="font-mono font-bold text-xs">
                  #{c.cueNumber.toString().padStart(2, "0")}
                </TableCell>
                <TableCell className="font-mono text-xs text-muted-foreground">
                  {c.scheduledAt}
                </TableCell>
                <TableCell>
                  <div className="font-bold text-xs text-foreground">{c.title}</div>
                  <div className="text-[11px] text-muted-foreground">{c.description}</div>
                  {c.notes && (
                    <div className="text-[10px] text-amber-600 font-medium mt-0.5">
                      Note: {c.notes}
                    </div>
                  )}
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className="text-xs bg-muted/30">
                    {c.ownerRole}
                  </Badge>
                </TableCell>
                <TableCell className="text-right font-mono text-xs">{c.durationMinutes}m</TableCell>
                <TableCell>
                  {c.status === "live" && (
                    <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-emerald-500/30 text-xs animate-pulse">
                      ● LIVE NOW
                    </Badge>
                  )}
                  {c.status === "done" && (
                    <Badge variant="outline" className="bg-muted text-muted-foreground text-xs">
                      Done
                    </Badge>
                  )}
                  {c.status === "pending" && (
                    <Badge variant="outline" className="text-xs text-muted-foreground">
                      Queued
                    </Badge>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  {c.status === "pending" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onTakeLive(c.id)}
                      className="text-xs gap-1 active:scale-[0.95]"
                    >
                      <Play className="h-3 w-3" /> Take Live
                    </Button>
                  )}
                  {c.status === "live" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onWrapLive(c.id)}
                      className="text-xs gap-1 border-amber-500/50 text-amber-600 hover:bg-amber-500/10 active:scale-[0.95]"
                    >
                      <CheckCircle2 className="h-3 w-3" /> Wrap
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
