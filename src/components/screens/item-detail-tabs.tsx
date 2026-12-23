"use client";

import type { UseFormReturn } from "react-hook-form";
import { useFieldArray } from "react-hook-form";
import { Field } from "@/components/erp/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { formatQty } from "@/lib/format";
import { CATEGORIES, GST_RATES, TRADE_LINES, TRADE_STREAMS, UOMS, type ItemValues } from "@/lib/schemas";
import { company } from "@/mocks/company";
import { uid } from "@/lib/utils";

export function ItemGeneral({ form }: { form: UseFormReturn<ItemValues> }) {
  return (
    <div className="grid max-w-5xl grid-cols-3 gap-5">
      <Field label="Code" htmlFor="code" required error={form.formState.errors.code?.message}><Input id="code" autoFocus {...form.register("code")} /></Field>
      <Field label="Name" htmlFor="name" required error={form.formState.errors.name?.message} className="col-span-2"><Input id="name" {...form.register("name")} /></Field>
      <Field label="Aliases" htmlFor="aliases" error={form.formState.errors.aliases?.message} hint="Other names, separated by commas" className="col-span-3">
        <Input id="aliases" placeholder="Oxford, formal shirt" {...form.register("aliases")} />
      </Field>
      <Field label="Line" htmlFor="line" error={form.formState.errors.line?.message}>
        <Select id="line" {...form.register("line")}>{TRADE_LINES.map((line) => <option key={line}>{line}</option>)}</Select>
      </Field>
      <Field label="Stream" htmlFor="stream" error={form.formState.errors.stream?.message}>
        <Select id="stream" {...form.register("stream")}>{TRADE_STREAMS.map((stream) => <option key={stream}>{stream}</option>)}</Select>
      </Field>
      <Field label="Pieces in a box" htmlFor="piecesPerBox" error={form.formState.errors.piecesPerBox?.message}>
        <Input id="piecesPerBox" type="number" step="1" {...form.register("piecesPerBox", { valueAsNumber: true })} />
      </Field>
      <Field label="Category" htmlFor="category" error={form.formState.errors.category?.message}>
        <Select id="category" {...form.register("category")}>{CATEGORIES.map((item) => <option key={item}>{item}</option>)}</Select>
      </Field>
      <Field label="Brand" htmlFor="brand" required error={form.formState.errors.brand?.message}><Input id="brand" {...form.register("brand")} /></Field>
      <Field label="UOM" htmlFor="uom" error={form.formState.errors.uom?.message}>
        <Select id="uom" {...form.register("uom")}>{UOMS.map((uom) => <option key={uom}>{uom}</option>)}</Select>
      </Field>
      <Field label="HSN" htmlFor="hsn" required error={form.formState.errors.hsn?.message}><Input id="hsn" {...form.register("hsn")} /></Field>
      <Field label="GST %" htmlFor="gst" error={form.formState.errors.gstRate?.message}>
        <Select id="gst" {...form.register("gstRate", { valueAsNumber: true })}>{GST_RATES.map((rate) => <option key={rate} value={rate}>{rate}%</option>)}</Select>
      </Field>
      <Field label="Status" htmlFor="status">
        <Select id="status" {...form.register("status")}><option value="active">Active</option><option value="inactive">Inactive</option></Select>
      </Field>
      <input type="hidden" {...form.register("sku")} />
      <input type="hidden" {...form.register("barcode")} />
    </div>
  );
}

