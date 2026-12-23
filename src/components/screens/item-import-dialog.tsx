"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { messageOf } from "@/lib/utils";
import { importItems } from "@/services/items";
import { toast } from "@/stores/ui-store";

export function ItemImportDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [fileName, setFileName] = useState("");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);

  const run = async () => {
    if (!text.trim()) {
      toast("Choose a CSV file", "destructive");
      return;
    }
    setBusy(true);
    try {
      const result = await importItems(text);
      if (result.errors.length) toast(result.errors[0], result.count ? "default" : "destructive");
      if (result.count) toast(`Imported ${result.count} item${result.count === 1 ? "" : "s"}`);
      if (result.count && result.errors.length === 0) onOpenChange(false);
    } catch (error) {
      toast(messageOf(error), "destructive");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle>Import items</DialogTitle>
        <DialogDescription className="mt-1 text-micro text-muted-foreground">
          Header: code, name, category, brand, uom, hsn, gst, mrp, purchase, selling. Optional: sizes, colours, reorder, stock, status.
        </DialogDescription>
        <label className="mt-3 flex h-row cursor-pointer items-center rounded-md border border-input px-2">
          <input
            type="file"
            accept=".csv,text/csv"
            className="sr-only"
            onChange={async (event) => {
              const file = event.target.files?.[0];
              setFileName(file?.name ?? "");
              setText(file ? await file.text() : "");
            }}
          />
          {fileName || "Choose CSV"}
        </label>
        <div className="mt-3 flex justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={run} disabled={busy}>{busy ? "Importing…" : "Import"}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
