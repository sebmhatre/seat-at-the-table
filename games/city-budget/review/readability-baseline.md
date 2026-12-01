# Readability baseline

Measured 2026-12-01 with text-readability 1.1.1 (Flesch-Kincaid grade), on the wording in `content/` at that date. Regenerated in session 3 at the owner's request, after the 12-word minimum was introduced.

- Lines measured: 415, of which 68 have 12 words or more
- Lines of 12 words or more above grade 7: 0

Flesch-Kincaid is unreliable on short lines, so lines under 12 words never fail or warn on grade. None of the wording below has been changed. `npm run check:content` shows these lines as warnings only. It fails for any new or edited line above grade 7 that the owner has not approved, and for any unapproved edit that reads worse than its baseline.

| Grade | Where | Text |
|---|---|---|
