# Design skills and header refinement

11 December 2026. Changes belong to prototype/v0.1.

Applied selected guidance directly from:
- https://github.com/jakubkrehel/skills/blob/main/skills/better-typography/SKILL.md
- https://github.com/jakubkrehel/skills/blob/main/skills/better-layout/SKILL.md
- https://github.com/emilkowalski/skills/blob/main/skills/emil-design-eng/SKILL.md
- https://github.com/pbakaus/impeccable/blob/main/plugin/skills/impeccable/reference/typeset.md
- https://github.com/pbakaus/impeccable/blob/main/plugin/skills/impeccable/reference/craft-floor.md

Context: an offline reference catalog for an analyst building automation and agent-assisted software. The primary task is finding and comparing repositories. Preserve the existing catalog, system font stack, immediate interactions and absence of scroll effects.

Before: title, subtitle, icon and date competed for mobile width. Fixes to individual wrapping rules compounded the problem.
After: a single wordmark with two distinct text roles, shared baseline and consistent spacing. Metadata moves to the footer. No new fonts or dependencies. No third-party installer, launcher or bundled script was executed; guidance was read directly and applied through the project's existing CSS.

Library: two new entries (Jakub Krehel and Emil Kowalski); Impeccable deduplicated and its reference links retained. Total 121, of which 120 have documentation plus metadata and one metadata only. Security coverage remains 20 screened entries, with 101 not screened. Third-party scanner opinions conflict and were not adopted as safety ratings. Selected instruction review is not an audit of the bundles or release artifacts.

Validation: 94 checks passed. Header checked at 320, 375, 390, 414, 560, 800 and 1440 pixels. All eight panels checked for overflow at mobile/tablet widths; search, filters, comparisons, saved items, exports and offline behavior retained. Desktop and mobile screenshots visually inspected. Physical-device and screen-reader testing were not performed.
