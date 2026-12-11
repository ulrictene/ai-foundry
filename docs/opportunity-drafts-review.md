# Follow-up: protect unfinished submissions

Related requirements: SAM1-22 submission and SAM1-23 saving/receipt. No new Jira ticket number is assumed.

## Behaviour

All six submission answers are automatically saved on input in this browser, separately for each fictional identity. Navigating away or signing out captures current answers; returning to Submit an idea restores them. A refresh/new session also restores successfully stored drafts. Drafts never enter the queue or receive a submission reference.

A successful submission clears its draft without capturing it again during navigation. Failed submission preserves answers. Discard draft explicitly clears the form. Storage failures retain in-tab answers, disclose the limitation and request the browser's leave-page warning. Failed draft removal is disclosed and can be retried. Invalid draft JSON is ignored and restored text is escaped.

This is local browser persistence for a fictional-data prototype, not cross-device draft synchronisation or production privacy controls. Anyone with access to the browser's storage can inspect it.

## Automated evidence — 10 December 2026

`npm test`: all 29 checks passed, including 9 new draft tests covering navigation, actual input-event handler autosave, reload, identity isolation, submit cleanup, failed saves, failed cleanup, discard and corrupt/escaped data. These use substituted browser boundaries; human browser/keyboard testing remains pending. Syntax and whitespace checks passed.

## Teammate review

1. Serve with `python -m http.server 8000`. Sign in as Priya and partially complete a submission.
2. Navigate to My requests and return to Submit an idea; verify every answer.
3. Refresh, sign in as Priya again and return to the form.
4. Switch to Tom; verify Priya's draft does not appear. Switch back to Priya.
5. Submit a complete opportunity; check the receipt and queue, then reopen a blank submission.
6. Test Discard draft, failed browser-storage writes and the failure warning before closing.
7. Record results, screenshots and any findings in the PR before approval.

The source recommendation was AI-assisted inspection, not human user feedback.
