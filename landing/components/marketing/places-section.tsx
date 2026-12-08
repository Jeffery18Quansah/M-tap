import { places } from "./places";
import { PlacesStack } from "./places-stack";

// Where M-Tap is used, shown rather than described: a swipeable stack on phones, a row of three above.
export function PlacesSection() {
  return (
    <section className="mx-auto max-w-[1200px] px-5 pb-16 sm:px-8 sm:pb-24">
      <h2 className="text-3xl font-extrabold tracking-tight text-black sm:text-4xl">Pay where you already go</h2>
      <div className="mt-8 sm:hidden">
        <PlacesStack />
      </div>
      <ul className="mt-8 hidden gap-4 sm:grid sm:grid-cols-3">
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
