export type Tone = "neutral" | "blue" | "amber" | "green" | "red";

export function Chip({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return (
    <span className={`chip chip-${tone}`}>
      <span className="chip-dot" aria-hidden="true" />
      {children}
    </span>
  );
}

export const ORDER_TONE: Record<string, Tone> = {
  pending: "neutral",
  assigned: "blue",
  in_transit: "amber",
  delivered: "green",
  failed: "red",
};

export const VEHICLE_TONE: Record<string, Tone> = {
  available: "green",
  on_route: "amber",
  offline: "neutral",
};
