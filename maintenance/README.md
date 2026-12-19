# Volunteer reviews

From a checkout run `node maintenance/build-reviews.cjs` before committing changes to lessons or their workbench scripts. Requires Node 18+ and no packages. Commit generated HTML, catalogue and source changes together. No form processor, account or tracking service is used.

## Adding a lesson

Add a unique id, repository path, title, checks and a specific question to lessons.json. The generator adds explanation review automatically. Include only checks actually offered. c = calculation, w = browser, s = LTspice, b = bench, u = Arduino. Use part for the numbered TT-02 sections. Offline-only entries have a null path and the first 12 hex characters of the file's SHA-256. Replace that path with the real path when published. The live edition covers HTML outside the generated invitation blocks and locally linked scripts. When changing a linked exercise, netlist or image, update the referring lesson text as well to mark the revision. For a moved or retired lesson remove its generated blocks at the old location.

## Principal's desk

Keep correspondence private. Never commit forms, messages, email addresses, private names or consent records. Compare the edition in the report with the register. Evaluate each check on its own merits. A submitted form never changes a status. Resolve conflicting reports before approving a result. For a public update append one entry per aspect to approved.json. For example, the following fictional record shows the format only.

    {"id":"EE1-06","version":"0123456789ab","check":"w","date":"2026-12-19","status":"checked"}

Use r for explanation. The three statuses are checked, issue and retest. Most recent date wins within an aspect and edition. Older checks cannot verify newer editions. Publish no name by default. Only with explicit permission add both a name field with the requested display name and a consent field set to true. A named record offers a printable acknowledgement on the register. If credit is withdrawn remove both fields, rebuild and republish. Public repository history and copies may persist. The private report itself never belongs in this repository. 

## Verify

Run the builder twice, inspect the diff and test a report before publishing. Check the email preview only. A long draft intentionally offers a subject-only email alongside Copy and Save, since email programs can truncate long links. Test an old edition URL, which should direct readers back to the register.
