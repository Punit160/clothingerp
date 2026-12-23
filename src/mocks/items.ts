import { extraApparel } from "@/mocks/apparel";
import { completeItem } from "@/lib/variants";
import type { Category, Item } from "@/types";

type Row = [string, string, string, string, Category, string, string, number, string, number, number, number, number];

const rows: Row[] = [
  ["itm_shirt", "APP-SHT-0042", "8901001000421", "Men's Oxford Shirt · Sky · M", "Apparel", "Northloom", "620520", 5, "PCS", 1299, 899, 540, 40],
  ["itm_kurta", "APP-KRT-0118", "8901001001188", "Women's Cotton Kurta · Ivory", "Apparel", "Northloom", "620442", 5, "PCS", 1899, 1290, 760, 25],
  ["itm_jeans", "APP-JNS-0204", "8901001002048", "Denim Jeans · Indigo · 32", "Apparel", "Yard & Co", "620342", 12, "PCS", 2499, 1699, 980, 20],
  ["itm_polo", "APP-PLO-0088", "8901001000884", "Kids Polo · Navy · 8Y", "Apparel", "Northloom", "610910", 5, "PCS", 799, 549, 310, 15],
  ["itm_saree", "APP-SAR-0301", "8901001003014", "Banarasi Cotton Saree", "Apparel", "Ganga Loom", "500720", 5, "PCS", 3499, 2490, 1540, 8],
  ["itm_linen", "APP-LIN-0155", "8901001001553", "Linen Shirt · White · L", "Apparel", "Yard & Co", "620590", 12, "PCS", 2199, 1490, 880, 12],
  ["itm_rice", "GRO-RIC-0005", "8902002000056", "Basmati Rice 5 kg", "Grocery", "Deccan Gold", "100630", 5, "PCS", 720, 640, 510, 40],
  ["itm_atta", "GRO-ATT-0010", "8902002000100", "Chakki Atta 10 kg", "Grocery", "Deccan Gold", "110100", 5, "PCS", 480, 430, 360, 30],
  ["itm_oil", "GRO-OIL-0001", "8902002000018", "Sunflower Oil 1 L", "Grocery", "Surya Agro", "151219", 5, "PCS", 165, 148, 126, 48],
  ["itm_dal", "GRO-DAL-0001", "8902002000216", "Toor Dal 1 kg", "Grocery", "Surya Agro", "071360", 5, "KG", 180, 162, 138, 25],
  ["itm_sugar", "GRO-SUG-0001", "8902002000315", "Sugar 1 kg", "Grocery", "Surya Agro", "170199", 5, "KG", 48, 44, 38, 40],
  ["itm_tea", "GRO-TEA-0250", "8902002002500", "Leaf Tea 250 g", "Grocery", "Hillbrew", "090230", 5, "PCS", 145, 128, 96, 20],
  ["itm_dish", "GRO-DSH-0500", "8902002005006", "Dishwash Liquid 500 ml", "Grocery", "BrightHome", "340250", 18, "PCS", 99, 86, 62, 18],
  ["itm_shampoo", "GRO-SHP-0180", "8902002001800", "Daily Shampoo 180 ml", "Grocery", "BrightHome", "330510", 18, "PCS", 189, 165, 112, 24],
  ["itm_watch", "LIF-WCH-0101", "8903003001017", "Analog Watch · Classic", "Lifestyle", "Hourglass", "910211", 18, "PCS", 3999, 2790, 1640, 8],
  ["itm_shoes", "LIF-SHO-0044", "8903003000447", "Canvas Sneakers · White", "Lifestyle", "Stride", "640411", 18, "PAIR", 2299, 1690, 980, 10],
  ["itm_sheet", "LIF-BED-0002", "8903003000027", "Cotton Bedsheet · Double", "Lifestyle", "Goa Linen", "630221", 5, "SET", 1499, 1090, 690, 12],
  ["itm_mug", "LIF-MUG-0004", "8903003000041", "Ceramic Mug Set of 4", "Lifestyle", "Kiln", "691200", 12, "SET", 899, 690, 420, 10],
  ["itm_belt", "LIF-BLT-0001", "8903003000119", "Leather Belt · Brown", "Lifestyle", "Stride", "420330", 12, "PCS", 1299, 890, 510, 8],
  ["itm_sun", "LIF-SUN-0007", "8903003000072", "Sunglasses · Tortoise", "Lifestyle", "Hourglass", "900410", 18, "PCS", 1599, 1190, 640, 6],
  ["itm_yoga", "LIF-YOG-0001", "8903003000195", "Yoga Mat 6 mm", "Lifestyle", "Kiln", "950691", 18, "PCS", 999, 749, 420, 8],
  ["itm_bottle", "LIF-BTL-1000", "8903003001000", "Steel Bottle 1 L", "Lifestyle", "Kiln", "732393", 18, "PCS", 799, 590, 340, 14],
];

const matrix: Record<string, { sizes: string[]; colours: string[] }> = {
  itm_shirt: { sizes: ["S", "M", "L", "XL"], colours: ["Sky", "White", "Pink"] },
  itm_kurta: { sizes: ["S", "M", "L", "XL"], colours: ["Ivory", "Maroon", "Green"] },
  itm_jeans: { sizes: ["30", "32", "34", "36"], colours: ["Indigo", "Black"] },
  itm_polo: { sizes: ["6Y", "8Y", "10Y"], colours: ["Navy", "Red"] },
  itm_saree: { sizes: ["Free"], colours: ["Red", "Gold", "Green"] },
  itm_linen: { sizes: ["S", "M", "L", "XL"], colours: ["White", "Sky", "Sand"] },
};

const legacy: Item[] = rows.map(([id, sku, barcode, name, category, brand, hsn, gstRate, uom, mrp, salePrice, purchasePrice, reorderLevel]) =>
  completeItem({
    id,
    sku,
    barcode,
    name,
    category,
    brand,
    hsn,
    gstRate,
    uom,
    mrp,
    salePrice,
    purchasePrice,
    reorderLevel,
    status: "active",
    ...matrix[id],
    images: id === "itm_shirt" ? [{ id: "img_shirt", name: "oxford-sky-front.jpg" }] : [],
  }),
);

export const toyItems: Item[] = [
  completeItem({
    id: "itm_bear",
    sku: "TOY-PLU-0001",
    barcode: "8904004000018",
    name: "Plush bear · Honey",
    aliases: "teddy, soft toy",
    line: "Toys",
    stream: "Trading",
    piecesPerBox: 12,
    category: "Toys",
    brand: "PlayTown",
    hsn: "950300",
    gstRate: 12,
    uom: "PCS",
    mrp: 799,
    salePrice: 549,
    purchasePrice: 280,
    reorderLevel: 24,
    status: "active",
    sizes: ["Free"],
    colours: ["Honey"],
  }),
  completeItem({
    id: "itm_blocks",
    sku: "TOY-BLK-0004",
    barcode: "8904004000049",
    name: "Building blocks · 48 piece",
    aliases: "blocks, construction set",
    line: "Toys",
    stream: "Manufacturing",
    piecesPerBox: 24,
    category: "Toys",
    brand: "Clothin Play",
    hsn: "950300",
    gstRate: 12,
    uom: "BOX",
    mrp: 1299,
    salePrice: 990,
    purchasePrice: 540,
    reorderLevel: 10,
    status: "active",
  }),
];

export const seedItems: Item[] = [...legacy, ...extraApparel];
