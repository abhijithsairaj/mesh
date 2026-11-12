"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ClinicalCase, ClinicalStage } from "@/types/mesh-clinical";
import { X, Stethoscope, Building2 } from "lucide-react";

interface NewClinicalCaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (c: Omit<ClinicalCase, "id">) => void;
}

export function NewClinicalCaseModal({ isOpen, onClose, onSubmit }: NewClinicalCaseModalProps) {
  const [patientRefId, setPatientRefId] = useState("PT-NEURO-882");
  const [hospitalName, setHospitalName] = useState("Apollo Hospitals Neurosciences");
  const [leadSurgeon, setLeadSurgeon] = useState("Dr. K. Sridhar");
  const [surgeonEmail, setSurgeonEmail] = useState("sridhar.k@apollohospitals.org");
  const [procedureType, setProcedureType] = useState("Custom Cranial Reconstruction PSI");
  const [anatomicalRegion, setAnatomicalRegion] = useState<ClinicalCase["anatomicalRegion"]>("Cranial");
  const [implantMaterial, setImplantMaterial] = useState<ClinicalCase["implantMaterial"]>("Titanium Ti-6Al-4V ELI");
  const [plannedSurgeryDate, setPlannedSurgeryDate] = useState("2026-12-05");
  const [leadBiomedicalEngineer, setLeadBiomedicalEngineer] = useState("Priya Sharma (CAD Lead)");
  const [notes, setNotes] = useState("High-resolution 0.5mm CT slice DICOM received");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const caseNumber = `CASE-2026-${Math.floor(100 + Math.random() * 900)}`;

    onSubmit({
      caseNumber,
      patientRefId,
      hospitalName,
      leadSurgeon,
      surgeonEmail,
      procedureType,
      anatomicalRegion,
      implantMaterial,
      status: "ct_intake",
      dicomScanDate: new Date().toISOString().substring(0, 10),
      plannedSurgeryDate,
      leadBiomedicalEngineer,
      approvalStatus: "pending_clearance",
      notes,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
      <div className="relative w-full max-w-lg bg-card border border-border/80 rounded-2xl shadow-xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-border/80 flex items-center justify-between bg-muted/30">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
              <Stethoscope className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-foreground">Intake Clinical Case</h2>
              <p className="text-xs text-muted-foreground">Patient-Specific Implant (PSI) Clearance</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="h-8 w-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Patient Reference (De-identified)</Label>
              <Input
                value={patientRefId}
                onChange={(e) => setPatientRefId(e.target.value)}
                required
                className="h-8 text-xs font-mono"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Hospital / Clinical Center</Label>
              <Input
                value={hospitalName}
                onChange={(e) => setHospitalName(e.target.value)}
                required
                className="h-8 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Lead Surgeon</Label>
              <Input
                value={leadSurgeon}
                onChange={(e) => setLeadSurgeon(e.target.value)}
                required
                className="h-8 text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Surgeon Email</Label>
              <Input
                type="email"
                value={surgeonEmail}
                onChange={(e) => setSurgeonEmail(e.target.value)}
                required
                className="h-8 text-xs"
              />
            </div>
          </div>

          <div className="space-y-1">
            <Label className="text-xs font-semibold">Procedure & Anatomical Defect</Label>
            <Input
              value={procedureType}
              onChange={(e) => setProcedureType(e.target.value)}
              required
              className="h-8 text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Anatomical Region</Label>
              <select
                value={anatomicalRegion}
                onChange={(e) => setAnatomicalRegion(e.target.value as any)}
                className="w-full h-8 px-2.5 rounded-lg border border-border/80 bg-background text-xs"
              >
                <option value="Cranial">Cranial</option>
                <option value="Mandibular">Mandibular (Maxillofacial)</option>
                <option value="Spinal">Spinal</option>
                <option value="Orthopedic">Orthopedic & Joint</option>
                <option value="Trauma">Trauma Reconstruction</option>
              </select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Implant Material</Label>
              <select
                value={implantMaterial}
                onChange={(e) => setImplantMaterial(e.target.value as any)}
                className="w-full h-8 px-2.5 rounded-lg border border-border/80 bg-background text-xs"
              >
                <option value="Titanium Ti-6Al-4V ELI">Titanium Ti-6Al-4V ELI</option>
                <option value="PEEK Medical Grade">PEEK Medical Grade</option>
                <option value="Cobalt Chrome">Cobalt Chrome ASTM F75</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Target Surgery Date</Label>
              <Input
                type="date"
                value={plannedSurgeryDate}
                onChange={(e) => setPlannedSurgeryDate(e.target.value)}
                required
                className="h-8 text-xs font-mono"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Lead Bio-Engineer</Label>
              <Input
                value={leadBiomedicalEngineer}
                onChange={(e) => setLeadBiomedicalEngineer(e.target.value)}
                required
                className="h-8 text-xs"
              />
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex justify-end gap-2 pt-3 border-t border-border/60">
            <Button type="button" variant="outline" size="sm" onClick={onClose} className="h-8 text-xs">
              Cancel
            </Button>
            <Button type="submit" size="sm" className="h-8 text-xs font-bold gap-1 bg-primary text-primary-foreground">
              <Stethoscope className="h-3.5 w-3.5" /> Intake Patient Case
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
