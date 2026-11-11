"use client";

import { useState } from "react";
import { ChatChannel, ChatUser, UserPresence } from "@/types/mesh-chat";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Hash,
  Lock,
  Plus,
  Search,
  Users,
  Box,
  Cpu,
  ShieldAlert,
  Wind,
  Sparkles,
} from "lucide-react";

interface ChatSidebarProps {
  channels: ChatChannel[];
  activeChannelId: string;
  users: ChatUser[];
  onSelectChannel: (channelId: string) => void;
  onCreateChannel: (name: string, description: string) => void;
}

export function ChatSidebar({
  channels,
  activeChannelId,
  users,
  onSelectChannel,
  onCreateChannel,
}: ChatSidebarProps) {
  const [search, setSearch] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [newChanName, setNewChanName] = useState("");
  const [newChanDesc, setNewChanDesc] = useState("");

  const filteredChannels = channels.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.description.toLowerCase().includes(search.toLowerCase())
  );

  const plantChannels = filteredChannels.filter((c) => c.category === "plant");
  const podChannels = filteredChannels.filter((c) => c.category === "pod");
  const orderChannels = filteredChannels.filter((c) => c.category === "order");

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChanName.trim()) return;
    onCreateChannel(newChanName.trim(), newChanDesc.trim());
    setNewChanName("");
    setNewChanDesc("");
    setIsCreating(false);
  };

  const getPresenceColor = (presence: UserPresence) => {
    switch (presence) {
      case "online":
        return "bg-emerald-500";
      case "in_cycle":
        return "bg-cyan-500 ring-2 ring-cyan-500/20";
      case "in_cleanroom":
        return "bg-purple-500";
      case "on_break":
        return "bg-amber-500";
      default:
        return "bg-zinc-400";
    }
  };

  const getChannelIcon = (slug: string) => {
    if (slug.includes("cnc")) return <Cpu className="h-3.5 w-3.5 text-primary" />;
    if (slug.includes("quality") || slug.includes("ncr")) return <ShieldAlert className="h-3.5 w-3.5 text-destructive" />;
    if (slug.includes("cleanroom")) return <Wind className="h-3.5 w-3.5 text-primary" />;
    if (slug.includes("order")) return <Box className="h-3.5 w-3.5 text-amber-500" />;
    return <Hash className="h-3.5 w-3.5 text-muted-foreground" />;
  };

  return (
    <aside className="w-72 border-r border-border/80 bg-card/60 backdrop-blur-md flex flex-col h-full select-none">
      {/* Header & Quick Filter */}
      <div className="p-3 border-b border-border/70 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-xs font-bold tracking-tight text-foreground uppercase">
              Team Chat & Pods
            </span>
          </div>
          <Button
            variant="ghost"
            size="xs"
            onClick={() => setIsCreating(!isCreating)}
            className="h-6 w-6 p-0 text-muted-foreground hover:text-foreground"
            title="Create Channel"
          >
            <Plus className="h-3.5 w-3.5" />
          </Button>
        </div>

        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter channels or people..."
            className="pl-8 text-xs h-8 bg-background border-border/80"
          />
        </div>
      </div>

      {/* Inline Create Channel Form */}
      {isCreating && (
        <form onSubmit={handleCreateSubmit} className="p-3 bg-muted/40 border-b border-border/70 space-y-2 text-xs">
          <div className="font-semibold text-foreground text-[11px]">New Channel</div>
          <Input
            value={newChanName}
            onChange={(e) => setNewChanName(e.target.value)}
            placeholder="channel-name (e.g. lathe-cell)"
            className="text-xs h-7.5 bg-background font-mono"
            autoFocus
          />
          <Input
            value={newChanDesc}
            onChange={(e) => setNewChanDesc(e.target.value)}
            placeholder="Description / pod purpose..."
            className="text-xs h-7.5 bg-background"
          />
          <div className="flex items-center justify-end gap-1.5 pt-1">
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={() => setIsCreating(false)}
              className="text-xs h-6.5"
            >
              Cancel
            </Button>
            <Button type="submit" size="xs" className="text-xs h-6.5 font-semibold">
              Create
            </Button>
          </div>
        </form>
      )}

      {/* Channel & People Lists */}
      <div className="flex-1 overflow-y-auto p-2 space-y-4 text-xs">
        {/* Plant Wide */}
        {plantChannels.length > 0 && (
          <div className="space-y-1">
            <span className="px-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground opacity-80">
              Plant Announcements
            </span>
            {plantChannels.map((c) => (
              <button
                key={c.id}
                onClick={() => onSelectChannel(c.id)}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left transition-colors active:scale-[0.98] ${
                  activeChannelId === c.id
                    ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                    : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  {getChannelIcon(c.slug)}
                  <span className="truncate">{c.name}</span>
                </div>
                {c.unreadCount > 0 && (
                  <Badge variant="destructive" className="h-4 px-1.5 text-[9px] font-mono">
                    {c.unreadCount}
                  </Badge>
                )}
              </button>
            ))}
          </div>
        )}

        {/* Shopfloor Pod Channels */}
        {podChannels.length > 0 && (
          <div className="space-y-1">
            <span className="px-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground opacity-80">
              Manufacturing Pods
            </span>
            {podChannels.map((c) => (
              <button
                key={c.id}
                onClick={() => onSelectChannel(c.id)}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left transition-colors active:scale-[0.98] ${
                  activeChannelId === c.id
                    ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                    : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  {getChannelIcon(c.slug)}
                  <span className="truncate">{c.name}</span>
                </div>
                {c.unreadCount > 0 && (
                  <Badge variant="destructive" className="h-4 px-1.5 text-[9px] font-mono">
                    {c.unreadCount}
                  </Badge>
                )}
              </button>
            ))}
          </div>
        )}

        {/* Order Batch Rooms */}
        {orderChannels.length > 0 && (
          <div className="space-y-1">
            <span className="px-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground opacity-80">
              Batch Runcard Rooms
            </span>
            {orderChannels.map((c) => (
              <button
                key={c.id}
                onClick={() => onSelectChannel(c.id)}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left transition-colors active:scale-[0.98] ${
                  activeChannelId === c.id
                    ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                    : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                }`}
              >
                <div className="flex items-center gap-2 truncate font-mono text-[11px]">
                  {getChannelIcon(c.slug)}
                  <span className="truncate">{c.name}</span>
                </div>
                {c.unreadCount > 0 && (
                  <Badge variant="destructive" className="h-4 px-1.5 text-[9px] font-mono">
                    {c.unreadCount}
                  </Badge>
                )}
              </button>
            ))}
          </div>
        )}

        {/* Plant Staff & Live Presence */}
        <div className="space-y-1 pt-2 border-t border-border/50">
          <span className="px-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground opacity-80 flex items-center justify-between">
            <span>Shopfloor Presence</span>
            <Users className="h-3 w-3" />
          </span>
          {users.map((u) => (
            <div
              key={u.id}
              className="flex items-center justify-between px-2.5 py-1.5 rounded-lg text-muted-foreground hover:bg-muted/40 transition-colors"
            >
              <div className="flex items-center gap-2 truncate">
                <span className={`h-2 w-2 rounded-full shrink-0 ${getPresenceColor(u.presence)}`} />
                <span className="font-medium text-foreground truncate">{u.name}</span>
              </div>
              <span className="text-[10px] font-mono opacity-60 shrink-0">
                {u.currentStation ? u.currentStation.split(" ")[0] : u.role}
              </span>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
