// MESH CHAT & COLLABORATION HUB DATA TYPES
// Inspired by Chatto (chattocorp/chatto), Buzz Agentic Actions & Spike Dual-Mode Email

import { TerminalRole } from "./mesh-terminal";

export type ChannelCategory = "plant" | "pod" | "order" | "direct";

export type UserPresence = "online" | "in_cycle" | "in_cleanroom" | "on_break" | "offline";

export interface ChatUser {
  id: string;
  name: string;
  role: TerminalRole;
  badgeId: string;
  avatarUrl?: string;
  presence: UserPresence;
  currentStation?: string; // e.g. "STAR-SWISS-01"
}

export type AgentActionType =
  | "runcard_card"
  | "machine_telemetry"
  | "ncr_ticket"
  | "inspection_eval"
  | "loto_alert"
  | "ai_answer";

export interface AgentActionPayload {
  type: AgentActionType;
  title: string;
  summary: string;
  statusBadge?: string;
  badgeVariant?: "default" | "success" | "warning" | "destructive" | "outline";
  data: Record<string, any>;
  primaryActionLabel?: string;
  primaryActionKey?: string;
  secondaryActionLabel?: string;
  secondaryActionKey?: string;
  executedBy?: string;
  executedAt?: string;
}

export interface MessageReaction {
  emoji: string;
  count: number;
  users: string[]; // user names who reacted
}

export interface ChatAttachment {
  id: string;
  name: string;
  sizeBytes: number;
  type: "image" | "cad_stl" | "pdf" | "gcode" | "document";
  url: string;
}

export interface ChatMessage {
  id: string;
  channelId: string;
  senderId: string;
  senderName: string;
  senderRole: TerminalRole;
  senderAvatar?: string;
  content: string;
  timestamp: string;
  threadId?: string; // if this message is inside a thread
  replyCount?: number; // if this message started a thread
  lastReplyTimestamp?: string;
  isPinned?: boolean;
  isBot?: boolean;
  botType?: "mesh_agent" | "quality_agent" | "spindle_agent" | "safety_agent";
  agentAction?: AgentActionPayload;
  attachments?: ChatAttachment[];
  reactions: MessageReaction[];
}

export interface ChatChannel {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: ChannelCategory;
  isPrivate: boolean;
  allowedRoles: TerminalRole[];
  unreadCount: number;
  lastMessageSnippet?: string;
  lastMessageTimestamp?: string;
  linkedRuncardId?: string;
  linkedMachineId?: string;
  membersCount: number;
}

// ═══════════════════════════════════════════════════════════
// DUAL-MODE EMAIL HUB TYPES (Spike / Shortwave Style)
// ═══════════════════════════════════════════════════════════

export type EmailInboxCategory = "surgeons" | "procurement" | "compliance" | "all";

export type EmailDualViewMode = "classic" | "conversational";

export interface EmailParticipant {
  name: string;
  email: string;
  isInternal: boolean;
  role?: string;
}

export interface EmailMessage {
  id: string;
  threadId: string;
  from: EmailParticipant;
  to: EmailParticipant[];
  cc?: EmailParticipant[];
  date: string;
  subject: string;
  bodyHtml: string;
  cleanChatText: string; // Boilerplate-free chat bubble content
  isInternalNote?: boolean; // Jayon staff internal note (yellow bubble)
  attachments?: ChatAttachment[];
}

export interface EmailThread {
  id: string;
  inboxCategory: EmailInboxCategory;
  subject: string;
  participants: EmailParticipant[];
  lastMessageDate: string;
  unread: boolean;
  isStarred: boolean;
  messages: EmailMessage[];
  linkedRuncardId?: string;
  tags: string[];
}
