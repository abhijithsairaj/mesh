"use client";

// MESH VENDOR & SUPPLIER CRM PERSISTENCE STORE
// Supplier qualification lifecycle and procurement terms
// Jayon Surgical Systems MES Platform

import { SupplierRecord } from "@/types/mesh-vendor";

export const initialVendors: SupplierRecord[] = [
  {
    id: "ven-01",
    vendorCode: "SUP-TITANIUM-01",
    name: "Carpenter Technology Corporation",
    category: "raw_materials",
    qualificationStatus: "qualified_iso13485",
    contactPerson: "David Miller (Global Medical Sales)",
    email: "medical-sales@cartech.com",
    phone: "+1 610 208 2000",
    gstTaxId: "33AAACC9988G1Z2",
    paymentTerms: "Net 60",
    leadTimeDays: 14,
    activeOrdersCount: 2,
    suppliedMaterials: ["Ti6Al4V ELI Bar (ASTM F136)", "Custom 465 Stainless"],
    rating: 4.9,
    notes: "Primary titanium alloy supplier. Mill Test Certificates (MTC) 100% compliant with ASTM F136.",
    createdAt: "2026-08-15",
  },
  {
    id: "ven-02",
    vendorCode: "SUP-TOOL-01",
    name: "Sandvik Coromant India",
    category: "cnc_tooling",
    qualificationStatus: "qualified_iso13485",
    contactPerson: "Rajesh Kulkarni (Technical Specialist)",
    email: "rajesh.kulkarni@sandvik.com",
    phone: "+91 20 2710 4000",
    gstTaxId: "27AAACS1818B1Z4",
    paymentTerms: "Net 30",
    leadTimeDays: 3,
    activeOrdersCount: 4,
    suppliedMaterials: ["Solid Carbide Micro Drills", "CoroMill Plura Ball Endmills", "Swiss Inserts"],
    rating: 4.8,
    notes: "Consignment stock agreement active for VMC-5AX and Star Swiss tooling.",
    createdAt: "2026-09-01",
  },
  {
    id: "ven-03",
    vendorCode: "SUP-CLEAN-01",
    name: "DuPont Medical Packaging Division",
    category: "cleanroom_supplies",
    qualificationStatus: "qualified_iso13485",
    contactPerson: "Ananya Sen (Healthcare Account Lead)",
    email: "ananya.sen@dupont.com",
    phone: "+91 124 409 1800",
    gstTaxId: "06AAACD1111E1Z9",
    paymentTerms: "Net 45",
    leadTimeDays: 7,
    activeOrdersCount: 1,
    suppliedMaterials: ["Tyvek 1073B Pouches", "Sterile Header Bags", "Cleanroom Class 7 Gowns"],
    rating: 5.0,
    notes: "Certified sterile barrier manufacturer for all Jayon implant double-pouching.",
    createdAt: "2026-09-10",
  },
  {
    id: "ven-04",
    vendorCode: "SUP-METRO-01",
    name: "Mitutoyo South Asia Pvt. Ltd.",
    category: "metrology_calibration",
    qualificationStatus: "qualified_iso13485",
    contactPerson: "P. Venkatraman (Calibration Engineer)",
    email: "service@mitutoyoindia.com",
    phone: "+91 11 2637 2090",
    gstTaxId: "07AAACM3210C1Z1",
    paymentTerms: "Net 30",
    leadTimeDays: 5,
    activeOrdersCount: 1,
    suppliedMaterials: ["CMM Calibration Standards", "Laser Scan Micrometer Maintenance", "Gauge Blocks"],
    rating: 4.7,
    notes: "NABL accredited calibration laboratory. Bi-annual calibration for QC instruments.",
    createdAt: "2026-09-20",
  },
  {
    id: "ven-05",
    vendorCode: "SUP-LOG-01",
    name: "DHL Express Medical Cold-Chain",
    category: "logistics_freight",
    qualificationStatus: "approved_pending_audit",
    contactPerson: "Kavita Reddy (Healthcare Logistics)",
    email: "kavita.reddy@dhl.com",
    phone: "+91 44 3987 6543",
    gstTaxId: "33AAACD5544H1Z6",
    paymentTerms: "Net 30",
    leadTimeDays: 2,
    activeOrdersCount: 3,
    suppliedMaterials: ["Priority Air Express", "Sterile Implant Courier", "GPS Temperature Loggers"],
    rating: 4.6,
    notes: "Emergency 24h delivery partner for Patient-Specific Implants (PSI) across South India.",
    createdAt: "2026-10-05",
  },
];

const STORAGE_KEY = "mesh_vendors_store_v1";

class VendorStoreClass {
  private vendors: SupplierRecord[] = [];
  private listeners: Set<() => void> = new Set();
  private isInitialized = false;

  constructor() {
    this.init();
  }

  private init() {
    if (this.isInitialized || typeof window === "undefined") return;
    this.isInitialized = true;

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      this.vendors = saved ? JSON.parse(saved) : [...initialVendors];
    } catch {
      this.vendors = [...initialVendors];
    }

    // Cross-tab synchronization
    window.addEventListener("storage", (e) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          this.vendors = JSON.parse(e.newValue);
          this.notify();
        } catch {}
      }
    });
  }

  private persist() {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.vendors));
    } catch (e) {
      console.warn("Storage warning saving vendors:", e);
    }
    this.notify();
  }

  private notify() {
    this.listeners.forEach((fn) => fn());
  }

  public subscribe(listener: () => void): () => void {
    this.init();
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  public getVendors(): SupplierRecord[] {
    this.init();
    return this.vendors;
  }

  public addVendor(vendor: Omit<SupplierRecord, "id" | "createdAt">): SupplierRecord {
    this.init();
    const newVendor: SupplierRecord = {
      ...vendor,
      id: `ven-${Date.now().toString().slice(-4)}`,
      createdAt: new Date().toISOString().substring(0, 10),
    };

    this.vendors = [newVendor, ...this.vendors];
    this.persist();
    return newVendor;
  }

  public updateQualification(id: string, status: SupplierRecord["qualificationStatus"]): void {
    this.init();
    this.vendors = this.vendors.map((v) => (v.id === id ? { ...v, qualificationStatus: status } : v));
    this.persist();
  }

  public deleteVendor(id: string): void {
    this.init();
    this.vendors = this.vendors.filter((v) => v.id !== id);
    this.persist();
  }
}

export const VendorStore = new VendorStoreClass();
