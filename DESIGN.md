# Approved design contract

Preserve the accepted discussion-first forum direction. This package ports that direction into native Discourse; it does not introduce a new visual concept.

- White/light parent palette, Geist typography, quiet borders and restrained spacing. Respect native theme colors when another palette is selected.
- Featured uses three desktop cards and a horizontally browsable narrow-screen rail. Covers are 16:9, centered, with `object-fit: cover`. No automatic advancement.
- Title and cover link directly to the configured content. An optional discussion link is the only secondary action. No descriptions, separate Read/Watch buttons, or inline video player.
- Real native discussion rows remain the main content. Preserve pinning, permissions, category filters and navigation.
- Participant avatars in lists are 24px. Mobile combines the author and other participants; private messages retain core behavior.
- A subcategory uses one 10px square, diagonally divided between its parent and own colors. A category without a parent uses one color.
- Maintain Featured through public wiki topic bodies. Category creation/reply permissions and wiki edit permissions authorize a non-admin operator group. The admin object list remains a manual legacy fallback. No JSON editing or custom server plugin.
- Maintenance topics and related discussion topics are separate concepts. The optional discussion URL has no automatic fallback to the maintenance topic.
- No added welcome banner, homepage Community Spotlight, footer or additional analytics scripts. Optional link events use the existing GA4 integration.

The earlier browser prototype is the approved visual reference, not a runtime test of this package. Desktop layout was checked in a real Discourse preview. See `docs/VALIDATION.md` for remaining mobile and role checks.
