# Follow-up: queue age and initial-assessment visibility

Related requirement: SAM1-24 reviewer queue. No new Jira key has been invented.

## Behaviour

The queue adds Submitted and Days since submission columns, an Oldest first sort, and an Awaiting initial assessment filter. That filter includes Submitted/In review opportunities without a complete five-criterion score; it excludes completed decisions and requests awaiting a requester response. Partial assessments remain visible until scoring is complete.

Priority score first remains the default; equal scores are ordered oldest first. Changing sort preserves the selected filter and vice versa, restoring keyboard focus to the changed control. The result count is displayed. Strict date-only UTC arithmetic handles leap days, malformed dates and future dates (zero age). Unknown dates appear last in date ordering.

Age is explicitly total days since submission, not active working time or an SLA breach. No review-time promise or overdue threshold is introduced without client agreement.

## Automated evidence — 10 December 2026

`npm test`: all 35 checks passed, including 6 new tests covering dates, age boundaries, sort stability/non-mutation, initial-assessment membership, actual filter/sort event handlers with focus restoration, defaults/ties, and missing dates. Checks substitute DOM/storage boundaries. Syntax and whitespace checks passed. Browser and human testing remain pending.

## Teammate review

1. Serve with `python -m http.server 8000`, then sign in as Dana.
2. Verify submission dates and days since submission against sample records.
3. Switch to Oldest first, then Awaiting initial assessment; verify the two unscored sample requests remain.
4. Change sort and filters with the keyboard; verify choices and focus are retained.
5. Complete an assessment and verify it leaves Awaiting initial assessment.
6. Ask for clarification and verify the request moves to More information needed instead.
7. Test an empty filter and a narrow/mobile viewport (table scrolls horizontally).

Record actual results, screenshots and issues in the PR. Recommendation source: AI-assisted inspection, not human user testing.
