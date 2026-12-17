import { TerminalOperator, RunOfShowCue, RosterEntry, VendorRoutingRecord, BudgetLine, TechPack, CMTStage, CostingEntry, CreatorRequest, SampleRequest } from "@/types/mesh-terminal";

export const initialOperators: TerminalOperator[] = [
  {
    id: "op-1",
    badgeId: "EMP-001",
    name: "Arun Nair",
    pin: "1234",
    role: "operator",
    boundMachines: ["VMC-5AX-01", "LATHE-GD02"],
    activeArchetypes: ["manufacturing", "services", "healthcare", "events", "apparel", "hospitality"],
  },
  {
    id: "op-2",
    badgeId: "OP-001",
    name: "K. Anand",
    pin: "0000",
    role: "operator",
    boundMachines: ["SWISS-01"],
    activeArchetypes: ["manufacturing", "services"],
  },
  {
    id: "op-3",
    badgeId: "SUP-001",
    name: "M. Faisal (Lead)",
    pin: "9999",
    role: "supervisor",
    boundMachines: ["WEDM-01", "SEDM-01"],
    activeArchetypes: ["manufacturing", "services", "healthcare", "events", "apparel", "hospitality"],
  },
  {
    id: "op-4",
    badgeId: "ADM-001",
    name: "Director Swaminathan",
    pin: "1111",
    role: "admin",
    activeArchetypes: ["manufacturing", "services", "healthcare", "events", "apparel", "hospitality"],
  },
];

// ═══════════════════════════════════════════════════════════
// EVENTS POD MOCKS
// ═══════════════════════════════════════════════════════════

export const initialRunOfShowCues: RunOfShowCue[] = [
  {
    id: "cue-01",
    cueNumber: 1,
    totalCues: 8,
    title: "Doors Open & Ambient Walk-in Lighting",
    description: "House audio playlist A, stage wash at 40%, projection logo loop.",
    scheduledAt: "08:30 AM",
    durationMinutes: 30,
    ownerRole: "Lighting",
    status: "done",
  },
  {
    id: "cue-02",
    cueNumber: 2,
    totalCues: 8,
    title: "Keynote Intro Video & Countdown",
    description: "Roll 90s countdown bumper, kill house audio, video wall takeover.",
    scheduledAt: "09:00 AM",
    durationMinutes: 3,
    ownerRole: "Broadcast",
    status: "done",
  },
  {
    id: "cue-03",
    cueNumber: 3,
    totalCues: 8,
    title: "Opening Keynote: CEO Presentation",
    description: "Keynote presenter mic live, confidence monitor sync, main deck advance.",
    scheduledAt: "09:03 AM",
    durationMinutes: 45,
    ownerRole: "Keynote",
    status: "live",
    notes: "Presenter running 2 minutes ahead of schedule.",
  },
  {
    id: "cue-04",
    cueNumber: 4,
    totalCues: 8,
    title: "Surgical Tech Live Demonstration",
    description: "Camera 2 overhead macro shot on Ti cranial mesh implant bench.",
    scheduledAt: "09:50 AM",
    durationMinutes: 20,
    ownerRole: "Audio",
    status: "pending",
  },
  {
    id: "cue-05",
    cueNumber: 5,
    totalCues: 8,
    title: "Q&A Panel Discussion",
    description: "Wireless handheld mics 3, 4, 5 unmuted. Panel chair cue.",
    scheduledAt: "10:15 AM",
    durationMinutes: 30,
    ownerRole: "Stage Lead",
    status: "pending",
  },
];

export const initialRosterEntries: RosterEntry[] = [
  {
    id: "ros-1",
    name: "Vikram Rathore",
    role: "Front-of-House Lead",
    badgeId: "EVT-8801",
    status: "on_site",
    checkInTimestamp: "07:45 AM",
    geoStamp: "Main Auditorium Gate A (12.9716, 77.5946)",
  },
  {
    id: "ros-2",
    name: "Pooja Sundaram",
    role: "Audio Systems Engineer",
    badgeId: "EVT-8802",
    status: "on_site",
    checkInTimestamp: "07:50 AM",
    geoStamp: "Sound Control Riser FOH (12.9718, 77.5948)",
  },
  {
    id: "ros-3",
    name: "Karan Mehta",
    role: "Stage Operations & Rigging",
    badgeId: "EVT-8803",
    status: "pending",
  },
];

export const initialVendorRouting: VendorRoutingRecord[] = [
  {
    id: "vr-1",
    vendorName: "Apex Sound & Lighting Rentals",
    itemCategory: "AV Equipment",
    deliveryWindow: "06:00 – 07:30 AM",
    dockNumber: "Loading Bay Dock 2",
    status: "completed",
    contactPhone: "+91 98450 11200",
  },
  {
    id: "vr-2",
    vendorName: "Gourmet Hospitality & Catering",
    itemCategory: "Catering",
    deliveryWindow: "10:30 – 11:15 AM",
    dockNumber: "Service Ramp East",
    status: "en_route",
    contactPhone: "+91 98860 44321",
  },
];

export const initialBudgetLines: BudgetLine[] = [
  {
    id: "bgt-1",
    category: "Production",
    description: "Main Stage LED Wall & Multi-Cam Broadcast Rig",
    plannedAmount: 185000,
    actualAmount: 180000,
    currency: "INR",
    status: "on_target",
  },
  {
    id: "bgt-2",
    category: "Venue & Power",
    description: "Exhibition Hall Diesel Backup Generator & 3-Phase Tie-in",
    plannedAmount: 45000,
    actualAmount: 52000,
    currency: "INR",
    status: "over",
  },
  {
    id: "bgt-3",
    category: "Staffing",
    description: "Stage Hands, Riggers & Audio Engineers Day Rate",
    plannedAmount: 60000,
    actualAmount: 58000,
    currency: "INR",
    status: "on_target",
  },
];

