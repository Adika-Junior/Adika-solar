export function formatWatts(watts: number | null | undefined): string {
  if (watts === null || watts === undefined || Number.isNaN(watts)) return "—";
  if (Math.abs(watts) >= 1_000_000) return `${(watts / 1_000_000).toFixed(2)} MW`;
  if (Math.abs(watts) >= 1_000) return `${(watts / 1_000).toFixed(2)} kW`;
  return `${Math.round(watts)} W`;
}

export function formatWattHours(wh: number | null | undefined): string {
  if (wh === null || wh === undefined || Number.isNaN(wh)) return "—";
  if (Math.abs(wh) >= 1_000_000) return `${(wh / 1_000_000).toFixed(2)} MWh`;
  if (Math.abs(wh) >= 1_000) return `${(wh / 1_000).toFixed(2)} kWh`;
  return `${Math.round(wh)} Wh`;
}

export function formatPercent(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  return `${value.toFixed(1)}%`;
}
