"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ProjectItem, ProjectTask } from "@/types/mesh-project";
import { FolderKanban, CheckCircle2, Clock, AlertTriangle } from "lucide-react";

interface ProjectSummaryHeaderProps {
  projects: ProjectItem[];
  tasks: ProjectTask[];
}

export function ProjectSummaryHeader({ projects, tasks }: ProjectSummaryHeaderProps) {
  const activeProjects = projects.filter((p) => p.status === "active").length;
  const completedTasks = tasks.filter((t) => t.status === "done").length;
  const inProgressTasks = tasks.filter((t) => t.status === "in_progress").length;
  const urgentTasks = tasks.filter((t) => t.priority === "urgent" && t.status !== "done").length;
  const totalTasks = tasks.length;
  const velocity = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Metric 1: Active Programs */}
      <Card className="bg-card/75 border-border/80 shadow-xs">
        <CardHeader className="pb-1.5 pt-4 px-4">
          <CardDescription className="text-xs font-medium flex items-center justify-between text-muted-foreground">
            <span>NPI & Plant Projects</span>
            <FolderKanban className="h-4 w-4 text-primary" />
          </CardDescription>
          <CardTitle className="text-2xl font-black text-foreground pt-0.5 tracking-tight">
            {activeProjects} Active
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-3.5">
          <p className="text-[11px] text-muted-foreground">
            {projects.length} total programs tracked
          </p>
        </CardContent>
      </Card>

      {/* Metric 2: Open In-Progress */}
      <Card className="bg-card/75 border-border/80 shadow-xs">
        <CardHeader className="pb-1.5 pt-4 px-4">
          <CardDescription className="text-xs font-medium flex items-center justify-between text-muted-foreground">
            <span>In-Progress Execution</span>
            <Clock className="h-4 w-4 text-primary" />
          </CardDescription>
          <CardTitle className="text-2xl font-black text-primary pt-0.5 tracking-tight">
            {inProgressTasks} Tasks
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-3.5">
          <p className="text-[11px] text-muted-foreground">
            {totalTasks} total tasks across lines
          </p>
        </CardContent>
      </Card>

      {/* Metric 3: Urgent / Floor Action Required */}
      <Card className="bg-card/75 border-border/80 shadow-xs">
        <CardHeader className="pb-1.5 pt-4 px-4">
          <CardDescription className="text-xs font-medium flex items-center justify-between text-muted-foreground">
            <span>Urgent Attention</span>
            <AlertTriangle className="h-4 w-4 text-amber-500" />
          </CardDescription>
          <CardTitle className="text-2xl font-black text-amber-600 dark:text-amber-400 pt-0.5 tracking-tight">
            {urgentTasks} Critical
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-3.5">
          <p className="text-[11px] text-amber-600/90 font-medium">
            Clinical freeze & MDR audit milestones
          </p>
        </CardContent>
      </Card>

      {/* Metric 4: Program Velocity */}
      <Card className="bg-card/75 border-border/80 shadow-xs">
        <CardHeader className="pb-1.5 pt-4 px-4">
          <CardDescription className="text-xs font-medium flex items-center justify-between text-muted-foreground">
            <span>Task Completion Rate</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </CardDescription>
          <CardTitle className="text-2xl font-black text-foreground pt-0.5 tracking-tight flex items-baseline gap-1.5">
            <span>{velocity}%</span>
            <span className="text-xs font-mono font-normal text-muted-foreground">
              ({completedTasks}/{totalTasks})
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-3.5">
          <div className="w-full bg-muted/60 h-1.5 rounded-full overflow-hidden mt-0.5">
            <div
              className="bg-emerald-500 h-full rounded-full transition-all duration-300"
              style={{ width: `${velocity}%` }}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
