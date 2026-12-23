import { addDays } from "@/lib/format";
import { branches } from "@/mocks/company";
import { seedItems } from "@/mocks/items";

export const DASHBOARD_AS_OF = "2026-11-21";

const parties = ["Mehta Garments", "Walk-in", "City Mart", "Delhi Styles", "Andheri Retail", "Lohar Traders"];

export type DashSale = {
  id: string;
  date: string;
  storeId: string;
  number: string;
  party: string;
  itemId: string;
  itemName: string;
  sku: string;
  qty: number;
  amount: number;
};

export type DashLot = {
  storeId: string;
  itemId: string;
  name: string;
  sku: string;
  qty: number;
  value: number;
  receivedOn: string;
  reorderLevel: number;
};

export type DashOrder = {
  id: string;
  number: string;
  date: string;
  storeId: string;
  supplier: string;
  amount: number;
  status: "pending" | "received";
};

const storeFactor = [1, 0.85, 0.6];

export const dashboardSales: DashSale[] = (() => {
  const sales: DashSale[] = [];
  let serial = 860;
  for (let ago = 0; ago < 60; ago += 1) {
    const date = addDays(DASHBOARD_AS_OF, -ago);
    branches.forEach((store, storeIndex) => {
      const bills = 1 + ((ago + storeIndex) % 3);
      for (let bill = 0; bill < bills; bill += 1) {
        const item = seedItems[(ago * 3 + bill + storeIndex * 5) % seedItems.length];
        const qty = 1 + ((ago + bill * 2 + storeIndex) % 6);
        serial += 1;
        sales.push({
          id: `dsl_${serial}`,
          date,
          storeId: store.id,
          number: `SI/26-27/${String(serial).padStart(5, "0")}`,
          party: parties[(ago + bill + storeIndex) % parties.length],
          itemId: item.id,
          itemName: item.name,
          sku: item.sku,
          qty,
          amount: Math.round(qty * item.salePrice * storeFactor[storeIndex]),
        });
      }
    });
  }
  return sales;
})();

const lotAges = [12, 40, 70, 120];
const lowAt = new Set(["andheri:itm_polo", "andheri:itm_shampoo", "bhiwandi:itm_rice", "bhiwandi:itm_watch", "kalbadevi:itm_polo"]);

export const dashboardLots: DashLot[] = branches.flatMap((store) =>
  seedItems.slice(0, 16).flatMap((item) =>
    lotAges.map((age) => {
      const low = lowAt.has(`${store.id}:${item.id}`);
      const qty = low ? Math.max(1, Math.round(item.reorderLevel / 8)) : Math.max(2, Math.round(item.reorderLevel / 2));
      return {
        storeId: store.id,
        itemId: item.id,
        name: item.name,
        sku: item.sku,
        qty,
        value: qty * item.purchasePrice,
        receivedOn: addDays(DASHBOARD_AS_OF, -age),
        reorderLevel: item.reorderLevel,
      };
    }),
  ),
);

export const dashboardOrders: DashOrder[] = [
  { id: "po1", number: "PO/26-27/0018", date: "2026-11-18", storeId: "kalbadevi", supplier: "Northloom Mills", amount: 186400, status: "pending" },
  { id: "po2", number: "PO/26-27/0019", date: "2026-11-16", storeId: "andheri", supplier: "Deccan Gold", amount: 92450, status: "pending" },
  { id: "po3", number: "PO/26-27/0020", date: "2026-11-12", storeId: "bhiwandi", supplier: "Surya Agro", amount: 54800, status: "pending" },
  { id: "po4", number: "PO/26-27/0021", date: "2026-11-09", storeId: "kalbadevi", supplier: "Hourglass", amount: 131200, status: "pending" },
  { id: "po5", number: "PO/26-27/0014", date: "2026-10-28", storeId: "andheri", supplier: "Yard & Co", amount: 76400, status: "pending" },
  { id: "po6", number: "PO/26-27/0011", date: "2026-10-12", storeId: "kalbadevi", supplier: "Ganga Loom", amount: 210000, status: "pending" },
  { id: "po7", number: "PO/26-27/0017", date: "2026-11-15", storeId: "kalbadevi", supplier: "Stride", amount: 88000, status: "received" },
  { id: "po8", number: "PO/26-27/0022", date: "2026-11-20", storeId: "bhiwandi", supplier: "Kiln Studio", amount: 41200, status: "pending" },
];
