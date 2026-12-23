export type ManualBlock =
  | { kind: "p"; text: string }
  | { kind: "ul"; items: string[] }
  | { kind: "ol"; items: string[] }
  | { kind: "table"; headers: string[]; rows: string[][] };

export type ManualSection = { id: string; title: string; menu?: string; blocks: ManualBlock[] };

export const p = (text: string): ManualBlock => ({ kind: "p", text });
export const ul = (...items: string[]): ManualBlock => ({ kind: "ul", items });
export const ol = (...items: string[]): ManualBlock => ({ kind: "ol", items });
export const table = (headers: string[], rows: string[][]): ManualBlock => ({ kind: "table", headers, rows });

export function desk(id: string, title: string, menu: string, summary: string, steps: string[], tips?: string[]): ManualSection {
  return { id, title, menu, blocks: tips?.length ? [p(summary), ol(...steps), ul(...tips)] : [p(summary), ol(...steps)] };
}

export const MANUAL_START: ManualSection[] = [
  {
    id: "about",
    title: "About Clothin",
    blocks: [
      p("Clothin is the working ERP for Clothin Traders Pvt. Ltd. It covers trading and manufacturing of clothing and toys: masters, purchase, inventory in bins, sales, production, job work, quality, GST registers, accounts, and Tally export."),
      table(["", ""], [
        ["Legal name", "Clothin Traders Pvt. Ltd."],
        ["GSTIN", "27AABCC1234R1ZV"],
        ["State", "Maharashtra (27), Mumbai"],
        ["Financial year", "2026-27"],
        ["Warehouses", "Main Godown, Andheri Store, Bhiwandi WH"],
        ["Branches", "Kalbadevi HO, Andheri Store, Bhiwandi WH"],
      ]),
    ],
  },
  {
    id: "signin",
    title: "Sign in and sign out",
    blocks: [
      ol(
        "Open the software. Unsigned users land on Sign in.",
        "Enter the employee code, for example EMP-001, and the password.",
        "The opening password for the seeded roster is shown on the login card.",
        "After sign-in you reach the dashboard.",
      ),
      p("Punit Sukhija, EMP-001, is the Owner at Kalbadevi HO."),
      p("To leave: open the account menu at the top right, then Sign out. Switch member from the same menu when you need to work as another roster user. Each role sees only its own desks."),
    ],
  },
  {
    id: "layout",
    title: "Screen layout",
    blocks: [
      ul(
        "Left sidebar: one group open at a time. Scroll the menu to reach lower groups, including Help.",
        "Top bar: search or jump with Ctrl+K or ⌘K, branch, theme, notifications, account.",
        "Lists: search, status, dates, column chooser, export, row actions, pagination.",
        "Forms: header, line grid, totals, Save, Save & New, Cancel. Ctrl+S or ⌘S saves. Leaving a dirty form asks before discard.",
      ),
      p("Dates show as DD/MM/YYYY. Money shows as ₹ in Indian grouping. Quick create from search: new sales invoice, purchase bill, goods receipt, party, item."),
    ],
  },
  {
    id: "roles",
    title: "Roles",
    blocks: [
      table(["Role", "What they can open"], [
        ["Owner", "Every desk except POS and HR, which are switched off"],
        ["Accounts", "Dashboard, parties, sales, purchase, finance, GST, e-commerce, reports, company, preferences, Help"],
        ["Store manager", "Dashboard, parties, items, inventory, sales, sales/stock/bin/reorder reports, Help"],
        ["Purchase", "Dashboard, parties, items, selected masters, purchase, inventory, production, job work, quality, related reports, Help"],
        ["Warehouse", "Dashboard, items, materials, units, GRN, gate, material purchase, inventory, production, job work, quality, stock reports, Help"],
        ["Cashier", "Dashboard and Help"],
      ]),
      p("If a desk is outside the role, Clothin says it is outside your role. An Owner can open it, or switch to a user whose role includes it."),
      p("POS is hidden. /pos returns to the dashboard. HR and payroll are not in this software. Login users live under Settings → Users. Help → User manual and Help → Contact support are open to every signed-in role."),
    ],
  },
  {
    id: "day",
    title: "How a working day runs",
    blocks: [
      p("Purchase inward: Gate entry, material purchase, requisition, RFQ, purchase order, GRN with a bin on each line, putaway, purchase bill, landed cost or import bill when needed, purchase return if goods go back."),
      p("Sales outward: Quotation, sales order, reservation, pick list, packing, delivery challan, dispatch, sales invoice, receipt, sales return or debit note when needed."),
      p("Factory: BOM and routing, production order, material issue, work order, batch, output, packing, scrap, rework, WIP, FG receipt. Outside work uses job worker, challan, material at worker, receipt, and ITC-04."),
      p("Close: stock, bin stock, reorder, MRP, receipts, payments, PDC, bank reconciliation, GST for the month, trial balance, P&L, balance sheet, Tally, then period lock."),
    ],
  },
  {
    id: "dashboard",
    title: "Dashboard",
    blocks: [
      p("The default board shows sales, purchases, stock, pending purchase orders, low stock, sales vs purchase, category share, top items, store performance, low-stock alerts, and recent transactions."),
      p("Customise lets each user pick figures, graphs, and reports. The choice is stored on that browser. Default board restores the original eleven widgets."),
      p("Use the range control to change the period. Headline figures follow posted sales, purchases, and stock in the live books."),
    ],
  },
  {
    id: "masters",
    title: "Masters",
    blocks: [
      p("Parties are customers, suppliers, or both. Capture GSTIN, address, state, and credit limit. Fetch GST fills name, address, and state from the house GST register when the GSTIN is already known. It does not call the live GST portal. A posted sales invoice cannot push a party over the credit limit. Limit 0 means no check."),
      p("Items cover clothing and toys: code, SKU, barcode, HSN, GST, MRP, purchase and sale price, reorder level, aliases, line Clothing or Toys, stream Trading or Manufacturing, and pieces per box. Import CSV from the items list. Print barcodes from Inventory → Barcode labels."),
      p("The next sections cover every master desk: warehouses, tax rates, brands, units, size sets, colours, seasons, HSN/SAC, materials, BOM, price lists, transporters, sales agents, payment terms, bank accounts, cost centres, work centres, and job workers."),
    ],
  },
];
