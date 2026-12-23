import { company } from "@/mocks/company";
import { ledgerGroup, ledgerRows, openingVoucher, vouchers, type Voucher } from "@/services/books";

function xml(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

function tallyDate(iso: string) {
  return iso.replaceAll("-", "");
}

function envelope(report: string, messages: string, companyName: string, http: boolean) {
  const header = http
    ? `<HEADER><VERSION>1</VERSION><TALLYREQUEST>Import</TALLYREQUEST><TYPE>Data</TYPE><ID>${report}</ID></HEADER>`
    : `<HEADER><TALLYREQUEST>Import Data</TALLYREQUEST></HEADER>`;
  return `<?xml version="1.0" encoding="UTF-8"?>
<ENVELOPE>
  ${header}
  <BODY>
    <IMPORTDATA>
      <REQUESTDESC>
        <REPORTNAME>${report}</REPORTNAME>
        <STATICVARIABLES><SVCURRENTCOMPANY>${xml(companyName)}</SVCURRENTCOMPANY></STATICVARIABLES>
      </REQUESTDESC>
      <REQUESTDATA>
${messages}
      </REQUESTDATA>
    </IMPORTDATA>
  </BODY>
</ENVELOPE>
`;
}

export function tallyCompaniesRequest() {
  return `<?xml version="1.0" encoding="UTF-8"?>
<ENVELOPE>
  <HEADER><VERSION>1</VERSION><TALLYREQUEST>Export</TALLYREQUEST><TYPE>Collection</TYPE><ID>List of Companies</ID></HEADER>
  <BODY><DESC><STATICVARIABLES><SVEXPORTFORMAT>$$SysName:XML</SVEXPORTFORMAT></STATICVARIABLES></DESC></BODY>
</ENVELOPE>
`;
}

export function tallyTrialRequest(companyName: string) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<ENVELOPE>
  <HEADER><VERSION>1</VERSION><TALLYREQUEST>Export</TALLYREQUEST><TYPE>Data</TYPE><ID>Trial Balance</ID></HEADER>
  <BODY><DESC><STATICVARIABLES><SVEXPORTFORMAT>$$SysName:XML</SVEXPORTFORMAT><SVCURRENTCOMPANY>${xml(companyName)}</SVCURRENTCOMPANY></STATICVARIABLES></DESC></BODY>
</ENVELOPE>
`;
}

export function tallyMasters(companyName = company.legalName, http = false) {
  const opening = new Map(openingVoucher().lines.map((line) => [line.ledger, line.debit - line.credit]));
  const names = Array.from(new Set([...ledgerRows().map((row) => row.name), ...Array.from(opening.keys())])).sort((a, b) => a.localeCompare(b));
  const messages = names.map((name) => {
    const balance = opening.get(name) ?? 0;
    return `        <TALLYMESSAGE xmlns:UDF="TallyUDF">
          <LEDGER NAME="${xml(name)}" ACTION="Create">
            <NAME>${xml(name)}</NAME>
            <PARENT>${xml(ledgerGroup(name))}</PARENT>
            <OPENINGBALANCE>${balance.toFixed(2)}</OPENINGBALANCE>
          </LEDGER>
        </TALLYMESSAGE>`;
  }).join("\n");
  return envelope("All Masters", messages, companyName, http);
}

function voucherXml(voucher: Voucher) {
  const entries = voucher.lines.map((line) => {
    const debit = line.debit > 0;
    const amount = debit ? -line.debit : line.credit;
    return `          <ALLLEDGERENTRIES.LIST>
            <LEDGERNAME>${xml(line.ledger)}</LEDGERNAME>
            <ISDEEMEDPOSITIVE>${debit ? "Yes" : "No"}</ISDEEMEDPOSITIVE>
            <AMOUNT>${amount.toFixed(2)}</AMOUNT>
          </ALLLEDGERENTRIES.LIST>`;
  }).join("\n");
  return `        <TALLYMESSAGE xmlns:UDF="TallyUDF">
          <VOUCHER VCHTYPE="${xml(voucher.type)}" ACTION="Create">
            <DATE>${tallyDate(voucher.date)}</DATE>
            <VOUCHERTYPENAME>${xml(voucher.type)}</VOUCHERTYPENAME>
            <VOUCHERNUMBER>${xml(voucher.number)}</VOUCHERNUMBER>
            <PARTYLEDGERNAME>${xml(voucher.party)}</PARTYLEDGERNAME>
            <NARRATION>${xml(voucher.narration)}</NARRATION>
${entries}
          </VOUCHER>
        </TALLYMESSAGE>`;
}

export function tallyVouchers(companyName = company.legalName, http = false) {
  return envelope("Vouchers", vouchers().map(voucherXml).join("\n"), companyName, http);
}

export function downloadXml(filename: string, body: string) {
  const blob = new Blob([body], { type: "application/xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
