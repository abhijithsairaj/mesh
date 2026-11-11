"use client";

import { useState } from "react";
import { ChatMessage } from "@/types/mesh-chat";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { X, Send, MessageSquare } from "lucide-react";

interface ThreadDrawerProps {
  rootMessage: ChatMessage;
  replies: ChatMessage[];
  currentUserName: string;
  onClose: () => void;
  onSendReply: (content: string) => void;
}

export function ThreadDrawer({
  rootMessage,
  replies,
  currentUserName,
  onClose,
  onSendReply,
}: ThreadDrawerProps) {
  const [replyText, setReplyText] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    onSendReply(replyText);
    setReplyText("");
  };

  return (
    <aside className="w-96 border-l border-border/80 bg-card/75 backdrop-blur-xl flex flex-col h-full shadow-xl animate-in slide-in-from-right duration-200 select-none">
      {/* Header */}
      <div className="p-3.5 border-b border-border/70 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-primary" />
          <span className="text-xs font-bold text-foreground">Thread Discussion</span>
        </div>
        <Button
          variant="ghost"
          size="xs"
          onClick={onClose}
          className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      {/* Root Message Box with Concentric Radius */}
      <div className="p-3 border-b border-border/60 bg-muted/20">
        <div className="p-3 rounded-xl bg-card border border-border/70 shadow-2xs space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="font-bold text-xs text-foreground">{rootMessage.senderName}</span>
            <Badge variant="outline" className="text-[9px] uppercase font-mono px-1 py-0">
              {rootMessage.senderRole}
            </Badge>
            <span className="text-[10px] text-muted-foreground font-mono">{rootMessage.timestamp}</span>
          </div>
          <p className="text-xs text-foreground/90 leading-relaxed">{rootMessage.content}</p>
        </div>
      </div>

      {/* Replies Stream */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {replies.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 text-muted-foreground">
            <p className="text-xs">No replies yet. Start the thread conversation below.</p>
          </div>
        ) : (
          replies.map((rep) => {
            const isMe = rep.senderName === currentUserName;
            return (
              <div key={rep.id} className="flex items-start gap-2.5 p-2 rounded-lg hover:bg-muted/30 transition-colors">
                <div
                  className={`h-7 w-7 rounded-md flex items-center justify-center font-bold text-[11px] shrink-0 ${
                    isMe
                      ? "bg-zinc-800 text-white dark:bg-zinc-200 dark:text-zinc-900"
                      : "bg-muted text-foreground border border-border/70"
                  }`}
                >
                  {rep.senderName.substring(0, 2).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0 space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-xs text-foreground">{rep.senderName}</span>
                    <span className="text-[10px] text-muted-foreground font-mono">{rep.timestamp}</span>
                  </div>
                  <p className="text-xs text-foreground/90 leading-relaxed break-words">{rep.content}</p>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Thread Reply Composer */}
      <form onSubmit={handleSubmit} className="p-3 border-t border-border/80 bg-card/60 backdrop-blur-md flex items-center gap-2">
        <input
          value={replyText}
          onChange={(e) => setReplyText(e.target.value)}
          placeholder="Reply in thread..."
          className="flex-1 h-8.5 px-3 bg-background border border-border/80 rounded-lg text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary shadow-2xs"
        />
        <Button
          type="submit"
          disabled={!replyText.trim()}
          size="sm"
          className="h-8.5 px-3 gap-1 text-xs font-semibold shadow-xs active:scale-[0.97]"
        >
          <span>Reply</span>
          <Send className="h-3 w-3" />
        </Button>
      </form>
    </aside>
  );
}
