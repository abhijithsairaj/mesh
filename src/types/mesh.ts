// MESH Enterprise Domain Types & Data Contracts

export type UserRole =
  | "admin"
  | "designer"
  | "programmer"
  | "store_keeper"
  | "supervisor"
  | "operator"
  | "deburrer"
  | "cleaner"
  | "buffer"
  | "laser_operator"
  | "qc_inspector"
  | "qa_manager"
  | "packer"
  | "dispatcher"
  | "accountant"
  | "hr_manager";

export type MachineCategory =
  | "manual_lathe"
  | "geedee_lathe"
  | "dro_milling"
  | "grinding"
  | "sliding_headstock_cnc"
  | "cnc_turning"
  | "vmc"
  | "wire_cutting_edm"
  | "sparking_edm"
  | "laser_marking";

export interface Machine {
  id: string;
  name: string;
  code: string;
  category: MachineCategory;
  bayLocation: string;
  status: "idle" | "running" | "setup" | "maintenance" | "offline";
  currentOperator?: string;
  activeRuncardId?: string;
  lastCoolantRefractometerBrix?: number;
  lastDielectricResistivityMOhm?: number;
  lastCalibrationDate?: string;
  nextCalibrationDue?: string;
}

export type MaterialGrade =
  | "Titanium Ti-6Al-4V ELI (Gr 23)"
  | "Titanium Gr 5 (Ti-6Al-4V)"
  | "PEEK-OPTIMA Medical"
  | "Stainless Steel 316LVM"
  | "Cobalt-Chromium-Molybdenum (CoCrMo)"
  | "Medical Grade Silicone";

export type MaterialLotStatus = "quarantine" | "active" | "exhausted" | "rejected";

export interface RawMaterialLot {
  id: string;
  lotNumber: string;
  materialName: string;
  materialType?: string;
  grade?: MaterialGrade;
  shape?: "round_bar" | "square_bar" | "sheet" | "powder";
  dimensions: string; // e.g. "Dia 16mm x 3000mm"
  supplier: string;
  heatNumber: string;
  mtcDocUrl?: string; // Mill Test Certificate URL
  millCountry?: string;
  composition?: Record<string, number>;
  tensileStrengthMpa?: number;
  yieldStrengthMpa?: number;
  elongationPercent?: number;
  qtyReceived: number;
  qtyRemaining: number;
  unit: "bars" | "kg" | "meters";
  storageBin: string;
  status: MaterialLotStatus;
  receivedDate: string;
  qcApprovedBy?: string;
}

export type ToolCategory =
  | "end_mill"
  | "drill"
  | "thread_whirling_insert"
  | "turning_insert"
  | "grooving_insert"
  | "edm_wire_spool"
  | "sinker_electrode"
  | "measuring_gauge"
  | "fixture_jig";

export interface ToolItem {
  id: string;
  toolCode: string;
  name: string;
  category: ToolCategory;
  spec: string; // e.g. "4-Flute Solid Carbide Dia 3.0mm DLC Coated"
  qtyInStock: number;
  qtyInUse: number;
  parLevel: number;
  cabinetLocation: string;
  lifeCycleUsageHours?: number;
  maxLifeHours?: number;
  calibrationDue?: string; // For gauges and micrometers
  isCalibrated?: boolean;
}

export type RuncardStage =
  | "order_intake"
  | "design_review"
  | "cam_programming"
  | "store_issuance"
  | "supervisor_dispatch"
  | "machining_production"
  | "in_process_qc"
  | "deburring"
  | "cleaning_passivation"
  | "ultrasonic_cleaning"
  | "buffing_finishing"
  | "buffing_polishing"
  | "laser_marking"
  | "final_qc"
  | "qa_dhr_release"
  | "qa_edhr_release"
  | "cleanroom_packing"
  | "dispatch_delivery";

export interface RuncardStep {
  id: string;
  stage: RuncardStage;
  stepName: string;
  assignedStation?: string; // Machine code or station name
  assignedOperator?: string;
  status: "pending" | "in_progress" | "completed" | "flagged";
  startedAt?: string;
  completedAt?: string;
  notes?: string;
  parametersLogged?: Record<string, string | number>;
}

export interface Runcard {
  id: string;
  workOrderNumber: string;
  surgeOrderId?: string;
  orderType: "PSI_CUSTOM" | "STANDARD_BATCH";
  productName: string;
  productCode: string;
  patientInitials?: string;
  hospitalName?: string;
  batchQty: number;
  targetQty?: number;
  completedQty: number;
  scrapQty: number;
  cycleTimeMinutes?: number;
  currentStage: RuncardStage;
  priority: "emergency" | "high" | "normal";
  materialLotId: string;
  materialLotNumber: string;
  assignedMachineId?: string;
  cadFileUrl?: string;
  camProgramCode?: string;
  gCodeFileUrl?: string;
  steps: RuncardStep[];
  ncrCount: number;
  createdAt: string;
  targetCompletionDate: string;
  dueDate?: string;
  status?: string;
}

export type RunCard = Runcard;

