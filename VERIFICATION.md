# Verification | December 28, 2026, Eastern time

Based on the public repository at commit 07bdfa0. The new version was tested locally. It has not been pushed or published by the developer.

## What passed

- Node 24 installed the existing pinned dependencies. npm audit reported zero known vulnerabilities in this check.
- 29 offline tests passed. They include UTC rotation, Eastern calendar dates, older items, rejected source data, per-publisher backoff, stale data, distinct corrections, editorial fallback, privacy of upstream records and optional draft checks.
- Wrangler dry-run bundled the Worker with FEED and ASSETS. No Cloudflare credentials were used.
- A local Cloudflare runtime executed the bundled Worker with 24 simulated scheduled events over a two-hour window and isolated KV storage. The upstream responses were replays of actual public responses downloaded during testing, including USCIS's 403. The local runtime used a loopback network interface setting because this environment could not enumerate system interfaces. No test setup is needed for the deployed Worker.
- The resulting test feed had 30 distinct stories, 17 with bilingual summaries and 32 topics with direct matches. The articles included dated archive entries. Counts change over time. Nothing from this local KV was shipped as production state.
- Chromium tests ran at 320, 360, 390, 768 and 1440 pixels. A local static server served the new frontend and the browser read the local Worker's output. Checked case replacement, browser back, no saved selection after refresh, search, keyboard, Spanish, opening the first result, bookmark consent, clearing bookmarks, blocked storage, source links, failed initial request, cached fallback and automatic retry. No extra requests were observed when switching cases. These were simulated viewports, not physical iPhones or Safari.
- To repeat the browser test with Python Playwright and Chromium installed, run `python3 scripts/smoke.py` against a locally running Worker on port 8787. Use LOCAL_SITE to change the local address and FEED_FIXTURE for a saved public feed response. The scripts directory is never served to visitors.

## Independent publisher checks

The separate Node probe reached the real publisher URLs. A blocked source causes the probe to return a nonzero status by design. The probe is excluded from the Cloudflare build.

| Source | Local result |
| --- | --- |
| Federal Register agencies and keyword | HTTP 200, 10 and 4 records, including duplicates |
| Federal Register additional searches | HTTP 200, 3 asylum, 4 employment authorization search results, 2 residence and 2 employment results |
| EOIR | HTTP 200, 6 dated official notices with document links |
| State Department | HTTP 200, December 2026 and January 2027 issue links |
| USCIS RSS | HTTP 403 here. Parser improvements passed offline tests. Live format remains unverified. |

The previous production Worker received HTTP 200 with a format error for USCIS, and HTTP 403 for the bulletin. The new code reports more specific RSS validation errors and preserves the last good snapshot. It cannot make publishers accept a request. Confirm both live outcomes in Menu > Sources & updates. The USCIS archive example was carried forward from the supplied project. Its current page was not independently accessible here.

## Check in production

Verify nine source checks on /api/health, advancing timestamps on repeated rotations, actual direct source URLs, agreement between both languages and reviewed documents, public loading, and CPU and KV usage. Test on a physical phone. A free-plan CPU allowance cannot be guaranteed by a local dry run. Publication gaps, blocked publishers and topics without a direct match remain possible.

The chronological reader replaces the old multi-case controls. The underlying filter library retains its compatibility tests, but the screen always sends it either one topic or an empty list. Case choice and search text stay in memory. Prior saved case preferences and visit markers are removed when the new app loads with browser storage available. Previously saved story IDs remain until cleared.

