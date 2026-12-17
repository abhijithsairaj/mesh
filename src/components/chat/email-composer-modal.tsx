"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCompanyProfile } from "@/lib/company-profile-store";
import {
  X,
  Send,
  Mail,
  Sparkles,
} from "lucide-react";

interface EmailComposerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSend: (
    recipientEmail: string,
    recipientName: string,
    subject: string,
    body: string,
    category: "surgeons" | "procurement" | "compliance"
  ) => void;
}

export function EmailComposerModal({
  isOpen,
  onClose,
  onSend,
}: EmailComposerModalProps) {
  const companyProfile = useCompanyProfile();
  const [recipientEmail, setRecipientEmail] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [category, setCategory] = useState<"surgeons" | "procurement" | "compliance">("surgeons");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");

  if (!isOpen) return null;

  const handleTemplate = (tmpl: "surgeon" | "mtc" | "waybill") => {
    if (tmpl === "surgeon") {
      setCategory("surgeons");
      setSubject("Custom Cranial PSI 3D CAD Sign-Off [Batch RC-2026-001]");
      setBody(
        "Dear Doctor,\n\nPlease review the attached 3D contoured CAD mesh for the patient-specific cranial implant. Tolerance verified at ±0.05mm. Awaiting your surgical clearance for cleanroom sterile barrier packaging."
      );
    } else if (tmpl === "mtc") {
      setCategory("procurement");
      setSubject("Request for Certified Material Test Report (CMTR) - Ti-6Al-4V ELI Lot");
      setBody(
        "Hello,\n\nPlease provide the updated ASTM F136 chemical spectrometry assay and tensile test certificate for our upcoming production batch."
      );
    } else {
      setCategory("compliance");
      setSubject("Hospital Proof of Delivery (POD) & eDHR Consignment Notice");
      setBody(
        "Dear Clinical Logistics Team,\n\nThe sterile surgical implant consignment has been dispatched via BlueDart Cold-Chain under Consignment Waybill #BD-9942."
      );
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipientEmail || !subject || !body) return;
    onSend(recipientEmail, recipientName || recipientEmail, subject, body, category);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-card border border-border/80 rounded-2xl w-full max-w-2xl shadow-xl overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-border/70 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-primary" />
            <span className="font-bold text-sm text-foreground">
              Compose Official Company Email
            </span>
          </div>
          <Button variant="ghost" size="xs" onClick={onClose} className="h-7 w-7 p-0">
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Quick Templates Bar */}
        <div className="px-5 py-2 bg-muted/40 border-b border-border/60 flex items-center gap-2 overflow-x-auto text-[11px]">
          <span className="text-muted-foreground font-semibold flex items-center gap-1 shrink-0">
            <Sparkles className="h-3 w-3 text-primary" /> Templates:
          </span>
          <button
            type="button"
            onClick={() => handleTemplate("surgeon")}
            className="px-2 py-0.5 rounded bg-background border border-border/70 hover:bg-muted text-muted-foreground hover:text-foreground shrink-0 transition-colors"
          >
            🩺 Surgeon CAD Sign-off
          </button>
          <button
            type="button"
            onClick={() => handleTemplate("mtc")}
            className="px-2 py-0.5 rounded bg-background border border-border/70 hover:bg-muted text-muted-foreground hover:text-foreground shrink-0 transition-colors"
          >
            🔬 Titanium MTC Request
          </button>
          <button
            type="button"
            onClick={() => handleTemplate("waybill")}
            className="px-2 py-0.5 rounded bg-background border border-border/70 hover:bg-muted text-muted-foreground hover:text-foreground shrink-0 transition-colors"
          >
            🚚 Hospital Dispatch Notice
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-3 flex-1 overflow-y-auto text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                Recipient Email *
              </label>
              <Input
                type="email"
                required
                value={recipientEmail}
                onChange={(e) => setRecipientEmail(e.target.value)}
                placeholder="doctor@hospital.org"
                className="text-xs h-8 bg-background"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                Recipient Name
              </label>
              <Input
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder="Dr. Sarah Chen"
                className="text-xs h-8 bg-background"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                Subject Line *
              </label>
              <Input
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="RE: Batch RC-2026-001 Titanium Implant Review"
                className="text-xs h-8 bg-background"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                Inbox Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full h-8 bg-background border border-border/80 rounded-lg px-2 text-xs text-foreground outline-none"
              >
                <option value="surgeons">Surgeons (Apollo / AIIMS)</option>
                <option value="procurement">Procurement (Ti / Sandvik)</option>
                <option value="compliance">Compliance (TUV / FDA)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
              Email Body *
            </label>
            <textarea
              required
              rows={6}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write official email message..."
              className="w-full p-2.5 bg-background border border-border/80 rounded-xl text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none"
            />
          </div>

          <div className="p-2.5 rounded-lg bg-muted/30 border border-border/60 text-[11px] text-muted-foreground">
            Automatic Signature: <strong>{companyProfile.companyName}</strong> | {companyProfile.qualityStandard} Accredited
          </div>

          {/* Footer Controls */}
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-border/70">
            <Button type="button" variant="outline" size="sm" onClick={onClose} className="text-xs h-8">
              Cancel
            </Button>
            <Button type="submit" size="sm" className="gap-1.5 text-xs h-8 font-semibold shadow-xs active:scale-[0.97]">
              <span>Send Official Email</span>
              <Send className="h-3 w-3" />
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
