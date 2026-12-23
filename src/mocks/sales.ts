import { buildSeed, type SeedDoc } from "@/mocks/build-doc";

const specs: SeedDoc[] = [
  { number: "SI/26-27/00041", date: "2026-11-21", partyId: "pty_mehta", warehouse: "Andheri Store", status: "posted", notes: "Deliver before 6 pm", lines: [{ itemId: "itm_shirt", qty: 24, discountPct: 5 }, { itemId: "itm_jeans", qty: 10 }] },
  { number: "SI/26-27/00042", date: "2026-11-21", partyId: "pty_kirana", warehouse: "Main Godown", status: "posted", lines: [{ itemId: "itm_rice", qty: 20 }, { itemId: "itm_oil", qty: 40 }, { itemId: "itm_atta", qty: 15 }] },
  { number: "SI/26-27/00043", date: "2026-11-21", partyId: "pty_delhi", warehouse: "Main Godown", status: "posted", notes: "Interstate, IGST", lines: [{ itemId: "itm_kurta", qty: 18 }, { itemId: "itm_saree", qty: 6, discountPct: 3 }] },
  { number: "SI/26-27/00044", date: "2026-11-20", partyId: "pty_loom", warehouse: "Main Godown", status: "posted", lines: [{ itemId: "itm_linen", qty: 12 }, { itemId: "itm_sheet", qty: 8 }, { itemId: "itm_mug", qty: 6 }] },
  { number: "SI/26-27/00045", date: "2026-11-20", partyId: "pty_blr", warehouse: "Main Godown", status: "posted", lines: [{ itemId: "itm_rice", qty: 30 }, { itemId: "itm_dal", qty: 25 }, { itemId: "itm_tea", qty: 20 }] },
  { number: "SI/26-27/00046", date: "2026-11-18", partyId: "pty_chennai", warehouse: "Bhiwandi WH", status: "posted", lines: [{ itemId: "itm_saree", qty: 14 }, { itemId: "itm_kurta", qty: 20 }] },
  { number: "SI/26-27/00047", date: "2026-11-18", partyId: "pty_ahm", warehouse: "Main Godown", status: "posted", lines: [{ itemId: "itm_shirt", qty: 30, discountPct: 4 }, { itemId: "itm_polo", qty: 16 }] },
  { number: "SI/26-27/00048", date: "2026-11-02", partyId: "pty_jaipur", warehouse: "Andheri Store", status: "posted", lines: [{ itemId: "itm_watch", qty: 4 }, { itemId: "itm_sun", qty: 6 }, { itemId: "itm_belt", qty: 8 }] },
  { number: "SI/26-27/00049", date: "2026-10-28", partyId: "pty_hyd", warehouse: "Main Godown", status: "posted", lines: [{ itemId: "itm_oil", qty: 50 }, { itemId: "itm_sugar", qty: 40 }] },
  { number: "SI/26-27/00050", date: "2026-11-21", partyId: "pty_walkin", warehouse: "Andheri Store", status: "draft", lines: [{ itemId: "itm_shampoo", qty: 2 }, { itemId: "itm_bottle", qty: 1 }] },
  { number: "SI/26-27/00051", date: "2026-11-20", partyId: "pty_indore", warehouse: "Main Godown", status: "cancelled", notes: "Order withdrawn", lines: [{ itemId: "itm_shoes", qty: 12 }] },
];

export const seedSales = specs.map((spec) => buildSeed("sale", spec));