// ═══════════════════════════════════════════════════════════
// APPAREL POD MOCKS
// ═══════════════════════════════════════════════════════════

export const initialTechPacks: TechPack[] = [
  {
    id: "tp-01",
    styleId: "AP-JKT-004",
    name: "Technical Cleanroom Bomber Jacket",
    season: "FW-2026",
    revision: "Rev 2.1",
    status: "approved",
    sizeRunSpec: [
      { size: "S", chestCm: 104, waistCm: 96, lengthCm: 68, toleranceCm: 1.0 },
      { size: "M", chestCm: 108, waistCm: 100, lengthCm: 70, toleranceCm: 1.0 },
      { size: "L", chestCm: 114, waistCm: 106, lengthCm: 72, toleranceCm: 1.2 },
      { size: "XL", chestCm: 120, waistCm: 112, lengthCm: 74, toleranceCm: 1.2 },
    ],
    fabricDetails: {
      primaryFabric: "Antistatic Conductive Polyester Membrane (ISO 14644)",
      gsm: 180,
      composition: "98% Polyester / 2% Carbon Fiber Grid",
      colorway: "Cleanroom White / Navy Trim",
    },
    updatedAt: "2026-10-22",
  },
  {
    id: "tp-02",
    styleId: "AP-SCR-009",
    name: "Ergonomic Surgeon Surgical Scrubs",
    season: "SS-2027",
    revision: "Rev 1.0",
    status: "in_review",
    sizeRunSpec: [
      { size: "S", chestCm: 100, waistCm: 84, lengthCm: 72, toleranceCm: 1.0 },
      { size: "M", chestCm: 106, waistCm: 90, lengthCm: 74, toleranceCm: 1.0 },
      { size: "L", chestCm: 112, waistCm: 96, lengthCm: 76, toleranceCm: 1.0 },
    ],
    fabricDetails: {
      primaryFabric: "Antimicrobial 4-Way Stretch Poly-Spandex",
      gsm: 210,
      composition: "72% Poly / 21% Rayon / 7% Spandex",
      colorway: "Deep Teal",
    },
    updatedAt: "2026-10-24",
  },
];

export const initialCMTStages: CMTStage[] = [
  {
    id: "cmt-1",
    techPackStyleId: "AP-JKT-004",
    batchLot: "LOT-CMT-9921",
    stage: "cut",
    targetUnits: 150,
    completedUnits: 150,
    scrapUnits: 2,
    status: "completed",
    operatorName: "R. Dhanraj",
    startedAt: "2026-10-20 08:00",
    completedAt: "2026-10-20 16:30",
  },
  {
    id: "cmt-2",
    techPackStyleId: "AP-JKT-004",
    batchLot: "LOT-CMT-9921",
    stage: "make",
    targetUnits: 150,
    completedUnits: 110,
    scrapUnits: 1,
    status: "in_progress",
    operatorName: "Meera Bai",
    startedAt: "2026-10-21 08:30",
  },
  {
    id: "cmt-3",
    techPackStyleId: "AP-JKT-004",
    batchLot: "LOT-CMT-9921",
    stage: "finish",
    targetUnits: 150,
    completedUnits: 0,
    scrapUnits: 0,
    status: "queued",
    operatorName: "Pending Line Allocation",
    startedAt: "2026-10-26 (Estimated)",
  },
];

export const initialCostingEntries: CostingEntry[] = [
  {
    id: "cost-ap-1",
    sheetId: "BOM-JKT-004",
    styleId: "AP-JKT-004",
    styleName: "Technical Cleanroom Bomber Jacket",
    materialCost: 650,
    laborCost: 320,
    overheadCost: 110,
    subtotal: 1080,
    marginPercent: 45,
    wholesalePrice: 1960,
    retailPrice: 3499,
    currency: "INR",
  },
];

export const initialCreatorRequests: CreatorRequest[] = [
  {
    id: "cr-01",
    creatorName: "Studio Kuro Textile Lab",
    handle: "@kuro_lab",
    conceptTitle: "Seamless Laser-Bonded Trauma Gown",
    submissionDate: "2026-10-18",
    status: "under_review",
    feedback: "High fluid resistance sample requested for autoclave steam validation.",
    targetCollection: "Surgical Ergonomics 2027",
  },
];

export const initialSampleRequests: SampleRequest[] = [
  {
    id: "smp-01",
    styleId: "AP-JKT-004",
    sampleType: "fit",
    status: "approved",
    requestedDate: "2026-10-08",
    dueDate: "2026-10-22",
    evaluatorNotes: "Armpit gusset approved; zipper guard verified under sterile glove test.",
  },
  {
    id: "smp-02",
    styleId: "AP-SCR-009",
    sampleType: "proto",
    status: "in_progress",
    requestedDate: "2026-10-20",
    dueDate: "2026-11-03",
    evaluatorNotes: "Testing antimicrobial wash endurance at 60°C wash cycle.",
  },
];

// ═══════════════════════════════════════════════════════════
// HOSPITALITY POD MOCKS
// ═══════════════════════════════════════════════════════════

