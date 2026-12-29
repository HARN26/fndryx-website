import { NextResponse } from "next/server";
import { Resend } from "resend";
import {
  GENERIC_ERROR,
  NEW_FOUNDER_QUESTIONS,
  cleanSrcTag,
  validateJoin,
  type Role,
} from "@/lib/join-form";
import { FOUNDER_CONFIRMATION_SENTENCES } from "@/lib/founder-confirmation";

type SubmitBody = {
  role: Role;
  fullName: string;
  email: string;
  company: string;
  stage?: string;
  source?: string;
  operatorType?: string;
  planning?: string;
  founderCount?: string;
  age18?: string;
  usBased?: string;
  nearestCity?: string;
  zip?: string;
  companyStage?: string;
  heardFrom?: string;
};

const FROM = "FNDRYx <forge@fndryx.io>";
// Replies go to Kevin until forge@fndryx.io is confirmed to reach someone.
const REPLY_TO = "kevin@fndryx.io";

// Shown on previews only.
const NO_TEST_FORM =
  "This is a preview and its test form is not connected (FORMSPREE_TEST_ENDPOINT is empty). Nothing was sent.";

const escapeHtml = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

function wrapHtml(innerHtml: string) {
  return `<!doctype html>
<html>
  <body style="margin:0;padding:0;background-color:#0f172a;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;color:#f1f5f9;">
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background-color:#0f172a;padding:40px 16px;">
      <tr>
        <td align="center">
          <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="max-width:600px;background-color:#1e293b;border-radius:12px;padding:40px;color:#cbd5e1;line-height:1.6;font-size:16px;">
            <tr><td>${innerHtml}</td></tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

const P = 'style="margin:0 0 20px 0;"';
const GREETING = 'style="margin:0 0 20px 0;color:#f1f5f9;font-size:18px;"';
const SIGNATURE = 'style="margin:0;color:#f97316;font-weight:600;"';
const SIGN_OFF_HTML = `<p ${SIGNATURE}>Kevin Harnist and Patrick Tiettmeyer<br />FNDRYx</p>`;
const SIGN_OFF_TEXT = `Kevin Harnist and Patrick Tiettmeyer
FNDRYx`;

function founderEmail(fullName: string) {
  const html = wrapHtml(`
    <p ${GREETING}>Hi ${escapeHtml(fullName)},</p>
    <p ${P}>Thanks for joining the FNDRYx founder list.</p>
    <p ${P}>FNDRYx opens through partner programs and events, and we'll email you when one fits your company. You'll take a structured readiness assessment and get a founder report built from your own answers. With your consent, a short check-in every 21 days, starting January 2027. Founders never pay for their own assessment.</p>
    <p ${P}>Questions? Just reply.</p>
    ${SIGN_OFF_HTML}
  `);
  const text = `Hi ${fullName},

Thanks for joining the FNDRYx founder list.

FNDRYx opens through partner programs and events, and we'll email you when one fits your company. You'll take a structured readiness assessment and get a founder report built from your own answers. With your consent, a short check-in every 21 days, starting January 2027. Founders never pay for their own assessment.

Questions? Just reply.

${SIGN_OFF_TEXT}`;
  return {
    subject: "You're on the FNDRYx founder list",
    html,
    text,
  };
}

// The new founder confirmation e-mail. Sent only when the build's mode (set in
// next.config.ts, see src/lib/founder-confirmation.ts) is "final" or, on a
// preview, "placeholder". Any other mode sends today's e-mail above.
const FOUNDER_MODE = process.env.FNDRYX_FOUNDER_CONFIRMATION;
const FOUNDER_EMAIL_WORDING = process.env.FNDRYX_FOUNDER_EMAIL_WORDING ?? "";
const PLACEHOLDER_LINE =
  "[PLACEHOLDER: the wording of this e-mail is not final.]";

function newFounderEmail(fullName: string, body: string, marker: string) {
  const html = wrapHtml(`
    ${marker ? `<p ${P}><strong>${escapeHtml(marker)}</strong></p>` : ""}
    <p ${GREETING}>Hi ${escapeHtml(fullName)},</p>
    <p ${P}>${escapeHtml(body)}</p>
    <p ${P}>Questions? Just reply.</p>
    ${SIGN_OFF_HTML}
  `);
  const text = `${marker ? `${marker}\n\n` : ""}Hi ${fullName},

${body}

Questions? Just reply.

${SIGN_OFF_TEXT}`;
  return {
    subject: "You're signed up for FNDRYx",
    html,
    text,
  };
}

function founderConfirmationEmail(fullName: string) {
  if (FOUNDER_MODE === "final" && FOUNDER_EMAIL_WORDING) {
    return newFounderEmail(fullName, FOUNDER_EMAIL_WORDING, "");
  }
  if (FOUNDER_MODE === "placeholder") {
    return newFounderEmail(
      fullName,
      FOUNDER_CONFIRMATION_SENTENCES.join(" "),
      PLACEHOLDER_LINE,
    );
  }
  return founderEmail(fullName);
}

function operatorEmail(fullName: string) {
  const html = wrapHtml(`
    <p ${GREETING}>Hi ${escapeHtml(fullName)},</p>
    <p ${P}>Thanks for reaching out about FNDRYx for your program or region. We'd like to hear about your founders and what you want to learn about them. We'll reply personally within two business days.</p>
    ${SIGN_OFF_HTML}
  `);
  const text = `Hi ${fullName},

Thanks for reaching out about FNDRYx for your program or region. We'd like to hear about your founders and what you want to learn about them. We'll reply personally within two business days.

${SIGN_OFF_TEXT}`;
  return {
    subject: "Your FNDRYx inquiry",
    html,
    text,
  };
}

function capitalEmail(fullName: string) {
  const html = wrapHtml(`
    <p ${GREETING}>Hi ${escapeHtml(fullName)},</p>
    <p ${P}>Thanks for your interest in FNDRYx. We'll reply personally within two business days.</p>
    ${SIGN_OFF_HTML}
  `);
  const text = `Hi ${fullName},

Thanks for your interest in FNDRYx. We'll reply personally within two business days.

${SIGN_OFF_TEXT}`;
  return {
    subject: "Your FNDRYx inquiry",
    html,
    text,
  };
}

export async function POST(request: Request) {
  // Only the live site saves to the live form. Every other copy of the site
  // uses the test form, and sends nothing at all if that is not set.
  const live = process.env.VERCEL_ENV === "production";
  const formspreeEndpoint = live
    ? process.env.FORMSPREE_ENDPOINT
    : process.env.FORMSPREE_TEST_ENDPOINT;
  if (!live && !formspreeEndpoint) {
    console.error("founder-forge: FORMSPREE_TEST_ENDPOINT is not set");
    return NextResponse.json({ error: NO_TEST_FORM }, { status: 503 });
  }
  const resendApiKey = process.env.RESEND_API_KEY;

  if (!formspreeEndpoint || !resendApiKey) {
    console.error(
      "Missing required env vars: the Formspree endpoint and/or RESEND_API_KEY"
    );
    return NextResponse.json({ error: GENERIC_ERROR }, { status: 500 });
  }

  let raw: Record<string, unknown>;
  try {
    raw = (await request.json()) as Record<string, unknown>;
  } catch {
    console.error("founder-forge: request body was not valid JSON");
    return NextResponse.json({ error: GENERIC_ERROR }, { status: 400 });
  }

  const str = (v: unknown) => (typeof v === "string" ? v.trim() : v);
  const fields = {
    role: str(raw?.role),
    fullName: str(raw?.fullName),
    email: str(raw?.email),
    company: str(raw?.company),
    stage: str(raw?.stage),
    // Which page the entry came from. Saved with the entry.
    source:
      raw?.source === "programs" || raw?.source === "founders"
        ? raw.source
        : "home",
    // Programs page only.
    operatorType: str(raw?.operatorType),
    planning: str(raw?.planning),
    founderCount: str(raw?.founderCount),
    // Founders only, once the new questions show.
    age18: str(raw?.age18),
    usBased: str(raw?.usBased),
    nearestCity: str(raw?.nearestCity),
    zip: raw?.zip,
    companyStage: str(raw?.companyStage),
    heardFrom: str(raw?.heardFrom),
  };

  const check = validateJoin(fields);
  if (!check.ok) {
    console.warn(`founder-forge: rejected submission (field: ${check.field})`);
    return NextResponse.json(
      { error: check.message, field: check.field },
      { status: 400 }
    );
  }

  const {
    role,
    fullName,
    email,
    company,
    stage,
    source,
    operatorType,
    planning,
    founderCount,
    age18,
    usBased,
    nearestCity,
    zip,
    companyStage,
    heardFrom,
  } = fields as SubmitBody & { source: string };

  try {
    const formspreePayload: Record<string, string> = {
      role,
      fullName,
      email,
      company,
      source,
    };
    if (role === "founder" && NEW_FOUNDER_QUESTIONS) {
      // All of these were checked above, so none is empty here.
      Object.assign(formspreePayload, {
        age18,
        usBased,
        nearestCity,
        zip,
        companyStage,
        heardFrom,
      });
      const srcTag = cleanSrcTag(raw?.srcTag);
      if (srcTag) formspreePayload.srcTag = srcTag;
    } else if (role === "founder" && stage) {
      formspreePayload.stage = stage;
    }
    if (source === "programs") {
      // Organization type, "What are you planning?" and "About how many
      // founders?" from the Programs page form.
      if (operatorType) formspreePayload.operatorType = operatorType;
      if (planning) formspreePayload.planning = planning;
      if (founderCount) formspreePayload.founderCount = founderCount;
    }

    // Save first. If the save fails, say so: the visitor sees the error
    // message and can try again, instead of a confirmation for an entry that
    // was never stored.
    let saved = false;
    try {
      const fsRes = await fetch(formspreeEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(formspreePayload),
      });
      saved = fsRes.ok;
      if (!fsRes.ok) {
        const text = await fsRes.text().catch(() => "");
        console.error(
          `Formspree forward failed: ${fsRes.status} ${fsRes.statusText} ${text}`
        );
      }
    } catch (fsErr) {
      console.error("Formspree forward error:", fsErr);
    }
    if (!saved) {
      return NextResponse.json({ error: GENERIC_ERROR }, { status: 500 });
    }

    // The entry is saved. If the confirmation email fails, the visitor still
    // gets the confirmation on the page: showing an error here would only
    // make them send the entry twice.
    try {
      const resend = new Resend(resendApiKey);
      const tmpl =
        role === "founder"
          ? founderConfirmationEmail(fullName)
          : role === "capital_provider"
            ? capitalEmail(fullName)
            : operatorEmail(fullName);

      const { error: sendError } = await resend.emails.send({
        from: FROM,
        to: [email],
        replyTo: REPLY_TO,
        subject: tmpl.subject,
        html: tmpl.html,
        text: tmpl.text,
      });
      if (sendError) {
        console.error("Resend send error (entry was saved):", sendError);
      }
    } catch (mailErr) {
      console.error("Resend send error (entry was saved):", mailErr);
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("founder-forge route error:", err);
    return NextResponse.json({ error: GENERIC_ERROR }, { status: 500 });
  }
}
