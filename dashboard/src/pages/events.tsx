import { useCallback, useEffect, useState } from "react"
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Clock3,
  Inbox,
  RefreshCw,
} from "lucide-react"
import { StatusBadge } from "@/components/status-badge"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { api } from "@/lib/api"
import { formatDate, type SupportEvent } from "@/lib/types"

export function EventsPage() {
  const [events, setEvents] = useState<SupportEvent[]>([])
  const [checking, setChecking] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const load = useCallback(async () => {
    setError("")
    try {
      setEvents(await api<SupportEvent[]>("/events"))
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not load activity.")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  async function checkInbox() {
    setChecking(true)
    setError("")
    try {
      await api("/poll", { method: "POST" })
      await load()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not check the inbox.")
    } finally {
      setChecking(false)
    }
  }

  const processed = events.filter((event) => event.status === "processed").length
  const needsAttention = events.filter(
    (event) => event.status === "failed" || event.status === "escalated"
  ).length

  return (
    <div className="space-y-7">
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-primary">
            <Activity className="size-4" />
            Support activity
          </div>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Events &amp; inbox
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
            Keep an eye on incoming messages and see what needs your attention.
          </p>
        </div>
        <Button onClick={checkInbox} disabled={checking} className="h-10 gap-2 shadow-sm">
          <RefreshCw className={`size-4 ${checking ? "animate-spin" : ""}`} />
          {checking ? "Checking inbox…" : "Check inbox"}
        </Button>
      </section>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-muted-foreground">Total events</p>
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Inbox className="size-5" />
            </span>
          </div>
          <p className="mt-4 text-3xl font-semibold tracking-tight">
            {loading ? "—" : events.length}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">Messages handled by the support inbox</p>
        </div>
        <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-muted-foreground">Processed</p>
            <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="size-5" />
            </span>
          </div>
          <p className="mt-4 text-3xl font-semibold tracking-tight">
            {loading ? "—" : processed}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">Completed without an error</p>
        </div>
        <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-muted-foreground">Needs attention</p>
            <span className="flex size-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <Clock3 className="size-5" />
            </span>
          </div>
          <p className="mt-4 text-3xl font-semibold tracking-tight">
            {loading ? "—" : needsAttention}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">Escalated or failed messages</p>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm">
        <div className="flex items-center justify-between gap-4 border-b border-border/70 px-5 py-4 sm:px-6">
          <div>
            <h2 className="font-semibold">Recent activity</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              A timeline of messages received by your inbox.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void load()}
            disabled={loading}
            className="gap-2"
          >
            <RefreshCw className={`size-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50 hover:bg-muted/50">
              <TableHead className="pl-6">Message</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Attempts</TableHead>
              <TableHead>Error</TableHead>
              <TableHead className="pr-6">Received</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {events.map((event) => (
              <TableRow key={event.id}>
                <TableCell className="pl-6 font-medium">#{event.id}</TableCell>
                <TableCell>
                  <StatusBadge status={event.status} />
                </TableCell>
                <TableCell className="text-muted-foreground">{event.attempts}</TableCell>
                <TableCell className="max-w-64 truncate text-sm text-muted-foreground">
                  {event.error || "—"}
                </TableCell>
                <TableCell className="pr-6 text-sm text-muted-foreground">
                  {formatDate(event.created_at)}
                </TableCell>
              </TableRow>
            ))}
            {!loading && events.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="h-40 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <span className="flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
                      <Inbox className="size-5" />
                    </span>
                    <p className="font-medium">No activity yet</p>
                    <p className="text-sm text-muted-foreground">
                      New support messages will appear here.
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </section>
    </div>
  )
}
