import { desk, type ManualSection } from "@/lib/manual";

export const MANUAL_FLOOR: ManualSection[] = [
  desk("tech-packs", "Tech packs", "Merchandising → Tech packs", "Measurements, construction, and packing for a style.", [
    "Open Merchandising → Tech packs → New tech pack. Pick style and season.",
    "Enter fit, stitch, and packing notes. Approve when the pack is ready for production.",
  ]),
  desk("samples", "Samples", "Merchandising → Samples", "Proto, fit, size-set, and pre-production samples.", [
    "Open Merchandising → Samples → New sample. Pick style, sample type, quantity, need-by, and buyer.",
    "Move status requested → in-progress → approved or rejected.",
  ]),
  desk("costing", "Costing", "Merchandising → Costing", "Material, CMT or process, overhead, and suggested price.", [
    "Open Merchandising → Costing → New costing. Pick style.",
    "Enter material cost, process cost, overhead %, and margin. Save the suggested price. Approve when merchandising agrees.",
  ]),
  desk("prod-orders", "Production orders", "Production → Orders", "One order can make several products. Series PP/26-27/.", [
    "Open Production → Orders → New order. Pick family Clothing / Toys / General, work centre, and dates.",
    "Add product lines and quantity. Approve when the factory should start. MRP reads these orders.",
  ]),
  desk("routing", "Routing", "Production → Routing", "Process steps and standard minutes for any product.", [
    "Open Production → Routing → New step. Enter sequence, minutes, work centre, and family.",
    "Save as active. Work orders follow this route.",
  ]),
  desk("issues", "Material issue", "Production → Material issue", "Several materials issued together from the store to a work centre. Series ISS/26-27/.", [
    "Open Production → Material issue → New issue. Pick from-store and work centre.",
    "Add material lines. Post when issued. This register does not rewrite warehouse quantity by itself.",
  ]),
  desk("work-orders", "Work orders", "Production → Work orders", "A scheduled run that can cover several products. Series WO/26-27/.", [
    "Open Production → Work orders → New work order. Pick process Prepare / Make / Assemble / Pack and work centre.",
    "Add product lines and planned quantity. Post when the run is released.",
  ]),
  desk("batches", "Batches", "Production → Batches", "A lot that can carry several products through the factory. Series BAT/26-27/.", [
    "Open Production → Batches → New batch. Enter lot code and process.",
    "Add product lines. Mark done when the lot leaves that process.",
  ]),
  desk("output", "Output", "Production → Output", "Quantity completed at a work centre. Series OUT/26-27/.", [
    "Open Production → Output → New output. Pick work centre and process.",
    "Add product lines and completed quantity. Post the slip.",
  ]),
  desk("prod-packing", "Production packing", "Production → Packing", "Packed pieces or boxes. Series PAK/26-27/, separate from sales packing PK/26-27/.", [
    "Open Production → Packing → New pack slip. Pick Piece, Box, or Set.",
    "Add product lines and packed quantity. Post the slip.",
  ]),
  desk("rework", "Rework", "Production → Rework", "Products sent back to a work centre. Series RWK/26-27/.", [
    "Open Production → Rework → New rework. Pick reason and work centre.",
    "Add product lines. Mark done when the pieces are corrected.",
  ]),
  desk("scrap", "Scrap", "Production → Scrap", "Process loss and damaged quantity written off the floor. Series SCR/26-27/.", [
    "Open Production → Scrap → New scrap. Pick work centre and reason.",
    "Add item lines. Post the slip. Warehouse quantity still moves through adjustments if stock must change.",
  ]),
  desk("wip", "WIP", "Production → WIP", "Quantity waiting at a process.", [
    "Open Production → WIP → New WIP sheet. Pick process.",
    "Add product lines and balance. Close the sheet when the quantity moves on.",
  ]),
  desk("fg-receipts", "FG receipts", "Production → FG receipts", "Finished products accepted into the warehouse after QC. Series FG/26-27/.", [
    "Open Production → FG receipts → New FG receipt. Pick warehouse and QC Passed / Hold / Rejected.",
    "Add product lines. Post when accepted. Book warehouse quantity with GRN, bill, or adjustment as your process requires.",
  ]),
  desk("job-orders", "Job work orders", "Job work → Orders", "A process given to an outside worker. Series JW/26-27/.", [
    "Open Job work → Orders → New job order. Pick job-worker, process, rate, and expected-back date.",
    "Add product lines. Approve when the work is placed.",
  ]),
  desk("job-challans", "Job work challans", "Job work → Challans", "Material sent for job work. Series DC/26-27/. Not a supply until the return limit.", [
    "Open Job work → Challans → New challan. Pick job-worker, purpose, vehicle, e-way, and return-by date.",
    "Add item lines. Post when goods leave.",
  ]),
  desk("job-receipts", "Job work receipts", "Job work → Receipts", "Good, rework, and rejected quantity back from the job-worker. Series JR/26-27/.", [
    "Open Job work → Receipts → New job receipt. Pick job-worker and challan.",
    "Enter good, rework, and rejected quantity. Post when counted.",
  ]),
  desk("job-stock", "Material at job worker", "Job work → Material at worker", "Goods still lying with an outside worker against a challan.", [
    "Open Job work → Material at worker → New job balance. Pick job worker and challan.",
    "Add item lines still out. Close when the goods return.",
  ]),
  desk("itc04", "ITC-04", "Job work → ITC-04", "Goods sent, received, and still at the job-worker for the quarter.", [
    "Open Job work → ITC-04 → New ITC-04 row. Enter quarter, job-worker, sent, received, and balance.",
    "Mark filed when the return is prepared. Clothin does not file ITC-04 on GSTN from this desk.",
  ]),
  desk("inspections", "Inspections", "Quality → Inspections", "Incoming, in-process, final, and pre-dispatch checks. Series QC/26-27/.", [
    "Open Quality → Inspections → New inspection. Pick checkpoint and lot.",
    "Add product lines. Enter defects per 100 and grade. Mark hold, passed, or failed.",
  ]),
  desk("defects", "Defects", "Quality → Defects", "Defect codes used on the floor and at incoming QC.", [
    "Open Quality → Defects → New defect. Enter category Material / Process / Packing / Spec and severity.",
    "Save as active so inspections can name the defect.",
  ]),
  desk("ncr", "NCR", "Quality → NCR", "Non-conformance on incoming, process, customer, or job work. Series NCR/26-27/.", [
    "Open Quality → NCR → New NCR. Pick source, lot, and severity. Add product lines.",
    "Move open → contained → closed. Raise CAPA when action is needed.",
  ]),
  desk("capa", "CAPA", "Quality → CAPA", "Corrective and preventive action against an NCR. Series CAPA/26-27/.", [
    "Open Quality → CAPA → New CAPA. Enter NCR, owner, root cause, action, and due date.",
    "Approve and close when the action is done.",
  ]),
];
