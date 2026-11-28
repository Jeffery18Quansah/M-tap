import type { TokenModel } from "@/models/token";

interface CardStatsInterface {
  tokens: TokenModel[];
}

// Three quiet number tiles, like the stat row in the inspiration dashboard.
export default function CardStats({ tokens }: CardStatsInterface) {
  // variables
  const stats = [
    { label: "Active", value: tokens.filter((token) => token.status === "ACTIVE").length },
    { label: "Frozen", value: tokens.filter((token) => token.status === "FROZEN").length },
    { label: "Revoked", value: tokens.filter((token) => token.status === "REVOKED").length },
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
