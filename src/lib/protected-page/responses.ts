// Headers and the small built-in pages (form, refusals) for the protected page.
// None of these contain anything from the page file.

// On every response at the address: never stored by a shared cache, never
// indexed, never framed, no address sent on to other sites.
//
// Nothing here restricts what the page itself may load: no
// Content-Security-Policy, so its web fonts, scripts and styles work as in the
// file. A test checks this.
export const PROTECTED_HEADERS: Readonly<Record<string, string>> = {
  "Cache-Control": "private, no-store, max-age=0",
  "CDN-Cache-Control": "no-store",
  "Vercel-CDN-Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow, noarchive, nosnippet",
  "Referrer-Policy": "no-referrer",
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
};

export function headers(extra: Record<string, string> = {}): Headers {
  return new Headers({ ...PROTECTED_HEADERS, ...extra });
}

const HTML = "text/html; charset=utf-8";

function shell(title: string, body: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${title}</title>
<style>
  body { margin: 0; min-height: 100vh; display: flex; align-items: center; justify-content: center;
         font-family: system-ui, -apple-system, "Segoe UI", sans-serif; background: #f7f7f5; color: #1a1a1a; }
  main { width: min(22rem, calc(100% - 2rem)); }
  p { margin: 0 0 1rem; line-height: 1.4; }
  form { display: flex; gap: .5rem; }
  input { flex: 1; min-width: 0; font: inherit; padding: .6rem .7rem; border: 1px solid #bbb; border-radius: 6px; }
  button { font: inherit; padding: .6rem .9rem; border: 0; border-radius: 6px; background: #1a1a1a; color: #fff; cursor: pointer; }
  .note { margin-top: .75rem; font-size: .9rem; color: #8a1c1c; }
</style>
</head>
<body>
<main>
${body}
</main>
</body>
</html>
`;
}

function form(note: string): string {
  return shell(
    "Password required",
    `<p id="prompt">Enter the password to continue.</p>
<form method="post" autocomplete="off">
  <input type="password" name="password" aria-labelledby="prompt" required autofocus maxlength="512">
  <button type="submit">Continue</button>
</form>${note ? `\n<p class="note" role="alert">${note}</p>` : ""}`,
  );
}

function page(status: number, html: string, extra: Record<string, string> = {}): Response {
  return new Response(html, { status, headers: headers({ "Content-Type": HTML, ...extra }) });
}

export const formResponse = () => page(200, form(""));

export const wrongPasswordResponse = () => page(403, form("That password did not work."));

export const tooManyResponse = (retryAfterSeconds: number) =>
  page(429, shell("Too many tries", "<p>Too many tries. Please wait and try again later.</p>"), {
    "Retry-After": String(retryAfterSeconds),
  });

export const notFoundResponse = () =>
  page(404, shell("Not found", "<p>This page could not be found.</p>"));

export const unavailableResponse = () =>
  page(503, shell("Unavailable", "<p>This page is not available right now.</p>"), {
    "Retry-After": "60",
  });

export const tooLargeResponse = () =>
  page(413, shell("Not accepted", "<p>That request was not accepted.</p>"));

export const methodNotAllowedResponse = () =>
  new Response(null, { status: 405, headers: headers({ Allow: "GET, HEAD, POST, OPTIONS" }) });

// The page file itself: its bytes, unchanged, as they stream from the store.
export function fileResponse(body: ReadableStream<Uint8Array>): Response {
  return new Response(body, { status: 200, headers: headers({ "Content-Type": HTML }) });
}
