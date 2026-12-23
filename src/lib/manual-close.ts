import { ol, p, table, ul, type ManualSection } from "@/lib/manual";

export const MANUAL_CLOSE: ManualSection[] = [
  {
    id: "status",
    title: "Document status and posting",
    menu: "All desks",
    blocks: [
      p("Typical flow: draft, posted, cancelled. Draft is a working copy. Posted is live for stock, party balance, GST, and books. Cancelled is kept for the trail. Some desks use open / putaway, held / cleared / bounced, reserved / released, locked / open. Posted GRN lines are locked."),
      p("Posts stock and / or party balance: posted sales invoice, purchase bill, GRN, transfer, adjustment, sales return, purchase return, receipt, payment."),
      p("Does not move warehouse quantity: gate, putaway, bins, lots, reservations, picks, counts, production and job-work registers, scrap, import bills, PDC, quotations, orders, packing, dispatch, challans. Books read posted documents. They do not keep a second set of balances."),
    ],
  },
  {
    id: "limits",
    title: "Limits and daily checklist",
    menu: "All desks",
    blocks: [
      ul(
        "GST Fetch uses the house register, not the live GST portal.",
        "E-invoice, e-way, and GSTR-2B are registers, not filed returns.",
        "Tally needs TallyPrime open with HTTP enabled.",
        "E-commerce desks are registers, not live marketplace APIs.",
        "POS is switched off in the menu. HR, attendance, and payroll are not part of this software.",
      ),
      ol(
        "Sign in with your employee code.",
        "Dashboard: low stock, pending POs, recent bills.",
        "Gate, GRN, and putaway for inward goods.",
        "Invoices and receipts for outward sales.",
        "Production output and scrap if the factory ran.",
        "GST month, outstanding, credit control.",
        "Trial balance: debit equals credit.",
        "Sign out.",
      ),
    ],
  },
  {
    id: "fails",
    title: "If something fails",
    menu: "Help",
    blocks: [
      table(["What you see", "What to do"], [
        ["Sign in page", "Enter employee code and password. Opening password is on the card."],
        ["Opening the books", "Wait. The screen loads the company books from the API."],
        ["Books service could not complete", "Confirm the API is running, then refresh."],
        ["This desk is outside your role", "Switch member, or ask an Owner."],
        ["Books are locked for YYYY-MM", "Unlock that period in Settings → Period lock, or change the document date."],
        ["Party is over the credit limit", "Collect outstanding, raise the limit, or save the invoice as draft."],
        ["Tally did not answer", "Open TallyPrime, enable HTTP, load the company, check host and port."],
        ["GST summary shows ₹0.00", "Change the month to the month of the posted invoices."],
      ]),
      p("Open Help → User manual for desk steps. Open Help → Contact support for Synentrix Technologies. For a document trail, use Settings → Audit trail and the document number."),
    ],
  },
];
