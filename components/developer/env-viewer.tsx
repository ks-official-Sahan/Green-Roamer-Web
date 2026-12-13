"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Key, ChevronDown, ChevronRight, Shield } from "lucide-react"

type EnvStatus = { name: string; set: boolean }

// Shows names and set/unset only: the API never sends values to the browser.
export function EnvViewer() {
  const [vars, setVars] = useState<EnvStatus[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    fetch("/api/dev/env")
      .then((r) => {
        if (!r.ok) throw new Error(`/api/dev/env ${r.status}`)
        return r.json()
      })
      .then(setVars)
      .catch(() => setFailed(true))
  }, [])

  return (
    <Card className="glass-effect border-white/10">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Key className="w-5 h-5 text-yellow-400" aria-hidden />
          Environment Variables
        </CardTitle>
        <CardDescription>Which server variables are set. Values are never shown.</CardDescription>
      </CardHeader>
      <CardContent>
        <Collapsible open={isOpen} onOpenChange={setIsOpen}>
          <CollapsibleTrigger asChild>
            <Button variant="outline" className="w-full justify-between border-white/20 hover:bg-white/10">
              <span className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-yellow-400" aria-hidden />
                <span>Environment Variables ({vars?.length ?? 0})</span>
              </span>
              {isOpen ? <ChevronDown className="w-4 h-4" aria-hidden /> : <ChevronRight className="w-4 h-4" aria-hidden />}
            </Button>
          </CollapsibleTrigger>

          <CollapsibleContent className="mt-4">
            {failed ? (
              <p className="text-sm text-red-400" role="alert">
                Could not load the variable list.
              </p>
            ) : !vars ? (
              <p className="text-sm text-muted-foreground">Loading…</p>
            ) : (
              <ul className="space-y-2">
                {vars.map(({ name, set }) => (
                  <li
                    key={name}
                    className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/10"
                  >
                    <code className="text-sm font-mono text-cyan-400 break-all">{name}</code>
                    <Badge
                      variant="outline"
                      className={
                        set
                          ? "bg-green-500/20 text-green-400 border-green-500/50"
                          : "bg-red-500/20 text-red-400 border-red-500/50"
                      }
                    >
                      {set ? "Set" : "Not set"}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </CollapsibleContent>
        </Collapsible>
      </CardContent>
    </Card>
  )
}
