import type { ModuleColumn, ModuleDef, ModuleField } from "@/types/registers";

const c = (key: string, label: string, kind: ModuleColumn["kind"] = "text"): ModuleColumn => ({ key, label, kind });
const f = (key: string, label: string, section: string, kind: ModuleField["kind"] = "text", options?: string[]): ModuleField => ({ key, label, section, kind, required: kind !== "textarea", options });

const stores = ["Main Godown", "Andheri Store", "Bhiwandi WH"];
const suppliers = ["Surat Textile Hub", "Lohar Mills", "PlayTown Distributors", "BoxCraft Packaging"];
const flow = ["waiting", "cleared", "rejected"];

function book(id: string, href: string, title: string, description: string, noun: string, prefix: string, statuses: string[], columns: ModuleColumn[], fields: ModuleField[], withLines = false, pricing?: "sale" | "purchase", lineBins = false): ModuleDef {
  return { id, href, title, description, noun, newLabel: `New ${noun}`, prefix, statuses, columns, fields, lines: withLines, pricing, lineBins };
}

export const HOUSE_MODULES: ModuleDef[] = [
  book("gate-entries", "/purchase/gate", "Gate entry", "Each material or style on the vehicle is put into its own bin", "gate entry", "GE/26-27/", flow, [c("number", "Gate"), c("date", "Date", "date"), c("party", "Supplier"), c("vehicle", "Vehicle"), c("material", "Items"), c("bin", "Bins"), c("status", "Status", "status")], [f("party", "Supplier", "Arrival", "select", suppliers), f("vehicle", "Vehicle", "Arrival"), f("driver", "Driver", "Arrival"), f("warehouse", "Godown", "Putaway", "select", stores), f("status", "Status", "Putaway", "select", flow)], true, "purchase", true),
  book("material-purchases", "/purchase/materials-in", "Material purchase", "Each material on the bill is stored in its own bin", "material bill", "MP/26-27/", ["draft", "posted", "cancelled"], [c("number", "Bill"), c("date", "Date", "date"), c("party", "Supplier"), c("material", "Items"), c("bin", "Bins"), c("amount", "Amount", "money"), c("status", "Status", "status")], [f("party", "Supplier", "Bill", "select", suppliers), f("warehouse", "Godown", "Godown", "select", stores), f("status", "Status", "Godown", "select", ["draft", "posted", "cancelled"])], true, "purchase", true),
  book("bins", "/inventory/bins", "Bins", "Rack locations inside a godown for clothing, toys and mixed cartons", "bin", "BIN-", ["active", "inactive"], [c("code", "Bin"), c("warehouse", "Warehouse"), c("aisle", "Aisle"), c("kind", "Kind"), c("boxes", "Capacity", "qty"), c("status", "Status", "status")], [f("code", "Bin code", "Location"), f("warehouse", "Warehouse", "Location", "select", stores), f("aisle", "Aisle", "Location"), f("rack", "Rack", "Location"), f("kind", "Holds", "Capacity", "select", ["Clothing", "Toys", "Fabric", "Mixed"]), f("boxes", "Box capacity", "Capacity", "number"), f("status", "Status", "Capacity", "select", ["active", "inactive"])]),
  book("bin-stock", "/inventory/bin-stock", "Bin stock", "Each item is counted in the bin where it is stored", "bin balance", "BS/26-27/", ["open", "closed"], [c("number", "Balance"), c("bin", "Bins"), c("item", "Items"), c("status", "Status", "status")], [f("warehouse", "Warehouse", "Count", "select", stores), f("status", "Status", "Count", "select", ["open", "closed"])], true, "purchase", true),
];
