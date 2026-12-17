"use client";

import { useState, useEffect } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { initialPOSItems } from "@/lib/terminal-mock-data";
import { POSItem, POSOrder, StockItem, ShiftHandoff, ChecklistItem } from "@/types/mesh-terminal";
import { ArchetypePodsStore } from "@/lib/archetype-pods-store";
import { HospitalityPOSTerminal } from "@/components/hospitality/hospitality-pos-terminal";
import {
  HospitalityInventoryTable,
  HospitalityHandoffTable,
  HospitalityChecklistTable,
} from "@/components/hospitality/hospitality-stock-tables";
import {
  Coffee,
  ShoppingCart,
  Receipt,
  Layers,
  CheckSquare,
  TrendingUp,
  AlertTriangle,
  Sparkles,
} from "lucide-react";

export default function HospitalityPodPage() {
  const [stockItems, setStockItems] = useState<StockItem[]>([]);
  const [posOrders, setPosOrders] = useState<POSOrder[]>([]);
  const [handoffs, setHandoffs] = useState<ShiftHandoff[]>([]);
  const [checklists, setChecklists] = useState<ChecklistItem[]>([]);

  const [activeTab, setActiveTab] = useState<"pos" | "inventory" | "handoff" | "checklists">("pos");
  const [cart, setCart] = useState<{ item: POSItem; quantity: number }[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    setStockItems(ArchetypePodsStore.getStockItems());
    setPosOrders(ArchetypePodsStore.getPOSOrders());
    setHandoffs(ArchetypePodsStore.getHandoffs());
    setChecklists(ArchetypePodsStore.getChecklists());

    const unsub = ArchetypePodsStore.subscribe(() => {
      setStockItems(ArchetypePodsStore.getStockItems());
      setPosOrders(ArchetypePodsStore.getPOSOrders());
      setHandoffs(ArchetypePodsStore.getHandoffs());
      setChecklists(ArchetypePodsStore.getChecklists());
    });
    return unsub;
  }, []);

  const hourlySales = [
    { hour: "7 AM", revenue: 840 },
    { hour: "8 AM", revenue: 2150 },
    { hour: "9 AM", revenue: 4320 },
    { hour: "10 AM", revenue: 3890 },
    { hour: "11 AM", revenue: 2740 },
    { hour: "12 PM", revenue: 4950 },
    { hour: "1 PM", revenue: 3400 },
    { hour: "2 PM", revenue: 1980 },
    { hour: "3 PM", revenue: 2200 },
    { hour: "4 PM", revenue: 3100 },
    { hour: "5 PM", revenue: 2800 },
    { hour: "6 PM", revenue: 1950 },
    { hour: "7 PM", revenue: 1420 },
    { hour: "8 PM", revenue: 980 },
    { hour: "9 PM", revenue: 640 },
    { hour: "10 PM", revenue: 320 },
  ];

  const maxHourRevenue = Math.max(...hourlySales.map((h) => h.revenue));

  const addToCart = (item: POSItem) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.item.id === item.id);
      if (existing) {
        return prev.map((c) =>
          c.item.id === item.id ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [...prev, { item, quantity: 1 }];
    });
  };

  const updateCartQty = (itemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => {
          if (c.item.id === itemId) {
            const nextQty = c.quantity + delta;
            return nextQty > 0 ? { ...c, quantity: nextQty } : null;
          }
          return c;
        })
        .filter(Boolean) as { item: POSItem; quantity: number }[]
    );
  };

  const handleCheckout = async (_tenderType: "card" | "cash" | "upi") => {
    if (cart.length === 0) return;

    const subtotal = cart.reduce((sum, c) => sum + c.item.price * c.quantity, 0);
    const tax = subtotal * 0.085;
    const total = subtotal + tax;

    const newOrder: POSOrder = {
      id: `ord-${Date.now()}`,
      orderNumber: String(1045 + posOrders.length),
      items: cart.map((c) => ({
        itemId: c.item.id,
        name: c.item.name,
        quantity: c.quantity,
        unitPrice: c.item.price,
      })),
      subtotal,
      taxAmount: tax,
      total,
      paymentMethod: _tenderType === "upi" ? "kiosk_nfc" : _tenderType,
      status: "paid",
      depletedStockLines: cart.length,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setPosOrders((prev) => [newOrder, ...prev]);

    // Auto-deplete inventory based on recipes
    setStockItems((prev) =>
      prev.map((stk) => {
        let depletion = 0;
        cart.forEach(({ item, quantity }) => {
          if (item.name.toLowerCase().includes("espresso") && stk.name.toLowerCase().includes("coffee")) {
            depletion += 0.018 * quantity;
          }
          if (item.name.toLowerCase().includes("latte") && stk.name.toLowerCase().includes("milk")) {
            depletion += 0.22 * quantity;
          }
        });
        if (depletion > 0) {
          const nextQty = Math.max(0, Math.round((stk.currentQty - depletion) * 100) / 100);
          return {
            ...stk,
            currentQty: nextQty,
            status: nextQty < stk.parLevel * 0.4 ? "critical" : nextQty < stk.parLevel ? "low" : "ok",
          };
        }
        return stk;
      })
    );

    setCart([]);
    setToastMessage(`Order #${newOrder.orderNumber} closed. Inventory auto-depleted.`);
    setTimeout(() => setToastMessage(null), 3000);

    ArchetypePodsStore.addPOSOrder(newOrder);
  };

  const handleToggleChecklist = (id: string) => {
    ArchetypePodsStore.toggleChecklistItem(id);
    setToastMessage("Safety & sanitation checklist updated.");
    setTimeout(() => setToastMessage(null), 2500);
  };

  const belowParCount = stockItems.filter((s) => s.status !== "ok").length;
  const totalRevenue = posOrders.reduce((sum, o) => sum + o.total, 0);

  return (
    <MeshShell>
      <div className="space-y-8 max-w-7xl mx-auto pb-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border/80">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Coffee className="h-5 w-5 text-amber-600" />
              <h1 className="text-2xl lg:text-3xl font-extrabold tracking-tight text-foreground">
                Hospitality & Kiosk POS Terminal
              </h1>
            </div>
            <p className="text-xs text-muted-foreground">
              Counter register POS, automatic recipe stock depletion, 7am–10pm sales strip, and shift cash drawer balance.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs font-mono bg-muted/40">
              Terminal: POS-BARISTA-01
            </Badge>
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 font-semibold text-xs">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Register Open</span>
            </div>
          </div>
        </div>

        {/* Sync Toast Feedback */}
        {toastMessage && (
          <div className="p-3.5 rounded-xl bg-primary/10 border border-primary/30 text-xs font-medium text-foreground flex items-center justify-between animate-in fade-in">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary shrink-0" />
              <span>{toastMessage}</span>
            </div>
            <button onClick={() => setToastMessage(null)} className="text-[11px] font-bold opacity-70 hover:opacity-100">
              ✕
            </button>
          </div>
        )}

        {/* Sales-by-Hour Bar Strip (7am - 10pm Window) */}
        <Card className="bg-card/90 border-border/80 shadow-xs">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-primary" />
                  Sales-by-Hour Strip (07:00 – 22:00 Window)
                </CardTitle>
                <CardDescription className="text-xs">
                  Real-time paid order revenue distribution across operating hours.
                </CardDescription>
              </div>
              <span className="font-mono text-xs text-muted-foreground">
                Peak: ₹{maxHourRevenue.toLocaleString()}
              </span>
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="grid grid-cols-8 sm:grid-cols-16 gap-1.5 h-20 items-end">
              {hourlySales.map((h) => {
                const heightPct = Math.round((h.revenue / maxHourRevenue) * 100);
                return (
                  <div key={h.hour} className="flex flex-col items-center gap-1 group">
                    <div
                      style={{ height: `${heightPct}%` }}
                      className="w-full bg-primary/80 group-hover:bg-primary rounded-t-sm transition-colors relative"
                    >
                      <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-popover text-popover-foreground text-[9px] font-mono font-bold px-1 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-md">
                        ₹{h.revenue}
                      </div>
                    </div>
                    <span className="text-[9px] font-mono text-muted-foreground truncate w-full text-center">
                      {h.hour.replace(" ", "")}
                    </span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Tab Controls */}
        <div className="flex border-b border-border/80 space-x-2">
          <button
            type="button"
            onClick={() => setActiveTab("pos")}
            className={`pb-3 px-3 text-xs font-semibold border-b-2 transition-colors ${
              activeTab === "pos" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Point of Sale POS
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("inventory")}
            className={`pb-3 px-3 text-xs font-semibold border-b-2 transition-colors ${
              activeTab === "inventory" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Par Stock & Auto-Depletion ({stockItems.length})
            {belowParCount > 0 && (
              <span className="ml-1.5 text-[10px] px-1.5 py-0.2 rounded-full bg-rose-500/20 text-rose-600 font-bold">
                {belowParCount} Low
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("handoff")}
            className={`pb-3 px-3 text-xs font-semibold border-b-2 transition-colors ${
              activeTab === "handoff" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Shift Handoff Log ({handoffs.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("checklists")}
            className={`pb-3 px-3 text-xs font-semibold border-b-2 transition-colors ${
              activeTab === "checklists" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Opening / Closing Checklists ({checklists.filter((c) => c.isCompleted).length}/{checklists.length})
          </button>
        </div>

        {/* Active Tab View */}
        {activeTab === "pos" ? (
          <HospitalityPOSTerminal
            cart={cart}
            onAddToCart={addToCart}
            onUpdateCartQty={updateCartQty}
            onClearCart={() => setCart([])}
            onCheckout={handleCheckout}
          />
        ) : activeTab === "inventory" ? (
          <HospitalityInventoryTable stockItems={stockItems} />
        ) : activeTab === "handoff" ? (
          <HospitalityHandoffTable handoffs={handoffs} />
        ) : (
          <HospitalityChecklistTable
            checklists={checklists}
            onToggleChecklist={handleToggleChecklist}
          />
        )}
      </div>
    </MeshShell>
  );
}
