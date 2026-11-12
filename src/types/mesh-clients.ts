// MESH CLIENTS CRM DIRECTORY (Gauzy CRM / Client Management)
export type ClientStatus = "active" | "on_hold" | "lead";

export interface ClientAccount {
  id: string;
  name: string;
  clientCode: string;
  industry: "Hospital & Healthcare" | "Medical Device OEM" | "Aerospace Precision" | "Event Venue" | "Apparel Brand";
  primaryContact: string;
  contactTitle: string;
  email: string;
  phone: string;
  billingAddress: string;
  city: string;
  country: string;
  gstTaxId: string;
  currency: "INR" | "USD" | "EUR";
  paymentTerms: "Net 15" | "Net 30" | "Net 45" | "Advance 100%";
  totalInvoiced: number;
  totalPaid: number;
  outstandingBalance: number;
  activeProjectsCount: number;
  status: ClientStatus;
  createdAt: string;
  notes?: string;
}
