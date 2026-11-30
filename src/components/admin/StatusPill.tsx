export function StatusPill({ status }: { status: string }) {
  const c = status === "approved" ? "bg-emerald-50 text-emerald-700" : status === "rejected" ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-700";
  return <span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${c}`}>{status}</span>;
}
