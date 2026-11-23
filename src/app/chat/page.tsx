"use client";

import { useState, useEffect } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { ChatStore, ChatStoreState, DEFAULT_CHAT_STATE } from "@/lib/chat-store";
import { ChatSidebar } from "@/components/chat/chat-sidebar";
import { MessageFeed } from "@/components/chat/message-feed";
import { MessageComposer } from "@/components/chat/message-composer";
import { ThreadDrawer } from "@/components/chat/thread-drawer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Hash,
  Users,
  Sparkles,
  Layers,
  ArrowRight,
  Pin,
  ExternalLink,
} from "lucide-react";
import Link from "next/link";

export default function ChatHubPage() {
  const [storeState, setStoreState] = useState<ChatStoreState>(DEFAULT_CHAT_STATE);

  useEffect(() => {
    setStoreState(ChatStore.getState());
    const unsub = ChatStore.subscribe(() => {
      setStoreState({ ...ChatStore.getState() });
    });
    return unsub;
  }, []);

  const activeChannel =
    storeState.channels.find((c) => c.id === storeState.activeChannelId) ||
    storeState.channels[0];

  const currentMessages = storeState.messages[activeChannel.id] || [];

  const handleSelectChannel = (channelId: string) => {
    ChatStore.setActiveChannel(channelId);
  };

  const handleCreateChannel = (name: string, description: string) => {
    ChatStore.createChannel(name, description);
  };

  const handleSendMessage = (content: string) => {
    ChatStore.sendMessage(content);
  };

  const handleOpenThread = (msg: any) => {
    ChatStore.openThread(msg);
  };

  const handleCloseThread = () => {
    ChatStore.closeThread();
  };

  const handleSendThreadReply = (content: string) => {
    ChatStore.sendThreadReply(content);
  };

  const handleToggleReaction = (messageId: string, emoji: string) => {
    ChatStore.toggleReaction(messageId, emoji);
  };

  const handleExecuteAgentAction = (messageId: string, actionKey: string) => {
    ChatStore.executeAgentAction(messageId, actionKey);
  };

  const activeThreadReplies = storeState.activeThreadRootMessage
    ? storeState.threadReplies[storeState.activeThreadRootMessage.id] || []
    : [];

  return (
    <MeshShell>
      <div className="h-[calc(100vh-6rem)] -m-6 flex overflow-hidden rounded-2xl border border-border/70 shadow-sm bg-card/60 backdrop-blur-md">
        {/* Left Column: Chatto Channel Sidebar */}
        <ChatSidebar
          channels={storeState.channels}
          activeChannelId={activeChannel.id}
          users={storeState.users}
          onSelectChannel={handleSelectChannel}
          onCreateChannel={handleCreateChannel}
        />

        {/* Center Column: Channel Message Feed & Composer */}
        <div className="flex-1 flex flex-col h-full overflow-hidden bg-background">
          {/* Channel Top Header Bar */}
          <div className="h-14 px-4 border-b border-border/80 bg-card/75 backdrop-blur-md flex items-center justify-between shrink-0 select-none">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="h-7 w-7 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold text-xs shrink-0">
                <Hash className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="text-xs font-bold text-foreground truncate">
                    {activeChannel.name}
                  </h1>
                  <Badge variant="outline" className="text-[9px] uppercase font-mono px-1.5 py-0 bg-muted/60 text-muted-foreground">
                    {activeChannel.category}
                  </Badge>
                </div>
                <p className="text-[11px] text-muted-foreground truncate">
                  {activeChannel.description}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <div className="flex items-center gap-1.5 font-mono text-[11px]">
                <Users className="h-3.5 w-3.5 text-muted-foreground" />
                <span>{activeChannel.membersCount} members</span>
              </div>
              <div className="h-3 w-px bg-border/80" />
              <Link
                href="/mail"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline active:scale-[0.97]"
              >
                <span>Company Mail Hub</span>
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>

          {/* Messages Scroll Area */}
          <MessageFeed
            messages={currentMessages}
            currentUserName={storeState.currentUser.name}
            onOpenThread={handleOpenThread}
            onToggleReaction={handleToggleReaction}
            onExecuteAgentAction={handleExecuteAgentAction}
          />

          {/* Bottom Message Composer with Buzz Slash Commands */}
          <MessageComposer
            channelName={activeChannel.name}
            onSendMessage={handleSendMessage}
          />
        </div>

        {/* Right Column: Chatto-Style Thread Side Drawer */}
        {storeState.activeThreadRootMessage && (
          <ThreadDrawer
            rootMessage={storeState.activeThreadRootMessage}
            replies={activeThreadReplies}
            currentUserName={storeState.currentUser.name}
            onClose={handleCloseThread}
            onSendReply={handleSendThreadReply}
          />
        )}
      </div>
    </MeshShell>
  );
}
