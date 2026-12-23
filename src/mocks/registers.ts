import { addDays } from "@/lib/format";
import { apparelRegisters } from "@/mocks/apparel";
import { teamUsers } from "@/mocks/team";
import { partyBook } from "@/lib/party-book";
import type { RegisterLine, RegisterRecord } from "@/types/registers";

const AS_OF = "2026-11-21";

const goods = [
  { item: "Men's Oxford Shirt · Sky · M", sku: "APP-SHT-0042", hsn: "620520", uom: "PCS", buy: "540", sell: "899", gst: "5" },
  { item: "Denim Jeans · Indigo · 32", sku: "APP-JNS-0204", hsn: "620342", uom: "PCS", buy: "980", sell: "1699", gst: "12" },
  { item: "Kids Polo · Navy · 8Y", sku: "APP-PLO-0088", hsn: "610910", uom: "PCS", buy: "310", sell: "549", gst: "5" },
  { item: "Banarasi Cotton Saree", sku: "APP-SAR-0301", hsn: "500720", uom: "PCS", buy: "1540", sell: "2490", gst: "5" },
  { item: "Basmati Rice 5 kg", sku: "GRO-RIC-0005", hsn: "100630", uom: "PCS", buy: "510", sell: "640", gst: "5" },
  { item: "Analog Watch · Classic", sku: "LIF-WCH-0101", hsn: "910211", uom: "PCS", buy: "1640", sell: "2790", gst: "18" },
  { item: "Linen Shirt · White · L", sku: "APP-LIN-0155", hsn: "620590", uom: "PCS", buy: "880", sell: "1490", gst: "12" },
  { item: "Cotton Bedsheet · Double", sku: "LIF-BED-0002", hsn: "630221", uom: "SET", buy: "690", sell: "1090", gst: "5" },
];

function lines(seed: number, count: number, side: "buy" | "sell", tax: boolean): RegisterLine[] {
  return Array.from({ length: count }, (_, index) => {
    const good = goods[(seed + index) % goods.length];
    const pieces = 2 + ((seed + index) % 6);
    const discount = tax ? [0, 0, 2.5, 5][(seed + index) % 4] : 0;
    const signed = !tax && index === 0 && seed % 2 === 0 ? -pieces : pieces;
    return {
      id: `ln_${seed}_${index}`,
      item: good.item,
      sku: good.sku,
      hsn: good.hsn,
      uom: good.uom,
      qty: String(tax ? pieces : signed),
      rate: side === "buy" ? good.buy : good.sell,
      discount: String(discount),
      gst: tax ? good.gst : "0",
    };
  });
}

function row(module: string, serial: number, ago: number, status: string, values: Record<string, string>, lineCount = 0, side: "buy" | "sell" = "buy", tax = true): RegisterRecord {
  const card = values.party ? partyBook[values.party] : undefined;
  const filled = card ? { gstin: card.gstin, place: card.place, terms: card.terms, ...values } : values;
  return {
    id: `${module}_${serial}`,
    module,
    number: values.number,
    date: addDays(AS_OF, -ago),
    status,
    values: { ...filled, number: values.number, status },
    lines: lineCount ? lines(serial, lineCount, side, tax) : [],
  };
}

