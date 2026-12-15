# A protected page

One page at **`fndryx.io/brief`** that only people with a password can read.

- It is not in the menu, the footer, the sitemap or `robots.txt`.
- The password is checked on the server. Until it is right, no response contains anything from the page: not its text, figures, styles or scripts.
- The page file is never in this repository. It sits in a **private** Vercel Blob store, which has no public address, and is read from there only after a correct password.
- The file is sent exactly as uploaded, byte for byte.
- It is shown only on the live site. Previews and local copies always answer "not found".

Code: `src/app/brief/route.ts` and `src/lib/protected-page/`. Tests: `tests/protected-page/`.

## How it behaves

| Request | Answer |
| --- | --- |
| No password | A neutral line ("Enter the password to continue."), one password box and a Continue button |
| Wrong password | Waits about 2 seconds, then "That password did not work." |
| Right password | The page file, unchanged |
| More than 10 tries in 10 minutes from one visitor | "Too many tries" until the 10 minutes pass, even with the right password |
| Preview, local copy, no store, no usable password, or the file deleted | "Not found" |
| The firewall rule missing or not answering | "Not available" (closed, never open) |

On every answer at this address:

- `Cache-Control: private, no-store`: never kept by a shared cache.
- `X-Robots-Tag: noindex`: search engines are told not to index it.
- No setting that blocks the page's own web fonts, styles or scripts.

The password box is asked for on every visit. There is no "stay signed in".

## Settings

| Where | Name | Set by | What |
| --- | --- | --- | --- |
| Vercel, Production only | `BLOB_STORE_ID` | Vercel, when the store is connected | Which store holds the file. Not a secret. |
| Vercel, Production only | `PROTECTED_PAGE_PASSWORD_<LABEL>` | Kevin | One per group, e.g. `PROTECTED_PAGE_PASSWORD_GROUP_A`. At least 16 characters, or it counts as not set. |
| Vercel Firewall | rule ID `protected-page` | Kevin | 10 requests per 600 seconds per IP address. |
| GitHub Actions secret | `PROTECTED_PAGE_TEST_BLOB_TOKEN` | Kevin | Key of the **test-only** store. Used only by the tests. |

The site reads the store with Vercel's short-lived token for each request (OIDC), never a permanent key. It never makes a signed or time-limited link to the file.

## Steps after the merge

Do these in order. Screen names in Vercel may differ a little from the ones below. The site's code was tested, but these screens were not checked from the build session.

### 1. Create the store

1. Vercel → **Storage** → **Create** → **Blob**.
2. Choose **Private**. This cannot be changed later.
3. Give it a plain name that says nothing about the page.
4. Connect it to the project `fndryx-website-brpv` for **Production only**. Untick Preview and Development.

**If Vercel says "BLOB_STORE_ID already in use, set a prefix":** a store is already connected to the project, often the test store (see "Test-only store" below). **Never set a prefix.** Cancel, open the project's **Storage** tab, disconnect the store that should not be there, then connect this one again.

### 2. Use the short-lived token, not a permanent key

1. Project → **Settings** → **Security** → **OIDC Federation**: make sure it is on.
2. Project → **Settings** → **Environment Variables**: check that `BLOB_STORE_ID` is there, for Production only.
3. If connecting the store also added `BLOB_READ_WRITE_TOKEN`, delete that variable. The site never uses it.

### 3. Set the passwords

Project → **Settings** → **Environment Variables** → **Add**, once per group:

- **Name:** `PROTECTED_PAGE_PASSWORD_` followed by a label in capitals, digits or `_`, e.g. `PROTECTED_PAGE_PASSWORD_GROUP_A`.
- **Value:** the password, at least 16 characters.
- **Environment:** Production only. Mark it **Sensitive**.

### 4. Create the firewall rule

Project → **Firewall** → new custom rule:

- **If:** `@vercel/firewall` **with rate limit ID** `protected-page`.
- **Then:** Rate limit, fixed window, **600 seconds**, **10 requests**.
- Save and publish.

The rule then shows **"1 Keys: API controlled"**. That is expected: the site itself tells the firewall who the visitor is (their IP address), so there is no key to pick on this screen.

Without this rule the page stays closed ("not available").

### 5. Redeploy

Deployments → the latest Production deployment → **Redeploy**. A redeploy is needed after any change to a variable.

### 6. Upload the file

