# Fellow Immigrants | Update 2

This is a complete update for the existing Fellow Immigrants Worker. The website opens one case at a time. Readers can switch cases, return to all cases or refresh to clear the selection. The news list is chronological. Bookmarking a story is optional. AI stays off.

## Publish from a Mac

1. Double-click the ZIP in Finder. Open the extracted folder. At the top level you should see `package.json`, `package-lock.json`, `wrangler.jsonc`, `public`, `src`, `scripts`, `tests` and the three Markdown guides. Your existing production branch was checked against GitHub commit `07bdfa0`. If you have since changed the project, review those edits before overwriting files.
2. Sign in to [the existing GitHub repository](https://github.com/marterz10/fellow-immigrants). Confirm the branch says **main**. For an extra backup use **Code > Download ZIP** and keep that copy separate.
3. In the repository root click **Add file > Upload files**. In the new extracted folder press **Command + A** and drag the selected contents onto the GitHub upload area. Use Finder in Chrome to preserve folders. Upload the files inside the folder, including the four subfolders. Do not drag the outer folder or the ZIP. Leave existing files in place. A matching path updates that file. Other paths are left alone.
4. Check for `public/app.js`, `public/harbor.svg`, `src/worker.js`, `src/editor.js`, `src/sources.js` and `tests/upgrade.test.js`. The paths must start there, with no outer folder name. Unchanged files may be omitted from the changes. Keep credentials, .env, .dev.vars, .wrangler and node_modules off GitHub.
5. Type **Simplify case pages and improve automatic news checks**. Choose **Commit directly to the main branch** and **Commit changes**. If the branch is protected, follow GitHub's prompt to create and merge a pull request instead.
6. In [Cloudflare](https://dash.cloudflare.com/) go to **Workers & Pages > fellow-immigrants > Deployments**. Check for the new commit. Wait for **Ready** and confirm it is active in Production. Keep the existing Worker, public URL, Git connection, build token and KV namespace. Only this project needs an update.
7. Open [Fellow Immigrants](https://fellow-immigrants.tmprofessionalreal.workers.dev/) and press **Command + Shift + R**. Check for **Choose your case** with a harbor illustration. Tap Pending asylum. The latest matching article opens if one exists. Use Change case to search for N400. Return to All cases and switch to ES. A reload should bring back the home page.
8. Open **Menu > Sources & updates**. Expand the publisher rows to see the last success, last attempt, errors and retry times. Check [health](https://fellow-immigrants.tmprofessionalreal.workers.dev/api/health) for `"version":2` and `"source":"eoir"`. In [the feed](https://fellow-immigrants.tmprofessionalreal.workers.dev/api/feed) look for items and issue links. A successful deployment can still have individual source failures.
9. Allow a full 30 minutes for the main sources, up to two hours for all four extra searches and a few additional minutes for caching. If you had to reconfigure the timer, allow up to 15 extra minutes for it to propagate. Check again after another rotation. Look for successfulChecks increasing and lastSuccessAt advancing. A new article appears only when the publisher releases something that passes the checks.

### Only if the build did not start

In **Settings > Builds** confirm the following. If the Git warning returns, add this repository to the Cloudflare GitHub app's selected list while keeping your previous selections. Your other sites can keep their current access. Retry the build for the new commit after fixing the connection.

| Setting | Value |
| --- | --- |
| Worker | fellow-immigrants |
| Repository | marterz10/fellow-immigrants |
| Branch | main |
| Build | npm test |
| Deploy | npx wrangler deploy |
| Root | / |
| Additional variables | None |
| AI | Disabled |
| Production binding | FEED linked to fellow-immigrants-feed |
| Cron | One trigger, `*/5 * * * *` |
| Public address | workers.dev enabled |

The existing configuration already declares the trigger and binding. Avoid adding a second timer. If automatic provisioning fails, find the **existing** namespace under Storage & databases > KV. In wrangler.jsonc you can set the id field inside the FEED binding to the real namespace ID. Keep the old namespace. Never paste a token into the repository or a support conversation.

## What stays updated

Cloudflare runs one scheduled job every five minutes in UTC, even with your computer off. Each main source has a turn twice per hour. Failed sources wait longer before retrying. The screen fetches the shared feed every three minutes while visible and when returning to an older tab. Reload feed requests the public copy. It cannot force a publisher check. If new items arrive during reading, tap Show new stories.

| UTC minute | Job |
| --- | --- |
| 00 and 30 | Federal Register agency search |
| 05 and 35 | USCIS All News RSS |
| 10 and 40 | Federal Register immigration keyword search |
| 15 and 45 | State Department Visa Bulletin index |
| 20 and 50 | Justice Department immigration court notices |
| 25 and 55 | Rotate through I-589, I-765, I-485 and H-1B searches, one every half hour |

The four extra Federal Register searches each run once per two hours with AI off. Only a matching title or abstract from a relevant agency is accepted. These searches do not represent separate publishers. Each query reads at most eight or ten documents. EOIR requires a dated announcement and a specific Justice Department document in the same paragraph. Court operations remain a manual link. The Visa Bulletin is under Menu and shows issue months separately. The site never asks for a receipt number or personal case details.

- **Partial coverage** means at least one source is still waiting, delayed or unavailable. A source that last succeeded over 90 minutes ago is marked delayed, or 180 minutes for the slower searches. Status shows Eastern time. The API returns UTC. A source can check successfully without posting new articles.
- **USCIS** returned an unusable feed to the previous version. This version supports more publication dates and link formats. Open the USCIS row to see whether the new parser succeeded. If the publisher rejects requests or no trustworthy date is available, use the [USCIS newsroom](https://www.uscis.gov/newsroom/all-news). The site never guesses dates from a check time.
- **State Department** previously returned 403 to Cloudflare. Keep using the [official Visa Bulletin index](https://travel.state.gov/content/travel/en/legal/visa-law0/visa-bulletin.html) when that happens. The fallback issue is dated January 2027 and labeled as an archive. Replace it in public/core.js only after verifying a newer issue at the official index.
- **No match** describes the current feed, with no implication about any individual case. Eight dated editorial stories can appear before collection starts. Archived records never count as successful checks. Some headlines remain in English until reviewed. Treat the site as a public preview until two distinct publishers deliver authentic records on repeated production checks.

### How to recover

- If the old design remains, check the deployed commit, root file paths, and public/harbor.svg. Try a private window. If the API returns HTML, check that the Worker points to src/worker.js and that run_worker_first includes /api/*.
- If news fails to load, the browser retries automatically. When available it uses a copy of the public feed less than 24 hours old on an initial fetch failure. The copy contains no selected case, search or bookmark. This is not a full offline installation. A first-time reader can still use official links if the page itself loads.
- If all sources say Waiting or storage, confirm the FEED binding, cron and KV quota. Open the Worker’s **Observability > Logs** or live logs and review scheduled events. Check Metrics for errors or CPU limits. A 403 means the publisher refused the request. A 429 asks for fewer requests. Let retryAt pass. Do not add extra timers or bypass restrictions. For rss-date, rss-link, rss-root or court-entries, inspect the official publication format before changing the parser.
- For error 1102 on a specific job, reduce the result count or amount parsed for that source in src/sources.js. The free CPU allowance must be confirmed from real invocations. The timer runs at most 288 ordinary scheduled jobs per day and writes at most one shared snapshot per job with AI off. Each uncached feed or health request reads up to nine KV keys. Edge caching limits repeated work. Free allowances are shared across the account. Monitor usage across your projects.
- To roll back, open **Deployments**, select the previously working production version, and use its rollback action if available. Restore that version's files on GitHub main as well so the next deployment stays consistent. You can re-upload the backup contents and commit. Keep the same Worker and KV. The original four snapshot keys remain compatible.

## Editing news and checking quality

In GitHub open src/editor.js and use the pencil. Add a story only after checking a specific publisher page, publication date and original headline. Copy an existing story object with a unique id, literal matching evidence and concise reviewed English and Spanish headings and summaries. Omit the sourceHash for a new manual-only item. Add a reviewed publisher hostname to trusted if necessary. Keep draft work out of the public repository. Commit and check the deployment.

For automatic records, use the exact id and hash from /api/feed joined with @ as a key under corrections. A changed source hash removes the prior edit. To withdraw a record, put its quoted ID inside suppress. Verify both languages and the original link. Consequential legal summaries warrant a qualified human review. Never promise personal outcomes. See OPTIONAL.md only if you later choose to explore private AI drafting.

Spend 15 minutes daily checking source failures, reading the newest original documents, and reviewing bilingual wording. Weekly, confirm that the bulletin and official links still work, check court notices and compare results to official agency sites. Check Cloudflare usage, dependency updates and the phone layout. Report issues with the affected source, time, HTTP status, error code and last success. Exclude tokens, account details and any personal immigration information.

## Optional local checks

On a Mac with a supported Node.js 24 installation, open Terminal. Type `cd ` with a space, drag the extracted folder into Terminal and press Return.

```sh
npm ci
npm test
npm run check
npm run dev
```

The commands install the pinned packages, run local tests, bundle without deploying, and start a local Worker. Open the printed URL. Stop with Control + C. The optional `npm run probe` contacts only the configured publishers and reports failures without updating production. Leave it out of the build command. GitHub remains the recommended route. If a direct deployment is necessary after syncing main, run `npx wrangler login`, `npx wrangler whoami` and `npm run deploy` in that order, after checking the account and project. No password belongs in these files.

[Cloudflare Builds](https://developers.cloudflare.com/workers/ci-cd/builds/) · [Cron](https://developers.cloudflare.com/workers/configuration/cron-triggers/) · [Worker limits](https://developers.cloudflare.com/workers/platform/limits/) · [KV limits](https://developers.cloudflare.com/kv/platform/limits/) · [GitHub file uploads](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository)

