"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { boardWidgets, defaultBoard, orderBoard, type BoardId } from "@/lib/dashboard-board";

const groups = ["Figures", "Graphs", "Reports"] as const;

export function DashboardPicker({
  open,
  board,
  onOpenChange,
  onChange,
}: {
  open: boolean;
  board: BoardId[];
  onOpenChange: (open: boolean) => void;
  onChange: (board: BoardId[]) => void;
}) {
  function apply(ids: readonly string[]) {
    onChange(orderBoard(ids));
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[44rem]" style={{ maxWidth: "44rem" }}>
        <DialogTitle>Dashboard board</DialogTitle>
        <DialogDescription>Tick the figures, graphs and reports you want on this page. The choice stays in this browser.</DialogDescription>
        <div className="mt-5 grid gap-5 md:grid-cols-3">
          {groups.map((group) => (
            <div key={group}>
              <h3 className="text-label font-medium uppercase tracking-wide text-muted-foreground">{group}</h3>
              <ul className="mt-3 space-y-1">
                {boardWidgets.filter((widget) => widget.group === group).map((widget) => (
                  <li key={widget.id}>
                    <label className="flex cursor-pointer items-start gap-2 rounded-md px-1 py-1.5 hover:bg-muted">
                      <input
                        type="checkbox"
                        className="mt-1"
                        checked={board.includes(widget.id)}
                        onChange={() => apply(board.includes(widget.id) ? board.filter((id) => id !== widget.id) : [...board, widget.id])}
                      />
                      <span className="min-w-0">
                        <span className="block text-erp font-medium">{widget.label}</span>
                        <span className="block text-micro text-muted-foreground">{widget.detail}</span>
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => apply(defaultBoard)}>Default board</Button>
          <Button type="button" variant="outline" onClick={() => apply(boardWidgets.map((widget) => widget.id))}>Show all</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
