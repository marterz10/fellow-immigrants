# Release checks

Test date was December 27, 2026, Eastern time. No account connection or deployment was made.

| Status | Result |
| --- | --- |
| Working in local tests | English and Spanish interface, 152 searchable subjects grouped in 12 families, archive, client-side topic matching, bookmarks, source details, private session, feed and health APIs, scheduler, local KV, Federal Register and State parsers. |
| Needs live verification | Production cron timing, actual KV provisioning, CPU and quotas, publisher access from Cloudflare, USCIS RSS and direct USCIS links. AI is disabled and no actual inference was attempted. |
| Manual only | EOIR notices and operating status, external case tools, corrections, reporting, judicial decisions, legal interpretation and review of Spanish summaries. |

## Local checks

- Node 24.24.0 and Wrangler 4.177.0. The offline suite passed 21 tests. It includes XML and JSON fixture validation, invalid dates, Eastern time changes, future items, filtering, stale and unavailable sources, redirects, 304 and 429 handling, duplicates, source revisions, draft rejection and privacy. Test material is outside public/.
- Wrangler dry run succeeded with ASSETS and FEED. Production permissions and free-plan execution time cannot be established by a dry run.
- Local Wrangler served the site and both JSON endpoints. This sandbox needed a temporary loopback-only workaround for Node network interface enumeration. Direct Wrangler scheduled calls returned successfully and wrote per-source network failures into local KV because that runtime could not reach the internet directly. No sandbox workaround ships in this ZIP.
- To exercise the success path, the bundled Worker ran in Miniflare with its outbound requests handled by the environment's network-enabled Node fetch, restricted to the four exact URLs. Two simulated rounds, 30 scheduled minutes apart, contacted the real publishers and wrote local KV. Both Federal Register queries and both bulletin checks succeeded twice. USCIS returned HTTP 403 twice. The resulting feed held 12 distinct stories including the USCIS archive entry, plus two bulletin links. Simulated invocation times do not prove that the production timer fires.
- Playwright and headless Chromium tested the local Wrangler site at 360, 390, 768 and 1440 pixels. The checks covered English and Spanish, direct first load, arrow keys, Enter, Escape, applying and clearing topics, no network requests during filtering, original links, copy fallback, saved items after reload, remembering topics, private mode, clearing data, sources, offline retry and blocked storage. The first-load and populated views were visually inspected at all four widths. The populated views used the response from the integration run. Real Safari, iOS sharing, screen readers and hardware were not tested.
- Nine representative text and background pairs measured above 4.5 to 1. Ink on the main background measured 15.24 to 1, muted text 6.10 to 1 and link blue on light blue 7.47 to 1. This is not a complete accessibility audit.
- The initial 15-result Federal Register queries were reduced to 10 to leave more CPU headroom. Cold local Node runs sometimes exceeded 10 ms. Later local runs were generally below 6 ms per job, with the ten-result sample. Those figures include test harness overhead and do not measure Cloudflare CPU. Check actual production Cron metrics and reduce per_page again if needed. The ingestion parser also bounds response sizes, limits RSS entries and parses just the bulletin section.

## Direct source probes

The live probe deliberately exits nonzero if a publisher fails. No keys, sign-in or production writes were used. Results change with time.

| Source | Observed response | Parsed |
| --- | --- | --- |
| Federal Register agency search | 200 JSON, 17,576 bytes | 9 eligible records out of 10. The first future-dated notice was excluded. |
| USCIS All News RSS candidate | 403 HTML | 0. No alternative official feed could be confirmed. |
| Federal Register immigration search | 200 JSON, 14,710 bytes | 3 relevant published records. Overlap with agency results is removed later. |
| U.S. Department of State | 200 HTML, 177,318 bytes | Current December 2026 and upcoming January 2027 issues. No inferred posting dates. |
| EOIR index and operations | Both 200 HTML | No reliable dated listing in the raw index page retrieved here. The site links to both directly. |

The Federal Register notice 2026-25582 and the January 2027 Visa Bulletin returned HTTP 200. The indexed USCIS announcement and alert listing corroborated the N-400 headline, content and December 17 date. Direct requests for that alert, the newsroom, I-589, N-400, case status and scam prevention returned 403 in this environment. Verify these in a regular browser before sharing. The DOJ court status and pro bono URLs returned 200. Automatic access and publisher policies can change. Recheck the official feed link and reuse terms before expanding collection. No access restriction was bypassed.

## Reproduce

Run `npm ci`, `npm test`, `npm run check` and optionally `npm run probe`. The last command is external and independent of the build. For optional browser checks, install Python Playwright and its Chromium browser separately, start `npm run dev` with fresh local storage, then in another Terminal at the project root run `python3 scripts/smoke.py`. The browser test assumes the default 127.0.0.1 port 8787 and the initial archive before any scheduled collection. This extra tooling is unnecessary for deployment.

## Verification links

[USCIS alert](https://www.uscis.gov/newsroom/alerts/uscis-updates-naturalization-application-to-collect-additional-vetting-information) · [All News](https://www.uscis.gov/newsroom/all-news) · [Federal Register notice](https://www.federalregister.gov/documents/2026/12/16/2026-25582/agency-information-collection-activities-revision-of-a-currently-approved-collection-petition-for) · [Bulletin directory](https://travel.state.gov/content/travel/en/legal/visa-law0/visa-bulletin.html) · [January issue](https://travel.state.gov/content/travel/en/legal/visa-law0/visa-bulletin/2027/visa-bulletin-for-january-2027.html) · [EOIR](https://www.justice.gov/eoir/notices-and-press-releases) · [USCIS forms](https://www.uscis.gov/forms/all-forms) · [State visa categories](https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/all-visa-categories.html)
