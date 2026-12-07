# Decision log

Short records of decisions that shape the product and code. Newest at the bottom. To change a
decision, add a new entry that supersedes the old one rather than editing history.

Format: **ID — title** · date · status. Context → Decision → Consequences.

---

### D-001 — Convex is the only trusted backend · 2026-10-02 · accepted
**Context.** Scores, Stripe state and usage were written by public Convex mutations and Next.js API routes that trusted client input.
**Decision.** All logic that affects money, access, roles or scores runs in Convex (queries/mutations/actions/http). Next.js is UI and marketing only. Writes that only the system should make are `internal*` functions.
**Consequences.** One trust boundary; secrets (OpenAI, Stripe) live in Convex env. Next.js API routes were deleted. Stripe webhook URL moves to `<deployment>.convex.site/stripe/webhook`.

### D-002 — Roles are never accepted from the client · 2026-10-02 · accepted
**Context.** `users.syncCurrentUser` accepted a `role` argument, so anyone could make themselves `platform_admin` from the browser console.
**Decision.** Roles change only via the admin console, admin invites, or `npx convex run users:setRole`. Clerk `publicMetadata.role` is no longer read.
**Consequences.** Existing admins keep their role. Thomas (and future admins) are added via **Admin → Invites**.

### D-003 — Bill server-metered practice minutes, not tokens · 2026-10-02 · accepted
**Context.** Credits were 1,000 tokens each, counted from browser-reported events (which never arrived for realtime voice). Learners can't reason about tokens; realtime audio tokens cost far more than text tokens.
**Decision.** The unit is the practice minute: server time from `startAttempt` to finish/last heartbeat, rounded up per attempt, capped at 30 min. Grading and translation are included.
**Consequences.** Billing is tamper-resistant and understandable. Token usage is still logged (`aiUsageEvents`) for cost analysis only.

### D-004 — Hard limits, no overage invoicing · 2026-10-02 · accepted
**Context.** v3 created Stripe invoice items for overage on paid plans and did nothing on Free.
**Decision.** Minutes are prepaid. When they run out, sessions can't start and live sessions end; the learner tops up with a pack or upgrades.
**Consequences.** No surprise bills, simpler support. Revenue upside from heavy users comes from packs.

### D-005 — Free tier: 10 min/month, free modules, one preview per premium module · 2026-10-02 · accepted
**Decision.** Free covers enough for one or two full dialogues a month. Each premium module (e.g. NAATI CCL) has at least one `isFreePreview` dialogue so the paywall comes *after* the learner has felt the product.
**Consequences.** Run `migrations:setFreePreviews` to choose the preview dialogues.

### D-006 — Any pack purchase unlocks premium modules · 2026-10-02 · accepted
**Context.** CCL candidates prefer one-off packs over subscriptions; a pack that only works on free modules would be useless.
**Decision.** `premiumAccess = paid plan || has any pack grant`.

### D-007 — Launch prices are provisional · 2026-10-02 · open
**Decision.** Pro A$29/150 min; packs A$19/30, A$39/80, A$69/160 (matching the prices already on the CCL page). AUD.
**Consequences.** Revisit after ~200 metered minutes using Admin → AI cost per minute. Change in `lib/plans.ts` and Stripe together.

### D-008 — Pack minutes never expire · 2026-10-02 · accepted
**Context.** Expiry needs FIFO consumption accounting and generates support load.
**Decision.** No expiry. Allowance is spent before packs.

