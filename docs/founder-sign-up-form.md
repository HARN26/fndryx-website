# The founder sign-up form

The founder questions on the site's form, the settings behind them, and how to switch them on.

## Settings

Set these in Vercel: project `fndryx-website-brpv` → Settings → Environment Variables. After any change, go to Deployments → the newest one → ⋯ → Redeploy. Nothing changes until that finishes. Production (the live site) and Preview are set separately.

| Setting | What it does | When it is empty |
| --- | --- | --- |
| `FOUNDER_AGE_WORDING` | The line beside the first tick box, exactly as it should read. | See "Wording to come" below. |
| `FOUNDER_US_WORDING` | The line beside the second tick box, exactly as it should read. | See "Wording to come" below. |
| `FOUNDER_PRIVACY_WORDING` | The privacy line under the button, exactly as it should read. The words "Privacy Policy" in it become the link. If it does not contain them, the link is added after it. | See "Wording to come" below. |
| `FOUNDER_CONFIRMATION_EMAIL_WORDING` | The wording of the founder confirmation e-mail, exactly as it should read. | See "Wording to come" below. |
| `FORMSPREE_TEST_ENDPOINT` | The test form's address. Set it for Preview only. Every copy of the site except the live one saves entries there, and never to the live form. | The form on a preview refuses to send, and says so. Nothing is saved and no e-mail goes out. |
| `FORMSPREE_ENDPOINT` | The live form's address. Only the live site reads it, as before. | The live form shows "Something went wrong. Please try again." |

## Wording to come

A wording counts as empty if it is blank, or contains a square bracket, "placeholder" or "wording to come".

The new founder sign-up is the new questions, the new confirmation (on the page and by e-mail) and the removal of the line "Founders hear from us when a partner program or event opens." beside the home page form. They switch together.

- **Live site:** while any one of the four wordings is empty, the new sign-up stays off. Founders see, send and receive exactly what they had before: today's form and today's confirmation.
- **Previews:** the new sign-up always shows. An empty form wording reads "Wording to come". An empty e-mail wording is marked as a placeholder on the confirmation, and the e-mail opens with a placeholder line.

Each live build prints one line in Vercel's build log. It gives the short names of the wordings still empty (`age-tickbox`, `us-tickbox`, `privacy-line`, `confirmation-email`), then says whether the new sign-up is on and which settings are missing. For example:

- `placeholders hidden: us-tickbox | new founder sign-up: OFF, missing FOUNDER_US_WORDING`
- `placeholders hidden: none | new founder sign-up: ON`, once all four are set

## What a founder's entry saves

`role`, `fullName`, `email`, `company` and `source` are as before. The new questions add these columns, and founders are no longer asked `stage`.

| Column | What it saves |
| --- | --- |
| `age18`, `usBased` | `true`. An entry with either box unticked is never saved. |
| `nearestCity`, `companyStage`, `heardFrom` | The choice, exactly as shown. |
| `zip` | The ZIP code: exactly five digits, as text, so a first 0 stays. Anything else is not sent, and the form shows "Enter a five-digit ZIP code." Excel drops a first 0, so do not open and save an export in Excel before passing it on. |
| `srcTag` | The tag from the link, for example `?src=linkedin-kevin`. Letters, digits and hyphens only, 40 characters at most. Anything else is dropped. |

`source` is the page the form is on, not the link tag. Tagged links should go straight to the page that holds the form. Never put a person's name, e-mail address or anything else about them in a link.

Program and investor entries do not change.

## Tests

`node --test tests/signup-form/signup-form.test.mjs` builds the site three ways and checks each in a browser. Nothing leaves the machine: a stand-in takes the entries.
