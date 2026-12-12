# Vibecoder Tool Library

A searchable, offline repository library for automation, data pipelines, and software built with coding agents.

123 bundled repositories, with plain-English purposes, project priorities, overlap guidance, retained subpath bookmarks, dated research, and security notes.

[Prototype history, operating limits and rollback guide](docs/prototype-v0.1.md)

[Security screening and manual review](docs/screening.md) · [Agent planning data](planning.json)

## Use it

Download `index.html` and open it in a modern browser. It contains the styles, scripts, and repository data. No installation, account, API key, or server is required.

- **Library:** search, combine filters, rank by project focus, and save a personal shortlist. Double-click or double-tap a priority to restore All work. Sort by Newest added for library dates.
- **Compare:** place up to three repositories side by side. Use task presets or choose tools from library rows, overlap groups, or GitHub signals.
- **Scan GitHub:** choose keywords and a creation window, then run a public search. The first 50 results are filtered against library names and known aliases. Use Add to library to publish a repository for everyone. Confirm before submitting. Flagged or incomplete checks go to private review. Published community entries are automatically screened and unrated. No code is installed.
- **GitHub signals:** compare stars, forks, last push, archive status, and documented security findings. Popularity is not a trust score.
- **Practical stacks:** eight small combinations with adoption checks and alternatives.
- **New additions, Overlap, Security review, Evidence:** inspect the decisions and their sources.

Press `/` to focus search. Arrow keys navigate section tabs. On phones, filters collapse behind the Filters button and comparisons stack by criterion. The theme follows your device until you choose Light mode or Dark mode. Export filtered results as CSV, or all data and saved selections as JSON.

Saved selections use local browser storage when available. Export them to move between browsers or computers. Comparison selections last for the current page session.

## Research dates and limits

- 12 December 2026. Added two scoped Cursor skills under one repository and Gaussian-Splat-Lite. Three additional targets are held in private review.

- Original collection research: 7 December 2026.
- 18 additions and limited security screening: 8 December 2026.
- GitHub metadata for the 121 bundled repositories was checked on 10 and 11 December 2026.

122 entries have reviewed READMEs and repository metadata. One has metadata only. Security screening covers 20 additions and two original entries; the other 101 are explicitly **Not screened**. Metadata updates do not imply a new security review.

Stars and forks measure public interest, not quality, safety, or verified production use. Last push is not a release date. Published advisories, compromised releases, permission exposure, and missing research are different kinds of evidence. There is no combined trust score or GitHub endorsement.

All research is a dated snapshot, not live monitoring. No candidate package was installed or executed for evaluation. No full code audit, malware scan, benchmark, or integration test was performed. Links in each entry lead to the sources.

## Maintain the project

The published `index.html` is generated from:

```text
data/repositories.json  Curated records, source links, and GitHub snapshots
src/template.html      Page structure and explanatory content
src/library.css        Responsive visual design
src/app.js             Search, filters, saved items, exports, and stacks
src/comparison.js      Comparisons and GitHub signals
src/scan.js            GitHub discovery and shared library
supabase/              Shared entry migration and public function
scripts/build.py       Standard-library Python build
tests/browser-checks.js Browser interaction checks
```

After editing source or data, rebuild from the project root:

```sh
python scripts/build.py
```

No npm dependencies or frontend framework are needed. Keep `index.html` in the same commit as its source changes. Retain stable `index` and `id` fields: comparisons, presets, stacks, and saved entries use them. Update the displayed research dates when refreshing evidence; never silently turn an unverified field into a claim.

## Validation

The current version passed 100 browser checks covering comparison selection limits, duplicate prevention, related-tool suggestions, sorting, filtering, saved items, exports, keyboard navigation, mobile widths, and offline use. See [verification notes](docs/verification.md).

To run the interaction checks with an existing Playwright CLI installation, start a local server on port 8765 from the project root. Create an `artifacts` directory for screenshots and exports, then open the server in a dedicated Playwright CLI session and run `tests/browser-checks.js` with the CLI's `run-code --filename` command.

On load, the library requests shared entries from Supabase. Search sends keywords to GitHub on submission. Add sends a repository name for server verification. The 123 bundled records work offline. No trackers, remote fonts, CDN scripts, or scroll animations are included.

Two design skill collections were added on 11 December 2026: jakubkrehel/skills and emilkowalski/skills. Their metadata and selected instructions were read; they are not security-screened. Impeccable was already present. The prototype header uses a compact wordmark, with research dates in the footer.
