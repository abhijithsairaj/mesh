// MESH MAILCRAFT — Professional Mail, Calendar & Directory Data Types
// Inspired by MailCraft (ZIDAN44/mailcraft) Outlook-grade architecture

export type MailFolderId =
  | "inbox"
  | "starred"
  | "sent"
  | "drafts"
  | "archive"
  | "trash"
  | "quarantine";

export type MailCraftTab = "mail" | "calendar" | "contacts";

export interface MailFolderInfo {
  id: MailFolderId;
  name: string;
  unreadCount: number;
  iconName: string;
}

export type CalendarEventCategory = "surgery" | "audit" | "maintenance" | "handover";

export interface CalendarEvent {
  id: string;
  title: string;
  description: string;
  category: CalendarEventCategory;
  startTime: string; // e.g. "2026-11-12 08:30"
  endTime: string;   // e.g. "2026-11-12 11:30"
  location: string;  // e.g. "Apollo Hospitals O.T. 3" or "Jayon Cleanroom Bay"
  organizer: string;
  attendees: string[];
  linkedRuncardId?: string;
  isConfirmed: boolean;
}

export type ContactCategory = "surgeon" | "supplier" | "auditor" | "staff";

export interface ContactEntry {
  id: string;
  name: string;
  email: string;
  phone: string;
  organization: string; // e.g. "Apollo Specialty Hospital", "Carpenter Technology"
  category: ContactCategory;
  specialtyOrRole: string; // e.g. "Chief Neurosurgeon", "Technical Sales Metallurgist"
  address?: string;
  notes?: string;
  isStarred?: boolean;
}

export interface CommunicationModulesConfig {
  chatEnabled: boolean;
  mailEnabled: boolean;
  calendarEnabled: boolean;
  directoryEnabled: boolean;
  agenticActionsEnabled: boolean;
  preset: "shopfloor_kiosk" | "office_quality" | "executive_suite";
}
