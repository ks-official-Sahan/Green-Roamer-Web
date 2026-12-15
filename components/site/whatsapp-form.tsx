"use client"

import { useId, useState, type FormEvent } from "react"
import { Check, Star } from "lucide-react"
import { whatsappLink } from "@/lib/film"
import { WhatsAppMark } from "./icons"
import { cn } from "@/lib/utils"

export type Field =
  | { name: string; label: string; type?: "text" | "email"; required?: boolean; autoComplete?: string; hint?: string }
  | { name: string; label: string; type: "textarea"; required?: boolean; hint?: string }
  | { name: string; label: string; type: "select"; options: readonly string[]; defaultValue?: string }
  | { name: string; label: string; type: "rating" }

/**
 * Every form on the site ends in WhatsApp: the answers become a prefilled message
 * to the channel's number, and the visitor presses send in WhatsApp themselves.
 */
export function WhatsAppForm({ heading, fields, submit = "Send on WhatsApp" }: { heading: string; fields: readonly Field[]; submit?: string }) {
  const uid = useId()
  const [sent, setSent] = useState(false)

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const values: Record<string, string> = {}
    for (const f of fields) {
      const v = String(data.get(f.name) ?? "").trim()
      values[f.label] = f.type === "rating" && v ? `${v} of 5` : v
    }
    const url = whatsappLink(heading, values)
    // No "noopener" feature: with it window.open always returns null and a blocked popup looks like success.
    const tab = window.open(url, "_blank")
    if (tab) tab.opener = null
    else window.location.href = url
    setSent(true)
  }

  return (
    <form onSubmit={onSubmit} onInput={() => sent && setSent(false)} className="space-y-4">
      {fields.map((f) => {
        const id = `${uid}-${f.name}`
        if (f.type === "rating")
          return (
            <fieldset key={f.name} className="pb-2">
              <legend className="mb-2 text-[15px] font-medium">{f.label}</legend>
              <div className="stars">
                {[1, 2, 3, 4, 5].map((n) => (
                  <span key={n} className="contents">
                    <input type="radio" id={`${id}-${n}`} name={f.name} value={n} />
                    <label htmlFor={`${id}-${n}`} aria-label={`${n} of 5`}>
                      <Star className="size-7 fill-current" strokeWidth={1.25} aria-hidden="true" />
                    </label>
                  </span>
                ))}
              </div>
            </fieldset>
          )
        if (f.type === "select")
          return (
            <div key={f.name} className="field">
              <select id={id} name={f.name} defaultValue={f.defaultValue ?? f.options[0]} className="field-input">
                {f.options.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
              <label htmlFor={id} className="field-label" data-fixed>
                {f.label}
              </label>
            </div>
          )
        const Tag = f.type === "textarea" ? "textarea" : "input"
        return (
          <div key={f.name} className="field">
            <Tag
              id={id}
              name={f.name}
              type={f.type === "textarea" ? undefined : (f.type ?? "text")}
              required={f.required}
              autoComplete={"autoComplete" in f ? f.autoComplete : undefined}
              placeholder={f.hint ?? " "}
              className="field-input"
            />
            <label htmlFor={id} className="field-label">
              {f.label}
              {!f.required && <span className="text-muted-foreground/80"> (optional)</span>}
            </label>
          </div>
        )
      })}

      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 pt-4">
        <button type="submit" className="pill pill-primary press min-w-[15rem]">
          <span className="relative grid size-5 place-items-center">
            <WhatsAppMark className={cn("absolute size-5 transition-[transform,opacity] duration-300 ease-spring", sent && "scale-50 opacity-0")} />
            <Check
              className={cn("absolute size-5 transition-[transform,opacity] duration-300 ease-spring", !sent && "scale-50 opacity-0")}
              strokeWidth={3}
              aria-hidden="true"
            />
          </span>
          <span key={String(sent)} className="morph-in">
            {sent ? "Opened in WhatsApp" : submit}
          </span>
        </button>
        <p className="text-[13px] leading-snug text-muted-foreground" aria-live="polite">
          {sent ? "Press send in WhatsApp to deliver it. Nothing is sent until you do." : "Opens WhatsApp with your message filled in. You send it."}
        </p>
      </div>
    </form>
  )
}
