// Initial mock data for MeshStore: Item requests & Machine faults
import { ItemRequest, MachineFault } from "@/types/mesh-terminal";

export const initialItemRequests: ItemRequest[] = [
  {
    id: "req-101",
    category: "tool",
    itemName: "Thread Whirling Insert (M2.0 x 0.4)",
    quantity: 2,
    unit: "inserts",
    runcardId: "RC-2026-005",
    stationCode: "STAR-SWISS-01",
    requestedBy: "K. Anand",
    urgency: "urgent",
    status: "in_pull",
    requestedAt: "2026-11-07 09:30",
    notes: "Flank wear detected on cortical screw batch",
  },
  {
    id: "req-102",
    category: "material",
    itemName: "Titanium Ti-6Al-4V ELI Dia 16mm x 3000mm",
    quantity: 1,
    unit: "bars",
    runcardId: "RC-2026-001",
    stationCode: "LATHE-02",
    requestedBy: "S. Murugan",
    urgency: "routine",
    status: "fulfilled",
    requestedAt: "2026-11-07 08:15",
    fulfilledAt: "2026-11-07 08:45",
  },
];

export const initialMachineFaults: MachineFault[] = [
  {
    id: "flt-501",
    machineId: "m-05",
    machineCode: "DOOSAN-CNC-01",
    category: "coolant",
    severity: "minor_warning",
    description: "Coolant level sensor low alarm; top-up required before next roughing pass.",
    flaggedBy: "Arun Nair",
    timestamp: "2026-11-07 10:15",
    haltTriggered: false,
    status: "open",
  },
];
