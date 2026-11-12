"use client";

import { useState } from "react";
import { ProjectCategory } from "@/types/mesh-project";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { X, FolderPlus } from "lucide-react";

interface NewProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateProject: (data: {
    code: string;
    title: string;
    category: ProjectCategory;
    clientOrSponsor: string;
    targetDeadline: string;
    budgetHours: number;
    leadEngineer: string;
    description: string;
  }) => void;
}

export function NewProjectModal({ isOpen, onClose, onCreateProject }: NewProjectModalProps) {
  const [code, setCode] = useState("PRJ-NPI-05");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<ProjectCategory>("npi_implant");
  const [clientOrSponsor, setClientOrSponsor] = useState("");
  const [targetDeadline, setTargetDeadline] = useState(
    new Date(Date.now() + 30 * 86400000).toISOString().substring(0, 10)
  );
  const [budgetHours, setBudgetHours] = useState(60);
  const [leadEngineer, setLeadEngineer] = useState("Arun Nair");
  const [description, setDescription] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !code.trim()) return;

    onCreateProject({
      code,
      title,
      category,
      clientOrSponsor: clientOrSponsor || "Internal Operations",
      targetDeadline,
      budgetHours: Number(budgetHours) || 40,
      leadEngineer,
      description: description || "Production engineering milestone.",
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
              <FolderPlus className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-foreground">Register New Project</h3>
              <p className="text-[11px] text-muted-foreground">Add NPI, audit, or machine commissioning project</p>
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
              <label className="font-semibold text-muted-foreground">Project Code</label>
              <Input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="e.g. PRJ-NPI-05"
                className="text-xs h-8 font-mono"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-muted-foreground">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ProjectCategory)}
                className="w-full h-8 px-2 rounded-lg border border-border/80 bg-background text-xs"
              >
                <option value="npi_implant">NPI Implant Line</option>
                <option value="regulatory_audit">Regulatory / ISO Audit</option>
                <option value="machine_tooling">Machine & Tooling</option>
                <option value="process_validation">Process Validation</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-muted-foreground">Project Title</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Mandibular Reconstruction Plates 2.0"
              className="text-xs h-8"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-muted-foreground">Client / Clinical Sponsor</label>
              <Input
                value={clientOrSponsor}
                onChange={(e) => setClientOrSponsor(e.target.value)}
                placeholder="e.g. Apollo Hospitals"
                className="text-xs h-8"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-muted-foreground">Lead Engineer</label>
              <select
                value={leadEngineer}
                onChange={(e) => setLeadEngineer(e.target.value)}
                className="w-full h-8 px-2 rounded-lg border border-border/80 bg-background text-xs"
              >
                <option value="Arun Nair">Arun Nair (Bio-Design)</option>
                <option value="Rajesh Varma">Rajesh Varma (Lead CNC)</option>
                <option value="Priya Sharma">Priya Sharma (Quality Head)</option>
                <option value="Vikram Mehta">Vikram Mehta (Plant Maintenance)</option>
                <option value="Marcus Vance">Marcus Vance (Finishing)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-muted-foreground">Target Deadline</label>
              <Input
                type="date"
                value={targetDeadline}
                onChange={(e) => setTargetDeadline(e.target.value)}
                className="text-xs h-8 font-mono"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-muted-foreground">Budget Hours</label>
              <Input
                type="number"
                value={budgetHours}
                onChange={(e) => setBudgetHours(Number(e.target.value))}
                className="text-xs h-8 font-mono"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-muted-foreground">Description & Objectives</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Outline project scope, deliverables, and medical device classification..."
              className="w-full p-2 rounded-lg border border-border/80 bg-background text-xs resize-none"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-border/70">
            <Button type="button" variant="outline" size="sm" onClick={onClose} className="text-xs h-8">
              Cancel
            </Button>
            <Button type="submit" size="sm" className="text-xs h-8 font-semibold active:scale-[0.97]">
              Save Project
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