### D-009 — Grading is server-side; transcripts remain client-captured · 2026-10-02 · accepted (known limitation)
**Decision.** The grader loads the scenario from the database, treats the transcript as untrusted, clamps scores and derives pass/fail itself. The transcript still comes from the browser (that's where Realtime transcription events arrive).
**Consequences.** Scores can't be set directly, but a determined user could forge a transcript. Fine for practice; not fine for credentials. Future: OpenAI Realtime sideband/webhooks to capture transcripts server-side before issuing anything credential-like.

### D-010 — The English professional always speaks English; no direction flip · 2026-10-02 · accepted
**Context.** Thomas: choosing English/Spanish produced an English-speaking traveller and a Spanish-speaking officer; the flip toggle was unnecessary. A runtime bug since 21 Aug assigned agent A the *target* language, contradicting its own "speak only English" instructions.
**Decision.** Pairs are "English ⇄ X". The participant authored as English keeps English; the other speaks X. The flip button is removed. Scenario text naming another language is re-pointed to X at runtime.

### D-011 — The interpreter opens by introducing themselves to the client · 2026-10-02 · accepted
**Context.** Thomas: in practice the interpreter first introduces themselves to the non-English speaker and explains how they will help. Users didn't know how to start.
**Decision.** No AI speaks first. The coach bar walks: (1) introduce to the client, (2) switch and introduce to the professional, (3) interpret.

### D-012 — Assessed vs Practice sessions · 2026-10-02 · accepted
**Context.** Thomas: the live transcript is "kind of cheating"; useful for practice/debug. Scoreless sessions shouldn't spend tokens on grading.
**Decision.** Assessed (default): transcript hidden, scored. Practice: live transcript with per-line translation, never sent to the grader. `translateLine` is refused for assessed attempts. Both consume minutes (voice is the cost).

### D-013 — The professional ends the conversation · 2026-10-02 · accepted
**Context.** Thomas: sessions could go on forever.
**Decision.** The English-speaking agent has an `endCondition` (admin-editable; defaults to its goal) and an `end_conversation` tool. When it has what it needs and nothing is pending, it closes and calls the tool; the UI prompts the learner to Finish. Hard cap 30 min per attempt.

### D-014 — "Clinician", not "Practitioner" · 2026-10-02 · accepted
**Context.** Thomas: "practitioner" also describes interpreters.
**Decision.** Seed data and the admin default say "Clinician"; `migrations:renamePractitionerRole` updates live scenarios. Prefer specific titles (doctor, nurse) when authoring.

### D-015 — Visual language: Uber-like monochrome, colour means something · 2026-10-02 · accepted
**Decision.** See [design-system.md](design-system.md). Black/white, Inter, flat surfaces. Lime = progress/success/primary action on dark; blue = live/selected; red = mic open.

### D-016 — NAATI CCL is the provisional wedge · 2026-10-02 · open
**Context.** The CCL landing page and pack pricing exist, but production data shows no CCL sessions; signups spiked late September.
**Decision.** Build onboarding and the catalog around goals (CCL first for CCL learners) and measure with GA funnel events before committing roadmap effort.

### D-017 — One live attempt per user · 2026-10-02 · accepted
**Decision.** Starting an attempt closes (and charges) any other live attempt. Prevents parallel sessions on one balance.

### D-018 — CCL scores display out of 90 · 2026-10-02 · accepted
**Context.** v3 showed raw 0–100 scores with "/90" appended.
**Decision.** Store 0–100; display `round(score × 0.9)` out of 90, pass at 63 (`lib/scoring.ts`). Real CCL also requires ≥29/45 per dialogue — implement with the two-dialogue mock test.

### D-019 — Camera self-view is opt-in and never recorded · 2026-10-02 · accepted
**Context.** v3 requested camera permission on load, adding a scary prompt before practice.
**Decision.** Off by default; "Show camera" toggle in the room.

### D-020 — Admin invites via Clerk; role applies only to a verified email · 2026-10-02 · accepted
**Decision.** `adminActions.inviteUser` sends a Clerk invitation and stores the role. `syncCurrentUser` applies a pending invite only when the email comes from the Clerk identity token.
**Consequences.** Requires the Clerk "convex" JWT template to include `email` and `email_verified` (it does by default) and `CLERK_SECRET_KEY` in Convex env.

### D-021 — No self-serve organisation plan yet · 2026-10-02 · accepted
**Decision.** Team features (cohorts, trainer dashboards, CSV import) aren't built, so the Team tier is "contact us" and not purchasable.

### D-022 — Testing with convex-test, pinned to the installed Convex · 2026-10-02 · accepted
**Decision.** Business rules are covered by `convex/tests/*.test.ts`. `convex-test` is pinned to 0.0.54 (peer `convex@^1.32`); upgrade both together.

### D-023 — Long-tail SEO pages backed by real scenarios · 2026-10-02 · accepted
**Context.** Traffic rose after the CCL landing page; generic CCL terms are competitive.
**Decision.** Programmatic per-language CCL pages plus domain pages (NDIS, telephone, medical, legal, diploma, CPI), each listing only dialogues that exist. Content in `lib/seo-pages.ts`; new scenarios in an insert-only content pack. See [seo.md](seo.md).

### D-024 — Generated portrait avatars · 2026-10-02 · proposed
**Context.** Only one scenario had avatars; initials circles feel impersonal.
**Decision.** `avatars:generateMissing` creates one portrait per participant with the OpenAI Images API and stores it in Convex. Admin uploads are never replaced. Style (monochrome vs colour) to be chosen by the founder.

### D-025 — English-only role-play mode · 2026-10-02 · accepted
**Context.** The engine isn't only for bilinguals: OET, IELTS, AMC and OSCE candidates practise spoken role-plays where they play themselves.
**Decision.** Scenarios can set `practiceRuntime.practiceType = "roleplay"` with `learnerRole`, `taskCard`, `learnerOpens` and `timeLimitMinutes`. One AI participant (patient/relative/colleague/examiner) speaks English; the task card stays on screen; sessions end at the exam time limit. Grading uses a per-exam rubric (`lib/rubrics.ts`) mapped onto the five stored dimension slots, with honest caveats (no pronunciation from transcripts). Scores display on the exam's scale (OET /500 + grade, IELTS band /9, CCL /90) as estimates.
**Consequences.** One engine for interpreting and speaking exams. Speaking goals skip the language step in onboarding.

### D-026 — Exam selection · 2026-10-02 · accepted
**Decision.** Build OET (Nursing, Medicine), IELTS Speaking, AMC Clinical, NMBA OSCE and one US medical interpreter oral module serving both CMI and CHI landing pages. **Do not** market NAATI CI practice: the CI test has no dialogue task. Court interpreting and UK DPSI are next candidates. See [research/exams-2026-10.md](research/exams-2026-10.md).

### D-027 — Admin email campaigns via Resend with first-party tracking · 2026-10-03 · accepted
**Decision.** Campaigns live in Convex (`emailCampaigns`, `emailRecipients`, `emailClicks`); Resend's batch API delivers. Opens, clicks and unsubscribes are tracked by Convex HTTP routes proxied under `www.xingo.ai/e/*`, so links show the XINGO domain and work regardless of Resend plan. Batches are claimed atomically (no duplicate sends). Unsubscribes set `users.emailOptOut` and are always excluded. One-click `List-Unsubscribe` headers for Gmail/Yahoo bulk-sender rules. See [runbooks/email-setup.md](runbooks/email-setup.md).

### D-028 — Every session has an end, and unfinished sessions score lower · 2026-10-03 · accepted
**Context.** Learners reported that dialogues "never end": only exam role-plays had a time limit, and the room waited for the learner to press Finish.
**Decision.**
- **Time limit for every scenario.** `practiceRuntime.timeLimitMinutes`, or a default from `lib/plans.ts` (two-party interpreting 12 min, single speaker 10, role-play 10; roughly twice a typical run). The room ends the session at the limit; the heartbeat ends it server-side 20 s later as a backstop. Admins can set it per dialogue.
- **Objective reached.** The professional/role-player calls `end_conversation` (`objective_met`) after a closing line. Role-play: the room wraps up once the audio goes quiet. Interpreting: the learner first relays the closing line to the other party (45 s fallback), then the room wraps up.
- **Stuck.** The AI may end with `learner_stuck` when the learner clearly can't continue. The room also warns after 45 s with nobody speaking and ends the session as `stalled` at 90 s.
- **End reason recorded.** `sessions.endReason` ∈ objective_met | learner_finished | time_up | stalled | out_of_minutes. The client's claim is checked against the server clock (`resolveEndReason`): "time up" before the limit becomes `learner_finished`.
- **Completion-aware scoring.** The grader judges completion from the transcript (`reachedEnd`, `coveragePercent`, `unfinished`). An unfinished session's score is scaled by coverage (`applyCompletion` in `lib/scoring.ts`) and can never pass. A session that times out or stalls with fewer than 3 learner turns scores 0 rather than "too short". Leaving early by pressing Finish with < 3 turns stays ungraded. The results page explains the scaling.
**Consequences.** Older attempts have no `endReason`/`completion` and display as before.

### D-029 — One voice at a time; the room is live only when everyone is connected · 2026-10-03 · accepted
**Context.** Both AI participants could talk at once, and learners could talk or switch person before the voice connections were ready.
**Decision.** Both participants connect in parallel before the room goes live. While connecting, tiles show "Connecting…", the mic is disabled and pressing Space explains why. Floor rule: when the learner holds to talk, every other participant is interrupted and muted; after the learner releases, only the person addressed may answer. As a backstop, if level meters detect two voices at once, the one the learner isn't addressing is cut off.

### D-030 — "Course", not "module" · 2026-10-03 · accepted
**Context.** "Module" sounds like enterprise LMS jargon, and the founder dislikes it.
**Decision.** Learners and creators see **course** everywhere; the in-app library moved from `/modules` to `/courses` (permanent redirects in `next.config.ts`). A course contains **scenarios** (learners see dialogues or role-plays). Stored data and code identifiers keep `module` (`modules` table, `moduleId`) to avoid a risky migration. Glossary in `design-system.md`.

### D-031 — Community marketplace with a 25% creator revenue share · 2026-10-03 · accepted
**Context.** Growth through content we don't have to write ourselves: trainers, teachers and employers can turn the conversations they know into practice, including English-only role-plays, and earn from it.
**Decision.**
- Community courses are `modules` rows with `source: "community"` and an `ownerClerkId`, plus a `courseListings` row (marketing page: slug, tagline, banner, logo, keywords, what you'll get, certifications, status draft/published/removed). Ids start `rp-` (role-play) or `int-` (interpreting) so `rubricForModule` can pick the generic role-play rubric without a lookup.
- They appear in a learner's library **only after the learner adds them** (`libraryItems`); unpublishing or removal hides them and blocks practice (`COURSE_UNAVAILABLE`). Owners and admins can always open their drafts.
- Practice costs learners normal minutes; community courses are never plan-gated.
- **Creator earnings:** 25% (`CREATOR_REVENUE_SHARE`) of XINGO's net revenue (after GST and ~3% card fees) from *paid* minutes practised in the course: Pro allowance minutes valued at price ÷ allowance, pack minutes at the cheapest pack's per-minute price. Free-plan minutes, the creator's own practice and admin practice earn nothing. Recorded per charged attempt in `creatorEarnings` at charge time (`closeAndCharge`).
- **Payouts:** Stripe Connect Express, monthly, from A$50, after a 30-day hold, triggered by an admin (`connect.runPayouts`). Off until `STRIPE_CONNECT_ENABLED=true`. See `runbooks/stripe-connect-setup.md`.
- **Moderation:** signed-in users report courses (one open report each); admins get an email and review in Admin → Reports (dismiss or take down). Admin → Marketplace lists every course with take-down/restore.
**Consequences.** At current realtime costs XINGO's margin per minute is thin; the share is one constant to tune once `aiUsageEvents` has real cost data. Scenario prompts written by creators steer only their own course's AI; graders still treat transcripts as untrusted.
**Open.** Creator terms (revenue share, takedown, withholding) need a legal page before payouts go live. Course ratings/reviews and team-private courses are not built.

### D-032 — Public pages don't load Clerk or Convex · 2026-10-03 · accepted
**Context.** The root layout wrapped every page in `ClerkProvider`, the Convex client and the user-sync component, so anonymous visitors to marketing, SEO and blog pages downloaded and ran the heaviest scripts on the site (and hit Clerk's API) before seeing anything.
**Decision.** `AppProviders` (`components/providers/app-providers.tsx`) wraps only the route groups that need them: `(dashboard)`, `(marketplace)` and `(auth)` (sign-in/sign-up moved out of `(marketing)`). The public header and mobile nav pick "Dashboard" vs "Log in" from Clerk's non-secret `__client_uat` cookie (`components/auth/signed-in-hint.ts`) — a display hint only, never access control. `clerkMiddleware` still runs on every route, so server-side auth and route protection are unchanged.
**Consequences.** Marketing pages make no Clerk or Convex requests. Signed-in users no longer see their avatar menu on public pages, just a Dashboard button. Moving between public and app pages mounts Clerk once.

### D-033 — Admin Lab: auto-switch by spoken language (experiment) · 2026-10-03 · proposed
**Context.** Hold-to-talk plus tap-to-switch works and stays as the learner experience. The founder wants to test whether the room can route speech by language instead of by tapping.
**Decision.** An admin-only Lab (`/admin/lab`, linked from Admin) with a separate room (`components/admin/lab/auto-switch-room.tsx`) that doesn't touch the practice room. Both AI participants receive the microphone with turn detection off. Each utterance (hands-free voice activity detection, or hold Space) is also recorded locally and sent to `labActions.detectLanguage` (admin-only; Whisper `verbose_json` returns the language). The buffered audio is then committed only to the participant who speaks that language and cleared for the other; ambiguous results alternate. Sessions are `practice` mode (never scored). A routing log shows detected language, latency and reason.
**Consequences.** Adds roughly a Whisper round-trip (~1 s) per turn plus a small Whisper cost. Hands-free needs headphones (agent audio would otherwise trigger the voice detection). If it works well, the next step is lower latency: detect from the first second of speech, or use the realtime transcript's language.

### D-034 — Practice room: step guide, transcript reveal ends scoring, full-width layout · 2026-10-03 · accepted
**Context.** Learners lost the context once a session started (the briefing disappeared), the transcript couldn't be found, and the room was a narrow centre column even on large monitors. An AI "customer" also introduced herself as the interpreter during an English-only session.
**Decision.**
- **Side panel**, docked to the right on large screens: "Your task" (one line) and the current step only; finished steps collapse into ✓ / ~ / ✗ markers. Interpreting: introduce yourself to each party, then one step per speaker turn ("Interpret Olivia's turn for Elena"). Role-plays: the task card as a checklist. Logic is a pure function of the transcript (`components/practice/session-guide.ts`), so push-to-talk is untouched.
- **Practice mode coaching:** each attempt is checked by `practiceActions.coachTurn` (refused in assessed mode) and gets a verdict and one-line tip. After a missed or partial turn the learner can ask the speaker to repeat and try again, up to three tries, then the step closes. Assessed mode only tracks progress, like the real test.
- **Transcript:** hidden by default in both modes. Showing it during an assessed session asks for confirmation and switches the attempt to practice (`practice.switchToPractice`, one way), so it isn't scored.
- **Layout:** live sessions use the full width: stage centred with larger participants, panel fixed to the right (400–460 px); stacks on small screens.
- **Agent identity:** interpreting agents are told they are never the interpreter. When both parties share a language (English only), authored notes like "you don't speak English" are overridden instead of contradicting the language rule.

### D-035 — Terms, Privacy Policy and Creator Terms, accepted before use · 2026-10-03 · accepted
**Context.** Taking payments, paying creators and processing voice through AI providers needs published terms and a privacy policy (Australian Privacy Act / APPs, Australian Consumer Law), and users must actually agree to them.
**Decision.** `/terms`, `/privacy` and `/creator-terms` (drafts written in plain English; to be reviewed by a lawyer before relying on them). Acceptance is recorded per user (`users.termsVersion`, `termsAcceptedAt`) against `LEGAL_VERSION` in `lib/legal.ts`. A blocking `TermsGate` appears in the app straight after sign-up and, for existing users, on their next visit; the server refuses practice (`startAttempt`) and checkout with `TERMS_REQUIRED` until the current version is accepted, so the gate can't be bypassed. Bumping `LEGAL_VERSION` asks everyone again. Publishing a marketplace course requires agreeing to the Creator Terms. Sign-up shows a notice linking both documents.
**Open.** Lawyer review. (Entity XINGO Pty Ltd, ABN 26 683 778 010, added to all three documents and the footer.)

### D-036 — Customer emails for major account events · 2026-10-03 · accepted
**Decision.** Event emails are sent through Resend from `XINGO <hello@xingo.ai>` with the branded "letter" template: welcome (sign-up), minute pack bought, Pro started, Pro cancelled (ends on date), Pro ended, payment failed, out of minutes (at most monthly), and for creators: course published (first time), course removed, payouts set up, payout sent. Content in `lib/email/transactional.ts`; queued from the server mutation where the change happens (`queueEmail`, `convex/model/notify.ts`), so only committed changes email anyone; sent by `transactional.send` with a Resend idempotency key per event so Stripe webhook retries don't duplicate. Subscription emails fire on state *transitions* only. **No monthly invoices or renewal emails** (Stripe's own receipts are a Dashboard setting). These are service emails, sent regardless of the news opt-out, and never contain marketing.

### D-037 — 14-day onboarding series, tailored to the learner's goal · 2026-10-03 · accepted
**Decision.** Every new learner (free included) gets an email on days 1, 3, 5, 7, 9, 11 and 13 after sign-up, on one of seven pathways chosen from their goal (IELTS, OET, clinical, CCL, interpreter, US interpreter, general — `trackForGoal`). Mostly genuinely useful prep advice for their test with one next step, adapting to progress (day 1 changes if they've practised; day 7 shows real sessions, best score and minutes). A daily cron at 23:07 UTC (~9–10am Sydney) queues the day that's due (`dueOnboardingDay`: one day of slack, never a backlog, so existing users aren't blasted); `onboardingEmails` records each send so nobody gets a day twice. It respects `users.emailOptOut`; every email has a one-click unsubscribe (`/e/u/<users.emailToken>`, RFC 8058 headers). Admin → Email shows counts. Content: `lib/email/onboarding-content.ts`.

### D-038 — XINGO Originals, creator pages and real ratings · 2026-10-03 · accepted
**Context.** The marketplace launched empty; the founder wanted it full of human, everyday practice (cafés, bars, neighbours, parents, first jobs, care work, trades, dating and friendship, new arrivals, community interpreting) to show what anyone could create, plus ratings and popularity.
**Decision.**
- **10 in-house studios ("XINGO Originals")**, 100 courses, 300 scenarios (`convex/content/originals/*`), seeded with `originals:seedCreator` (insert-only). Each studio has its own name, bio, accent colour and generated visual style (logo, avatar, profile banner, course banners) plus a photo portrait per AI character. They're labelled "XINGO Original" on cards, course pages and the creator page, owned by `house:<handle>`, free to add (normal minutes) and **never earn or get paid**.
- **No invented social proof.** Ratings, learner counts, sessions and passes are real: ratings only from learners who finished a session in that course (one each, editable, `courseRatings`); counters (`practiceCount`, `passCount`, `addCount`) update from real activity. Badges (New, Popular, Top rated) and sorting (Popular / Top rated / New) are computed from those numbers (`lib/marketplace.ts`). Fake ratings or user counts would be misleading under the Australian Consumer Law.
- **Creator pages** at `/marketplace/creators/<handle>` (profile, real totals, courses). Real creators get a profile automatically on their first course and can edit it from "Created by you".
- **Learner progress** per course ("2 of 3 scenarios passed", "Course passed") on the course page.
- **Update 2026-10-03: account-style creators and admin override.** The studio set read as obviously generated, so it was regrouped into 25 small creator accounts (`convex/content/originals/ugc.ts`, applied by `originals:applyUgcCreator` / `applyUgcDrops`): uneven course counts (1–7), 1–3 scenarios per course, 73 courses kept, 27 removed. Images are candid phone-style photos of places, objects and hands (no faces, no text). Creators are accounts, not invented people: no personal names, credentials or life stories. The loud "XINGO Original" card badge was removed; course and creator pages carry a quiet "Made by the XINGO team" line, so the disclosure stays. Platform admins can edit any course or creator, move courses between creators, publish/unpublish, take down, delete and remove reviews (`convex/marketplaceAdmin.ts`, Admin → Marketplace).

### D-039 — Organisations, collections, invites, verified creators and featured banners · 2026-10-03 · accepted
**Context.** Partners such as 2M's clients want to put their own practice on XINGO: a page at xingo.ai/<name>, some courses public and some only for invited staff, and a way to onboard many people at once. The founder also wanted a verified tick for trusted creators and admin-picked banners at the top of the marketplace.
**Decision.**
- **Organisations are self-serve**: any signed-in user can create one (`orgs:create`, up to 5 owned). An organisation is a `creatorProfiles` row with `kind: "organization"` and no `ownerClerkId`; its team is `orgMembers` (owner / admin / creator). Owners and admins manage the team and profile; creators make courses, edit collections, invite learners and approve requests.
- **xingo.ai/<handle>** serves any creator or organisation (`app/(marketplace)/[handle]`). Handles can't take a site path (`RESERVED_HANDLES`, checked against `app/` by a test).
- **Collections** group an org's courses and are **Public** or **Invite only**. Org courses start private (`courseListings.restricted`) and are public only while in at least one public collection (`syncCourseVisibility`). Private courses are hidden from browse, search, the sitemap and course pages, and can't be practised, except by the team, platform admins and learners with access.
- **Invites and requests** live in `orgInvites`: invite up to 200 emails at a time; access starts when the person signs in with that verified email or opens `/join/<token>`. Learners can request access to invite-only collections; the team approves or declines. Removing access removes the courses from the learner's library.
- **Minute pool**: a XINGO admin sets `orgMonthlyMinutes` (invoiced outside XINGO for now). The team and invited learners practising the org's courses use the pool (`sessions.fundedByOrg`, `orgUsageCharges`) until it runs out, then their own minutes; members of the public on public collections always use their own. Org courses don't earn creator revenue.
- **Verified tick**: platform admins set `verifiedAt` on any creator or org. **Featured banners**: up to three `featuredSlots` (image, title, subtitle, link to a site path or https URL), managed in Admin → Marketplace.

### D-040 — Progress is kept per language pair; one-on-one sessions choose their language · 2026-10-03 · accepted
**Context.** Travis: switching the top-bar pair (e.g. English ⇄ Arabic) still showed scores earned in Spanish; and one-on-one sessions were always in English with no way to practise another language.
**Decision.**
- Scores, passes, recent results, the course library's stats, Progress and Home metrics are filtered to the selected pair (`pair` argument; `lib/languages.ts sessionsForPair`). Sessions recorded before pairs existed count towards the learner's first saved pair. Home lists every pair practised ("Your languages") and switches on tap.
- One-on-one sessions (role-plays and single-character scenarios) are held in the pair's practice language; "English only" keeps them in English. The language picker sits under Session type in the briefing. XINGO's English test role-plays (OET, IELTS, OSCE) always stay in English. The session records `spokenLanguage`, and grading judges the learner's use of that language.

### D-041 — Creator Payouts page · 2026-10-03 · accepted
**Context.** Travis: creators need one place (Marketplace → Payouts) for analytics, payout figures and a history of what they've been paid through Stripe Connect, plus clear instructions when they haven't connected Stripe yet.
**Decision.** `/marketplace/earnings` becomes **Payouts** (in the Marketplace sidebar sub-menu). Not connected: a three-step guide and "Connect to Stripe Express now" (Stripe-hosted Express onboarding), with how payouts work (share, hold, threshold, AUD, bank timing). Connected: balances, a 12-month earnings chart, per-course stats, **Payments from XINGO** (our monthly transfers, `creatorPayouts`) and **Payouts to your bank** (Stripe's payouts from their Express balance, `creatorBankPayouts`). Bank payouts come from Connect webhooks (`payout.*` on the existing Connect endpoint) and `connect:syncMyPayouts`, which also reads their Stripe balance when they open the page.

### D-042 — "Enhance with AI" in the admin dialogue editor · 2026-10-04 · accepted
**Context.** Travis: admins type the bare minimum for a dialogue (e.g. "iPhone sales — customer wants to switch to iOS") and it runs thin. They want a magic wand that works out what they meant, fills the gaps, and shows the changes before anything is saved.
**Decision.** An **Enhance with AI** button sits left of **Try it**. It sends the dialogue's editable text (never voices, photos, languages, access or time limit) to `contentActions:enhanceDialogueAdmin` (platform admins only; `OPENAI_CONTENT_MODEL`, default `gpt-4.1`; usage logged as `other`). Prompt, JSON schema and clean-up live in `lib/content-enhance.ts`: the model must build on what the author wrote, fill empty fields and expand thin ones; blank answers fall back to the author's text, and fields that don't apply to the format (interpreter role in role-plays, the client in one-sided or role-play dialogues) are returned unchanged. The result opens a before/after review with one checkbox per field; applying only updates the form and the admin saves as usual. Role-play dialogues now show **Learner's role** and **Task card** in Briefing & scoring, and label participant A **AI character**.

### D-043 — CCL-first launch: course status and an admin-only marketplace · 2026-10-15 · accepted
**Context.** The client asked to launch with NAATI CCL practice only: other courses stay visible but marked "coming soon" and can't be used, and the marketplace is hidden on the website and in the app (admins excepted). The free course and a free taste of CCL stay open.
**Decision.**
- **Course status.** `modules.status` is `available` or `coming_soon` (missing = available), set in Admin → Content → course → Access. Rules in `lib/course-status.ts`. Coming-soon courses stay in the library, greyed out with a "Coming soon" badge, sorted last and skipped by "Next up"; their course and practice pages say they're coming soon. The server enforces it: `startAttempt` refuses with `COURSE_COMING_SOON` and `scenarioForPractice` returns no scenario content. Platform admins can still open and practise them.
- **Launch line-up.** `migrations:applyCclLaunchStatuses` (dry run first) leaves NAATI CCL and Medical ER Intake available, marks every other XINGO course coming soon, and makes two CCL dialogues free previews (`LAUNCH_*` constants in `lib/course-status.ts`). Community courses are untouched.
- **Welcome flow.** Goals whose main course is coming soon are shown greyed out and can't be picked (`isGoalComingSoon`, `lib/goals.ts`); interpreting goals are listed first.
- **Public pages** don't load Convex (D-032), so exam, CPI and interpreting-topic pages read the launch line-up instead (`isGoalComingSoonOnSite`): coming-soon pages say so and point their buttons at NAATI CCL. "Exams" left the header; the footer still links the pages.
- **Onboarding emails.** Learners whose goal is coming soon get the general series (`trackForGoal`); its marketplace email drops the marketplace while it's closed.
- **Marketplace closed.** `MARKETPLACE_OPEN = false` in `lib/marketplace.ts`. Convex enforces it: browse, listing, sitemap, creator, organisation and featured queries return nothing, and add-to-library, create course, create organisation and invitation mutations refuse with `MARKETPLACE_CLOSED`, for everyone but platform admins. Community courses already in a learner's library are hidden and can't be practised. The `(marketplace)` layout 404s for visitors and sends signed-in non-admins to `/courses`; the app nav shows Marketplace only to admins (`users.me.marketplaceOpen`); the website drops its marketplace links and sitemap entries, and `/sell-practice-courses` redirects (temporarily) to the home page.
**Consequences.** Reopening is one constant (`MARKETPLACE_OPEN = true`) plus a deploy. Public pages follow `LAUNCH_AVAILABLE_COURSE_IDS`, not live statuses, so opening a course means updating that list as well as the status in Admin. Marketplace and organisation tests run with the marketplace mocked open; `convex/tests/course-status.test.ts` covers the closed state.

### D-044 — Admins can preview the app as a member · 2026-10-21 · accepted
**Context.** Travis: as a platform admin everything is unlocked, so there's no way to check what members see, such as coming-soon courses, premium locks, minutes or the hidden marketplace (D-043).
**Decision.** Admin → **Preview as** offers three member types (`lib/preview.ts`): **Free member**, **Free member with a minute pack** (CCL Starter) and **Pro member**. `admin.setPreview` (platform admins only) stores `users.previewAs`. While it's set, every learner-facing rule treats the admin as that member: `actsAsAdmin()` in `convex/model/auth.ts` replaces the raw role check in course locks, coming-soon, marketplace and org access, and `getEntitlement` returns a new member's plan and balance (the admin's own usage is ignored). Admin tools, creator earnings and emails still use the real role, so Admin stays reachable and `setPreview(null)` always works. A dark banner at the top of every app page (a pill on full-screen pages) shows the preview, switches member type or exits; the Admin nav link hides meanwhile. Checkout refuses with `PREVIEW_MODE`, so nothing is bought by accident. Practice in a preview is still metered as the admin's usage, and earns creators nothing.
**Consequences.** Signed-out visitors aren't a preview option. Use a private window for that. The "out of minutes" state can't be previewed, because previews start with a full balance.

### D-045 — Character names follow the session's language · 2026-10-26 · accepted
**Context.** Feedback from a user: a client character called Maria makes sense in Spanish but not when the learner practises German ⇄ English. Most XINGO dialogues were written with Spanish (or mixed-origin) client names, while the client speaks whichever language the learner chose (D-010).
**Decision.**
- Each character can have a name per language (`localizedNames: [{ language, name }]` on the agent). When a session is held in that language (the pair's non-English side; XINGO's English test role-plays always count as English), the character uses that name. `localizeScenarioNames` (`lib/agent-names.ts`) also swaps the authored full, given and family names everywhere in the scenario's text, skipping any name part the other character shares. The practice room, the admin Lab, the library cards and grading all use it, so prompts, briefing, transcript labels and scoring agree. English sessions and languages without a name keep the authored name.
- Admin → Content → dialogue → each character has **Name in each language**: one field per practice language plus German, and **Fill blanks with suggested names**.
- **Name bank:** 10 common female and 10 common male names (given + family, romanised, feminine family-name forms where the language uses them) for each of the 30 practice languages plus German. The character's gender comes from their voice.
- `migrations:applyLocalizedNames` (dry run first) names every interpreting client in XINGO courses: 37 characters at launch. Names are numbered by gender, course by course, so a course never repeats a name in a language. A name the character already has is kept for the language it fits (e.g. "Ana Torres" in Spanish, "Wei Zhang" in Mandarin). English-speaking professionals, English test role-plays and community courses are left alone.
**Consequences.** Learners typing a language outside the list see the authored name until an admin adds one. Community (marketplace) course editors don't offer per-language names yet.

### D-046 — The language picker shows native names, not flags · 2026-11-03 · accepted
**Context.** Client feedback: a flag can misrepresent the people who speak a language, and some cases are very sensitive (a Chinese flag for a speaker from Taiwan).
**Decision.** The pair picker shows no flags. Each language appears in English and in its own script, "Spanish · Español" (`nativeName` in `lib/languages.ts`, `languageLabel`). Mandarin is 中文, which is written the same in Simplified and Traditional, and avoids 普通话 (a mainland term; Taiwan says 國語). Punjabi shows both Gurmukhi and Shahmukhi. Languages typed in by the learner keep just their name.
**Consequences.** The client only asked about the picker, so flags stay elsewhere for now: `pairLabel` on the dashboard, progress and account pages, plus onboarding, the practice room and marketing pages. The native names haven't been checked by native speakers yet.

### D-047 — Language names always start with a capital · 2026-11-04 · accepted
**Context.** Client feedback: the app showed "English - german". Listed languages were fine, but a language typed by the learner was saved and shown exactly as typed.
**Decision.** `formatLanguageName` (`lib/languages.ts`) capitalises names when pairs are created, labelled and saved, so existing lower-case values display correctly without a data migration. Listed languages use their listed spelling. A name typed in deliberate mixed case that we don't list ("isiZulu") is left alone. Only letter case changes, so pair keys and saved progress are unaffected.
**Consequences.** Values already stored in lower case stay that way in the database until the learner next saves their languages; everything that displays them goes through the formatter.

### D-048 — Learners choose from the language list only · 2026-11-09 · accepted
**Context.** Travis: remove the option to type your own language. Typed names were the source of the lower-case problem in D-047.
**Decision.** The header picker, onboarding and Account offer only `practiceLanguages`. German joins the list, since it already had a name bank (D-045) and learners were typing it.
**Consequences.** Pairs saved earlier with an unlisted language keep working and stay on the learner's Account page. Convex doesn't reject them, so those learners aren't locked out. Marketing copy no longer offers typing a language.

### D-049 — Private beta for 2M testers · 2026-11-09 · accepted
**Context.** Travis and 2M want 20 to 50 invited people to try NAATI CCL and tell us what to improve, without overloading them with forms.
**Decision.**
- Admin → Beta takes a pasted list, shows what will happen to each address, then sends a personal link (`/beta/<token>`). The link works for one account. Signing up with a verified invited address also joins the beta, and an existing verified account joins when invited.
- Beta is its own field (`users.betaCohort`), not a role. It unlocks premium courses and grants `BETA_MINUTES` once. Admin → Beta → End beta stops access and keeps all history.
- Beta testers don't get the sales-led onboarding series or the minutes-used-up email, and aren't sent to billing when their minutes run out.
- The feedback button shows on every page for beta testers except the practice room and first-run screens, so it can't clash with push-to-talk. Dictated audio goes to Whisper and is never stored; the tester can correct the text before sending.
- The survey is a card on the results page, offered after a scored CCL dialogue and again when the course is finished. Dismissing brings it back once, on a later dialogue. Difficulty uses a Very easy to Very hard scale, because more stars there wouldn't mean better. The server works out which survey is due.
**Consequences.** Invite emails go to people without accounts, so each has its own unsubscribe link and invited people must have agreed to hear from us. To test as a tester, invite your own address. Admin → Feedback holds comments and survey answers, with CSV export.

### D-050 — Agents only reply when the learner was heard · 2026-11-09 · accepted
**Context.** A 2M tester's two Filipino sessions saved no learner speech at all. The app asks for an agent reply on every release of the talk button, so the agents invented the conversation, including the customer asking the manager's questions and answering them herself. The assessed session then couldn't be scored. An Indonesian learner's two sessions on 26 Oct show the same thing. Saved data can't tell a dead mic from clicking the button instead of holding it.
**Decision.** While the button is held, the room measures the mic track the session is sending (`lib/mic-check.ts`, `mic-turn-meter.ts`). A press under 300 ms or with no sound is dropped: no reply, no turn counted, and the learner is told what to do. If the mic can't be measured, the turn is sent as before. Agent prompts now say to ask for a repeat rather than guess, and to stay on their own side. A too-short session with no learner speech says "We couldn't hear you".
**Consequences.** The sound threshold hasn't been tuned against real microphones. The `practice_turn_not_heard` event shows how often each case happens.

### D-051 — Lead with one-off packs; ask where signups heard about us · 2026-11-20 · accepted
**Context.** About 7 people a week sign up, but almost nobody pays: 8 users have a Stripe customer record, 2 subscribed, and 1 cancelled 3 days later. Of 40 signups since 19 Oct, 23 picked "medical", 25 used the free Medical ER course, only 10 tried CCL, and 16 ran out of free minutes. A graded CCL dialogue bills a median of 5 minutes, so price per dialogue is close to competitors. The problem is how the offer is presented, not the price. CCL candidates sit the test once, so a renewing plan is a poor fit. Estimated AI cost is about US$0.13 per minute, so minutes can't be "unlimited".
**Decision.** Prices and minutes are unchanged. The pricing and billing pages show one-off packs first, with "about N CCL dialogues" (`approxCclDialogues`, 5 min each) and "no subscription". A session that ends out of minutes shows the CCL Starter offer on its results page (`out_of_minutes_offer_click`). Onboarding asks an optional "How did you hear about XINGO?" (`lib/heard-about.ts`, `users.heardAbout`, first answer kept), and Admin → Overview shows the counts.
**Consequences.** Medical-goal learners still have no paid medical course: packs give them minutes, but there's no premium medical content. That's open, see the analysis from 20 Nov. Re-check `TYPICAL_CCL_DIALOGUE_MINUTES` once more CCL sessions are graded (only 9 so far).

### D-052 — Free minutes are one-time, not monthly · 2026-11-21 · accepted
**Context.** Free accounts got 10 practice minutes every calendar month. CCL candidates sit the test once, so a monthly refill let people keep practising free instead of buying a pack (D-051).
**Decision.** Free is a one-time allowance of `plans.free.monthlyMinutes` (10) per account. `PlanConfig.allowanceRenews` is false for Free and true for Pro and Team. `getEntitlement` counts every allowance minute the account has ever used on a non-renewing plan, and the current month's only on a renewing one. The out-of-minutes email goes once ever on Free (with no "come back on" date) and once a month on Pro. All copy that said "free minutes every month" now says "to start".
**Consequences.** Existing free users who already used 10 or more allowance minutes in earlier months are at 0 and need a pack or Pro. Someone who downgrades from Pro to Free gets no new free minutes, because their Pro allowance usage counts. The terms page text changed but `LEGAL_VERSION` wasn't bumped, so nobody is asked to accept the terms again.

### D-053 — IELTS Speaking opens, with one free 10-minute mock · 2026-11-21 · accepted
**Context.** Travis: IELTS Speaking works and he has used it, so open it next to NAATI CCL with the same path: the exam page's "Try one free" signs people up, the welcome flow drops them straight into a free mock test, and they pay to unlock the rest through the same unlock dialog. A full mock runs 11–14 minutes but Free is a one-time 10 minutes (D-052), so a free learner couldn't finish one.
**Decision.**
- `ielts-speaking` joins `LAUNCH_AVAILABLE_COURSE_IDS`. `migrations:openIeltsSpeaking` (dry run first) marks it available and keeps **Mock Test 1** (`IELTS_FREE_MOCK_ID`) as the only free preview; Mocks 2–6 need a pack or Pro. Free minutes stay at 10.
- The free mock is a shorter version of all three parts, timed at `IELTS_FREE_MOCK_MINUTES` (the Free minutes, `lib/plans.ts`): Part 1 and Part 3 about 3 minutes each, Part 2 unchanged. The migration replaces only its time limit, task card, briefing, examiner script and end condition. Full mocks stay at 14 minutes.
- After the free mock, however it ended, a learner without paid access sees "Want to see how you go in a full test?" on the results page. "Keep going" opens the unlock dialog straight to checkout. The out-of-minutes offer (D-051) uses the same card.
- On the IELTS course, the unlock dialog and pack counts say "IELTS mock tests" (`approxSessionsLabel`, 14 min each) instead of CCL dialogues.
- Coming-soon English speaking exams (OET, AMC, OSCE) now point their buttons at IELTS Speaking instead of NAATI CCL (`openAlternativeFor`). IELTS signups get the IELTS onboarding emails. Site copy that called IELTS "coming soon" now says it's open.
**Consequences.** The free mock's estimated band comes from a shorter test, so it's a rougher guide than a full one. A free learner who already spent some minutes on CCL is cut off sooner, with the same offer. Packs are still called "CCL Starter" etc. on the IELTS course.

### D-054 — Packs are course-neutral, pitched for the course you came from · 2026-11-21 · accepted
**Context.** Travis: with IELTS open (D-053), an IELTS learner was offered the "CCL Starter" pack, which reads like the wrong thing to buy.
**Decision.** Packs keep one set of names that fit any course: **Starter**, Practice Plus and Exam Sprint (any pack still unlocks every open course). What changes is the pitch: `packCopy(pack, context)` in `lib/plans.ts` gives a "Great for IELTS Speaking" / "Great for NAATI CCL" line, a count in that course's terms ("about 2 full IELTS mock tests", "about 6 CCL dialogues") and a description. The context comes from the course in the unlock dialog and on the results page, and from the learner's goal on Plan & minutes (`packContextFor`); IELTS gets IELTS copy, everything else CCL. The public pricing page shows both counts; the NAATI CCL page shows CCL copy.
**Consequences.** Stripe's checkout page shows the product name stored in Stripe: the live Starter product was renamed "Starter pack (30 minutes)" on 21 Nov 2026 (same product, price and IDs).

### D-055 — Faster welcome flow; "how did you hear" moves to the setting-up screen · 2026-11-21 · accepted
**Context.** Travis, signing up from the IELTS page (`/welcome?goal=ielts`): the goal he came for sat at the bottom under greyed-out coming-soon goals, Continue scrolled off screen, the mic test was easy to miss, and the "How did you hear about XINGO?" chips were small and easy to skip.
**Decision.**
- **Goal step.** Coming-soon goals aren't listed. The goal in the URL goes first, and its group (interpreting or English speaking exams) goes first.
- **Steps.** Goal → language (interpreting only) → how a session works → **setup**. Setup is its own last step: use headphones, then a large mic test in lime that turns red while the mic is open. Its button is "Start my first dialogue" ("mock test" for IELTS).
- **Pinned button.** Continue sits in a bar pinned to the bottom of every step. Choices are at least 56 px tall.
- **Setting-up screen.** After Start, the setup is saved and the first dialogue found while the screen asks "While you wait: how did you hear about XINGO?". Tapping an answer saves it (`users.setHeardAbout`, first answer wins) and goes straight in. With no answer it moves on by itself after 12 seconds (no visible countdown), and there's a small Skip. No fake queue or wait count is shown (no invented numbers).
- **Suggested answer.** On the first page view the browser remembers where the visitor came from (`utm_source`, `gclid`/`fbclid`, referring site; `components/providers/first-touch.tsx`, localStorage only). `guessHeardAbout` (`lib/heard-about.ts`) pre-selects a likely answer. If the learner doesn't change it, that answer is saved when the screen moves on.
**Consequences.** Some `heardAbout` answers are now our guess left unchanged rather than a tap; `onboarding_heard_about` records how each was given (`picked`, `timeout`, `skipped`) and what was suggested. Visitors whose first visit predates this release have no stored source, so nothing is pre-selected for them.

### D-056 — NAATI CPI opens; Free drops to 5 minutes; coming-soon buttons go straight to sign-up · 2026-11-26 · accepted
**Context.** Travis: `/naati/cpi` ranks on Google's first page, but its main button went to the NAATI CCL page, where the visitor had to press another button to sign up. He wants first-page pages to work like CCL and IELTS: sign up, try that test free, then get the upgrade offer when the free minutes run out. Free trials are also costing too much in AI usage (about US$0.13 a minute, D-051).
**Decision.**
- **CPI opens.** `naati-certification-practice-cpi` joins `LAUNCH_AVAILABLE_COURSE_IDS`. `migrations:openNaatiCpi` (dry run first) marks it available and makes **GP Clinic Registration Desk** (`CPI_FREE_PREVIEW_ID`) its only free preview; the other four CPI dialogues need a pack or Pro. The CPI page's button signs people up with goal `naati_cpi`, and the welcome flow's "next up" drops them into that dialogue. CPI signups get the interpreter onboarding emails. Site copy that called CPI "coming soon" now says it's open; telephone, legal and NDIS stay coming soon, so the CPI page no longer links the phone task or lists the phone dialogue.
- **Free is 5 minutes,** still one-time (`plans.free.monthlyMinutes`, D-052). The allowance is computed live, so existing free users who have used 5 or more minutes are at 0 straight away.
- **Free trials are tasters.** A CPI dialogue runs about 10–12 minutes and the free IELTS mock stays at 10 minutes (`IELTS_FREE_MOCK_MINUTES` is no longer tied to the Free minutes). A free learner's session stops when their minutes run out and the results page shows the pack offer (D-051, D-053). Travis chose this over shortening the free IELTS mock.
- **Pack copy for CPI.** `packContextFor` returns `cpi` for the CPI course or goal: "Great for NAATI CPI", "about N CPI dialogues" (`TYPICAL_CPI_DIALOGUE_MINUTES` = 12, the default two-speaker time limit, until real sessions are measured).
- **No double click on coming-soon pages.** `openAlternativeFor().href` is now the sign-up link for the open course (`signUpHref`), so every coming-soon hero, CTA band, blog and guide button goes straight to sign-up; `pageHref` keeps the course's public page.
**Consequences.** The free IELTS mock's estimated band now comes from about 5 minutes of a 10-minute test, so it's a rough guide at best. A free learner who already used minutes elsewhere gets an even shorter taster. Re-check `TYPICAL_CPI_DIALOGUE_MINUTES` once CPI sessions are graded.

### D-057 — Admin Analytics tab · 2026-11-27 · accepted
**Context.** Travis wants one place in Admin that shows how XINGO is being used over time (sign-ups, active learners, sessions, minutes, AI cost, revenue) to see whether it's growing and what matters.
**Decision.**
- **Admin → Analytics** (`components/admin/analytics/`), backed by `adminAnalytics:dashboard` (platform admins only) and `adminActions:revenueSeries` (Stripe charges, read only, latest 2,000 at most).
- **Ranges:** 30 days by day, 90 days by week (from Monday), 12 months and all time by month. Buckets are Australian Eastern Standard Time (UTC+10, no daylight-saving shift) and shared by Convex and the UI through `lib/admin-analytics.ts`. Headline numbers compare with the equally long period before.
- **Admin accounts are left out by default** (toggle to include), so our own testing doesn't skew the numbers.
- **Live from raw tables,** bounded by `_creationTime` to the range plus the period before. No new rollup table or backfill. At today's size (about 110 users, a few hundred sessions) that's well inside Convex's read limits; "All time" reads every session, so add a daily rollup if sessions grow into the thousands.
- **Website traffic stays in GA4 / Search Console** (docs/analytics.md); the tab links there rather than copying it.
**Consequences.** AI cost is the token estimate from `lib/costs.ts` in USD; revenue is Stripe's charged amount in AUD, so the two are shown side by side, never on one axis. "First time" learners outside All time means no session in the period before, not first session ever.

### D-058 — Free English classes hub · 2026-11-30 · accepted
**Context.** Search Console shows XINGO on page 2–3 for "free english classes for migrants", served by the AMEP migration guide, which only described the government program.
**Decision.**
- **`/free-english-classes`** hub plus 8 free lesson pages (`lib/english-lessons.ts`): everyday situations (introductions, GP, shopping, renting, phone calls, job interview, first day at work, child's teacher). Each lesson runs in 20–35 minutes in five steps and is printable, so learners, volunteer tutors and community classes can use it without an account.
- **CTA:** the Free plan's one-time minutes (`plans.free.monthlyMinutes`, 5 today) spent speaking with an AI examiner on the free IELTS mock (`signUpHref("ielts")`), the only open English-speaking course. Copy never promises more than that.
- **No keyword cannibalisation:** the AMEP guide's meta title now targets AMEP eligibility and time limits, and it links to the hub. XINGO is stated to be independent of the AMEP.
- `free-english-classes` is a reserved org handle.
**Consequences.** Lessons are static content, not practice-room scenarios. If an everyday-English course opens later, point the CTA at it instead of IELTS.


### D-059 — Admin-set free minutes for new accounts and per-batch beta minutes · 2026-12-07 · accepted
**Context.** Travis wants to give out more free minutes during the beta without a code change: a setting for new sign-ups, and a minute amount picked per beta invite batch.
**Decision.**
- **New accounts.** Admin → Users has "Free minutes for new accounts" (`settings:setNewUserFreeMinutes`, single row in `appSettings`), whole minutes from 1 to 15 (`NEW_USER_FREE_MINUTES_MIN/MAX` in `lib/plans.ts`). With no row saved it is `plans.free.monthlyMinutes` (5). The amount is stamped on the account at sign-up (`users.freeMinutes`) and used as its one-time Free allowance by `getEntitlement`, so changing the setting never changes existing accounts. The welcome email, the "used your free minutes" email, onboarding emails and the welcome flow show the account's own number.
- **Beta.** Admin → Beta has "Free minutes for this batch" next to the email list, 15 by default, at most 45 (`BETA_DEFAULT_MINUTES`, `BETA_MAX_MINUTES`). It's stored on each invite (`betaInvites.minutes`), shown in the invite email and on the invite page (`beta:inviteMinutes`), and granted once on joining. Invites sent before this keep the 60 minutes they were promised (`BETA_LEGACY_MINUTES`).
**Consequences.** Marketing pages, pricing, terms and help still quote `plans.free.monthlyMinutes` (5), so if the setting is raised they understate what new accounts get rather than overpromise.
