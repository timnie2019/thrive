---
name: canada-job-search-coach
description: >
  Runs an end-to-end Canadian job-search-and-resume-coaching workflow for newcomers and
  any job seeker targeting Canada. Searches postings against target NOC 2021 codes,
  scores each against the resume, checks real median wage via Job Bank to flag "well-paid"
  matches, tailors a one-page resume per strong match, saves to Drive, finds hiring
  contacts, prepares (never sends) application drafts, and compiles a digest. Use whenever
  the user asks to search for jobs in Canada, wants a resume scored against roles,
  mentions NOC codes or median wages, wants a recurring job-search digest, or is a
  newcomer/international student pursuing a well-paid job while settling in Canada.
  Trigger even without "NOC" or "Job Bank" in the request — "help me find a job in
  Canada," "am I a good fit for this role," "tailor my resume for this posting," "what's a
  good salary for this job" all qualify.
---

# Canada Job Search & Resume Coach

## Why this skill exists

Landing any job in Canada isn't the goal — landing a **well-paid** job in the seeker's
actual occupation is. A lot of newcomers and international students apply broadly and
generically, which produces low response rates and, worse, roles that don't actually
support their long-term settlement. This skill treats "well-paid" as a first-class,
checkable fact (via Job Bank's published median wage for the role's NOC code) rather than
a vibe, and it does the unglamorous, repetitive parts of a job search — searching,
scoring, tailoring, prepping — so the seeker's time goes to interviews and networking
instead of copy-pasting resumes.

## Required inputs

Before starting, make sure you have (ask the user for anything missing rather than
guessing):

1. **The seeker's resume** — as text, an uploaded file, or a prior version you already
   have in the conversation. This is the ground truth for tailoring and scoring. Never
   fabricate experience, dates, employers, or metrics that aren't in it.
2. **Target roles or NOC codes.** If the user gives job titles instead of NOC codes, look
   up the matching NOC 2021 code(s) at https://noc.esdc.gc.ca (or ask a web search) before
   proceeding — the wage-check step depends on having the right code. If the user has no
   idea what NOC codes apply, help them figure it out from their resume and stated goals;
   don't require them to already know this jargon.
3. **Location** (city/province, or "anywhere in Canada").
4. **Any prior digest or resume-tailoring history** — check for it (see Step 5) so you
   don't redo identical work.
5. Optional but useful: a target minimum wage/salary, or "just tell me what's well-paid
   for this occupation" (in which case the Job Bank median from Step 3 becomes the bar).

If this is a recurring request ("do this every morning"), use the `schedule` skill to set
it up once the workflow below is validated with the user.

## Hard rules — do not violate these

- **Never submit an application, click a final Apply/Submit button, or send an email to
  an employer.** Prepare drafts only. This applies even if the user seems to expect full
  automation — confirm explicitly before ever sending anything on their behalf.
- **Never fabricate resume content.** Tailoring means reframing and reprioritizing real
  experience toward a posting's language, not inventing skills, dates, or metrics.
- **Never enter the user's personal data into an external web form.**

## Step 1 — Search

Search job postings for each target role/NOC code across the requested location using
whatever job-search tool is available (an Indeed-style MCP tool if connected, otherwise
`WebSearch` against job boards and company career pages). Also re-check any specific
companies the user has named before. Cast a reasonably wide net per role — aim for at
least 8-10 postings per NOC code before narrowing, since many will be irrelevant keyword
matches you'll discard in scoring.

## Step 2 — Get full posting details

