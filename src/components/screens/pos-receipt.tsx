import { Money } from "@/components/erp/money";
import { formatDate } from "@/lib/format";
import { isIntraState, splitLine } from "@/lib/gst";
import { tenderLabel } from "@/lib/pos";
import { company } from "@/mocks/company";
import type { PosBill } from "@/types";

export function PosReceipt({ bill }: { bill: PosBill | null }) {
  if (!bill) return null;
  const intra = isIntraState(company.stateCode, bill.stateCode);
  return (
    <section className="hidden print:block bg-card p-4 text-foreground">
      <h1 className="text-title font-semibold">{company.tradeName}</h1>
      <p>{company.address}</p>
      <p>GSTIN {company.gstin}</p>
      <p className="mt-2 font-medium">{bill.number} · {formatDate(bill.date)}</p>
      <p>{bill.customerName}</p>
      <table className="mt-3 w-full">
        <tbody>
          {bill.lines.map((line) => (
            <tr key={line.id}>
              <td>{line.name}{line.size ? ` · ${line.size}` : ""} × {line.qty}</td>
              <td className="text-right"><Money value={splitLine(line, intra).amount} /></td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-right text-title font-semibold">Total <Money value={bill.total} /></p>
      <p className="text-right">{bill.tenders.map((tender) => `${tenderLabel(tender.mode)} ${tender.amount.toFixed(2)}`).join(" · ")}</p>
    </section>
  );
}
