"use client";

import { useState } from "react";
import { MachineRunCard, RunCardStatus } from "@/types/machine-panel";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Box,
  Play,
  Pause,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Plus,
  ArrowRight,
  User,
  Activity,
  Layers,
} from "lucide-react";

interface RunCardBoardTabProps {
  machineId: string;
  runCards: MachineRunCard[];
  onSetActiveRunCard: (runCardId: string) => void;
  onUpdateStatus: (runCardId: string, status: RunCardStatus, reason?: string) => void;
  onOpenAddModal: () => void;
}

const COLUMNS: { id: RunCardStatus; title: string; color: string; badgeVariant: "default" | "secondary" | "outline" | "destructive" }[] = [
  { id: "running", title: "Running (Active)", color: "border-emerald-500/50 bg-emerald-500/5", badgeVariant: "default" },
  { id: "queued", title: "Queued / Scheduled", color: "border-border/80 bg-muted/20", badgeVariant: "outline" },
  { id: "on_hold", title: "On Hold", color: "border-amber-500/40 bg-amber-500/5", badgeVariant: "secondary" },
  { id: "completed", title: "Completed", color: "border-border/60 bg-muted/10", badgeVariant: "outline" },
];

export function RunCardBoardTab({
  machineId,
  runCards,
  onSetActiveRunCard,
  onUpdateStatus,
  onOpenAddModal,
}: RunCardBoardTabProps) {
  const [selectedHoldCard, setSelectedHoldCard] = useState<string | null>(null);
  const [holdReasonInput, setHoldReasonInput] = useState("");

  const handleConfirmHold = (id: string) => {
    onUpdateStatus(id, "on_hold", holdReasonInput.trim() || "Waiting for tooling or QC clearance");
    setSelectedHoldCard(null);
    setHoldReasonInput("");
  };

  return (
    <div className="space-y-4">
      {/* Top Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-card p-3 rounded-xl border border-border/70 shadow-2xs">
        <div>
          <h3 className="text-xs font-bold text-foreground flex items-center gap-2">
            <Box className="h-4 w-4 text-primary" />
            <span>Machine Production Run Cards</span>
          </h3>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Single-active constraint enforced. Active card auto-populates production intervals & quality logs.
          </p>
        </div>
        <Button
          size="sm"
          onClick={onOpenAddModal}
          className="h-8 text-xs font-semibold gap-1.5 bg-primary text-primary-foreground shadow-xs active:scale-[0.97]"
        >
          <Plus className="h-3.5 w-3.5" /> Dispatch New Run Card
        </Button>
      </div>

      {/* 4-Column Board */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {COLUMNS.map((col) => {
          const cardsInCol = runCards.filter((c) => c.status === col.id);

          return (
            <div key={col.id} className="flex flex-col space-y-3">
              {/* Column Header */}
              <div className="flex items-center justify-between px-2 text-xs font-bold text-foreground">
                <div className="flex items-center gap-1.5">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      col.id === "running"
                        ? "bg-emerald-500 animate-pulse"
                        : col.id === "on_hold"
                        ? "bg-amber-500"
                        : col.id === "completed"
                        ? "bg-muted-foreground/60"
                        : "bg-blue-500"
                    }`}
                  />
                  <span>{col.title}</span>
                </div>
                <Badge variant="outline" className="text-[10px] font-mono px-1.5 py-0">
                  {cardsInCol.length}
                </Badge>
              </div>

              {/* Cards Container */}
              <div className="space-y-3 flex-1 min-h-[350px] p-2 rounded-2xl border border-border/60 bg-muted/15">
                {cardsInCol.length === 0 ? (
                  <div className="h-48 border border-dashed border-border/70 rounded-xl flex items-center justify-center text-[11px] text-muted-foreground p-4 text-center">
                    No run cards in {col.title.toLowerCase()}
                  </div>
                ) : (
                  cardsInCol.map((card) => {
                    const totalQty = card.runCardQty || 1;
                    const completed = (card.previousShiftCompletedQty || 0) + (card.confirmedQty || 0);
                    const percent = Math.min(100, Math.round((completed / totalQty) * 100));

                    return (
                      <Card
                        key={card.id}
                        className={`rounded-xl border shadow-xs transition-all duration-150 flex flex-col justify-between gap-3 p-3.5 ${
                          card.status === "running"
                            ? "border-emerald-500/60 bg-card shadow-sm ring-1 ring-emerald-500/30"
                            : card.status === "on_hold"
                            ? "border-amber-500/50 bg-amber-500/5"
                            : "border-border/80 bg-card hover:border-primary/40"
                        }`}
                      >
                        <div className="space-y-2">
                          {/* Card Header */}
                          <div className="flex items-start justify-between gap-1">
                            <div>
                              <span className="font-mono text-xs font-black text-foreground bg-primary/10 px-1.5 py-0.5 rounded">
                                {card.runCardNo}
                              </span>
                              <div className="font-bold text-xs text-foreground mt-1.5 leading-snug">
                                {card.productName}
                              </div>
                            </div>
                            {card.status === "running" && (
                              <Badge className="bg-emerald-600 text-white text-[9px] uppercase font-mono px-1.5 py-0">
                                In Cycle
                              </Badge>
                            )}
                          </div>

                          <div className="text-[11px] text-muted-foreground">
                            Part No: <span className="font-mono text-foreground font-semibold">{card.partNumber}</span>
                          </div>

                          {/* Quantities Grid */}
                          <div className="grid grid-cols-3 gap-1.5 p-2 bg-muted/40 rounded-lg text-center font-mono text-[10px]">
                            <div>
                              <span className="text-muted-foreground block text-[9px] uppercase">Plan</span>
                              <span className="font-bold text-foreground">{card.runCardQty}</span>
                            </div>
                            <div>
                              <span className="text-emerald-600 block text-[9px] uppercase font-bold">Done</span>
                              <span className="font-black text-emerald-600">{card.confirmedQty}</span>
                            </div>
                            <div>
                              <span className="text-amber-600 block text-[9px] uppercase font-bold">Bal</span>
                              <span className="font-black text-amber-600">{card.balanceQty}</span>
                            </div>
                          </div>

                          {/* Progress */}
                          <div className="space-y-1">
                            <div className="flex justify-between text-[10px] font-mono">
                              <span className="text-muted-foreground">Progress ({completed}/{totalQty})</span>
                              <span className="font-bold text-foreground">{percent}%</span>
                            </div>
                            <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-300 ${
                                  card.status === "running" ? "bg-emerald-500" : "bg-primary"
                                }`}
                                style={{ width: `${percent}%` }}
                              />
                            </div>
                          </div>

                          {/* Completed Runcard Details */}
                          {card.status === "completed" && (
                            <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-[10px] space-y-0.5 font-mono">
                              <div className="flex items-center justify-between text-foreground">
                                <span className="text-muted-foreground">Completion Slot:</span>
                                <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                                  {card.completedTimeSlot || "Auto-Closed"}
                                </span>
                              </div>
                              {card.completedAt && (
                                <div className="text-[9px] text-muted-foreground truncate">
                                  Timestamp: {card.completedAt.replace("T", " ").substring(0, 16)}
                                </div>
                              )}
                            </div>
                          )}

                          {/* Hold Reason Banner if On Hold */}
                          {card.status === "on_hold" && card.holdReason && (
                            <div className="p-2 rounded-lg bg-amber-500/10 border border-amber-500/30 text-[10px] text-amber-800 dark:text-amber-200 flex items-start gap-1.5">
                              <AlertTriangle className="h-3 w-3 text-amber-600 shrink-0 mt-0.5" />
                              <span>{card.holdReason}</span>
                            </div>
                          )}
                        </div>

                        {/* Inline Hold Reason Input Drawer */}
                        {selectedHoldCard === card.id && (
                          <div className="p-2 bg-muted/60 rounded-lg space-y-2 text-xs border border-border">
                            <input
                              type="text"
                              value={holdReasonInput}
                              onChange={(e) => setHoldReasonInput(e.target.value)}
                              placeholder="Reason for hold (e.g. material/tool shortage)"
                              className="w-full text-[11px] p-1.5 rounded border border-border bg-background"
                            />
                            <div className="flex justify-end gap-1.5">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setSelectedHoldCard(null)}
                                className="h-6 text-[10px]"
                              >
                                Cancel
                              </Button>
                              <Button
                                size="sm"
                                onClick={() => handleConfirmHold(card.id)}
                                className="h-6 text-[10px] bg-amber-600 hover:bg-amber-700 text-white"
                              >
                                Put on Hold
                              </Button>
                            </div>
                          </div>
                        )}

                        {/* Actions Row */}
                        <div className="flex items-center justify-between pt-2 border-t border-border/50 text-[11px]">
                          {card.status !== "running" && card.status !== "completed" && (
                            <Button
                              size="sm"
                              onClick={() => onSetActiveRunCard(card.id)}
                              className="h-7 text-xs font-bold gap-1 bg-emerald-600 hover:bg-emerald-700 text-white shadow-2xs active:scale-[0.97]"
                              title="Set as the only active running card on this machine"
                            >
                              <Play className="h-3 w-3 fill-current" /> Start / Set Active
                            </Button>
                          )}

                          {card.status === "running" && (
                            <div className="flex items-center gap-1.5 w-full justify-between">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setSelectedHoldCard(card.id)}
                                className="h-7 text-xs border-amber-500/40 text-amber-600 hover:bg-amber-500/10"
                              >
                                <Pause className="h-3 w-3" /> Hold
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => onUpdateStatus(card.id, "completed")}
                                className="h-7 text-xs text-muted-foreground hover:text-foreground"
                              >
                                <CheckCircle2 className="h-3 w-3 text-emerald-600" /> Complete
                              </Button>
                            </div>
                          )}

                          {card.status === "on_hold" && selectedHoldCard !== card.id && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => onSetActiveRunCard(card.id)}
                              className="h-7 text-xs gap-1 border-emerald-500/40 text-emerald-600"
                            >
                              Resume Job
                            </Button>
                          )}
                        </div>
                      </Card>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
