"use client";

import { SyncEngine } from "./sync-engine";
import { InvoicingStore } from "./invoicing-store";

export interface DispatchOrder {
  id: string;
  surgeOrderId: string;
  runcardId: string;
  hospitalName: string;
  recipientDoctor: string;
  productName: string;
  courierPartner: string;
  trackingNumber: string;
  status: "ready_to_dispatch" | "in_transit" | "delivered";
  dispatchedAt?: string;
  deliveredAt?: string;
  invoiceGenerated?: boolean;
  invoiceId?: string;
}

const STORAGE_KEY = "mesh_logistics_store_v1";

const initialDispatches: DispatchOrder[] = [
  {
    id: "DISP-9921",
    surgeOrderId: "SURGE-REQ-9840",
    runcardId: "RC-2026-001",
    hospitalName: "AIIMS Neuro Center, New Delhi",
    recipientDoctor: "Dr. Anita (Neuro Surgery)",
    productName: "3D Printed Cranial Mesh (Patient: Anita M.)",
    courierPartner: "BlueDart Critical Care Medical",
    trackingNumber: "BD-MED-9941029",
    status: "ready_to_dispatch",
  },
  {
    id: "DISP-9920",
    surgeOrderId: "SURGE-ORD-5091",
    runcardId: "RC-2026-002",
    hospitalName: "Apollo Hospitals, Chennai",
    recipientDoctor: "Dr. Smith",
    productName: "Cervical Cage Pro (12mm PEEK) x 48 pcs",
    courierPartner: "DTDC Priority Express",
    trackingNumber: "DTDC-7740112",
    status: "in_transit",
    dispatchedAt: "2026-10-15 08:30",
  },
  {
    id: "DISP-9918",
    surgeOrderId: "SURGE-ORD-5088",
    runcardId: "RC-2026-004",
    hospitalName: "Max Super Speciality Hospital",
    recipientDoctor: "Dr. Anita",
    productName: "Cannulated Cancellous Screws x 120 pcs",
    courierPartner: "Internal Medical Fleet",
    trackingNumber: "JY-FLEET-04",
    status: "delivered",
    dispatchedAt: "2026-10-14 10:00",
    deliveredAt: "2026-10-14 15:45",
  },
];

type Listener = () => void;

class LogisticsStoreService {
  private orders: DispatchOrder[] = [];
  private listeners: Set<Listener> = new Set();
  private initialized = false;

  constructor() {
    if (typeof window !== "undefined") {
      this.init();
    }
  }

  private init() {
    if (this.initialized) return;
    this.initialized = true;

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        this.orders = JSON.parse(saved);
      } else {
        this.orders = [...initialDispatches];
      }
    } catch {
      this.orders = [...initialDispatches];
    }
  }

  private persist() {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.orders));
    } catch (err) {
      console.error("Failed to persist logistics store:", err);
    }
  }

  private notify() {
    this.listeners.forEach((l) => l());
  }

  public subscribe(listener: Listener): () => void {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  public getOrders(): DispatchOrder[] {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    return this.orders;
  }

  public addOrder(order: Omit<DispatchOrder, "id">): DispatchOrder {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    const newOrder: DispatchOrder = {
      ...order,
      id: `DISP-${Math.floor(1000 + Math.random() * 9000)}`,
    };
    this.orders = [newOrder, ...this.orders];
    this.persist();
    SyncEngine.enqueueOrPush("logistics_orders", "insert", newOrder);
    this.notify();
    return newOrder;
  }

  public dispatchOrder(id: string, courier?: string, trackingNo?: string): void {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    const nowStr = new Date().toISOString().replace("T", " ").slice(0, 16);
    this.orders = this.orders.map((o) => {
      if (o.id === id) {
        return {
          ...o,
          status: "in_transit",
          courierPartner: courier || o.courierPartner,
          trackingNumber: trackingNo || o.trackingNumber,
          dispatchedAt: nowStr,
        };
      }
      return o;
    });
    this.persist();
    SyncEngine.enqueueOrPush("logistics_orders", "update", { id, status: "in_transit" });
    this.notify();
  }

  public confirmDelivery(id: string): void {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    const nowStr = new Date().toISOString().replace("T", " ").slice(0, 16);
    this.orders = this.orders.map((o) => {
      if (o.id === id) {
        return {
          ...o,
          status: "delivered",
          deliveredAt: nowStr,
        };
      }
      return o;
    });
    this.persist();
    SyncEngine.enqueueOrPush("logistics_orders", "update", { id, status: "delivered" });
    this.notify();
  }

  public generateInvoice(orderId: string): string | null {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    const order = this.orders.find((o) => o.id === orderId);
    if (!order) return null;

    const inv = InvoicingStore.addInvoice({
      invoiceNumber: `INV-DISP-${order.id}`,
      clientName: order.hospitalName,
      clientEmail: "billing@" + order.hospitalName.toLowerCase().replace(/[^a-z]/g, "") + ".org",
      clientAddress: `${order.hospitalName}, Attn: ${order.recipientDoctor}`,
      clientGstTaxId: "29AAACH1234F1Z5",
      issueDate: new Date().toISOString().slice(0, 10),
      dueDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
      items: [
        {
          id: `item-${Date.now()}`,
          description: `${order.productName} (Runcard: ${order.runcardId}, Ref: ${order.surgeOrderId})`,
          category: "precision_parts",
          quantity: 1,
          unit: "pcs",
          unitRate: 145000,
          amount: 145000,
        },
      ],
      subtotal: 145000,
      taxRatePct: 12,
      taxAmount: 17400,
      discountAmount: 0,
      totalAmount: 162400,
      currency: "INR",
      status: "sent",
      paymentTerms: "Net 30",
      notes: `Custom implant manufactured and dispatched via ${order.courierPartner} (AWB: ${order.trackingNumber})`,
    });

    this.orders = this.orders.map((o) => {
      if (o.id === orderId) {
        return {
          ...o,
          invoiceGenerated: true,
          invoiceId: inv.id,
        };
      }
      return o;
    });
    this.persist();
    this.notify();
    return inv.id;
  }
}

export const LogisticsStore = new LogisticsStoreService();
