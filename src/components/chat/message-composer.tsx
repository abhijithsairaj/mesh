"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Send,
  Sparkles,
  Paperclip,
  Smile,
  Box,
  Cpu,
  AlertTriangle,
  HelpCircle,
} from "lucide-react";

interface MessageComposerProps {
  channelName: string;
  onSendMessage: (content: string) => void;
}

interface SlashCommandOption {
  cmd: string;
  args: string;
  description: string;
  icon: React.ReactNode;
}

export function MessageComposer({ channelName, onSendMessage }: MessageComposerProps) {
  const [text, setText] = useState("");
  const [showSlashMenu, setShowSlashMenu] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const slashCommands: SlashCommandOption[] = [
    {
      cmd: "/runcard",
      args: "RC-2026-001",
      description: "Query batch runcard status and live stage progression card",
      icon: <Box className="h-3.5 w-3.5 text-primary" />,
    },
    {
      cmd: "/machine",
      args: "STAR-SWISS-01",
      description: "Query spindle load, cycle timer, and station start/pause controls",
      icon: <Cpu className="h-3.5 w-3.5 text-emerald-600" />,
    },
    {
      cmd: "/ncr",
      args: "RC-2026-003 Tool chatter defect",
      description: "Instantly flag non-conformance and quarantine batch under ISO 13485",
      icon: <AlertTriangle className="h-3.5 w-3.5 text-destructive" />,
    },
    {
      cmd: "/ask",
      args: "ASTM F136 titanium tolerance",
      description: "Ask MESH Agent about specs, material standards, or OEE",
      icon: <Sparkles className="h-3.5 w-3.5 text-purple-600" />,
    },
  ];

  useEffect(() => {
    if (text.startsWith("/") && text.length <= 10) {
      setShowSlashMenu(true);
    } else {
      setShowSlashMenu(false);
    }
  }, [text]);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!text.trim()) return;
    onSendMessage(text);
    setText("");
    setShowSlashMenu(false);
  };

  const handleSelectSlash = (item: SlashCommandOption) => {
    setText(`${item.cmd} ${item.args}`);
    setShowSlashMenu(false);
    inputRef.current?.focus();
  };

  const handleCannedReply = (canned: string) => {
    onSendMessage(canned);
  };

  return (
    <div className="p-3 border-t border-border/80 bg-card/60 backdrop-blur-md space-y-2 relative">
      {/* Slash Command Autocomplete Popover */}
      {showSlashMenu && (
        <div className="absolute bottom-full left-3 mb-2 w-96 rounded-xl border border-border/80 bg-popover/95 backdrop-blur-xl p-2 shadow-lg z-50 space-y-1 animate-in fade-in slide-in-from-bottom-2 duration-150">
          <div className="px-2 py-1 text-[10px] uppercase font-bold tracking-wider text-muted-foreground flex items-center justify-between">
            <span>Buzz Agentic Actions</span>
            <Sparkles className="h-3 w-3 text-primary" />
          </div>
          {slashCommands.map((item) => (
            <button
              key={item.cmd}
              onClick={() => handleSelectSlash(item)}
              className="w-full flex items-start gap-2.5 p-2 rounded-lg text-left hover:bg-muted/80 transition-colors cursor-pointer group"
            >
              <div className="mt-0.5 p-1 rounded bg-muted/60 shrink-0 group-hover:bg-background">
                {item.icon}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-foreground">
                    {item.cmd}
                  </span>
                  <span className="font-mono text-[10px] text-muted-foreground opacity-80">
                    {item.args}
                  </span>
                </div>
                <p className="text-[11px] text-muted-foreground truncate">
                  {item.description}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Quick Canned Responses for Shopfloor Tablet Operators (Min 48dp target) */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-[11px]">
        <button
          type="button"
          onClick={() => handleCannedReply("Tool insert worn — requisitioning replacement from Crib Bay 1.")}
          className="px-2.5 py-1 rounded-full bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground font-medium transition-colors border border-border/60 shrink-0 active:scale-[0.97]"
        >
          🔧 Tool Worn
        </button>
        <button
          type="button"
          onClick={() => handleCannedReply("Cycle paused for optical dimension verification.")}
          className="px-2.5 py-1 rounded-full bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground font-medium transition-colors border border-border/60 shrink-0 active:scale-[0.97]"
        >
          ⏸️ Cycle Paused
        </button>
        <button
          type="button"
          onClick={() => handleCannedReply("Station cleared & coolant Brix refractometer checked.")}
          className="px-2.5 py-1 rounded-full bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground font-medium transition-colors border border-border/60 shrink-0 active:scale-[0.97]"
        >
          💧 Brix Checked
        </button>
        <button
          type="button"
          onClick={() => handleCannedReply("Part passivated per ASTM F86 — ready for cleanroom transfer.")}
          className="px-2.5 py-1 rounded-full bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground font-medium transition-colors border border-border/60 shrink-0 active:scale-[0.97]"
        >
          ✨ Passivated
        </button>
      </div>

      {/* Input Form with Concentric Radius */}
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <div className="relative flex-1">
          <input
            ref={inputRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={`Message #${channelName} or type / for agent actions...`}
            className="w-full h-9 px-3.5 bg-background border border-border/80 rounded-xl text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary shadow-2xs"
          />
        </div>

        <Button
          type="submit"
          disabled={!text.trim()}
          size="sm"
          className="h-9 px-3.5 gap-1.5 text-xs font-semibold shadow-xs active:scale-[0.97] shrink-0"
        >
          <span>Send</span>
          <Send className="h-3.5 w-3.5" />
        </Button>
      </form>
    </div>
  );
}
