"use client";

// MESH COLLABORATION & DUAL-MODE EMAIL STORE
// Reactive event bus for Chatto Team Chat, Buzz Agentic Actions & Spike Email Hub

import {
  ChatChannel,
  ChatMessage,
  ChatUser,
  EmailThread,
  EmailMessage,
  AgentActionPayload,
} from "@/types/mesh-chat";
import {
  initialChatChannels,
  initialChatMessages,
  initialThreadReplies,
  initialChatUsers,
  initialEmailThreads,
} from "./chat-mock-data";
import { dispatchSlashCommand } from "./chat-agent-dispatcher";
import { MeshStore } from "./mesh-store";
import { OperatorStore } from "./operator-store";
import { CompanyProfileStore } from "./company-profile-store";

export interface ChatStoreState {
  channels: ChatChannel[];
  activeChannelId: string;
  messages: Record<string, ChatMessage[]>;
  threadReplies: Record<string, ChatMessage[]>;
  activeThreadRootMessage: ChatMessage | null;
  users: ChatUser[];
  currentUser: ChatUser;
  emailThreads: EmailThread[];
  activeEmailThreadId: string | null;
}

const STORAGE_KEY = "mesh_chat_store_v1";

export const DEFAULT_CHAT_STATE: ChatStoreState = {
  channels: initialChatChannels,
  activeChannelId: "chan-general",
  messages: initialChatMessages,
  threadReplies: initialThreadReplies,
  activeThreadRootMessage: null,
  users: initialChatUsers,
  currentUser: initialChatUsers[0],
  emailThreads: initialEmailThreads,
  activeEmailThreadId: "eth-001",
};

class ChatStoreClass {
  private state: ChatStoreState;
  private listeners: Set<() => void> = new Set();

  constructor() {
    this.state = this.loadInitialState();
    if (typeof window !== "undefined") {
      OperatorStore.subscribe(() => {
        const op = OperatorStore.getActiveOperator();
        if (op) {
          this.state.currentUser = {
            id: op.id,
            name: op.name,
            role: op.role,
            badgeId: op.badgeId,
            avatarUrl: op.avatarUrl || "",
            presence: "online",
          };
          this.notify();
        }
      });
    }
  }

