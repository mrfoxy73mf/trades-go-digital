# MATE and AI receptionist website copy

Edit these two independent switches at the top of `src/lib/assistant-features.mjs`:

```js
export const MATE_STATUS = "Coming soon";
export const AI_RECEPTIONIST_STATUS = "Planned";
```

Each accepts exactly `Planned`, `Coming soon` or `Available now`. The home page
and Features page both use `getAssistantFeatures()`. A status change selects
the matching label and wording in every place that mentions that feature.
Rebuild the site after editing. Use `Available now` only when the feature is
released. There are no dates, prices or trial claims for either assistant.

The receptionist sits below MATE on the Features page, including on desktop.
Its planned wording describes a proposal, with no job-booking or quoting claims.

## MATE evidence

Reviewed the app source at `Markrf37/president-trades`, commit
`978e2260755fe50b28f038c0a6ed74b7e3574358`:

- `backend/mate_agent.py` configures live ElevenLabs voice conversations.
- `frontend/src/lib/mateCall.js` connects the live voice client, looks up the
  trader's own records, reads messages and passes the trader's actual reply
  to the confirmation endpoint.
- `backend/routes/mate.py` prepares actions and requires the trader's approval
  before performing them. The quote flow also waits for approval before saving.
- `backend/mate_acts.py` implements job creation and changes and saved-quote
  changes. `backend/mate_notes.py` implements notes and email preparation/sending.

"Look up your records" refers to app records. The website does not promise web
search, automatic calling, or actions without approval. Existing app settings
and permissions still govern each supported action.

No calls to ElevenLabs, email providers or other paid services were made.

## Privacy carry-forward

The fresh main branch still held the address-bearing demo assets, despite the
corrected versions having previously been served by the website. This batch
includes those already-prepared Test Street video replacements and refreshes
their query strings. That keeps a future release from restoring the old files.

Tests were updated for the two additional cards and independent status wording.
They were not run, as requested. No push, PR, merge or publishing is part of
this change.

Build: npm run build completed successfully. Desktop/mobile screenshots could not be captured because the background browser could not reach the local preview. No live browser takeover was used.
