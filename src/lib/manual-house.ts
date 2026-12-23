import { desk, type ManualSection } from "@/lib/manual";

export const MANUAL_HOUSE: ManualSection[] = [
  desk("channels", "Channels", "E-commerce → Channels", "Marketplace and web-store connections. These are working registers, not a live marketplace API.", [
    "Open E-commerce → Channels → New channel. Pick Shopify, Myntra, Ajio, Amazon, or Flipkart.",
    "Enter operator GSTIN and TCS %. Save as active.",
  ]),
  desk("ecom-orders", "Marketplace orders", "E-commerce → Orders", "Imported orders, AWB, and return-to-origin. Series ECO/26-27/.", [
    "Open E-commerce → Orders → New marketplace order. Pick channel, listing, AWB, and courier.",
    "Add item lines. Move new → packed → shipped or returned.",
  ]),
  desk("settlements", "Settlements", "E-commerce → Settlements", "Payout versus order, commission, shipping, and TCS.", [
    "Open E-commerce → Settlements → New settlement. Enter channel, order value, commission, shipping, TCS, and TDS.",
    "Mark matched when the payout agrees.",
  ]),
  desk("leads", "Leads", "CRM → Leads", "Buyer enquiries before they become a party. Series LD/26-27/.", [
    "Open CRM → Leads → New lead. Enter buyer, city, mobile, owner, and styles.",
    "Move open → quoted → won or lost. Create the party in Masters when the buyer is won.",
  ]),
  desk("visits", "Visits", "CRM → Visits", "Field visits and order intent. Series VIS/26-27/.", [
    "Open CRM → Visits → New visit. Pick date, party, and executive. Add notes.",
    "Mark done after the visit.",
  ]),
  desk("complaints", "Complaints", "CRM → Complaints", "Customer complaints on quality, shortage, delay, or rate. Series CMP/26-27/.", [
    "Open CRM → Complaints → New complaint. Pick customer, invoice, and type. Add details.",
    "Move open → in-progress → closed.",
  ]),
  desk("commissions", "Commissions", "CRM → Commissions", "Agent commission on invoice or receipt. Series COM/26-27/.", [
    "Open CRM → Commissions → New commission. Pick agent, basis, rate, and amount.",
    "Mark paid when settled.",
  ]),
  desk("company", "Company", "Settings → Company", "Legal name, GSTIN, PAN, CIN, address, bank, and financial year.", [
    "Open Settings → Company. Check Clothin Traders Pvt. Ltd., GSTIN 27AABCC1234R1ZV, and the Kalbadevi address.",
    "Save after a change. Invoice GST still uses Maharashtra 27 from the house company record.",
  ]),
  desk("users", "Users", "Settings → Users", "Login roster: employee code, role, branch, active or inactive. This is not HR or payroll.", [
    "Open Settings → Users → New user. Enter code, name, role, department, and branch.",
    "Inactive users cannot sign in. Each role opens only its own desks.",
  ]),
  desk("preferences", "Preferences", "Settings → Preferences", "Invoice prefix and display choices.", [
    "Open Settings → Preferences. Check the invoice prefix. Sales invoices stay on series SI/26-27/.",
    "Save after a change.",
  ]),
  desk("numbering", "Numbering", "Settings → Numbering", "Prefix, series, and reset. GST invoice numbers stay within 16 characters.", [
    "Open Settings → Numbering. Check the series for the document you are about to raise.",
    "Do not change the live SI/26-27/ series unless the Owner asks.",
  ]),
  desk("approvals", "Approvals", "Settings → Approvals", "Maker-checker by document and amount.", [
    "Open Settings → Approvals → New workflow. Enter document, level, approver, and amount limit.",
    "Save as active.",
  ]),
  desk("audit", "Audit trail", "Settings → Audit trail", "Who changed a document, and when.", [
    "Open Settings → Audit trail. Search the document number.",
    "Use this trail when a figure is disputed.",
  ]),
  desk("period-lock", "Period lock", "Settings → Period lock", "Close a month as YYYY-MM so documents dated in that month cannot be saved or deleted.", [
    "Open Settings → Period lock. Seed lock: 2025-10 is locked. 2026-12 is open.",
    "Lock the month after trial balance, GST, and Tally. Unlock from this same desk if a correction is needed.",
  ]),
  desk("help-manual", "User manual", "Help → User manual", "This guide. Every signed-in role can open it.", [
    "Open Help → User manual. Search a desk name, or pick a section on the left.",
    "Each section names the menu path and the steps to save.",
  ]),
  desk("help-support", "Contact support", "Help → Contact support", "Synentrix Technologies support for this software.", [
    "Open Help → Contact support. Call, email, or visit the Synentrix website.",
    "Use User manual on the same page when you need desk steps.",
  ]),
];