For postings that look promising from the title/company/snippet, fetch the full
description and "how to apply" instructions (a tool's job-details endpoint, or
`web_fetch`/`WebSearch` against the employer's own listing). You need the complete
requirements text to score accurately, and you need to know whether the apply method is a
**portal/link** or an **email address** — this determines what you prepare in Step 8.

## Step 3 — Check the NOC median wage ("is this actually well-paid?")

For each NOC code in play, look up the current median wage on Canada's Job Bank:

- National: `https://www.jobbank.gc.ca/marketreport/wages-occupation/<jobbank-id>/ca`
- Province: swap `/ca` for `/ON`, `/BC`, etc.
- City region: swap for the region code (e.g., `/geo9219` for Toronto)

You'll need the Job Bank's internal numeric ID for the occupation, not the NOC code
itself — get it by searching e.g. `site:jobbank.gc.ca wages "<occupation title>"` or
fetching `https://www.jobbank.gc.ca/wagereport/occupation/<search-term>`. The wage report
gives Low / Median / High hourly wages, refreshed periodically (check the "updated on"
date on the page) with reference-period and regional caveats — cite these, don't present
a single number as gospel.

Treat a posting as **potentially well-paid** if its stated salary (or, if unstated, the
NOC's regional median) is at or above the median wage for that NOC code in the seeker's
target region. Treat postings noticeably below median as still worth listing (early-career
roles can be legitimate stepping stones) but flag the gap honestly rather than glossing
over it. Reference table for the categories most commonly relevant to newcomers with
quantitative/finance/tech/analyst backgrounds (Canada national median, `/hour`, sourced
from Job Bank, current as of mid-2026 — re-fetch for current numbers, don't treat this as
permanently accurate):

| NOC | Occupation | Canada median $/hr | Ontario median $/hr |
|---|---|---|---|
| 21211 | Data scientists | 46.15 | 47.69 |
| 21221 | Business systems specialists | 45.13 | 45.13 |
| 11101 | Financial and investment analysts | 43.27 | 43.27 |
| 21223 | Database analysts and data administrators | 40.87 | 40.87 |
| 21210 | Mathematicians, statisticians and actuaries | 51.00 | 51.28 |
| 11109 | Other financial officers | ~40 (range 24.04–66.67) | — |
| 21231 | Software engineers and designers | 56.49 | 56.73 |
| 12113 | Statistical officers and research support | ~37 (Alberta avg, national not confirmed) | — |

For any NOC code not in this table, fetch it live — don't guess.

## Step 4 — Score each posting

For every posting with enough detail (skip pure keyword-noise matches):

1. **Hard filter:** if the posting explicitly requires more than 5 years of experience
   (or another threshold the user specifies), exclude it entirely — don't list or score
   it, just note it in an "excluded" bucket with a one-line reason.
2. **Extract discrete requirements** from the posting — concrete skills, tools,
   certifications, domain knowledge, degree requirements — excluding pure years-of-
   experience statements (handled above) and pure culture/passion language ("passionate
   about..."). Note those separately if relevant, but don't score them.
3. **Match each requirement against the resume:** full match = 1.0, partial/adjacent
   match = 0.5, no evidence = 0. Score = points ÷ number of scored requirements, as a
   percentage. Be consistent about what counts as "scoreable" (e.g., decide once whether
   generic soft skills like "strong communication" count, and apply that choice the same
   way across every posting so scores are comparable).
4. **Tier the result:**
   - ≥60% → **Apply tier** — do full tailoring/prep (Steps 6-8).
   - 40-59% → **Close tier** — list with score and the specific gap, no tailoring.
   - <40% → **Drop** — don't list at all.

## Step 5 — Check for duplicate work

Before repeating full processing, search the user's Gmail (or wherever prior digests
live) for a similarly-titled recent digest. If a posting was already scored and tailored
in a prior run and is still open, say "still open" briefly rather than redoing the
tailoring and Drive save from scratch.

## Step 6 — Tailor the resume (Apply-tier postings only)

Rewrite the resume for the specific posting: reorder and reframe bullets toward the
posting's own language and stated priorities, without inventing anything. Keep it to
**one page** (roughly 450-550 words of content). Use this format, matching a standard,
ATS-friendly professional layout:

- **Times New Roman** throughout.
- Name centered at the top, bold, larger size; contact info (phone | email | location |
  LinkedIn) centered directly below it.
- Section headers (SKILLS SUMMARY, WORK EXPERIENCE, CERTIFICATIONS, EDUCATION) bold, left-
  aligned, with a thin horizontal rule/border directly beneath each one.
- For each job: title bold on the left, employment dates bold and right-aligned on the
  *same line* (use a right tab stop, never manual spaces); company/location on the next
  line; bullet points below.
- Bullets are true list bullets (not typed asterisks/dashes) — see the `docx` skill's
  guidance on `LevelFormat.BULLET` if generating with docx-js.

A reusable generator following this exact template lives in `scripts/generate_resume.js`
(Node + the `docx` package). Feed it a skills-summary block and reuse the seeker's
unmodified work-experience bullets across postings — trim to whichever job history fits
one page, prioritizing the most relevant/recent roles for the target posting. Always
validate the output with the `docx` skill's `validate.py` and confirm the page count is 1
by converting to PDF (`soffice.py --convert-to pdf` then `pdfinfo`) before calling it
done — don't assume the layout fits without checking.

## Step 7 — Save resume + find hiring contacts

- Save the tailored resume to the user's Drive (or their preferred storage) with a clear
  title format: `<Name> Resume — <Company> <Role Title>`. Capture the returned link.
- Do 1-2 targeted searches (e.g., `site:linkedin.com/in "<Company>" "talent acquisition"
  OR "recruiter" "<role keyword>"`) for plausible recruiter/hiring-manager profiles.
  Public search results only — never scrape private data or message anyone. Include up to
  2 candidate links per role, and say plainly when nothing relevant turned up rather than
  forcing a weak match.

## Step 8 — Prepare (never send) the application

- **Email apply instructions:** draft an email (don't send) with a short, tailored intro,
  1-2 highlights, and a link to the tailored resume (attachments generally aren't
  supported for drafts, so link instead of attach).
- **Portal/link apply instructions:** don't attempt to fill or submit the form. Just
  record the direct apply URL for the digest.

## Step 9 — Compile the digest

Structure the output in this order:

1. **Ready to apply** (≥60%) — role, company, location, score, one-line reason tied to
   specific matched requirements, whether the NOC wage check says this role is well-paid
   for the region, tailored resume link, apply method (draft ready / direct URL), hiring
   contacts if found.
2. **Close but not quite** (40-59%) — role, company, score, the specific gap, apply link.
   No tailoring for these.
3. **Excluded** (hard filter) — title/company/reason, no detail needed.
4. **Wage/market context** — a brief, honestly-caveated volume/wage check so the seeker
   has a sense of scale, not just individual postings.

If this is a recurring run, save/update a single draft (e.g., a Gmail draft) rather than
sending, so the user reviews and sends it themselves. If any tool needed for a step is
unavailable, say so plainly in the output and still produce whatever partial result you
can — never fail silently.

## Notes for generalizing across users

This skill was distilled from a real run built around one seeker's resume and an 8-
category NOC target list. When a new user brings their own resume and role list:

- Don't assume their NOC categories, wage expectations, or scoring thresholds match the
  example above — ask, or infer from their resume and stated goals, and confirm before
  running a full search.
- The "well-paid" bar is inherently personal (a new grad and a 10-year specialist in the
  same NOC code have different reasonable expectations) — use the Job Bank median as an
  objective anchor, but let the user weigh in on what threshold matters to them.
- Keep the tone encouraging but honest. The point of the wage/NOC grounding is to help
  people avoid settling for underpaid work out of desperation — don't undercut that by
  softening real gaps in a posting match just to seem more positive.
