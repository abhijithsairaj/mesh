import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const payload = await request.json();

    // Validate required fields from Surge
    const {
      surge_order_id,
      order_type,
      surgeon_name,
      hospital,
      patient_ref,
      product_code,
      target_surgery_date,
    } = payload;

    if (!surge_order_id || !product_code) {
      return NextResponse.json(
        { error: "Missing required surge_order_id or product_code" },
        { status: 400 }
      );
    }

    // Generate internal Mesh identifiers
    const meshWorkOrderNumber = "WO-" + Math.floor(1000 + Math.random() * 9000);
    const runcardId = "RC-2026-" + Math.floor(100 + Math.random() * 900);

    return NextResponse.json(
      {
        success: true,
        message: "Case ingested into Mesh MES successfully",
        surge_order_id,
        mesh_work_order_id: meshWorkOrderNumber,
        runcard_id: runcardId,
        initial_stage: "DESIGN_REVIEW",
        target_surgery_date,
        hospital,
        ingested_at: new Date().toISOString(),
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to process case ingestion", details: String(error) },
      { status: 500 }
    );
  }
}
