"use client";

import { useState } from "react";
import type { UseFormReturn } from "react-hook-form";
import { Field } from "@/components/erp/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ItemValues } from "@/lib/schemas";

export function ItemVariants({ form }: { form: UseFormReturn<ItemValues> }) {
  const [sizeText, setSizeText] = useState("");
  const [colourText, setColourText] = useState("");
  const sizes = form.watch("sizes");
  const colours = form.watch("colours");
  const variants = form.watch("variants");

  const add = (kind: "sizes" | "colours", value: string, clear: () => void) => {
    const next = value.trim();
    if (!next || form.getValues(kind).some((entry) => entry.toLowerCase() === next.toLowerCase())) return;
    form.setValue(kind, [...form.getValues(kind), next], { shouldDirty: true, shouldValidate: true });
    clear();
  };

  const remove = (kind: "sizes" | "colours", value: string) => {
    form.setValue(kind, form.getValues(kind).filter((entry) => entry !== value), { shouldDirty: true, shouldValidate: true });
  };

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-end gap-2">
        <Field label="Size" htmlFor="size-entry">
          <Input id="size-entry" value={sizeText} onChange={(event) => setSizeText(event.target.value)} onKeyDown={(event) => event.key === "Enter" && (event.preventDefault(), add("sizes", sizeText, () => setSizeText("")))} />
        </Field>
        <Button variant="outline" onClick={() => add("sizes", sizeText, () => setSizeText(""))}>Add size</Button>
        <Field label="Colour" htmlFor="colour-entry">
          <Input id="colour-entry" value={colourText} onChange={(event) => setColourText(event.target.value)} onKeyDown={(event) => event.key === "Enter" && (event.preventDefault(), add("colours", colourText, () => setColourText("")))} />
        </Field>
        <Button variant="outline" onClick={() => add("colours", colourText, () => setColourText(""))}>Add colour</Button>
      </div>
      <div className="flex flex-wrap gap-2">
        {sizes.map((size) => (
          <button key={size} type="button" className="h-row rounded-md border border-border px-2" onClick={() => remove("sizes", size)}>{size} ×</button>
        ))}
        {colours.map((colour) => (
          <button key={colour} type="button" className="h-row rounded-md border border-border px-2" onClick={() => remove("colours", colour)}>{colour} ×</button>
        ))}
      </div>
      {sizes.length === 0 || colours.length === 0 ? (
        <p className="text-muted-foreground">Add a size and a colour. Each cell gets a SKU and barcode from the item code.</p>
      ) : (
        <div className="overflow-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-border text-micro uppercase tracking-wide text-muted-foreground">
                <th className="h-row px-2 text-left font-medium">Size</th>
                {colours.map((colour) => (
                  <th key={colour} className="px-2 text-left font-medium">{colour}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sizes.map((size) => (
                <tr key={size} className="border-b border-border">
                  <td className="h-row px-2 font-medium">{size}</td>
                  {colours.map((colour) => {
                    const variant = variants.find((entry) => entry.size === size && entry.colour === colour);
                    return (
                      <td key={colour} className="px-2 py-1">
                        <p>{variant?.sku}</p>
                        <p className="text-micro text-muted-foreground">{variant?.barcode}</p>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