  private loadInitialState(): ChatStoreState {
    if (typeof window === "undefined") {
      return { ...DEFAULT_CHAT_STATE };
    }

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          channels: parsed.channels || initialChatChannels,
          activeChannelId: parsed.activeChannelId || "chan-general",
          messages: parsed.messages || initialChatMessages,
          threadReplies: parsed.threadReplies || initialThreadReplies,
          activeThreadRootMessage: parsed.activeThreadRootMessage || null,
          users: initialChatUsers,
          currentUser: parsed.currentUser || initialChatUsers[0],
          emailThreads: parsed.emailThreads || initialEmailThreads,
          activeEmailThreadId: parsed.activeEmailThreadId || "eth-001",
        };
      }
    } catch (e) {
      // fallback
    }

    return {
      channels: initialChatChannels,
      activeChannelId: "chan-general",
      messages: initialChatMessages,
      threadReplies: initialThreadReplies,
      activeThreadRootMessage: null,
      users: initialChatUsers,
      currentUser: initialChatUsers[0],
      emailThreads: initialEmailThreads,
      activeEmailThreadId: "eth-001",
    };
  }

  private persist() {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          channels: this.state.channels,
          activeChannelId: this.state.activeChannelId,
          messages: this.state.messages,
          threadReplies: this.state.threadReplies,
          activeThreadRootMessage: this.state.activeThreadRootMessage,
          currentUser: this.state.currentUser,
          emailThreads: this.state.emailThreads,
          activeEmailThreadId: this.state.activeEmailThreadId,
        })
      );
    } catch (e) {
      // quota or storage ignore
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

  public getState(): ChatStoreState {
    return this.state;
  }

  // ── CHANNEL ACTIONS ──

  public setActiveChannel(channelId: string) {
    this.state.activeChannelId = channelId;
    // Mark unread as 0
    this.state.channels = this.state.channels.map((c) =>
      c.id === channelId ? { ...c, unreadCount: 0 } : c
    );
    this.persist();
  }

  public createChannel(name: string, description: string, category: "plant" | "pod" | "order" = "pod") {
    const slug = name.toLowerCase().replace(/\s+/g, "-");
    const newChan: ChatChannel = {
      id: "chan-" + Date.now().toString(36),
      name: slug,
      slug,
      description,
      category,
      isPrivate: false,
      allowedRoles: ["operator", "supervisor", "admin", "maintenance"],
      unreadCount: 0,
      membersCount: 1,
      lastMessageSnippet: "Channel created",
      lastMessageTimestamp: "Just now",
    };
    this.state.channels = [...this.state.channels, newChan];
    this.state.activeChannelId = newChan.id;
    this.state.messages[newChan.id] = [];
    this.persist();
    return newChan;
  }

  // ── MESSAGE ACTIONS & AGENTIC DISPATCHER ──

  public sendMessage(content: string, channelId?: string): ChatMessage {
    const targetChannel = channelId || this.state.activeChannelId;
    const trimmed = content.trim();
    if (!trimmed) throw new Error("Message cannot be empty");

    // Check if message is a Buzz-style agentic slash command
    if (trimmed.startsWith("/")) {
      return this.handleSlashCommand(trimmed, targetChannel);
    }

    const newMsg: ChatMessage = {
      id: "msg-" + Date.now().toString(36) + Math.random().toString(36).substring(2, 5),
      channelId: targetChannel,
      senderId: this.state.currentUser.id,
      senderName: this.state.currentUser.name,
      senderRole: this.state.currentUser.role,
      content: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      reactions: [],
    };

    const currentMsgs = this.state.messages[targetChannel] || [];
    this.state.messages[targetChannel] = [...currentMsgs, newMsg];

    // Update channel snippet
    this.state.channels = this.state.channels.map((c) =>
      c.id === targetChannel
        ? {
            ...c,
            lastMessageSnippet: trimmed.length > 50 ? trimmed.substring(0, 50) + "..." : trimmed,
            lastMessageTimestamp: newMsg.timestamp,
          }
        : c
    );

    this.persist();
    return newMsg;
  }

  public postMessage(msg: ChatMessage): ChatMessage {
    const targetChannel = msg.channelId;
    const currentMsgs = this.state.messages[targetChannel] || [];
    this.state.messages[targetChannel] = [...currentMsgs, msg];

    this.state.channels = this.state.channels.map((c) =>
      c.id === targetChannel
        ? {
            ...c,
            lastMessageSnippet: msg.content.length > 50 ? msg.content.substring(0, 50) + "..." : msg.content,
            lastMessageTimestamp: msg.timestamp,
          }
        : c
    );

    this.persist();
    return msg;
  }

  // ── BUZZ AGENTIC SLASH COMMAND ENGINE ──

  private handleSlashCommand(commandText: string, channelId: string): ChatMessage {
    const userMsg: ChatMessage = {
      id: "msg-" + Date.now().toString(36) + "-user",
      channelId,
      senderId: this.state.currentUser.id,
      senderName: this.state.currentUser.name,
      senderRole: this.state.currentUser.role,
      content: commandText,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      reactions: [],
    };

    const botMsg = dispatchSlashCommand(
      commandText,
      channelId,
      this.state.currentUser.name,
      this.state.currentUser.role
    );

    const currentMsgs = this.state.messages[channelId] || [];
    this.state.messages[channelId] = [...currentMsgs, userMsg, botMsg];
    this.persist();
    return botMsg;
  }

  // ── EXECUTABLE ACTION CARDS CALLBACK ──

  public executeAgentAction(messageId: string, actionKey: string): void {
    let foundMsg: ChatMessage | null = null;
    let foundChannelId: string | null = null;

    Object.entries(this.state.messages).forEach(([chanId, msgs]) => {
      const m = msgs.find((item) => item.id === messageId);
      if (m) {
        foundMsg = m;
        foundChannelId = chanId;
      }
    });

    if (!foundMsg) return;
    const targetMsg = foundMsg as ChatMessage;
    if (!targetMsg.agentAction || !foundChannelId) return;

    const action = targetMsg.agentAction;

    if (actionKey === "advance_stage") {
      const rcId = action.data.runcardId;
      if (rcId) {
        const mState = MeshStore.getState();
        const updated = mState.runcards.map((rc) => {
          if (rc.id === rcId) {
            return { ...rc, currentStage: "Surface Finishing" as any };
          }
          return rc;
        });
        MeshStore.saveState({ ...mState, runcards: updated });
        action.statusBadge = "ADVANCED TO NEXT STAGE";
        action.badgeVariant = "success";
        action.executedBy = this.state.currentUser.name;
        action.executedAt = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      }
    } else if (actionKey === "toggle_machine" || actionKey === "pause_machine") {
      const mCode = action.data.machineCode || "STAR-SWISS-01";
      const machines = MeshStore.getMachines();
      const m = machines.find((item) => item.code === mCode);
      if (m) {
        const nextStatus = m.status === "running" ? "idle" : "running";
        MeshStore.updateMachineStatus(m.id, nextStatus);
        action.statusBadge = nextStatus === "running" ? "STATION RESUMED (RUNNING)" : "STATION PAUSED";
        action.badgeVariant = nextStatus === "running" ? "success" : "warning";
        action.primaryActionLabel = nextStatus === "running" ? "Pause Station" : "Start Run";
        action.executedBy = this.state.currentUser.name;
        action.executedAt = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      }
    }

    this.persist();
  }

  // ── THREAD MANAGEMENT ──

  public openThread(rootMessage: ChatMessage) {
    this.state.activeThreadRootMessage = rootMessage;
    if (!this.state.threadReplies[rootMessage.id]) {
      this.state.threadReplies[rootMessage.id] = [];
    }
    this.persist();
  }

  public closeThread() {
    this.state.activeThreadRootMessage = null;
    this.persist();
  }

  public sendThreadReply(content: string): ChatMessage {
    const root = this.state.activeThreadRootMessage;
    if (!root) throw new Error("No active thread root message");

    const replyMsg: ChatMessage = {
      id: "thr-" + Date.now().toString(36),
      channelId: root.channelId,
      threadId: root.id,
      senderId: this.state.currentUser.id,
      senderName: this.state.currentUser.name,
      senderRole: this.state.currentUser.role,
      content: content.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      reactions: [],
    };

    const existing = this.state.threadReplies[root.id] || [];
    this.state.threadReplies[root.id] = [...existing, replyMsg];

    // Update root message reply count
    const chanMsgs = this.state.messages[root.channelId] || [];
    this.state.messages[root.channelId] = chanMsgs.map((m) =>
      m.id === root.id
        ? {
            ...m,
            replyCount: (m.replyCount || 0) + 1,
            lastReplyTimestamp: replyMsg.timestamp,
          }
        : m
    );

    this.persist();
    return replyMsg;
  }

  // ── REACTIONS ──

  public toggleReaction(messageId: string, emoji: string) {
    const currentUserName = this.state.currentUser.name;

    const toggleOnMsg = (msg: ChatMessage): ChatMessage => {
      const existing = msg.reactions.find((r) => r.emoji === emoji);
      let updatedReactions = [...msg.reactions];

      if (existing) {
        if (existing.users.includes(currentUserName)) {
          // Remove
          const nextUsers = existing.users.filter((u) => u !== currentUserName);
          if (nextUsers.length === 0) {
            updatedReactions = updatedReactions.filter((r) => r.emoji !== emoji);
          } else {
            updatedReactions = updatedReactions.map((r) =>
              r.emoji === emoji ? { ...r, count: nextUsers.length, users: nextUsers } : r
            );
          }
        } else {
          // Add
          updatedReactions = updatedReactions.map((r) =>
            r.emoji === emoji ? { ...r, count: r.count + 1, users: [...r.users, currentUserName] } : r
          );
        }
      } else {
        updatedReactions.push({ emoji, count: 1, users: [currentUserName] });
      }
      return { ...msg, reactions: updatedReactions };
    };

    // Check main messages
    Object.keys(this.state.messages).forEach((chanId) => {
      this.state.messages[chanId] = this.state.messages[chanId].map((m) =>
        m.id === messageId ? toggleOnMsg(m) : m
      );
    });

    // Check thread replies
    Object.keys(this.state.threadReplies).forEach((rootId) => {
      this.state.threadReplies[rootId] = this.state.threadReplies[rootId].map((m) =>
        m.id === messageId ? toggleOnMsg(m) : m
      );
    });

    this.persist();
  }

  // ── DUAL-MODE EMAIL HUB ACTIONS (Spike / Shortwave Style) ──

  public setActiveEmailThread(threadId: string) {
    this.state.activeEmailThreadId = threadId;
    this.state.emailThreads = this.state.emailThreads.map((t) =>
      t.id === threadId ? { ...t, unread: false } : t
    );
    this.persist();
  }

  public sendEmailReply(threadId: string, text: string, isInternalNote = false): EmailMessage {
    const thread = this.state.emailThreads.find((t) => t.id === threadId);
    if (!thread) throw new Error("Email thread not found");

    const comp = CompanyProfileStore.getProfile();
    const domain = comp.email ? comp.email.split("@")[1] || "mesh.local" : "mesh.local";
    const senderEmail = `${this.state.currentUser.name.toLowerCase().replace(/\s+/g, ".")}@${domain}`;

    const newMsg: EmailMessage = {
      id: "em-" + Date.now().toString(36),
      threadId,
      from: {
        name: this.state.currentUser.name,
        email: senderEmail,
        isInternal: true,
        role: this.state.currentUser.role,
      },
      to: thread.participants.filter((p) => !p.isInternal),
      date: new Date().toISOString().replace("T", " ").substring(0, 16),
      subject: `RE: ${thread.subject}`,
      bodyHtml: `<p>${text.replace(/\n/g, "<br/>")}</p><p>Regards,<br><strong>${this.state.currentUser.name}</strong><br>${comp.companyName}</p>`,
      cleanChatText: text,
      isInternalNote,
    };

    thread.messages.push(newMsg);
    thread.lastMessageDate = "Just now";
    this.persist();
    return newMsg;
  }

  public toggleEmailStar(threadId: string) {
    this.state.emailThreads = this.state.emailThreads.map((t) =>
      t.id === threadId ? { ...t, isStarred: !t.isStarred } : t
    );
    this.persist();
  }

  public createEmailThread(
    recipientEmail: string,
    recipientName: string,
    subject: string,
    body: string,
    inboxCategory: "surgeons" | "procurement" | "compliance" = "surgeons"
  ): EmailThread {
    const comp = CompanyProfileStore.getProfile();
    const domain = comp.email ? comp.email.split("@")[1] || "mesh.local" : "mesh.local";
    const senderEmail = `${this.state.currentUser.name.toLowerCase().replace(/\s+/g, ".")}@${domain}`;

    const newThread: EmailThread = {
      id: "eth-" + Date.now().toString(36),
      inboxCategory,
      subject,
      participants: [
        { name: recipientName, email: recipientEmail, isInternal: false },
        { name: this.state.currentUser.name, email: senderEmail, isInternal: true, role: this.state.currentUser.role },
      ],
      lastMessageDate: "Just now",
      unread: false,
      isStarred: false,
      tags: ["Official Correspondence"],
      messages: [
        {
          id: "em-" + Date.now().toString(36),
          threadId: "eth-" + Date.now().toString(36),
          from: { name: this.state.currentUser.name, email: senderEmail, isInternal: true },
          to: [{ name: recipientName, email: recipientEmail, isInternal: false }],
          date: new Date().toISOString().replace("T", " ").substring(0, 16),
          subject,
          bodyHtml: `<p>${body.replace(/\n/g, "<br/>")}</p><p>Best regards,<br><strong>${this.state.currentUser.name}</strong><br>${comp.companyName}</p>`,
          cleanChatText: body,
        },
      ],
    };

    this.state.emailThreads = [newThread, ...this.state.emailThreads];
    this.state.activeEmailThreadId = newThread.id;
    this.persist();
    return newThread;
  }
}

export const ChatStore = new ChatStoreClass();
