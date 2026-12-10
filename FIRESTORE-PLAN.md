# Firestore migration plan — move data off Google Sheets

> **RESUME HERE** · Status: PLAN, awaiting 4 decisions (bottom). Nothing built yet.
> Written 2026-12-10. Supersedes "Stage B" in APP-SHELL-PLAN.md.

## Why

Apps Script does two different jobs today, and only one of them is a database problem:

1. **Storing and reading data** in 3 spreadsheets (bookings, waivers, questionnaires). The admin
   dashboard has to call a script that opens all three and aggregates them; that path (hidden
   iframe → script.google.com → postMessage) is slow and occasionally fails to deliver.
   → **Firestore replaces this.** The dashboard reads Firestore directly: instant, live-updating,
   no middleman script.
2. **Doing work on a server**: sending emails/texts, Stripe checkout + webhook, check-in, the
   hourly reminder and follow-up jobs, and making waiver PDFs in Drive.
   → Firestore can't do this. It needs a **new server home** (decision 1). Moving it is what
   lets us actually retire the Apps Script projects, keep-warm triggers and iframe workarounds.

Members, cards, ledger, catalog, reservations and check-ins are **already in Firestore**.

## Where things are today

| Apps Script project | What it does | Data | End state |
|---|---|---|---|
| registration | booking/contact intake, confirmation emails, SMS + email reminders (hourly), post-trial follow-ups | Bookings sheet | server jobs → new home; data → `trials` |
| waivers | kiosk waiver + join form, waiver PDF into Drive | Waivers sheet + Drive PDFs | PDF can stay in Drive; record → `waivers` |
| questionnaire | questionnaire intake | Questionnaire sheet | → `questionnaires` |
| payments | Stripe checkout, webhook, check-in (already writes Firestore) | Firestore | → new home (drops keep-warm + iframe) |
| admin-api | dashboard aggregator over the 3 sheets | reads sheets | **retired** |
| command-center, questionnaire-dashboard | legacy dashboards | reads sheets | **retired** |

## Approach: one pipeline at a time, never a big switch

Each phase ships on its own and nothing breaks between phases. Pattern for every pipeline:
**dual-write** (new record goes to Firestore *and* the sheet) → **backfill** old rows once →
**switch readers** to Firestore → **stop writing the sheet** (or keep a nightly export).

### Phase 0 — Foundations
- Collections `trials`, `waivers`, `questionnaires`; security rules: admin read only, no client
  writes (server writes with a service account, same as payments does today).
- Put the Cloudflare Worker's source in this repo (it isn't here yet) so it's versioned.
- Decisions below answered.

### Phase 1 — Bookings (biggest win)
- Worker writes each booking to `trials` alongside today's Apps Script hand-off.
- One-time backfill of the Bookings sheet into `trials`.
- Admin Overview, Roster, Follow-ups read `trials` live.

### Phase 2 — Questionnaires and waivers
- Questionnaire: Worker → `questionnaires` directly.
- Waiver: Apps Script keeps making the PDF in Drive, then writes the record + PDF link to
  `waivers` (reuse the Firestore code already in the payments script).
- Backfill both sheets.

### Phase 3 — Dashboard fully on Firestore
- Every admin screen reads Firestore. **Retire admin-api** (+ its warmCache trigger),
  command-center and questionnaire-dashboard.

### Phase 4 — Move the server jobs
- Reminders + follow-ups become scheduled jobs reading/stamping `trials`; SMS via Twilio's API,
  email via the chosen provider.
- Stripe checkout, webhook and check-in move to the new home with plain fetch + CORS
  (drops the payments keep-warm and the hidden-iframe hand-off).
- Registration and questionnaire Apps Script projects retired.

### Phase 5 — Sheets become optional
- Stop writing sheets, or keep a nightly export if Mosquito still wants a spreadsheet view.
- Only Apps Script left (if decision 3 = keep): waiver PDF → Drive.

## Decisions needed

1. **Server home for the jobs.** Recommended: **the existing Cloudflare Worker** — already runs
   the forms + spam check, free plan with hard limits (can't produce a surprise bill), has
   scheduled jobs. Alternative: Firebase Cloud Functions — closest to Firestore, but needs the
   Blaze plan (card on file, pay-as-you-go, budget alerts only, no hard cap).
2. **Email sender.** Apps Script sends as capoeiraoc@gmail.com for free. Off Apps Script we need a
   provider (e.g. Resend's free tier) sending from @abadaoc.com, which needs a few DNS records.
   Or keep email on Apps Script until Phase 4.
3. **Waiver PDFs.** Keep generating them in Drive with Apps Script (recommended; it works), or
   move them later.
4. **Spreadsheet view.** Does Mosquito still want the sheets after Phase 5 (nightly export), or
   is the admin dashboard enough?
