"use client";

// MESH MAILCRAFT STORE
// Reactive store for MailCraft 3-Pane Mail, Calendar Agenda, Contacts Directory & Cross-Bridge

import {
  CalendarEvent,
  ContactEntry,
  MailFolderId,
  MailFolderInfo,
  MailCraftTab,
  CommunicationModulesConfig,
} from "@/types/mesh-mailcraft";
import {
  initialMailFolders,
  initialCalendarEvents,
  initialContacts,
} from "./mailcraft-mock-data";
import { ChatStore } from "./chat-store";
import { ChatMessage } from "@/types/mesh-chat";

export interface MailCraftStoreState {
  activeTab: MailCraftTab;
  activeFolder: MailFolderId;
  folders: MailFolderInfo[];
  calendarEvents: CalendarEvent[];
  contacts: ContactEntry[];
  privacyBlockRemoteImages: boolean;
  modulesConfig: CommunicationModulesConfig;
}

const STORAGE_KEY = "mesh_mailcraft_store_v1";

const defaultModulesConfig: CommunicationModulesConfig = {
  chatEnabled: true,
  mailEnabled: true,
  calendarEnabled: true,
  directoryEnabled: true,
  agenticActionsEnabled: true,
  preset: "office_quality",
};

class MailCraftStoreClass {
  private state: MailCraftStoreState;
  private listeners: Set<() => void> = new Set();

  constructor() {
    this.state = this.loadInitialState();
  }

  private loadInitialState(): MailCraftStoreState {
    if (typeof window === "undefined") {
      return {
        activeTab: "mail",
        activeFolder: "inbox",
        folders: initialMailFolders,
        calendarEvents: initialCalendarEvents,
        contacts: initialContacts,
        privacyBlockRemoteImages: true,
        modulesConfig: defaultModulesConfig,
      };
    }

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          activeTab: parsed.activeTab || "mail",
          activeFolder: parsed.activeFolder || "inbox",
          folders: parsed.folders || initialMailFolders,
          calendarEvents: parsed.calendarEvents || initialCalendarEvents,
          contacts: parsed.contacts || initialContacts,
          privacyBlockRemoteImages: parsed.privacyBlockRemoteImages ?? true,
          modulesConfig: parsed.modulesConfig || defaultModulesConfig,
        };
      }
    } catch (e) {
      // fallback
    }

    return {
      activeTab: "mail",
      activeFolder: "inbox",
      folders: initialMailFolders,
      calendarEvents: initialCalendarEvents,
      contacts: initialContacts,
      privacyBlockRemoteImages: true,
      modulesConfig: defaultModulesConfig,
    };
  }

  private persist() {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          activeTab: this.state.activeTab,
          activeFolder: this.state.activeFolder,
          folders: this.state.folders,
          calendarEvents: this.state.calendarEvents,
          contacts: this.state.contacts,
          privacyBlockRemoteImages: this.state.privacyBlockRemoteImages,
          modulesConfig: this.state.modulesConfig,
        })
      );
    } catch (e) {
      // ignore
    }
    this.notify();
  }

  private notify() {
    this.listeners.forEach((listener) => listener());
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  public getState(): MailCraftStoreState {
    return this.state;
  }

  // ── TAB & FOLDER NAVIGATION ──

  public setActiveTab(tab: MailCraftTab) {
    this.state.activeTab = tab;
    this.persist();
  }

  public setActiveFolder(folderId: MailFolderId) {
    this.state.activeFolder = folderId;
    this.state.activeTab = "mail";
    this.persist();
  }

  public togglePrivacyShield() {
    this.state.privacyBlockRemoteImages = !this.state.privacyBlockRemoteImages;
    this.persist();
  }

  public updateModulesConfig(config: Partial<CommunicationModulesConfig>) {
    this.state.modulesConfig = { ...this.state.modulesConfig, ...config };
    this.persist();
  }

  // ── CALENDAR ACTIONS ──

  public addCalendarEvent(event: Omit<CalendarEvent, "id">): CalendarEvent {
    const newEvt: CalendarEvent = {
      ...event,
      id: "evt-" + Date.now().toString(36),
    };
    this.state.calendarEvents = [newEvt, ...this.state.calendarEvents];
    this.persist();
    return newEvt;
  }

  // ── CONTACTS ACTIONS ──

  public toggleContactStar(contactId: string) {
    this.state.contacts = this.state.contacts.map((c) =>
      c.id === contactId ? { ...c, isStarred: !c.isStarred } : c
    );
    this.persist();
  }

  // ── THE INTELLIGENT CROSS-BRIDGE ──

  /**
   * Forwards an external email thread into a Chatto shopfloor channel
   * as an actionable Buzz card with 1-click execution.
   */
  public shareEmailToChat(
    emailThreadId: string,
    targetChannelId: string,
    customInstructions?: string
  ): void {
    const chatState = ChatStore.getState();
    const thread = chatState.emailThreads.find((t) => t.id === emailThreadId);
    if (!thread) return;

    const externalSender = thread.participants.find((p) => !p.isInternal)?.name || "External Correspondent";
    const latestMsg = thread.messages[thread.messages.length - 1];

    const cardContent = customInstructions
      ? `📩 **Forwarded from MailCraft**: ${customInstructions}`
      : `📩 **Verified Correspondence from ${externalSender}**:`;

    const bridgeMsg: ChatMessage = {
      id: "msg-bridge-" + Date.now().toString(36),
      channelId: targetChannelId,
      senderId: chatState.currentUser.id,
      senderName: chatState.currentUser.name,
      senderRole: chatState.currentUser.role,
      content: cardContent,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      reactions: [{ emoji: "📩", count: 1, users: [chatState.currentUser.name] }],
      agentAction: {
        type: "runcard_card",
        title: thread.subject,
        summary: `Sender: ${externalSender} | Preview: ${latestMsg?.cleanChatText.substring(0, 80)}...`,
        statusBadge: "EXTERNAL CLEARANCE",
        badgeVariant: "success",
        data: {
          runcardId: thread.linkedRuncardId || "RC-2026-001",
          emailThreadId: thread.id,
        },
        primaryActionLabel: "Acknowledge Specs",
        primaryActionKey: "advance_stage",
        secondaryActionLabel: "Open Mail Thread",
        secondaryActionKey: "view_email",
      },
    };

    const currentChanMsgs = chatState.messages[targetChannelId] || [];
    chatState.messages[targetChannelId] = [...currentChanMsgs, bridgeMsg];

    // Trigger update in ChatStore
    ChatStore.setActiveChannel(targetChannelId);
  }
}

export const MailCraftStore = new MailCraftStoreClass();
