const small = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumSignificantDigits: 2 });
const normal = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

// Single classifications cost fractions of a cent, so show two significant figures below a cent.
export function formatCost(usd: number | null) {
  if (usd === null) return "—";
  return usd > 0 && usd < 0.01 ? small.format(usd) : normal.format(usd);
}
