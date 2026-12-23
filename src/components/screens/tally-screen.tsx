"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/erp/field";
import { PageHeader } from "@/components/erp/page-header";
import { useDbVersion } from "@/hooks/use-db";
import { downloadXml, tallyMasters, tallyVouchers } from "@/lib/tally";
import { messageOf } from "@/lib/utils";
import { ledgerRows, vouchers } from "@/services/books";
import { getTally, pingTally, pullTallyTrial, pushTally, saveTally, type TallyLink } from "@/services/tally";
import { toast } from "@/stores/ui-store";

export function TallyScreen() {
  useDbVersion();
  const ledgers = ledgerRows().length;
  const count = vouchers().length;
  const [link, setLink] = useState<TallyLink>({ host: "127.0.0.1", port: "9000", company: "Clothin Traders Pvt. Ltd." });
  const [status, setStatus] = useState("Not checked yet");
  const [trial, setTrial] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getTally().then(setLink).catch((caught) => setStatus(messageOf(caught)));
  }, []);

  async function run(work: () => Promise<void>) {
    setBusy(true);
    try {
      await work();
    } catch (caught) {
      const message = messageOf(caught);
      setStatus(message);
      toast(message, "destructive");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page-scroll h-full">
      <PageHeader title="Tally" description="Post masters and vouchers to TallyPrime over HTTP. Tally must be open with the company loaded." />
      <section className="mx-6 mb-5 rounded-lg border border-border bg-card p-6 shadow-soft">
        <h2 className="text-section font-semibold">Connection</h2>
        <p className="mt-2 text-erp text-muted-foreground">In TallyPrime, open Help, Settings, Advanced Configuration, and enable the HTTP server. The usual port is 9000.</p>
        <div className="mt-5 grid gap-5 md:grid-cols-3">
          <Field label="Tally computer" htmlFor="tallyHost"><Input id="tallyHost" value={link.host} onChange={(event) => setLink({ ...link, host: event.target.value })} /></Field>
          <Field label="Port" htmlFor="tallyPort"><Input id="tallyPort" value={link.port} onChange={(event) => setLink({ ...link, port: event.target.value })} /></Field>
          <Field label="Company in Tally" htmlFor="tallyCompany"><Input id="tallyCompany" value={link.company} onChange={(event) => setLink({ ...link, company: event.target.value })} /></Field>
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button type="button" variant="secondary" disabled={busy} onClick={() => run(async () => { setLink(await saveTally(link)); setStatus("Connection saved"); toast("Tally connection saved"); })}>Save</Button>
          <Button type="button" disabled={busy} onClick={() => run(async () => {
            await saveTally(link);
            const ping = await pingTally();
            const names = ping.companies.length ? ping.companies.join(", ") : "no company name returned";
            setStatus(ping.loaded ? `Connected. ${link.company} is open in Tally.` : `Tally answered. Open companies: ${names}.`);
            toast("Tally answered");
          })}>Test connection</Button>
          <Button type="button" variant="secondary" disabled={busy} onClick={() => run(async () => {
            const result = await pullTallyTrial();
            setTrial(result.accounts);
            setStatus(result.count ? `Tally returned ${result.count} trial balance accounts.` : "Tally returned the trial balance.");
          })}>Read trial balance</Button>
        </div>
        <p className="mt-4 text-erp text-muted-foreground">{status}</p>
        {trial.length ? <p className="mt-2 text-erp">{trial.join(" · ")}</p> : null}
      </section>
      <div className="grid gap-5 px-6 pb-5 xl:grid-cols-2">
        <section className="rounded-lg border border-border bg-card p-6 shadow-soft">
          <h2 className="text-section font-semibold">Ledger masters</h2>
          <p className="mt-2 text-erp text-muted-foreground">{ledgers} ledgers, with the opening balance and the Tally group. Send these before the vouchers.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button type="button" disabled={busy} onClick={() => run(async () => {
              const result = await pushTally("masters");
              setStatus(`Masters sent. Created ${result.created}, altered ${result.altered}, ignored ${result.ignored}.`);
              toast("Masters sent to Tally");
            })}>Send masters</Button>
            <Button type="button" variant="secondary" onClick={() => downloadXml("clothin-tally-masters.xml", tallyMasters(link.company))}>Download masters</Button>
          </div>
        </section>
        <section className="rounded-lg border border-border bg-card p-6 shadow-soft">
          <h2 className="text-section font-semibold">Vouchers</h2>
          <p className="mt-2 text-erp text-muted-foreground">{count} sales, purchase, receipt, payment, return and journal vouchers. Send after the masters.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button type="button" disabled={busy} onClick={() => run(async () => {
              const result = await pushTally("vouchers");
              setStatus(`Vouchers sent. Created ${result.created}, altered ${result.altered}, ignored ${result.ignored}.`);
              toast("Vouchers sent to Tally");
            })}>Send vouchers</Button>
            <Button type="button" variant="secondary" onClick={() => downloadXml("clothin-tally-vouchers.xml", tallyVouchers(link.company))}>Download vouchers</Button>
          </div>
        </section>
      </div>
      <section className="mx-6 mb-8 rounded-lg border border-border bg-card p-6 shadow-soft">
        <h2 className="text-section font-semibold">If the HTTP server is off</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-erp text-muted-foreground">
          <li>Download the masters file and import it in Tally.</li>
          <li>Download the vouchers file and import it after the masters.</li>
          <li>Compare the Tally trial balance with the trial balance in Clothin.</li>
        </ol>
      </section>
    </div>
  );
}
