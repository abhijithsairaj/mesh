"use client";

import { ShiftProductionLog, DOWNTIME_CATEGORY_LABELS } from "@/types/machine-panel";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Wrench } from "lucide-react";

interface DowntimeRegisterCardProps {
  shiftLog: ShiftProductionLog;
}

export function DowntimeRegisterCard({ shiftLog }: DowntimeRegisterCardProps) {
  return (
    <Card className="rounded-2xl border border-border/80 bg-card shadow-xs overflow-hidden">
      <CardHeader className="p-4 pb-2 border-b border-border/70 flex items-center justify-between bg-muted/20">
        <div>
          <CardTitle className="text-xs font-bold text-foreground flex items-center gap-1.5">
            <Wrench className="h-3.5 w-3.5 text-amber-600" />
            <span>Shift Stoppage & Downtime Register</span>
          </CardTitle>
          <CardDescription className="text-[11px]">
            Classified across all 9 standard downtime categories feeding real-time Availability (AE%)
          </CardDescription>
        </div>
        <Badge variant="outline" className="text-[10px] font-mono">
          {shiftLog.downtimes.length} Logged Events
        </Badge>
      </CardHeader>
      <CardContent className="p-0 overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-border/70 bg-muted/40 font-mono text-[10px] text-muted-foreground uppercase">
              <th className="p-2.5">Category</th>
              <th className="p-2.5">Time Interval</th>
              <th className="p-2.5 text-right">Duration</th>
              <th className="p-2.5">Run Card</th>
              <th className="p-2.5">Remarks / Reason</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {shiftLog.downtimes.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-4 text-center text-muted-foreground text-xs">
                  Zero downtime logged for this shift. Continuous operation recorded.
                </td>
              </tr>
            ) : (
              shiftLog.downtimes.map((dt) => (
                <tr key={dt.id} className="hover:bg-muted/20 font-mono text-[11px]">
                  <td className="p-2.5 font-sans">
                    <span className="font-semibold text-foreground">
                      {DOWNTIME_CATEGORY_LABELS[dt.category] || dt.category}
                    </span>
                  </td>
                  <td className="p-2.5 text-muted-foreground">
                    {dt.fromTime} – {dt.toTime}
                  </td>
                  <td className="p-2.5 text-right font-black text-amber-600">
                    {dt.durationMinutes} mins
                  </td>
                  <td className="p-2.5 text-primary font-bold">{dt.runCardNo}</td>
                  <td className="p-2.5 text-muted-foreground font-sans text-xs">{dt.remarks || "—"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}
