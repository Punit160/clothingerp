import type { Item, ItemVariant } from "@/types";

export function variantSku(code: string, colour: string, size: string) {
  const colourCode = colour.replace(/[^A-Za-z0-9]/g, "").slice(0, 3).toUpperCase() || "CLR";
  const sizeCode = size.replace(/[^A-Za-z0-9]/g, "").toUpperCase() || "OS";
  return `${code}-${colourCode}-${sizeCode}`;
}

export function variantBarcode(code: string, colour: string, size: string) {
  let hash = 2166136261;
  for (const char of `${code}|${colour}|${size}`) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  const body = String(Math.abs(hash) % 10000000000).padStart(10, "0");
  return `890${body}`;
}

export function buildVariants(code: string, sizes: string[], colours: string[], current: ItemVariant[] = []): ItemVariant[] {
  const base = code.trim().toUpperCase() || "ITEM";
  return sizes.flatMap((size) =>
    colours.map((colour) => {
      const found = current.find((variant) => variant.size === size && variant.colour === colour);
      return {
        id: found?.id ?? `var_${base}_${colour}_${size}`.replace(/\s+/g, ""),
        size,
        colour,
        sku: variantSku(base, colour, size),
        barcode: variantBarcode(base, colour, size),
      };
    }),
  );
}

export function completeItem(item: Omit<Item, "code" | "priceLists" | "sizes" | "colours" | "variants" | "trackBatch" | "trackExpiry" | "images"> & Partial<Item>): Item {
  const code = (item.code ?? item.sku).toUpperCase();
  const sizes = item.sizes ?? [];
  const colours = item.colours ?? [];
  return {
    ...item,
    code,
    priceLists: item.priceLists ?? [
      { id: `${item.id}_retail`, name: "Retail", price: item.salePrice },
      { id: `${item.id}_wholesale`, name: "Wholesale", price: Math.round(item.salePrice * 0.92) },
    ],
    sizes,
    colours,
    variants: item.variants ?? buildVariants(code, sizes, colours),
    trackBatch: item.trackBatch ?? false,
    trackExpiry: item.trackExpiry ?? false,
    images: item.images ?? [],
  };
}
