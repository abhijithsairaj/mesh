"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Code2, Copy, Check, Download } from "lucide-react";

interface TallyXmlPreviewProps {
  xmlCode: string;
  copied: boolean;
  onCopyXml: () => void;
  onDownloadXml: () => void;
}

export function TallyXmlPreview({
  xmlCode,
  copied,
  onCopyXml,
  onDownloadXml,
}: TallyXmlPreviewProps) {
  return (
    <Card className="border-border/80 shadow-xs">
      <CardHeader className="pb-3 border-b border-border/80 flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-base font-bold text-foreground flex items-center gap-2">
            <Code2 className="h-4 w-4 text-primary" />
            Tally Prime XML Envelope Output (Voucher Import Protocol)
          </CardTitle>
          <CardDescription className="text-xs">
            Standard Tally Definition Language (TDL) format compatible with Tally Prime 3.0+ and Tally.ERP 9.
          </CardDescription>
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={onCopyXml}
            className="gap-1.5 text-xs active:scale-[0.97]"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? "Copied" : "Copy XML"}</span>
          </Button>
          <Button
            size="sm"
            onClick={onDownloadXml}
            className="gap-1.5 text-xs font-semibold shadow-xs active:scale-[0.97]"
          >
            <Download className="h-3.5 w-3.5" /> Download .XML
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <pre className="p-4 bg-muted/40 font-mono text-[11px] leading-relaxed text-foreground/90 overflow-x-auto max-h-[460px] select-all">
          {xmlCode}
        </pre>
      </CardContent>
    </Card>
  );
}
