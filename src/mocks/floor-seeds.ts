export const FLOOR_SEEDS: Record<string, Record<string, [string, string]>> = {
  "work-centres": { code: ["CTA", "CTB"], name: ["Centre A", "Centre B"], kind: ["Make", "Pack"], incharge: ["Ramesh Jadhav", "Imran Shaikh"] },
  "job-workers": { code: ["LHR", "SRT"], name: ["Lohar Mills", "Surat Textile Hub"], gstin: ["27AABCL4455P1Z9", "24AABCS9012G1Z8"], process: ["Assemble", "Print"], city: ["Mumbai", "Surat"], phone: ["9820011101", "9820011102"] },
  putaway: { grn: ["GRN/26-27/00012", "GRN/26-27/00011"] },
  "lot-stock": { lot: ["LOT-221", "LOT-228"] },
  reservations: { party: ["Mehta Garments", "Delhi Styles"], so: ["SO/26-27/00018", "SO/26-27/00022"] },
  scrap: { centre: ["Centre A", "Centre B"], reason: ["Process loss", "QC reject"] },
  "job-stock": { party: ["Lohar Mills", "Surat Textile Hub"], challan: ["DC/26-27/00001", "DC/26-27/00002"] },
  imports: { party: ["PlayTown Distributors", "PlayTown Distributors"], boe: ["BE/441290", "BE/441318"], duty: ["18600", "9400"] },
  pdc: { party: ["Mehta Garments", "Delhi Styles"], cheque: ["441201", "441288"], amount: ["75000", "42000"], due: ["2026-12-05", "2026-12-12"] },
  "period-lock": { period: ["2025-10", "2026-12"], lockedBy: ["Asha More", "Punit Sukhija"] },
};
