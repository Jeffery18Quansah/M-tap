"use client";

import { useState } from "react";
import { toast } from "sonner";

import { getPresetRange, rangeProblem, type RangePreset } from "@/lib/date-range";
import { useExportTransactions, useSession, useTransactionsInRange } from "@/hooks";
import type { DateRangeModel } from "@/models/report";
import PageHeader from "@/components/page-header";
import { getErrorMessage } from "@/lib/api-error";
import { downloadBlob } from "@/lib/download";
import CollectedChart from "@/components/collected-chart";
import FadeIn from "@/components/fade-in";

import ReportSummary from "./report-summary";
import ReportResults from "./report-results";
import RangePicker from "./range-picker";

export default function ReportsView() {
  // state
  // "Today" for the whole visit, so presets don't shift if the page stays open past midnight.
  const [today] = useState(() => new Date());
  const [preset, setPreset] = useState<RangePreset | "custom">("last7");
  const [range, setRange] = useState<DateRangeModel>(() => getPresetRange("last7", new Date()));

  // hooks
  const { data: session } = useSession();
  const problem = rangeProblem(range, today);
  const transactions = useTransactionsInRange(range, problem === null);
  const exportTransactions = useExportTransactions();

  // functions
  const handlePresetChange = (next: RangePreset) => {
    setPreset(next);
    setRange(getPresetRange(next, today));
  };

  const handleCustomRange = (next: DateRangeModel) => {
    setPreset("custom");
    setRange(next);
  };

  const handleDownload = () => {
    const dates = range.from === range.to ? range.from : `${range.from}_to_${range.to}`;
    const fileName = `mtap-${session?.merchant_code ?? "report"}-${dates}.csv`;

    exportTransactions.mutate(range, {
      onSuccess: (blob) => {
        downloadBlob(blob, fileName);
        toast.success(`Downloaded ${fileName}`);
      },
      onError: (error) => toast.error(getErrorMessage(error, "We couldn't create the report. Please try again.")),
    });
  };

  return (
    <div className="flex flex-col gap-8">
      <FadeIn>
        <PageHeader title="Reports" description="Pick a date range to see your totals and download your till report." />
      </FadeIn>

      <FadeIn delay={0.05}>
        <RangePicker
          preset={preset}
          range={range}
          today={today}
          problem={problem}
          onPresetChange={handlePresetChange}
          onRangeChange={handleCustomRange}
        />
      </FadeIn>

      {problem === null && (
        <FadeIn delay={0.1} className="flex flex-col gap-8">
          <ReportSummary transactions={transactions.data} isPending={transactions.isPending} />
          <CollectedChart range={range} transactions={transactions.data} />
          <ReportResults
            range={range}
            transactions={transactions.data}
            isPending={transactions.isPending}
            isRefreshing={transactions.isFetching && !transactions.isPending}
            error={transactions.isError ? transactions.error : null}
            onRetry={() => transactions.refetch()}
            isDownloading={exportTransactions.isPending}
            onDownload={handleDownload}
          />
        </FadeIn>
      )}
    </div>
  );
}
