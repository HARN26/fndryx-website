# The founder sign-up form

The founder questions on the site's form, the settings behind them, and how to switch them on.

## Settings

Set these in Vercel: project `fndryx-website-brpv` → Settings → Environment Variables. After any change, go to Deployments → the newest one → ⋯ → Redeploy. Nothing changes until that finishes. Production (the live site) and Preview are set separately.

| Setting | What it does | When it is empty |
| --- | --- | --- |
| `FOUNDER_AGE_WORDING` | The line beside the first tick box, exactly as it should read. | See "Wording to come" below. |
| `FOUNDER_US_WORDING` | The line beside the second tick box, exactly as it should read. | See "Wording to come" below. |
| `FOUNDER_PRIVACY_WORDING` | The privacy line under the button, exactly as it should read. The words "Privacy Policy" in it become the link. If it does not contain them, the link is added after it. | See "Wording to come" below. |
| `FORMSPREE_TEST_ENDPOINT` | The test form's address. Set it for Preview only. Every copy of the site except the live one saves entries there, and never to the live form. | The form on a preview refuses to send, and says so. Nothing is saved and no e-mail goes out. |
| `FORMSPREE_ENDPOINT` | The live form's address. Only the live site reads it, as before. | The live form shows "Something went wrong. Please try again." |

## Wording to come

A wording counts as empty if it is blank, or contains a square bracket, "placeholder" or "wording to come".

- **Live site:** while any one of the three is empty, all the new founder questions stay hidden. Founders see and send exactly the form they had before.
- **Previews:** the new questions always show. An empty wording reads "Wording to come".

Each live build prints one line in Vercel's build log with the short names of the wordings still empty: `age-tickbox`, `us-tickbox`, `privacy-line`. For example `placeholders hidden: us-tickbox`, or `placeholders hidden: none` once all three are set.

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
