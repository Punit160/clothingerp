"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { DateField } from "@/components/erp/date-field";
import { Field } from "@/components/erp/field";
import { FormActions } from "@/components/erp/form-actions";
import { FormSection } from "@/components/erp/form-section";
import { PageHeader } from "@/components/erp/page-header";
import { StatusBadge } from "@/components/erp/status-badge";
import { UnsavedGuard, confirmLeave } from "@/components/erp/unsaved-guard";
import { RegisterLines } from "@/components/screens/register-lines";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { binChoices, suggestBin } from "@/lib/bins";
import { todayISO } from "@/lib/format";
import { messageOf } from "@/lib/utils";
import { getRecord, nextNumber, saveRecord } from "@/services/registers";
import { toast } from "@/stores/ui-store";
import { readDb } from "@/services/memory";
import { useDbVersion } from "@/hooks/use-db";
import type { ModuleDef, ModuleField, RegisterLine } from "@/types/registers";

function blankLine(): RegisterLine {
  return { id: `ln_${Date.now()}`, item: "", sku: "", hsn: "", uom: "PCS", qty: "1", rate: "0", discount: "0", gst: "0", bin: "" };
}

function withBin(mod: ModuleDef, line: RegisterLine, fallback = "") {
  if (!mod.lineBins) return line;
  return { ...line, bin: line.bin || fallback || (line.item ? suggestBin(line.item) : "") };
}

function openingLines(mod: ModuleDef, existing: { lines: RegisterLine[]; values: Record<string, string> } | null) {
  if (existing?.lines.length) return existing.lines.map((line) => withBin(mod, line, existing.values.bin));
  if (!mod.lines) return [];
  const name = existing?.values.material || existing?.values.product || existing?.values.item || "";
  if (!name) return [blankLine()];
  const item = readDb().items.find((entry) => entry.name === name);
  return [withBin(mod, { id: `ln_${existing?.values.number || "open"}`, item: name, sku: item?.sku ?? "", hsn: item?.hsn ?? existing?.values.hsn ?? "", uom: item?.uom ?? existing?.values.uom ?? "PCS", qty: existing?.values.pieces || existing?.values.qty || existing?.values.output || existing?.values.packed || existing?.values.planned || "1", rate: existing?.values.rate || String(item ? (mod.pricing === "sale" ? item.salePrice : item.purchasePrice) : 0), discount: "0", gst: String(item?.gstRate ?? 0) }, existing?.values.bin)];
}

function partyNames(mod: ModuleDef, current = "") {
  const names = new Set(readDb().parties.filter((party) => party.status === "active").map((party) => party.name));
  if (mod.href.startsWith("/jobwork")) {
    readDb().registers.filter((row) => row.module === "job-workers" && row.values.name).forEach((row) => names.add(row.values.name));
  }
  if (current) names.add(current);
  return Array.from(names).sort((a, b) => a.localeCompare(b));
}

function fieldOptions(mod: ModuleDef, field: ModuleField, current = "") {
  return field.key === "party" ? partyNames(mod, current) : (field.options ?? []);
}

function blankValues(mod: ModuleDef) {
  const values: Record<string, string> = {};
  mod.fields.forEach((field) => {
    values[field.key] = field.key === "party" ? "" : (field.options?.[0] ?? "");
  });
  if (values.status) values.status = mod.statuses[0];
  return values;
}

