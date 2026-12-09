import { useState } from "react"
import { Activity, BookOpen, Headset, LogOut, Ticket } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { isLoggedIn, logout } from "@/lib/api"
import { EventsPage } from "@/pages/events"
import { KnowledgeBasePage } from "@/pages/knowledge-base"
import { LoginPage } from "@/pages/login"
import { TicketsPage } from "@/pages/tickets"

export default function App() {
  const [loggedIn, setLoggedIn] = useState(isLoggedIn())

  if (!loggedIn) {
    return <LoginPage onLogin={() => setLoggedIn(true)} />
  }

  function logOut() {
    logout()
    setLoggedIn(false)
  }

  return (
    <div className="min-h-svh bg-background">
      <header className="sticky top-0 z-20 border-b border-border/70 bg-card/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <Headset className="size-5" />
            </div>
            <div>
              <p className="font-semibold tracking-tight">Cherry Stores</p>
              <p className="text-xs text-muted-foreground">Customer support</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 sm:flex">
              <span className="size-2 rounded-full bg-emerald-500" />
              Workspace ready
            </div>
            <Button variant="outline" size="sm" onClick={logOut} className="gap-2">
              <LogOut className="size-4" />
              <span className="hidden sm:inline">Log out</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <Tabs defaultValue="events" className="gap-7">
          <TabsList className="h-auto w-full justify-start gap-1 rounded-xl border border-border/70 bg-card p-1.5 shadow-sm sm:w-fit">
            <TabsTrigger
              value="events"
              className="h-10 flex-none gap-2 rounded-lg px-4 text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-sm"
            >
              <Activity className="size-4" />
              Events
            </TabsTrigger>
            <TabsTrigger
              value="tickets"
              className="h-10 flex-none gap-2 rounded-lg px-4 text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-sm"
            >
              <Ticket className="size-4" />
              Tickets
            </TabsTrigger>
            <TabsTrigger
              value="knowledge-base"
              className="h-10 flex-none gap-2 rounded-lg px-4 text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-sm"
            >
              <BookOpen className="size-4" />
              Knowledge base
            </TabsTrigger>
          </TabsList>
          <TabsContent value="events">
            <EventsPage />
          </TabsContent>
          <TabsContent value="tickets">
            <TicketsPage />
          </TabsContent>
          <TabsContent value="knowledge-base">
            <KnowledgeBasePage />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}