"use client";

import { AgentActionPayload } from "@/types/mesh-chat";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Box,
  Cpu,
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  ExternalLink,
  ShieldCheck,
} from "lucide-react";

interface AgentActionCardProps {
  messageId: string;
  action: AgentActionPayload;
  onExecute: (messageId: string, actionKey: string) => void;
}

export function AgentActionCard({ messageId, action, onExecute }: AgentActionCardProps) {
  const getIcon = () => {
    switch (action.type) {
      case "runcard_card":
        return <Box className="h-4 w-4 text-primary" />;
      case "machine_telemetry":
        return <Cpu className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />;
      case "ncr_ticket":
        return <AlertTriangle className="h-4 w-4 text-destructive" />;
      case "inspection_eval":
        return <CheckCircle2 className="h-4 w-4 text-emerald-600" />;
      default:
        return <Sparkles className="h-4 w-4 text-primary" />;
    }
  };

  return (
    <div className="mt-2.5 rounded-xl border border-border/70 bg-card/90 shadow-2xs overflow-hidden transition-all">
      {/* Card Header */}
      <div className="px-3.5 py-2.5 bg-muted/40 border-b border-border/60 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="h-6 w-6 rounded-md bg-background border border-border/70 flex items-center justify-center shrink-0 shadow-2xs">
            {getIcon()}
          </div>
          <span className="text-xs font-semibold text-foreground truncate">
            {action.title}
          </span>
        </div>
        {action.statusBadge && (
          <Badge
            variant={action.badgeVariant || "default"}
            className="text-[10px] uppercase font-mono px-2 py-0.5 shrink-0"
          >
            {action.statusBadge}
          </Badge>
        )}
      </div>

      {/* Card Body with Concentric Radius Math (Ri = Ro - p) */}
      <div className="p-3 space-y-2.5 text-xs">
        <div className="p-2.5 rounded-lg bg-muted/30 border border-border/50 text-[11px] text-muted-foreground font-mono">
          {action.summary}
        </div>

        {/* Live Action Buttons (Buzz-Style Execution) */}
        <div className="flex items-center gap-2 pt-1 border-t border-border/50">
          {action.primaryActionLabel && action.primaryActionKey && (
            <Button
              size="xs"
              onClick={() => onExecute(messageId, action.primaryActionKey!)}
              className="gap-1.5 text-xs font-semibold shadow-xs active:scale-[0.97]"
            >
              {action.type === "machine_telemetry" ? (
                action.data.status === "running" ? (
                  <>
                    <Pause className="h-3 w-3" />
                    <span>{action.primaryActionLabel}</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3 w-3" />
                    <span>{action.primaryActionLabel}</span>
                  </>
                )
              ) : action.type === "runcard_card" ? (
                <>
                  <span>{action.primaryActionLabel}</span>
                  <ChevronRight className="h-3 w-3" />
                </>
              ) : (
                <span>{action.primaryActionLabel}</span>
              )}
            </Button>
          )}

          {action.secondaryActionLabel && action.secondaryActionKey && (
            <Button
              variant="outline"
              size="xs"
              onClick={() => onExecute(messageId, action.secondaryActionKey!)}
              className="gap-1 text-xs text-muted-foreground hover:text-foreground border-border/70 active:scale-[0.97]"
            >
              <span>{action.secondaryActionLabel}</span>
              <ExternalLink className="h-2.5 w-2.5 opacity-70" />
            </Button>
          )}

          {action.executedBy && (
            <span className="ml-auto text-[10px] font-mono text-muted-foreground flex items-center gap-1">
              <ShieldCheck className="h-3 w-3 text-emerald-600" />
              <span>{action.executedBy} ({action.executedAt})</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
