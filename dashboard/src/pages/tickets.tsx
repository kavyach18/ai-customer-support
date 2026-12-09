import { useEffect, useMemo, useState } from "react"
import { AlertCircle, ChevronRight, Mail, MessageSquare, Search, Ticket } from "lucide-react"
import { StatusBadge } from "@/components/status-badge"
import { Input } from "@/components/ui/input"
import { api } from "@/lib/api"
import { formatDate, type Message, type Ticket as SupportTicket } from "@/lib/types"

export function TicketsPage() {
  const [tickets, setTickets] = useState<SupportTicket[]>([])
  const [selected, setSelected] = useState<SupportTicket | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [query, setQuery] = useState("")
  const [loading, setLoading] = useState(true)
  const [loadingMessages, setLoadingMessages] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    let active = true
    api<SupportTicket[]>("/tickets")
      .then((items) => {
        if (active) setTickets(items)
      })
      .catch((caught: unknown) => {
        if (active) setError(caught instanceof Error ? caught.message : "Could not load tickets.")
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const filteredTickets = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    if (!normalized) return tickets
    return tickets.filter((ticket) =>
      [ticket.subject, ticket.customer_email, ticket.category]
        .filter(Boolean)
        .some((value) => value?.toLowerCase().includes(normalized))
    )
  }, [query, tickets])

  async function openTicket(ticket: SupportTicket) {
    setSelected(ticket)
    setMessages([])
    setLoadingMessages(true)
    setError("")
    try {
      setMessages(await api<Message[]>(`/tickets/${ticket.id}/messages`))
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not load this conversation.")
    } finally {
      setLoadingMessages(false)
    }
  }

  return (
    <div className="space-y-7">
      <section>
        <div className="mb-2 flex items-center gap-2 text-sm font-medium text-primary">
          <Ticket className="size-4" />
          Customer conversations
        </div>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Tickets</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
          Review customer conversations and follow up on anything that needs a human touch.
        </p>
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

      <section className="grid min-h-[540px] overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm lg:grid-cols-[minmax(280px,0.82fr)_minmax(0,1.5fr)]">
        <div className="flex min-h-0 flex-col border-b border-border/70 lg:border-r lg:border-b-0">
          <div className="border-b border-border/70 p-4 sm:p-5">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="font-semibold">All tickets</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  {loading ? "Loading…" : `${filteredTickets.length} conversations`}
                </p>
              </div>
              <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <MessageSquare className="size-4" />
              </span>
            </div>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                aria-label="Search tickets"
                placeholder="Search by subject or customer"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="h-10 pl-9"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-2">
            {filteredTickets.map((ticket) => {
              const isSelected = selected?.id === ticket.id
              return (
                <button
                  type="button"
                  key={ticket.id}
                  onClick={() => void openTicket(ticket)}
                  className={`mb-1 w-full rounded-xl p-3 text-left transition-colors ${
                    isSelected
                      ? "bg-primary/8 ring-1 ring-primary/15"
                      : "hover:bg-muted/70"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="line-clamp-1 text-sm font-semibold">
                      {ticket.subject || "No subject"}
                    </p>
                    <ChevronRight className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  </div>
                  <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
                    {ticket.customer_email}
                  </p>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <span className="line-clamp-1 text-xs text-muted-foreground">
                      {ticket.category?.replaceAll("-", " ") || "Uncategorized"}
                    </span>
                    <StatusBadge status={ticket.status} />
                  </div>
                </button>
              )
            })}
            {!loading && filteredTickets.length === 0 && (
              <div className="px-4 py-12 text-center">
                <Mail className="mx-auto size-6 text-muted-foreground" />
                <p className="mt-3 text-sm font-medium">
                  {query ? "No matching tickets" : "No tickets yet"}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {query ? "Try a different search." : "Customer conversations will appear here."}
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="flex min-h-[420px] flex-col bg-muted/20">
          {selected ? (
            <>
              <div className="border-b border-border/70 bg-card px-5 py-4 sm:px-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="truncate font-semibold">{selected.subject || "No subject"}</h2>
                    <p className="mt-1 truncate text-sm text-muted-foreground">
                      {selected.customer_email}
                    </p>
                  </div>
                  <StatusBadge status={selected.status} />
                </div>
                {selected.proposed_action && (
                  <div className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900">
                    Suggested next step:{" "}
                    <span className="font-semibold">{selected.proposed_action.replaceAll("-", " ")}</span>
                  </div>
                )}
              </div>
              <div className="flex-1 space-y-4 overflow-y-auto p-5 sm:p-6">
                {loadingMessages && (
                  <p className="text-sm text-muted-foreground">Loading conversation…</p>
                )}
                {!loadingMessages && messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.direction === "out" ? "justify-end" : "justify-start"}`}
                  >
                    <article
                      className={`max-w-[min(90%,620px)] rounded-2xl p-4 shadow-sm ${
                        message.direction === "out"
                          ? "rounded-br-md bg-primary text-primary-foreground"
                          : "rounded-bl-md border border-border/70 bg-card"
                      }`}
                    >
                      <div className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] opacity-70">
                        <span className="font-medium">
                          {message.direction === "out" ? "Cherry Stores" : message.from_address}
                        </span>
                        <span>·</span>
                        <time>{formatDate(message.created_at)}</time>
                      </div>
                      <p className="text-sm leading-6 whitespace-pre-wrap">{message.body}</p>
                    </article>
                  </div>
                ))}
                {!loadingMessages && messages.length === 0 && (
                  <p className="rounded-xl border border-dashed border-border bg-card p-6 text-center text-sm text-muted-foreground">
                    No messages were found in this conversation.
                  </p>
                )}
              </div>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
              <span className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <MessageSquare className="size-6" />
              </span>
              <h2 className="mt-4 font-semibold">Choose a conversation</h2>
              <p className="mt-1 max-w-xs text-sm leading-6 text-muted-foreground">
                Select a ticket from the list to read the full conversation.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
