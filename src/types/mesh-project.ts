// MESH PROJECTS & TASKS — Enterprise Project Tracking, Task Assignment & To-Do
// Jayon Surgical Systems MES Enterprise Platform

export type ProjectCategory =
  | "npi_implant"
  | "regulatory_audit"
  | "machine_tooling"
  | "process_validation";

export type ProjectStatus =
  | "planning"
  | "active"
  | "review"
  | "blocked"
  | "completed";

export type TaskPriority = "urgent" | "high" | "medium" | "low";

export type TaskStatus = "todo" | "in_progress" | "review" | "done";

export interface TaskSubitem {
  id: string;
  title: string;
  isCompleted: boolean;
}

export interface ProjectTask {
  id: string;
  projectId: string;
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskStatus;
  assignedTo: string;
  assignedBadgeId: string;
  dueDate: string;
  estimatedHours: number;
  subtasks: TaskSubitem[];
  linkedRuncard?: string;
  tags: string[];
  createdAt: string;
}

export interface ProjectItem {
  id: string;
  code: string;
  title: string;
  category: ProjectCategory;
  clientOrSponsor: string;
  status: ProjectStatus;
  targetDeadline: string;
  budgetHours: number;
  spentHours: number;
  leadEngineer: string;
  description: string;
  taskCount: number;
  completedTaskCount: number;
  progressPercent: number;
}
