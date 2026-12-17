"use client";

import { useState } from "react";
import { X, GitPullRequest, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ECNRecord } from "@/types/mesh-terminal";
import { MeshStore } from "@/lib/mesh-store";

interface NewECNModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<ECNRecord, "id">) => void;
}

export function NewECNModal({ isOpen, onClose, onSubmit }: NewECNModalProps) {
  const runcards = MeshStore.getRuncards();

  const [ecnNumber, setEcnNumber] = useState(`ECN-2026-${Math.floor(100 + Math.random() * 900)}`);
  const [title, setTitle] = useState("");
  const [partNumber, setPartNumber] = useState("PSI-CM-TI-01");
  const [category, setCategory] = useState<ECNRecord["category"]>("Design Refinement");
  const [priority, setPriority] = useState<ECNRecord["priority"]>("normal");
  const [currentRevision, setCurrentRevision] = useState("Rev A");
  const [newRevision, setNewRevision] = useState("Rev B");
  const [reasonForChange, setReasonForChange] = useState("");
  const [author, setAuthor] = useState("Bio-Design Engineer");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !reasonForChange.trim()) return;

    onSubmit({
      ecnNumber,
      title,
      partNumber,
      category,
      priority,
      currentRevision,
      newRevision,
      reasonForChange,
      author,
      createdAt: new Date().toISOString().slice(0, 10),
      status: "draft",
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in">
      <div className="bg-card border border-border/90 rounded-2xl p-6 max-w-md w-full shadow-xl space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-border/80">
          <div className="flex items-center gap-2 text-primary">
            <GitPullRequest className="h-5 w-5" />
            <h3 className="text-base font-bold text-foreground">File Engineering Change Notice</h3>
          </div>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground text-sm font-bold"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                ECN Number
              </label>
              <Input
                value={ecnNumber}
                onChange={(e) => setEcnNumber(e.target.value)}
                className="h-8 font-mono text-xs"
                required
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                Part Number / Code
              </label>
              <Input
                value={partNumber}
                onChange={(e) => setPartNumber(e.target.value)}
                className="h-8 font-mono text-xs"
                required
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
              Change Title
            </label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Increase screw clearance radius to 4.5mm"
              className="h-8 text-xs"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full h-8 px-2 rounded-lg border border-border/80 bg-background text-xs"
              >
                <option value="Design Refinement">Design Refinement</option>
                <option value="Material Substitution">Material Substitution</option>
                <option value="Tolerance Revision">Tolerance Revision</option>
                <option value="Cost Reduction">Cost Reduction</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as any)}
                className="w-full h-8 px-2 rounded-lg border border-border/80 bg-background text-xs"
              >
                <option value="normal">Normal</option>
                <option value="high">High</option>
                <option value="emergency">Emergency</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                Current Rev
              </label>
              <Input
                value={currentRevision}
                onChange={(e) => setCurrentRevision(e.target.value)}
                className="h-8 font-mono text-xs"
                required
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                New Target Rev
              </label>
              <Input
                value={newRevision}
                onChange={(e) => setNewRevision(e.target.value)}
                className="h-8 font-mono text-xs"
                required
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
              Justification & Scope of Revision
            </label>
            <Textarea
              value={reasonForChange}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setReasonForChange(e.target.value)}
              placeholder="Document regulatory clinical need, tool collision prevention, or surgeon request..."
              rows={3}
              className="text-xs resize-none"
              required
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-border/80">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              className="text-xs"
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" className="text-xs font-semibold shadow-xs">
              File ECN for Review
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
