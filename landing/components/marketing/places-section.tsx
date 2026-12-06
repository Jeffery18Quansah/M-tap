import { CanteenScene, MarketScene, TrotroScene } from "@/components/illustrations/scenes";

const places = [
  { label: "Campus canteens", Scene: CanteenScene },
  { label: "Trotro fares", Scene: TrotroScene },
  { label: "Market stalls", Scene: MarketScene },
];

// Where M-Tap is used, shown rather than described.
export function PlacesSection() {
  return (
    <section className="mx-auto max-w-[1200px] px-5 pb-16 sm:px-8 sm:pb-24">
      <h2 className="text-3xl font-extrabold tracking-tight text-black sm:text-4xl">Pay where you already go</h2>
      <ul className="mt-8 grid gap-4 sm:grid-cols-3">
        {places.map(({ label, Scene }) => (
          <li key={label} className="overflow-hidden rounded-[1.75rem] border border-border-default bg-white">
            <Scene className="w-full bg-surface-soft" />
            <p className="px-5 py-4 font-medium text-black">{label}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
