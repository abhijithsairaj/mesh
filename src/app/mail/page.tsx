"use client";

import { useState, useEffect } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { ChatStore, ChatStoreState, DEFAULT_CHAT_STATE } from "@/lib/chat-store";
import { MeshMailStore, MailStoreState, DEFAULT_MAIL_STATE } from "@/lib/mail-store";
import { MailFolderTree } from "@/components/mail/mail-folder-tree";
import { MailMessageList } from "@/components/mail/mail-message-list";
import { MailReadingPane } from "@/components/mail/mail-reading-pane";
import { MailCalendarView } from "@/components/mail/mail-calendar-view";
import { MailContactsView } from "@/components/mail/mail-contacts-view";
import { MailShareModal } from "@/components/mail/mail-share-modal";
import { EmailComposerModal } from "@/components/chat/email-composer-modal";
import { EmailInboxCategory, EmailThread } from "@/types/mesh-chat";
import { MailFolderId, MailTab, ContactEntry } from "@/types/mesh-mail";

export default function MeshMailPage() {
  const [chatState, setChatState] = useState<ChatStoreState>(DEFAULT_CHAT_STATE);
  const [mailState, setMailState] = useState<MailStoreState>(DEFAULT_MAIL_STATE);

  const [selectedCategory, setSelectedCategory] = useState<EmailInboxCategory>("all");
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [shareThread, setShareThread] = useState<EmailThread | null>(null);

  useEffect(() => {
    setChatState(ChatStore.getState());
    setMailState(MeshMailStore.getState());

    const unsubChat = ChatStore.subscribe(() => {
      setChatState({ ...ChatStore.getState() });
    });
    const unsubMail = MeshMailStore.subscribe(() => {
      setMailState({ ...MeshMailStore.getState() });
    });
    return () => {
      unsubChat();
      unsubMail();
    };
  }, []);

  // Filter threads by category and active folder
  const currentThreads = chatState.emailThreads.filter((t) => {
    if (selectedCategory !== "all" && t.inboxCategory !== selectedCategory) {
      return false;
    }
    if (mailState.activeFolder === "starred") {
      return t.isStarred;
    }
    if (mailState.activeFolder === "quarantine") {
      return t.tags.some((tag) => tag.toLowerCase().includes("quarantine") || tag.toLowerCase().includes("hold"));
    }
    return true;
  });

  const activeThread =
    currentThreads.find((t) => t.id === chatState.activeEmailThreadId) ||
    currentThreads[0] ||
    chatState.emailThreads[0];

  const handleSelectFolder = (folderId: MailFolderId) => {
    MeshMailStore.setActiveFolder(folderId);
  };

  const handleSelectTab = (tab: MailTab) => {
    MeshMailStore.setActiveTab(tab);
  };

  const handleSelectCategory = (cat: EmailInboxCategory) => {
    setSelectedCategory(cat);
    MeshMailStore.setActiveTab("mail");
  };

  const handleSelectThread = (threadId: string) => {
    ChatStore.setActiveEmailThread(threadId);
  };

  const handleSendReply = (threadId: string, text: string, isInternalNote: boolean) => {
    ChatStore.sendEmailReply(threadId, text, isInternalNote);
  };

  const handleToggleStar = (threadId: string) => {
    ChatStore.toggleEmailStar(threadId);
  };

  const handleTogglePrivacyShield = () => {
    MeshMailStore.togglePrivacyBlockRemoteImages();
  };

  const handleOpenShareModal = (thread: EmailThread) => {
    setShareThread(thread);
  };

  const handleConfirmShare = (channelId: string, customNote: string) => {
    if (!shareThread) return;
    MeshMailStore.shareEmailToChat(shareThread.id, channelId, customNote);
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

  const handleComposeToContact = (_contact: ContactEntry) => {
    setIsComposeOpen(true);
  };

  return (
    <MeshShell>
      <div className="h-[calc(100vh-6rem)] -m-6 flex overflow-hidden rounded-2xl border border-border/70 shadow-sm bg-card/60 backdrop-blur-md">
        {/* Pane 1: Mail Navigation & Folder Tree */}
        <MailFolderTree
          folders={mailState.folders}
          activeFolder={mailState.activeFolder}
          activeTab={mailState.activeTab}
          selectedCategory={selectedCategory}
          onSelectFolder={handleSelectFolder}
          onSelectTab={handleSelectTab}
          onSelectCategory={handleSelectCategory}
          onOpenCompose={() => setIsComposeOpen(true)}
        />

        {/* Content based on Active Tab */}
        {mailState.activeTab === "mail" ? (
          <>
            {/* Pane 2: Message List & Filters */}
            <MailMessageList
              threads={currentThreads}
              activeThreadId={activeThread?.id || null}
              onSelectThread={handleSelectThread}
              onToggleStar={handleToggleStar}
            />

            {/* Pane 3: Reading & Action Ribbon Pane */}
            {activeThread ? (
              <MailReadingPane
                thread={activeThread}
                currentUserName={chatState.currentUser.name}
                privacyBlockRemoteImages={mailState.privacyBlockRemoteImages}
                onSendReply={handleSendReply}
                onToggleStar={handleToggleStar}
                onTogglePrivacyShield={handleTogglePrivacyShield}
                onOpenShareModal={handleOpenShareModal}
              />
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-muted-foreground">
                <p className="text-sm font-semibold text-foreground">Select an email</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Choose an email from the list to view its full RFC body or toggle into conversational chat mode.
                </p>
              </div>
            )}
          </>
        ) : mailState.activeTab === "calendar" ? (
          /* Calendar Agenda View */
          <MailCalendarView events={mailState.calendarEvents} />
        ) : (
          /* Clinical & Supplier Directory View */
          <MailContactsView
            contacts={mailState.contacts}
            onToggleStar={(_id) => {}}
            onComposeToContact={handleComposeToContact}
          />
        )}
      </div>

      {/* Outbound Email Composer Modal */}
      <EmailComposerModal
        isOpen={isComposeOpen}
        onClose={() => setIsComposeOpen(false)}
        onSend={handleCreateEmail}
      />

      {/* Intelligent Cross-Bridge: Share to Channel Modal */}
      <MailShareModal
        isOpen={!!shareThread}
        thread={shareThread}
        channels={chatState.channels.map((c) => ({ id: c.id, name: c.name }))}
        onClose={() => setShareThread(null)}
        onConfirmShare={handleConfirmShare}
      />
    </MeshShell>
  );
}
