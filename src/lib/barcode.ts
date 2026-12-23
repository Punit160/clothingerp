import type { Item } from "@/types";

export function matchBarcode(items: Item[], raw: string) {
  const code = raw.trim();
  if (!code) return null;
  const needle = code.toLowerCase();
  for (const item of items) {
    const variant = item.variants.find((row) => row.barcode === code || row.sku.toLowerCase() === needle);
    if (variant) return { item, size: variant.size, sku: variant.sku, barcode: variant.barcode || code };
    if (item.barcode === code || item.sku.toLowerCase() === needle || item.code.toLowerCase() === needle) {
      return { item, size: item.sizes[0] ?? "", sku: item.sku, barcode: item.barcode || code };
    }
  }
  return null;
}
