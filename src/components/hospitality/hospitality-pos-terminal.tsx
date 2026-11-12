"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { POSItem } from "@/types/mesh-terminal";
import { initialPOSItems } from "@/lib/terminal-mock-data";
import { ShoppingCart, Plus, Minus, Trash2, Receipt } from "lucide-react";

interface HospitalityPOSTerminalProps {
  cart: { item: POSItem; quantity: number }[];
  onAddToCart: (item: POSItem) => void;
  onUpdateCartQty: (itemId: string, delta: number) => void;
  onClearCart: () => void;
  onCheckout: (tenderType: "card" | "cash" | "upi") => void;
}

export function HospitalityPOSTerminal({
  cart,
  onAddToCart,
  onUpdateCartQty,
  onClearCart,
  onCheckout,
}: HospitalityPOSTerminalProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const filteredItems = initialPOSItems.filter((i) => {
    if (selectedCategory === "All") return true;
    return i.category.toLowerCase().includes(selectedCategory.toLowerCase());
  });

  const cartTotal = cart.reduce((sum, c) => sum + c.item.price * c.quantity, 0);

  return (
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
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {filteredItems.map((item) => (
            <Card
              key={item.id}
              onClick={() => onAddToCart(item)}
              className="bg-card/90 border-border/80 hover:border-primary/60 cursor-pointer transition-[border-color,transform] duration-100 ease-out shadow-xs p-3.5 flex items-center justify-between group active:scale-[0.98]"
            >
              <div>
                <div className="text-[10px] uppercase font-bold text-muted-foreground font-mono">
                  {item.category}
                </div>
                <div className="text-xs font-bold text-foreground mt-0.5 group-hover:text-primary transition-colors">
                  {item.name}
                </div>
                <div className="text-xs font-mono font-bold text-primary mt-1">
                  ₹{item.price}
                </div>
              </div>
              <Button size="sm" variant="outline" className="h-7 w-7 p-0 rounded-full shrink-0">
                <Plus className="h-3.5 w-3.5" />
              </Button>
            </Card>
          ))}
        </div>
      </div>

      {/* Cart & Checkout Panel */}
      <Card className="bg-card/95 border-border/80 shadow-md h-fit sticky top-24">
        <CardHeader className="pb-3 border-b border-border/70">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <ShoppingCart className="h-4 w-4 text-primary" />
              Current Order
            </CardTitle>
            {cart.length > 0 && (
              <Button
                variant="ghost"
                size="xs"
                onClick={onClearCart}
                className="text-[11px] text-muted-foreground hover:text-rose-600 gap-1"
              >
                <Trash2 className="h-3 w-3" /> Clear
              </Button>
            )}
          </div>
          <CardDescription className="text-[11px]">
            {cart.reduce((sum, c) => sum + c.quantity, 0)} items in register
          </CardDescription>
        </CardHeader>

        <CardContent className="pt-3 space-y-4">
          {cart.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground text-xs space-y-1">
              <Receipt className="h-8 w-8 mx-auto text-muted-foreground/60" />
              <p className="font-semibold text-foreground">Register Cart Empty</p>
              <p className="text-[11px]">Tap any menu item to ring up order.</p>
            </div>
          ) : (
            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {cart.map(({ item, quantity }) => (
                <div
                  key={item.id}
                  className="p-2.5 rounded-xl bg-muted/40 border border-border/50 flex items-center justify-between text-xs"
                >
                  <div className="min-w-0 flex-1 pr-2">
                    <div className="font-semibold text-foreground truncate">{item.name}</div>
                    <div className="text-[11px] font-mono text-muted-foreground">
                      ₹{item.price} × {quantity} = ₹{item.price * quantity}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => onUpdateCartQty(item.id, -1)}
                      className="h-6 w-6 rounded-md bg-muted hover:bg-muted/80 flex items-center justify-center text-muted-foreground hover:text-foreground"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="font-mono font-bold w-5 text-center text-xs">{quantity}</span>
                    <button
                      onClick={() => onUpdateCartQty(item.id, 1)}
                      className="h-6 w-6 rounded-md bg-primary text-primary-foreground flex items-center justify-center"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {cart.length > 0 && (
            <div className="space-y-3 pt-3 border-t border-border/60">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-muted-foreground">Order Total:</span>
                <span className="font-mono text-xl font-black text-primary">₹{cartTotal}</span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <Button
                  size="sm"
                  onClick={() => onCheckout("upi")}
                  className="text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white active:scale-[0.97]"
                >
                  UPI Pay
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onCheckout("card")}
                  className="text-xs font-semibold active:scale-[0.97]"
                >
                  Card POS
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onCheckout("cash")}
                  className="text-xs font-semibold active:scale-[0.97]"
                >
                  Cash Drawer
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
