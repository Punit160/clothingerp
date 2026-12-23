"use client";

import { usePathname } from "next/navigation";
import { Layers } from "lucide-react";
import { EmptyState } from "@/components/erp/empty-state";
import { FormSection } from "@/components/erp/form-section";
import { PageHeader } from "@/components/erp/page-header";
import { DayCloseScreen } from "@/components/screens/day-close-screen";
import { GstReturnScreen } from "@/components/screens/gst-return-screen";
import { AccountsScreen } from "@/components/screens/accounts-screen";
import { BooksScreen } from "@/components/screens/books-screen";
import { LedgerScreen } from "@/components/screens/ledger-screen";
import { TallyScreen } from "@/components/screens/tally-screen";
import { RegisterForm } from "@/components/screens/register-form";
import { RegisterList } from "@/components/screens/register-list";
import { OpsReportScreen } from "@/components/screens/ops-report-screen";
import { FloorReportScreen } from "@/components/screens/floor-report-screen";
import { LabelScreen } from "@/components/screens/label-screen";
import { HelpScreen } from "@/components/screens/help-screen";
import { ManualScreen } from "@/components/screens/manual-screen";
import { ReportScreen } from "@/components/screens/report-screen";
import { SettingsScreen } from "@/components/screens/settings-screen";
import { findNav } from "@/lib/nav";
import { findModule } from "@/lib/modules";

export function ModuleScreen() {
  const pathname = usePathname();
  const mod = findModule(pathname);

  if (mod) {
    if (pathname === mod.href) return <RegisterList module={mod} />;
    if (pathname === `${mod.href}/new`) return <RegisterForm module={mod} />;
    return <RegisterForm module={mod} id={pathname.slice(mod.href.length + 1)} />;
  }
  if (pathname === "/finance/ledgers" || pathname.startsWith("/finance/ledgers/")) {
    const partyId = pathname === "/finance/ledgers" ? undefined : pathname.slice("/finance/ledgers/".length);
    return <LedgerScreen partyId={partyId} />;
  }
  if (pathname === "/finance/accounts") return <AccountsScreen />;
  if (pathname.startsWith("/finance/accounts/")) return <AccountsScreen name={decodeURIComponent(pathname.slice("/finance/accounts/".length))} />;
  if (pathname === "/finance/day-book") return <BooksScreen kind="day" />;
  if (pathname === "/finance/trial-balance") return <BooksScreen kind="trial" />;
  if (pathname === "/finance/profit-loss") return <BooksScreen kind="profit" />;
  if (pathname === "/finance/balance-sheet") return <BooksScreen kind="sheet" />;
  if (pathname === "/finance/tally") return <TallyScreen />;
  if (pathname === "/gst/gstr-1") return <GstReturnScreen kind="gstr1" />;
  if (pathname === "/gst/gstr-3b") return <GstReturnScreen kind="gstr3b" />;
  if (pathname === "/reports/sales") return <ReportScreen kind="sales" />;
  if (pathname === "/reports/purchase") return <ReportScreen kind="purchase" />;
  if (pathname === "/reports/stock") return <ReportScreen kind="stock" />;
  if (pathname === "/reports/outstanding") return <OpsReportScreen kind="outstanding" />;
  if (pathname === "/reports/ageing") return <OpsReportScreen kind="ageing" />;
  if (pathname === "/reports/gst") return <OpsReportScreen kind="gst" />;
  if (pathname === "/reports/production") return <OpsReportScreen kind="production" />;
  if (pathname === "/reports/bins") return <OpsReportScreen kind="bins" />;
  if (pathname === "/reports/reorder") return <FloorReportScreen kind="reorder" />;
  if (pathname === "/reports/mrp") return <FloorReportScreen kind="mrp" />;
  if (pathname === "/reports/hsn") return <FloorReportScreen kind="hsn" />;
  if (pathname === "/reports/margin") return <FloorReportScreen kind="margin" />;
  if (pathname === "/reports/credit") return <FloorReportScreen kind="credit" />;
  if (pathname === "/inventory/labels") return <LabelScreen />;
  if (pathname === "/help/manual") return <ManualScreen />;
  if (pathname === "/help") return <HelpScreen />;
  if (pathname === "/pos/day-close") return <DayCloseScreen />;
  if (pathname === "/settings/company") return <SettingsScreen mode="company" />;
  if (pathname === "/settings/preferences") return <SettingsScreen mode="preferences" />;

  const match = findNav(pathname);
  const title = match?.item.label ?? "Page";
  return (
    <div className="flex h-full min-h-0 flex-col gap-6 overflow-hidden bg-background p-6">
      <PageHeader inset title={title} description={match?.group.label} />
      <div className="min-h-0 flex-1 space-y-6 overflow-auto overscroll-contain bg-background">
      <FormSection title={title}>
        <EmptyState icon={Layers} title={`${title} is ready`} description="Entries for this register will appear here." />
      </FormSection>
      </div>
    </div>
  );
}
