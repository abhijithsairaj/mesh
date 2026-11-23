"use client";

import { useState, useEffect } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LeaveRequest, LeaveBalance, LeaveType } from "@/types/mesh-leave";
import { LeaveStore, initialLeaveRequests } from "@/lib/leave-store";
import { OperatorStore, defaultBaseOperators } from "@/lib/operator-store";
import {
  CalendarDays,
  Plus,
  CheckCircle2,
  XCircle,
  Clock,
  UserCheck,
  Calendar,
  AlertCircle,
  Sparkles,
  Plane,
  HeartPulse,
  Briefcase,
  ShieldAlert,
} from "lucide-react";

export default function TimeOffPage() {
  const [requests, setRequests] = useState<LeaveRequest[]>(initialLeaveRequests);
  const [operator, setOperator] = useState<any>(defaultBaseOperators[3]);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Form state
  const [leaveType, setLeaveType] = useState<LeaveType>("annual");
  const [startDate, setStartDate] = useState("2026-11-28");
  const [endDate, setEndDate] = useState("2026-11-29");
  const [daysCount, setDaysCount] = useState(2);
  const [reason, setReason] = useState("");
  const [handoverContact, setHandoverContact] = useState("K. Anand (SWISS-01)");

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  useEffect(() => {
    const activeOp = OperatorStore.getActiveOperator();
    if (activeOp) setOperator(activeOp);

    setRequests(LeaveStore.getRequests());
    const unsub = LeaveStore.subscribe(() => {
      setRequests(LeaveStore.getRequests());
    });

    const opHandler = (e: any) => {
      if (e.detail) setOperator(e.detail);
    };
    window.addEventListener("mesh-operator-changed", opHandler);

    return () => {
      unsub();
      window.removeEventListener("mesh-operator-changed", opHandler);
    };
  }, []);

  const balance: LeaveBalance = LeaveStore.getBalance(operator.id || "op-1");
  const isSupervisorOrAdmin = operator.role === "admin" || operator.role === "supervisor";

  const handleCreateRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) return;

    LeaveStore.submitRequest({
      operatorId: operator.id || "op-1",
      operatorName: operator.name || "Operator",
      badgeId: operator.badgeId || "EMP-001",
      leaveType,
      startDate,
      endDate,
      daysCount: Math.max(1, daysCount),
      reason,
      handoverContact,
    });

    setIsModalOpen(false);
    setReason("");
    showToast(`Leave application submitted for ${daysCount} day(s)`);
  };

  const handleApprove = (id: string) => {
    LeaveStore.approveRequest(id, operator.name || "Supervisor");
    showToast("Leave request approved and balance deducted");
  };

  const handleReject = (id: string) => {
    LeaveStore.rejectRequest(id, operator.name || "Supervisor", "Shift operational requirement");
    showToast("Leave request marked rejected");
  };

  const filteredRequests = requests.filter((r) => {
    if (statusFilter === "all") return true;
    return r.status === statusFilter;
  });

  return (
    <MeshShell>
      <div className="space-y-6 max-w-7xl mx-auto pb-10 text-xs">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border/80">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <CalendarDays className="h-5 w-5 text-primary" />
              <h1 className="text-2xl lg:text-3xl font-extrabold tracking-tight text-foreground">
                Workforce Leave & Time-Off Management
              </h1>
            </div>
            <p className="text-xs text-muted-foreground">
              Gauzy HRM-inspired leave requests, shift absence calendars, and supervisor approval queues.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              onClick={() => setIsModalOpen(true)}
              className="text-xs h-8 gap-1.5 font-semibold active:scale-[0.97]"
            >
              <Plus className="h-3.5 w-3.5" /> Apply for Time-Off
            </Button>
          </div>
        </div>

        {/* Toast */}
        {toastMessage && (
          <div className="p-3 bg-primary/10 border border-primary/30 rounded-xl text-xs font-medium text-foreground flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary shrink-0" />
              <span>{toastMessage}</span>
            </div>
            <button onClick={() => setToastMessage(null)} className="opacity-70 hover:opacity-100">✕</button>
          </div>
        )}

        {/* Live Balance Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="border-border/80 bg-card/80 shadow-xs taste-card">
            <CardHeader className="pb-1 pt-3.5 px-4">
              <CardDescription className="text-[11px] font-medium flex items-center justify-between text-muted-foreground">
                <span>Annual Paid Leave</span>
                <Plane className="h-4 w-4 text-blue-600" />
              </CardDescription>
              <CardTitle className="text-2xl font-black text-foreground pt-0.5 tracking-tight font-mono">
                {balance.annualTotal - balance.annualUsed} / {balance.annualTotal}
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-3">
              <div className="text-[10px] text-muted-foreground">
                {balance.annualUsed} days utilized this financial year
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/80 bg-card/80 shadow-xs taste-card">
            <CardHeader className="pb-1 pt-3.5 px-4">
              <CardDescription className="text-[11px] font-medium flex items-center justify-between text-muted-foreground">
                <span>Sick & Medical</span>
                <HeartPulse className="h-4 w-4 text-rose-600" />
              </CardDescription>
              <CardTitle className="text-2xl font-black text-rose-600 pt-0.5 tracking-tight font-mono">
                {balance.sickTotal - balance.sickUsed} / {balance.sickTotal}
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-3">
              <div className="text-[10px] text-muted-foreground">
                Paid medical leave with doctor certificate
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/80 bg-card/80 shadow-xs taste-card">
            <CardHeader className="pb-1 pt-3.5 px-4">
              <CardDescription className="text-[11px] font-medium flex items-center justify-between text-muted-foreground">
                <span>Casual Leave</span>
                <Briefcase className="h-4 w-4 text-amber-600" />
              </CardDescription>
              <CardTitle className="text-2xl font-black text-foreground pt-0.5 tracking-tight font-mono">
                {balance.casualTotal - balance.casualUsed} / {balance.casualTotal}
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-3">
              <div className="text-[10px] text-muted-foreground">
                {balance.casualUsed} casual days taken
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/80 bg-card/80 shadow-xs taste-card">
            <CardHeader className="pb-1 pt-3.5 px-4">
              <CardDescription className="text-[11px] font-medium flex items-center justify-between text-muted-foreground">
                <span>Compensatory Off</span>
                <Clock className="h-4 w-4 text-emerald-600" />
              </CardDescription>
              <CardTitle className="text-2xl font-black text-emerald-600 pt-0.5 tracking-tight font-mono">
                {balance.compensatoryAvailable} Days
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-3">
              <div className="text-[10px] text-muted-foreground">
                Earned from weekend OT & emergency runs
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Requests Table */}
        <Card className="border-border/80 shadow-xs">
          <CardHeader className="pb-3 border-b border-border/80 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base font-bold text-foreground">
                Leave Applications & Approvals
              </CardTitle>
              <CardDescription className="text-xs">
                Review time-off requests, machine coverage handovers, and approval audit status.
              </CardDescription>
            </div>

            <div className="flex items-center gap-1 bg-muted/60 p-1 rounded-lg">
              {["all", "pending", "approved", "rejected"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setStatusFilter(tab)}
                  className={`px-2.5 py-1 rounded-md capitalize font-medium transition-colors ${
                    statusFilter === tab ? "bg-background text-foreground shadow-xs font-bold" : "text-muted-foreground"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </CardHeader>

          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/30">
                    <TableHead>Applicant</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Reason & Handover</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRequests.map((req) => (
                    <TableRow key={req.id}>
                      <TableCell className="font-medium">
                        <div className="font-semibold text-foreground">{req.operatorName}</div>
                        <div className="text-[10px] text-muted-foreground font-mono">{req.badgeId}</div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="capitalize text-[10px] font-mono">
                          {req.leaveType}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="font-mono text-foreground">{req.startDate} to {req.endDate}</div>
                        <div className="text-[10px] text-muted-foreground font-semibold">{req.daysCount} Day(s)</div>
                      </TableCell>
                      <TableCell className="max-w-xs">
                        <div className="truncate text-foreground" title={req.reason}>{req.reason}</div>
                        {req.handoverContact && (
                          <div className="text-[10px] text-muted-foreground flex items-center gap-1">
                            <span>Cover:</span> <strong>{req.handoverContact}</strong>
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={`text-[10px] capitalize font-semibold ${
                            req.status === "approved"
                              ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30"
                              : req.status === "rejected"
                              ? "bg-rose-500/10 text-rose-600 border-rose-500/30"
                              : "bg-amber-500/10 text-amber-600 border-amber-500/30"
                          }`}
                        >
                          {req.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {req.status === "pending" && isSupervisorOrAdmin ? (
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleApprove(req.id)}
                              className="h-7 px-2 text-[10px] text-emerald-600 border-emerald-500/30 hover:bg-emerald-500/10 font-bold"
                            >
                              <CheckCircle2 className="h-3 w-3 mr-1" /> Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleReject(req.id)}
                              className="h-7 px-2 text-[10px] text-rose-600 border-rose-500/30 hover:bg-rose-500/10 font-bold"
                            >
                              <XCircle className="h-3 w-3 mr-1" /> Reject
                            </Button>
                          </div>
                        ) : (
                          <span className="text-[10px] text-muted-foreground font-mono">
                            {req.reviewedBy ? `By ${req.reviewedBy}` : "Locked"}
                          </span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Modal: Apply for Leave */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <Card className="w-full max-w-md bg-card border-border shadow-xl animate-in zoom-in-95">
              <CardHeader className="pb-3 border-b border-border">
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-primary" /> Apply for Time-Off / Leave
                </CardTitle>
                <CardDescription className="text-xs">
                  Applicant: <strong>{operator.name} ({operator.badgeId})</strong>
                </CardDescription>
              </CardHeader>
              <form onSubmit={handleCreateRequest}>
                <CardContent className="pt-4 space-y-3.5 text-xs">
                  <div>
                    <label className="font-semibold block mb-1">Leave Category</label>
                    <select
                      value={leaveType}
                      onChange={(e) => setLeaveType(e.target.value as LeaveType)}
                      className="w-full h-8 px-2.5 rounded-lg border border-border bg-background text-xs"
                    >
                      <option value="annual">Annual Paid Leave (Vacation)</option>
                      <option value="sick">Sick / Medical Leave</option>
                      <option value="casual">Casual Emergency Leave</option>
                      <option value="compensatory">Compensatory Off</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="font-semibold block mb-1">Start Date</label>
                      <Input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="h-8 text-xs"
                        required
                      />
                    </div>
                    <div>
                      <label className="font-semibold block mb-1">End Date</label>
                      <Input
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="h-8 text-xs"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="font-semibold block mb-1">Days Count</label>
                      <Input
                        type="number"
                        min="1"
                        max="30"
                        value={daysCount}
                        onChange={(e) => setDaysCount(+e.target.value)}
                        className="h-8 text-xs font-mono"
                        required
                      />
                    </div>
                    <div>
                      <label className="font-semibold block mb-1">Coverage Handover</label>
                      <Input
                        value={handoverContact}
                        onChange={(e) => setHandoverContact(e.target.value)}
                        placeholder="e.g. K. Anand"
                        className="h-8 text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="font-semibold block mb-1">Reason for Leave</label>
                    <textarea
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder="Brief note on reason for leave and machine handover status..."
                      className="w-full h-20 p-2.5 rounded-lg border border-border bg-background text-xs resize-none"
                      required
                    />
                  </div>
                </CardContent>

                <div className="p-4 border-t border-border flex justify-end gap-2 bg-muted/20">
                  <Button type="button" variant="outline" size="sm" onClick={() => setIsModalOpen(false)} className="h-8 text-xs">
                    Cancel
                  </Button>
                  <Button type="submit" size="sm" className="h-8 text-xs font-semibold">
                    Submit Application
                  </Button>
                </div>
              </form>
            </Card>
          </div>
        )}
      </div>
    </MeshShell>
  );
}
