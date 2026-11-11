"use client";

import { useState } from "react";
import { EmailThread } from "@/types/mesh-chat";
import { Button } from "@/components/ui/button";
import {
  X,
  Share2,
  Hash,
  Sparkles,
  CheckCircle2,
} from "lucide-react";

interface MailShareModalProps {
  isOpen: boolean;
  thread: EmailThread | null;
  channels: Array<{ id: string; name: string }>;
  onClose: () => void;
  onConfirmShare: (channelId: string, customNote: string) => void;
}

export function MailShareModal({
  isOpen,
  thread,
  channels,
  onClose,
  onConfirmShare,
}: MailShareModalProps) {
  const [selectedChannelId, setSelectedChannelId] = useState(channels[0]?.id || "chan-cnc");
  const [customNote, setCustomNote] = useState("");
  const [isShared, setIsShared] = useState(false);

  if (!isOpen || !thread) return null;

  const externalSender = thread.participants.find((p) => !p.isInternal)?.name || "External Sender";

  const handleShare = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirmShare(selectedChannelId, customNote.trim());
    setIsShared(true);
    setTimeout(() => {
      setIsShared(false);
      onClose();
      setCustomNote("");
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-card border border-border/80 rounded-2xl w-full max-w-md shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-border/70 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Share2 className="h-4 w-4 text-primary" />
            <span className="font-bold text-sm text-foreground">
              Share Email to Shopfloor Channel
            </span>
          </div>
          <Button variant="ghost" size="xs" onClick={onClose} className="h-7 w-7 p-0">
            <X className="h-4 w-4" />
          </Button>
        </div>

        {isShared ? (
          <div className="p-8 text-center space-y-2">
            <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto animate-bounce" />
            <div className="font-bold text-sm text-foreground">Forwarded to Team Chat!</div>
            <p className="text-xs text-muted-foreground">
              Actionable card posted to channel. Shopfloor operators have been notified.
            </p>
          </div>
        ) : (
          <form onSubmit={handleShare} className="p-5 space-y-3.5 text-xs">
            {/* Thread Context Summary Card */}
            <div className="p-3 rounded-xl bg-muted/40 border border-border/60 space-y-1">
              <span className="text-[10px] uppercase font-bold text-muted-foreground block">
                Selected Email Thread
              </span>
              <div className="font-bold text-foreground truncate">{thread.subject}</div>
              <div className="text-[11px] text-muted-foreground">
                From: <strong>{externalSender}</strong>
              </div>
            </div>

            {/* Target Channel Dropdown */}
            <div>
              <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                Target Team Channel *
              </label>
              <select
                value={selectedChannelId}
                onChange={(e) => setSelectedChannelId(e.target.value)}
                className="w-full h-8.5 bg-background border border-border/80 rounded-lg px-2 text-xs text-foreground outline-none font-mono"
              >
                {channels.map((ch) => (
                  <option key={ch.id} value={ch.id}>
                    #{ch.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Custom Shopfloor Instructions */}
            <div>
              <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                Optional Instructions / Action Note
              </label>
              <textarea
                rows={3}
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                placeholder="e.g. Dr. Chen approved sagittal curvature. Cleanroom team cleared to proceed with Tyvek packaging."
                className="w-full p-2.5 bg-background border border-border/80 rounded-xl text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none"
              />
            </div>

            {/* Footer Buttons */}
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-border/70">
              <Button type="button" variant="outline" size="sm" onClick={onClose} className="text-xs h-8">
                Cancel
              </Button>
              <Button type="submit" size="sm" className="gap-1.5 text-xs h-8 font-semibold shadow-xs active:scale-[0.97]">
                <Share2 className="h-3 w-3" />
                <span>Post to Chat</span>
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
