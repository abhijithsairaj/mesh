"use client";

// MESH MAIL STORE
// Reactive store for MESH 3-Pane Mail, Calendar Agenda, Contacts Directory & Cross-Bridge
// Jayon Surgical Systems MES Enterprise Communication Platform

import {
  CalendarEvent,
  ContactEntry,
  MailFolderId,
  MailFolderInfo,
  MailTab,
  CommunicationModulesConfig,
} from "@/types/mesh-mail";
import {
  initialMailFolders,
  initialCalendarEvents,
  initialContacts,
} from "./mail-mock-data";
import { ChatStore } from "./chat-store";
import { ChatMessage } from "@/types/mesh-chat";

export interface MailStoreState {
  activeTab: MailTab;
  activeFolder: MailFolderId;
  folders: MailFolderInfo[];
  calendarEvents: CalendarEvent[];
  contacts: ContactEntry[];
  privacyBlockRemoteImages: boolean;
  modulesConfig: CommunicationModulesConfig;
}

// Backward-compatibility alias
export type MailCraftStoreState = MailStoreState;

const STORAGE_KEY = "mesh_mail_store_v1";
const LEGACY_STORAGE_KEY = "mesh_mailcraft_store_v1";

const defaultModulesConfig: CommunicationModulesConfig = {
  chatEnabled: true,
  mailEnabled: true,
  calendarEnabled: true,
  directoryEnabled: true,
  agenticActionsEnabled: true,
  preset: "office_quality",
};

export const DEFAULT_MAIL_STATE: MailStoreState = {
  activeTab: "mail",
  activeFolder: "inbox",
  folders: initialMailFolders,
  calendarEvents: initialCalendarEvents,
  contacts: initialContacts,
  privacyBlockRemoteImages: true,
  modulesConfig: defaultModulesConfig,
};

class MeshMailStoreClass {
  private state: MailStoreState;
  private listeners: Set<() => void> = new Set();

  constructor() {
    this.state = this.loadInitialState();
  }

  private loadInitialState(): MailStoreState {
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
      const saved = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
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
      // storage error
    }
  }

  private notify() {
    this.persist();
    this.listeners.forEach((l) => l());
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  public getState(): MailStoreState {
    return this.state;
  }

  public setActiveTab(tab: MailTab) {
    this.state.activeTab = tab;
    this.notify();
  }

  public setActiveFolder(folderId: MailFolderId) {
    this.state.activeFolder = folderId;
    this.notify();
  }

  public togglePrivacyBlockRemoteImages() {
    this.state.privacyBlockRemoteImages = !this.state.privacyBlockRemoteImages;
    this.notify();
  }

  public updateModulesConfig(partial: Partial<CommunicationModulesConfig>) {
    this.state.modulesConfig = {
      ...this.state.modulesConfig,
      ...partial,
    };
    this.notify();
  }

  // Cross-bridge: Share an email thread directly to shopfloor chat channel
  public shareEmailToChat(
    emailThreadId: string,
    targetChannelId: string,
    forwardNote: string
  ): boolean {
    const thread = ChatStore.getState().emailThreads.find((t) => t.id === emailThreadId);
    if (!thread) return false;

    const summarySnippet = thread.messages
      .map((m) => `${m.from.name}: ${m.cleanChatText}`)
      .join("\n\n");

    const participantsStr = thread.participants.map((p) => p.name).join(", ");
    const notePrefix = forwardNote ? `${forwardNote}\n\n` : "";
    const runcardId = thread.linkedRuncardId || "RC-2026-001";

    const bridgeMessage: ChatMessage = {
      id: `bridge-${Date.now()}`,
      channelId: targetChannelId,
      senderId: "system-bridge",
      senderName: "MESH Mail Bridge",
      senderRole: "admin",
      senderAvatar: "✉️",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      content: `**[FORWARDED EMAIL THREAD]**\n**Subject:** ${thread.subject}\n**From:** ${participantsStr}\n\n> ${notePrefix}${summarySnippet.slice(0, 320)}...`,
      isBot: true,
      botType: "mesh_agent",
      reactions: [],
      agentAction: {
        type: "runcard_card",
        title: `Clinical Clearance Linked: ${thread.subject}`,
        summary: `Forwarded by operator into #${targetChannelId}`,
        statusBadge: "Action Required",
        badgeVariant: "warning",
        primaryActionLabel: "Acknowledge Clearance",
        primaryActionKey: "ack_clearance",
        data: {
          runcardId,
          partName: "Titanium Cranial PSI Plate",
          currentStage: "CAM 5-Axis Milling",
          progressPct: 65,
          nextStage: "Cleaning & Passivation",
        },
      },
    };

    ChatStore.postMessage(bridgeMessage);
    return true;
  }

  public addCalendarEvent(event: Omit<CalendarEvent, "id">): CalendarEvent {
    const newEvent: CalendarEvent = {
      ...event,
      id: `evt-${Date.now()}`,
    };
    this.state.calendarEvents = [newEvent, ...this.state.calendarEvents];
    this.notify();
    return newEvent;
  }

  public addContact(contact: Omit<ContactEntry, "id">): ContactEntry {
    const newContact: ContactEntry = {
      ...contact,
      id: `ct-${Date.now()}`,
    };
    this.state.contacts = [newContact, ...this.state.contacts];
    this.notify();
    return newContact;
  }
}

export const MeshMailStore = new MeshMailStoreClass();
// Backward-compatibility alias
export const MailCraftStore = MeshMailStore;
