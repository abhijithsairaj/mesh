// MESH TERMINAL — Full Multi-Archetype Data Models & Schema Contracts

export type Archetype =
  | "manufacturing"
  | "services"
  | "healthcare"
  | "events"
  | "apparel"
  | "hospitality";

export type TerminalRole = "operator" | "supervisor" | "maintenance" | "admin" | "store";

export interface TerminalOperator {
  id: string;
  badgeId: string;
  name: string;
  pin: string; // 4-digit PIN
  role: TerminalRole;
  avatarUrl?: string;
  boundMachines?: string[];
  activeArchetypes: Archetype[];
}

export interface SyncQueueItem {
  id: string;
  table: string;
  operation: "insert" | "update" | "delete";
  payload: any;
  retryCount: number;
  status: "pending" | "synced" | "failed";
  timestamp: string;
}

// ═══════════════════════════════════════════════════════════
// EVENTS POD TYPES
// ═══════════════════════════════════════════════════════════

export interface RunOfShowCue {
  id: string;
  cueNumber: number;
  totalCues: number;
  title: string;
  description: string;
  scheduledAt: string;
  durationMinutes: number;
  ownerRole: "Audio" | "Lighting" | "Stage Lead" | "Keynote" | "Broadcast";
  status: "pending" | "live" | "done";
  notes?: string;
}

export interface RosterEntry {
  id: string;
  name: string;
  role: string;
  badgeId: string;
  status: "on_site" | "pending";
  checkInTimestamp?: string;
  geoStamp?: string; // e.g., "Main Stage West (37.7749, -122.4194)"
}

export interface VendorRoutingRecord {
  id: string;
  vendorName: string;
  itemCategory: "AV Equipment" | "Catering" | "Stage Rigging" | "Merch & Badges";
  deliveryWindow: string;
  dockNumber: string;
  status: "pending" | "en_route" | "checked_in" | "completed";
  contactPhone: string;
}

export interface BudgetLine {
  id: string;
  category: "Production" | "Staffing" | "Venue & Power" | "Catering" | "Hospitality";
  description: string;
  plannedAmount: number;
  actualAmount: number;
  currency: string;
  status: "on_target" | "over" | "under";
}

// ═══════════════════════════════════════════════════════════
// APPAREL POD TYPES
// ═══════════════════════════════════════════════════════════

export interface TechPack {
  id: string;
  styleId: string;
  name: string;
  season: string;
  revision: string;
  status: "draft" | "in_review" | "approved";
  sizeRunSpec: {
    size: "XS" | "S" | "M" | "L" | "XL" | "XXL";
    chestCm: number;
    waistCm: number;
    lengthCm: number;
    toleranceCm: number;
  }[];
  fabricDetails: {
    primaryFabric: string;
    gsm: number;
    composition: string;
    colorway: string;
  };
  updatedAt: string;
}

export interface CMTStage {
  id: string;
  techPackStyleId: string;
  batchLot: string;
  stage: "cut" | "make" | "finish";
  targetUnits: number;
  completedUnits: number;
  scrapUnits: number;
  status: "queued" | "in_progress" | "completed";
  operatorName: string;
  startedAt: string;
  completedAt?: string;
}

export interface CostingEntry {
  id: string;
  sheetId: string;
  styleId: string;
  styleName: string;
  materialCost: number;
  laborCost: number;
  overheadCost: number;
  subtotal: number;
  marginPercent: number;
  wholesalePrice: number;
  retailPrice: number;
  currency: string;
}

export interface CreatorRequest {
  id: string;
  creatorName: string;
  handle: string;
  conceptTitle: string;
  submissionDate: string;
  status: "submitted" | "under_review" | "approved" | "rejected";
  feedback?: string;
  targetCollection: string;
}

export interface SampleRequest {
  id: string;
  styleId: string;
  sampleType: "proto" | "fit" | "preprod" | "top";
  status: "requested" | "in_progress" | "approved" | "rejected";
  requestedDate: string;
  dueDate: string; // +14 days default
  evaluatorNotes?: string;
}

// ═══════════════════════════════════════════════════════════
// HOSPITALITY POD TYPES
// ═══════════════════════════════════════════════════════════

export interface POSItem {
  id: string;
  name: string;
  category: "Beverages" | "Bakery" | "Bowls & Meals" | "Sides";
  price: number;
  taxRate: number; // e.g. 0.085 for 8.5%
  stockId: string;
  ingredients: { stockId: string; qtyDeducted: number }[];
}

