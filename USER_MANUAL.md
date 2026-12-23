# Clothin ERP — User Manual

Clothin is the working ERP for **Clothin Traders Pvt. Ltd.** It covers trading and manufacturing of clothing and toys: masters, purchase, inventory in bins, sales, production, job work, quality, GST registers, accounts, and Tally export.

| | |
|---|---|
| Legal name | Clothin Traders Pvt. Ltd. |
| Trade name | Clothin |
| GSTIN | 27AABCC1234R1ZV |
| State | Maharashtra (27), Mumbai |
| Financial year | 2026-27 |
| Warehouses | Main Godown, Andheri Store, Bhiwandi WH |
| Branches | Kalbadevi HO, Andheri Store, Bhiwandi WH |

Open the software at **http://localhost:3001**. The books service runs on port 4000.

In the sidebar, **Help → User manual** opens this guide. **Help → Contact support** shows Synentrix Technologies support details.

---

## 1. Sign in and sign out

1. Open http://localhost:3001. Unsigned users land on **Sign in**.
2. Enter the **employee code** (for example `EMP-001`) and the password.
3. The opening password for the seeded roster is shown on the login card: `Clothin@2627`.
4. After sign-in you reach the dashboard.

**Punit Sukhija**, `EMP-001`, is the Owner at Kalbadevi HO.

To leave: open the account menu (top right) → **Sign out**. That clears the session and returns to Sign in.

Switch member from the same account menu when you need to work as another roster user. Each role sees only its own desks.

---

## 2. Screen layout

- **Left sidebar** — one group open at a time. Scroll the menu to reach lower groups. **Help → User manual** opens this guide. **Help → Contact support** opens Synentrix Technologies support details.
- **Top bar** — search / jump (`Ctrl+K` or `⌘K`), branch, theme, notifications, account.
- **Lists** — search, status, dates, column chooser, export, row actions, pagination.
- **Forms** — header, line grid, totals, **Save**, **Save & New**, **Cancel**. `Ctrl+S` / `⌘S` saves. Leaving a dirty form asks before discard.

Dates show as **DD/MM/YYYY**. Money shows as **₹** in Indian grouping.

Quick create from search: new sales invoice, purchase bill, goods receipt, party, item.

---

## 3. Roles

| Role | What they can open |
|---|---|
| Owner | Every desk except POS and HR (those are switched off) |
| Accounts | Dashboard, parties, sales, purchase, finance, GST, e-commerce, reports, company, preferences, Help |
| Store manager | Dashboard, parties, items, inventory, sales, sales/stock/bin/reorder reports, Help |
| Purchase | Dashboard, parties, items, selected masters, purchase, inventory, production, job work, quality, purchase/stock/bin/production/reorder/MRP reports, Help |
| Warehouse | Dashboard, items, materials, units, GRN, gate, material purchase, inventory, production, job work, quality, stock/bin/reorder reports, Help |
| Cashier | Dashboard and Help |

If a desk is outside the role, Clothin shows that it is outside your role. An Owner can open it, or switch to a user whose role includes it.

**POS is hidden.** `/pos` returns to the dashboard. **HR / payroll is not in this software.** Login users live under Settings → Users. **Help → User manual** and **Help → Contact support** are open to every signed-in role.

---

## 4. How a working day runs

### Purchase (inward)

1. **Gate entry** — vehicle / inward at the gate, item lines.
2. **Material purchase** — fabric, parts, packing, toys material, in boxes and pieces.
3. **Requisition → RFQ → Purchase order**.
4. **GRN** — goods receipt. Each line has its own **bin**. A posted GRN increases warehouse quantity.
5. **Putaway** — confirm each received item into its bin.
6. **Purchase bill** — supplier bill, one or more items.
7. **Landed cost** and **Import bills** (bill of entry, port, duty) when the supply is overseas.
8. **Purchase return** if goods go back.

### Sales (outward)

1. **Quotation → Sales order**.
2. **Reservation** holds stock against the order.
3. **Pick list → Packing → Delivery challan → Dispatch**.
4. **Sales invoice** — one or more items. A posted invoice reduces warehouse quantity and raises the customer balance.
5. **Receipt** when money comes in.
6. **Sales return** or **debit note** when needed.

### Factory

1. **BOM** and **routing**.
2. **Production order → material issue → work order → batch → output → packing**.
3. **Scrap**, **rework**, **WIP**, **FG receipt**.
4. Outside work: **job worker**, **challan**, **material at worker**, **receipt**, **ITC-04**.

