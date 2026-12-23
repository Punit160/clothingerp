import { seedItems } from "@/mocks/items";
import type { StockRow } from "@/types";

const rows: [string, string, number][] = [
  ["itm_shirt", "Main Godown", 46],
  ["itm_shirt", "Andheri Store", 12],
  ["itm_kurta", "Main Godown", 38],
  ["itm_kurta", "Bhiwandi WH", 14],
  ["itm_jeans", "Main Godown", 22],
  ["itm_jeans", "Andheri Store", 8],
  ["itm_polo", "Andheri Store", 6],
  ["itm_saree", "Main Godown", 11],
  ["itm_linen", "Bhiwandi WH", 18],
  ["itm_rice", "Main Godown", 16],
  ["itm_rice", "Andheri Store", 6],
  ["itm_atta", "Main Godown", 54],
  ["itm_oil", "Main Godown", 80],
  ["itm_oil", "Andheri Store", 24],
  ["itm_dal", "Main Godown", 40],
  ["itm_sugar", "Main Godown", 90],
  ["itm_tea", "Main Godown", 36],
  ["itm_dish", "Andheri Store", 28],
  ["itm_shampoo", "Andheri Store", 8],
  ["itm_watch", "Andheri Store", 3],
  ["itm_shoes", "Main Godown", 16],
  ["itm_sheet", "Bhiwandi WH", 20],
  ["itm_mug", "Main Godown", 15],
  ["itm_belt", "Andheri Store", 12],
  ["itm_sun", "Andheri Store", 9],
  ["itm_yoga", "Main Godown", 11],
  ["itm_bottle", "Main Godown", 26],
];

const warehouses = ["Main Godown", "Andheri Store", "Bhiwandi WH"];
const known = new Set(rows.map((row) => row[0]));

export const seedStock: StockRow[] = [
  ...rows.map(([itemId, warehouse, qty], index) => ({ id: `stk_${index + 1}`, itemId, warehouse, qty })),
  ...seedItems
    .filter((item) => item.category === "Apparel" && !known.has(item.id))
    .map((item, index) => ({
      id: `stk_app_${index + 1}`,
      itemId: item.id,
      warehouse: warehouses[index % warehouses.length],
      qty: 4 + (index % 30),
    })),
];
