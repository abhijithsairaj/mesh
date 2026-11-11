"use client";

import { useState } from "react";
import { EmailThread } from "@/types/mesh-chat";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Search,
  Star,
  Paperclip,
  Check,
  Tag,
  Filter,
} from "lucide-react";

interface MailMessageListProps {
  threads: EmailThread[];
  activeThreadId: string | null;
  onSelectThread: (threadId: string) => void;
  onToggleStar: (threadId: string) => void;
}

export function MailMessageList({
  threads,
  activeThreadId,
  onSelectThread,
  onToggleStar,
}: MailMessageListProps) {
  const [search, setSearch] = useState("");
  const [filterMode, setFilterMode] = useState<"all" | "unread" | "starred">("all");

  const filteredThreads = threads.filter((t) => {
    if (filterMode === "unread" && !t.unread) return false;
    if (filterMode === "starred" && !t.isStarred) return false;

    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      t.subject.toLowerCase().includes(q) ||
      t.participants.some((p) => p.name.toLowerCase().includes(q) || p.email.toLowerCase().includes(q)) ||
      t.messages.some((m) => m.cleanChatText.toLowerCase().includes(q))
    );
  });

  return (
    <div className="w-80 border-r border-border/80 bg-card/40 backdrop-blur-md flex flex-col h-full select-none shrink-0 text-xs">
      {/* Search Input Bar */}
      <div className="p-3 border-b border-border/70 space-y-2">
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search mail (Ctrl+K)..."
            className="pl-8 text-xs h-8 bg-background border-border/80 font-medium"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1 text-[11px]">
          <button
            onClick={() => setFilterMode("all")}
            className={`px-2 py-0.5 rounded-md font-medium transition-colors ${
              filterMode === "all"
                ? "bg-primary text-primary-foreground font-semibold shadow-2xs"
                : "text-muted-foreground hover:bg-muted"
            }`}
          >
            All ({threads.length})
          </button>
          <button
            onClick={() => setFilterMode("unread")}
            className={`px-2 py-0.5 rounded-md font-medium transition-colors ${
              filterMode === "unread"
                ? "bg-primary text-primary-foreground font-semibold shadow-2xs"
                : "text-muted-foreground hover:bg-muted"
            }`}
          >
            Unread
          </button>
          <button
            onClick={() => setFilterMode("starred")}
            className={`px-2 py-0.5 rounded-md font-medium transition-colors ${
              filterMode === "starred"
                ? "bg-primary text-primary-foreground font-semibold shadow-2xs"
                : "text-muted-foreground hover:bg-muted"
            }`}
          >
            Starred
          </button>
        </div>
      </div>

      {/* Message Cards List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
        {filteredThreads.length === 0 ? (
          <div className="h-48 flex flex-col items-center justify-center text-center p-4 text-muted-foreground">
            <p className="text-xs">No correspondence matching this filter.</p>
          </div>
        ) : (
          filteredThreads.map((thread) => {
            const isSelected = activeThreadId === thread.id;
            const externalParticipant = thread.participants.find((p) => !p.isInternal);
            const latestMsg = thread.messages[thread.messages.length - 1];

            return (
              <div
                key={thread.id}
                onClick={() => onSelectThread(thread.id)}
                className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer active:scale-[0.98] ${
                  isSelected
                    ? "bg-primary/10 border-primary/50 shadow-xs"
                    : "bg-card border-border/70 hover:bg-muted/50"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <div className="flex items-center gap-1.5 truncate">
                    {thread.unread && (
                      <span className="h-2 w-2 rounded-full bg-cyan-500 shrink-0" />
                    )}
                    <span className="font-semibold text-xs text-foreground truncate">
                      {externalParticipant?.name || "Correspondence"}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <span className="text-[10px] font-mono text-muted-foreground">
                      {thread.lastMessageDate.split(", ")[1] || thread.lastMessageDate}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleStar(thread.id);
                      }}
                      className="text-muted-foreground hover:text-amber-500 transition-colors p-0.5"
                    >
                      <Star
                        className={`h-3 w-3 ${
                          thread.isStarred ? "text-amber-500 fill-amber-500" : ""
                        }`}
                      />
                    </button>
                  </div>
                </div>

                <div className="font-medium text-[11px] text-foreground/90 truncate mb-1">
                  {thread.subject}
                </div>

                <p className="text-[10px] text-muted-foreground line-clamp-2 leading-relaxed">
                  {latestMsg?.cleanChatText}
                </p>

                <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                  {thread.linkedRuncardId && (
                    <span className="text-[9px] font-mono font-bold bg-primary/10 text-primary border border-primary/30 px-1.5 py-0.5 rounded">
                      {thread.linkedRuncardId}
                    </span>
                  )}
                  {thread.tags.slice(0, 2).map((tag) => (
                    <span
                      key={tag}
                      className="text-[9px] bg-muted/60 text-muted-foreground px-1.5 py-0.5 rounded truncate"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
