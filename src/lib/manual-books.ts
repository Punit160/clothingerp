import { desk, p, type ManualSection } from "@/lib/manual";

export const MANUAL_BOOKS: ManualSection[] = [
  desk("receipts", "Receipts", "Finance → Receipts", "Money in from customers. Series RV/26-27/. A posted receipt reduces customer balance.", [
    "Open Finance → Receipts → New receipt. Pick customer, mode, bank, instrument, and amount.",
    "Enter against which invoice. Post when the money is in.",
  ]),
  desk("payments", "Payments", "Finance → Payments", "Money out to suppliers. Series PV/26-27/. A posted payment reduces what you owe.", [
    "Open Finance → Payments → New payment. Pick supplier, mode, bank, and amount.",
    "Enter TDS 194Q if it applies. Post when paid.",
  ]),
  desk("ledgers", "Ledgers", "Finance → Ledgers", "Party statement from the same books engine as trial balance.", [
    "Open Finance → Ledgers. Pick a party to see invoices, receipts, and closing balance.",
    "Open a party after it is saved in Parties. Empty books show no party ledgers.",
  ]),
  desk("accounts", "Chart of accounts", "Finance → Chart of accounts", "Ledger list used by journals and statements.", [
    "Open Finance → Chart of accounts. Open a ledger to see its entries.",
    "Books are derived from posted documents. You do not re-enter invoices as journals.",
  ]),
  desk("journals", "Journals", "Finance → Journals", "Manual debit and credit vouchers. Series JV/26-27/.", [
    "Open Finance → Journals → New journal. Enter narration, debit ledger, credit ledger, amount, and cost centre.",
    "Post when the entry is final. Opening journal OB/26-27 stays in the books and is left out of Tally voucher export.",
  ]),
  desk("day-book", "Day book", "Finance → Day book", "All vouchers by date.", [
    "Open Finance → Day book. Filter the period and check each voucher.",
  ]),
  desk("trial", "Trial balance", "Finance → Trial balance", "Debit and credit must match.", [
    "Open Finance → Trial balance. Confirm both sides are equal before you close the month.",
  ]),
  desk("profit", "Profit and loss", "Finance → Profit and loss", "Income and expense for the period. Purchases sit in expenses.", [
    "Open Finance → Profit and loss. Read income, expense, and profit.",
  ]),
  desk("sheet", "Balance sheet", "Finance → Balance sheet", "Assets and liabilities. Stock is shown at cost.", [
    "Open Finance → Balance sheet. Assets and liabilities must match.",
  ]),
  desk("tds", "TDS / TCS", "Finance → TDS / TCS", "Section, threshold, and deduction on payment or credit.", [
    "Open Finance → TDS / TCS → New TDS entry. Pick section, party, base, rate, and tax deducted.",
    "Post the entry.",
  ]),
  desk("assets", "Assets", "Finance → Assets", "Machinery register and depreciation.", [
    "Open Finance → Assets → New asset. Enter cost, acquired date, SLM or WDV, and life.",
    "Mark disposed when the asset leaves.",
  ]),
  desk("contra", "Contra", "Finance → Contra", "Cash deposited or withdrawn between cash and bank. Series CV/26-27/.", [
    "Open Finance → Contra → New contra. Pick from and to accounts, amount, and instrument.",
    "Post the voucher.",
  ]),
  desk("expenses", "Expenses", "Finance → Expenses", "Factory, freight, and office expenses with GST where applicable. Series EX/26-27/.", [
    "Open Finance → Expenses → New expense. Enter paid-to, ledger, cost centre, amount, GST, and paid-from.",
    "Post the voucher.",
  ]),
  desk("bank-reco", "Bank reconciliation", "Finance → Bank reconciliation", "Book balance matched to the bank statement.", [
    "Open Finance → Bank reconciliation → New reconciliation. Pick bank, books balance, statement balance, and uncleared.",
    "Mark matched when the difference is explained.",
  ]),
  desk("pdc", "PDC register", "Finance → PDC register", "Post-dated cheques received or issued, held until the due date.", [
    "Open Finance → PDC register → New cheque. Pick party, cheque number, bank, due date, and amount.",
    "Status is held, then cleared or bounced.",
  ]),
  {
    id: "tally",
    title: "Tally",
    menu: "Finance → Tally",
    blocks: [
      p("Clothin talks to TallyPrime over HTTP XML on this computer or the office network. It is not a cloud Tally API. If HTTP is off, download the XML and import it in Tally."),
      p("In TallyPrime enable the HTTP server. Usual port 9000. Save host, port, and company. Test connection. Send masters, then vouchers. Opening journal OB/26-27 is excluded from voucher export."),
    ],
  },
  desk("gst-summary", "GST summary", "GST → Summary", "Output tax, input tax, and payable for the selected month.", [
    "Open GST → Summary. Change the month. Seed invoices sit in earlier months, for example November 2026.",
    "Company GST uses Maharashtra 27. Same state CGST+SGST. Other state IGST.",
  ]),
  desk("gstr1", "GSTR-1", "GST → GSTR-1", "Outward supplies register for the period.", [
    "Open GST → GSTR-1. Review posted sales. This is a register. Clothin does not file on GSTN from here.",
  ]),
  desk("gstr3b", "GSTR-3B", "GST → GSTR-3B", "Monthly summary of outward and inward tax.", [
    "Open GST → GSTR-3B. Check the month figures against GST summary. Filing stays outside this desk.",
  ]),
  desk("einvoice", "E-invoice", "GST → E-invoice", "IRN, acknowledgement, and QR register, ready for a later push.", [
    "Open GST → E-invoice → New e-invoice. Enter invoice, buyer, IRN, ack number, and ack date.",
    "Mark generated when the IRN is recorded. Clothin does not push to IRP from this screen.",
  ]),
  desk("eway", "E-way bills", "GST → E-way bills", "Part A/B, vehicle updates, and validity.", [
    "Open GST → E-way bills → New e-way bill. Enter document, vehicle, distance, and valid-till.",
    "Mark extended or cancelled when the bill changes. Clothin does not file e-way on the portal from here.",
  ]),
  desk("gstr2b", "GSTR-2B", "GST → GSTR-2B", "Purchase bills matched to supplier 2B. ITC at risk stays open.", [
    "Open GST → GSTR-2B → New 2B row. Enter period, supplier, invoice, books value, and 2B value.",
    "Mark matched, mismatch, or missing. This is a matching register, not a live 2B download.",
  ]),
  desk("gstr9", "GSTR-9", "GST → GSTR-9", "Annual return figures prepared from the books.", [
    "Open GST → GSTR-9 → New GSTR-9 row. Enter year, outward, inward, ITC, and tax paid.",
    "Mark ready when the figures are checked. Filing stays outside this desk.",
  ]),
  desk("itc", "ITC register", "GST → ITC register", "Input tax on purchase bills, held or claimed.", [
    "Open GST → ITC register → New ITC row. Enter supplier bill, taxable, and GST.",
    "Mark claimed, held, or reversed.",
  ]),
  desk("rpt-sales", "Sales report", "Reports → Sales", "Posted sales for the selected period.", ["Open Reports → Sales. Filter dates and export if needed."]),
  desk("rpt-purchase", "Purchase report", "Reports → Purchase", "Posted purchases for the selected period.", ["Open Reports → Purchase. Filter dates and export if needed."]),
  desk("rpt-stock", "Stock report", "Reports → Stock", "On-hand quantity and value.", ["Open Reports → Stock. Filter warehouse or item."]),
  desk("rpt-bins", "Bin stock report", "Reports → Bin stock", "Quantity sitting in each bin.", ["Open Reports → Bin stock. Check item and bin together."]),
  desk("rpt-outstanding", "Outstanding", "Reports → Outstanding", "Who owes what.", ["Open Reports → Outstanding. Follow a party into the ledger if needed."]),
  desk("rpt-ageing", "Ageing", "Reports → Ageing", "Outstanding split by age.", ["Open Reports → Ageing. Use it with credit control before new invoices."]),
  desk("rpt-gst", "GST report", "Reports → GST", "Tax totals for the period.", ["Open Reports → GST. Change the period to the month of the posted invoices."]),
  desk("rpt-production", "Production report", "Reports → Production", "Factory orders, output, and packing.", ["Open Reports → Production. Filter the period."]),
  desk("rpt-reorder", "Reorder", "Reports → Reorder", "Items at or below reorder level, with suggested quantity.", ["Open Reports → Reorder. Raise a requisition or purchase order for the short items."]),
  desk("rpt-mrp", "MRP", "Reports → MRP", "Production order quantity exploded through the BOM, against warehouse stock.", ["Open Reports → MRP. Shortage is required quantity minus on-hand. A product with no BOM shows the finished-goods shortage."]),
  desk("rpt-hsn", "HSN summary", "Reports → HSN summary", "Taxable value by HSN on posted sales and purchase bills.", ["Open Reports → HSN summary. Use it when you prepare GST returns."]),
  desk("rpt-margin", "Item margin", "Reports → Item margin", "Posted sales value less purchase cost.", ["Open Reports → Item margin. Review styles whose margin is thin."]),
  desk("rpt-credit", "Credit control", "Reports → Credit control", "Customer outstanding against credit limit.", ["Open Reports → Credit control. Over limit means balance is above a limit greater than zero. Collect, raise the limit, or save the next invoice as draft."]),
];
