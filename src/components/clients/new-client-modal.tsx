"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ClientAccount } from "@/types/mesh-clients";
import { X, Contact, Building2 } from "lucide-react";

interface NewClientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (client: Omit<ClientAccount, "id" | "createdAt">) => void;
}

export function NewClientModal({ isOpen, onClose, onSubmit }: NewClientModalProps) {
  const [name, setName] = useState("");
  const [clientCode, setClientCode] = useState("");
  const [industry, setIndustry] = useState<ClientAccount["industry"]>("Hospital & Healthcare");
  const [primaryContact, setPrimaryContact] = useState("");
  const [contactTitle, setContactTitle] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [billingAddress, setBillingAddress] = useState("");
  const [city, setCity] = useState("Bangalore");
  const [country, setCountry] = useState("India");
  const [gstTaxId, setGstTaxId] = useState("");
  const [currency, setCurrency] = useState<"INR" | "USD" | "EUR">("INR");
  const [paymentTerms, setPaymentTerms] = useState<ClientAccount["paymentTerms"]>("Net 30");
  const [notes, setNotes] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onSubmit({
      name,
      clientCode: clientCode || `CLI-${name.substring(0, 4).toUpperCase()}`,
      industry,
      primaryContact,
      contactTitle,
      email,
      phone,
      billingAddress,
      city,
      country,
      gstTaxId,
      currency,
      paymentTerms,
      totalInvoiced: 0,
      totalPaid: 0,
      outstandingBalance: 0,
      activeProjectsCount: 1,
      status: "active",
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
              <Contact className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-foreground">Add Client Organization</h2>
              <p className="text-xs text-muted-foreground">MESH CRM & Billing Registry</p>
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
              <Label className="text-xs font-semibold">Organization Name</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. AIIMS Trauma Center"
                required
                className="h-8 text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Client Code</Label>
              <Input
                value={clientCode}
                onChange={(e) => setClientCode(e.target.value)}
                placeholder="e.g. AIIMS-DELHI"
                className="h-8 text-xs font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Industry Sector</Label>
              <select
                value={industry}
                onChange={(e) => setIndustry(e.target.value as any)}
                className="w-full h-8 px-2.5 rounded-lg border border-border/80 bg-background text-xs"
              >
                <option value="Hospital & Healthcare">Hospital & Healthcare</option>
                <option value="Medical Device OEM">Medical Device OEM</option>
                <option value="Aerospace Precision">Aerospace Precision</option>
                <option value="Event Venue">Event Venue</option>
                <option value="Apparel Brand">Apparel Brand</option>
              </select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Payment Terms</Label>
              <select
                value={paymentTerms}
                onChange={(e) => setPaymentTerms(e.target.value as any)}
                className="w-full h-8 px-2.5 rounded-lg border border-border/80 bg-background text-xs"
              >
                <option value="Net 15">Net 15 Days</option>
                <option value="Net 30">Net 30 Days</option>
                <option value="Net 45">Net 45 Days</option>
                <option value="Advance 100%">Advance 100%</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Primary Contact Name</Label>
              <Input
                value={primaryContact}
                onChange={(e) => setPrimaryContact(e.target.value)}
                placeholder="Dr. Rajesh V."
                required
                className="h-8 text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Contact Email</Label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="rajesh@hospital.org"
                required
                className="h-8 text-xs"
              />
            </div>
          </div>

          <div className="space-y-1">
            <Label className="text-xs font-semibold">Billing Address</Label>
            <Input
              value={billingAddress}
              onChange={(e) => setBillingAddress(e.target.value)}
              placeholder="Full physical billing address..."
              required
              className="h-8 text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs font-semibold">GST / Tax ID</Label>
              <Input
                value={gstTaxId}
                onChange={(e) => setGstTaxId(e.target.value)}
                placeholder="e.g. 29AAACA9921K1Z1"
                className="h-8 text-xs font-mono"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Phone Number</Label>
              <Input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 80 2345 6789"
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
              <Building2 className="h-3.5 w-3.5" /> Save Client Account
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
