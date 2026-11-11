"use client";

import { CalendarEvent, CalendarEventCategory } from "@/types/mesh-mailcraft";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Calendar,
  Clock,
  MapPin,
  User,
  Plus,
  Stethoscope,
  ShieldAlert,
  Wrench,
  Users,
} from "lucide-react";

interface MailCalendarViewProps {
  events: CalendarEvent[];
}

export function MailCalendarView({ events }: MailCalendarViewProps) {
  const getCategoryBadge = (cat: CalendarEventCategory) => {
    switch (cat) {
      case "surgery":
        return <Badge variant="default" className="text-[10px] font-mono uppercase bg-emerald-600">Surgeon O.T.</Badge>;
      case "audit":
        return <Badge variant="destructive" className="text-[10px] font-mono uppercase">ISO 13485 Audit</Badge>;
      case "maintenance":
        return <Badge variant="warning" className="text-[10px] font-mono uppercase">Machine PM</Badge>;
      case "handover":
        return <Badge variant="outline" className="text-[10px] font-mono uppercase">Shift Handover</Badge>;
    }
  };

  const getCategoryIcon = (cat: CalendarEventCategory) => {
    switch (cat) {
      case "surgery":
        return <Stethoscope className="h-4 w-4 text-emerald-600" />;
      case "audit":
        return <ShieldAlert className="h-4 w-4 text-purple-600" />;
      case "maintenance":
        return <Wrench className="h-4 w-4 text-amber-500" />;
      case "handover":
        return <Users className="h-4 w-4 text-primary" />;
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-background overflow-hidden p-6 space-y-4 text-xs">
      {/* Top Calendar Header */}
      <div className="flex items-center justify-between pb-3 border-b border-border/70">
        <div>
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-emerald-600" />
            <h1 className="text-base font-bold text-foreground">
              Plant Calendar & Clinical O.T. Agenda
            </h1>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            CalDAV-synced schedules for hospital implant surgeries, TUV surveillance audits, and machine PM downtime.
          </p>
        </div>
        <Badge variant="outline" className="text-xs font-mono px-2.5 py-0.5">
          {events.length} Upcoming Events
        </Badge>
      </div>

      {/* Events Agenda List with Concentric Radius Math */}
      <div className="flex-1 overflow-y-auto space-y-3">
        {events.map((evt) => (
          <div
            key={evt.id}
            className="p-4 rounded-xl border border-border/80 bg-card/80 hover:bg-card shadow-2xs space-y-2.5 transition-all"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center shrink-0 border border-border/70">
                  {getCategoryIcon(evt.category)}
                </div>
                <div>
                  <h2 className="font-bold text-sm text-foreground">{evt.title}</h2>
                  <div className="flex items-center gap-3 text-muted-foreground text-[11px] mt-0.5">
                    <span className="flex items-center gap-1 font-mono">
                      <Clock className="h-3 w-3 text-primary" />
                      {evt.startTime} – {evt.endTime.split(" ")[1]}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-emerald-600" />
                      {evt.location}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {evt.linkedRuncardId && (
                  <span className="text-[10px] font-mono font-bold bg-primary/10 text-primary border border-primary/30 px-2 py-0.5 rounded">
                    {evt.linkedRuncardId}
                  </span>
                )}
                {getCategoryBadge(evt.category)}
              </div>
            </div>

            <p className="text-xs text-muted-foreground leading-relaxed pl-10.5">
              {evt.description}
            </p>

            <div className="pl-10.5 pt-1 border-t border-border/40 flex items-center justify-between text-[11px] text-muted-foreground">
              <span>Organizer: <strong>{evt.organizer}</strong></span>
              <span>Attendees: {evt.attendees.join(", ")}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
