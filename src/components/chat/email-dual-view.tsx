"use client";

import { useState } from "react";
import { EmailThread, EmailDualViewMode, EmailMessage } from "@/types/mesh-chat";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Mail,
  MessageSquare,
  Star,
  Tag,
  Paperclip,
  Send,
  Lock,
  User,
  ExternalLink,
  ShieldCheck,
  CornerUpLeft,
} from "lucide-react";

interface EmailDualViewProps {
  thread: EmailThread;
  currentUserName: string;
  onSendReply: (threadId: string, text: string, isInternalNote: boolean) => void;
  onToggleStar: (threadId: string) => void;
}

export function EmailDualView({
  thread,
  currentUserName,
  onSendReply,
  onToggleStar,
}: EmailDualViewProps) {
  const [viewMode, setViewMode] = useState<EmailDualViewMode>("conversational");
  const [replyText, setReplyText] = useState("");
  const [isInternalNote, setIsInternalNote] = useState(false);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    onSendReply(thread.id, replyText, isInternalNote);
    setReplyText("");
    setIsInternalNote(false);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-background overflow-hidden">
      {/* Top Thread Bar with Dual-Mode View Switcher */}
      <div className="p-3.5 border-b border-border/80 bg-card/75 backdrop-blur-md flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            onClick={() => onToggleStar(thread.id)}
            className="text-muted-foreground hover:text-amber-500 transition-colors cursor-pointer"
            title="Star thread"
          >
            <Star
              className={`h-4 w-4 ${
                thread.isStarred ? "text-amber-500 fill-amber-500" : ""
              }`}
            />
          </button>
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-foreground truncate">
              {thread.subject}
            </h2>
            <div className="flex items-center gap-2 text-[11px] text-muted-foreground mt-0.5">
              <span>{thread.participants.map((p) => p.name).join(", ")}</span>
              {thread.linkedRuncardId && (
                <Badge variant="outline" className="text-[9px] font-mono px-1.5 py-0 bg-primary/10 text-primary border-primary/30">
                  {thread.linkedRuncardId}
                </Badge>
              )}
            </div>
          </div>
        </div>

        {/* Dual Mode View Toggle Pill (Spike / Shortwave Style) */}
        <div className="flex items-center bg-muted/60 p-0.5 rounded-lg border border-border/60 text-xs shrink-0 self-start sm:self-auto shadow-2xs">
          <button
            type="button"
            onClick={() => setViewMode("conversational")}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md font-medium text-xs transition-colors cursor-pointer active:scale-[0.97] ${
              viewMode === "conversational"
                ? "bg-background text-foreground shadow-xs font-semibold"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5 text-primary" />
            <span>Chat View</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode("classic")}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md font-medium text-xs transition-colors cursor-pointer active:scale-[0.97] ${
              viewMode === "classic"
                ? "bg-background text-foreground shadow-xs font-semibold"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Mail className="h-3.5 w-3.5 text-emerald-600" />
            <span>Classic Email</span>
          </button>
        </div>
      </div>

      {/* Main Content Area based on Mode */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {viewMode === "conversational" ? (
          // ── CONVERSATIONAL CHAT BUBBLE VIEW ──
          <div className="space-y-3.5 max-w-3xl mx-auto">
            {thread.messages.map((msg) => {
              const isMe = msg.from.name === currentUserName;
              const isNote = msg.isInternalNote;

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    isNote
                      ? "items-center"
                      : isMe
                      ? "items-end"
                      : "items-start"
                  }`}
                >
                  {/* Bubble Container */}
                  <div
                    className={`max-w-[85%] rounded-2xl p-3 shadow-2xs space-y-1.5 ${
                      isNote
                        ? "bg-amber-500/10 border border-amber-500/30 text-foreground w-full"
                        : isMe
                        ? "bg-primary text-primary-foreground rounded-br-xs"
                        : "bg-card border border-border/80 text-foreground rounded-bl-xs"
                    }`}
                  >
                    {/* Header */}
                    <div className="flex items-center justify-between gap-3 text-[10px] opacity-80 font-mono">
                      <span className="font-bold flex items-center gap-1">
                        {isNote ? (
                          <>
                            <Lock className="h-2.5 w-2.5 text-amber-600" />
                            <span>Internal Plant Note ({msg.from.name})</span>
                          </>
                        ) : (
                          <span>{msg.from.name}</span>
                        )}
                      </span>
                      <span>{msg.date.split(" ")[1] || msg.date}</span>
                    </div>

                    {/* Chat Bubble Text */}
                    <div className="text-xs leading-relaxed whitespace-pre-wrap">
                      {msg.cleanChatText}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          // ── CLASSIC FORMAL EMAIL VIEW ──
          <div className="space-y-4 max-w-4xl mx-auto">
            {thread.messages.map((msg) => (
              <div
                key={msg.id}
                className="rounded-xl border border-border/80 bg-card p-4 shadow-xs space-y-3"
              >
                {/* RFC Headers Bar */}
                <div className="space-y-1 pb-3 border-b border-border/60 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-foreground">
                      From: {msg.from.name} &lt;{msg.from.email}&gt;
                    </span>
                    <span className="font-mono text-muted-foreground text-[11px]">{msg.date}</span>
                  </div>
                  <div className="text-muted-foreground text-[11px]">
                    To: {msg.to.map((t) => `${t.name} <${t.email}>`).join(", ")}
                  </div>
                  <div className="font-medium text-foreground text-xs pt-1">
                    Subject: {msg.subject}
                  </div>
                </div>

                {/* Formatted HTML Body */}
                {msg.bodyHtml ? (
                  <div
                    className="prose dark:prose-invert text-xs max-w-none leading-relaxed text-foreground/90 space-y-2"
                    dangerouslySetInnerHTML={{ __html: msg.bodyHtml }}
                  />
                ) : (
                  <div className="text-xs text-foreground/90 leading-relaxed">
                    {msg.cleanChatText}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Dual-Mode Composer */}
      <div className="p-3 border-t border-border/80 bg-card/75 backdrop-blur-md">
        <form onSubmit={handleSend} className="max-w-4xl mx-auto space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[11px] font-medium text-muted-foreground flex items-center gap-1">
              <CornerUpLeft className="h-3 w-3 text-primary" />
              Reply to: <strong>{thread.participants.find((p) => !p.isInternal)?.email || "All"}</strong>
            </span>
            <label className="flex items-center gap-1.5 cursor-pointer text-[11px] text-amber-600 dark:text-amber-400 font-semibold bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
              <input
                type="checkbox"
                checked={isInternalNote}
                onChange={(e) => setIsInternalNote(e.target.checked)}
                className="rounded text-amber-600 focus:ring-0"
              />
              <span>Post as Internal Team Note (Private)</span>
            </label>
          </div>

          <div className="flex items-center gap-2">
            <textarea
              rows={2}
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder={
                isInternalNote
                  ? "Write an internal team note (only internal staff can see this)..."
                  : "Type your reply (sent as official RFC-822 email to surgeon/vendor)..."
              }
              className="flex-1 p-2.5 bg-background border border-border/80 rounded-xl text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary shadow-2xs resize-none"
            />
            <Button
              type="submit"
              disabled={!replyText.trim()}
              className="h-14 px-4 gap-1.5 text-xs font-semibold shadow-xs active:scale-[0.97]"
            >
              <span>{isInternalNote ? "Post Note" : "Send Mail"}</span>
              <Send className="h-3.5 w-3.5" />
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
