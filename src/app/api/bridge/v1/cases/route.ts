import { NextResponse } from "next/server";
import { randomBytes } from "crypto";

// Authorized shared secret for Surge -> Mesh asynchronous bridge
const EXPECTED_SECRET = process.env.MESH_BRIDGE_SECRET || "mesh-surge-bridge-demo-key-2026";

export interface IngestedCase {
  surge_order_id: string;
  mesh_work_order_id: string;
  runcard_id: string;
  initial_stage: string;
  target_surgery_date: string;
  hospital: string;
  surgeon_name: string;
  product_code: string;
  patient_ref?: string;
  ingested_at: string;
}

// In-memory persistent registry for server session
const globalCasesRegistry: IngestedCase[] = [
  {
    surge_order_id: "SURGE-REQ-9840",
    mesh_work_order_id: "WO-9981A",
    runcard_id: "RC-2026-001",
    initial_stage: "DESIGN_REVIEW",
    target_surgery_date: "2026-10-22",
    hospital: "AIIMS Neuro Center, New Delhi",
    surgeon_name: "Dr. Anita (Neuro Surgery)",
    product_code: "PSI-CM-TI-01",
    patient_ref: "Anita M.",
    ingested_at: "2026-10-15T07:30:00.000Z",
  },
  {
    surge_order_id: "SURGE-ORD-5091",
    mesh_work_order_id: "WO-9982B",
    runcard_id: "RC-2026-002",
    initial_stage: "CAM_PROGRAMMING",
    target_surgery_date: "2026-10-25",
    hospital: "Apollo Hospitals, Chennai",
    surgeon_name: "Dr. Smith",
    product_code: "CERV-PEEK-12",
    patient_ref: "Karthik R.",
    ingested_at: "2026-10-15T08:15:00.000Z",
  },
];

function generateSecureWorkOrderNumber(): string {
  const hex = randomBytes(3).toString("hex").toUpperCase();
  return `WO-${hex}`;
}

function generateSecureRuncardId(): string {
  const hex = randomBytes(2).toString("hex").toUpperCase();
  return `RC-2026-${hex}`;
}

export async function GET() {
  return NextResponse.json({
    success: true,
    total: globalCasesRegistry.length,
    cases: globalCasesRegistry,
  });
}

export async function POST(request: Request) {
  try {
    // 1. Authentication / Authorization Check
    const authHeader = request.headers.get("authorization");
    const customKeyHeader = request.headers.get("x-mesh-bridge-key");
    const bearerToken = authHeader?.startsWith("Bearer ") ? authHeader.substring(7) : null;
    const providedKey = bearerToken || customKeyHeader;

    if (!providedKey || providedKey !== EXPECTED_SECRET) {
      return NextResponse.json(
        { error: "Unauthorized: Invalid or missing Mesh Bridge authentication key" },
        { status: 401 }
      );
    }

    // 2. Payload Validation & Sanitization
    let payload: any;
    try {
      payload = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
    }

    const {
      surge_order_id,
      order_type,
      surgeon_name,
      hospital,
      patient_ref,
      product_code,
      target_surgery_date,
    } = payload || {};

    if (!surge_order_id || typeof surge_order_id !== "string" || surge_order_id.length > 100) {
      return NextResponse.json(
        { error: "Missing or invalid surge_order_id (must be string <= 100 chars)" },
        { status: 400 }
      );
    }

    if (!product_code || typeof product_code !== "string" || product_code.length > 50) {
      return NextResponse.json(
        { error: "Missing or invalid product_code (must be string <= 50 chars)" },
        { status: 400 }
      );
    }

    // Sanitize optional fields
    const sanitizedHospital = typeof hospital === "string" ? hospital.slice(0, 150) : "General Orthopedics";
    const sanitizedSurgeon = typeof surgeon_name === "string" ? surgeon_name.slice(0, 100) : "Lead Surgeon";
    const sanitizedSurgeryDate =
      typeof target_surgery_date === "string" ? target_surgery_date.slice(0, 30) : new Date().toISOString().slice(0, 10);
    const sanitizedPatientRef = typeof patient_ref === "string" ? patient_ref.slice(0, 100) : undefined;

    // 3. Cryptographically Secure Identifier Generation
    const meshWorkOrderNumber = generateSecureWorkOrderNumber();
    const runcardId = generateSecureRuncardId();

    const newCase: IngestedCase = {
      surge_order_id,
      mesh_work_order_id: meshWorkOrderNumber,
      runcard_id: runcardId,
      initial_stage: "DESIGN_REVIEW",
      target_surgery_date: sanitizedSurgeryDate,
      hospital: sanitizedHospital,
      surgeon_name: sanitizedSurgeon,
      product_code,
      patient_ref: sanitizedPatientRef,
      ingested_at: new Date().toISOString(),
    };

    globalCasesRegistry.unshift(newCase);

    return NextResponse.json(
      {
        success: true,
        message: "Case ingested into Mesh MES successfully",
        ...newCase,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[Mesh Bridge Error] Ingestion failed:", error);
    return NextResponse.json(
      { error: "Failed to process case ingestion due to internal server error" },
      { status: 500 }
    );
  }
}
