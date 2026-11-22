// MESH INVOICING & BILLING TYPES (Gauzy ERP Integration)
export type InvoiceStatus = "draft" | "sent" | "paid" | "overdue";
export type InvoiceCurrency = "INR" | "USD" | "EUR" | "GBP";

export interface InvoiceLineItem {
  id: string;
  description: string;
  category: "precision_parts" | "machining_hours" | "engineering_consulting" | "clinical_clearance" | "materials";
  quantity: number;
  unit: string;
  unitRate: number;
  amount: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  clientName: string;
  clientEmail: string;
  clientAddress: string;
  clientGstTaxId: string;
  issueDate: string;
  dueDate: string;
  currency: InvoiceCurrency;
  items: InvoiceLineItem[];
  subtotal: number;
  taxRatePct: number; // e.g. 18% GST
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  status: InvoiceStatus;
  paymentTerms: "Net 15" | "Net 30" | "Net 45" | "Due Upon Receipt" | "Advance";
  paymentDate?: string;
  paymentMethod?: string;
  notes?: string;
  linkedProjectName?: string;
  linkedRuncardId?: string;
  createdAt: string;
}

export interface InvoiceSummaryMetrics {
  totalInvoiced: number;
  totalCollected: number;
  totalOutstanding: number;
  overdueCount: number;
}

export type QuoteStatus = "draft" | "sent" | "accepted" | "rejected" | "converted";

export interface Quote {
  id: string;
  quoteNumber: string;
  clientName: string;
  clientEmail: string;
  clientAddress: string;
  issueDate: string;
  validUntil: string;
  currency: InvoiceCurrency;
  items: InvoiceLineItem[];
  subtotal: number;
  taxRatePct: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  status: QuoteStatus;
  convertedInvoiceId?: string;
  notes?: string;
  linkedProjectName?: string;
  createdAt: string;
}