export interface POSOrder {
  id: string;
  orderNumber: string;
  timestamp: string;
  items: {
    itemId: string;
    name: string;
    unitPrice: number;
    quantity: number;
  }[];
  subtotal: number;
  taxAmount: number;
  total: number;
  paymentMethod: "cash" | "card" | "kiosk_nfc";
  status: "paid" | "open" | "refunded";
  depletedStockLines: number;
}

export interface StockItem {
  id: string;
  code: string;
  name: string;
  category: string;
  currentQty: number;
  parLevel: number;
  unit: string;
  unitCost: number;
  status: "ok" | "low" | "critical";
}

export interface ShiftHandoff {
  id: string;
  shiftKey: "Morning" | "Evening" | "Night";
  outgoingOperator: string;
  incomingOperator: string;
  cashDrawerCount: number;
  cashExpected: number;
  cashDelta: number;
  notes: string;
  timestamp: string;
}

export interface ChecklistItem {
  id: string;
  title: string;
  type: "opening" | "closing";
  category: "Sanitation" | "Equipment" | "Cash Drawer" | "Safety";
  isCompleted: boolean;
  completedBy?: string;
  completedAt?: string;
}

// ═══════════════════════════════════════════════════════════
// SAFETY LOTO & ECN TYPES
// ═══════════════════════════════════════════════════════════

export interface LOTORecord {
  id: string;
  machineId?: string;
  lockoutNumber: string;
  machineCode: string;
  machineName: string;
  energySource: "Electrical 415V" | "Hydraulic 120 Bar" | "Pneumatic 8 Bar" | "Dielectric High-Voltage";
  reason: string;
  installedBy: string;
  installTimestamp: string;
  verificationPin: string;
  status: "active_locked" | "released";
  releasedBy?: string;
  releaseTimestamp?: string;
  durationMinutes: number;
}

export interface SafetyIncident {
  id: string;
  incidentNumber: string;
  type: "near_miss" | "first_aid" | "recordable" | "lost_time";
  severity: "low" | "medium" | "high" | "critical";
  location: string;
  description: string;
  reportedBy: string;
  reportedAt: string;
  status: "open" | "investigating" | "closed";
  correctiveAction?: string;
}

export interface ECNRecord {
  id: string;
  ecnNumber: string;
  partNumber: string;
  title: string;
  category: "Design Refinement" | "Material Substitution" | "Tolerance Revision" | "Cost Reduction";
  priority: "emergency" | "high" | "normal";
  currentRevision: string;
  newRevision: string;
  reasonForChange: string;
  author: string;
  status: "draft" | "review" | "approved" | "effective";
  createdAt: string;
  effectiveDate?: string;
}

// ═══════════════════════════════════════════════════════════
// KIOSK FLOOR & EXECUTION ACTIONS
// ═══════════════════════════════════════════════════════════

export type ItemRequestCategory = "material" | "tool" | "tooling" | "stationary" | "damage" | "admin";
export type ItemRequestStatus = "pending" | "in_pull" | "fulfilled" | "cancelled";

export interface ItemRequest {
  id: string;
  category: ItemRequestCategory;
  itemName: string;
  quantity: number;
  unit: string;
  runcardId?: string;
  stationCode?: string;
  requestedBy: string;
  urgency: "routine" | "urgent" | "emergency";
  status: ItemRequestStatus;
  requestedAt: string;
  fulfilledAt?: string;
  notes?: string;
}

export interface MachineFault {
  id: string;
  machineId: string;
  machineCode: string;
  category: "mechanical" | "electrical" | "coolant" | "tool_breakage" | "safety_guard" | "hydraulic";
  severity: "minor_warning" | "major_slowdown" | "critical_halt";
  description: string;
  flaggedBy: string;
  timestamp: string;
  haltTriggered: boolean;
  status: "open" | "under_repair" | "cleared";
  clearedBy?: string;
  clearedAt?: string;
}

export interface ElectronicSignatureRecord {
  id: string;
  signerName: string;
  signerRole: string;
  badgeId: string;
  meaning: "Author" | "Approved" | "Verified" | "Quality Release" | "LOTO Clear";
  runcardId?: string;
  stepName?: string;
  timestamp: string;
  hash: string;
}
