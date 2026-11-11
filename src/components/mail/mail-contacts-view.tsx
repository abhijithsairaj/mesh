"use client";

import { useState } from "react";
import { ContactEntry, ContactCategory } from "@/types/mesh-mailcraft";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Users,
  Search,
  Mail,
  Phone,
  Building2,
  Star,
  Stethoscope,
  Warehouse,
  ShieldCheck,
} from "lucide-react";

interface MailContactsViewProps {
  contacts: ContactEntry[];
  onToggleStar: (contactId: string) => void;
  onComposeToContact: (contact: ContactEntry) => void;
}

export function MailContactsView({
  contacts,
  onToggleStar,
  onComposeToContact,
}: MailContactsViewProps) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<ContactCategory | "all">("all");

  const filtered = contacts.filter((c) => {
    const matchesCat = categoryFilter === "all" || c.category === categoryFilter;
    const q = search.toLowerCase();
    const matchesSearch =
      !search.trim() ||
      c.name.toLowerCase().includes(q) ||
      c.organization.toLowerCase().includes(q) ||
      c.specialtyOrRole.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  return (
    <div className="flex-1 flex flex-col h-full bg-background overflow-hidden p-6 space-y-4 text-xs">
      {/* Top Header & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border/70">
        <div>
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-indigo-500" />
            <h1 className="text-base font-bold text-foreground">
              Clinical & Supplier Directory (CardDAV)
            </h1>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Verified neurosurgeons, raw material alloy metallurgists, tooling engineers, and Notified Body auditors.
          </p>
        </div>

        <div className="relative w-64">
          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search contacts..."
            className="pl-8 text-xs h-8 bg-background border-border/80"
          />
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto text-xs pb-1">
        <button
          onClick={() => setCategoryFilter("all")}
          className={`px-3 py-1 rounded-md font-medium text-xs transition-colors cursor-pointer ${
            categoryFilter === "all" ? "bg-primary text-primary-foreground font-semibold shadow-2xs" : "bg-muted text-muted-foreground hover:text-foreground"
          }`}
        >
          All Contacts ({contacts.length})
        </button>
        <button
          onClick={() => setCategoryFilter("surgeon")}
          className={`px-3 py-1 rounded-md font-medium text-xs transition-colors cursor-pointer ${
            categoryFilter === "surgeon" ? "bg-primary text-primary-foreground font-semibold shadow-2xs" : "bg-muted text-muted-foreground hover:text-foreground"
          }`}
        >
          🩺 Surgeons
        </button>
        <button
          onClick={() => setCategoryFilter("supplier")}
          className={`px-3 py-1 rounded-md font-medium text-xs transition-colors cursor-pointer ${
            categoryFilter === "supplier" ? "bg-primary text-primary-foreground font-semibold shadow-2xs" : "bg-muted text-muted-foreground hover:text-foreground"
          }`}
        >
          🔬 Titanium & Tooling Suppliers
        </button>
        <button
          onClick={() => setCategoryFilter("auditor")}
          className={`px-3 py-1 rounded-md font-medium text-xs transition-colors cursor-pointer ${
            categoryFilter === "auditor" ? "bg-primary text-primary-foreground font-semibold shadow-2xs" : "bg-muted text-muted-foreground hover:text-foreground"
          }`}
        >
          🛡️ Notified Body Auditors
        </button>
        <button
          onClick={() => setCategoryFilter("staff")}
          className={`px-3 py-1 rounded-md font-medium text-xs transition-colors cursor-pointer ${
            categoryFilter === "staff" ? "bg-primary text-primary-foreground font-semibold shadow-2xs" : "bg-muted text-muted-foreground hover:text-foreground"
          }`}
        >
          🏭 Jayon Plant Staff
        </button>
      </div>

      {/* Contact Cards Grid */}
      <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {filtered.map((c) => (
          <div
            key={c.id}
            className="p-3.5 rounded-xl border border-border/80 bg-card hover:bg-muted/30 shadow-2xs space-y-2 flex flex-col justify-between transition-all"
          >
            <div className="space-y-1.5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary font-bold flex items-center justify-center shrink-0">
                    {c.name.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h2 className="font-bold text-xs text-foreground truncate">{c.name}</h2>
                    <p className="text-[11px] text-muted-foreground font-medium flex items-center gap-1">
                      <Building2 className="h-3 w-3" />
                      <span className="truncate">{c.organization}</span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleStar(c.id)}
                  className="text-muted-foreground hover:text-amber-500 transition-colors"
                >
                  <Star
                    className={`h-3.5 w-3.5 ${
                      c.isStarred ? "text-amber-500 fill-amber-500" : ""
                    }`}
                  />
                </button>
              </div>

              <div className="p-2 rounded-lg bg-muted/40 border border-border/50 text-[11px] text-muted-foreground font-mono">
                {c.specialtyOrRole}
              </div>

              {c.notes && (
                <p className="text-[10px] text-muted-foreground line-clamp-2 leading-relaxed">
                  {c.notes}
                </p>
              )}
            </div>

            <div className="pt-2 border-t border-border/50 flex items-center justify-between text-[11px]">
              <span className="font-mono text-muted-foreground truncate">{c.email}</span>
              <Button
                variant="outline"
                size="xs"
                onClick={() => onComposeToContact(c)}
                className="h-6 px-2 gap-1 text-[11px] font-semibold active:scale-[0.97]"
              >
                <Mail className="h-3 w-3" />
                <span>Email</span>
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
