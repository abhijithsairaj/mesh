import { POSItem, POSOrder, StockItem, ShiftHandoff, ChecklistItem, LOTORecord, SafetyIncident, ECNRecord } from "@/types/mesh-terminal";

export const initialStockItems: StockItem[] = [
  {
    id: "stk-01",
    code: "STK-COF-01",
    name: "Single-Origin Espresso Beans (kg)",
    category: "Coffee & Tea",
    currentQty: 18.5,
    parLevel: 10.0,
    unit: "kg",
    unitCost: 850,
    status: "ok",
  },
  {
    id: "stk-02",
    code: "STK-OAT-02",
    name: "Barista Oat Milk (1L Cartons)",
    category: "Dairy & Alternates",
    currentQty: 8,
    parLevel: 24,
    unit: "cartons",
    unitCost: 140,
    status: "low",
  },
  {
    id: "stk-03",
    code: "STK-CRO-03",
    name: "Butter Croissant Dough (Frozen 50pk)",
    category: "Bakery",
    currentQty: 2,
    parLevel: 5,
    unit: "cases",
    unitCost: 1200,
    status: "critical",
  },
  {
    id: "stk-04",
    code: "STK-SAN-04",
    name: "Sourdough Panini Bread (Loaf)",
    category: "Bakery",
    currentQty: 14,
    parLevel: 12,
    unit: "loaves",
    unitCost: 80,
    status: "ok",
  },
];

export const initialPOSItems: POSItem[] = [
  {
    id: "pos-1",
    name: "Double Shot Cortado",
    category: "Beverages",
    price: 180,
    taxRate: 0.085,
    stockId: "stk-01",
    ingredients: [{ stockId: "stk-01", qtyDeducted: 0.04 }],
  },
  {
    id: "pos-2",
    name: "Oat Milk Flat White",
    category: "Beverages",
    price: 240,
    taxRate: 0.085,
    stockId: "stk-02",
    ingredients: [
      { stockId: "stk-01", qtyDeducted: 0.04 },
      { stockId: "stk-02", qtyDeducted: 0.2 },
    ],
  },
  {
    id: "pos-3",
    name: "Almond Butter Croissant",
    category: "Bakery",
    price: 210,
    taxRate: 0.085,
    stockId: "stk-03",
    ingredients: [{ stockId: "stk-03", qtyDeducted: 1 }],
  },
  {
    id: "pos-4",
    name: "Truffle Mushroom Sourdough Panini",
    category: "Bowls & Meals",
    price: 360,
    taxRate: 0.085,
    stockId: "stk-04",
    ingredients: [{ stockId: "stk-04", qtyDeducted: 1 }],
  },
];

export const initialPOSOrders: POSOrder[] = [
  {
    id: "ord-101",
    orderNumber: "POS-2026-101",
    timestamp: "09:15 AM",
    items: [
      { itemId: "pos-2", name: "Oat Milk Flat White", unitPrice: 240, quantity: 2 },
      { itemId: "pos-3", name: "Almond Butter Croissant", unitPrice: 210, quantity: 1 },
    ],
    subtotal: 690,
    taxAmount: 58.65,
    total: 748.65,
    paymentMethod: "kiosk_nfc",
    status: "paid",
    depletedStockLines: 3,
  },
];

export const initialShiftHandoffs: ShiftHandoff[] = [
  {
    id: "sh-1",
    shiftKey: "Morning",
    outgoingOperator: "Priya Sharma",
    incomingOperator: "Rahul Deshmukh",
    cashDrawerCount: 12450,
    cashExpected: 12400,
    cashDelta: 50,
    notes: "Espresso grinder calibrated to 22.5s extraction time. Oat milk restocked from dry storage.",
    timestamp: "2026-10-25 14:00",
  },
];

export const initialChecklists: ChecklistItem[] = [
  {
    id: "chk-1",
    title: "Sanitize steam wands and rinse group heads with Cafiza",
    type: "opening",
    category: "Equipment",
    isCompleted: true,
    completedBy: "Priya S.",
    completedAt: "06:45 AM",
  },
  {
    id: "chk-2",
    title: "Verify refrigerator temperature below 4°C",
    type: "opening",
    category: "Safety",
    isCompleted: true,
    completedBy: "Priya S.",
    completedAt: "06:50 AM",
  },
  {
    id: "chk-3",
    title: "Empty espresso puck drawer and purge water reservoir",
    type: "closing",
    category: "Sanitation",
    isCompleted: false,
  },
  {
    id: "chk-4",
    title: "Count register float and print end-of-day Z-report",
    type: "closing",
    category: "Cash Drawer",
    isCompleted: false,
  },
];

// ═══════════════════════════════════════════════════════════
// SAFETY LOTO & ECN MOCKS
// ═══════════════════════════════════════════════════════════

export const initialLOTORecords: LOTORecord[] = [
  {
    id: "loto-1",
    lockoutNumber: "LOTO-2026-014",
    machineCode: "VMC-5AX-01",
    machineName: "DMG MORI 5-Axis VMC",
    energySource: "Electrical 415V",
    reason: "Spindle High-Speed Bearing Inspection & Belt Retensioning",
    installedBy: "R. Gopal (Maintenance Lead)",
    installTimestamp: "2026-10-25 09:30",
    verificationPin: "7821",
    status: "active_locked",
    durationMinutes: 145,
  },
  {
    id: "loto-2",
    lockoutNumber: "LOTO-2026-013",
    machineCode: "WEDM-01",
    machineName: "Sodick Wire Cutting EDM",
    energySource: "Dielectric High-Voltage",
    reason: "Submerged Tank Seal Replacement",
    installedBy: "M. Faisal",
    installTimestamp: "2026-10-24 14:00",
    verificationPin: "4412",
    status: "released",
    releasedBy: "M. Faisal",
    releaseTimestamp: "2026-10-24 16:45",
    durationMinutes: 165,
  },
];

export const initialSafetyIncidents: SafetyIncident[] = [
  {
    id: "inc-01",
    incidentNumber: "INC-2026-003",
    type: "near_miss",
    severity: "medium",
    location: "Swiss Turning Bay Line 2",
    description: "4.5mm titanium bar vibrated excessively during high-RPM feed before bar feeder safety latch engaged.",
    reportedBy: "K. Anand",
    reportedAt: "2026-10-23 11:20",
    status: "investigating",
    correctiveAction: "Guide bushing collet tension re-calibrated; operator safety briefing conducted.",
  },
];

export const initialECNRecords: ECNRecord[] = [
  {
    id: "ecn-01",
    ecnNumber: "ECN-2026-042",
    partNumber: "CRN-MESH-TI-94",
    title: "Anterior Perimeter Screw Flange Chamfer Revision",
    category: "Design Refinement",
    priority: "high",
    currentRevision: "Rev D",
    newRevision: "Rev E",
    reasonForChange: "Neurosurgeon requested 0.3mm bevel on anterior contours to avoid dura mater contact.",
    author: "Bio-Design Team (Dr. S. Nair)",
    status: "approved",
    createdAt: "2026-10-21",
    effectiveDate: "2026-10-28",
  },
  {
    id: "ecn-02",
    ecnNumber: "ECN-2026-043",
    partNumber: "SCR-CORT-3524",
    title: "Thread Whirling Lead Pitch Micro-Tolerance Tightening",
    category: "Tolerance Revision",
    priority: "normal",
    currentRevision: "Rev B",
    newRevision: "Rev C",
    reasonForChange: "Aligning thread self-tapping angle with ASTM F543 pull-out strength standard.",
    author: "Machining Quality Lead",
    status: "review",
    createdAt: "2026-10-24",
  },
];
