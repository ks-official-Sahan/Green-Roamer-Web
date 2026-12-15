"use client"

import { useEffect } from "react"
import { toast } from "sonner"

// A quiet note, not a banner: a Sonner toast while the browser reports no connection, so it stacks and exits with the others.
export function OfflineNote() {
  useEffect(() => {
    const sync = () =>
      navigator.onLine
        ? toast.dismiss("offline")
        : toast("You are offline. Films open once you reconnect.", { id: "offline", duration: Infinity })
    sync()
    window.addEventListener("online", sync)
    window.addEventListener("offline", sync)
    return () => {
      window.removeEventListener("online", sync)
      window.removeEventListener("offline", sync)
    }
  }, [])
  return null
}
