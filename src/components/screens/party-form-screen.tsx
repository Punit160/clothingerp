"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Field } from "@/components/erp/field";
import { FormSection } from "@/components/erp/form-section";
import { FormActions } from "@/components/erp/form-actions";
import { Money } from "@/components/erp/money";
import { PageHeader } from "@/components/erp/page-header";
import { ScreenSkeleton } from "@/components/erp/skeleton";
import { confirmLeave, UnsavedGuard } from "@/components/erp/unsaved-guard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { blankParty, partyToForm } from "@/lib/blank";
import { fetchGstin } from "@/lib/gst-lookup";
import { partySchema, type PartyValues } from "@/lib/schemas";
import { GSTIN_RE, INDIA_STATES, stateByCode, stateByName } from "@/lib/states";
import { messageOf } from "@/lib/utils";
import { getParty, saveParty } from "@/services/parties";
import { toast } from "@/stores/ui-store";

export function PartyFormScreen({ mode }: { mode: "create" | "edit" }) {
  const params = useParams<{ id: string }>();
  const id = mode === "edit" ? params.id : "new";
  return <PartyEditor key={id} mode={mode} partyId={mode === "edit" ? params.id : undefined} />;
}

function PartyEditor({ mode, partyId }: { mode: "create" | "edit"; partyId?: string }) {
  const router = useRouter();
  const [ready, setReady] = useState(mode === "create");
  const [missing, setMissing] = useState(false);
  const [balance, setBalance] = useState(0);
  const [code, setCode] = useState("New");
  const form = useForm<PartyValues>({ resolver: zodResolver(partySchema), defaultValues: blankParty() });
  const { reset } = form;

  useEffect(() => {
    if (!partyId) return;
    let live = true;
    getParty(partyId).then((party) => {
      if (!live) return;
      if (!party) setMissing(true);
      else {
        reset(partyToForm(party));
        setBalance(party.balance);
        setCode(party.code);
      }
      setReady(true);
    });
    return () => {
      live = false;
    };
  }, [partyId, reset]);

  const save = (andNew: boolean) =>
    form.handleSubmit(async (values) => {
      try {
        const saved = await saveParty(values, partyId);
        toast("Party saved");
        if (andNew) {
          form.reset(blankParty());
          setBalance(0);
          setCode("New");
          if (mode === "edit") router.push("/parties/new");
          return;
        }
        form.reset(partyToForm(saved));
        setCode(saved.code);
        if (mode === "create") router.replace(`/parties/${saved.id}`);
      } catch (error) {
        toast(messageOf(error), "destructive");
      }
    })();

  const gstin = form.register("gstin");
  function pullGst() {
    const result = fetchGstin(form.getValues("gstin"));
    if ("error" in result && result.error) {
      toast(result.error, "destructive");
      return;
    }
    form.setValue("gstin", result.gstin, { shouldDirty: true, shouldValidate: true });
    form.setValue("state", result.card?.state ?? result.stateName, { shouldDirty: true, shouldValidate: true });
    form.setValue("stateCode", result.card?.stateCode ?? result.stateCode, { shouldDirty: true });
    if (result.card) {
      form.setValue("name", result.card.name, { shouldDirty: true, shouldValidate: true });
      form.setValue("type", result.card.type, { shouldDirty: true, shouldValidate: true });
      form.setValue("phone", result.card.phone, { shouldDirty: true, shouldValidate: true });
      form.setValue("email", result.card.email, { shouldDirty: true, shouldValidate: true });
      form.setValue("address", result.card.address, { shouldDirty: true, shouldValidate: true });
      form.setValue("city", result.card.city, { shouldDirty: true, shouldValidate: true });
    }
    toast(result.note, result.known ? "default" : "destructive");
  }
  if (!ready) return <ScreenSkeleton />;
  if (missing) return <p className="p-4">This party is not on the books.</p>;

  return (
    <form className="flex h-full min-h-0 flex-col gap-6 overflow-hidden bg-background p-6" onSubmit={(event) => event.preventDefault()}>
      <UnsavedGuard dirty={form.formState.isDirty} />
      <PageHeader
        inset
        title={mode === "create" ? "New party" : code}
        description="Name, GSTIN, and credit terms"
        actions={<FormActions saving={form.formState.isSubmitting} onSave={() => save(false)} onSaveNew={() => save(true)} onCancel={() => confirmLeave() && router.push("/parties")} />}
      />
      <div className="min-h-0 flex-1 overflow-auto overscroll-contain bg-background">
        <FormSection title="Party details">
        <div className="grid max-w-5xl grid-cols-3 gap-5">
          <Field label="Name" htmlFor="name" required error={form.formState.errors.name?.message}>
            <Input id="name" autoFocus {...form.register("name")} />
          </Field>
          <Field label="Type" htmlFor="type" required error={form.formState.errors.type?.message}>
            <Select id="type" {...form.register("type")}>
              <option value="customer">Customer</option>
              <option value="supplier">Supplier</option>
              <option value="both">Both</option>
            </Select>
          </Field>
          <Field label="Status" htmlFor="status">
            <Select id="status" {...form.register("status")}>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </Select>
          </Field>
          <Field label="GSTIN" htmlFor="gstin" error={form.formState.errors.gstin?.message} hint="Fetch fills a known GSTIN from the house register" className="col-span-2">
            <div className="flex gap-2">
              <Input
                id="gstin"
                className="uppercase"
                {...gstin}
                onBlur={(event) => {
                  gstin.onBlur(event);
                  const value = event.target.value.toUpperCase();
                  form.setValue("gstin", value, { shouldDirty: true, shouldValidate: true });
                  const state = stateByCode(value.slice(0, 2));
                  if (state && GSTIN_RE.test(value)) {
                    form.setValue("state", state.name, { shouldDirty: true, shouldValidate: true });
                    form.setValue("stateCode", state.code, { shouldDirty: true });
                  }
                }}
              />
              <Button type="button" variant="outline" onClick={pullGst}>Fetch GST</Button>
            </div>
          </Field>
          <Field label="Phone" htmlFor="phone" required error={form.formState.errors.phone?.message}>
            <Input id="phone" {...form.register("phone")} />
          </Field>
          <Field label="Email" htmlFor="email" error={form.formState.errors.email?.message}>
            <Input id="email" {...form.register("email")} />
          </Field>
          <Field label="Address" htmlFor="address" required error={form.formState.errors.address?.message} className="col-span-2">
            <Textarea id="address" rows={2} {...form.register("address")} />
          </Field>
          <Field label="City" htmlFor="city" required error={form.formState.errors.city?.message}>
            <Input id="city" {...form.register("city")} />
          </Field>
          <Field label="State" htmlFor="state" required error={form.formState.errors.state?.message}>
            <Select
              id="state"
              value={form.watch("state")}
              onChange={(event) => {
                const state = stateByName(event.target.value);
                form.setValue("state", event.target.value, { shouldDirty: true, shouldValidate: true });
                if (state) form.setValue("stateCode", state.code, { shouldDirty: true });
              }}
            >
              {INDIA_STATES.map((state) => (
                <option key={state.code} value={state.name}>
                  {state.code} · {state.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Credit limit" htmlFor="credit" error={form.formState.errors.creditLimit?.message}>
            <Input id="credit" type="number" step="0.01" {...form.register("creditLimit", { valueAsNumber: true })} />
          </Field>
          <Field label="Current balance" hint="Dr is receivable, Cr is payable">
            <p className="flex h-row items-center px-2">
              <Money value={balance} />
              <span className="ml-2 text-micro text-muted-foreground">{balance > 0 ? "Dr" : balance < 0 ? "Cr" : ""}</span>
            </p>
          </Field>
          <input type="hidden" {...form.register("stateCode")} />
        </div>
        </FormSection>
      </div>
    </form>
  );
}
