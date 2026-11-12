"use client";

import { useState } from "react";
import { ProjectItem, ProjectTask, TaskPriority, TaskStatus } from "@/types/mesh-project";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Search,
  CheckCircle2,
  Clock,
  User,
  Plus,
  Trash2,
  CheckSquare,
  Square,
} from "lucide-react";

interface TaskTableViewProps {
  tasks: ProjectTask[];
  projects: ProjectItem[];
  onUpdateStatus: (taskId: string, status: TaskStatus) => void;
  onToggleSubtask: (taskId: string, subtaskId: string) => void;
  onDeleteTask: (taskId: string) => void;
  onOpenNewTask: () => void;
}

export function TaskTableView({
  tasks,
  projects,
  onUpdateStatus,
  onToggleSubtask,
  onDeleteTask,
  onOpenNewTask,
}: TaskTableViewProps) {
  const [search, setSearch] = useState("");
  const [assigneeFilter, setAssigneeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const assignees = Array.from(new Set(tasks.map((t) => t.assignedTo)));

  const filteredTasks = tasks.filter((t) => {
    if (search) {
      const match =
        t.title.toLowerCase().includes(search.toLowerCase()) ||
        t.description.toLowerCase().includes(search.toLowerCase()) ||
        t.assignedTo.toLowerCase().includes(search.toLowerCase());
      if (!match) return false;
    }
    if (assigneeFilter !== "all" && t.assignedTo !== assigneeFilter) return false;
    if (statusFilter !== "all" && t.status !== statusFilter) return false;
    return true;
  });

  const getPriorityBadge = (priority: TaskPriority) => {
    switch (priority) {
      case "urgent":
        return <Badge variant="destructive" className="text-[9px] uppercase font-bold">Urgent</Badge>;
      case "high":
        return <Badge variant="warning" className="text-[9px] uppercase font-bold">High</Badge>;
      case "medium":
        return <Badge variant="outline" className="text-[9px] text-blue-600 border-blue-400 bg-blue-500/10 font-bold">Medium</Badge>;
      case "low":
        return <Badge variant="outline" className="text-[9px] text-muted-foreground font-medium">Low</Badge>;
    }
  };

  const getStatusBadge = (status: TaskStatus) => {
    switch (status) {
      case "done":
        return <Badge variant="success" className="text-[10px] font-semibold">Done</Badge>;
      case "review":
        return <Badge variant="warning" className="text-[10px] font-semibold">In Review</Badge>;
      case "in_progress":
        return <Badge variant="default" className="text-[10px] font-semibold bg-blue-600">In Progress</Badge>;
      case "todo":
        return <Badge variant="outline" className="text-[10px] font-semibold text-muted-foreground">To Do</Badge>;
    }
  };

  return (
    <div className="space-y-4">
      {/* Search and Filters Ribbon */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl bg-card border border-border/80 shadow-2xs">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="relative w-64">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter tasks by name, assignee..."
              className="pl-8 text-xs h-8 bg-background"
            />
          </div>

          {/* Assignee Filter */}
          <select
            value={assigneeFilter}
            onChange={(e) => setAssigneeFilter(e.target.value)}
            className="h-8 px-2.5 rounded-lg border border-border/80 bg-background text-xs text-foreground focus:ring-1 focus:ring-primary"
          >
            <option value="all">All Assignees</option>
            {assignees.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-8 px-2.5 rounded-lg border border-border/80 bg-background text-xs text-foreground focus:ring-1 focus:ring-primary"
          >
            <option value="all">All Statuses</option>
            <option value="todo">To Do</option>
            <option value="in_progress">In Progress</option>
            <option value="review">In Review</option>
            <option value="done">Completed</option>
          </select>
        </div>

        <Button size="sm" onClick={onOpenNewTask} className="text-xs h-8 gap-1.5 font-semibold active:scale-[0.97]">
          <Plus className="h-3.5 w-3.5" /> Assign Task
        </Button>
      </div>

      {/* Dense Tasks Table */}
      <div className="rounded-2xl border border-border/80 bg-card overflow-hidden shadow-xs">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/30">
              <TableHead className="text-xs font-bold">Priority</TableHead>
              <TableHead className="text-xs font-bold">Task Title & Details</TableHead>
              <TableHead className="text-xs font-bold">Project</TableHead>
              <TableHead className="text-xs font-bold">Assignee</TableHead>
              <TableHead className="text-xs font-bold">Due Date</TableHead>
              <TableHead className="text-xs font-bold">Checklist</TableHead>
              <TableHead className="text-xs font-bold">Status</TableHead>
              <TableHead className="text-right text-xs font-bold">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredTasks.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-10 text-xs text-muted-foreground">
                  No tasks matched your filter criteria.
                </TableCell>
              </TableRow>
            ) : (
              filteredTasks.map((task) => {
                const project = projects.find((p) => p.id === task.projectId);
                const completedCount = task.subtasks.filter((s) => s.isCompleted).length;

                return (
                  <TableRow key={task.id} className="text-xs hover:bg-muted/20">
                    <TableCell className="w-20">
                      {getPriorityBadge(task.priority)}
                    </TableCell>

                    <TableCell>
                      <div className="font-semibold text-foreground">{task.title}</div>
                      <div className="text-[11px] text-muted-foreground mt-0.5 line-clamp-1">
                        {task.description}
                      </div>
                      {task.linkedRuncard && (
                        <span className="inline-block mt-1 text-[9px] font-mono bg-primary/10 text-primary px-1.5 py-0.2 rounded font-semibold">
                          Linked: {task.linkedRuncard}
                        </span>
                      )}
                    </TableCell>

                    <TableCell className="font-mono text-xs text-primary font-medium">
                      {project?.code || "GENERAL"}
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center gap-1.5 font-medium">
                        <User className="h-3 w-3 text-muted-foreground" />
                        <span>{task.assignedTo}</span>
                      </div>
                      <span className="text-[10px] text-muted-foreground font-mono">
                        {task.assignedBadgeId}
                      </span>
                    </TableCell>

                    <TableCell className="font-mono text-muted-foreground">
                      {task.dueDate}
                    </TableCell>

                    <TableCell>
                      {task.subtasks.length > 0 ? (
                        <div className="space-y-1">
                          <div className="text-[10px] text-muted-foreground font-mono">
                            {completedCount}/{task.subtasks.length} items
                          </div>
                          {task.subtasks.map((sub) => (
                            <button
                              key={sub.id}
                              onClick={() => onToggleSubtask(task.id, sub.id)}
                              className="flex items-center gap-1.5 text-left text-[10px] hover:text-foreground transition-colors cursor-pointer"
                            >
                              {sub.isCompleted ? (
                                <CheckSquare className="h-3 w-3 text-emerald-600 shrink-0" />
                              ) : (
                                <Square className="h-3 w-3 text-muted-foreground shrink-0" />
                              )}
                              <span className={sub.isCompleted ? "line-through text-muted-foreground" : ""}>
                                {sub.title}
                              </span>
                            </button>
                          ))}
                        </div>
                      ) : (
                        <span className="text-muted-foreground text-[10px]">—</span>
                      )}
                    </TableCell>

                    <TableCell>
                      {getStatusBadge(task.status)}
                    </TableCell>

                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {task.status !== "done" ? (
                          <Button
                            size="xs"
                            variant="outline"
                            onClick={() => onUpdateStatus(task.id, "done")}
                            className="text-[10px] h-7 gap-1 text-emerald-600 border-emerald-500/40 hover:bg-emerald-500/10 active:scale-[0.95]"
                          >
                            <CheckCircle2 className="h-3 w-3" /> Sign Done
                          </Button>
                        ) : (
                          <Button
                            size="xs"
                            variant="ghost"
                            onClick={() => onUpdateStatus(task.id, "todo")}
                            className="text-[10px] h-7 text-muted-foreground hover:text-foreground"
                          >
                            Reopen
                          </Button>
                        )}
                        <button
                          onClick={() => onDeleteTask(task.id)}
                          className="h-7 w-7 rounded flex items-center justify-center text-muted-foreground hover:text-rose-600 hover:bg-rose-500/10 transition-colors"
                          title="Delete Task"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
