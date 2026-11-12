"use client";

import { useState } from "react";
import { ProjectItem, TaskPriority } from "@/types/mesh-project";
import { initialOperators } from "@/lib/terminal-mock-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { X, CheckSquare, Plus, Trash2 } from "lucide-react";

interface NewTaskModalProps {
  isOpen: boolean;
  projects: ProjectItem[];
  defaultProjectId?: string | null;
  onClose: () => void;
  onCreateTask: (data: {
    projectId: string;
    title: string;
    description: string;
    priority: TaskPriority;
    assignedTo: string;
    assignedBadgeId: string;
    dueDate: string;
    estimatedHours: number;
    subtasks: { id: string; title: string; isCompleted: boolean }[];
    linkedRuncard?: string;
    tags: string[];
  }) => void;
}

export function NewTaskModal({
  isOpen,
  projects,
  defaultProjectId,
  onClose,
  onCreateTask,
}: NewTaskModalProps) {
  const [projectId, setProjectId] = useState(defaultProjectId || projects[0]?.id || "");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("high");
  const [selectedOperatorId, setSelectedOperatorId] = useState(initialOperators[0].badgeId);
  const [dueDate, setDueDate] = useState(
    new Date(Date.now() + 7 * 86400000).toISOString().substring(0, 10)
  );
  const [estimatedHours, setEstimatedHours] = useState(8);
  const [linkedRuncard, setLinkedRuncard] = useState("RC-2026-001");
  const [subtasks, setSubtasks] = useState<{ id: string; title: string; isCompleted: boolean }[]>([
    { id: "sub-1", title: "Review technical drawing and GD&T tolerances", isCompleted: false },
    { id: "sub-2", title: "Complete operational sign-off in MES", isCompleted: false },
  ]);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState("");

  if (!isOpen) return null;

  const handleAddSubtask = () => {
    if (!newSubtaskTitle.trim()) return;
    setSubtasks([
      ...subtasks,
      { id: `sub-${Date.now()}`, title: newSubtaskTitle.trim(), isCompleted: false },
    ]);
    setNewSubtaskTitle("");
  };

  const handleRemoveSubtask = (id: string) => {
    setSubtasks(subtasks.filter((s) => s.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !projectId) return;

    const op = initialOperators.find((o) => o.badgeId === selectedOperatorId) || initialOperators[0];

    onCreateTask({
      projectId,
      title,
      description: description || "Execute assigned shopfloor milestone.",
      priority,
      assignedTo: op.name,
      assignedBadgeId: op.badgeId,
      dueDate,
      estimatedHours: Number(estimatedHours) || 4,
      subtasks,
      linkedRuncard: linkedRuncard.trim() || undefined,
      tags: ["Assigned", priority.toUpperCase()],
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in">
      <div className="w-full max-w-lg rounded-2xl border border-border/80 bg-card p-6 shadow-2xl space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-border/70">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
              <CheckSquare className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-foreground">Assign New Task</h3>
              <p className="text-[11px] text-muted-foreground">Assign task to operator with subtask checklist</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="h-7 w-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-muted-foreground">Project</label>
              <select
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className="w-full h-8 px-2 rounded-lg border border-border/80 bg-background text-xs truncate"
                required
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.code} - {p.title.slice(0, 24)}...
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-muted-foreground">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="w-full h-8 px-2 rounded-lg border border-border/80 bg-background text-xs"
              >
                <option value="urgent">Urgent</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-muted-foreground">Task Title</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Calibrate ruby probe on Zeiss CMM"
              className="text-xs h-8"
              required
            />
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-muted-foreground">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detailed instructions for the operator..."
              className="w-full p-2 rounded-lg border border-border/80 bg-background text-xs resize-none"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-muted-foreground">Assignee</label>
              <select
                value={selectedOperatorId}
                onChange={(e) => setSelectedOperatorId(e.target.value)}
                className="w-full h-8 px-2 rounded-lg border border-border/80 bg-background text-xs truncate"
              >
                {initialOperators.map((op) => (
                  <option key={op.badgeId} value={op.badgeId}>
                    {op.name} ({op.role})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-muted-foreground">Due Date</label>
              <Input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="text-xs h-8 font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-muted-foreground">Est. Hours</label>
              <Input
                type="number"
                value={estimatedHours}
                onChange={(e) => setEstimatedHours(Number(e.target.value))}
                className="text-xs h-8 font-mono"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-muted-foreground">Linked Runcard (Optional)</label>
            <Input
              value={linkedRuncard}
              onChange={(e) => setLinkedRuncard(e.target.value)}
              placeholder="e.g. RC-2026-001"
              className="text-xs h-8 font-mono"
            />
          </div>

          {/* Checklist subtasks */}
          <div className="space-y-1.5 pt-1">
            <label className="font-semibold text-muted-foreground">Subtasks / Checklist</label>
            <div className="space-y-1 max-h-28 overflow-y-auto pr-1">
              {subtasks.map((st) => (
                <div key={st.id} className="flex items-center justify-between p-1.5 rounded-md bg-muted/30 border border-border/50 text-[11px]">
                  <span>{st.title}</span>
                  <button type="button" onClick={() => handleRemoveSubtask(st.id)} className="text-muted-foreground hover:text-rose-500">
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-1.5 pt-1">
              <Input
                value={newSubtaskTitle}
                onChange={(e) => setNewSubtaskTitle(e.target.value)}
                placeholder="Add checklist item..."
                className="text-xs h-7 flex-1"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddSubtask();
                  }
                }}
              />
              <Button type="button" size="xs" variant="outline" onClick={handleAddSubtask} className="h-7 text-xs">
                <Plus className="h-3 w-3" />
              </Button>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-border/70">
            <Button type="button" variant="outline" size="sm" onClick={onClose} className="text-xs h-8">
              Cancel
            </Button>
            <Button type="submit" size="sm" className="text-xs h-8 font-semibold active:scale-[0.97]">
              Assign Task
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
