const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

/** Format a BDT amount the same way the manifests write prices: ৳1,150 */
export function formatBdt(amount: number): string {
  return `৳${Math.round(amount).toLocaleString("en-US")}`;
}

/** "2026-12-24" -> "24 Dec 2026" */
export function formatCheckedDate(isoDate: string): string {
  const parts = isoDate.split("-").map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return isoDate;
  const [year, month, day] = parts;
  const monthName = MONTHS[month - 1];
  if (!monthName) return isoDate;
  return `${day} ${monthName} ${year}`;
}
