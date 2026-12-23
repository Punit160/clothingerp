"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { PageHeader } from "@/components/erp/page-header";
import { ScreenSkeleton } from "@/components/erp/skeleton";
import { StatusBadge } from "@/components/erp/status-badge";
import { ConfirmDialog } from "@/components/erp/confirm-dialog";
import { UnsavedGuard } from "@/components/erp/unsaved-guard";
import { GrnFooter } from "@/components/screens/grn-footer";
import { GrnHeader } from "@/components/screens/grn-header";
import { GrnLines } from "@/components/screens/grn-lines";
import { Button } from "@/components/ui/button";
import { matchBarcode } from "@/lib/barcode";
import { binChoices, suggestBin } from "@/lib/bins";
import { blankGrn, emptyGrnLine, grnToForm } from "@/lib/grn";
import { isIntraState } from "@/lib/gst";
import { grnSchema, type GrnValues } from "@/lib/schemas";
import { messageOf } from "@/lib/utils";
import { company } from "@/mocks/company";
import { getGrn, saveGrn } from "@/services/grn";
import { listItems } from "@/services/items";
import { listParties } from "@/services/parties";
import { toast } from "@/stores/ui-store";
import type { DocStatus, Item, Party } from "@/types";

function firstMessage(value: unknown): string | undefined {
  if (!value || typeof value !== "object") return undefined;
  if ("message" in value && typeof value.message === "string" && value.message) return value.message;
  const entries = Array.isArray(value) ? value : Object.values(value);
  for (let index = 0; index < entries.length; index += 1) {
    const found = firstMessage(entries[index]);
    if (found) return found;
  }
  return undefined;
}

export function GrnScreen({ mode }: { mode: "create" | "edit" }) {
  const params = useParams<{ id: string }>();
  const docId = mode === "edit" ? params.id : undefined;
  return <GrnEditor key={docId ?? "new"} docId={docId} />;
}

