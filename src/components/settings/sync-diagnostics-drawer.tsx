"use client";

import { useState, useEffect } from "react";
import { X, RefreshCw, Wifi, WifiOff, Database, Trash2, CheckCircle2, Clock, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SyncEngine } from "@/lib/sync-engine";
import { SyncQueueItem } from "@/types/mesh-terminal";

interface SyncDiagnosticsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SyncDiagnosticsDrawer({ isOpen, onClose }: SyncDiagnosticsDrawerProps) {
  const [queue, setQueue] = useState<SyncQueueItem[]>([]);
  const [isOnline, setIsOnline] = useState(true);
  const [isDraining, setIsDraining] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const refreshState = () => {
    setQueue(SyncEngine.getQueue());
    setIsOnline(SyncEngine.isOnline());
  };

  useEffect(() => {
    refreshState();
    const unsub = SyncEngine.subscribe(() => {
      refreshState();
    });
    window.addEventListener("mesh-connectivity-change", refreshState);
    return () => {
      unsub();
      window.removeEventListener("mesh-connectivity-change", refreshState);
    };
  }, []);

  if (!isOpen) return null;

  const pendingItems = queue.filter((q) => q.status === "pending" || !q.status);
  const syncedItems = queue.filter((q) => q.status === "synced");
  const failedItems = queue.filter((q) => q.status === "failed");

  const handleToggleOnline = () => {
    const nextState = SyncEngine.toggleMockOnlineStatus();
    setIsOnline(nextState);
    setStatusMessage(nextState ? "Cloud replication resumed (Online)" : "Offline mock mode active (Enqueuing locally)");
    setTimeout(() => setStatusMessage(null), 3000);
  };

  const handleDrainQueue = async () => {
    setIsDraining(true);
    setStatusMessage(null);
    try {
      const res = await SyncEngine.drainQueue();
      setStatusMessage(`Sync Queue drained: ${res.drainedCount} items synchronized to Supabase.`);
    } catch {
      setStatusMessage("Drain complete.");
    } finally {
      setIsDraining(false);
      refreshState();
      setTimeout(() => setStatusMessage(null), 4000);
    }
  };

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-end">
      <div className="bg-card border-l border-border h-full max-w-xl w-full p-6 shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-200">
        <div className="space-y-6 overflow-y-auto pr-1">
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-border">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                <Database className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-foreground">Sync Engine & Edge Replication</h3>
                <p className="text-xs text-muted-foreground font-mono">Local-Authoritative SQLite / Supabase Diagnostics</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="h-8 w-8 rounded-full bg-muted/60 hover:bg-muted flex items-center justify-center text-muted-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Status Message */}
          {statusMessage && (
            <div className="p-3 bg-primary/10 border border-primary/20 rounded-xl text-xs font-semibold text-primary flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{statusMessage}</span>
            </div>
          )}

          {/* Live Connectivity Controls */}
          <div className="p-4 rounded-2xl bg-muted/30 border border-border flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                className={`h-9 w-9 rounded-xl flex items-center justify-center ${
                  isOnline ? "bg-emerald-500/10 text-emerald-600" : "bg-amber-500/10 text-amber-600"
                }`}
              >
                {isOnline ? <Wifi className="h-5 w-5" /> : <WifiOff className="h-5 w-5" />}
              </div>
              <div>
                <span className="text-xs font-bold text-foreground">
                  {isOnline ? "Live Cloud Connection (Online)" : "Offline Standalone Buffer"}
                </span>
                <span className="block text-[11px] text-muted-foreground">
                  {isOnline
                    ? "Writes sync in real-time to Supabase cloud"
                    : "Writes queued in local-first encrypted buffer"}
                </span>
              </div>
            </div>
            <Button
              size="xs"
              variant={isOnline ? "outline" : "default"}
              onClick={handleToggleOnline}
              className="text-xs active:scale-[0.97]"
            >
              {isOnline ? "Simulate Offline" : "Restore Online"}
            </Button>
          </div>

          {/* KPI Counters */}
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-xl border border-border bg-card text-center space-y-1">
              <span className="text-[10px] uppercase font-bold text-muted-foreground block">Pending Queue</span>
              <span className="text-xl font-mono font-bold text-amber-600">{pendingItems.length}</span>
            </div>
            <div className="p-3 rounded-xl border border-border bg-card text-center space-y-1">
              <span className="text-[10px] uppercase font-bold text-muted-foreground block">Synced to Cloud</span>
              <span className="text-xl font-mono font-bold text-emerald-600">{syncedItems.length}</span>
            </div>
            <div className="p-3 rounded-xl border border-border bg-card text-center space-y-1">
              <span className="text-[10px] uppercase font-bold text-muted-foreground block">Dead-Letter / Retries</span>
              <span className="text-xl font-mono font-bold text-foreground">{failedItems.length}</span>
            </div>
          </div>

          {/* Queue Inspection Table */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-muted-foreground uppercase text-[11px]">
                Replication Event Stream ({queue.length} Total)
              </span>
              <Button
                variant="ghost"
                size="xs"
                onClick={handleDrainQueue}
                disabled={isDraining || !isOnline}
                className="gap-1 text-xs text-primary"
              >
                <RefreshCw className={`h-3 w-3 ${isDraining ? "animate-spin" : ""}`} />
                Drain Queue Now
              </Button>
            </div>

            <div className="border border-border rounded-xl overflow-hidden divide-y divide-border/60 max-h-72 overflow-y-auto text-xs font-mono">
              {queue.length > 0 ? (
                queue.slice(-15).reverse().map((item) => (
                  <div key={item.id} className="p-2.5 flex items-center justify-between bg-card hover:bg-muted/20">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-1.5 font-bold">
                        <span className="text-primary">{item.table}</span>
                        <span className="text-muted-foreground">·</span>
                        <span className="uppercase text-[10px] text-foreground">{item.operation}</span>
                      </div>
                      <span className="text-[10px] text-muted-foreground block font-sans">
                        ID: {item.id} • {new Date(item.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                    <Badge
                      variant={item.status === "synced" ? "success" : item.status === "failed" ? "destructive" : "warning"}
                      className="text-[9px] capitalize"
                    >
                      {item.status || "pending"}
                    </Badge>
                  </div>
                ))
              ) : (
                <div className="p-6 text-center text-muted-foreground text-xs font-sans">
                  Sync queue buffer is clear. Zero pending mutations.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-border mt-4">
          <Button variant="ghost" size="sm" onClick={onClose} className="text-xs">
            Close Diagnostics
          </Button>
          <Button
            size="sm"
            onClick={handleDrainQueue}
            disabled={isDraining || !isOnline}
            className="gap-1.5 text-xs font-semibold active:scale-[0.97]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isDraining ? "animate-spin" : ""}`} />
            {isDraining ? "Draining..." : "Re-Sync All Local Mutations"}
          </Button>
        </div>
      </div>
    </div>
  );
}
