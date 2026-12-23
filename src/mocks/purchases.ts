import { buildSeed, type SeedDoc } from "@/mocks/build-doc";

const specs: SeedDoc[] = [
  { number: "PB/26-27/00021", date: "2026-11-21", partyId: "pty_surat", warehouse: "Bhiwandi WH", status: "posted", notes: "Mill lot 18", lines: [{ itemId: "itm_shirt", qty: 80 }, { itemId: "itm_kurta", qty: 40 }, { itemId: "itm_linen", qty: 24 }] },
  { number: "PB/26-27/00022", date: "2026-11-20", partyId: "pty_kolkata", warehouse: "Main Godown", status: "posted", lines: [{ itemId: "itm_rice", qty: 100 }, { itemId: "itm_dal", qty: 60 }, { itemId: "itm_tea", qty: 40 }] },
  { number: "PB/26-27/00023", date: "2026-11-18", partyId: "pty_goa", warehouse: "Bhiwandi WH", status: "posted", lines: [{ itemId: "itm_sheet", qty: 30 }, { itemId: "itm_mug", qty: 20 }] },
  { number: "PB/26-27/00024", date: "2026-11-02", partyId: "pty_surat", warehouse: "Main Godown", status: "posted", lines: [{ itemId: "itm_jeans", qty: 36 }, { itemId: "itm_saree", qty: 12 }] },
  { number: "PB/26-27/00025", date: "2026-10-30", partyId: "pty_kolkata", warehouse: "Main Godown", status: "posted", lines: [{ itemId: "itm_oil", qty: 120 }, { itemId: "itm_sugar", qty: 80 }, { itemId: "itm_atta", qty: 50 }] },
  { number: "PB/26-27/00026", date: "2026-11-21", partyId: "pty_goa", warehouse: "Bhiwandi WH", status: "draft", lines: [{ itemId: "itm_sheet", qty: 10 }] },
];

export const seedPurchases = specs.map((spec) => buildSeed("purchase", spec));
