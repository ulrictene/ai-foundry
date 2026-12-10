# Follow-up: request and supply more information

Related requirements: SAM1-24 reviewer queue and SAM1-25 opportunity details. No new Jira ticket number has been invented.

## Behaviour

A Digital Project Manager can ask a question while an opportunity is Submitted, In review or Escalated. Leadership can ask on an escalated opportunity. The question moves it to More information needed and is visible in My requests. Only its requester can respond. The response resumes In review (or Escalated for an escalated request). Questions, answers, authors and dates remain visible. Existing saved opportunities require no migration.

Assessment is paused while awaiting a reply. Clarification changes are persisted before being applied or confirmed; failures retain the text without changing status. Messages are escaped and limited to 2,000 characters. This extends the prototype's existing role simulation; it does not introduce backend authorisation, messaging or email notifications.

## Automated evidence — 10 December 2026

`npm test`: 20 checks passed, including 7 new tests for the complete exchange, persistence, repeated rounds, invalid roles/ownership, message validation, storage failure, escalation restoration and markup escaping. Checks execute application code with DOM/storage boundaries substituted. JavaScript syntax and whitespace checks passed. Browser and human usability checks below are pending.

## Reviewer tasks

1. Run `python -m http.server 8000` and open http://localhost:8000.
2. Sign in as Dana, open an unassessed request and ask a question.
3. Verify status is More information needed and decision controls are paused.
4. Sign in as the request owner, open it in My requests and reply.
5. Sign back in as Dana; verify the reply and that assessment can resume.
6. Refresh and verify the exchange persists. Repeat with a second question.
7. Try blank input, another requester and a simulated failed storage write.

Record actual browser results and any refinements in the PR. AI-assisted review was the source of the recommendation; it is not a human user-testing round.
