"use client";

import { useState } from "react";
import { Field } from "@/components/erp/field";
import { FormSection } from "@/components/erp/form-section";
import { PageHeader } from "@/components/erp/page-header";
import { UnsavedGuard } from "@/components/erp/unsaved-guard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useDbVersion } from "@/hooks/use-db";
import { messageOf } from "@/lib/utils";
import { getCompany, getPreferences, saveCompany, savePreferences } from "@/services/settings";
import { toast } from "@/stores/ui-store";
import type { CompanyProfile, Preferences } from "@/types/registers";

const statutory: { key: keyof CompanyProfile; label: string; wide?: boolean }[] = [
  { key: "legalName", label: "Legal name" },
  { key: "tradeName", label: "Trade name" },
  { key: "gstin", label: "GSTIN" },
  { key: "pan", label: "PAN" },
  { key: "cin", label: "CIN" },
  { key: "fy", label: "Financial year" },
  { key: "state", label: "State" },
  { key: "stateCode", label: "State code" },
  { key: "address", label: "Registered address", wide: true },
  { key: "city", label: "City" },
  { key: "pincode", label: "PIN code" },
  { key: "phone", label: "Phone" },
  { key: "email", label: "Email" },
  { key: "website", label: "Website" },
];

const bank: { key: keyof CompanyProfile; label: string }[] = [
  { key: "bankName", label: "Bank and branch" },
  { key: "accountNo", label: "Account number" },
  { key: "ifsc", label: "IFSC" },
];

export function SettingsScreen({ mode }: { mode: "company" | "preferences" }) {
  const version = useDbVersion();
  const [company, setCompany] = useState<CompanyProfile>(() => getCompany());
  const [prefs, setPrefs] = useState<Preferences>(() => getPreferences());
  const [dirty, setDirty] = useState(false);
  void version;

  function setProfile(key: keyof CompanyProfile, value: string) {
    setCompany({ ...company, [key]: value });
    setDirty(true);
  }

  function setPref<K extends keyof Preferences>(key: K, value: Preferences[K]) {
    setPrefs({ ...prefs, [key]: value });
    setDirty(true);
  }

  async function save() {
    try {
      if (mode === "company") {
        const gstin = company.gstin.trim().toUpperCase();
        const pan = company.pan.trim().toUpperCase();
        if (gstin && !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][A-Z0-9]Z[A-Z0-9]$/.test(gstin)) {
          toast("Enter a valid GSTIN", "destructive");
          return;
        }
        if (pan && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(pan)) {
          toast("Enter a valid PAN", "destructive");
          return;
        }
        await saveCompany({ ...company, gstin, pan });
      } else {
        await savePreferences(prefs);
      }
      setDirty(false);
      toast("Settings saved");
    } catch (caught) {
      toast(messageOf(caught), "destructive");
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-col gap-6 overflow-hidden bg-background p-6">
      <UnsavedGuard dirty={dirty} />
      <PageHeader
        inset
        title={mode === "company" ? "Company" : "Preferences"}
        description={mode === "company" ? `${company.tradeName} · ${company.gstin}` : "Numbering, print, credit and stock valuation"}
        actions={<Button type="button" onClick={save}>Save</Button>}
      />
      <div className="min-h-0 flex-1 space-y-6 overflow-auto overscroll-contain bg-background">
      {mode === "company" ? (
        <>
          <FormSection title="Statutory">
            <div className="grid gap-5 md:grid-cols-2">
              {statutory.map((field) => (
                <Field key={field.key} label={field.label} htmlFor={field.key} className={field.wide ? "md:col-span-2" : undefined}>
                  <Input id={field.key} value={company[field.key]} onChange={(event) => setProfile(field.key, event.target.value)} />
                </Field>
              ))}
            </div>
          </FormSection>
          <FormSection title="Bank">
            <div className="grid gap-5 md:grid-cols-2">
              {bank.map((field) => (
                <Field key={field.key} label={field.label} htmlFor={field.key}>
                  <Input id={field.key} value={company[field.key]} onChange={(event) => setProfile(field.key, event.target.value)} />
                </Field>
              ))}
            </div>
          </FormSection>
        </>
      ) : (
        <FormSection title="Books">
          <div className="grid gap-5 md:grid-cols-2">
            <Field label="Invoice prefix" htmlFor="invoicePrefix"><Input id="invoicePrefix" value={prefs.invoicePrefix} onChange={(event) => setPref("invoicePrefix", event.target.value)} /></Field>
            <Field label="Default credit days" htmlFor="creditDays"><Input id="creditDays" inputMode="numeric" value={prefs.creditDays} onChange={(event) => setPref("creditDays", event.target.value)} /></Field>
            <Field label="Print format" htmlFor="printFormat">
              <Select id="printFormat" value={prefs.printFormat} onChange={(event) => setPref("printFormat", event.target.value)}>
                <option>A4</option><option>A5</option><option>Thermal 80mm</option>
              </Select>
            </Field>
            <Field label="E-invoice" htmlFor="eInvoice">
              <Select id="eInvoice" value={prefs.eInvoice} onChange={(event) => setPref("eInvoice", event.target.value)}>
                <option value="on">On</option><option value="off">Off</option>
              </Select>
            </Field>
            <Field label="Low stock alert" htmlFor="lowStockAlert">
              <Select id="lowStockAlert" value={prefs.lowStockAlert} onChange={(event) => setPref("lowStockAlert", event.target.value)}>
                <option value="on">On</option><option value="off">Off</option>
              </Select>
            </Field>
            <Field label="Round off" htmlFor="roundOff">
              <Select id="roundOff" value={prefs.roundOff} onChange={(event) => setPref("roundOff", event.target.value)}>
                <option value="nearest">Nearest rupee</option><option value="none">No round off</option>
              </Select>
            </Field>
            <Field label="Stock valuation" htmlFor="valuation">
              <Select id="valuation" value={prefs.valuation} onChange={(event) => setPref("valuation", event.target.value)}>
                <option>Moving average</option><option>Last purchase</option>
              </Select>
            </Field>
            <Field label="Default warehouse" htmlFor="defaultWarehouse">
              <Select id="defaultWarehouse" value={prefs.defaultWarehouse} onChange={(event) => setPref("defaultWarehouse", event.target.value)}>
                <option>Main Godown</option><option>Andheri Store</option><option>Bhiwandi WH</option>
              </Select>
            </Field>
            <Field label="Date format" htmlFor="dateFormat">
              <Select id="dateFormat" value={prefs.dateFormat} onChange={(event) => setPref("dateFormat", event.target.value)}>
                <option>DD/MM/YYYY</option>
              </Select>
            </Field>
          </div>
        </FormSection>
      )}
      </div>
    </div>
  );
}
