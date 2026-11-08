"use client";

import { useState } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Truck,
  CheckCircle2,
  Package,
  FileText,
  Send,
  Building2,
  ArrowUpRight,
  ShieldCheck,
  X,
  Printer,
  Compass,
} from "lucide-react";

interface DispatchOrder {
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
}

const mockDispatches: DispatchOrder[] = [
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

export default function DispatchDeliveryPage() {
  const [orders, setOrders] = useState<DispatchOrder[]>(mockDispatches);
  const [webhookMessage, setWebhookMessage] = useState<string | null>(null);
  const [selectedPodOrder, setSelectedPodOrder] = useState<DispatchOrder | null>(null);

  const handleDispatch = (id: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === id
          ? {
              ...o,
              status: "in_transit",
              dispatchedAt: new Date().toISOString().replace("T", " ").substring(0, 16),
            }
          : o
      )
    );

    // Trigger decoupled webhook notification
    setWebhookMessage("Webhook dispatched to Surge: Order status updated to IN_TRANSIT with tracking #BD-MED-9941029");
    setTimeout(() => setWebhookMessage(null), 5000);
  };

  const handleConfirmDelivery = (id: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === id
          ? {
              ...o,
              status: "delivered",
              deliveredAt: new Date().toISOString().replace("T", " ").substring(0, 16),
            }
          : o
      )
    );

    setWebhookMessage("Webhook dispatched to Surge: Order marked DELIVERED with hospital POD signature.");
    setTimeout(() => setWebhookMessage(null), 5000);
  };

  return (
    <MeshShell>
      <div className="space-y-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Truck className="h-5 w-5 text-primary" />
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                Logistics, Dispatch & Delivery Hub
              </h1>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Fulfillment of Surge Sales Orders, Courier Tracking & Automatic Status Webhooks.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="px-3 py-1 text-xs">
              Cold / Sterile Chain of Custody
            </Badge>
          </div>
        </div>

        {/* Webhook Flash Notification */}
        {webhookMessage && (
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg flex items-center justify-between text-xs text-emerald-600 dark:text-emerald-400">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" />
              {webhookMessage}
            </span>
            <Badge variant="success" className="text-[10px]">Surge Webhook: 200 OK</Badge>
          </div>
        )}

        {/* Consignment Table */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Hospital Delivery Consignments</CardTitle>
            <CardDescription className="text-xs">
              Every dispatched surgical implant triggers an automated notification back to Surge.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Dispatch ID</TableHead>
                  <TableHead>Surge Order Ref</TableHead>
                  <TableHead>Hospital & Surgeon</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Courier / Carrier</TableHead>
                  <TableHead>Tracking Number</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-mono text-xs font-bold text-primary">
                      {item.id}
                    </TableCell>
                    <TableCell className="text-xs font-mono">{item.surgeOrderId}</TableCell>
                    <TableCell>
                      <div className="text-xs font-medium">{item.hospitalName}</div>
                      <div className="text-[10px] text-muted-foreground">{item.recipientDoctor}</div>
                    </TableCell>
                    <TableCell className="text-xs font-medium max-w-xs truncate">
                      {item.productName}
                    </TableCell>
                    <TableCell className="text-xs">{item.courierPartner}</TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {item.trackingNumber}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          item.status === "delivered"
                            ? "success"
                            : item.status === "in_transit"
                            ? "warning"
                            : "default"
                        }
                        className="text-[10px] capitalize"
                      >
                        {item.status.replace(/_/g, " ")}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {item.status === "ready_to_dispatch" && (
                        <Button
                          size="xs"
                          onClick={() => handleDispatch(item.id)}
                          className="gap-1 text-xs"
                        >
                          <Send className="h-3 w-3" /> Handover & Ship
                        </Button>
                      )}
                      {item.status === "in_transit" && (
                        <Button
                          size="xs"
                          variant="secondary"
                          onClick={() => handleConfirmDelivery(item.id)}
                          className="gap-1 text-xs text-emerald-600 font-semibold"
                        >
                          <CheckCircle2 className="h-3 w-3" /> Confirm POD Delivery
                        </Button>
                      )}
                      {item.status === "delivered" && (
                        <Button
                          variant="ghost"
                          size="xs"
                          onClick={() => setSelectedPodOrder(item)}
                          className="gap-1 text-xs text-muted-foreground hover:text-foreground active:scale-[0.97]"
                        >
                          <FileText className="h-3 w-3" /> View POD
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* Hospital Proof of Delivery (POD) Modal */}
      {selectedPodOrder && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-3xl p-6 max-w-lg w-full shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-border/60">
              <div className="flex items-center gap-2">
                <div className="h-9 w-9 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-600">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-foreground">Hospital Proof of Delivery (POD)</h3>
                  <p className="text-xs text-muted-foreground font-mono">Consignment ID: {selectedPodOrder.id}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPodOrder(null)}
                className="h-7 w-7 rounded-full bg-muted/50 hover:bg-muted flex items-center justify-center text-muted-foreground transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-muted/40 border border-border space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Surge Clinical Case Ref:</span>
                  <span className="font-mono font-bold text-primary">{selectedPodOrder.surgeOrderId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Receiving Hospital:</span>
                  <span className="font-bold text-foreground">{selectedPodOrder.hospitalName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Recipient Surgeon:</span>
                  <span className="font-bold text-foreground">{selectedPodOrder.recipientDoctor}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Product Dispatched:</span>
                  <span className="font-semibold text-foreground">{selectedPodOrder.productName}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-foreground font-mono">
                <div>
                  <span className="text-[10px] text-muted-foreground uppercase font-bold block font-sans">Carrier & AWB</span>
                  <span>{selectedPodOrder.courierPartner}</span>
                  <span className="block text-primary font-bold">{selectedPodOrder.trackingNumber}</span>
                </div>
                <div>
                  <span className="text-[10px] text-muted-foreground uppercase font-bold block font-sans">Delivered Timestamp</span>
                  <span>{selectedPodOrder.deliveredAt || "2026-10-14 15:45"}</span>
                  <Badge variant="success" className="text-[9px] mt-1 font-sans">POD Verified</Badge>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-background border border-border space-y-1">
                <span className="text-[10px] text-muted-foreground uppercase font-bold block">Hospital O.T. Receiving Sign-off</span>
                <p className="font-serif italic text-foreground text-sm">"Received sterile package intact with unbroken tamper seals. Ready for surgical implantation."</p>
                <span className="text-[10px] text-muted-foreground block text-right font-sans">— Nurse In-Charge, AIIMS Neuro O.T. Room 4</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-border/60">
              <Button variant="ghost" size="sm" onClick={() => setSelectedPodOrder(null)} className="text-xs">
                Close
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => window.print()}
                className="gap-1.5 text-xs active:scale-[0.97]"
              >
                <Printer className="h-3.5 w-3.5" /> Print Delivery Slip
              </Button>
            </div>
          </div>
        </div>
      )}
    </MeshShell>
  );
}