### Close

1. Check **stock**, **bin stock**, **reorder**, **MRP**.
2. **Receipts / payments / PDC / bank reconciliation**.
3. **GST** summary and returns for the month.
4. **Trial balance**, **P&L**, **balance sheet**.
5. **Tally** send or XML download.
6. **Period lock** when the month is closed.

---

## 5. Dashboard

The default board shows sales, purchases, stock, pending purchase orders, low stock, sales vs purchase, category share, top items, store performance, low-stock alerts, and recent transactions.

**Customise** lets each user pick figures, graphs, and reports. The choice is stored on that browser. **Default board** restores the original eleven widgets.

Use the range control (for example 30 days) to change the period. Headline figures follow the dashboard books date, not a live till.

---

## 6. Masters

### Parties

Customers, suppliers, or both. Capture GSTIN, address, state, credit limit.

**Fetch GST** fills name, address, and state from the **house GST register** when the GSTIN is already known. It does not call the live GST portal.

Credit limit is used later: a posted sales invoice cannot push the party over that limit (limit `0` means no check).

### Items

Clothing and toys. Each item has code, SKU, barcode, HSN, GST, MRP, purchase and sale price, reorder level.

Also:

- **Aliases** — other names used in search
- **Line** — Clothing or Toys
- **Stream** — Trading or Manufacturing
- **Pieces per box**
- Brand, category, unit, size, colour

Import CSV from the items list when you have a file. Print barcodes from **Inventory → Barcode labels**: tick items, then **Print labels**.

### Other masters

Warehouses, tax rates, brands, units, size sets, colours, seasons, HSN/SAC, materials, BOM, price lists, transporters, sales agents, payment terms, bank accounts, cost centres, **work centres**, **job workers**.

BOM is the material list for a **product**, clothing or toy.

---

## 7. Purchase

| Desk | Use |
|---|---|
| Gate entry | Record inward at the gate, item by item, each with a bin |
| Material purchase | Buy fabric, parts, packing, toy material; boxes and pieces |
| Requisitions | Internal demand |
| RFQ | Ask suppliers for rates |
| Landed cost | Freight, duty, and other charges on a purchase |
| Import bills | Overseas purchase: bill of entry, port, currency, duty |
| Orders | Purchase orders (`PO/26-27/`) |
| GRN | Goods receipt (`GRN/26-27/`). Posted GRN adds warehouse stock. Bin on each line is the putaway record |
| Bills | Purchase bills (`PB/26-27/`). Posted bill increases stock and supplier balance |
| Returns | Debit notes (`DN/26-27/`) |

Every purchase document can hold **several item lines**. Use **Add line**.

Suggested bins when you pick an item:

- Clothing → `A-01-CLO`
- Toys → `A-02-TOY`
- Fabric / shirting → `B-04-FAB`
- Carton / pack → `C-01-BOX`

You can change the bin on the line. Godown stays on the header.

---

## 8. Inventory

| Desk | Use |
|---|---|
| Stock | On-hand quantity and value by warehouse |
| Bins | Bin master |
| Bin stock | Quantity sitting in each bin |
| Transfers | Move stock between warehouses. Posted transfer changes quantity |
| Adjustments | Count, damage, opening. Posted adjustment changes quantity |
| Pick lists | What to pick for an order |
| Cycle counts | Count sheets |
| Putaway | Confirm GRN lines into bins |
| Lot stock | Batch / lot quantity and expiry |
| Reservations | Hold stock against a sales order |
| Barcode labels | Select items and print |

**Stock quantity moves only when these are posted:** sales invoice, purchase bill, GRN, transfer, adjustment, sales return, purchase return.

Gate entry, putaway, lot stock, reservations, bin stock, pick lists, cycle counts, scrap, job-worker stock, and import bills are working registers. They do not rewrite warehouse quantity by themselves.

Do not delete leftover adjustment `AD/26-27/00012` unless you intend to change Oxford shirt quantity in Main Godown.

---

## 9. Sales

| Desk | Use |
|---|---|
| Quotations | Offer to a customer |
| Orders | Sales orders (`SO/26-27/`) |
| Invoices | Tax invoices (`SI/26-27/`) |
| Packing | Packing lists |
| Dispatch | Outward dispatch |
| Delivery challans | Goods sent without invoice |
| Returns | Credit notes (`CN/26-27/`) |
| Debit notes | Extra charge on a customer |

