"use client";

import { useState, useEffect } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { ProjectStore, ProjectStoreState, DEFAULT_PROJECT_STATE } from "@/lib/project-store";
import { ProjectSummaryHeader } from "@/components/projects/project-summary-header";
import { TaskKanbanBoard } from "@/components/projects/task-kanban-board";
import { TaskTableView } from "@/components/projects/task-table-view";
import { ProjectRegistryView } from "@/components/projects/project-registry-view";
import { NewProjectModal } from "@/components/projects/new-project-modal";
import { NewTaskModal } from "@/components/projects/new-task-modal";
import { ProjectCategory, TaskPriority, TaskStatus } from "@/types/mesh-project";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  FolderKanban,
  Kanban,
  ListTodo,
  Layers,
  Plus,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

type ProjectActiveTab = "kanban" | "table" | "projects";

export default function ProjectsHubPage() {
  const [storeState, setStoreState] = useState<ProjectStoreState>(DEFAULT_PROJECT_STATE);
  const [activeTab, setActiveTab] = useState<ProjectActiveTab>("kanban");
  const [isNewProjectOpen, setIsNewProjectOpen] = useState(false);
  const [isNewTaskOpen, setIsNewTaskOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    setStoreState(ProjectStore.getState());
    const unsub = ProjectStore.subscribe(() => {
      setStoreState({ ...ProjectStore.getState() });
    });
    return unsub;
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleUpdateTaskStatus = (taskId: string, status: TaskStatus) => {
    ProjectStore.updateTaskStatus(taskId, status);
    showToast(`Task status updated to ${status.replace("_", " ").toUpperCase()}`);
  };

  const handleToggleSubtask = (taskId: string, subtaskId: string) => {
    ProjectStore.toggleSubtask(taskId, subtaskId);
  };

  const handleDeleteTask = (taskId: string) => {
    ProjectStore.deleteTask(taskId);
    showToast("Task removed from active board");
  };

  const handleCreateProject = (data: {
    code: string;
    title: string;
    category: ProjectCategory;
    clientOrSponsor: string;
    targetDeadline: string;
    budgetHours: number;
    leadEngineer: string;
    description: string;
  }) => {
    const p = ProjectStore.addProject(data);
    showToast(`Project ${p.code} registered successfully`);
  };

  const handleCreateTask = (data: {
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
  }) => {
    const t = ProjectStore.addTask(data);
    showToast(`Task assigned to ${t.assignedTo}`);
  };

  const handleSelectProjectFilter = (projectId: string) => {
    ProjectStore.setSelectedProject(projectId);
    setActiveTab("kanban");
  };

  const displayedTasks = storeState.selectedProjectId
    ? storeState.tasks.filter((t) => t.projectId === storeState.selectedProjectId)
    : storeState.tasks;

  const selectedProject = storeState.selectedProjectId
    ? storeState.projects.find((p) => p.id === storeState.selectedProjectId)
    : null;

  return (
    <MeshShell>
      <div className="space-y-6 max-w-[1600px] mx-auto pb-8">
        {/* Top Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border/80">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <FolderKanban className="h-5 w-5 text-primary" />
              <h1 className="text-2xl lg:text-3xl font-extrabold tracking-tight text-foreground">
                Projects, Tasks & Floor To-Dos
              </h1>
            </div>
            <p className="text-xs text-muted-foreground">
              Medical implant NPI programs, Notified Body regulatory audits, machine commissioning, and shopfloor operator assignments.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsNewProjectOpen(true)}
              className="text-xs h-8 gap-1.5 active:scale-[0.97]"
            >
              <Plus className="h-3.5 w-3.5" /> New Project
            </Button>
            <Button
              size="sm"
              onClick={() => setIsNewTaskOpen(true)}
              className="text-xs h-8 gap-1.5 font-semibold shadow-xs active:scale-[0.97]"
            >
              <Plus className="h-3.5 w-3.5" /> Assign Task
            </Button>
          </div>
        </div>

        {/* Sync Toast Feedback */}
        {toastMessage && (
          <div className="p-3 rounded-xl bg-primary/10 border border-primary/30 text-xs font-medium text-foreground flex items-center justify-between animate-in fade-in">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary shrink-0" />
              <span>{toastMessage}</span>
            </div>
            <button onClick={() => setToastMessage(null)} className="text-[11px] font-bold opacity-70 hover:opacity-100">
              ✕
            </button>
          </div>
        )}

        {/* Top Summary Metrics */}
        <ProjectSummaryHeader
          projects={storeState.projects}
          tasks={storeState.tasks}
        />

        {/* View Switcher Ribbon & Project Filter Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-2 rounded-xl bg-card border border-border/70 shadow-2xs">
          <div className="flex items-center gap-1">
            <button
              onClick={() => setActiveTab("kanban")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer active:scale-[0.97] ${
                activeTab === "kanban"
                  ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Kanban className="h-3.5 w-3.5" />
              <span>Kanban Board</span>
            </button>

            <button
              onClick={() => setActiveTab("table")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer active:scale-[0.97] ${
                activeTab === "table"
                  ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <ListTodo className="h-3.5 w-3.5" />
              <span>Task List & To-Do</span>
            </button>

            <button
              onClick={() => setActiveTab("projects")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer active:scale-[0.97] ${
                activeTab === "projects"
                  ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Project Portfolio ({storeState.projects.length})</span>
            </button>
          </div>

          {/* Active Project Filter Pill */}
          <div className="flex items-center gap-2 text-xs">
            {selectedProject ? (
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-primary/10 border border-primary/30 text-primary">
                <span className="font-mono font-bold text-[11px]">{selectedProject.code}</span>
                <span className="text-[11px] font-medium truncate max-w-[150px]">{selectedProject.title}</span>
                <button
                  onClick={() => ProjectStore.setSelectedProject(null)}
                  className="ml-1 text-[11px] hover:text-foreground font-bold"
                  title="Clear Project Filter"
                >
                  ✕
                </button>
              </div>
            ) : (
              <span className="text-[11px] text-muted-foreground px-2">
                Showing all projects ({storeState.tasks.length} tasks)
              </span>
            )}
          </div>
        </div>

        {/* Active Tab View */}
        {activeTab === "kanban" ? (
          <TaskKanbanBoard
            tasks={displayedTasks}
            projects={storeState.projects}
            onUpdateStatus={handleUpdateTaskStatus}
            onToggleSubtask={handleToggleSubtask}
            onOpenNewTask={() => setIsNewTaskOpen(true)}
          />
        ) : activeTab === "table" ? (
          <TaskTableView
            tasks={displayedTasks}
            projects={storeState.projects}
            onUpdateStatus={handleUpdateTaskStatus}
            onToggleSubtask={handleToggleSubtask}
            onDeleteTask={handleDeleteTask}
            onOpenNewTask={() => setIsNewTaskOpen(true)}
          />
        ) : (
          <ProjectRegistryView
            projects={storeState.projects}
            onSelectProject={handleSelectProjectFilter}
            onOpenNewProject={() => setIsNewProjectOpen(true)}
            onOpenNewTask={() => setIsNewTaskOpen(true)}
          />
        )}
      </div>

      {/* New Project Registration Modal */}
      <NewProjectModal
        isOpen={isNewProjectOpen}
        onClose={() => setIsNewProjectOpen(false)}
        onCreateProject={handleCreateProject}
      />

      {/* New Task Assignment Modal */}
      <NewTaskModal
        isOpen={isNewTaskOpen}
        projects={storeState.projects}
        defaultProjectId={storeState.selectedProjectId}
        onClose={() => setIsNewTaskOpen(false)}
        onCreateTask={handleCreateTask}
      />
    </MeshShell>
  );
}
