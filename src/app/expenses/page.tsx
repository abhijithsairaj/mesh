"use client";

import { useState, useEffect } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ExpensesStore } from "@/lib/expenses-store";
import { ExpenseClaim, ExpenseStatus } from "@/types/mesh-expenses";
import { NewExpenseModal } from "@/components/expenses/new-expense-modal";
import {
  Wallet,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  XCircle,
  FileCheck,
  Building2,
  Coins,
  Receipt,
  UserCheck,
} from "lucide-react";

export default function ExpensesPage() {
  const [claims, setClaims] = useState<ExpenseClaim[]>([]);
  const [activeTab, setActiveTab] = useState<"all" | "pending" | "approved" | "reimbursed" | "rejected">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    setClaims(ExpensesStore.getClaims());
    const unsubscribe = ExpensesStore.subscribe(() => {
      setClaims(ExpensesStore.getClaims());
    });
    return () => unsubscribe();
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleAddClaim = (claim: Omit<ExpenseClaim, "id">) => {
    const created = ExpensesStore.addClaim(claim);
    showToast(`Expense claim ${created.claimNumber} submitted for supervisor review.`);
  };

  const handleApprove = (claimId: string) => {
    ExpensesStore.updateClaimStatus(claimId, "approved", "M. Faisal (Supervisor)");
    showToast(`Claim approved for accounting reimbursement.`);
  };

  const handleReimburse = (claimId: string) => {
    ExpensesStore.updateClaimStatus(claimId, "reimbursed", "Director Swaminathan");
    showToast(`Claim marked as REIMBURSED via payroll payout.`);
  };

  const handleReject = (claimId: string) => {
    ExpensesStore.updateClaimStatus(claimId, "rejected", "M. Faisal", "Insufficient receipt proof");
    showToast(`Claim rejected.`);
  };

  const filteredClaims = claims.filter((c) => {
    const matchesTab = activeTab === "all" || c.status === activeTab;
    const matchesSearch =
      c.claimNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.claimantName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.receiptVendor && c.receiptVendor.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesTab && matchesSearch;
  });

  const metrics = ExpensesStore.getSummaryMetrics();

  return (
    <MeshShell>
      <div className="space-y-6 max-w-7xl mx-auto pb-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border/80">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Wallet className="h-5 w-5 text-primary" />
              <h1 className="text-2xl font-black tracking-tight text-foreground">Expense Claims & Approvals</h1>
              <Badge variant="outline" className="text-xs bg-primary/10 text-primary border-primary/20">
                Gauzy HRM / Finance
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              Tooling purchases, calibration lab invoices, surgeon travel expenses, and operator claims queue.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              onClick={() => setIsModalOpen(true)}
              className="gap-1.5 h-8 text-xs font-bold bg-primary text-primary-foreground shadow-xs active:scale-[0.97]"
            >
              <Plus className="h-3.5 w-3.5" /> Submit Expense Claim
            </Button>
          </div>
        </div>

        {/* Toast */}
        {toastMessage && (
          <div className="p-3 bg-primary/10 border border-primary/30 text-primary rounded-xl text-xs font-semibold flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="h-4 w-4" /> {toastMessage}
          </div>
        )}

        {/* Metric Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="rounded-xl border border-border/80 bg-card/60 shadow-2xs">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold text-muted-foreground uppercase">Pending Approval</p>
                <p className="text-xl font-black font-mono text-amber-600 mt-0.5">
                  ₹{metrics.totalPending.toLocaleString()}
                </p>
              </div>
              <div className="h-9 w-9 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center">
                <Clock className="h-4 w-4" />
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-xl border border-border/80 bg-card/60 shadow-2xs">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold text-muted-foreground uppercase">Approved Queue</p>
                <p className="text-xl font-black font-mono text-primary mt-0.5">
                  ₹{metrics.totalApproved.toLocaleString()}
                </p>
              </div>
              <div className="h-9 w-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                <CheckCircle2 className="h-4 w-4" />
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-xl border border-border/80 bg-card/60 shadow-2xs">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold text-muted-foreground uppercase">Reimbursed</p>
                <p className="text-xl font-black font-mono text-emerald-600 mt-0.5">
                  ₹{metrics.totalReimbursed.toLocaleString()}
                </p>
              </div>
              <div className="h-9 w-9 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                <FileCheck className="h-4 w-4" />
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-xl border border-border/80 bg-card/60 shadow-2xs">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold text-muted-foreground uppercase">Total Claims</p>
                <p className="text-xl font-black font-mono text-foreground mt-0.5">
                  {metrics.claimsCount} Claims
                </p>
              </div>
              <div className="h-9 w-9 rounded-xl bg-muted text-muted-foreground flex items-center justify-center">
                <Receipt className="h-4 w-4" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Controls: Search & Tabs */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-muted/40 border border-border/70 w-full sm:w-auto">
            {(["all", "pending", "approved", "reimbursed", "rejected"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition-all ${
                  activeTab === tab
                    ? "bg-background text-foreground shadow-2xs border border-border/60"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search claim, claimant, vendor..."
              className="h-8 pl-8 text-xs bg-background/80"
            />
          </div>
        </div>

        {/* Expense Claims Table */}
        <Card className="rounded-2xl border border-border/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-muted/40 border-b border-border/80 text-[10px] font-bold text-muted-foreground uppercase">
                  <th className="p-3">Claim #</th>
                  <th className="p-3">Claimant</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Description & Vendor</th>
                  <th className="p-3">Date</th>
                  <th className="p-3 text-right">Amount</th>
                  <th className="p-3 text-center">Status</th>
                  <th className="p-3 text-right">Approval Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {filteredClaims.map((claim) => (
                  <tr key={claim.id} className="hover:bg-muted/10 transition-colors">
                    <td className="p-3 font-mono font-bold text-primary">{claim.claimNumber}</td>
                    <td className="p-3">
                      <div className="font-semibold text-foreground">{claim.claimantName}</div>
                      <div className="text-[10px] text-muted-foreground font-mono">
                        {claim.claimantBadgeId} · {claim.claimantRole}
                      </div>
                    </td>
                    <td className="p-3">
                      <Badge variant="outline" className="text-[10px] capitalize bg-muted/30">
                        {claim.category.replace("_", " ")}
                      </Badge>
                    </td>
                    <td className="p-3 max-w-xs">
                      <p className="line-clamp-2 text-foreground font-medium">{claim.description}</p>
                      {claim.receiptVendor && (
                        <div className="text-[10px] text-muted-foreground mt-0.5">
                          Vendor: <span className="font-semibold">{claim.receiptVendor}</span>
                          {claim.receiptNumber && ` (${claim.receiptNumber})`}
                        </div>
                      )}
                    </td>
                    <td className="p-3 text-muted-foreground">{claim.expenseDate}</td>
                    <td className="p-3 text-right font-mono font-bold text-foreground">
                      {claim.currency} {claim.amount.toLocaleString()}
                    </td>
                    <td className="p-3 text-center">
                      <Badge
                        variant="outline"
                        className={
                          claim.status === "approved"
                            ? "bg-primary/10 text-primary border-primary/20"
                            : claim.status === "reimbursed"
                            ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                            : claim.status === "rejected"
                            ? "bg-destructive/10 text-destructive border-destructive/20"
                            : "bg-amber-500/10 text-amber-600 border-amber-500/20"
                        }
                      >
                        {claim.status.toUpperCase()}
                      </Badge>
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {claim.status === "pending" && (
                          <>
                            <Button
                              size="sm"
                              onClick={() => handleApprove(claim.id)}
                              className="h-7 px-2 text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                            >
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleReject(claim.id)}
                              className="h-7 px-2 text-xs"
                            >
                              Reject
                            </Button>
                          </>
                        )}
                        {claim.status === "approved" && (
                          <Button
                            size="sm"
                            onClick={() => handleReimburse(claim.id)}
                            className="h-7 px-2 text-xs bg-primary text-primary-foreground font-semibold"
                          >
                            Reimburse
                          </Button>
                        )}
                        {(claim.status === "reimbursed" || claim.status === "rejected") && (
                          <span className="text-[10px] text-muted-foreground font-mono">
                            {claim.status === "reimbursed" ? "Paid Out" : "Closed"}
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      <NewExpenseModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleAddClaim}
      />
    </MeshShell>
  );
}
