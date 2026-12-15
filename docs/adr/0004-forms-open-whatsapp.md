# ADR-0004: Public forms open a prefilled WhatsApp message

**Date**: 2026-12-15
**Status**: accepted
**Deciders**: Sahan Sachintha, Claude (redesign/ui-ux-overhaul)

## Context

The contact, feedback, support and newsletter forms had no backend: they waited, then showed success while nothing was sent. The owner chose WhatsApp (+94 76 272 2174) as the channel.

## Decision

`components/site/whatsapp-form.tsx` builds a `https://wa.me/94762722174?text=…` link from the form fields (`whatsappLink` in `lib/film.ts`) and opens it. The visitor sends the message in WhatsApp; the page says so. If the popup is blocked, the same tab navigates to the link. The newsletter is replaced by "Subscribe on YouTube".

## Alternatives Considered

### Alternative 1: Email service (Resend, Formspree)
- **Pros**: no app needed.
- **Cons**: account, key and spam handling.
- **Why not**: the owner prefers WhatsApp.

### Alternative 2: mailto links
- **Pros**: no service.
- **Cons**: many visitors have no mail client set up.
- **Why not**: WhatsApp is the owner's channel.

## Consequences

### Positive
- Honest: nothing claims to be sent until the visitor sends it.
- No server, no stored personal data.

### Negative
- The visitor needs WhatsApp (app or web).

### Risks
- The phone number is public in page links. Accepted by the owner.
