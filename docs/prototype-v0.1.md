# Prototype v0.1

The [live prototype](https://vibecoder-tool-library-prototype.vercel.app) follows releases from prototype/v0.1. GitHub main remains separate. Issue #5 records this guide.

## History

| Commit | Change |
| --- | --- |
| e9dcc7d37 | Record prototype v0.1 functionality and preview scope |
| ed0cd919a | Record prototype deployment and clarify environment label |
| b4409077e | Improve prototype mobile touch controls and comparison tray layout |
| c7736b1ba | Keep prototype update date readable on mobile |
| 43e8a552d | Simplify prototype wordmark and add focused design skill collections |
| 89e29f87f | Polish desktop and mobile comparisons, add colored tags and dark mode |
| fe42f989a | Shorten section labels and comparison guidance (#2) |
| d3fb9ead6 | Add on-demand GitHub discovery with unreviewed results (#1) |
| 6c265f8e6 | #3 Double-click or double-tap a project priority to restore All work. Search, saved items and filters stay intact. |
| d43a7b515 | #4 Library dates, newest-first sorting and date groups. |
| fb2206db3 | #6 Shared additions through Supabase. Depends on #4. |

## What visitors can do

- Search 121 bundled repositories, filter by role, evidence and maintenance, prioritize for three project types, save locally, and export filtered CSV or JSON. Press / to focus search. Arrow keys navigate sections. Themes follow the device until changed locally.
- Compare up to three entries by task, role, activity and security evidence. Desktop uses columns. Phones stack tools under each criterion. GitHub signals, overlap groups, practical stacks, security notes and evidence explain the curated recommendations.
- Scan GitHub manually by keyword, creation window and sort order. This checks up to 50 search results and skips known identities. The creation window describes upstream projects. Library dates describe when entries joined this collection.
- The original 101 records have no individual addition dates. 18 were added on 8 December 2026 and two on 11 December. Later public entries use the database timestamp in UTC. Sort by Newest added or open New additions.
- Save is private to this browser. Add to library asks for confirmation and publishes to everyone. Other visitors see changes on reload. Community entries participate in search, filtering, comparisons and exports. They have no editorial priority or overlap assessment. [Automated screening and holds](screening.md) apply before publication. They do not update curated stacks or historical research counts.

## Shared service and limits

The free Singapore project vibecoder-prototype serves the library function. GET loads public metadata on startup. POST accepts a repository name and obtains metadata directly from GitHub. The function requires no visitor login. It rejects bundled aliases, forks, archived, disabled, private or unavailable projects and projects older than 367 days. Only the server uses database credentials. Direct anonymous table access is disabled. Never include secrets in HTML.

Unique GitHub IDs and case-insensitive names prevent repeats. The global limits are 30 successful submissions per rolling day and 500 stored entries. These caps do not prevent spam, malicious projects or quota exhaustion. Review community entries before installing anything. A maintainer can remove a specific row in Supabase after verifying its GitHub ID. Visitors cannot edit or remove entries. An outage leaves bundled data usable. Shared entries require connectivity.

## Release and rollback

1. On prototype/v0.1, inspect the issue and commit, check for uncommitted changes, and record the deployed commit. Preserve a backup of shared records before changing the database.
2. Use git revert with the chosen commit hash to create a new undo commit. Revert #6 before #4 if removing dates. For conflicts in generated files, resolve source changes first and run python scripts/build.py. Keep index.html and the generated catalog file, when present, together with the sources. Avoid force pushes.
3. Test locally using the README procedure. Run tests/browser-checks.js, tests/scan.js and tests/shared.js in a dedicated browser. The last test simulates publication. Check both themes, priority reset, dates, offline fallback and mobile comparison. Verify a live submission only with a designated test repository and remove it afterward.
4. Publish only to prototype/v0.1 and deploy that exact commit to the Vercel prototype project. Verify the live alias. For urgent recovery, redeploy the previous working frontend commit first.
5. The Supabase service has its own lifecycle. Reverting HTML cannot disable public submissions. To stop writes, deploy a GET-only version of the library function that rejects POST. Keep the table intact. To restore service, deploy the matching function and catalog from the working commit. Review migration history before applying any new migrations. Never reset the database as part of a frontend rollback.

## Verification on 12 December 2026

100 browser checks passed on the bundled catalog. Separate checks covered touch reset, scan failure states, canceling an addition, duplicate filtering, persistence, and a real cross-browser submission using the project repository. The temporary record was removed.
