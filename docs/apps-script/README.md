# Application intake

`Code.gs` is the Apps Script behind saturn.africa/apply. This copy is the
source of truth; the live copy lives in the Apps Script project attached
to the selection workbook.

- **Project**: "Saturn Startup School intake"
- **Workbook**: Saturn Startup School 001 - Selection, `Raw` tab
- **Deployment**: web app, execute as the owner, access "Anyone"

"Anyone" is required because the form posts from a visitor's browser with
no Google login. `SHARED_SECRET` is the only gate, and it matches
`INTAKE_KEY` in `assets/js/apply.js`. It is not a credential: it ships in
the page's JavaScript and anyone can read it. It stops drive-by posting
and nothing more. If it ever needs changing, change it in both places.

## Changing the questions

The script writes a row by reading the `Raw` header row and matching each
heading to a field in the posted JSON. So:

- Renaming a column in `Raw` silently empties it. The name must match the
  question's `id` in `assets/js/apply.js`.
- Adding a question means adding a column to `Raw` with the same name.
- Reordering columns is safe.

The response reports any heading it could not fill, as `unmatched`. Worth
checking after any change to either side.

## Values Sheets will mangle

Anything listed in `TEXT_COLUMNS` is written as text. Phone numbers need
this twice over: `+27 82 ...` would be read as a formula and land as
`#ERROR!`, and `0676169046` would be read as a number and lose its
leading zero, which is most South African mobile numbers. Both happened
in testing, the second to a real application. Add any future field that
can hold a leading zero or a leading `+`.

## Deploying a change

Edit here, paste into the Apps Script editor, save, then
Deploy → Manage deployments → pencil → Version: New version → Deploy.
The URL does not change between versions. Skipping the redeploy leaves
the live form running the old code.

## Notifications

Each application emails `NOTIFY`. If those stop, run `authorizeMail` once
from the editor and approve the prompt: Google only asks for the mail
permission when code that needs it actually runs, and `notify()` is
wrapped in a try/catch so an application is never lost to a mail failure.
That safety also means the prompt never appears by itself.

## When something goes wrong

Failures are appended to an `Errors` tab in the workbook with the raw
body, so a malformed submission can be recovered by hand rather than
vanishing.