1. Rename your file to exactly `protected-page.html`.
2. Vercel → **Storage** → the store → **Browser** → **Upload**. Put it at the top level, not in a folder.
3. If the dashboard changes the name, for example by adding characters, delete that upload and ask for help. The page reads only `protected-page.html`.

No key or script is needed for this step.

### 7. Run the real-file check (Windows PowerShell)

From the repository folder:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\protected-page-check.ps1
```

It asks for four things. It first confirms your phrase is in your own copy of the file, and stops before sending anything if it is not.

- a phrase from your file (plain words, no punctuation),
- one of the passwords,
- the path of your copy of the file,
- the store ID (shown on the store's page, starting `store_`).

Nothing you type is shown or saved. It prints only PASS or FAIL lines and status codes. It checks that:

1. with no password, the answer is the form and your phrase is not in it;
2. with a made-up wrong password, the answer is refused and your phrase is not in it;
3. with the right password, the answer is your file, byte for byte, and its head carries the robots noindex line;
4. the file's own store address, asked for directly with no key, is refused;
5. every answer from the page says `no-store` and `noindex`.

It uses two of the 10 tries per 10 minutes.

## Add or remove a group

- **Add:** add a new `PROTECTED_PAGE_PASSWORD_<LABEL>` variable (step 3), then redeploy (step 5).
- **Remove:** delete that group's variable, then redeploy. The other groups keep working.
- **Change a password:** edit its value, then redeploy.

## Replace the file

Upload the new version with the same name, `protected-page.html`, replacing the old one. The change shows at once.

## Take the page down in one step

**Delete `protected-page.html` from the store** (Vercel → Storage → the store → Browser → delete). From then on the address answers "not found", even with a right password, and there is nothing left to show. To bring it back, upload the file again.

## Previews

The code shows the page only when Vercel says it is running the live site. A preview build answers "not found" to every request, even with a right password and even if every setting were present. On top of that:

- the store and the passwords are set for Production only;
- previews stay behind Vercel login.

## Test-only store

One test proves, against Vercel's real service, that a file in a private store cannot be read at its own address. It needs a separate store that holds only the made-up stand-in page.

1. Vercel → **Storage** → **Create** → **Blob** → **Private**. Give it a plain name, e.g. "test store". Create it from the team's **Storage** page, not from inside the project.
2. Do **not** connect it to any project.
3. **Check it did not get connected anyway.** Creating a store from inside the project connects it to the project and sets `BLOB_STORE_ID` for Production and Preview. So after creating it:
   - open project `fndryx-website-brpv` → **Storage** tab. If the test store is listed, **disconnect** it;
   - open project → **Settings** → **Environment Variables**. `BLOB_STORE_ID` must appear only once, for **Production only**, with the live store's ID.

   If Vercel says "BLOB_STORE_ID already in use, set a prefix", a store is already connected. **Never set a prefix**: cancel and check the Storage tab as above.
4. On the store's page, copy its read-write key (`BLOB_READ_WRITE_TOKEN`, starting `vercel_blob_rw_`).
5. GitHub → `HARN26/fndryx-website` → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**:
   - **Name:** `PROTECTED_PAGE_TEST_BLOB_TOKEN`
   - **Secret:** the key you copied.

**Pull requests from forks never get this secret.** GitHub does not pass repository secrets to checks run for pull requests from forks. CI runs on GitHub's standard `pull_request` trigger, never `pull_request_target`, and only the one step that needs the secret gets it. For a fork pull request that test is reported as skipped. For any other run, a missing secret fails the check.

## Tests

Run `npm run build`, then `npm test`. These tests use the made-up stand-in in `tests/protected-page/stand-in/` and a stand-in store, with no network and no secrets. They cover:

- no password, a wrong password and odd requests: none of the stand-in's marker phrases;
- the right password: the whole file byte for byte, a 3 MB version streamed whole, and in a browser at desktop and phone width with its web fonts, styles and script working;
- previews, local builds, a missing store and missing or short passwords: closed;
- removing one group leaves the others working, and a password under 16 characters counts as not set;
- no-store and noindex headers on every answer, and the lockout after 10 tries;
- passwords compared in constant time;
- no signed or time-limited link in the code;
- nothing of the page in the built site, `public/` or `src/`;
- the sitemap, `robots.txt`, menu and footer do not mention the address.

`npm run test:store` is the real-store test above.
