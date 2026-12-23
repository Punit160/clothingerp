"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm, type FieldErrors } from "react-hook-form";
import { FormActions } from "@/components/erp/form-actions";
import { FormSection } from "@/components/erp/form-section";
import { PageHeader } from "@/components/erp/page-header";
import { ScreenSkeleton } from "@/components/erp/skeleton";
import { Tabs } from "@/components/erp/tabs";
import { confirmLeave, UnsavedGuard } from "@/components/erp/unsaved-guard";
import { ItemGeneral, ItemImages, ItemPricing, ItemStock } from "@/components/screens/item-detail-tabs";
import { ItemVariants } from "@/components/screens/item-variants";
import { blankItem, itemToForm } from "@/lib/blank";
import { itemSchema, type ItemValues } from "@/lib/schemas";
import { buildVariants } from "@/lib/variants";
import { messageOf } from "@/lib/utils";
import { getItem, saveItem } from "@/services/items";
import { toast } from "@/stores/ui-store";

const tabs = [
  { id: "general", label: "General" },
  { id: "pricing", label: "Pricing" },
  { id: "variants", label: "Variants" },
  { id: "stock", label: "Stock settings" },
  { id: "images", label: "Images" },
];

export function ItemFormScreen({ mode }: { mode: "create" | "edit" }) {
  const params = useParams<{ id: string }>();
  const id = mode === "edit" ? params.id : "new";
  return <ItemEditor key={id} mode={mode} itemId={mode === "edit" ? params.id : undefined} />;
}

function tabFor(errors: FieldErrors<ItemValues>) {
  if (errors.code || errors.name || errors.brand || errors.hsn || errors.category || errors.uom || errors.gstRate) return "general";
  if (errors.mrp || errors.purchasePrice || errors.salePrice || errors.priceLists) return "pricing";
  if (errors.variants || errors.sizes || errors.colours) return "variants";
  if (errors.reorderLevel || errors.trackBatch || errors.trackExpiry || errors.openingQty) return "stock";
  if (errors.images) return "images";
  return null;
}

function ItemEditor({ mode, itemId }: { mode: "create" | "edit"; itemId?: string }) {
  const router = useRouter();
  const [ready, setReady] = useState(mode === "create");
  const [missing, setMissing] = useState(false);
  const [onHand, setOnHand] = useState(0);
  const [tab, setTab] = useState("general");
  const form = useForm<ItemValues>({ resolver: zodResolver(itemSchema), defaultValues: blankItem() });
  const { getValues, reset, setValue } = form;
  const code = form.watch("code");
  const sizes = form.watch("sizes");
  const colours = form.watch("colours");
  const dirty = form.formState.isDirty;
  const submitted = form.formState.isSubmitted;

  useEffect(() => {
    const current = getValues("variants");
    const next = buildVariants(code, sizes, colours, current);
    const same =
      next.length === current.length &&
      next.every((variant, index) => variant.sku === current[index]?.sku && variant.barcode === current[index]?.barcode && variant.size === current[index]?.size && variant.colour === current[index]?.colour);
    if (!same) setValue("variants", next, { shouldDirty: dirty, shouldValidate: submitted });
    if (getValues("sku") !== code) setValue("sku", code, { shouldDirty: false });
  }, [code, colours, dirty, getValues, setValue, sizes, submitted]);

  useEffect(() => {
    if (!itemId) return;
    let live = true;
    getItem(itemId).then((item) => {
      if (!live) return;
      if (!item) setMissing(true);
      else {
        reset(itemToForm(item));
        setOnHand(item.stock);
      }
      setReady(true);
    });
    return () => {
      live = false;
    };
  }, [itemId, reset]);

  const save = (andNew: boolean) =>
    form.handleSubmit(
      async (values) => {
        try {
          const saved = await saveItem({ ...values, code: values.code.trim().toUpperCase(), sku: values.code.trim().toUpperCase() }, itemId);
          toast("Item saved");
          if (andNew) {
            form.reset(blankItem());
            setOnHand(0);
            setTab("general");
            if (mode === "edit") router.push("/items/new");
            return;
          }
          const fresh = await getItem(saved.id);
          if (fresh) {
            form.reset(itemToForm(fresh));
            setOnHand(fresh.stock);
          }
          if (mode === "create") router.replace(`/items/${saved.id}`);
        } catch (error) {
          toast(messageOf(error), "destructive");
        }
      },
      (errors) => {
        const next = tabFor(errors);
        if (next) setTab(next);
      },
    )();

  if (!ready) return <ScreenSkeleton />;
  if (missing) return <p className="p-4">This item is not on the books.</p>;

  return (
    <form className="flex h-full min-h-0 flex-col gap-6 overflow-hidden bg-background p-6" onSubmit={(event) => event.preventDefault()}>
      <UnsavedGuard dirty={form.formState.isDirty} />
      <PageHeader
        inset
        title={mode === "create" ? "New item" : code || "Item"}
        description="Style, prices, variants, and stock"
        actions={<FormActions saving={form.formState.isSubmitting} onSave={() => save(false)} onSaveNew={() => save(true)} onCancel={() => confirmLeave() && router.push("/items")} />}
      />
      <Tabs tabs={tabs} value={tab} onChange={setTab} />
      <div className="min-h-0 flex-1 overflow-auto overscroll-contain bg-background">
        <FormSection title={tabs.find((entry) => entry.id === tab)?.label ?? "Item"}>
          {tab === "general" ? <ItemGeneral form={form} /> : null}
          {tab === "pricing" ? <ItemPricing form={form} /> : null}
          {tab === "variants" ? <ItemVariants form={form} /> : null}
          {tab === "stock" ? <ItemStock form={form} mode={mode} onHand={onHand} /> : null}
          {tab === "images" ? <ItemImages form={form} /> : null}
        </FormSection>
      </div>
    </form>
  );
}
