# Optional private drafting

Skip this entire file for launch. No model runs in the delivered configuration. A reviewer can always write a summary in src/editor.js without a model. No model has access to reader data, request details or stored topics.

The [Workers AI binding guide](https://developers.cloudflare.com/workers-ai/get-started/workers-wrangler/) shows the [Gemma 4 26B A4B model](https://developers.cloudflare.com/workers-ai/models/gemma-4-26b-a4b-it/). It was listed in [Cloudflare pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/) on December 27, 2026. The shared free allocation was 10,000 neurons per day. Account access, model availability and present terms must be checked again before use. Stay on Workers Free. If a payment method, upgrade or unacceptable terms are requested, leave it off. A configuration flag cannot detect whether someone subsequently changes your account plan.

## Enable later

1. Confirm in Cloudflare that your plan is Workers Free. Review the model terms, data handling and remaining daily allocation. Keep the feature off on a paid account.
2. Open wrangler.jsonc on GitHub. Use the pencil to insert these two lines immediately above the triggers line, keeping the commas.

```jsonc
  "ai": { "binding": "AI" },
  "vars": { "DRAFTS": "FREE_ONLY" },
```

3. Commit to main and check **Deployments**. Confirm the AI binding and FEED exist. This opt-in enables remote inference. Avoid invoking a scheduled handler locally while AI is enabled.
4. The UTC 00:25, 06:25, 12:25 and 18:25 slots each allow one attempt. A draft window takes the place of one extra Federal Register search. For uninterrupted news rotation, keep AI disabled. No visitor calls. Only new or materially changed public records seen in the past day with sufficient source text are candidates. Version, languages, content hash and model identify an attempt. There are at most four scheduled inference windows daily with a 650-token output cap per job. Reservations and duplicate suppression use KV, which is eventually consistent. This is a best-effort application guard, not a billing limit. Any thrown model error pauses the remaining day. There is no paid fallback.
5. In Cloudflare open **Storage & databases > KV > the namespace linked to FEED > KV Pairs**. Look for keys beginning with `private:draft:`. Only successfully validated pending drafts appear. Select a value to read its ID, hash, both summaries, evidence and flags. Drafts expire after seven days. Invalid outputs are discarded. There can be no drafts even when cron works.
6. Compare the hash with the current /api/feed row. Read the complete original, confirm all conditions, names, numbers, negations, scope, status, effective dates and sources, then have a qualified human check any legally consequential content and the Spanish. The checks only flag possible contradictions and omissions. A draft always requires human review. If uncertain, leave the original alone.
7. Publish only your approved headings and summaries in the corrections object in src/editor.js, following README.md. Use the key made of the ID, @ and the matching hash. Never copy pending drafts or private fields into public assets. No draft can publish itself.

To roll back, remove both inserted lines in the same file, commit, verify the new deployment, and confirm AI no longer appears in Bindings. Optional draft keys expire automatically. Remove an approved correction separately or add its story ID to suppress. Keep FEED intact.
