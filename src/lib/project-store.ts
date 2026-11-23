"use client";

// MESH PROJECTS & TASKS STORE
// Local-First Reactive Event Store for Project Tracking, Kanban, and Floor To-Dos
// Jayon Surgical Systems MES Enterprise Platform

import { ProjectItem, ProjectTask, TaskStatus } from "@/types/mesh-project";
import { initialProjects, initialProjectTasks } from "./project-mock-data";

export interface ProjectStoreState {
  projects: ProjectItem[];
  tasks: ProjectTask[];
  selectedProjectId: string | null;
  assigneeFilter: string | "all";
  statusFilter: TaskStatus | "all";
}

const STORAGE_KEY = "mesh_projects_store_v1";

export const DEFAULT_PROJECT_STATE: ProjectStoreState = {
  projects: initialProjects,
  tasks: initialProjectTasks,
  selectedProjectId: null,
  assigneeFilter: "all",
  statusFilter: "all",
};

class ProjectStoreClass {
  private state: ProjectStoreState;
  private listeners: Set<() => void> = new Set();

  constructor() {
    this.state = this.loadInitialState();
    if (typeof window !== "undefined") {
      window.addEventListener("storage", (e) => {
        if (e.key === STORAGE_KEY && e.newValue) {
          try {
            const parsed = JSON.parse(e.newValue);
            this.state = {
              projects: parsed.projects || this.state.projects,
              tasks: parsed.tasks || this.state.tasks,
              selectedProjectId: parsed.selectedProjectId ?? this.state.selectedProjectId,
              assigneeFilter: parsed.assigneeFilter || this.state.assigneeFilter,
              statusFilter: parsed.statusFilter || this.state.statusFilter,
            };
            this.listeners.forEach((l) => l());
          } catch {
            // ignore
          }
        }
      });
    }
  }

  private loadInitialState(): ProjectStoreState {
    if (typeof window === "undefined") {
      return {
        projects: initialProjects,
        tasks: initialProjectTasks,
        selectedProjectId: null,
        assigneeFilter: "all",
        statusFilter: "all",
      };
    }

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          projects: parsed.projects || initialProjects,
          tasks: parsed.tasks || initialProjectTasks,
          selectedProjectId: parsed.selectedProjectId || null,
          assigneeFilter: parsed.assigneeFilter || "all",
          statusFilter: parsed.statusFilter || "all",
        };
      }
    } catch (e) {
      // storage read error fallback
    }

    return {
      projects: initialProjects,
      tasks: initialProjectTasks,
      selectedProjectId: null,
      assigneeFilter: "all",
      statusFilter: "all",
    };
  }

  private persist() {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          projects: this.state.projects,
          tasks: this.state.tasks,
          selectedProjectId: this.state.selectedProjectId,
          assigneeFilter: this.state.assigneeFilter,
          statusFilter: this.state.statusFilter,
        })
      );
    } catch (e) {
      // ignore
    }
  }

  private notify() {
    this.persist();
    this.listeners.forEach((l) => l());
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  public getState(): ProjectStoreState {
    return this.state;
  }

  public getTasks(): ProjectTask[] {
    return this.state.tasks;
  }

  public getProjects(): ProjectItem[] {
    return this.state.projects;
  }

  public setSelectedProject(projectId: string | null) {
    this.state.selectedProjectId = projectId;
    this.notify();
  }

  public setAssigneeFilter(assignee: string | "all") {
    this.state.assigneeFilter = assignee;
    this.notify();
  }

  public setStatusFilter(status: TaskStatus | "all") {
    this.state.statusFilter = status;
    this.notify();
  }

  public addProject(data: {
    code: string;
    title: string;
    category: ProjectItem["category"];
    clientOrSponsor: string;
    targetDeadline: string;
    budgetHours: number;
    leadEngineer: string;
    description: string;
  }): ProjectItem {
    const newProj: ProjectItem = {
      ...data,
      id: `prj-${Date.now()}`,
      status: "active",
      spentHours: 0,
      taskCount: 0,
      completedTaskCount: 0,
      progressPercent: 0,
    };
    this.state.projects = [newProj, ...this.state.projects];
    this.notify();
    return newProj;
  }

  public updateProject(id: string, partial: Partial<ProjectItem>) {
    this.state.projects = this.state.projects.map((p) =>
      p.id === id ? { ...p, ...partial } : p
    );
    this.notify();
  }

  public addTask(taskData: {
    projectId: string;
    title: string;
    description: string;
    priority: ProjectTask["priority"];
    assignedTo: string;
    assignedBadgeId: string;
    dueDate: string;
    estimatedHours: number;
    subtasks: { id: string; title: string; isCompleted: boolean }[];
    linkedRuncard?: string;
    tags: string[];
  }): ProjectTask {
    const newTask: ProjectTask = {
      ...taskData,
      id: `tsk-${Date.now()}`,
      status: "todo",
      createdAt: new Date().toISOString().substring(0, 10),
    };

    this.state.tasks = [newTask, ...this.state.tasks];
    this.recalculateProjectMetrics(taskData.projectId);
    this.notify();
    return newTask;
  }

  public updateTaskStatus(taskId: string, status: TaskStatus) {
    const task = this.state.tasks.find((t) => t.id === taskId);
    if (!task) return;

    this.state.tasks = this.state.tasks.map((t) =>
      t.id === taskId ? { ...t, status } : t
    );

    this.recalculateProjectMetrics(task.projectId);
    this.notify();
  }

  public toggleSubtask(taskId: string, subtaskId: string) {
    const task = this.state.tasks.find((t) => t.id === taskId);
    if (!task) return;

    const nextSubtasks = task.subtasks.map((s) =>
      s.id === subtaskId ? { ...s, isCompleted: !s.isCompleted } : s
    );

    const allComplete = nextSubtasks.length > 0 && nextSubtasks.every((s) => s.isCompleted);

    this.state.tasks = this.state.tasks.map((t) =>
      t.id === taskId
        ? {
            ...t,
            subtasks: nextSubtasks,
            status: allComplete ? "done" : t.status === "done" ? "in_progress" : t.status,
          }
        : t
    );

    this.recalculateProjectMetrics(task.projectId);
    this.notify();
  }

  public deleteTask(taskId: string) {
    const task = this.state.tasks.find((t) => t.id === taskId);
    if (!task) return;

    this.state.tasks = this.state.tasks.filter((t) => t.id !== taskId);
    this.recalculateProjectMetrics(task.projectId);
    this.notify();
  }

  public deleteProject(projectId: string) {
    this.state.projects = this.state.projects.filter((p) => p.id !== projectId);
    this.state.tasks = this.state.tasks.filter((t) => t.projectId !== projectId);
    if (this.state.selectedProjectId === projectId) {
      this.state.selectedProjectId = null;
    }
    this.notify();
  }

  private recalculateProjectMetrics(projectId: string) {
    const projectTasks = this.state.tasks.filter((t) => t.projectId === projectId);
    const completedTasks = projectTasks.filter((t) => t.status === "done");
    const count = projectTasks.length;
    const completedCount = completedTasks.length;
    const progressPercent = count > 0 ? Math.round((completedCount / count) * 100) : 0;

    this.state.projects = this.state.projects.map((p) =>
      p.id === projectId
        ? {
            ...p,
            taskCount: count,
            completedTaskCount: completedCount,
            progressPercent,
            status: progressPercent === 100 ? "completed" : p.status,
          }
        : p
    );
  }
}

export const ProjectStore = new ProjectStoreClass();