An invoice can have many lines. Intra-state (party state 27) uses **CGST + SGST**. Other states use **IGST**.

Save as **draft** while you check. **Posted** is what hits stock, party balance, GST, and books.

If the customer would go over the credit limit, Clothin refuses the posted invoice.

---

## 10. Production, job work, quality

Production is general factory work, not only sewing. The same desks cover clothing, toys, and later products.

**Production:** Orders, Routing, Material issue, Work orders, Batches, Output, Packing, Rework, Scrap, WIP, FG receipts.

**Job work:** Orders, Challans, Receipts, Material at worker, ITC-04.

**Quality:** Inspections, Defects, NCR, CAPA.

**Merchandising:** Tech packs, Samples, Costing.

These registers keep the floor record. Warehouse quantity still moves through GRN, bills, invoices, transfers, adjustments, and returns.

---

## 11. Finance and books

Accounting is **derived** from posted sales, purchases, receipts, payments, returns, and journals. You do not re-enter those invoices as journals.

| Desk | Use |
|---|---|
| Receipts | Money in (`RV/26-27/`). Posted receipt reduces customer balance |
| Payments | Money out (`PV/26-27/`). Posted payment reduces what you owe the supplier |
| PDC register | Post-dated cheques: held, cleared, bounced |
| Contra | Cash ↔ bank |
| Expenses | Expense vouchers |
| Bank reconciliation | Match bank book to statement |
| Journals | Manual debit / credit |
| Ledgers | Party statement |
| Chart of accounts | Ledger list |
| Day book | All vouchers by date |
| Trial balance | Debit and credit must match |
| Profit and loss | Income and expense |
| Balance sheet | Assets and liabilities |
| TDS / TCS | Deduction register |
| Assets | Fixed assets |

Party ledgers use the same books engine.

### Tally

Finance → **Tally**.

1. In TallyPrime, enable the HTTP server (Help → Settings → Advanced Configuration). Usual port **9000**.
2. Enter Tally computer, port, and company name. **Save**.
3. **Test connection**. Tally must be open on this computer or the office network, with the company loaded.
4. **Send masters**, then **Send vouchers**.
5. If HTTP is off, **Download masters** and **Download vouchers**, then import the XML in Tally.

This is a local / LAN XML link, not a cloud Tally API. If Tally is not running, Test connection reports that Tally did not answer. File download still works.

---

## 12. GST

| Desk | Use |
|---|---|
| Summary | Output tax, input tax, payable for the selected month |
| GSTR-1 | Outward supplies |
| GSTR-3B | Monthly summary |
| GSTR-2B | Inward matching register |
| GSTR-9 | Annual register |
| ITC register | Input tax credit |
| E-invoice | IRN register, ready for a later push |
| E-way bills | E-way register |

GST summary opens on the **current month**. Seed invoices sit in earlier months (for example November 2026). Change the month to see those figures.

E-invoice, e-way, and GSTR screens are **registers**. Clothin does not file on GSTN, IRP, or a GSP from these screens.

Company GST on invoices uses Maharashtra **27**. Same state → CGST+SGST. Other state → IGST.

---

## 13. Reports

Sales, Purchase, Stock, Bin stock, Outstanding, Ageing, GST, Production.

Also:

- **Reorder** — items at or below reorder level, with suggested quantity
- **MRP** — production order quantity exploded through the BOM, against warehouse stock
- **HSN summary** — taxable value by HSN on posted sales and purchase bills
- **Item margin** — posted sales value less purchase cost
- **Credit control** — customer outstanding against credit limit

---

## 14. E-commerce and CRM

**E-commerce:** Channels, Orders, Settlements. These are working registers for marketplace orders. They are not a live marketplace connection.

**CRM:** Leads, Visits, Complaints, Commissions.

---

## 15. Settings

| Desk | Use |
|---|---|
| Company | Legal name, GSTIN, address |
| Users | Login roster: code, role, branch, active / inactive |
| Preferences | Invoice prefix and display choices |
| Numbering | Document series |
| Approvals | Approval rules |
| Audit trail | Who changed what |
| Period lock | Close a month (`YYYY-MM`) |

When a period is **locked**, Clothin refuses save or delete of documents dated in that month. The period-lock desk itself stays open so you can unlock.

Seed lock: **2025-10** is locked. **2026-12** is open.

---

## 16. Document status

Typical flow: **draft → posted → cancelled**.