export const seedRegisters: RegisterRecord[] = [
  row("warehouses", 1, 400, "active", { number: "WH-00001", code: "WH-MUM", name: "Main Godown", type: "Godown", branch: "Kalbadevi HO", address: "14, Lohar Chawl, Kalbadevi", city: "Mumbai", state: "Maharashtra", pincode: "400002", gstin: "27AABCC1234R1ZV", capacity: "12000", incharge: "Ramesh Pawar", phone: "022 4000 1211", email: "godown@clothin.example", status: "active" }),
  row("warehouses", 2, 380, "active", { number: "WH-00002", code: "WH-AND", name: "Andheri Store", type: "Store", branch: "Andheri Store", address: "Shop 4, Lokhandwala Complex", city: "Mumbai", state: "Maharashtra", pincode: "400053", gstin: "27AABCC1234R1ZV", capacity: "2800", incharge: "Neha Kulkarni", phone: "022 4000 2210", email: "andheri@clothin.example", status: "active" }),
  row("warehouses", 3, 360, "active", { number: "WH-00003", code: "WH-BHI", name: "Bhiwandi WH", type: "Godown", branch: "Bhiwandi WH", address: "Gala 12, Shree Rajlaxmi Complex", city: "Bhiwandi", state: "Maharashtra", pincode: "421302", gstin: "27AABCC1234R1ZV", capacity: "18000", incharge: "Imran Shaikh", phone: "02522 440 110", email: "bhiwandi@clothin.example", status: "active" }),
  row("warehouses", 4, 40, "active", { number: "WH-00004", code: "WH-TRN", name: "Transit cage", type: "Transit", branch: "Kalbadevi HO", address: "Loading dock, Lohar Chawl", city: "Mumbai", state: "Maharashtra", pincode: "400002", gstin: "27AABCC1234R1ZV", capacity: "400", incharge: "Store desk", phone: "022 4000 1212", email: "dispatch@clothin.example", status: "active" }),
  row("warehouses", 5, 20, "inactive", { number: "WH-00005", code: "WH-OLD", name: "Grant Road store", type: "Store", branch: "Kalbadevi HO", address: "208, Grant Road", city: "Mumbai", state: "Maharashtra", pincode: "400007", gstin: "27AABCC1234R1ZV", capacity: "1600", incharge: "Closed", phone: "", email: "", status: "inactive" }),

  row("taxes", 1, 800, "active", { number: "TAX-00001", name: "GST 5%", supply: "Goods", rate: "5", cgst: "2.5", sgst: "2.5", igst: "5", cess: "0", hsn: "61, 62, 63", from: "2026-04-01", to: "", rcm: "No", status: "active" }),
  row("taxes", 2, 800, "active", { number: "TAX-00002", name: "GST 12%", supply: "Goods", rate: "12", cgst: "6", sgst: "6", igst: "12", cess: "0", hsn: "62, 64", from: "2026-04-01", to: "", rcm: "No", status: "active" }),
  row("taxes", 3, 800, "active", { number: "TAX-00003", name: "GST 18%", supply: "Goods", rate: "18", cgst: "9", sgst: "9", igst: "18", cess: "0", hsn: "91, 42", from: "2026-04-01", to: "", rcm: "No", status: "active" }),
  row("taxes", 4, 200, "active", { number: "TAX-00004", name: "Exempt", supply: "Goods", rate: "0", cgst: "0", sgst: "0", igst: "0", cess: "0", hsn: "10", from: "2026-04-01", to: "", rcm: "No", status: "active" }),
  row("taxes", 5, 30, "inactive", { number: "TAX-00005", name: "GST 28% legacy", supply: "Goods", rate: "28", cgst: "14", sgst: "14", igst: "28", cess: "0", hsn: "33", from: "2024-04-01", to: "2026-03-31", rcm: "No", status: "inactive" }),
  row("taxes", 6, 100, "active", { number: "TAX-00006", name: "GTA 5% RCM", supply: "Services", rate: "5", cgst: "2.5", sgst: "2.5", igst: "5", cess: "0", hsn: "9965", from: "2026-04-01", to: "", rcm: "Yes", status: "active" }),

  row("purchase-orders", 1, 12, "partial", { number: "PO/26-27/01001", party: "Surat Textile Hub", warehouse: "Main Godown", expected: "2026-11-28", freight: "FOR destination", reference: "STH/991", buyer: "Imran Shaikh", notes: "Repeat shirting, shade sky and ivory", status: "partial" }, 3),
  row("purchase-orders", 2, 8, "posted", { number: "PO/26-27/01002", party: "Lohar Mills", warehouse: "Bhiwandi WH", expected: "2026-11-25", freight: "Ex-mill", reference: "LM/220", buyer: "Imran Shaikh", notes: "Denim run for festive", status: "posted" }, 2),
  row("purchase-orders", 3, 4, "draft", { number: "PO/26-27/01003", party: "Goa Linen Co.", warehouse: "Main Godown", expected: "2026-12-02", freight: "FOR destination", reference: "", buyer: "Imran Shaikh", notes: "Awaiting mill confirmation on white linen", status: "draft" }, 2),
  row("purchase-orders", 4, 18, "received", { number: "PO/26-27/01004", party: "Kolkata Wholesale Co.", warehouse: "Andheri Store", expected: "2026-11-10", terms: "45 days", freight: "To-pay", reference: "KW/55", buyer: "Asha More", notes: "", status: "received" }, 2),
  row("purchase-orders", 5, 2, "posted", { number: "PO/26-27/01005", party: "Surat Textile Hub", warehouse: "Main Godown", expected: "2026-12-06", freight: "FOR destination", reference: "STH/1004", buyer: "Imran Shaikh", notes: "Festive reorder of sarees", status: "posted" }, 4),
  row("purchase-orders", 6, 25, "cancelled", { number: "PO/26-27/01006", party: "Goa Linen Co.", warehouse: "Bhiwandi WH", expected: "2026-11-01", freight: "Ex-mill", reference: "GL/12", buyer: "Imran Shaikh", notes: "Mill declined the shade", status: "cancelled" }, 1),

  row("purchase-returns", 1, 6, "posted", { number: "DN/26-27/00011", party: "Surat Textile Hub", warehouse: "Main Godown", billRef: "PB/26-27/00018", billDate: "2026-11-08", reason: "Shortage", notes: "4 pieces short against the supplier invoice", status: "posted" }, 1),
  row("purchase-returns", 2, 3, "draft", { number: "DN/26-27/00012", party: "Lohar Mills", warehouse: "Andheri Store", billRef: "PB/26-27/00021", billDate: "2026-11-14", reason: "Damage", notes: "Carton wet on arrival", status: "draft" }, 1),
  row("purchase-returns", 3, 14, "posted", { number: "DN/26-27/00013", party: "Kolkata Wholesale Co.", warehouse: "Bhiwandi WH", billRef: "PB/26-27/00009", billDate: "2026-10-28", reason: "Quality", notes: "Shade variation against the approved swatch", status: "posted" }, 2),
  row("purchase-returns", 4, 1, "posted", { number: "DN/26-27/00014", party: "Goa Linen Co.", warehouse: "Main Godown", billRef: "PB/26-27/00024", billDate: "2026-11-18", reason: "Rate difference", notes: "Debit for rate agreed on 12 Nov", status: "posted" }, 1),

  row("transfers", 1, 5, "posted", { number: "TR/26-27/00031", fromWh: "Main Godown", toWh: "Andheri Store", reason: "Replenishment", transporter: "Company van", vehicle: "MH01AB4412", lr: "LR-4412", eway: "311008441221", notes: "Weekend refill for the store", status: "posted" }, 3, "buy", false),
  row("transfers", 2, 2, "draft", { number: "TR/26-27/00032", fromWh: "Bhiwandi WH", toWh: "Main Godown", reason: "Return to godown", transporter: "VRL Logistics", vehicle: "MH04CK2201", lr: "", eway: "", notes: "Awaiting LR from the transporter", status: "draft" }, 2, "buy", false),
  row("transfers", 3, 9, "posted", { number: "TR/26-27/00033", fromWh: "Main Godown", toWh: "Bhiwandi WH", reason: "Festival push", transporter: "TCI Freight", vehicle: "MH43DE1180", lr: "LR-9081", eway: "311008119034", notes: "Bulk sarees for the godown", status: "posted" }, 2, "buy", false),
  row("transfers", 4, 1, "posted", { number: "TR/26-27/00034", fromWh: "Andheri Store", toWh: "Main Godown", reason: "Return to godown", transporter: "Staff", vehicle: "", lr: "", eway: "", notes: "Unsold sizes returned", status: "posted" }, 1, "buy", false),
  row("transfers", 5, 16, "cancelled", { number: "TR/26-27/00035", fromWh: "Bhiwandi WH", toWh: "Andheri Store", reason: "Replenishment", transporter: "Company van", vehicle: "", lr: "", eway: "", notes: "Van not available", status: "cancelled" }, 1, "buy", false),

  row("adjustments", 1, 7, "posted", { number: "AD/26-27/00008", warehouse: "Andheri Store", reason: "Physical count", counter: "Neha Kulkarni", sheet: "CNT-AND-1126", notes: "November wall-to-wall count", status: "posted" }, 2, "buy", false),
  row("adjustments", 2, 3, "posted", { number: "AD/26-27/00009", warehouse: "Main Godown", reason: "Damage", counter: "Ramesh Pawar", sheet: "DMG-118", notes: "Monsoon-damaged cartons written off", status: "posted" }, 1, "buy", false),
  row("adjustments", 3, 1, "draft", { number: "AD/26-27/00010", warehouse: "Bhiwandi WH", reason: "Expiry", counter: "Imran Shaikh", sheet: "EXP-044", notes: "Grocery shelf past the best-before date", status: "draft" }, 1, "buy", false),
  row("adjustments", 4, 20, "posted", { number: "AD/26-27/00011", warehouse: "Main Godown", reason: "Opening", counter: "Asha More", sheet: "OB-2627", notes: "Opening stock for FY 2026-27", status: "posted" }, 3, "buy", false),

  row("sales-orders", 1, 4, "partial", { number: "SO/26-27/00041", party: "Mehta Garments", warehouse: "Main Godown", delivery: "2026-11-24", salesperson: "Neha Kulkarni", po: "MG/PO/884", notes: "Balance of the Diwali order", status: "partial" }, 3, "sell"),
  row("sales-orders", 2, 2, "posted", { number: "SO/26-27/00042", party: "Delhi Styles", warehouse: "Main Godown", delivery: "2026-11-27", salesperson: "Rina Desai", po: "DS/2219", notes: "", status: "posted" }, 2, "sell"),
  row("sales-orders", 3, 1, "draft", { number: "SO/26-27/00043", party: "Chennai Silks", warehouse: "Andheri Store", delivery: "2026-12-01", salesperson: "Neha Kulkarni", po: "", notes: "Waiting for the size run", status: "draft" }, 2, "sell"),
  row("sales-orders", 4, 11, "closed", { number: "SO/26-27/00044", party: "Lifestyle Loom", warehouse: "Main Godown", delivery: "2026-11-12", salesperson: "Asha More", po: "LL/PO/17", notes: "Invoiced in full", status: "closed" }, 2, "sell"),
  row("sales-orders", 5, 6, "posted", { number: "SO/26-27/00045", party: "Jaipur Bazaar", warehouse: "Bhiwandi WH", delivery: "2026-11-22", salesperson: "Imran Shaikh", po: "JB/1102", notes: "", status: "posted" }, 3, "sell"),
  row("sales-orders", 6, 15, "cancelled", { number: "SO/26-27/00046", party: "Ahmedabad Apparel", warehouse: "Main Godown", delivery: "2026-11-08", salesperson: "Rina Desai", po: "AA/77", notes: "Buyer cancelled before dispatch", status: "cancelled" }, 1, "sell"),

  row("sales-returns", 1, 3, "posted", { number: "CN/26-27/00007", party: "Mehta Garments", warehouse: "Main Godown", invoiceRef: "SI/26-27/00038", invoiceDate: "2026-11-16", reason: "Size exchange", notes: "Size M exchanged for L", status: "posted" }, 1, "sell"),
  row("sales-returns", 2, 1, "draft", { number: "CN/26-27/00008", party: "Delhi Styles", warehouse: "Andheri Store", invoiceRef: "SI/26-27/00040", invoiceDate: "2026-11-18", reason: "Damage", notes: "Counter check pending", status: "draft" }, 1, "sell"),
  row("sales-returns", 3, 9, "posted", { number: "CN/26-27/00009", party: "Chennai Silks", warehouse: "Main Godown", invoiceRef: "SI/26-27/00029", invoiceDate: "2026-11-04", reason: "Excess billed", notes: "Rate corrected to the agreed price", status: "posted" }, 2, "sell"),
  row("sales-returns", 4, 5, "posted", { number: "CN/26-27/00010", party: "Lifestyle Loom", warehouse: "Main Godown", invoiceRef: "SI/26-27/00033", invoiceDate: "2026-11-10", reason: "Scheme", notes: "Festival scheme credit", status: "posted" }, 1, "sell"),

  row("sessions", 1, 2, "closed", { number: "SES/26-27/00021", store: "Kalbadevi HO", terminal: "POS-01", cashier: "Punit Sukhija", opening: "5000", bills: "46", cash: "52000", card: "22000", upi: "12420", sales: "86420", declared: "56780", variance: "-220", status: "closed" }),
  row("sessions", 2, 2, "closed", { number: "SES/26-27/00022", store: "Andheri Store", terminal: "POS-02", cashier: "Neha Kulkarni", opening: "3000", bills: "28", cash: "18000", card: "15000", upi: "9110", sales: "42110", declared: "20780", variance: "-220", status: "closed" }),
  row("sessions", 3, 1, "closed", { number: "SES/26-27/00023", store: "Kalbadevi HO", terminal: "POS-01", cashier: "Asha More", opening: "5000", bills: "33", cash: "30000", card: "20000", upi: "11230", sales: "61230", declared: "34950", variance: "-50", status: "closed" }),
  row("sessions", 4, 0, "open", { number: "SES/26-27/00024", store: "Kalbadevi HO", terminal: "POS-01", cashier: "Punit Sukhija", opening: "8000", bills: "12", cash: "9200", card: "5400", upi: "4040", sales: "18640", declared: "", variance: "", status: "open" }),
  row("sessions", 5, 0, "open", { number: "SES/26-27/00025", store: "Andheri Store", terminal: "POS-02", cashier: "Neha Kulkarni", opening: "4000", bills: "9", cash: "4100", card: "3200", upi: "2440", sales: "9740", declared: "", variance: "", status: "open" }),
  row("sessions", 6, 7, "closed", { number: "SES/26-27/00026", store: "Bhiwandi WH", terminal: "POS-03", cashier: "Imran Shaikh", opening: "2000", bills: "11", cash: "8000", card: "4200", upi: "3200", sales: "15400", declared: "9980", variance: "-20", status: "closed" }),

  row("receipts", 1, 1, "posted", { number: "RV/26-27/00101", party: "Mehta Garments", mode: "NEFT", bank: "HDFC Current · 50200044121", reference: "HDFC9921108", instrumentDate: "2026-11-20", amount: "75000", tds: "0", against: "SI/26-27/00038", notes: "Part receipt against the November invoice", status: "posted" }),
  row("receipts", 2, 2, "posted", { number: "RV/26-27/00102", party: "Delhi Styles", mode: "UPI", bank: "ICICI Current · 004405012334", reference: "UPI8821901", instrumentDate: "2026-11-19", amount: "25000", tds: "0", against: "On account", notes: "Advance towards the open order", status: "posted" }),
  row("receipts", 3, 4, "posted", { number: "RV/26-27/00103", party: "Chennai Silks", mode: "NEFT", bank: "HDFC Current · 50200044121", reference: "SBI4410982", instrumentDate: "2026-11-17", amount: "120000", tds: "120", against: "SI/26-27/00029", notes: "Receipt net of TDS under section 194Q", status: "posted" }),
  row("receipts", 4, 0, "draft", { number: "RV/26-27/00104", party: "Lifestyle Loom", mode: "Cheque", bank: "HDFC Current · 50200044121", reference: "441298", instrumentDate: "2026-11-21", amount: "40000", tds: "0", against: "SI/26-27/00033", notes: "Cheque in clearing", status: "draft" }),
  row("receipts", 5, 6, "posted", { number: "RV/26-27/00105", party: "Kalbadevi Kirana", mode: "Cash", bank: "Cash book", reference: "Counter", instrumentDate: "2026-11-15", amount: "8500", tds: "0", against: "On account", notes: "Counter collection", status: "posted" }),
  row("receipts", 6, 9, "cancelled", { number: "RV/26-27/00106", party: "Jaipur Bazaar", mode: "NEFT", bank: "Kotak Current · 7711223344", reference: "KKBK11092", instrumentDate: "2026-11-12", amount: "15000", tds: "0", against: "", notes: "Credited to the wrong account and reversed", status: "cancelled" }),

  row("payments", 1, 2, "posted", { number: "PV/26-27/00061", party: "Surat Textile Hub", mode: "RTGS", bank: "HDFC Current · 50200044121", reference: "HDFCR7712", instrumentDate: "2026-11-19", amount: "186400", tds: "186", against: "PB/26-27/00018", notes: "Payment net of TDS under section 194Q", status: "posted" }),
  row("payments", 2, 5, "posted", { number: "PV/26-27/00062", party: "Lohar Mills", mode: "NEFT", bank: "ICICI Current · 004405012334", reference: "ICIC220198", instrumentDate: "2026-11-16", amount: "54000", tds: "0", against: "PB/26-27/00021", notes: "Against the denim bill", status: "posted" }),
  row("payments", 3, 1, "draft", { number: "PV/26-27/00063", party: "Goa Linen Co.", mode: "NEFT", bank: "HDFC Current · 50200044121", reference: "", instrumentDate: "2026-11-21", amount: "41200", tds: "0", against: "On account", notes: "Awaiting authorisation", status: "draft" }),
  row("payments", 4, 8, "posted", { number: "PV/26-27/00064", party: "Kolkata Wholesale Co.", mode: "Cheque", bank: "HDFC Current · 50200044121", reference: "100221", instrumentDate: "2026-11-13", amount: "96500", tds: "0", against: "PB/26-27/00009", notes: "Cheque issued and presented", status: "posted" }),
  row("payments", 5, 12, "posted", { number: "PV/26-27/00065", party: "Surat Textile Hub", mode: "NEFT", bank: "Kotak Current · 7711223344", reference: "KKBK66011", instrumentDate: "2026-11-09", amount: "92000", tds: "92", against: "On account", notes: "On-account payment with TDS", status: "posted" }),

  row("users", 1, 400, "active", { number: "USR-00001", code: "EMP-001", name: "Punit Sukhija", email: "punit@clothin.example", phone: "98200 10001", role: "Owner", department: "Management", branch: "Kalbadevi HO", reportsTo: "", status: "active" }),
  row("users", 2, 300, "active", { number: "USR-00002", code: "EMP-014", name: "Asha More", email: "asha@clothin.example", phone: "98200 10002", role: "Accounts", department: "Accounts", branch: "Kalbadevi HO", reportsTo: "Punit Sukhija", status: "active" }),
  row("users", 3, 200, "active", { number: "USR-00003", code: "EMP-022", name: "Neha Kulkarni", email: "neha@clothin.example", phone: "98200 10003", role: "Store manager", department: "Store", branch: "Andheri Store", reportsTo: "Punit Sukhija", status: "active" }),
  row("users", 4, 120, "active", { number: "USR-00004", code: "EMP-031", name: "Imran Shaikh", email: "imran@clothin.example", phone: "98200 10004", role: "Purchase", department: "Purchase", branch: "Bhiwandi WH", reportsTo: "Punit Sukhija", status: "active" }),
  row("users", 5, 40, "active", { number: "USR-00005", code: "EMP-044", name: "Rina Desai", email: "rina@clothin.example", phone: "98200 10005", role: "Cashier", department: "Store", branch: "Kalbadevi HO", reportsTo: "Neha Kulkarni", status: "active" }),
  row("users", 6, 15, "inactive", { number: "USR-00006", code: "EMP-008", name: "Old counter", email: "desk@clothin.example", phone: "", role: "Cashier", department: "Store", branch: "Kalbadevi HO", reportsTo: "Neha Kulkarni", status: "inactive" }),
  ...teamUsers(),
  ...apparelRegisters(),
];
