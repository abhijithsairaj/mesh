"use client";

import {
  MailFolderId,
  MailFolderInfo,
  MailCraftTab,
} from "@/types/mesh-mailcraft";
import { EmailInboxCategory } from "@/types/mesh-chat";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Inbox,
  Star,
  Send,
  FileEdit,
  Archive,
  AlertTriangle,
  Trash2,
  Calendar,
  Users,
  Plus,
  Mail,
  ShieldCheck,
  Stethoscope,
  Warehouse,
  FileBadge,
} from "lucide-react";

interface MailFolderTreeProps {
  folders: MailFolderInfo[];
  activeFolder: MailFolderId;
  activeTab: MailCraftTab;
  selectedCategory: EmailInboxCategory;
  onSelectFolder: (folderId: MailFolderId) => void;
  onSelectTab: (tab: MailCraftTab) => void;
  onSelectCategory: (cat: EmailInboxCategory) => void;
  onOpenCompose: () => void;
}

export function MailFolderTree({
  folders,
  activeFolder,
  activeTab,
  selectedCategory,
  onSelectFolder,
  onSelectTab,
  onSelectCategory,
  onOpenCompose,
}: MailFolderTreeProps) {
  const getFolderIcon = (id: MailFolderId) => {
    switch (id) {
      case "inbox":
        return <Inbox className="h-4 w-4" />;
      case "starred":
        return <Star className="h-4 w-4" />;
      case "sent":
        return <Send className="h-4 w-4" />;
      case "drafts":
        return <FileEdit className="h-4 w-4" />;
      case "archive":
        return <Archive className="h-4 w-4" />;
      case "quarantine":
        return <AlertTriangle className="h-4 w-4 text-destructive" />;
      case "trash":
        return <Trash2 className="h-4 w-4 text-muted-foreground" />;
      default:
        return <Mail className="h-4 w-4" />;
    }
  };

  return (
    <aside className="w-64 border-r border-border/80 bg-card/60 backdrop-blur-md flex flex-col h-full select-none shrink-0 text-xs">
      {/* Top MailCraft Branding & Compose */}
      <div className="p-3 border-b border-border/70 space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <div className="h-6 w-6 rounded-md bg-primary text-primary-foreground flex items-center justify-center font-bold text-xs shadow-2xs">
              M
            </div>
            <span className="font-bold text-xs tracking-tight text-foreground uppercase">
              MailCraft
            </span>
          </div>
          <span className="text-[10px] font-mono text-muted-foreground bg-muted/60 px-1.5 py-0.5 rounded">
            Local-First
          </span>
        </div>

        <Button
          onClick={onOpenCompose}
          className="w-full gap-1.5 text-xs h-8 font-semibold shadow-xs active:scale-[0.97]"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>New Message</span>
        </Button>
      </div>

      {/* MailCraft App Tabs: Mail | Calendar | Contacts */}
      <div className="p-2 border-b border-border/60 bg-muted/20 flex items-center gap-1">
        <button
          onClick={() => onSelectTab("mail")}
          className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md font-medium transition-colors cursor-pointer active:scale-[0.97] ${
            activeTab === "mail"
              ? "bg-background text-foreground shadow-xs font-semibold"
              : "text-muted-foreground hover:text-foreground"
          }`}
          title="Email Hub"
        >
          <Mail className="h-3.5 w-3.5 text-primary" />
          <span>Mail</span>
        </button>

        <button
          onClick={() => onSelectTab("calendar")}
          className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md font-medium transition-colors cursor-pointer active:scale-[0.97] ${
            activeTab === "calendar"
              ? "bg-background text-foreground shadow-xs font-semibold"
              : "text-muted-foreground hover:text-foreground"
          }`}
          title="Plant Calendar & Surgery Agenda"
        >
          <Calendar className="h-3.5 w-3.5 text-emerald-600" />
          <span>Agenda</span>
        </button>

        <button
          onClick={() => onSelectTab("contacts")}
          className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md font-medium transition-colors cursor-pointer active:scale-[0.97] ${
            activeTab === "contacts"
              ? "bg-background text-foreground shadow-xs font-semibold"
              : "text-muted-foreground hover:text-foreground"
          }`}
          title="Clinical & Supplier Directory"
        >
          <Users className="h-3.5 w-3.5 text-indigo-500" />
          <span>Directory</span>
        </button>
      </div>

      {/* Navigation Trees (When Mail Tab Active) */}
      {activeTab === "mail" ? (
        <div className="flex-1 overflow-y-auto p-2 space-y-4">
          {/* Shared Official Inboxes */}
          <div className="space-y-1">
            <span className="px-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground opacity-80">
              Official Inboxes
            </span>
            <button
              onClick={() => onSelectCategory("all")}
              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left transition-colors active:scale-[0.98] ${
                selectedCategory === "all"
                  ? "bg-muted text-foreground font-semibold"
                  : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
              }`}
            >
              <div className="flex items-center gap-2 truncate">
                <Mail className="h-3.5 w-3.5 text-primary" />
                <span>All Company Mail</span>
              </div>
            </button>

            <button
              onClick={() => onSelectCategory("surgeons")}
              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left transition-colors active:scale-[0.98] ${
                selectedCategory === "surgeons"
                  ? "bg-muted text-foreground font-semibold"
                  : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
              }`}
            >
              <div className="flex items-center gap-2 truncate">
                <Stethoscope className="h-3.5 w-3.5 text-emerald-600" />
                <span className="truncate">Surgeons (Apollo / AIIMS)</span>
              </div>
            </button>

            <button
              onClick={() => onSelectCategory("procurement")}
              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left transition-colors active:scale-[0.98] ${
                selectedCategory === "procurement"
                  ? "bg-muted text-foreground font-semibold"
                  : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
              }`}
            >
              <div className="flex items-center gap-2 truncate">
                <Warehouse className="h-3.5 w-3.5 text-amber-500" />
                <span className="truncate">Procurement (Ti / Tooling)</span>
              </div>
            </button>

            <button
              onClick={() => onSelectCategory("compliance")}
              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left transition-colors active:scale-[0.98] ${
                selectedCategory === "compliance"
                  ? "bg-muted text-foreground font-semibold"
                  : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
              }`}
            >
              <div className="flex items-center gap-2 truncate">
                <FileBadge className="h-3.5 w-3.5 text-purple-600" />
                <span className="truncate">Compliance (TUV / FDA)</span>
              </div>
            </button>
          </div>

          {/* System Outlook Folders */}
          <div className="space-y-1 pt-2 border-t border-border/50">
            <span className="px-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground opacity-80">
              System Folders
            </span>
            {folders.map((folder) => {
              const isActive = activeFolder === folder.id;
              return (
                <button
                  key={folder.id}
                  onClick={() => onSelectFolder(folder.id)}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left transition-colors active:scale-[0.98] ${
                    isActive
                      ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                      : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    {getFolderIcon(folder.id)}
                    <span className="truncate">{folder.name}</span>
                  </div>
                  {folder.unreadCount > 0 && (
                    <Badge
                      variant={isActive ? "outline" : "default"}
                      className={`h-4 px-1.5 text-[9px] font-mono ${
                        isActive ? "text-primary-foreground border-primary-foreground/40" : ""
                      }`}
                    >
                      {folder.unreadCount}
                    </Badge>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="flex-1 p-3 text-muted-foreground text-center flex flex-col items-center justify-center">
          <span className="text-[11px]">
            {activeTab === "calendar"
              ? "Viewing Plant & Clinical Calendar agenda."
              : "Viewing Clinical & Supplier Address Book."}
          </span>
        </div>
      )}

      {/* Local-First & Security Shield Footer */}
      <div className="p-3 border-t border-border/70 bg-muted/20 space-y-1">
        <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-semibold text-[11px]">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>Local Cache & S/MIME Active</span>
        </div>
        <div className="text-[10px] text-muted-foreground font-mono">
          TLS 1.3 | RFC 822 Synced
        </div>
      </div>
    </aside>
  );
}
