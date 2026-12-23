import { desk, type ManualSection } from "@/lib/manual";

export const MANUAL_OPS: ManualSection[] = [
  desk("gate", "Gate entry", "Purchase → Gate entry", "Record inward at the gate, item by item. Each line has its own bin. Godown stays on the header.", [
    "Open Purchase → Gate entry → New gate entry. Pick supplier, vehicle, driver, and godown.",
    "Add every item on the vehicle. Picking an item suggests a bin: clothing A-01-CLO, toys A-02-TOY, fabric B-04-FAB, carton C-01-BOX. Change the bin if needed.",
    "Save. Status moves waiting → cleared or rejected. Gate entry does not rewrite warehouse quantity.",
  ]),
  desk("materials-in", "Material purchase", "Purchase → Material purchase", "Buy fabric, parts, packing, and toy material in boxes and pieces. Each line stores in its own bin.", [
    "Open Purchase → Material purchase → New material bill. Pick supplier and godown.",
    "Add lines for every material. Set bin on each line. Enter boxes and pieces where the bill uses both.",
    "Save as draft, then post when the bill is checked. This register does not replace the purchase bill for stock posting.",
  ]),
  desk("requisitions", "Requisitions", "Purchase → Requisitions", "Internal demand before a purchase order.", [
    "Open Purchase → Requisitions → New requisition. Enter need-by date, deliver-to warehouse, and requester.",
    "Add item lines. Save as draft, then approve when purchase should act.",
  ]),
  desk("rfq", "RFQ", "Purchase → RFQ", "Ask suppliers for rates against a style or material.", [
    "Open Purchase → RFQ → New RFQ. Pick vendor and valid-till date.",
    "Add lines with quantity and quoted rate. Approve the quote you will buy against.",
  ]),
  desk("landed-cost", "Landed cost", "Purchase → Landed cost", "Freight, duty, and handling loaded onto a purchase bill, item by item.", [
    "Open Purchase → Landed cost → New landed cost. Pick supplier and the purchase bill.",
    "Enter freight, duty, and handling. Add item lines. Post when the charges are final.",
  ]),
  desk("imports", "Import bills", "Purchase → Import bills", "Overseas purchase with bill of entry, port, currency, and duty.", [
    "Open Purchase → Import bills → New import bill. Enter supplier, bill of entry, port, and currency.",
    "Add item lines and duty. Post when the bill of entry is booked. This register does not rewrite warehouse quantity by itself.",
  ]),
  desk("purchase-orders", "Purchase orders", "Purchase → Orders", "Orders placed on mills and suppliers. Series PO/26-27/.", [
    "Open Purchase → Orders → New order. Pick supplier, place of supply, deliver-to warehouse, expected date, and terms.",
    "Add every item on the order. Save as draft, then post. Status can move to partial or received as GRN comes in.",
  ]),
  desk("grn", "GRN", "Purchase → GRN", "Goods receipt GRN/26-27/. A posted GRN adds warehouse stock. Bin on each line is the putaway record.", [
    "Open Purchase → GRN → New goods receipt. Pick supplier and warehouse.",
    "Add every received item. Set barcode, size, and bin on each line.",
    "Post when receiving is complete. Posted GRN lines are locked. Then confirm bins in Inventory → Putaway.",
  ]),
  desk("purchase-bills", "Purchase bills", "Purchase → Bills", "Supplier bills PB/26-27/. A posted bill increases stock and supplier balance.", [
    "Open Purchase → Bills → New purchase bill. Pick supplier, GSTIN, and place of supply.",
    "Add every item. Check GST: same state CGST+SGST, other state IGST.",
    "Save as draft while you check. Post when the bill is live. Then record payment from Finance → Payments.",
  ]),
  desk("purchase-returns", "Purchase returns", "Purchase → Returns", "Debit notes DN/26-27/ against inward supplies. A posted return reduces stock.", [
    "Open Purchase → Returns → New return. Pick supplier, original bill, warehouse, and reason.",
    "Add returned items. Post when goods go back.",
  ]),
  desk("stock", "Stock", "Inventory → Stock", "On-hand quantity and value by warehouse.", [
    "Open Inventory → Stock. Filter by warehouse or search an item.",
    "Quantity here moves only when a sales invoice, purchase bill, GRN, transfer, adjustment, sales return, or purchase return is posted.",
  ]),
  desk("bins", "Bins", "Inventory → Bins", "Rack locations inside a godown for clothing, toys, fabric, and mixed cartons.", [
    "Open Inventory → Bins → New bin. Enter bin code, warehouse, aisle, rack, what it holds, and box capacity.",
    "Save as active. Gate, GRN, putaway, pick lists, and bin stock pick these codes.",
  ]),
  desk("bin-stock", "Bin stock", "Inventory → Bin stock", "Quantity of each item sitting in each bin.", [
    "Open Inventory → Bin stock → New bin balance. Pick warehouse.",
    "Add item lines with the bin for each item. Save. This is a working count; it does not rewrite warehouse quantity.",
  ]),
  desk("transfers", "Transfers", "Inventory → Transfers", "Move stock between warehouses. Series TR/26-27/. A posted transfer changes quantity.", [
    "Open Inventory → Transfers → New transfer. Pick from and to warehouse, transporter, vehicle, and e-way if needed.",
    "Add items. Post to move quantity.",
  ]),
  desk("adjustments", "Adjustments", "Inventory → Adjustments", "Physical count, damage, expiry, or opening stock. Series AD/26-27/. A posted adjustment changes quantity.", [
    "Open Inventory → Adjustments → New adjustment. Pick warehouse, reason, and counted-by.",
    "Add items and the counted quantity. Post to apply. Leave AD/26-27/00012 unless you intend to change Oxford shirt quantity in Main Godown.",
  ]),
  desk("picks", "Pick lists", "Inventory → Pick lists", "Items picked from bins for a sales order or transfer.", [
    "Open Inventory → Pick lists → New pick list. Enter against which order, warehouse, and picker.",
    "Add item lines with bin. Mark picked when the floor is done. This does not post stock.",
  ]),
  desk("counts", "Cycle counts", "Inventory → Cycle counts", "Bin-wise physical count of several items.", [
    "Open Inventory → Cycle counts → New cycle count. Pick warehouse and counter.",
    "Add item lines with bin. Mark counted, then post the count sheet. Apply quantity differences with a stock adjustment.",
  ]),
  desk("putaway", "Putaway", "Inventory → Putaway", "Confirm each received GRN item into its bin.", [
    "Open Inventory → Putaway → New putaway. Enter the GRN and warehouse.",
    "Add lines with item and bin. Mark putaway when the goods are in the rack. Warehouse quantity already moved on the posted GRN.",
  ]),
  desk("lots", "Lot stock", "Inventory → Lot stock", "Batch or lot quantity of each item in a warehouse, with expiry.", [
    "Open Inventory → Lot stock → New lot. Enter lot code, warehouse, and expiry.",
    "Add item lines. Close the lot when it is finished. This register does not rewrite warehouse quantity.",
  ]),
  desk("reservations", "Reservations", "Inventory → Reservations", "Hold stock against a sales order until it is invoiced.", [
    "Open Inventory → Reservations → New reservation. Pick customer, sales order, and warehouse.",
    "Add item lines. Mark reserved. Release when the invoice is posted or the order is cancelled.",
  ]),
  desk("labels", "Barcode labels", "Inventory → Barcode labels", "Select active items and print barcode labels.", [
    "Open Inventory → Barcode labels. Tick the items to print.",
    "Use Print labels. The list hides on print and the label sheet shows.",
  ]),
  desk("quotations", "Quotations", "Sales → Quotations", "Offer to a customer before the sales order. Series QT/26-27/.", [
    "Open Sales → Quotations → New quotation. Pick customer, valid-till, and agent.",
    "Add item lines. Mark sent, then accepted or expired.",
  ]),
  desk("sales-orders", "Sales orders", "Sales → Orders", "Customer orders awaiting invoice. Series SO/26-27/.", [
    "Open Sales → Orders → New order. Pick customer, ship-from warehouse, delivery date, and terms.",
    "Add every item. Post the order. Hold stock with Inventory → Reservations if needed.",
  ]),
  desk("invoices", "Sales invoices", "Sales → Invoices", "Tax invoices SI/26-27/. A posted invoice reduces warehouse quantity and raises the customer balance.", [
    "Open Sales → Invoices → New sales invoice. Pick customer and place of supply.",
    "Add every item. Intra-state, party state 27, uses CGST + SGST. Other states use IGST.",
    "Save as draft while you check. Post when live. If the customer would go over the credit limit, Clothin refuses the posted invoice.",
  ]),
  desk("sales-packing", "Sales packing", "Sales → Packing", "Carton, size assortment, and weight before dispatch. Series PK/26-27/.", [
    "Open Sales → Packing → New packing list. Pick customer and sales order.",
    "Add items, cartons, and assortment. Post when packed. This does not move warehouse quantity.",
  ]),
  desk("dispatches", "Dispatch", "Sales → Dispatch", "Outward consignment with transporter, LR, vehicle, and e-way bill. Series DSP/26-27/.", [
    "Open Sales → Dispatch → New dispatch. Pick customer, invoice, transporter, LR, vehicle, and e-way.",
    "Add items. Post when the vehicle leaves. Record the e-way on GST → E-way bills if needed.",
  ]),
  desk("sales-returns", "Sales returns", "Sales → Returns", "Credit notes CN/26-27/. A posted return puts stock back and reduces customer balance.", [
    "Open Sales → Returns → New return. Pick customer, original invoice, warehouse, and reason.",
    "Add returned items. Post when goods come back.",
  ]),
  desk("challans", "Delivery challans", "Sales → Delivery challans", "Goods sent to a customer before the tax invoice. Series SCH/26-27/.", [
    "Open Sales → Delivery challans → New challan. Pick customer, sales order, transporter, vehicle, and e-way.",
    "Add items. Post when goods leave. Raise the tax invoice later.",
  ]),
  desk("debit-notes", "Debit notes", "Sales → Debit notes", "Rate difference or extra charges with GST. Series SDN/26-27/.", [
    "Open Sales → Debit notes → New debit note. Pick customer, original invoice, and reason.",
    "Add lines. Post when the extra charge is final.",
  ]),
];
