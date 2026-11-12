"use client";

import { useState, useEffect } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ClientsStore } from "@/lib/clients-store";
import { ClientAccount } from "@/types/mesh-clients";
import { NewClientModal } from "@/components/clients/new-client-modal";
import {
  Contact,
  Plus,
  Search,
  CheckCircle2,
  Building2,
  Mail,
  Phone,
  Coins,
  MapPin,
  FolderKanban,
  FileText,
} from "lucide-react";

export default function ClientsPage() {
  const [clients, setClients] = useState<ClientAccount[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIndustry, setSelectedIndustry] = useState<string>("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    setClients(ClientsStore.getClients());
    const unsubscribe = ClientsStore.subscribe(() => {
      setClients(ClientsStore.getClients());
    });
    return () => unsubscribe();
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleAddClient = (client: Omit<ClientAccount, "id" | "createdAt">) => {
    const created = ClientsStore.addClient(client);
    showToast(`Client organization ${created.name} registered.`);
  };

  const filteredClients = clients.filter((c) => {
    const matchesIndustry = selectedIndustry === "all" || c.industry === selectedIndustry;
    const matchesSearch =
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.clientCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.primaryContact.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.city.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesIndustry && matchesSearch;
  });

  const totalOutstanding = clients.reduce((sum, c) => sum + c.outstandingBalance, 0);
  const totalInvoiced = clients.reduce((sum, c) => sum + c.totalInvoiced, 0);

  return (
    <MeshShell>
      <div className="space-y-6 max-w-7xl mx-auto pb-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border/80">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Contact className="h-5 w-5 text-primary" />
              <h1 className="text-2xl font-black tracking-tight text-foreground">Client Accounts CRM</h1>
              <Badge variant="outline" className="text-xs bg-primary/10 text-primary border-primary/20">
                Gauzy CRM
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              Hospital networks, orthopedic clinics, medical device OEM buyers, and contract accounts.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              onClick={() => setIsModalOpen(true)}
              className="gap-1.5 h-8 text-xs font-bold bg-primary text-primary-foreground shadow-xs active:scale-[0.97]"
            >
              <Plus className="h-3.5 w-3.5" /> Add Client Organization
            </Button>
          </div>
        </div>

        {/* Toast */}
        {toastMessage && (
          <div className="p-3 bg-primary/10 border border-primary/30 text-primary rounded-xl text-xs font-semibold flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="h-4 w-4" /> {toastMessage}
          </div>
        )}

        {/* Top Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="rounded-xl border border-border/80 bg-card/60 shadow-2xs">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold text-muted-foreground uppercase">Active Client Accounts</p>
                <p className="text-xl font-black font-mono text-foreground mt-0.5">{clients.length} Organizations</p>
              </div>
              <div className="h-9 w-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                <Building2 className="h-4 w-4" />
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-xl border border-border/80 bg-card/60 shadow-2xs">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold text-muted-foreground uppercase">Cumulative Revenue</p>
                <p className="text-xl font-black font-mono text-emerald-600 mt-0.5">
                  ₹{totalInvoiced.toLocaleString()}
                </p>
              </div>
              <div className="h-9 w-9 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                <Coins className="h-4 w-4" />
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-xl border border-border/80 bg-card/60 shadow-2xs">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold text-muted-foreground uppercase">Total Outstanding AR</p>
                <p className="text-xl font-black font-mono text-amber-600 mt-0.5">
                  ₹{totalOutstanding.toLocaleString()}
                </p>
              </div>
              <div className="h-9 w-9 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center">
                <FileText className="h-4 w-4" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-muted/40 border border-border/70 overflow-x-auto w-full sm:w-auto">
            {["all", "Hospital & Healthcare", "Medical Device OEM"].map((ind) => (
              <button
                key={ind}
                onClick={() => setSelectedIndustry(ind)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedIndustry === ind
                    ? "bg-background text-foreground shadow-2xs border border-border/60"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {ind === "all" ? "All Industries" : ind}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search client, city, contact..."
              className="h-8 pl-8 text-xs bg-background/80"
            />
          </div>
        </div>

        {/* Client Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredClients.map((client) => (
            <Card key={client.id} className="rounded-2xl border border-border/80 shadow-xs hover:border-primary/40 transition-colors p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-sm text-foreground truncate">{client.name}</h3>
                    <Badge variant="outline" className="text-[10px] font-mono shrink-0 bg-muted/30">
                      {client.clientCode}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                    <MapPin className="h-3 w-3 shrink-0 text-primary" /> {client.city}, {client.country}
                  </p>
                </div>
                <Badge
                  variant="outline"
                  className={
                    client.status === "active"
                      ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30 font-semibold"
                      : "bg-muted text-muted-foreground"
                  }
                >
                  {client.status.toUpperCase()}
                </Badge>
              </div>

              {/* Contact Pill */}
              <div className="p-3 rounded-xl bg-muted/30 border border-border/60 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-[10px] text-muted-foreground uppercase font-bold">Contact</span>
                  <p className="font-semibold text-foreground">{client.primaryContact}</p>
                  <p className="text-[10px] text-muted-foreground">{client.contactTitle}</p>
                </div>
                <div className="space-y-0.5 font-mono text-[11px] text-muted-foreground">
                  <div className="flex items-center gap-1 truncate">
                    <Mail className="h-3 w-3 text-primary shrink-0" />
                    <span>{client.email}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Phone className="h-3 w-3 text-primary shrink-0" />
                    <span>{client.phone}</span>
                  </div>
                </div>
              </div>

              {/* Financial Snapshot */}
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-border/60 text-xs font-mono">
                <div>
                  <span className="text-[10px] text-muted-foreground font-sans">Payment Terms</span>
                  <p className="font-semibold text-foreground">{client.paymentTerms}</p>
                </div>
                <div>
                  <span className="text-[10px] text-muted-foreground font-sans">Active Projects</span>
                  <p className="font-semibold text-primary flex items-center gap-1">
                    <FolderKanban className="h-3 w-3" /> {client.activeProjectsCount} NPI
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-muted-foreground font-sans">AR Balance</span>
                  <p className={`font-bold ${client.outstandingBalance > 0 ? "text-amber-600" : "text-emerald-600"}`}>
                    {client.currency} {client.outstandingBalance.toLocaleString()}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      <NewClientModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleAddClient}
      />
    </MeshShell>
  );
}
