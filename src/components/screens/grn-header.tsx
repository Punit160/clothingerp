"use client";

import { Controller, type UseFormReturn } from "react-hook-form";
import { DateField } from "@/components/erp/date-field";
import { Field } from "@/components/erp/field";
import { FormSection } from "@/components/erp/form-section";
import { SearchSelect } from "@/components/erp/search-select";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { isIntraState } from "@/lib/gst";
import type { GrnValues } from "@/lib/schemas";
import { company } from "@/mocks/company";
import { readDb } from "@/services/memory";
import type { Party } from "@/types";

export function GrnHeader({ form, parties, locked }: { form: UseFormReturn<GrnValues>; parties: Party[]; locked: boolean }) {
  const supplierId = form.watch("supplierId");
  const stateCode = form.watch("stateCode");
  const supplier = parties.find((party) => party.id === supplierId);
  const intra = isIntraState(company.stateCode, stateCode);
  const suppliers = parties
    .filter((party) => party.type === "supplier" || party.type === "both")
    .map((party) => ({ value: party.id, label: party.name, hint: party.gstin || party.city }));

  return (
    <FormSection title="Receipt">
      <div className="grid grid-cols-4 gap-5">
        <Controller
          name="supplierId"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field label="Supplier" htmlFor="supplier" required error={fieldState.error?.message}>
              <SearchSelect
                id="supplier"
                autoFocus
                value={field.value}
                options={suppliers}
                placeholder="Search supplier"
                disabled={locked}
                onChange={(id) => {
                  field.onChange(id);
                  const party = parties.find((row) => row.id === id);
                  if (!party) return;
                  form.setValue("stateCode", party.stateCode, { shouldDirty: true, shouldValidate: true });
                }}
              />
            </Field>
          )}
        />
        <Controller
          name="date"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field label="Receipt date" htmlFor="date" required error={fieldState.error?.message}>
              <DateField id="date" name="Receipt date" value={field.value} disabled={locked} onChange={field.onChange} onInvalid={() => field.onChange("bad")} />
            </Field>
          )}
        />
        <Field label="PO reference" htmlFor="po">
          <Input id="po" list="grn-pos" placeholder="PO/26-27/0018" disabled={locked} {...form.register("poRef")} />
          <datalist id="grn-pos">
            {readDb().registers.filter((row) => row.module === "purchase-orders").map((order) => (
              <option key={order.id} value={order.number}>{order.values.party}</option>
            ))}
          </datalist>
        </Field>
        <Field label="Invoice no." htmlFor="invoiceNo" required error={form.formState.errors.invoiceNo?.message}>
          <Input id="invoiceNo" disabled={locked} {...form.register("invoiceNo")} />
        </Field>
        <Controller
          name="invoiceDate"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field label="Invoice date" htmlFor="invoiceDate" required error={fieldState.error?.message}>
              <DateField id="invoiceDate" name="Invoice date" value={field.value} disabled={locked} onChange={field.onChange} onInvalid={() => field.onChange("bad")} />
            </Field>
          )}
        />
        <Field label="Warehouse" htmlFor="warehouse" error={form.formState.errors.warehouse?.message}>
          <Select id="warehouse" disabled={locked} {...form.register("warehouse")}>
            {company.warehouses.map((warehouse) => <option key={warehouse}>{warehouse}</option>)}
          </Select>
        </Field>
        <Field label="GSTIN" hint={supplier ? (supplier.gstin ? "Filled from the supplier" : "Unregistered supplier") : "Select a supplier"}>
          <Input readOnly tabIndex={-1} value={supplier?.gstin ?? ""} placeholder="GSTIN" />
        </Field>
        <Field label="Tax split">
          <p className="flex h-row items-center px-2">{stateCode ? (intra ? "CGST + SGST" : "IGST") : "—"}</p>
        </Field>
        <input type="hidden" {...form.register("stateCode")} />
        <input type="hidden" {...form.register("status")} />
      </div>
    </FormSection>
  );
}