export function RegisterForm({ module: mod, id }: { module: ModuleDef; id?: string }) {
  const router = useRouter();
  const version = useDbVersion();
  void version;
  const existing = id ? getRecord(id) : null;
  const [number, setNumber] = useState(existing?.number ?? nextNumber(mod.id, mod.prefix));
  const [date, setDate] = useState(existing?.date ?? todayISO());
  const [lines, setLines] = useState<RegisterLine[]>(() => openingLines(mod, existing));
  const [linesDirty, setLinesDirty] = useState(false);
  const schema = useMemo(() => {
    const shape: Record<string, z.ZodType<string>> = {};
    mod.fields.forEach((field) => {
      let rule = z.string();
      if (field.required) rule = rule.trim().min(1, `${field.label} is required`);
      if (field.kind === "number") rule = rule.refine((value) => value.trim() === "" || Number.isFinite(Number(value)), "Enter a number");
      shape[field.key] = rule;
    });
    return z.object(shape);
  }, [mod]);
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: existing?.values ?? blankValues(mod),
  });
  const sections = Array.from(new Set(mod.fields.map((field) => field.section)));

  function persist(andNew: boolean) {
    void form.handleSubmit(async (raw) => {
      const values = raw as Record<string, string>;
      const gstin = values.gstin?.trim() ?? "";
      if (gstin && !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][A-Z0-9]Z[A-Z0-9]$/.test(gstin)) {
        toast("Enter a valid GSTIN", "destructive");
        return;
      }
      if (mod.lines && !lines.some((line) => line.item.trim())) {
        toast("Add at least one item", "destructive");
        return;
      }
      if (mod.lineBins && lines.some((line) => line.item.trim() && !line.bin?.trim())) {
        toast("Select a bin for each item", "destructive");
        return;
      }
      try {
        const saved = await saveRecord({
          id: existing?.id,
          module: mod.id,
          number,
          date,
          status: values.status || mod.statuses[0],
          values,
          lines: mod.lines ? lines : [],
        });
        toast(`${saved.number} saved`);
        form.reset(saved.values);
        setLinesDirty(false);
        if (andNew) router.push(`${mod.href}/new`);
        else router.push(mod.href);
      } catch (caught) {
        toast(messageOf(caught), "destructive");
      }
    })();
  }

  return (
    <div className="flex h-full min-h-0 flex-col gap-6 overflow-hidden bg-background p-6">
      <UnsavedGuard dirty={form.formState.isDirty || linesDirty} />
      <PageHeader
        inset
        title={existing ? number : mod.newLabel}
        description={mod.description}
        badge={existing ? <StatusBadge value={String(form.watch("status") || existing.status)} /> : undefined}
        actions={<FormActions onSave={() => persist(false)} onSaveNew={() => persist(true)} onCancel={() => { if (confirmLeave()) router.push(mod.href); }} />}
      />
      <div className="min-h-0 flex-1 space-y-6 overflow-auto overscroll-contain bg-background">
      <FormSection title="Document">
        <div className="grid gap-5 md:grid-cols-3">
          <Field label="Number" htmlFor="reg-number">
            <Input id="reg-number" value={number} onChange={(event) => setNumber(event.target.value)} />
          </Field>
          <Field label="Date" htmlFor="reg-date" required>
            <DateField id="reg-date" value={date} onChange={(iso) => iso && setDate(iso)} />
          </Field>
        </div>
      </FormSection>
      {sections.map((section) => (
        <FormSection key={section} title={section}>
          <div className="grid gap-5 md:grid-cols-3">
            {mod.fields.filter((field) => field.section === section).map((field) => {
              const error = form.formState.errors[field.key]?.message?.toString();
              const id = `reg-${field.key}`;
              const registered = form.register(field.key);
              return (
                <Field key={field.key} label={field.label} htmlFor={id} required={field.required} error={error} className={field.kind === "textarea" ? "md:col-span-3" : undefined}>
                  {field.kind === "select" ? (
                    <Select
                      id={id}
                      aria-invalid={Boolean(error)}
                      {...registered}
                      onChange={(event) => {
                        registered.onChange(event);
                        const party = readDb().parties.find((row) => row.name === event.target.value);
                        if (field.key !== "party" || !party) return;
                        if (mod.fields.some((entry) => entry.key === "gstin")) form.setValue("gstin", party.gstin, { shouldDirty: true, shouldValidate: true });
                        if (mod.fields.some((entry) => entry.key === "place")) form.setValue("place", party.state, { shouldDirty: true, shouldValidate: true });
                        if (mod.fields.some((entry) => entry.key === "terms")) form.setValue("terms", `${readDb().preferences.creditDays || "30"} days`, { shouldDirty: true, shouldValidate: true });
                      }}
                    >
                      {field.key === "party" && fieldOptions(mod, field, String(form.watch(field.key) ?? "")).length === 0 ? <option value="">Add a party first</option> : null}
                      {fieldOptions(mod, field, String(form.watch(field.key) ?? "")).map((option) => <option key={option}>{option}</option>)}
                    </Select>
                  ) : field.kind === "textarea" ? (
                    <Textarea id={id} aria-invalid={Boolean(error)} {...form.register(field.key)} />
                  ) : field.kind === "date" ? (
                    <DateField id={id} value={String(form.watch(field.key) ?? "")} onChange={(iso) => form.setValue(field.key, iso ?? "", { shouldDirty: true, shouldValidate: true })} />
                  ) : (
                    <Input id={id} aria-invalid={Boolean(error)} inputMode={field.kind === "number" ? "decimal" : undefined} {...form.register(field.key)} />
                  )}
                </Field>
              );
            })}
          </div>
        </FormSection>
      ))}
      {mod.lines ? (
        <FormSection title="Lines">
          <RegisterLines lines={lines} pricing={mod.pricing ?? "purchase"} bins={mod.lineBins ? binChoices(String(form.watch("warehouse") ?? "")) : undefined} onChange={(next) => { setLines(next); setLinesDirty(true); }} />
        </FormSection>
      ) : null}
      </div>
    </div>
  );
}
