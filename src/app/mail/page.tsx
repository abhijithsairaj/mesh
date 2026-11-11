"use client";

import { useState, useEffect } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { ChatStore, ChatStoreState } from "@/lib/chat-store";
import { EmailDualView } from "@/components/chat/email-dual-view";
import { EmailComposerModal } from "@/components/chat/email-composer-modal";
import { EmailInboxCategory } from "@/types/mesh-chat";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Mail,
  Search,
  Star,
  Plus,
  Send,
  Building2,
  Stethoscope,
  Warehouse,
  ShieldCheck,
  MessageSquare,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";

export default function CompanyMailHubPage() {
  const [storeState, setStoreState] = useState<ChatStoreState>(ChatStore.getState());
  const [selectedCategory, setSelectedCategory] = useState<EmailInboxCategory>("all");
  const [search, setSearch] = useState("");
  const [isComposeOpen, setIsComposeOpen] = useState(false);

  useEffect(() => {
    const unsub = ChatStore.subscribe(() => {
      setStoreState({ ...ChatStore.getState() });
    });
    return unsub;
  }, []);

  const filteredThreads = storeState.emailThreads.filter((t) => {
    const matchesCat = selectedCategory === "all" || t.inboxCategory === selectedCategory;
    const matchesSearch =
      t.subject.toLowerCase().includes(search.toLowerCase()) ||
      t.participants.some((p) => p.name.toLowerCase().includes(search.toLowerCase()) || p.email.toLowerCase().includes(search.toLowerCase())) ||
      t.messages.some((m) => m.cleanChatText.toLowerCase().includes(search.toLowerCase()));
    return matchesCat && matchesSearch;
  });

  const activeThread =
    filteredThreads.find((t) => t.id === storeState.activeEmailThreadId) ||
    filteredThreads[0] ||
    storeState.emailThreads[0];

  const handleSelectThread = (threadId: string) => {
    ChatStore.setActiveEmailThread(threadId);
  };

  const handleSendReply = (threadId: string, text: string, isInternalNote: boolean) => {
    ChatStore.sendEmailReply(threadId, text, isInternalNote);
  };

  const handleToggleStar = (threadId: string) => {
    ChatStore.toggleEmailStar(threadId);
  };

  const handleCreateEmail = (
    recipientEmail: string,
    recipientName: string,
    subject: string,
    body: string,
    category: "surgeons" | "procurement" | "compliance"
  ) => {
    ChatStore.createEmailThread(recipientEmail, recipientName, subject, body, category);
  };

  return (
    <MeshShell>
      <div className="h-[calc(100vh-6rem)] -m-6 flex overflow-hidden rounded-2xl border border-border/70 shadow-sm bg-card/60 backdrop-blur-md">
        {/* Left Column: Email Thread List & Categories */}
        <aside className="w-80 border-r border-border/80 bg-card/60 backdrop-blur-md flex flex-col h-full select-none shrink-0">
          {/* Top Mail Bar & Compose */}
          <div className="p-3 border-b border-border/70 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-primary" />
                <span className="text-xs font-bold tracking-tight text-foreground uppercase">
                  Official Inboxes
                </span>
              </div>
              <Button
                size="xs"
                onClick={() => setIsComposeOpen(true)}
                className="gap-1 text-xs h-7 px-2.5 font-semibold shadow-xs active:scale-[0.97]"
              >
                <Plus className="h-3 w-3" />
                <span>Compose</span>
              </Button>
            </div>

            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search emails, doctors, specs..."
                className="pl-8 text-xs h-8 bg-background border-border/80"
              />
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="p-2 border-b border-border/50 flex items-center gap-1 overflow-x-auto text-xs bg-muted/20">
            <button
              onClick={() => setSelectedCategory("all")}
              className={`px-2 py-1 rounded-md text-[11px] font-medium transition-colors shrink-0 ${
                selectedCategory === "all" ? "bg-background text-foreground shadow-xs font-semibold" : "text-muted-foreground"
              }`}
            >
              All
            </button>
            <button
              onClick={() => setSelectedCategory("surgeons")}
              className={`px-2 py-1 rounded-md text-[11px] font-medium transition-colors shrink-0 ${
                selectedCategory === "surgeons" ? "bg-background text-foreground shadow-xs font-semibold" : "text-muted-foreground"
              }`}
            >
              Surgeons
            </button>
            <button
              onClick={() => setSelectedCategory("procurement")}
              className={`px-2 py-1 rounded-md text-[11px] font-medium transition-colors shrink-0 ${
                selectedCategory === "procurement" ? "bg-background text-foreground shadow-xs font-semibold" : "text-muted-foreground"
              }`}
            >
              Procurement
            </button>
            <button
              onClick={() => setSelectedCategory("compliance")}
              className={`px-2 py-1 rounded-md text-[11px] font-medium transition-colors shrink-0 ${
                selectedCategory === "compliance" ? "bg-background text-foreground shadow-xs font-semibold" : "text-muted-foreground"
              }`}
            >
              Compliance
            </button>
          </div>

          {/* Email Threads List */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1.5 text-xs">
            {filteredThreads.map((thread) => {
              const isSelected = activeThread?.id === thread.id;
              const externalParticipant = thread.participants.find((p) => !p.isInternal);

              return (
                <button
                  key={thread.id}
                  onClick={() => handleSelectThread(thread.id)}
                  className={`w-full text-left p-2.5 rounded-xl border transition-all active:scale-[0.98] ${
                    isSelected
                      ? "bg-primary/10 border-primary/40 shadow-xs"
                      : "bg-card/70 border-border/70 hover:bg-muted/50"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="font-semibold text-xs text-foreground truncate">
                      {externalParticipant?.name || "Correspondence"}
                    </span>
                    <span className="text-[10px] font-mono text-muted-foreground shrink-0">
                      {thread.lastMessageDate.split(", ")[1] || thread.lastMessageDate}
                    </span>
                  </div>

                  <div className="font-medium text-[11px] text-foreground/90 truncate mb-1">
                    {thread.subject}
                  </div>

                  <p className="text-[10px] text-muted-foreground line-clamp-2 leading-relaxed">
                    {thread.messages[thread.messages.length - 1]?.cleanChatText}
                  </p>

                  <div className="flex items-center gap-1.5 mt-2">
                    {thread.linkedRuncardId && (
                      <span className="text-[9px] font-mono font-bold bg-muted px-1.5 py-0.5 rounded text-primary">
                        {thread.linkedRuncardId}
                      </span>
                    )}
                    {thread.tags.map((tag) => (
                      <span key={tag} className="text-[9px] bg-muted/60 text-muted-foreground px-1.5 py-0.5 rounded truncate">
                        {tag}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Sidebar Footer Link back to Team Chat */}
          <div className="p-3 border-t border-border/70 bg-muted/20 flex items-center justify-between text-xs text-muted-foreground">
            <Link
              href="/chat"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline active:scale-[0.97]"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              <span>Open Team Chat</span>
            </Link>
            <span className="font-mono text-[10px]">Port 3001</span>
          </div>
        </aside>

        {/* Right Column: Spike-Style Dual-Mode View */}
        {activeThread ? (
          <EmailDualView
            thread={activeThread}
            currentUserName={storeState.currentUser.name}
            onSendReply={handleSendReply}
            onToggleStar={handleToggleStar}
          />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-muted-foreground">
            <Mail className="h-10 w-10 text-muted-foreground/40 mb-3" />
            <p className="text-sm font-semibold text-foreground">Select an email thread</p>
            <p className="text-xs text-muted-foreground mt-1">
              Choose an external doctor or supplier thread to view in Conversational Chat or Classic Email mode.
            </p>
          </div>
        )}
      </div>

      {/* Outbound Email Composer Modal */}
      <EmailComposerModal
        isOpen={isComposeOpen}
        onClose={() => setIsComposeOpen(false)}
        onSend={handleCreateEmail}
      />
    </MeshShell>
  );
}
