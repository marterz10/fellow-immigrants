# Fellow Immigrants

An independent bilingual US immigration news reader. One Worker, Static Assets, one KV namespace and one five-minute UTC trigger. No account details, credentials, AI binding, paid API, analytics or custom domain needed. No visitor can trigger collection. The content under public/ is served to browsers. Keep all private material out of it.

See [Verification](VERIFICATION.md) for results and source limitations. [Optional drafting](OPTIONAL.md) is separate from launch. Keep it off tonight.

## Five checks before sharing

- [ ] GitHub main shows the project files at the repository root.
- [ ] The Worker site, /api/health and /api/feed open.
- [ ] FEED is linked and one five-minute cron is present.
- [ ] Both languages, external links and an empty topic work on your phone.
- [ ] Status labels match what the sources actually returned. Share as a preview while checks are pending.

## Tonight on a Mac

1. Double-click the ZIP in Finder. Open the extracted folder. You should see package.json, package-lock.json, wrangler.jsonc, public, src, scripts, tests and this guide together. If Archive Utility names the folder Archive, rename it fellow-immigrants. Do not double-click index.html to run the site. It needs the Worker.
2. Open wrangler.jsonc in a text editor. Check the name fellow-immigrants, binding FEED and cron */5 * * * *. There is no secret, account ID, AI binding or KV ID to paste. Review src/editor.js for the only manually published stories. Keep passwords and .env, .dev.vars, node_modules, .wrangler and the ZIP out of GitHub.
3. Sign in at [GitHub](https://github.com/new). Name the repository fellow-immigrants. Choose **Private**. Leave the starter README, license and .gitignore off. Select **Create repository**. Click **uploading an existing file**, or **Add file > Upload files**. In Finder, open the extracted folder, select the contents with Command+A and drag them into the upload box together. Do not drag the containing folder or the ZIP. Command+Shift+. toggles hidden files. The optional .node-version and .gitignore can be included but skip .DS_Store. Choose **Commit changes**.
4. On the repository Code screen, confirm main is selected and package.json and wrangler.jsonc are immediately visible alongside public/ and src/. Click public to confirm index.html is inside. If the files are one folder down, correct the upload before connecting Cloudflare. If the branch has another name, rename it to main from the branch list.
5. Go to [Cloudflare Dashboard](https://dash.cloudflare.com/). Select your Free account, then **Workers & Pages > Create application > GitHub** or **Continue with GitHub**. Choose a **Worker** with Git integration. If you see a static Pages upload box, go back. Authorize the Cloudflare GitHub app for **Only select repositories**, choose fellow-immigrants, install and select it. If prompted to create your account's workers.dev subdomain, choose an available account name.
6. Under project settings use the following values. Expand advanced settings if needed.

| Setting | Value |
| --- | --- |
| Worker / project name | fellow-immigrants |
| Production branch | main |
| Root directory | Repository root, leave the default / or blank |
| Build command | `npm test` |
| Deploy command | `npx wrangler deploy` |
| Variables or secrets | None. If a Node version is needed set NODE_VERSION to 24 in the build settings. |
| Optional features | Leave off. Do not add a separate cron in the dashboard. |

7. Choose **Save and Deploy**. Look for installation, passing tests, asset upload and a successful deployment. If prompted to authorize a build token, use Cloudflare's own account flow. Never share it. Create no paid services. On the Worker overview open **Visit** or the workers.dev URL shown in **Settings > Domains & Routes**. Your actual address includes your own account subdomain.
8. Wrangler should provision KV automatically. Check **Bindings** for FEED linked to a KV namespace. If provisioning fails, open **Storage & databases > Workers KV** or **KV**, find the already linked namespace first or choose **Create namespace** and name it fellow-immigrants-feed. Copy the namespace ID, not the account ID. On GitHub click wrangler.jsonc, the pencil, and insert a comma after "FEED" inside its object, then add the field "id" followed by a colon and the actual ID in double quotes. Keep the binding name FEED. Commit to main. Watch the redeploy in Workers & Pages. If the original creation failed before linking, retry the import with the corrected file. Never create a fresh namespace on every deploy.
9. Check the home page on mobile. Tap ES, search N400 and expand the entry. Test Asilo pendiente, a work permit subfilter, and a no-match topic. Check the original links, privacy controls, official tools, Saved and Sources. The USCIS URLs returned access errors here, so test them individually. An unavailable publisher can block a visitor even when the Worker works.
10. In two new tabs append `/api/health` and `/api/feed` to the actual domain. You should see JSON, with sources in health and items and issues in feed. The two manual articles and January 2027 link do not prove collection. **Settings > Triggers** or **Trigger Events > Cron Triggers** should show exactly one five-minute schedule. Check **Observability > Logs** or **Live logs** and the Cron events history. Use live logs if stored logs are off. Do not enable request logging of reader interests.
11. Allow up to 15 minutes for cron propagation, then 30 minutes for a full rotation. Recheck after another 30 minutes, allowing two more minutes for caching. Times in the JSON are UTC. Look for lastAttemptAt and lastSuccessAt advancing, successfulChecks increasing, returned above zero and actual results with valid originals. A 304 revalidates existing data. The latestPublication date can remain unchanged. The two Federal Register searches count as one publisher. State counts only for bulletin links. USCIS is separate.
12. **Launch decision**. A public preview with marked archives and tested official links is reasonable while waiting. Describe automated checks only for two independent publishers that actually returned records and passed repeat production checks. Name the exact coverage, including bulletin-only coverage. Avoid claims of instant news, full monitoring or individual advice.

## Terminal fallback

Use the same account, namespace, repository source and Worker. Keep GitHub up to date since the next main commit can replace a local deployment. Use macOS 13.5 or newer with a supported [Node.js 24 LTS](https://nodejs.org/) installer. On older macOS use the browser route. Open Terminal with Command+Space. Type cd followed by a space, drag the unzipped folder into Terminal and press Return. Run these one line at a time.

```sh
node -v
npm ci
npx wrangler login
npx wrangler whoami
npm test
npm run check
npm run deploy
```

Check that Node starts with v24. npm ci installs the pinned lockfile. Login opens a browser authorization page. whoami lets you confirm the right Cloudflare account privately. test runs offline tests. check bundles without publishing. deploy publishes to the configured name and prints the address. Stop if asked to overwrite an unfamiliar Worker. Sign-in and deployment are unnecessary for local testing. Use npm run dev, open the printed local URL and use Control+C to stop. npm run probe contacts only the fixed publishers, never KV. A nonzero probe exit means at least one source needs inspection. Never use probe as a build gate.

## Editing and correcting news

Open **GitHub > src > editor.js > pencil**. Duplicate a full object in stories, including the braces. Separate entries with a comma. Replace every field with the specific verified document, date, publisher, original title, English and Spanish headlines, two short original summaries and evidence pairs of topic ID and actual phrase. Use a short new stable id, remove sourceHash, teasers and doc for a new manual entry, set archive appropriately and remove unverified comments or effective dates. Add only an exact, reviewed publisher hostname to trusted for new sources. Use kind reporting for journalism, analysis for commentary, ruling for decisions, announcement for agency news or court for court announcements. Official notices, proposed rules, published rules and corrections use notice, proposal, rule and correction. A pin requires both pin.reason and a UTC pin.until. Recheck every original before publication. Do not infer legal effect or repeat whole articles.

For an automatic item copy its exact id and hash from /api/feed. In corrections use a quoted key made of the id, an @ and the hash, with a value containing headings and summaries arrays in English, Spanish order. A changed source hash stops the old text showing. The I-130 archive has an explicit hash for its original Federal Register data. Unmatched automatic versions show the publisher title. To withdraw a story add its exact quoted ID inside suppress, including the prefix. This hides both collected and manual copies with that ID. Click **Commit changes** to main. Watch the build, then recheck /api/feed and the site after the cache expires. Never put an unreviewed draft into Git.

To add a topic, copy a row under the right family in public/topics.js. Keep a unique stable ID. Add both labels, identifiers, literal aliases, related IDs and exclusions in the documented column order. Add a collision test in tests/core.test.js. For another automatic publisher add a fixed HTTPS job in src/sources.js, a strict parser with source-specific URL and date checks, diagnostics in public/app.js, tests and a probe. Keep one job per slot.

## Recovery

- **Build fails**. Open the failed build, look for the first error. Confirm project spelling, root files, Node 24 and the original lockfile. A passing build only proves that the code shipped.
- **Blank or HTML API**. Verify a Worker was deployed, src/worker.js is main, run_worker_first includes /api/* and the root deployment contains public/. Try a private tab. Do not configure an SPA fallback.
- **Waiting or storage error**. Confirm FEED is linked to the right namespace and check KV quota and Cron history. Local Wrangler storage is separate. No visitor action repairs a failed check.
- **403, blocked or invalid XML**. Leave the warning visible. Open the official newsroom directly. Verify the publisher's own RSS link before changing the candidate. Never substitute HTML for a feed, use a proxy or bypass a block. Review source terms before adding any publisher.
- **429 or 5xx**. Inspect retryAt. Automatic retries use backoff and honor Retry-After. Keep the last valid snapshot. No manual retry button can collect news. The reader retry button reloads public JSON.
- **CPU or quota error**. Check Workers Metrics and Cron history, including error 1102. Reduce per_page in src/sources.js from 10 to 6, lower RSS rows and update tests or labels as needed. Keep the size bounds. Increase edge TTL or reduce polling if KV reads run high. Do not upgrade automatically.
- **Rollback**. In Deployments choose the previous working version and select Rollback if offered. Restore the known-good files on main as well, or revert the bad commit or merged pull request. Check FEED, cron and both endpoints again. Rolling back code does not roll back KV data. Suppress a bad record by ID. Do not delete the namespace.

## Operating notes

UTC minutes 00/30 run Federal Register agencies, 05/35 USCIS, 10/40 Federal Register keyword search and 15/45 State. Slots at 20/50 and 25/55 are idle by default. The optional draft module uses selected 25-minute slots only when enabled. EOIR announcement and operations pages are external resources. The first three jobs retain up to 24 recent documents each. Coverage is selective. A short, complete publisher excerpt appears when safe. Otherwise a headline links to the original. Corrections and published rules are not a determination of present legal effect.

Top filters first, then scores direct matches, recency, operational phrases and source type. Routine paperwork and personnel items rank lower. Latest sorts by publication. Searches and filters never leave the browser. Explicit bookmarks are IDs, so a story can age out of the feed. Shared devices may expose saved IDs and selected topics. A private session lasts until reload. The optional visit count stores one completion time locally, compares against the previous visit and ignores initial imports, archives, older backfills and same-day records without precise timestamps. Clear this device removes these site preferences. Hosting and original-link visits still reach their respective providers.

One schedule makes at most 192 baseline KV writes a day. Each uncached API request reads four source keys. Edge caches vary by location, so 100,000 daily KV reads can be reached before 100,000 Worker requests. Workers Free also limits CPU to 10 ms per invocation. A dry run does not measure production CPU. Watch account-wide usage. Keep paid options disabled.

## Review checklist

**Daily, 15 minutes.** Spend 3 minutes on Sources and /api/health. Spend 6 opening top items, checking publication and comment dates, scope and original wording. Spend 4 checking Spanish, correcting or suppressing errors and reviewing the manual EOIR links. Spend 2 checking deployment and the phone layout.

**Weekly.** Reopen every official tool and source. Check for changed publisher markup, bulletin month labels, stale data, missing topics, duplicates, unusual costs, error rates and dependency updates. Test a no-results search, both languages and a private session. Review source terms and the correction list.

**Paste into Claude for help** 

> I am publishing Fellow Immigrants on a single Cloudflare Worker named fellow-immigrants with static assets, FEED KV and one five-minute cron. I use a Mac and the GitHub main branch. Help me diagnose the first failure without changing my account or enabling paid services. Ask for the sanitized first error, the public /api/health JSON and elapsed time since deployment. Give me one browser step at a time, name the exact file and change if needed, and explain how to verify and roll it back. Never request a token, password, personal case information or private drafts. Preserve the last good feed, bilingual interface and honest status labels.

## References

[Git deployment](https://developers.cloudflare.com/workers/ci-cd/builds/) · [Build settings](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/) · [Static Assets](https://developers.cloudflare.com/workers/static-assets/) · [KV automatic setup](https://developers.cloudflare.com/changelog/post/2025-10-24-automatic-resource-provisioning/) · [Cron triggers](https://developers.cloudflare.com/workers/configuration/cron-triggers/) · [Worker limits](https://developers.cloudflare.com/workers/platform/limits/) · [KV limits](https://developers.cloudflare.com/kv/platform/limits/) · [Wrangler support](https://developers.cloudflare.com/workers/wrangler/install-and-update/) · [Federal Register documentation](https://www.federalregister.gov/developers/documentation/api/v1)