function GrnEditor({ docId }: { docId?: string }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [missing, setMissing] = useState(false);
  const [number, setNumber] = useState("");
  const [parties, setParties] = useState<Party[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [cancelOpen, setCancelOpen] = useState(false);
  const form = useForm<GrnValues>({ resolver: zodResolver(grnSchema), defaultValues: blankGrn() });
  const { reset, control } = form;
  const { append, remove } = useFieldArray({ control, name: "lines", keyName: "fieldKey" });
  const lines = useWatch({ control: form.control, name: "lines" });
  const stateCode = useWatch({ control: form.control, name: "stateCode" });
  const status = useWatch({ control: form.control, name: "status" });
  const locked = status !== "draft";
  const intra = isIntraState(company.stateCode, stateCode);
  const warehouse = useWatch({ control: form.control, name: "warehouse" });

  useEffect(() => {
    let live = true;
    Promise.all([listParties(), listItems(), docId ? getGrn(docId) : Promise.resolve(null)]).then(([partyRows, itemRows, doc]) => {
      if (!live) return;
      setParties(partyRows);
      setItems(itemRows);
      if (docId && !doc) setMissing(true);
      if (doc) {
        setNumber(doc.number);
        reset(grnToForm(doc));
      }
      setReady(true);
    });
    return () => {
      live = false;
    };
  }, [docId, reset]);

  const fillLine = (index: number, item: Item, size: string, sku: string, barcode: string) => {
    form.setValue(`lines.${index}.itemId`, item.id, { shouldDirty: true, shouldValidate: true });
    form.setValue(`lines.${index}.sku`, sku, { shouldDirty: true });
    form.setValue(`lines.${index}.name`, item.name, { shouldDirty: true });
    form.setValue(`lines.${index}.hsn`, item.hsn, { shouldDirty: true });
    form.setValue(`lines.${index}.uom`, item.uom, { shouldDirty: true });
    form.setValue(`lines.${index}.size`, size, { shouldDirty: true });
    form.setValue(`lines.${index}.barcode`, barcode, { shouldDirty: true });
    form.setValue(`lines.${index}.rate`, item.purchasePrice, { shouldDirty: true, shouldValidate: true });
    form.setValue(`lines.${index}.gstRate`, item.gstRate, { shouldDirty: true, shouldValidate: true });
    form.setValue(`lines.${index}.bin`, suggestBin(item.name, item.line ?? item.category), { shouldDirty: true, shouldValidate: true });
  };

  const onBarcode = (index: number, code: string) => {
    const hit = matchBarcode(items, code);
    if (!hit) return false;
    fillLine(index, hit.item, hit.size, hit.sku, hit.barcode);
    return true;
  };

  const addLine = useCallback(() => append(emptyGrnLine()), [append]);

  const persist = (next: DocStatus) => {
    form.setValue("status", next);
    void form.handleSubmit(async (values) => {
      try {
        const saved = await saveGrn({ ...values, status: next }, docId);
        form.reset(grnToForm(saved));
        setNumber(saved.number);
        toast(next === "posted" ? "GRN posted" : next === "cancelled" ? "GRN cancelled" : "Draft saved");
        if (!docId) router.replace(`/purchase/grn/${saved.id}`);
      } catch (error) {
        toast(messageOf(error), "destructive");
      }
    }, (errors) => toast(firstMessage(errors) ?? "Check the highlighted fields", "destructive"))();
  };

  const saveRef = useRef(persist);
  saveRef.current = persist;
  const lockedRef = useRef(locked);
  lockedRef.current = locked;
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "s" || lockedRef.current) return;
      event.preventDefault();
      saveRef.current("draft");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (!ready) return <ScreenSkeleton />;
  if (missing) return <p className="p-4">This goods receipt is not on the books.</p>;

  const description = !stateCode ? "Supplier GSTIN fills from the party" : intra ? "Intra-state · CGST + SGST" : "Inter-state · IGST";

  return (
    <form className="grn-sheet flex h-full min-h-0 flex-col gap-6 overflow-hidden bg-background p-6 print:gap-0 print:bg-card print:p-0" onSubmit={(event) => event.preventDefault()}>
      <UnsavedGuard dirty={form.formState.isDirty} />
      <PageHeader
        inset
        title={number || "New goods receipt"}
        description={description}
        badge={<StatusBadge value={status} />}
        actions={
          <>
            <Button type="button" variant="outline" onClick={() => window.print()}>Print</Button>
            {status === "posted" ? <Button type="button" variant="outline" onClick={() => setCancelOpen(true)}>Cancel GRN</Button> : null}
            {status === "draft" ? (
              <>
                <span className="text-micro text-muted-foreground">Ctrl/⌘ S</span>
                <Button type="button" variant="outline" disabled={form.formState.isSubmitting} onClick={() => persist("draft")}>Save draft</Button>
                <Button type="button" disabled={form.formState.isSubmitting} onClick={() => persist("posted")}>Post</Button>
              </>
            ) : null}
          </>
        }
      />
      <div className="min-h-0 flex-1 space-y-6 overflow-auto overscroll-contain bg-background print:overflow-visible">
      <GrnHeader form={form} parties={parties} locked={locked} />
      <GrnLines
        lines={lines ?? []}
        errors={form.formState.errors}
        options={items.map((item) => ({ value: item.id, label: item.name, hint: item.code }))}
        bins={binChoices(warehouse)}
        intra={intra}
        locked={locked}
        register={form.register}
        onBarcode={onBarcode}
        onBin={(index, bin) => form.setValue(`lines.${index}.bin`, bin, { shouldDirty: true, shouldValidate: true })}
        onPick={(index, itemId) => {
          const item = items.find((row) => row.id === itemId);
          if (item) fillLine(index, item, item.sizes[0] ?? "", item.sku, item.barcode);
        }}
        onAdd={addLine}
        onRemove={(index) => ((lines ?? []).length === 1 ? form.setValue("lines", [emptyGrnLine()], { shouldDirty: true }) : remove(index))}
      />
      <GrnFooter lines={lines ?? []} stateCode={stateCode} />
      </div>
      <ConfirmDialog
        open={cancelOpen}
        title="Cancel this GRN?"
        body="Posted quantities will be taken back out of the warehouse."
        confirmLabel="Cancel GRN"
        destructive
        onOpenChange={setCancelOpen}
        onConfirm={() => {
          setCancelOpen(false);
          persist("cancelled");
        }}
      />
    </form>
  );
}
