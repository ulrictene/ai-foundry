# SAM1-23 — Save opportunity and confirm receipt

Storage functions now live in `js/opportunity-storage.js`. `saveData` reports success or failure. A submission is added to application state and a receipt shown only after storage succeeds. On failure, the form preserves answers and shows a retry message; its error link targets the main content.

## Validation — 7 December 2026

`npm test`: 4 automated checks passed with substituted DOM/storage boundaries:

| Check | Result |
| --- | --- |
| Successful save persists the record before confirmation and can be reloaded | Pass |
| Failed save retains answers and creates no record or receipt | Pass |
| Retry after failure creates one record with the next reference | Pass |
| Malformed stored JSON does not crash initial loading | Pass |

JavaScript syntax checks passed. Full browser and peer review remain pending.

## Teammate review

Serve with `python -m http.server 8000`. Sign in as Priya, submit valid details, note the reference, refresh, sign in again and confirm the request persists. Simulate unavailable storage using browser developer tools, submit again and confirm answers remain with no success receipt. Restore storage and retry. Record actual outcomes in the PR.

Persistence is local to this browser and origin. This does not send a request to an LSBU backend or email an acknowledgement. Other prototype save actions retain their existing failure handling; this ticket changes submission receipt only.