export function ItemPricing({ form }: { form: UseFormReturn<ItemValues> }) {
  const lists = useFieldArray({ control: form.control, name: "priceLists" });
  return (
    <div className="grid max-w-5xl gap-5">
      <div className="grid grid-cols-3 gap-5">
        <Field label="MRP" htmlFor="mrp" error={form.formState.errors.mrp?.message}><Input id="mrp" type="number" step="0.01" {...form.register("mrp", { valueAsNumber: true })} /></Field>
        <Field label="Purchase price" htmlFor="purchase" error={form.formState.errors.purchasePrice?.message}><Input id="purchase" type="number" step="0.01" {...form.register("purchasePrice", { valueAsNumber: true })} /></Field>
        <Field label="Selling price" htmlFor="sale" error={form.formState.errors.salePrice?.message}><Input id="sale" type="number" step="0.01" {...form.register("salePrice", { valueAsNumber: true })} /></Field>
      </div>
      <div className="grid gap-2">
        <div className="flex items-center justify-between">
          <h3 className="text-micro font-medium uppercase tracking-wide text-muted-foreground">Price lists</h3>
          <Button variant="outline" onClick={() => lists.append({ id: uid("pl"), name: "", price: 0 })}>Add price list</Button>
        </div>
        {lists.fields.map((field, index) => (
          <div key={field.id} className="grid grid-cols-3 items-end gap-2">
            <Field label="Name" htmlFor={`pl-name-${index}`} error={form.formState.errors.priceLists?.[index]?.name?.message}>
              <Input id={`pl-name-${index}`} {...form.register(`priceLists.${index}.name`)} />
            </Field>
            <Field label="Price" htmlFor={`pl-price-${index}`} error={form.formState.errors.priceLists?.[index]?.price?.message}>
              <Input id={`pl-price-${index}`} type="number" step="0.01" {...form.register(`priceLists.${index}.price`, { valueAsNumber: true })} />
            </Field>
            <Button variant="ghost" onClick={() => lists.remove(index)}>Remove</Button>
            <input type="hidden" {...form.register(`priceLists.${index}.id`)} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ItemStock({ form, mode, onHand }: { form: UseFormReturn<ItemValues>; mode: "create" | "edit"; onHand: number }) {
  return (
    <div className="grid max-w-5xl grid-cols-3 gap-5">
      <Field label="Reorder level" htmlFor="reorder" error={form.formState.errors.reorderLevel?.message}>
        <Input id="reorder" type="number" step="1" {...form.register("reorderLevel", { valueAsNumber: true })} />
      </Field>
      {mode === "create" ? (
        <>
          <Field label="Opening stock" htmlFor="opening" error={form.formState.errors.openingQty?.message}><Input id="opening" type="number" step="any" {...form.register("openingQty", { valueAsNumber: true })} /></Field>
          <Field label="Warehouse" htmlFor="warehouse">
            <Select id="warehouse" {...form.register("warehouse")}>{company.warehouses.map((warehouse) => <option key={warehouse}>{warehouse}</option>)}</Select>
          </Field>
        </>
      ) : (
        <Field label="On hand" hint="Adjust quantity from Stock"><p className="flex h-row items-center px-2">{formatQty(onHand)}</p></Field>
      )}
      <label className="flex h-row items-center gap-2">
        <input type="checkbox" {...form.register("trackBatch")} /> Track batches
      </label>
      <label className="flex h-row items-center gap-2">
        <input type="checkbox" {...form.register("trackExpiry")} /> Track expiry
      </label>
      {form.formState.errors.trackExpiry ? <p className="text-micro text-destructive">{form.formState.errors.trackExpiry.message}</p> : null}
    </div>
  );
}

export function ItemImages({ form }: { form: UseFormReturn<ItemValues> }) {
  const images = useFieldArray({ control: form.control, name: "images" });
  return (
    <div className="grid max-w-3xl gap-5">
      <Field label="Upload" htmlFor="images" hint="Image names are stored with the item">
        <Input
          id="images"
          type="file"
          accept="image/*"
          multiple
          onChange={(event) => {
            Array.from(event.target.files ?? []).forEach((file) => images.append({ id: uid("img"), name: file.name }));
            event.target.value = "";
          }}
        />
      </Field>
      <div className="grid grid-cols-4 gap-2">
        {images.fields.map((image, index) => (
          <div key={image.id} className="rounded-md border border-border p-2">
            <div className="flex h-[var(--size-date)] items-center justify-center rounded-sm bg-muted text-micro text-muted-foreground">Image</div>
            <p className="mt-1 truncate" title={image.name}>{image.name}</p>
            <Button variant="ghost" onClick={() => images.remove(index)}>Remove</Button>
            <input type="hidden" {...form.register(`images.${index}.id`)} />
            <input type="hidden" {...form.register(`images.${index}.name`)} />
          </div>
        ))}
      </div>
      {images.fields.length === 0 ? <p className="text-muted-foreground">No images yet.</p> : null}
    </div>
  );
}
