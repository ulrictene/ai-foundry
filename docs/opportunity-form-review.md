# Opportunity form refactor

The form and reusable validation now live in `js/opportunity-form.js`. The existing submission handler calls the extracted validator. Existing labels, fields, validation rules and submission behaviour are preserved.

## Validation — 7 December 2026

`npm test`: 3 automated checks passed using the application scripts with substituted DOM/storage boundaries:

| Check | Result |
| --- | --- |
| Six missing required fields produce six errors | Pass |
| Short description rejected; complete values accepted | Pass |
| Invalid submission retains title, focuses error summary and creates no record | Pass |

`node --check` passed for both JavaScript files. Full browser, keyboard and user testing remain pending; no peer approval has been recorded.

## Teammate review

Run `python -m http.server 8000`, open http://localhost:8000, and sign in as Priya. Open Submit an idea, submit empty fields, follow the error links, then submit complete values. Check that a reference appears and the record is shown in My requests. Record actual results and findings in the PR before approval.

Jira ticket: SAM1-22.
