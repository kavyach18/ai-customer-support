import { useState } from "react"
import { Headset, LockKeyhole, ShieldCheck, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { api, logout, saveLogin } from "@/lib/api"

export function LoginPage({ onLogin }: { onLogin: () => void }) {
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [checking, setChecking] = useState(false)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setChecking(true)
    setError("")
    saveLogin(username, password)
    try {
      await api("/login")
      onLogin()
    } catch {
      logout()
      setError("Those sign-in details weren’t recognized. Please try again.")
    } finally {
      setChecking(false)
    }
  }

  return (
    <main className="flex min-h-svh items-center justify-center bg-background p-4 sm:p-8">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-border/70 bg-card shadow-xl shadow-foreground/5 lg:min-h-[590px] lg:grid-cols-[1.05fr_0.95fr]">
        <section className="relative hidden flex-col justify-between overflow-hidden bg-[#253b33] p-10 text-white lg:flex">
          <div className="absolute -top-20 -right-24 size-80 rounded-full border border-white/10" />
          <div className="absolute -right-10 -bottom-36 size-96 rounded-full border border-white/10" />
          <div className="absolute top-44 -right-12 size-52 rounded-full bg-[#a94f48]/40 blur-3xl" />

          <div className="relative flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/15">
              <Headset className="size-5" />
            </span>
            <div>
              <p className="font-semibold tracking-tight">Cherry Stores</p>
              <p className="text-xs text-white/65">Support workspace</p>
            </div>
          </div>

          <div className="relative max-w-md">
            <span className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-white/85 ring-1 ring-white/10">
              <Sparkles className="size-3.5 text-rose-200" />
              A clearer view of every conversation
            </span>
            <h1 className="text-4xl leading-tight font-semibold tracking-tight">
              Helpful support, all in one place.
            </h1>
            <p className="mt-4 max-w-sm text-sm leading-6 text-white/70">
              Review incoming messages, keep an eye on escalations, and make sure your support
              knowledge stays up to date.
            </p>
          </div>

          <p className="relative text-xs text-white/50">
            Cherry Stores · Customer support
          </p>
        </section>

        <section className="flex items-center justify-center px-6 py-10 sm:px-12">
          <div className="w-full max-w-sm">
            <div className="mb-8 flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary lg:hidden">
              <Headset className="size-6" />
            </div>
            <div className="mb-8">
              <p className="text-sm font-medium text-primary">Welcome back</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight">Sign in to your workspace</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Use your support dashboard credentials to continue.
              </p>
            </div>

            <form onSubmit={submit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  autoComplete="username"
                  autoFocus
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  className="h-11"
                  required
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <LockKeyhole className="size-4 text-muted-foreground" />
                </div>
                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="h-11"
                  required
                />
              </div>
              {error && (
                <p
                  role="alert"
                  className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-800"
                >
                  {error}
                </p>
              )}
              <Button type="submit" className="h-11 w-full gap-2" disabled={checking}>
                <ShieldCheck className="size-4" />
                {checking ? "Checking details…" : "Sign in"}
              </Button>
            </form>

            <p className="mt-6 text-center text-xs leading-5 text-muted-foreground">
              Your workspace is protected with secure sign-in.
            </p>
          </div>
        </section>
      </div>
    </main>
  )
}
