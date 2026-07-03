# Thrive

**Don't just struggle in Canada — Thrive.**

Thrive is a job-search-and-resume-coaching concept for international students and newcomers targeting the Canadian labour market. It treats "well-paid job secured" as the one milestone that actually matters for a settlement plan, and grounds that judgment in real data — Canada's own NOC (National Occupational Classification) system and Job Bank median wage reports — instead of guesswork.

## What's in this repo

- **`Thrive_prototype.html`** — a self-contained, working interactive prototype. Open it in any browser. Paste or upload a resume (or click "Try a sample resume"), and it scores you against 8 real Canadian occupations using actual Job Bank median wages, flags which ones clear a "well-paid" bar, and previews a tailored one-page resume plus a coaching progress tracker.
- **`Thrive_Product_Spec.md`** — the product spec: vision, personas, core features (resume intake, NOC mapping, the wage-aware match filter, resume tailoring, application prep, coaching journey), data sources, architecture sketch, and roadmap. Also defines an explicit scope boundary: Thrive is a labour-market coaching tool, not immigration or legal advice.
- **`canada-job-search-coach/`** — a Claude Agent Skill that implements the same core workflow end to end: search postings against target NOC codes, score against a resume with an explicit rubric, check real Job Bank median wages, tailor a one-page resume per strong match, save it, find hiring contacts, and prepare (never send) application drafts.

## Origin

This project started as a real, single-user run: an automated daily job-search digest for one job seeker, built around their actual resume and a set of target NOC categories. That run's scoring/tailoring/wage-check loop worked well enough that it was generalized into the skill and product spec here.

## Status

Early-stage concept and working prototype — not a production service. Wage figures embedded in the prototype and skill are a snapshot from Canada's Job Bank (2023–2024 reference period data, pulled mid-2026); a real deployment should re-fetch current figures rather than hardcode them.

## Disclaimer

Thrive is not immigration or legal advice. Nothing here reflects Express Entry, PNP, or any other IRCC pathway eligibility. For anything touching immigration status, talk to a licensed immigration consultant (RCIC) or immigration lawyer.
