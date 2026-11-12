"use client";

import { ProjectItem } from "@/types/mesh-project";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  FolderKanban,
  Clock,
  Calendar,
  Building2,
  User,
  Plus,
  ArrowRight,
} from "lucide-react";

interface ProjectRegistryViewProps {
  projects: ProjectItem[];
  onSelectProject: (projectId: string) => void;
  onOpenNewProject: () => void;
  onOpenNewTask: () => void;
}

export function ProjectRegistryView({
  projects,
  onSelectProject,
  onOpenNewProject,
  onOpenNewTask,
}: ProjectRegistryViewProps) {
  const getCategoryBadge = (category: ProjectItem["category"]) => {
    switch (category) {
      case "npi_implant":
        return <Badge variant="default" className="text-[10px] bg-indigo-600">NPI Implants</Badge>;
      case "regulatory_audit":
        return <Badge variant="warning" className="text-[10px]">MDR / ISO Audit</Badge>;
      case "machine_tooling":
        return <Badge variant="outline" className="text-[10px] text-primary border-primary/40 bg-primary/10">CNC Tooling</Badge>;
      case "process_validation":
        return <Badge variant="success" className="text-[10px]">Process Validation</Badge>;
    }
  };

  const getStatusBadge = (status: ProjectItem["status"]) => {
    switch (status) {
      case "completed":
        return <Badge variant="success" className="text-[10px] font-semibold">Completed</Badge>;
      case "review":
        return <Badge variant="warning" className="text-[10px] font-semibold">Under Review</Badge>;
      case "active":
        return <Badge variant="default" className="text-[10px] font-semibold bg-emerald-600">Active Execution</Badge>;
      case "blocked":
        return <Badge variant="destructive" className="text-[10px] font-semibold">Blocked</Badge>;
      case "planning":
        return <Badge variant="outline" className="text-[10px] text-muted-foreground font-semibold">Planning</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-card border border-border/80 shadow-xs">
        <div>
          <h2 className="text-base font-bold text-foreground">
            Medical Device & Plant Project Portfolio
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Customer NPI engineering lines, Notified Body regulatory audits, and facility IQ/OQ/PQ commissioning.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" onClick={onOpenNewProject} className="gap-1.5 text-xs font-semibold active:scale-[0.97]">
            <Plus className="h-3.5 w-3.5" /> Register New Project
          </Button>
        </div>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {projects.map((p) => (
          <Card key={p.id} className="border-border/80 bg-card hover:border-primary/50 transition-colors shadow-2xs flex flex-col justify-between">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="font-mono text-xs font-bold text-primary px-2 py-0.5 bg-primary/10 rounded-md">
                  {p.code}
                </span>
                <div className="flex items-center gap-1.5">
                  {getCategoryBadge(p.category)}
                  {getStatusBadge(p.status)}
                </div>
              </div>

              <CardTitle className="text-sm font-bold text-foreground leading-snug">
                {p.title}
              </CardTitle>

              <CardDescription className="text-xs text-muted-foreground mt-1 line-clamp-2 leading-relaxed">
                {p.description}
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4 pt-1">
              {/* Progress Bar */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="text-muted-foreground">Milestone Progress</span>
                  <span className="font-mono font-bold text-foreground">{p.progressPercent}%</span>
                </div>
                <div className="w-full bg-muted/70 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-primary h-full rounded-full transition-all duration-300"
                    style={{ width: `${p.progressPercent}%` }}
                  />
                </div>
              </div>

              {/* Meta Grid */}
              <div className="grid grid-cols-2 gap-2 p-2.5 rounded-xl bg-muted/40 border border-border/50 text-[11px]">
                <div className="space-y-0.5">
                  <span className="text-muted-foreground flex items-center gap-1">
                    <Building2 className="h-3 w-3 text-primary" /> Sponsor / Client
                  </span>
                  <div className="font-semibold text-foreground truncate">{p.clientOrSponsor}</div>
                </div>
                <div className="space-y-0.5">
                  <span className="text-muted-foreground flex items-center gap-1">
                    <User className="h-3 w-3 text-primary" /> Lead Engineer
                  </span>
                  <div className="font-semibold text-foreground truncate">{p.leadEngineer}</div>
                </div>
                <div className="space-y-0.5">
                  <span className="text-muted-foreground flex items-center gap-1">
                    <Calendar className="h-3 w-3 text-muted-foreground" /> Deadline
                  </span>
                  <div className="font-mono font-semibold text-foreground">{p.targetDeadline}</div>
                </div>
                <div className="space-y-0.5">
                  <span className="text-muted-foreground flex items-center gap-1">
                    <Clock className="h-3 w-3 text-muted-foreground" /> Hours Budget
                  </span>
                  <div className="font-mono font-semibold text-foreground">
                    {p.spentHours} / {p.budgetHours}h
                  </div>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="pt-2 border-t border-border/60 flex items-center justify-between">
                <span className="text-xs text-muted-foreground font-mono">
                  {p.completedTaskCount}/{p.taskCount} tasks completed
                </span>
                <Button
                  size="xs"
                  variant="outline"
                  onClick={() => onSelectProject(p.id)}
                  className="gap-1 text-xs text-primary border-primary/40 hover:bg-primary/10 active:scale-[0.97]"
                >
                  <span>View Tasks in Kanban</span>
                  <ArrowRight className="h-3 w-3" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
