# Priority public SEO corrections

Goal: fix reproduced metadata defects and improve accurate public article discovery. User authorises completing fixes and necessary production release across three websites.
Scope: local repository public SEO only. Preserve authentication, billing, account access, existing dates, sitemap exclusions, consent and regulatory copy. No database migrations or new services.
- [ ] Add tested escaped Article + BreadcrumbList JSON-LD to the four existing guides, using visible title, description, date and canonical URL; omit unknown authors/images/modification dates.
- [ ] XIS only: replace five clipped descriptions with complete neutral page summaries; harden clipping without ellipses.
- [ ] Academy only: clarify existing one-off pricing/access and safe support instructions; no invented prices, guarantees, response times or legal changes.
- [ ] Run types, changed-source lint, meaningful regression tests and production builds. Final fresh-context read-only review and fixes.
- [ ] Batch release existing production project using verified source/branch; verify live HTML for all sitemap URLs, private noindex, unknown404, Article/date/escaping, snippets and linked content. Update handoffs and evidence.
Rulings: BiziCore has no confirmed core metadata defect; Article schema is a documented enhancement, not a claimed ranking fix. Do not pad short legal/auth pages for arbitrary word count. Academy origin/main is a separate requirements-only history; base changes on the existing production lineage (845293f plus documentation-only7f120b5), preserve main and auto-deploy safeguards. Owner has already authorised release; no redundant approval loop.

Pre-release verification: XIS: fixed5 manually clipped descriptions via complete neutral summaries and complete-sentence fallback; no promotional or policy changes. Added escaped Article/BreadcrumbList to4 guides, no invented authors or dates.3schema/description tests, types, changed-source lint and production build passed. Full lint has23existing navigation warnings/0errors. Reviewer identified an inaccurate manifesto document-link summary, corrected to observed topics.20sitemap pages were200 before changes; local snippets/schema/private boundaries verified.
Final fresh-context reviewer: no critical/important findings; minor XIS summary accuracy correction applied.
