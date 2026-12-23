import { desk, type ManualSection } from "@/lib/manual";

export const MANUAL_MASTERS: ManualSection[] = [
  desk("parties", "Parties", "Masters → Parties", "Customers, suppliers, or both. GSTIN, address, state, and credit limit live here.", [
    "Open Masters → Parties → New party. Enter name, type, GSTIN, address, and state.",
    "Use Fetch GST to fill name, address, and state from the house GST register when that GSTIN is already known. It does not call the live GST portal.",
    "Set credit limit. Limit 0 means no check. A posted sales invoice cannot push the party over the limit.",
    "Save. Open the party later for the ledger and outstanding.",
  ]),
  desk("items", "Items", "Masters → Items", "Clothing and toys. Each item has code, SKU, barcode, HSN, GST, MRP, prices, aliases, line, stream, and pieces per box.", [
    "Open Masters → Items → New item. Fill identity, tax, prices, and reorder level.",
    "Set Line to Clothing or Toys, Stream to Trading or Manufacturing, and pieces per box.",
    "Add aliases so search finds other names used on the floor.",
    "Import CSV from the items list when you have a file. Print barcodes from Inventory → Barcode labels.",
  ]),
  desk("warehouses", "Warehouses", "Masters → Warehouses", "Godowns, stores, and transit places. Stock, GRN, and transfers pick a warehouse from this list.", [
    "Open Masters → Warehouses → New warehouse.",
    "Enter code, name, type Godown / Store / Transit, branch, address, GSTIN, and incharge.",
    "Save as active. Inactive warehouses stay on old documents but drop out of new picks.",
  ]),
  desk("taxes", "Tax rates", "Masters → Tax rates", "GST slabs, cess, and reverse charge used when you set item and HSN rates.", [
    "Open Masters → Tax rates → New tax rate.",
    "Enter GST %, CGST, SGST, IGST, cess, HSN, and effective dates.",
    "Save as active. Invoice GST still follows company state 27: same state CGST+SGST, other state IGST.",
  ]),
  desk("brands", "Brands", "Masters → Brands", "House brands and licensed labels for clothing, toys, or general goods.", [
    "Open Masters → Brands → New brand. Enter code, name, line, and origin.",
    "Save as active so items and merchandising can use the brand.",
  ]),
  desk("uom", "Units", "Masters → Units", "Pieces, metres, kilos, boxes, and sets used on items and materials.", [
    "Open Masters → Units → New unit. Enter code, name, kind, and decimals.",
    "Save as active. Purchase and sales lines use these units.",
  ]),
  desk("size-sets", "Size sets", "Masters → Size sets", "Size groups and pack ratios for ordering, packing, and dispatch.", [
    "Open Masters → Size sets → New size set.",
    "Enter sizes and the S:M:L:XL ratio, then save.",
  ]),
  desk("colours", "Colours", "Masters → Colours", "Colour-ways used on styles and variants.", [
    "Open Masters → Colours → New colour. Enter code, name, shade, and family.",
    "Save as active so items and BOM variants can pick the colour.",
  ]),
  desk("seasons", "Seasons", "Masters → Seasons", "Season and collection planning with start, end, and target margin.", [
    "Open Masters → Seasons → New season. Enter dates and target margin.",
    "Close the season when the collection is done.",
  ]),
  desk("hsn", "HSN / SAC", "Masters → HSN / SAC", "Effective-dated tax codes. Slabs live here, not in code.", [
    "Open Masters → HSN / SAC → New HSN. Enter code, description, GST %, and value slab.",
    "Save as active. Items and the HSN summary report read these codes.",
  ]),
  desk("materials", "Materials", "Masters → Materials", "Cloth, yarn, trim, part, packaging, and service used in manufacturing.", [
    "Open Masters → Materials → New material. Enter kind, spec, UOM, HSN, GST, and preferred supplier.",
    "Save as active. BOM, material purchase, and material issue use this list.",
  ]),
  desk("bom", "BOM", "Masters → BOM", "Material list and process route for a product, clothing or toy.", [
    "Open Masters → BOM → New BOM. Pick the product, version, variant, and effective date.",
    "Add material lines with quantity. MRP explodes this list against production orders.",
    "Approve the BOM when the recipe is ready.",
  ]),
  desk("price-lists", "Price lists", "Masters → Price lists", "MRP, wholesale, dealer, franchise, and retail prices.", [
    "Open Masters → Price lists → New price list. Pick channel and effective date.",
    "Save as active. Sales documents can follow the list for that channel.",
  ]),
  desk("transporters", "Transporters", "Masters → Transporters", "Carriers used on dispatch, transfer, and job-work challans.", [
    "Open Masters → Transporters → New transporter. Enter GSTIN, phone, and city.",
    "Save as active so dispatch can name the carrier.",
  ]),
  desk("agents", "Sales agents", "Masters → Sales agents", "Agents and brokers who book wholesale orders.", [
    "Open Masters → Sales agents → New agent. Enter city, phone, and commission %.",
    "CRM commissions use this agent list.",
  ]),
  desk("pay-terms", "Payment terms", "Masters → Payment terms", "Credit days, advance, and cash terms for parties.", [
    "Open Masters → Payment terms → New term. Enter credit days and advance %.",
    "Save as active. Purchase orders and sales orders pick a term.",
  ]),
  desk("banks", "Bank accounts", "Masters → Bank accounts", "Current accounts and cash books used on receipts, payments, contra, and PDC.", [
    "Open Masters → Bank accounts → New bank account. Enter bank, account number, IFSC, and branch.",
    "Save as active. House account: HDFC Kalbadevi, IFSC HDFC0000123.",
  ]),
  desk("cost-centres", "Cost centres", "Masters → Cost centres", "Retail, wholesale, factory, and admin centres for journals and expenses.", [
    "Open Masters → Cost centres → New cost centre. Enter kind and incharge.",
    "Save as active. Journals and expenses pick a centre.",
  ]),
  desk("work-centres", "Work centres", "Masters → Work centres", "Factory centres used on production orders, routing, and output.", [
    "Open Masters → Work centres → New work centre. Kind is Prepare, Make, Assemble, or Pack.",
    "Save as active. Production desks pick Centre A, B, or C from this list.",
  ]),
  desk("job-workers", "Job workers", "Masters → Job workers", "Outside workers who assemble, print, mould, pack, or finish.", [
    "Open Masters → Job workers → New job worker. Enter GSTIN, process, city, and phone.",
    "Save as active. Job-work orders and challans pick the worker from here.",
  ]),
];