- Draft: working copy. Stock and books ignore it.
- Posted: live. Stock, party balance, GST, and books use it.
- Cancelled: kept for the trail, not treated as live.

Some desks use their own words: open / putaway, held / cleared / bounced, reserved / released, locked / open.

Posted GRN lines are locked. Create a new receipt rather than rewriting a posted one.

---

## 17. What posts, and what does not

**Posts stock and / or party balance**

- Posted sales invoice, purchase bill, GRN
- Posted transfer, adjustment, sales return, purchase return
- Posted receipt, payment

**Does not move warehouse quantity**

- Gate, putaway, bins, lots, reservations, picks, counts
- Production and job-work registers, scrap
- Import bills, PDC, expenses, contra (except as accounting registers)
- Quotations, orders, packing, dispatch, challans

Books (trial balance, P&L, balance sheet) read posted documents. They do not keep a second set of balances.

---

## 18. Honest limits

- GST Fetch uses the house register, not the live GST portal.
- E-invoice, e-way, GSTR-2B are registers, not filed returns.
- Tally needs TallyPrime open with HTTP enabled. It is not a cloud connection.
- E-commerce desks are registers, not live marketplace APIs.
- POS is switched off in the menu.
- HR, attendance, and payroll are not part of this software.

---

## 19. Daily checklist

1. Sign in with your employee code.
2. Dashboard: low stock, pending POs, recent bills.
3. Gate / GRN / putaway for inward goods.
4. Invoices and receipts for outward sales.
5. Production output and scrap if the factory ran.
6. GST month, outstanding, credit control.
7. Trial balance: debit equals credit.
8. Sign out.

---

## 20. If something fails

| What you see | What to do |
|---|---|
| Sign in page | Enter employee code and password. Opening password is on the card. |
| Opening the books | Wait. The screen loads the company books from the API. |
| Books service could not complete | Confirm the API is running on port 4000, then refresh. |
| This desk is outside your role | Switch member, or ask an Owner. |
| Books are locked for YYYY-MM | Unlock that period in Settings → Period lock, or change the document date. |
| Party is over the credit limit | Collect outstanding, raise the limit, or save the invoice as draft. |
| Tally did not answer | Open TallyPrime, enable HTTP, load the company, check host and port. |
| GST summary shows ₹0.00 | Change the month to the month of the posted invoices. |

Open **Help → User manual** from the sidebar whenever you need this guide. Open **Help → Contact support** for Synentrix Technologies (phone +91 96502-36387, synentrixtechnologies@gmail.com). For a document trail: Settings → Audit trail, then the document number.

---

## 21. Desk index

Every live desk is in Help → User manual, with menu path and steps.

**Masters:** Parties, Items, Warehouses, Tax rates, Brands, Units, Size sets, Colours, Seasons, HSN / SAC, Materials, BOM, Price lists, Transporters, Sales agents, Payment terms, Bank accounts, Cost centres, Work centres, Job workers.

**Purchase:** Gate entry, Material purchase, Requisitions, RFQ, Landed cost, Import bills, Orders, GRN, Bills, Returns.

**Inventory:** Stock, Bins, Bin stock, Transfers, Adjustments, Pick lists, Cycle counts, Putaway, Lot stock, Reservations, Barcode labels.

**Sales:** Quotations, Orders, Invoices, Packing, Dispatch, Returns, Delivery challans, Debit notes.

**Production:** Orders, Routing, Material issue, Work orders, Batches, Output, Packing, Rework, Scrap, WIP, FG receipts.

**Job work:** Orders, Challans, Receipts, Material at worker, ITC-04.

**Quality:** Inspections, Defects, NCR, CAPA.

**Merchandising:** Tech packs, Samples, Costing.

**Finance:** Receipts, Payments, Ledgers, Chart of accounts, Journals, Day book, Trial balance, Profit and loss, Balance sheet, TDS / TCS, Assets, Contra, Expenses, Bank reconciliation, PDC register, Tally.

**GST:** Summary, GSTR-1, GSTR-3B, E-invoice, E-way bills, GSTR-2B, GSTR-9, ITC register.

**Reports:** Sales, Purchase, Stock, Bin stock, Outstanding, Ageing, GST, Production, Reorder, MRP, HSN summary, Item margin, Credit control.

**E-commerce:** Channels, Orders, Settlements.

**CRM:** Leads, Visits, Complaints, Commissions.

**Settings:** Company, Users, Preferences, Numbering, Approvals, Audit trail, Period lock.

**Help:** User manual, Contact support.
