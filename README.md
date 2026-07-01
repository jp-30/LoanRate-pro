# Loan Calculator

A web-based multi-lender loan calculator for home improvement financing. Built with Next.js 15 and Tailwind CSS.

Given a gross loan amount, applicant state, bureau scores, and optional co-applicant info, the calculator runs all five lenders simultaneously and returns rate tables, monthly payments, origination fees, tier qualifications, and stipulations for each.

## Lenders Supported
- FRFCU (Experian V9) — Unsecured and UCC Secured programs
- USAL LoanStar (Experian V8)
- Seattle Bank (TransUnion V4) — Pool and Non-Pool pricing
- FI Connect (Experian V4) — State-restricted with tier max loan caps
- LFCU (Equifax V4) — Primary residence only, stage funding

## Tech Stack
- Next.js 15 (App Router)
- Tailwind CSS
- React 19
- Pure client-side calculation logic — no backend or database required

## Getting Started
npm install
npm run dev
