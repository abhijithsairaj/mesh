"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RosterEntry, VendorRoutingRecord, BudgetLine } from "@/types/mesh-terminal";
import { MapPin, ArrowRight } from "lucide-react";

export function EventRosterTable({
  roster,
  onCheckIn,
}: {
  roster: RosterEntry[];
  onCheckIn: (id: string) => void;
}) {
  return (
    <Card className="bg-card/90 border-border/80 shadow-xs">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-bold">Crew Roster & Geolocation Check-In</CardTitle>
        <CardDescription className="text-xs">
          Auditable presence tracking with GPS coordinates and RFID check-in timestamps.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Badge ID</TableHead>
              <TableHead>Crew Member</TableHead>
              <TableHead>Production Role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Check-In Timestamp</TableHead>
              <TableHead>Geo Location Stamp</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {roster.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="font-mono text-xs font-bold text-foreground">
                  {r.badgeId}
                </TableCell>
                <TableCell className="font-semibold text-xs text-foreground">{r.name}</TableCell>
                <TableCell className="text-xs text-muted-foreground">{r.role}</TableCell>
                <TableCell>
                  {r.status === "on_site" ? (
                    <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-emerald-500/30 text-xs">
                      On-Site
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="text-xs text-amber-600 border-amber-500/30 bg-amber-500/10">
                      Pending
                    </Badge>
                  )}
                </TableCell>
                <TableCell className="font-mono text-xs text-muted-foreground">
                  {r.checkInTimestamp || "---"}
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  {r.geoStamp ? (
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-primary shrink-0" />
                      {r.geoStamp}
                    </span>
                  ) : (
                    "---"
                  )}
                </TableCell>
                <TableCell className="text-right">
                  {r.status === "pending" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onCheckIn(r.id)}
                      className="text-xs gap-1 active:scale-[0.95]"
                    >
                      <MapPin className="h-3 w-3" /> Check In
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

export function EventVendorsTable({
  vendors,
  onAdvanceVendor,
}: {
  vendors: VendorRoutingRecord[];
  onAdvanceVendor: (id: string) => void;
}) {
  return (
    <Card className="bg-card/90 border-border/80 shadow-xs">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-bold">Vendor Routing & Loading Bay Dispatch</CardTitle>
        <CardDescription className="text-xs">
          Logistics staging, delivery windows, and security dock ingress.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Vendor Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Delivery Window</TableHead>
              <TableHead>Dock Assignment</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Transition</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {vendors.map((v) => (
              <TableRow key={v.id}>
                <TableCell className="font-bold text-xs text-foreground">{v.vendorName}</TableCell>
                <TableCell>
                  <Badge variant="outline" className="text-xs bg-muted/40 font-mono">
                    {v.itemCategory}
                  </Badge>
                </TableCell>
                <TableCell className="font-mono text-xs text-muted-foreground">{v.deliveryWindow}</TableCell>
                <TableCell className="text-xs font-semibold text-foreground">{v.dockNumber}</TableCell>
                <TableCell className="text-xs font-mono text-muted-foreground">{v.contactPhone}</TableCell>
                <TableCell>
                  <Badge
                    variant="outline"
                    className={`text-xs capitalize ${
                      v.status === "completed"
                        ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30"
                        : v.status === "en_route"
                        ? "bg-blue-500/10 text-blue-600 border-blue-500/30"
                        : "bg-amber-500/10 text-amber-600 border-amber-500/30"
                    }`}
                  >
                    {v.status.replace("_", " ")}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  {v.status !== "completed" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onAdvanceVendor(v.id)}
                      className="text-xs gap-1 active:scale-[0.95]"
                    >
                      <span>Advance</span>
                      <ArrowRight className="h-3 w-3" />
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

export function EventBudgetTable({
  budget,
  totalActual,
}: {
  budget: BudgetLine[];
  totalActual: number;
}) {
  return (
    <Card className="bg-card/90 border-border/80 shadow-xs">
      <CardHeader className="pb-3 flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-base font-bold">Event Budget & Variance Tracker</CardTitle>
          <CardDescription className="text-xs">
            Planned line item estimates vs actual invoices.
          </CardDescription>
        </div>
        <Badge variant="outline" className="text-xs font-mono">
          Total Spend: ₹{totalActual.toLocaleString()}
        </Badge>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Category</TableHead>
              <TableHead>Line Description</TableHead>
              <TableHead className="text-right">Planned (₹)</TableHead>
              <TableHead className="text-right">Actual (₹)</TableHead>
              <TableHead className="text-right">Variance</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {budget.map((b) => {
              const diff = b.actualAmount - b.plannedAmount;
              return (
                <TableRow key={b.id}>
                  <TableCell>
                    <Badge variant="outline" className="text-xs bg-muted/40 font-mono">
                      {b.category}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-semibold text-xs text-foreground">{b.description}</TableCell>
                  <TableCell className="text-right font-mono text-xs text-muted-foreground">
                    ₹{b.plannedAmount.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right font-mono text-xs font-bold text-foreground">
                    ₹{b.actualAmount.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right font-mono text-xs font-bold">
                    {diff > 0 ? (
                      <span className="text-rose-600">+₹{diff.toLocaleString()}</span>
                    ) : (
                      <span className="text-emerald-600">-₹{Math.abs(diff).toLocaleString()}</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {diff > 0 ? (
                      <Badge variant="outline" className="bg-rose-500/10 text-rose-600 border-rose-500/30 text-[10px]">
                        Over Target
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-emerald-500/30 text-[10px]">
                        On Target
                      </Badge>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
