# ADR-0002: YouTube Data API with a saved-snapshot fallback

**Date**: 2026-12-15
**Status**: accepted
**Deciders**: Sahan Sachintha, Claude (redesign/ui-ux-overhaul)

## Context

The site showed invented numbers (25,000 subscribers, 50,000 km). The owner asked for real figures from YouTube and a way to refresh them. The repository already holds a snapshot of the channel in `data/green-roamer-data.ts`.

## Decision

`lib/youtube.ts` reads the channel, its uploads (up to 200) and video details from the YouTube Data API v3 when the server-only `YOUTUBE_API_KEY` is set. Responses are cached for an hour under the `youtube` tag. Without a key, or on any API error, it serves the snapshot and labels the figures with their date. The `refreshChannel` server action revalidates the tag, throttled to once a minute. Mapping from the API lives in `lib/film.ts` (`filmFromApi`) and is unit-tested.

## Alternatives Considered

### Alternative 1: Snapshot only
- **Pros**: no key, no quota.
- **Cons**: figures go stale; does not meet the request.
- **Why not**: the owner asked for live figures.

### Alternative 2: Client-side fetch
- **Pros**: always fresh.
- **Cons**: exposes the key, costs quota per visitor, delays content.
- **Why not**: security and speed.

## Consequences

### Positive
- Real numbers, cached; the site never breaks when the API fails.

### Negative
- A Short is detected as 60 s or less, because the API has no Shorts flag.
- Country legends come from title and tags only; a film with neither naming a place prints "On the road".

### Risks
- Quota: about 6 calls per hour per deployment, far below the daily limit.
- Without the key in Vercel, the site shows the snapshot from June 2025.
