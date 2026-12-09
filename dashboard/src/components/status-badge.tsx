import { Badge } from "@/components/ui/badge"

export function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    answered: "border-transparent bg-emerald-100 text-emerald-800 hover:bg-emerald-100",
    processed: "border-transparent bg-emerald-100 text-emerald-800 hover:bg-emerald-100",
    escalated: "border-transparent bg-amber-100 text-amber-800 hover:bg-amber-100",
    failed: "border-transparent bg-rose-100 text-rose-800 hover:bg-rose-100",
    skipped: "border-transparent bg-slate-100 text-slate-700 hover:bg-slate-100",
    open: "border-transparent bg-sky-100 text-sky-800 hover:bg-sky-100",
  }

  return (
    <Badge variant="outline" className={styles[status] ?? "capitalize"}>
      {status.replaceAll("_", " ")}
    </Badge>
  )
}