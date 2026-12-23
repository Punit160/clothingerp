"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { Field } from "@/components/erp/field";
import { FormActions } from "@/components/erp/form-actions";
import { FormSection } from "@/components/erp/form-section";
import { LineItemsGrid } from "@/components/erp/line-items-grid";
import { PageHeader } from "@/components/erp/page-header";
import { ScreenSkeleton } from "@/components/erp/skeleton";
import { SearchSelect } from "@/components/erp/search-select";
import { TotalsFooter } from "@/components/erp/totals-footer";
import { confirmLeave, UnsavedGuard } from "@/components/erp/unsaved-guard";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { DateField } from "@/components/erp/date-field";
import { blankInvoice, emptyLine, invoiceToForm } from "@/lib/blank";
import { formatINR } from "@/lib/format";
import { calcDocument, isIntraState } from "@/lib/gst";
import { invoiceSchema, type InvoiceValues } from "@/lib/schemas";
import { INDIA_STATES, stateByName } from "@/lib/states";
import { company } from "@/mocks/company";
import { messageOf } from "@/lib/utils";
import { docPath, getDoc, saveDoc } from "@/services/documents";
import { listItems } from "@/services/items";
import { listParties } from "@/services/parties";
import { toast } from "@/stores/ui-store";
import type { DocKind, ItemRow, Party } from "@/types";

const labels = { sale: "sales invoice", purchase: "purchase bill" } as const;

export function InvoiceScreen({ kind, mode }: { kind: DocKind; mode: "create" | "edit" }) {
  const params = useParams<{ id: string }>();
  const docId = mode === "edit" ? params.id : undefined;
  return <InvoiceEditor key={docId ?? "new"} kind={kind} mode={mode} docId={docId} />;
}

