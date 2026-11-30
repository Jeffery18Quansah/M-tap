interface TerminalStatsInterface {
  online: number;
  offline: number;
  total: number;
}

// Three quiet number tiles, matching the wallet's Cards page.
export default function TerminalStats({ online, offline, total }: TerminalStatsInterface) {
  // variables
  const stats = [
    { label: "Online", value: online },
    { label: "Offline", value: offline },
    { label: "Total", value: total },
  ];

  return (
    <dl className="grid grid-cols-3 gap-3 sm:gap-4">
      {stats.map((stat) => (
        <div key={stat.label} className="rounded-3xl border bg-card px-4 py-5 text-center sm:px-6">
          <dd className="font-heading text-3xl font-extrabold tracking-tight tabular-nums">{stat.value}</dd>
          <dt className="mt-1 text-sm text-muted-foreground">{stat.label}</dt>
        </div>
      ))}
    </dl>
  );
}
