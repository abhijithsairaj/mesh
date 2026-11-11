"use client";

import { useEffect, useRef } from "react";
import { ChatMessage } from "@/types/mesh-chat";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AgentActionCard } from "./agent-action-card";
import {
  MessageSquare,
  Pin,
  Smile,
  Bot,
  User,
  ShieldAlert,
  Clock,
} from "lucide-react";

interface MessageFeedProps {
  messages: ChatMessage[];
  currentUserName: string;
  onOpenThread: (message: ChatMessage) => void;
  onToggleReaction: (messageId: string, emoji: string) => void;
  onExecuteAgentAction: (messageId: string, actionKey: string) => void;
}

export function MessageFeed({
  messages,
  currentUserName,
  onOpenThread,
  onToggleReaction,
  onExecuteAgentAction,
}: MessageFeedProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const quickEmojis = ["👍", "✅", "⚠️", "🔬", "🚀"];

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      {messages.length === 0 ? (
        <div className="h-full flex flex-col items-center justify-center text-center p-8 text-muted-foreground">
          <MessageSquare className="h-10 w-10 text-muted-foreground/40 mb-3" />
          <p className="text-sm font-semibold text-foreground">No messages in this channel yet</p>
          <p className="text-xs text-muted-foreground mt-1 max-w-sm">
            Be the first to start the conversation, or type <span className="font-mono text-primary">/runcard</span>, <span className="font-mono text-primary">/machine</span>, or <span className="font-mono text-primary">/ncr</span> to trigger an agent action.
          </p>
        </div>
      ) : (
        messages.map((msg) => {
          const isMe = msg.senderName === currentUserName;

          return (
            <div
              key={msg.id}
              className={`flex items-start gap-3 group transition-colors p-2.5 rounded-xl hover:bg-muted/30 ${
                msg.isPinned ? "bg-amber-500/5 border-l-2 border-amber-500" : ""
              }`}
            >
              {/* Avatar / Bot Badge */}
              <div
                className={`h-8 w-8 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs ${
                  msg.isBot
                    ? "bg-primary text-primary-foreground"
                    : isMe
                    ? "bg-zinc-800 text-white dark:bg-zinc-200 dark:text-zinc-900"
                    : "bg-muted text-foreground border border-border/80"
                }`}
              >
                {msg.isBot ? <Bot className="h-4 w-4" /> : msg.senderName.substring(0, 2).toUpperCase()}
              </div>

              {/* Message Content & Actions */}
              <div className="flex-1 min-w-0 space-y-1">
                {/* Sender Metadata Bar */}
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-xs text-foreground">
                    {msg.senderName}
                  </span>
                  <Badge
                    variant="outline"
                    className="text-[9px] uppercase font-mono px-1 py-0 leading-tight bg-muted/50 text-muted-foreground border-border/80"
                  >
                    {msg.senderRole}
                  </Badge>
                  <span className="text-[10px] text-muted-foreground font-mono">
                    {msg.timestamp}
                  </span>
                  {msg.isPinned && (
                    <span className="flex items-center gap-1 text-[9px] font-semibold text-amber-600 dark:text-amber-400 font-mono">
                      <Pin className="h-2.5 w-2.5" /> Pinned
                    </span>
                  )}
                </div>

                {/* Message Body */}
                <div className="text-xs text-foreground/90 leading-relaxed break-words">
                  {msg.content}
                </div>

                {/* Buzz Agentic Action Interactive Card */}
                {msg.agentAction && (
                  <AgentActionCard
                    messageId={msg.id}
                    action={msg.agentAction}
                    onExecute={onExecuteAgentAction}
                  />
                )}

                {/* Footer Reactions & Thread Replies */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {/* Existing Reactions */}
                  {msg.reactions.map((r) => {
                    const hasReacted = r.users.includes(currentUserName);
                    return (
                      <button
                        key={r.emoji}
                        onClick={() => onToggleReaction(msg.id, r.emoji)}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-mono border transition-all active:scale-[0.96] ${
                          hasReacted
                            ? "bg-primary/10 border-primary/40 text-primary font-bold"
                            : "bg-muted/40 border-border/60 text-muted-foreground hover:bg-muted"
                        }`}
                      >
                        <span>{r.emoji}</span>
                        <span className="text-[10px]">{r.count}</span>
                      </button>
                    );
                  })}

                  {/* Quick Reaction Tray (Visible on Hover) */}
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-0.5 bg-background border border-border/70 rounded-full px-1 py-0.5 shadow-2xs">
                    {quickEmojis.map((emoji) => (
                      <button
                        key={emoji}
                        onClick={() => onToggleReaction(msg.id, emoji)}
                        className="p-1 hover:scale-125 transition-transform text-xs"
                        title={`React ${emoji}`}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>

                  {/* Thread Button */}
                  <button
                    onClick={() => onOpenThread(msg)}
                    className={`inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-lg transition-colors font-medium ${
                      msg.replyCount && msg.replyCount > 0
                        ? "text-primary hover:bg-primary/10 font-semibold"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                    }`}
                  >
                    <MessageSquare className="h-3 w-3" />
                    <span>
                      {msg.replyCount && msg.replyCount > 0
                        ? `${msg.replyCount} ${msg.replyCount === 1 ? "reply" : "replies"}`
                        : "Reply in Thread"}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          );
        })
      )}
      <div ref={bottomRef} />
    </div>
  );
}
