"use client";

import { ProjectItem, ProjectTask, TaskPriority, TaskStatus } from "@/types/mesh-project";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ShiftTimerStore } from "@/lib/timer-store";
import {
  Clock,
  User,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Tag,
  CheckSquare,
  Square,
  AlertCircle,
  Play,
} from "lucide-react";

interface TaskKanbanBoardProps {
  tasks: ProjectTask[];
  projects: ProjectItem[];
  onUpdateStatus: (taskId: string, status: TaskStatus) => void;
  onToggleSubtask: (taskId: string, subtaskId: string) => void;
  onOpenNewTask: () => void;
}

const columns: { id: TaskStatus; label: string; dotColor: string }[] = [
  { id: "todo", label: "To Do / Backlog", dotColor: "bg-slate-400" },
  { id: "in_progress", label: "In Progress", dotColor: "bg-blue-500" },
  { id: "review", label: "Verification / QA Review", dotColor: "bg-amber-500" },
  { id: "done", label: "Completed & Signed", dotColor: "bg-emerald-500" },
];

export function TaskKanbanBoard({
  tasks,
  projects,
  onUpdateStatus,
  onToggleSubtask,
  onOpenNewTask,
}: TaskKanbanBoardProps) {
  const getPriorityBadge = (priority: TaskPriority) => {
    switch (priority) {
      case "urgent":
        return <Badge variant="destructive" className="text-[9px] uppercase font-bold tracking-wider px-1.5 py-0">Urgent</Badge>;
      case "high":
        return <Badge variant="warning" className="text-[9px] uppercase font-bold tracking-wider px-1.5 py-0">High</Badge>;
      case "medium":
        return <Badge variant="outline" className="text-[9px] text-blue-600 border-blue-400 bg-blue-500/10 font-bold px-1.5 py-0">Medium</Badge>;
      case "low":
        return <Badge variant="outline" className="text-[9px] text-muted-foreground font-medium px-1.5 py-0">Low</Badge>;
    }
  };

  const getNextStatus = (current: TaskStatus): TaskStatus | null => {
    if (current === "todo") return "in_progress";
    if (current === "in_progress") return "review";
    if (current === "review") return "done";
    return null;
  };

  const getPrevStatus = (current: TaskStatus): TaskStatus | null => {
    if (current === "done") return "review";
    if (current === "review") return "in_progress";
    if (current === "in_progress") return "todo";
    return null;
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
      {columns.map((col) => {
        const colTasks = tasks.filter((t) => t.status === col.id);
        return (
          <div
            key={col.id}
            className="flex flex-col rounded-2xl border border-border/80 bg-muted/20 p-3.5 space-y-3 min-h-[500px]"
          >
            {/* Column Header */}
            <div className="flex items-center justify-between pb-2 border-b border-border/60">
              <div className="flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full ${col.dotColor}`} />
                <h3 className="font-bold text-xs text-foreground uppercase tracking-wider">
                  {col.label}
                </h3>
              </div>
              <Badge variant="outline" className="text-[10px] font-mono font-semibold px-2">
                {colTasks.length}
              </Badge>
            </div>

            {/* Task Cards Stack */}
            <div className="flex-1 space-y-3 overflow-y-auto pr-0.5">
              {colTasks.length === 0 ? (
                <div className="h-36 rounded-xl border border-dashed border-border/70 flex flex-col items-center justify-center text-center p-3 text-muted-foreground">
                  <span className="text-[11px]">No tasks in this lane</span>
                </div>
              ) : (
                colTasks.map((task) => {
                  const project = projects.find((p) => p.id === task.projectId);
                  const completedSubtasks = task.subtasks.filter((s) => s.isCompleted).length;
                  const nextStatus = getNextStatus(task.status);
                  const prevStatus = getPrevStatus(task.status);

                  return (
                    <div
                      key={task.id}
                      className="p-3.5 rounded-xl border border-border/80 bg-card hover:border-primary/50 transition-[border-color,box-shadow] duration-150 ease-out shadow-2xs space-y-2.5"
                    >
                      {/* Card Header: Project Code & Priority */}
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-[10px] font-mono font-semibold text-primary truncate">
                          {project?.code || "GENERAL"}
                        </span>
                        {getPriorityBadge(task.priority)}
                      </div>

                      {/* Title & Description */}
                      <div>
                        <h4 className="text-xs font-bold text-foreground leading-snug">
                          {task.title}
                        </h4>
                        <p className="text-[11px] text-muted-foreground mt-1 line-clamp-2 leading-relaxed">
                          {task.description}
                        </p>
                      </div>

                      {/* Subtasks / Checklist */}
                      {task.subtasks.length > 0 && (
                        <div className="p-2 rounded-lg bg-muted/40 border border-border/50 space-y-1.5 text-[11px]">
                          <div className="flex items-center justify-between text-[10px] text-muted-foreground font-medium">
                            <span>Checklist</span>
                            <span className="font-mono">
                              {completedSubtasks}/{task.subtasks.length}
                            </span>
                          </div>
                          <div className="space-y-1">
                            {task.subtasks.map((sub) => (
                              <button
                                key={sub.id}
                                type="button"
                                onClick={() => onToggleSubtask(task.id, sub.id)}
                                className="w-full flex items-start gap-1.5 text-left text-[11px] hover:text-foreground transition-colors group cursor-pointer"
                              >
                                {sub.isCompleted ? (
                                  <CheckSquare className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                                ) : (
                                  <Square className="h-3.5 w-3.5 text-muted-foreground shrink-0 mt-0.5 group-hover:text-primary" />
                                )}
                                <span className={sub.isCompleted ? "line-through text-muted-foreground" : "text-foreground/90"}>
                                  {sub.title}
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Footer Metadata */}
                      <div className="pt-1.5 border-t border-border/50 flex items-center justify-between text-[10px] text-muted-foreground">
                        <div className="flex items-center gap-1 font-medium">
                          <User className="h-3 w-3 text-primary" />
                          <span className="truncate max-w-[100px]">{task.assignedTo}</span>
                        </div>
                        <div className="flex items-center gap-1 font-mono">
                          <Clock className="h-3 w-3 text-muted-foreground" />
                          <span>{task.dueDate}</span>
                        </div>
                      </div>

                      {/* Stage Advancement Action Bar */}
                      <div className="pt-1 flex items-center justify-between gap-1">
                        {prevStatus ? (
                          <Button
                            size="xs"
                            variant="ghost"
                            onClick={() => onUpdateStatus(task.id, prevStatus)}
                            className="h-6 px-1.5 text-[10px] text-muted-foreground hover:text-foreground gap-1"
                          >
                            <ArrowLeft className="h-2.5 w-2.5" /> Back
                          </Button>
                        ) : (
                          <span />
                        )}

                        <Button
                          size="xs"
                          variant="ghost"
                          onClick={() => {
                            ShiftTimerStore.setCurrentRuncard(`${project?.code || "PRJ"}: ${task.title.substring(0, 24)}`);
                            ShiftTimerStore.setTimerRunning(true);
                          }}
                          className="h-6 px-1.5 text-[10px] text-emerald-600 hover:text-emerald-700 hover:bg-emerald-500/10 gap-1 font-semibold"
                          title="Punch in live timer on this task"
                        >
                          <Play className="h-2.5 w-2.5 fill-current" /> Log Time
                        </Button>

                        {nextStatus ? (
                          <Button
                            size="xs"
                            variant="outline"
                            onClick={() => onUpdateStatus(task.id, nextStatus)}
                            className="h-6 px-2 text-[10px] font-semibold gap-1 text-primary border-primary/40 hover:bg-primary/10 active:scale-[0.95]"
                          >
                            <span>Advance</span>
                            <ArrowRight className="h-2.5 w-2.5" />
                          </Button>
                        ) : (
                          <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
                            <CheckCircle2 className="h-3 w-3" /> Signed Off
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Quick Add Button */}
            {col.id === "todo" && (
              <Button
                variant="outline"
                size="sm"
                onClick={onOpenNewTask}
                className="w-full text-xs font-semibold border-dashed border-border/80 hover:border-primary active:scale-[0.97]"
              >
                + Add To-Do Item
              </Button>
            )}
          </div>
        );
      })}
    </div>
  );
}
