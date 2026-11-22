"use client";

import { useState, useEffect } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SupplierRecord, SupplierCategory, QualificationStatus } from "@/types/mesh-vendor";
import { VendorStore, initialVendors } from "@/lib/vendor-store";
import {
  Truck,
  Plus,
  Search,
  CheckCircle2,
  AlertTriangle,
  Building2,
  Clock,
  Sparkles,
  Phone,
  Mail,
  ShieldCheck,
  Package,
  Wrench,
  Warehouse,
} from "lucide-react";

export default function VendorsPage() {
  const [vendors, setVendors] = useState<SupplierRecord[]>(initialVendors);
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Form state for adding vendor
  const [vendorCode, setVendorCode] = useState("SUP-NEW-01");
  const [name, setName] = useState("");
  const [category, setCategory] = useState<SupplierCategory>("raw_materials");
  const [contactPerson, setContactPerson] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [gstTaxId, setGstTaxId] = useState("");
  const [paymentTerms, setPaymentTerms] = useState<"Net 30" | "Net 45" | "Net 60" | "Advance">("Net 30");
  const [leadTimeDays, setLeadTimeDays] = useState(7);
  const [suppliedMaterialsStr, setSuppliedMaterialsStr] = useState("");

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  useEffect(() => {
    setVendors(VendorStore.getVendors());
    const unsub = VendorStore.subscribe(() => {
      setVendors(VendorStore.getVendors());
    });
    return () => unsub();
  }, []);

  const handleAddVendor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const materials = suppliedMaterialsStr
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    VendorStore.addVendor({
      vendorCode,
      name,
      category,
      qualificationStatus: "qualified_iso13485",
      contactPerson,
      email,
      phone,
      gstTaxId: gstTaxId || "33AAACD0000X1Z1",
      paymentTerms,
      leadTimeDays: Math.max(1, leadTimeDays),
      activeOrdersCount: 0,
      suppliedMaterials: materials.length > 0 ? materials : ["General Supplies"],
      rating: 5.0,
    });

    setIsModalOpen(false);
    setName("");
    setContactPerson("");
    setEmail("");
    setPhone("");
    setSuppliedMaterialsStr("");
    showToast(`Supplier ${name} onboarded into ISO supply-chain registry.`);
  };

  const handleToggleHold = (vendorId: string, currentStatus: QualificationStatus) => {
    const nextStatus = currentStatus === "conditional_hold" ? "qualified_iso13485" : "conditional_hold";
    VendorStore.updateQualification(vendorId, nextStatus);
    showToast(`Supplier qualification updated to ${nextStatus.replace("_", " ")}`);
  };

  const filteredVendors = vendors.filter((v) => {
    const matchesCategory = categoryFilter === "all" || v.category === categoryFilter;
    const matchesSearch =
      v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.vendorCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.contactPerson.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.suppliedMaterials.some((m) => m.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const qualifiedCount = vendors.filter((v) => v.qualificationStatus === "qualified_iso13485").length;
  const activeOrdersTotal = vendors.reduce((sum, v) => sum + v.activeOrdersCount, 0);

  return (
    <MeshShell>
      <div className="space-y-6 max-w-7xl mx-auto pb-12 text-xs">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border/80">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Truck className="h-5 w-5 text-primary" />
              <h1 className="text-2xl font-black tracking-tight text-foreground">
                Vendors & Supply Chain CRM
              </h1>
              <Badge variant="outline" className="text-xs bg-primary/10 text-primary border-primary/20">
                Gauzy Supply Chain
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              Approved supplier registry, ISO 13485 qualifications, material mills, CNC tooling distributors, and lead-time tracking.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              onClick={() => setIsModalOpen(true)}
              className="gap-1.5 h-8 text-xs font-bold bg-primary text-primary-foreground shadow-xs active:scale-[0.97]"
            >
              <Plus className="h-3.5 w-3.5" /> Onboard Supplier
            </Button>
          </div>
        </div>

        {/* Toast */}
        {toastMessage && (
          <div className="p-3 bg-primary/10 border border-primary/30 text-primary rounded-xl text-xs font-semibold flex items-center gap-2">
            <Sparkles className="h-4 w-4" /> {toastMessage}
          </div>
        )}

        {/* Metric Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="rounded-xl border border-border/80 bg-card/60 shadow-xs taste-card">
            <CardHeader className="pb-1 pt-3.5 px-4">
              <CardDescription className="text-[11px] font-semibold text-muted-foreground uppercase flex items-center justify-between">
                <span>Qualified Suppliers</span>
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
              </CardDescription>
              <CardTitle className="text-2xl font-black font-mono text-emerald-600 pt-0.5">
                {qualifiedCount} / {vendors.length}
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-3">
              <p className="text-[10px] text-muted-foreground">ISO 13485 audit approved</p>
            </CardContent>
          </Card>

          <Card className="rounded-xl border border-border/80 bg-card/60 shadow-xs taste-card">
            <CardHeader className="pb-1 pt-3.5 px-4">
              <CardDescription className="text-[11px] font-semibold text-muted-foreground uppercase flex items-center justify-between">
                <span>Active Purchase Orders</span>
                <Package className="h-4 w-4 text-primary" />
              </CardDescription>
              <CardTitle className="text-2xl font-black font-mono text-foreground pt-0.5">
                {activeOrdersTotal} Open POs
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-3">
              <p className="text-[10px] text-muted-foreground">Titanium bar & micro-tooling in transit</p>
            </CardContent>
          </Card>

          <Card className="rounded-xl border border-border/80 bg-card/60 shadow-xs taste-card">
            <CardHeader className="pb-1 pt-3.5 px-4">
              <CardDescription className="text-[11px] font-semibold text-muted-foreground uppercase flex items-center justify-between">
                <span>Avg Delivery Lead Time</span>
                <Clock className="h-4 w-4 text-amber-600" />
              </CardDescription>
              <CardTitle className="text-2xl font-black font-mono text-amber-600 pt-0.5">
                6.2 Days
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-3">
              <p className="text-[10px] text-muted-foreground">Within standard production buffer</p>
            </CardContent>
          </Card>

          <Card className="rounded-xl border border-border/80 bg-card/60 shadow-xs taste-card">
            <CardHeader className="pb-1 pt-3.5 px-4">
              <CardDescription className="text-[11px] font-semibold text-muted-foreground uppercase flex items-center justify-between">
                <span>Quality Audit Status</span>
                <CheckCircle2 className="h-4 w-4 text-blue-600" />
              </CardDescription>
              <CardTitle className="text-2xl font-black font-mono text-foreground pt-0.5">
                100% Pass
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-3">
              <p className="text-[10px] text-muted-foreground">Mill Test Certs (MTC) validated</p>
            </CardContent>
          </Card>
        </div>

        {/* Controls: Category Filter & Search */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-muted/40 border border-border/70 overflow-x-auto w-full sm:w-auto">
            {[
              { id: "all", label: "All Suppliers" },
              { id: "raw_materials", label: "Raw Materials" },
              { id: "cnc_tooling", label: "CNC Tooling" },
              { id: "cleanroom_supplies", label: "Cleanroom" },
              { id: "metrology_calibration", label: "Metrology" },
              { id: "logistics_freight", label: "Logistics" },
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setCategoryFilter(cat.id)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                  categoryFilter === cat.id
                    ? "bg-background text-foreground shadow-2xs border border-border/60"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search vendor, code, materials..."
              className="h-8 pl-8 text-xs bg-background/80"
            />
          </div>
        </div>

        {/* Vendors Table */}
        <Card className="rounded-xl border border-border/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30">
                  <TableHead>Vendor & Code</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Supplied Materials</TableHead>
                  <TableHead>Lead Time & Terms</TableHead>
                  <TableHead>Qualification</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredVendors.map((v) => (
                  <TableRow key={v.id}>
                    <TableCell>
                      <div className="font-bold text-foreground text-xs">{v.name}</div>
                      <div className="text-[10px] text-muted-foreground font-mono flex items-center gap-1.5 mt-0.5">
                        <span className="font-semibold text-primary">{v.vendorCode}</span>
                        <span>•</span>
                        <span>{v.contactPerson}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="capitalize text-[10px] font-mono">
                        {v.category.replace("_", " ")}
                      </Badge>
                    </TableCell>
                    <TableCell className="max-w-xs">
                      <div className="flex flex-wrap gap-1">
                        {v.suppliedMaterials.map((m, idx) => (
                          <span key={idx} className="px-1.5 py-0.5 rounded bg-muted text-[10px] text-muted-foreground font-medium">
                            {m}
                          </span>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-mono text-foreground">{v.leadTimeDays} Days Lead Time</div>
                      <div className="text-[10px] text-muted-foreground font-mono">{v.paymentTerms} • GST: {v.gstTaxId}</div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={`text-[10px] capitalize font-semibold ${
                          v.qualificationStatus === "qualified_iso13485"
                            ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30"
                            : v.qualificationStatus === "conditional_hold"
                            ? "bg-rose-500/10 text-rose-600 border-rose-500/30"
                            : "bg-amber-500/10 text-amber-600 border-amber-500/30"
                        }`}
                      >
                        {v.qualificationStatus.replace("_", " ")}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleToggleHold(v.id, v.qualificationStatus)}
                        className={`h-7 px-2 text-[10px] font-semibold ${
                          v.qualificationStatus === "conditional_hold"
                            ? "text-emerald-600 border-emerald-500/30"
                            : "text-amber-600 border-amber-500/30"
                        }`}
                      >
                        {v.qualificationStatus === "conditional_hold" ? "Re-Qualify" : "Hold"}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>

        {/* Modal: Onboard Vendor */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 text-xs">
            <Card className="w-full max-w-lg bg-card border-border shadow-xl animate-in zoom-in-95">
              <CardHeader className="pb-3 border-b border-border">
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <Truck className="h-4 w-4 text-primary" /> Onboard Supplier / Vendor
                </CardTitle>
                <CardDescription className="text-xs">
                  Register new raw material mill, cutting tool distributor, or cleanroom supplier into ISO 13485 procurement.
                </CardDescription>
              </CardHeader>
              <form onSubmit={handleAddVendor}>
                <CardContent className="pt-4 space-y-3 max-h-[70vh] overflow-y-auto">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="font-semibold block mb-1">Vendor Code</label>
                      <Input value={vendorCode} onChange={(e) => setVendorCode(e.target.value)} required className="h-8 text-xs font-mono" />
                    </div>
                    <div>
                      <label className="font-semibold block mb-1">Supplier Category</label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value as SupplierCategory)}
                        className="w-full h-8 px-2.5 rounded-lg border border-border bg-background text-xs"
                      >
                        <option value="raw_materials">Raw Materials (Titanium/PEEK)</option>
                        <option value="cnc_tooling">CNC Cutting Tooling</option>
                        <option value="cleanroom_supplies">Cleanroom Consumables</option>
                        <option value="metrology_calibration">Metrology & Calibration</option>
                        <option value="logistics_freight">Logistics & Cold-Chain</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="font-semibold block mb-1">Company / Entity Name</label>
                    <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Carpenter Technology Corp" required className="h-8 text-xs" />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="font-semibold block mb-1">Contact Person</label>
                      <Input value={contactPerson} onChange={(e) => setContactPerson(e.target.value)} placeholder="e.g. David Miller" required className="h-8 text-xs" />
                    </div>
                    <div>
                      <label className="font-semibold block mb-1">Email</label>
                      <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="orders@supplier.com" required className="h-8 text-xs" />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="font-semibold block mb-1">Phone</label>
                      <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91..." className="h-8 text-xs" />
                    </div>
                    <div>
                      <label className="font-semibold block mb-1">Payment Terms</label>
                      <select
                        value={paymentTerms}
                        onChange={(e) => setPaymentTerms(e.target.value as any)}
                        className="w-full h-8 px-2 rounded-lg border border-border bg-background text-xs"
                      >
                        <option value="Net 30">Net 30</option>
                        <option value="Net 45">Net 45</option>
                        <option value="Net 60">Net 60</option>
                        <option value="Advance">Advance</option>
                      </select>
                    </div>
                    <div>
                      <label className="font-semibold block mb-1">Lead Time (Days)</label>
                      <Input type="number" min="1" max="120" value={leadTimeDays} onChange={(e) => setLeadTimeDays(+e.target.value)} className="h-8 text-xs" />
                    </div>
                  </div>

                  <div>
                    <label className="font-semibold block mb-1">Supplied Materials / Items (Comma separated)</label>
                    <Input
                      value={suppliedMaterialsStr}
                      onChange={(e) => setSuppliedMaterialsStr(e.target.value)}
                      placeholder="e.g. Ti6Al4V ELI Bar, Custom 465, Solid Carbide Endmills"
                      className="h-8 text-xs"
                    />
                  </div>
                </CardContent>

                <div className="p-3.5 border-t border-border flex justify-end gap-2 bg-muted/20">
                  <Button type="button" variant="outline" size="sm" onClick={() => setIsModalOpen(false)} className="h-8 text-xs">
                    Cancel
                  </Button>
                  <Button type="submit" size="sm" className="h-8 text-xs font-semibold">
                    Complete Supplier Onboarding
                  </Button>
                </div>
              </form>
            </Card>
          </div>
        )}
      </div>
    </MeshShell>
  );
}
