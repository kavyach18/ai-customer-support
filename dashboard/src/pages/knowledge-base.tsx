import { useEffect, useMemo, useState } from "react"
import { AlertCircle, BookOpen, Check, FileText, Search, Save } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { api } from "@/lib/api"
import type { Entry } from "@/lib/types"

function sectionName(section: string) {
  return section.replaceAll("-", " ")
}

export function KnowledgeBasePage() {
  const [entries, setEntries] = useState<Entry[]>([])
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [query, setQuery] = useState("")
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    let active = true
    api<Entry[]>("/knowledge-base")
      .then((items) => {
        if (!active) return
        setEntries(items)
        if (items.length > 0) {
          setSelectedId(items[0].id)
          setTitle(items[0].title)
          setContent(items[0].content)
        }
      })
      .catch((caught: unknown) => {
        if (active) setError(caught instanceof Error ? caught.message : "Could not load the knowledge base.")
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const selected = entries.find((entry) => entry.id === selectedId) ?? null
  const filteredEntries = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    if (!normalized) return entries
    return entries.filter((entry) =>
      `${entry.title} ${entry.section} ${entry.content}`.toLowerCase().includes(normalized)
    )
  }, [entries, query])
  const sections = [...new Set(filteredEntries.map((entry) => entry.section))]
  const hasChanges = selected !== null && (title !== selected.title || content !== selected.content)

  function select(entry: Entry) {
    setSelectedId(entry.id)
    setTitle(entry.title)
    setContent(entry.content)
    setSaved(false)
    setError("")
  }

  async function save() {
    if (selectedId === null) return
    setSaving(true)
    setError("")
    setSaved(false)
    try {
      const updated = await api<Entry>(`/knowledge-base/${selectedId}`, {
        method: "PUT",
        body: JSON.stringify({ title, content }),
      })
      setEntries((current) => current.map((entry) => (entry.id === updated.id ? updated : entry)))
      setSaved(true)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save this entry.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-7">
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-primary">
            <BookOpen className="size-4" />
            Your support content
          </div>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Knowledge base</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
            Keep the information your support assistant uses accurate and up to date.
          </p>
        </div>
        <div className="rounded-xl border border-border/70 bg-card px-4 py-3 text-sm shadow-sm">
          <span className="font-semibold">{entries.length}</span>
          <span className="ml-1.5 text-muted-foreground">content entries</span>
        </div>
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

      <section className="grid min-h-[570px] overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="border-b border-border/70 bg-muted/25 lg:border-r lg:border-b-0">
          <div className="border-b border-border/70 p-4">
            <label htmlFor="knowledge-search" className="sr-only">
              Search knowledge base
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="knowledge-search"
                placeholder="Search entries"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="h-10 bg-card pl-9"
              />
            </div>
          </div>
          <nav aria-label="Knowledge base entries" className="max-h-[560px] space-y-5 overflow-y-auto p-3">
            {sections.map((section) => (
              <div key={section}>
                <p className="mb-2 px-2 text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                  {sectionName(section)}
                </p>
                <div className="space-y-1">
                  {filteredEntries
                    .filter((entry) => entry.section === section)
                    .map((entry) => (
                      <button
                        type="button"
                        key={entry.id}
                        onClick={() => select(entry)}
                        className={`flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm transition-colors ${
                          entry.id === selectedId
                            ? "bg-primary/10 font-medium text-primary"
                            : "text-foreground/80 hover:bg-muted"
                        }`}
                      >
                        <FileText className="mt-0.5 size-4 shrink-0 opacity-70" />
                        <span className="leading-5">{entry.title}</span>
                      </button>
                    ))}
                </div>
              </div>
            ))}
            {!loading && filteredEntries.length === 0 && (
              <p className="px-2 py-6 text-center text-sm text-muted-foreground">
                {query ? "No entries match your search." : "No entries available."}
              </p>
            )}
          </nav>
        </aside>

        <div className="flex min-w-0 flex-col">
          {selected ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/70 px-5 py-4 sm:px-7">
                <div className="min-w-0">
                  <p className="text-xs font-medium tracking-wide text-primary uppercase">
                    {sectionName(selected.section)}
                  </p>
                  <h2 className="mt-1 truncate text-lg font-semibold">Edit entry</h2>
                </div>
                <div className="flex items-center gap-3">
                  {saved && !hasChanges && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                      <Check className="size-4" />
                      Saved
                    </span>
                  )}
                  <Button onClick={save} disabled={saving || !hasChanges} className="gap-2">
                    {saved && !hasChanges ? <Check className="size-4" /> : <Save className="size-4" />}
                    {saving ? "Saving…" : "Save changes"}
                  </Button>
                </div>
              </div>
              <div className="flex flex-1 flex-col gap-5 p-5 sm:p-7">
                <div className="space-y-2">
                  <label htmlFor="entry-title" className="text-sm font-medium">
                    Entry title
                  </label>
                  <Input
                    id="entry-title"
                    value={title}
                    onChange={(event) => {
                      setTitle(event.target.value)
                      setSaved(false)
                    }}
                    className="h-11 max-w-2xl bg-card"
                  />
                </div>
                <div className="flex flex-1 flex-col space-y-2">
                  <label htmlFor="entry-content" className="text-sm font-medium">
                    Content
                  </label>
                  <Textarea
                    id="entry-content"
                    value={content}
                    onChange={(event) => {
                      setContent(event.target.value)
                      setSaved(false)
                    }}
                    className="min-h-72 flex-1 resize-y bg-card text-sm leading-6"
                  />
                  <p className="text-xs text-muted-foreground">
                    Keep details factual and specific. The assistant uses this content when replying to customers.
                  </p>
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
              <span className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <BookOpen className="size-6" />
              </span>
              <h2 className="mt-4 font-semibold">
                {loading ? "Loading your content…" : "No entry selected"}
              </h2>
              <p className="mt-1 max-w-sm text-sm leading-6 text-muted-foreground">
                {loading
                  ? "Your support information will appear here shortly."
                  : "Choose an entry from the list to review and edit its content."}
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
