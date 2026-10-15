# MESH: Enterprise Manufacturing & Operations Platform

> **Version: 0.09 (Pre-Release Alpha)**  
> **Facility: Jayon Surgical Systems — Unit 1 (Implants, Machine Fleet & Cleanroom)**  
> **Regulatory Standard: ISO 13485:2016 / 21 CFR Part 820 / CDSCO Medical Devices**

---

## 1. Overview & Decoupled Architecture

**Mesh** is an independent, standalone enterprise Manufacturing Execution System (MES), Quality Management System (QMS), and Supply Chain platform engineered for precision medical device and surgical implant manufacturing.

Mesh is **fully decoupled** from the commercial customer/order portal (**Surge**), operating with its own independent repository, backend, and database. Inter-system communication occurs strictly via asynchronous REST and Webhook contracts.

---

## 2. Machine Fleet & Production Lines

Mesh tracks real-time machine telemetry, refractometer coolant concentration (Brix %), EDM dielectric water resistivity, and operator runcards across both manual toolroom craftsmanship and automated multi-axis lines:

* **Manual & Toolroom Line**:
  * Conventional Lathes (Roughing & Facing)
  * Geedee Weiler Lathes (Precision Toolroom Turning)
  * 3-Axis DRO Knee Mills (Bridgeport Milling)
  * Surface & Cylindrical Grinding Machines (Chevalier Grinders)
* **CNC & Advanced Machining Fleet**:
  * **Sliding Headstock Swiss-Type CNC** (Star SR-20R for bone screws, pins, and pegs)
  * **CNC Turning Centers** (Doosan Lynx 2100)
  * **Vertical Machining Centers (VMC)** (DMG Mori 5-Axis high-precision milling)
  * **Submerged Wire Cutting EDM** (Sodick Wire EDM for delicate contour slicing)
  * **Die Sinking Sparking EDM** (Makino Sinker EDM for internal Torx/Hex sockets)
  * **Fiber Laser Marking** (Keyence Fiber Laser direct-part UDI marking)

---

## 3. End-to-End Operational Pipeline

1. **Case & Work Order Intake**: Ingests custom Patient-Specific Implants (PSI) and standard catalog batches.
2. **Bio-Design Review (`/engineering/design`)**: 3D CAD (.STL/.STEP) model viewer, clinical note review, and dual-key design freeze.
3. **CAM & Machine Setup (`/engineering/cam`)**: G-code releases, CNC zero datums (G54/G55), setup sheets, and ECN logs.
4. **Raw Material Store (`/store/raw-materials`)**: Titanium Gr 23 ELI, PEEK-OPTIMA, SS 316LVM lots, Mill Test Certificate (MTC) PDF vault, and GRN quarantine.
5. **Tools & Accessories Crib (`/store/tooling`)**: Bone screw whirling rings, micro end mills, EDM brass wire, and gauge calibration lockouts.
6. **Supervisor Dispatch (`/supervisor`)**: Dynamic shift rostering, operator competency matrix, and pre-run line clearance checks.
7. **Machine Production Kiosk (`/production`)**: Touchscreen terminal for machine operators with cycle timers and coolant logging.
8. **Deburring Bench (`/operations/deburring`)**: 20x stereo microscope checklists, edge radiusing, and support removal.
9. **Cleaning & Passivation (`/operations/cleaning`)**: Ultrasonic alkaline degreasing, DI cascade water rinse, and ASTM F86 nitric/citric acid passivation baths.
10. **Buffing & Surface Finishing (`/operations/buffing`)**: Surface roughness $R_a$ profilometer logging, mirror polishing, and Type II titanium anodizing color coding.
11. **Laser Marking & UDI (`/operations/laser-marking`)**: Non-damaging thermal laser annealing of GS1 2D DataMatrix barcodes, serial numbers, and camera verification grading (Grade A).
12. **Quality Control (`/quality/qc`)**: First Article Inspection (FAI), calibrated instrument tracking, and real-time tolerance pass/fail evaluation.
13. **Non-Conformance Reports (`/quality/ncr`)**: Defect categorization, scrap costing, quarantine routing, and CAPA corrective actions.
14. **QA eDHR Batch Release (`/quality/qa`)**: Electronic Device History Record consolidating the full genealogy into an ISO 13485 compliant digital release dossier.
15. **Cleanroom Packaging (`/packaging`)**: ISO Class 7 double-Tyvek pouch sealing validation and thermal ZPL label printing.
16. **Dispatch & Delivery (`/dispatch`)**: Hospital courier tracking, Proof of Delivery (POD) confirmation, and decoupled status webhooks.

---

## 4. Getting Started

### Prerequisites
* Node.js v20+ (tested on Node v24.18.0)
* npm v10+

### Installation & Development
```bash
# Install dependencies
npm install

# Run the local development server on port 3001
npm run dev

# Build for production verification
npm run build

# Start production server
npm start
```

Visit [http://localhost:3001](http://localhost:3001) in your browser.
