"use client";

import { useState } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  initialStockItems,
  initialPOSItems,
  initialPOSOrders,
  initialShiftHandoffs,
  initialChecklists,
} from "@/lib/terminal-mock-data";
import { POSItem, POSOrder, StockItem, ShiftHandoff, ChecklistItem } from "@/types/mesh-terminal";
import { SyncEngine } from "@/lib/sync-engine";
import {
  Coffee,
  ShoppingCart,
  Receipt,
  Layers,
  CheckSquare,
  TrendingUp,
  AlertTriangle,
  Plus,
  Minus,
  Trash2,
  DollarSign,
  Clock,
  Sparkles,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";

export default function HospitalityPodPage() {
  const [stockItems, setStockItems] = useState<StockItem[]>(initialStockItems);
  const [posOrders, setPosOrders] = useState<POSOrder[]>(initialPOSOrders);
  const [handoffs, setHandoffs] = useState<ShiftHandoff[]>(initialShiftHandoffs);
  const [checklists, setChecklists] = useState<ChecklistItem[]>(initialChecklists);

  const [activeTab, setActiveTab] = useState<"pos" | "inventory" | "handoff" | "checklists">("pos");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  // Cart state
  const [cart, setCart] = useState<{ item: POSItem; quantity: number }[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Hourly sales strip (7am - 10pm)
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
    { hour: "4 PM", revenue: 1850 },
    { hour: "5 PM", revenue: 1600 },
    { hour: "6 PM", revenue: 950 },
    { hour: "7 PM", revenue: 600 },
    { hour: "8 PM", revenue: 400 },
    { hour: "9 PM", revenue: 250 },
    { hour: "10 PM", revenue: 0 },
  ];

  const maxHourRevenue = Math.max(...hourlySales.map((h) => h.revenue));
  const totalTodayRevenue = hourlySales.reduce((sum, h) => sum + h.revenue, 0);

  // Cart actions
  const addToCart = (item: POSItem) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.item.id === item.id);
      if (existing) {
        return prev.map((c) => (c.item.id === item.id ? { ...c, quantity: c.quantity + 1 } : c));
      }
      return [...prev, { item, quantity: 1 }];
    });
  };

  const updateCartQty = (itemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => (c.item.id === itemId ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0)
    );
  };

  const cartSubtotal = cart.reduce((sum, c) => sum + c.item.price * c.quantity, 0);
  const cartTax = cartSubtotal * 0.085;
  const cartTotal = cartSubtotal + cartTax;

  // Close & Pay Order -> triggers automatic stock depletion
  const handlePayOrder = async () => {
    if (cart.length === 0) return;

    // Deduct stock for all ingredients
    let linesDepleted = 0;
    const updatedStock = stockItems.map((stk) => {
      let deducted = 0;
      cart.forEach((c) => {
        c.item.ingredients.forEach((ing) => {
          if (ing.stockId === stk.id) {
            deducted += ing.qtyDeducted * c.quantity;
          }
        });
      });

      if (deducted > 0) {
        linesDepleted++;
        const nextQty = Math.max(0, +(stk.currentQty - deducted).toFixed(2));
        const status: "ok" | "low" | "critical" =
          nextQty <= stk.parLevel * 0.4 ? "critical" : nextQty < stk.parLevel ? "low" : "ok";
        return { ...stk, currentQty: nextQty, status };
      }
      return stk;
    });

    setStockItems(updatedStock);

    const newOrder: POSOrder = {
      id: `ord-${Date.now().toString().slice(-4)}`,
      orderNumber: `POS-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      items: cart.map((c) => ({
        itemId: c.item.id,
        name: c.item.name,
        unitPrice: c.item.price,
        quantity: c.quantity,
      })),
      subtotal: +cartSubtotal.toFixed(2),
      taxAmount: +cartTax.toFixed(2),
      total: +cartTotal.toFixed(2),
      paymentMethod: "kiosk_nfc",
      status: "paid",
      depletedStockLines: linesDepleted,
    };

    setPosOrders([newOrder, ...posOrders]);
    setCart([]);

    await SyncEngine.enqueueOrPush("pos_orders", "insert", newOrder);
    setToastMessage(
      `Order #${newOrder.orderNumber} paid (₹${newOrder.total}). ${linesDepleted} stock lines auto-depleted.`
    );
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Toggle checklist
  const handleToggleChecklist = (checkId: string) => {
    const nowStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setChecklists((prev) =>
      prev.map((c) =>
        c.id === checkId
          ? {
              ...c,
              isCompleted: !c.isCompleted,
              completedBy: !c.isCompleted ? "Operator (OP-001)" : undefined,
              completedAt: !c.isCompleted ? nowStr : undefined,
            }
          : c
      )
    );
  };

  const filteredPOSItems =
    selectedCategory === "All"
      ? initialPOSItems
      : initialPOSItems.filter((item) => item.category === selectedCategory);

  const belowParCount = stockItems.filter((s) => s.status !== "ok").length;

  return (
    <MeshShell>
      <div className="space-y-8 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border/80">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Coffee className="h-5 w-5 text-primary" />
              <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
                Hospitality, Kiosk POS & Par Stock
              </h1>
            </div>
            <p className="text-sm text-muted-foreground">
              Counter checkout terminal with automated ingredient stock depletion, 7am–10pm sales strip, and shift handoffs.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="px-3 py-1 font-mono text-xs bg-emerald-500/10 text-emerald-600 border-emerald-500/30">
              Today Revenue: ₹{totalTodayRevenue.toLocaleString()}
            </Badge>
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
                      className="w-full bg-primary/80 group-hover:bg-primary rounded-t-sm transition-colors duration-100 ease-out relative"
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
            className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-colors duration-100 ease-out ${
              activeTab === "pos"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Point of Sale POS
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("inventory")}
            className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-colors duration-100 ease-out ${
              activeTab === "inventory"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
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
            className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-colors duration-100 ease-out ${
              activeTab === "handoff"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Shift Handoff Log ({handoffs.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("checklists")}
            className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-colors duration-100 ease-out ${
              activeTab === "checklists"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Opening / Closing Checklists ({checklists.filter((c) => c.isCompleted).length}/{checklists.length})
          </button>
        </div>

        {/* Tab 1: Point of Sale Terminal */}
        {activeTab === "pos" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Menu Grid (2 Cols) */}
            <div className="lg:col-span-2 space-y-4">
              {/* Category Filter Pills */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
                {["All", "Beverages", "Bakery", "Bowls & Meals"].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                      selectedCategory === cat
                        ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                        : "bg-muted/50 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Items Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {filteredPOSItems.map((item) => (
                  <Card
                    key={item.id}
                    onClick={() => addToCart(item)}
                    className="bg-card/90 border-border/80 hover:border-primary/60 cursor-pointer transition-[border-color,transform] duration-100 ease-out shadow-xs p-4 flex items-center justify-between group active:scale-[0.99]"
                  >
                    <div>
                      <div className="text-[10px] uppercase font-bold text-muted-foreground font-mono">
                        {item.category}
                      </div>
                      <div className="text-sm font-bold text-foreground mt-0.5 group-hover:text-primary transition-colors">
                        {item.name}
                      </div>
                      <div className="text-xs font-mono font-bold text-primary mt-1">
                        ₹{item.price}
                      </div>
                    </div>
                    <Button size="sm" variant="outline" className="h-8 w-8 p-0 rounded-full shrink-0">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </Card>
                ))}
              </div>
            </div>

            {/* Cart & Checkout Panel (1 Col) */}
            <Card className="bg-card/90 border-border/80 shadow-xs flex flex-col justify-between h-fit">
              <CardHeader className="pb-3 border-b border-border/70">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base font-bold flex items-center gap-2">
                    <ShoppingCart className="h-4 w-4 text-primary" />
                    Order Cart
                  </CardTitle>
                  <Badge variant="outline" className="text-xs font-mono">
                    {cart.reduce((sum, c) => sum + c.quantity, 0)} Items
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="pt-4 space-y-4">
                {cart.length === 0 ? (
                  <div className="py-12 text-center text-xs text-muted-foreground">
                    Your cart is empty. Select items to add.
                  </div>
                ) : (
                  <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                    {cart.map(({ item, quantity }) => (
                      <div key={item.id} className="flex items-center justify-between text-xs gap-2">
                        <div className="truncate flex-1">
                          <div className="font-semibold text-foreground truncate">{item.name}</div>
                          <div className="text-[10px] text-muted-foreground font-mono">
                            ₹{item.price} each
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={() => updateCartQty(item.id, -1)}
                            className="h-6 w-6 rounded bg-muted hover:bg-muted/80 flex items-center justify-center font-bold"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-5 text-center font-mono font-bold">{quantity}</span>
                          <button
                            onClick={() => updateCartQty(item.id, 1)}
                            className="h-6 w-6 rounded bg-muted hover:bg-muted/80 flex items-center justify-center font-bold"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <div className="w-14 text-right font-mono font-bold text-foreground">
                          ₹{item.price * quantity}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Subtotal, Tax, Total */}
                <div className="pt-3 border-t border-border/70 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span>Subtotal</span>
                    <span className="font-mono">₹{cartSubtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span>GST (8.5%)</span>
                    <span className="font-mono">₹{cartTax.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between font-bold text-foreground text-sm pt-1 border-t border-border/40">
                    <span>Total Due</span>
                    <span className="font-mono text-primary text-base">₹{cartTotal.toFixed(2)}</span>
                  </div>
                </div>

                <Button
                  onClick={handlePayOrder}
                  disabled={cart.length === 0}
                  className="w-full font-bold shadow-xs gap-2 py-5"
                >
                  <Receipt className="h-4 w-4" /> Close & Pay (Auto-Deplete Stock)
                </Button>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Tab 2: Inventory & Par Levels */}
        {activeTab === "inventory" && (
          <Card className="bg-card/90 border-border/80 shadow-xs">
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base font-bold">Par Level Control & Stock Depletion</CardTitle>
                <CardDescription className="text-xs">
                  Stock levels linked directly to POS sales orders and manual ingredient pulls.
                </CardDescription>
              </div>
              <Badge variant="outline" className="text-xs font-mono">
                {stockItems.length} Monitored Lines
              </Badge>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Code</TableHead>
                    <TableHead>Item Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead className="text-right">Current Stock</TableHead>
                    <TableHead className="text-right">Par Level</TableHead>
                    <TableHead className="w-48">Stock vs Par Bar</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stockItems.map((stk) => {
                    const ratio = Math.min(100, Math.round((stk.currentQty / stk.parLevel) * 100));
                    return (
                      <TableRow key={stk.id}>
                        <TableCell className="font-mono text-xs font-bold text-foreground">{stk.code}</TableCell>
                        <TableCell className="font-semibold text-xs text-foreground">{stk.name}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{stk.category}</TableCell>
                        <TableCell className="text-right font-mono text-xs font-bold text-foreground">
                          {stk.currentQty} {stk.unit}
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs text-muted-foreground">
                          {stk.parLevel} {stk.unit}
                        </TableCell>
                        <TableCell>
                          <div className="w-full bg-muted/60 h-2 rounded-full overflow-hidden">
                            <div
                              style={{ width: `${ratio}%` }}
                              className={`h-full rounded-full transition-[width,background-color] duration-200 ease-out ${
                                stk.status === "critical"
                                  ? "bg-rose-500"
                                  : stk.status === "low"
                                  ? "bg-amber-500"
                                  : "bg-emerald-500"
                              }`}
                            />
                          </div>
                        </TableCell>
                        <TableCell>
                          {stk.status === "ok" && (
                            <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-emerald-500/30 text-[10px]">
                              Adequate
                            </Badge>
                          )}
                          {stk.status === "low" && (
                            <Badge variant="outline" className="bg-amber-500/10 text-amber-600 border-amber-500/30 text-[10px]">
                              Below Par
                            </Badge>
                          )}
                          {stk.status === "critical" && (
                            <Badge variant="outline" className="bg-rose-500/10 text-rose-600 border-rose-500/30 text-[10px] animate-pulse">
                              Critical Low
                            </Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}

        {/* Tab 3: Shift Handoff */}
        {activeTab === "handoff" && (
          <Card className="bg-card/90 border-border/80 shadow-xs">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold">Operator Shift Handoff & Cash Variance</CardTitle>
              <CardDescription className="text-xs">
                Audited register cash drawer counts, notes from outgoing barista, and shift keys.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Shift</TableHead>
                    <TableHead>Outgoing Operator</TableHead>
                    <TableHead>Incoming Operator</TableHead>
                    <TableHead className="text-right">Drawer Count (₹)</TableHead>
                    <TableHead className="text-right">Expected (₹)</TableHead>
                    <TableHead className="text-right">Cash Delta</TableHead>
                    <TableHead>Handoff Notes</TableHead>
                    <TableHead>Timestamp</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {handoffs.map((sh) => (
                    <TableRow key={sh.id}>
                      <TableCell>
                        <Badge variant="outline" className="text-xs font-mono bg-muted/40">
                          {sh.shiftKey} Shift
                        </Badge>
                      </TableCell>
                      <TableCell className="font-semibold text-xs text-foreground">{sh.outgoingOperator}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{sh.incomingOperator}</TableCell>
                      <TableCell className="text-right font-mono text-xs font-bold text-foreground">
                        ₹{sh.cashDrawerCount.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs text-muted-foreground">
                        ₹{sh.cashExpected.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs font-bold text-emerald-600">
                        +₹{sh.cashDelta}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">{sh.notes}</TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">{sh.timestamp}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}

        {/* Tab 4: Checklists */}
        {activeTab === "checklists" && (
          <Card className="bg-card/90 border-border/80 shadow-xs">
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base font-bold">Opening / Closing Sanitation & Safety Checklists</CardTitle>
                <CardDescription className="text-xs">
                  Required checks stamped with operator initials and live time verification.
                </CardDescription>
              </div>
              <Badge variant="outline" className="text-xs font-mono">
                {checklists.filter((c) => c.isCompleted).length} / {checklists.length} Verified
              </Badge>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {checklists.map((chk) => (
                  <div
                    key={chk.id}
                    onClick={() => handleToggleChecklist(chk.id)}
                    className="p-3.5 rounded-xl border border-border/70 bg-card hover:bg-muted/30 cursor-pointer flex items-center justify-between gap-3 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`h-5 w-5 rounded-md border flex items-center justify-center shrink-0 ${
                          chk.isCompleted
                            ? "bg-primary border-primary text-primary-foreground"
                            : "border-border/80"
                        }`}
                      >
                        {chk.isCompleted && <CheckCircle2 className="h-4 w-4" />}
                      </div>
                      <div>
                        <div
                          className={`text-xs font-semibold ${
                            chk.isCompleted ? "line-through text-muted-foreground" : "text-foreground"
                          }`}
                        >
                          {chk.title}
                        </div>
                        <div className="text-[10px] text-muted-foreground flex items-center gap-2 mt-0.5">
                          <span className="uppercase font-mono font-bold text-primary">{chk.type}</span>
                          <span>•</span>
                          <span>Category: {chk.category}</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right text-[11px] font-mono text-muted-foreground shrink-0">
                      {chk.isCompleted ? (
                        <span className="text-emerald-600 font-semibold">
                          {chk.completedBy} at {chk.completedAt}
                        </span>
                      ) : (
                        <span className="text-amber-600">Pending Check</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </MeshShell>
  );
}