function InvoiceEditor({ kind, mode, docId }: { kind: DocKind; mode: "create" | "edit"; docId?: string }) {
  const router = useRouter();
  const [ready, setReady] = useState(mode === "create");
  const [missing, setMissing] = useState(false);
  const [number, setNumber] = useState("");
  const [parties, setParties] = useState<Party[]>([]);
  const [items, setItems] = useState<ItemRow[]>([]);
  const form = useForm<InvoiceValues>({ resolver: zodResolver(invoiceSchema), defaultValues: blankInvoice() });
  const { reset } = form;
  const { append, remove } = useFieldArray({ control: form.control, name: "lines", keyName: "fieldKey" });
  const lines = useWatch({ control: form.control, name: "lines" }) ?? [];
  const stateCode = useWatch({ control: form.control, name: "stateCode" });
  const partyId = useWatch({ control: form.control, name: "partyId" });
  const totals = calcDocument(lines, company.stateCode, stateCode || company.stateCode);
  const intra = isIntraState(company.stateCode, stateCode || company.stateCode);

  useEffect(() => {
    listParties().then(setParties);
    listItems().then(setItems);
  }, []);

  useEffect(() => {
    if (!docId) return;
    let live = true;
    getDoc(kind, docId).then((doc) => {
      if (!live) return;
      if (!doc) setMissing(true);
      else {
        reset(invoiceToForm(doc));
        setNumber(doc.number);
      }
      setReady(true);
    });
    return () => {
      live = false;
    };
  }, [docId, kind, reset]);

  const partyOptions = parties
    .filter((party) => (party.status === "active" || party.id === partyId) && (kind === "sale" ? party.type !== "supplier" : party.type !== "customer"))
    .map((party) => ({ value: party.id, label: party.name, hint: party.gstin || "URP" }));
  const itemOptions = items
    .filter((item) => item.status === "active" || lines.some((line) => line.itemId === item.id))
    .map((item) => ({ value: item.id, label: item.name, hint: item.sku }));
  const selected = parties.find((party) => party.id === partyId);

  const save = (andNew: boolean) =>
    form.handleSubmit(async (values) => {
      try {
        const saved = await saveDoc(kind, values, docId);
        toast(`${saved.number} saved`);
        if (andNew) {
          form.reset(blankInvoice());
          setNumber("");
          if (mode === "edit") router.push(`${docPath(kind)}/new`);
          return;
        }
        form.reset(invoiceToForm(saved));
        setNumber(saved.number);
        if (mode === "create") router.replace(docPath(kind, saved.id));
      } catch (error) {
        toast(messageOf(error), "destructive");
      }
    })();

  if (!ready) return <ScreenSkeleton />;
  if (missing) return <p className="p-4">This document is not on the books.</p>;

  return (
    <form className="flex h-full min-h-0 flex-col gap-6 overflow-hidden bg-background p-6" onSubmit={(event) => event.preventDefault()}>
      <UnsavedGuard dirty={form.formState.isDirty} />
      <PageHeader
        inset
        title={number || `New ${labels[kind]}`}
        description={intra ? "Intra-state · CGST + SGST" : "Inter-state · IGST"}
        actions={<FormActions saving={form.formState.isSubmitting} onSave={() => save(false)} onSaveNew={() => save(true)} onCancel={() => confirmLeave() && router.push(docPath(kind))} />}
      />
      <div className="min-h-0 flex-1 space-y-6 overflow-auto overscroll-contain bg-background">
      <FormSection title="Document">
      <div className="grid grid-cols-4 gap-5">
        <Controller
          name="partyId"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field label="Party" htmlFor="party" required error={fieldState.error?.message} hint={selected ? `Outstanding ${formatINR(selected.balance)}` : undefined}>
              <SearchSelect id="party" autoFocus value={field.value} options={partyOptions} placeholder="Select party" onChange={(id) => {
                field.onChange(id);
                const party = parties.find((row) => row.id === id);
                if (!party) return;
                form.setValue("placeOfSupply", party.state, { shouldDirty: true, shouldValidate: true });
                form.setValue("stateCode", party.stateCode, { shouldDirty: true });
              }} />
            </Field>
          )}
        />
        <Controller
          name="date"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field label="Date" htmlFor="date" required error={fieldState.error?.message}>
              <DateField id="date" value={field.value} onChange={field.onChange} onInvalid={() => field.onChange("bad")} />
            </Field>
          )}
        />
        <Field label="Place of supply" htmlFor="place" required error={form.formState.errors.placeOfSupply?.message}>
          <Select id="place" value={form.watch("placeOfSupply")} onChange={(event) => {
            const state = stateByName(event.target.value);
            form.setValue("placeOfSupply", event.target.value, { shouldDirty: true, shouldValidate: true });
            if (state) form.setValue("stateCode", state.code, { shouldDirty: true });
          }}>
            {INDIA_STATES.map((state) => <option key={state.code} value={state.name}>{state.code} · {state.name}</option>)}
          </Select>
        </Field>
        <Field label="Warehouse" htmlFor="warehouse">
          <Select id="warehouse" {...form.register("warehouse")}>{company.warehouses.map((warehouse) => <option key={warehouse}>{warehouse}</option>)}</Select>
        </Field>
        <Field label="Status" htmlFor="status">
          <Select id="status" {...form.register("status")}>
            <option value="posted">Posted</option>
            <option value="draft">Draft</option>
            <option value="cancelled">Cancelled</option>
          </Select>
        </Field>
        <Field label="GSTIN" hint={selected?.gstin ? "Registered" : "Unregistered"}>
          <p className="flex h-control items-center rounded-md border border-input bg-muted px-3">{selected?.gstin || "—"}</p>
        </Field>
        <Field label="Tax split">
          <p className="flex h-control items-center rounded-md border border-input bg-muted px-3">{intra ? "CGST + SGST" : "IGST"}</p>
        </Field>
        <Field label="Notes" htmlFor="notes">
          <Input id="notes" {...form.register("notes")} />
        </Field>
        <input type="hidden" {...form.register("stateCode")} />
      </div>
      </FormSection>
      <LineItemsGrid
        lines={lines}
        register={form.register}
        errors={form.formState.errors}
        options={itemOptions}
        intra={intra}
        onPick={(index, itemId) => {
          const item = items.find((row) => row.id === itemId);
          if (!item) return;
          form.setValue(`lines.${index}.itemId`, item.id, { shouldDirty: true, shouldValidate: true });
          form.setValue(`lines.${index}.sku`, item.sku, { shouldDirty: true });
          form.setValue(`lines.${index}.name`, item.name, { shouldDirty: true });
          form.setValue(`lines.${index}.hsn`, item.hsn, { shouldDirty: true });
          form.setValue(`lines.${index}.uom`, item.uom, { shouldDirty: true });
          form.setValue(`lines.${index}.gstRate`, item.gstRate, { shouldDirty: true, shouldValidate: true });
          form.setValue(`lines.${index}.rate`, kind === "sale" ? item.salePrice : item.purchasePrice, { shouldDirty: true, shouldValidate: true });
        }}
        onAdd={() => append(emptyLine())}
        onRemove={(index) => (lines.length === 1 ? form.setValue("lines", [emptyLine()], { shouldDirty: true }) : remove(index))}
      />
      <TotalsFooter totals={totals} />
      </div>
    </form>
  );
}