export interface InspectionLog {
  id: string;
  runcardId: string;
  stepName: string;
  dimensionName: string;
  targetNominal: number;
  upperTolerance: number;
  lowerTolerance: number;
  actualMeasured: number;
  instrumentUsed: string; // e.g. "Mitutoyo Digimatic Micrometer 0-25mm (CAL-004)"
  isPass: boolean;
  inspectorName: string;
  recordedAt: string;
}

export interface NCRRecord {
  id: string;
  ncrNumber: string;
  runcardId: string;
  productName: string;
  stageDetected: RuncardStage;
  defectCategory: "dimensional" | "burr" | "scratch" | "porosity" | "thread_defect" | "foreign_matter";
  description: string;
  affectedQty: number;
  quantityAffected?: number;
  disposition: "quarantine" | "rework" | "scrap" | "concession";
  status?: "open" | "under_review" | "closed" | string;
  inspectorName: string;
  createdAt: string;
  resolvedAt?: string;
  correctiveAction?: string;
}

export interface CleaningBatch {
  id: string;
  batchCode: string;
  cleaningType: "ultrasonic_degrease" | "citric_passivation" | "nitric_passivation" | "di_water_cascade";
  submersionMinutes: number;
  bathTemperatureC: number;
  waterConductivityMicroSiemens: number;
  chemicalConcentrationPct: number;
  operatorName: string;
  runcardIds: string[];
  status: "queued" | "in_bath" | "completed";
  startedAt: string;
  completedAt?: string;
}

export interface LaserMarkingLog {
  id: string;
  runcardId: string;
  udiCode: string; // GS1 DataMatrix payload
  lotNumber: string;
  serialNumber: string;
  laserPowerPct: number;
  laserFrequencyKhz: number;
  markDepthMicrons: number;
  verificationGrade: "A" | "B" | "C" | "F";
  operatorName: string;
  timestamp: string;
}

// ═══════════════════════════════════════════════════════════
// NEW MEDICAL MANUFACTURING MODULES:
// Maintenance, Job Costing, Cleanroom Environment, Accounting, Timesheets, Competency
// ═══════════════════════════════════════════════════════════

export interface MaintenanceTask {
  id: string;
  machineId: string;
  machineCode: string;
  taskName: string;
  category: "spindle" | "hydraulic" | "coolant" | "edm_dielectric" | "optical_laser" | "lubrication" | "pneumatic";
  frequencyDays: number;
  lastServicedDate: string;
  nextDueDate: string;
  status: "due" | "upcoming" | "completed" | "overdue";
  technician: string;
  notes: string;
  sparesUsed?: string[];
}

export interface SparePart {
  id: string;
  partCode: string;
  name: string;
  machineApplicable: string;
  stockQty: number;
  minReorderQty: number;
  unitCostINR: number;
  storageBin: string;
}

export interface JobCostingRecord {
  id: string;
  runcardId: string;
  workOrderNumber: string;
  productName: string;
  batchQty: number;
  rawMaterialCostINR: number;
  machineRunCostINR: number;
  finishingCostINR: number;
  packagingCostINR: number;
  scrapOverheadCostINR: number;
  totalManufacturingCostINR: number;
  costPerUnitINR: number;
  targetSalesPriceINR: number;
  grossMarginPercent: number;
  status: "estimated" | "actual_closed";
}

export interface CleanroomEnvLog {
  id: string;
  timestamp: string;
  zone: string;
  tempCelsius: number;
  humidityPercent: number;
  particles05MicronPerM3: number; // Spec < 352,000 for ISO Class 7
  particles50MicronPerM3: number; // Spec < 2,930
  pressureDifferentialPa: number; // Spec >= 15 Pa
  isCompliant: boolean;
  recordedBy: string;
}

export interface AccountingExport {
  id: string;
  exportDate: string;
  exportType: "sales_invoices" | "material_consumption" | "scrap_journal";
  targetSystem: "Tally Prime XML" | "Zoho Books API";
  referenceBatch: string;
  itemCount: number;
  totalAmountINR: number;
  hsnCode: string; // e.g. HSN 9021 for orthopedic implants
  status: "ready" | "synced" | "draft";
}

export interface OperatorTimeRecord {
  id: string;
  operatorName: string;
  badgeId: string;
  stationCode: string;
  runcardId: string;
  clockIn: string;
  clockOut?: string;
  setupHours: number;
  runHours: number;
  idleHours: number;
  totalHours: number;
  activityType: "setup" | "run" | "inspection" | "maintenance_cleaning";
}

export interface Qualification {
  skill: string;
  certifiedDate: string;
  expiryDate: string;
  status: "certified" | "expiring_soon" | "expired";
}

export interface MandatoryTrainingAck {
  id: string;
  documentRef: string;
  title: string;
  triggeredAt: string;
  acknowledged: boolean;
  acknowledgedAt?: string;
}

export interface EmployeeCompetency {
  id: string;
  badgeId: string;
  name: string;
  department: string;
  role: string;
  qualifications: Qualification[];
  pendingTrainings?: MandatoryTrainingAck[];
}
