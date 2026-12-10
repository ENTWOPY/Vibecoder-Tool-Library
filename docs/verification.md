# Verification

Checked 10 December 2026 using Chromium through Playwright CLI.

## Browser behavior

80 checks passed, including:

- 119 unique entries, 101 originals, and all 107 original bookmark occurrences.
- GitHub metadata sources and dates for all 119 entries.
- Search, combined filters, empty results, project priorities, and star sorting.
- Saved selections surviving reload and retained useful subpath links.
- One, two, and three repository comparisons; a fourth is rejected with an explanation.
- Duplicate selection prevention, replacement, removal, task presets, and related-category suggestions.
- Comparison entry points from the catalog, overlap groups, and GitHub signals.
- GitHub stars, forks, last push sorting, search, and category filters.
- Explicit security statuses, deferred entries, eight stacks, and all 18 additions.
- CSV and JSON downloads, keyboard tab navigation, and the search shortcut.
- All eight sections at 800, 390, and 320 pixel viewport widths without page overflow.
- Collapsible mobile filters and their active count.
- Offline search, security evidence, and comparison.
- No JavaScript errors or external resource requests.

The desktop, comparison, GitHub signals, and phone layouts were also visually inspected. A clipped table label causing mobile page overflow was corrected.

## Scope

These checks validate this website, not the safety or runtime behavior of the listed tools. Repository evaluations remain dated public-source research. The 10 December metadata refresh did not expand the security screen.

The standalone HTML and source build are byte-identical. CSV and JSON exports were checked for row counts and the new GitHub metadata fields.
