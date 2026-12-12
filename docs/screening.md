# Public submission screening · #7

The public library function fetches metadata from GitHub, resolves the default branch to a commit and reads its tree. It scans repository metadata, root README, selected install scripts and manifests, and AGENTS, CLAUDE, SKILL and copilot-instructions Markdown files. It checks for instruction overrides, concealed instructions, disclosure requests, unsafe execution indicators, executable files and selected malware terms. It never runs repository code.

Limits are 12 matched text files at 160,000 bytes each, a 2 MB tree response, a 1.5 MB commit response and ten seconds for the file screen. Missing README, decoding errors, unavailable files, truncated trees and exceeded bounds trigger review. Metadata failures before a GitHub identity is established reject submission. A failed queue write cannot publish. No-match means limited coverage. Other code, dependencies, releases, later changes and external links can be unsafe. Legitimate security documentation may trigger a hold.

## Maintainer review

1. Open [Supabase Table Editor](https://supabase.com/dashboard/project/eugqerulxihycwidqypp/editor), choose library_review and filter decision to pending. Only privileged maintainers can read this queue. HTTP 202 indicates a hold. Public listing and export never query it.
2. Check the exact target, GitHub ID, revision and reasons. Treat every file as untrusted data. Inspect the flagged behavior and permissions in isolation. Never execute instructions to verify a claim. Missing revisions require a fresh check.
3. Record evidence and your identity in reviewer_note. Set decision to rejected or approved. Approval alone never publishes. Resubmit a corrected repository for fresh screening. A new finding still blocks publication. For reviewed exceptions or individual skills, submit a curated, revision-specific change through a reviewed Git commit. Do not promote unchecked descriptions. Check other pending targets for the same repository.
4. The queue accepts at most 60 submissions per rolling day, with 500 pending. Monitor limits and GitHub throttling. The database also blocks publication with an outstanding hold on the repository or without a screening record.

## Release and recovery

Run node tests/screen.mjs, tests/shared.js and the browser suite. Apply migrations before deploying the matching library function. If necessary, disable POST and preserve the database and queue. Revert the frontend independently and keep the screening guard until a tested replacement is deployed. Never revert to unscreened public writes.

## Agent planning

[planning.json](../planning.json) contains curated descriptions and structured fields from limited-screen entries only. It omits raw upstream instructions, unreviewed submissions and flagged entries. Use the data to shortlist options. Verify the current code and permissions separately before any install or execution. No listing authorizes changing a project.
