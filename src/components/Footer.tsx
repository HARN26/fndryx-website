import Link from "next/link";
import Logo from "./Logo";

// Footer (Dec 2026 launch design). Each page passes its own first two links;
// Privacy Policy and LinkedIn are always there. The address and broker-dealer
// line are fixed wording: do not change them.
export type FooterLink = { href: string; label: string };

export const HOME_FOOTER_LINKS: FooterLink[] = [
  { href: "/#how", label: "How it works" },
  { href: "/programs", label: "For programs" },
];

const LINKEDIN_URL = "https://www.linkedin.com/company/109594033";

const linkClass =
  "text-steel-100 underline underline-offset-2 hover:text-steel-300 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-steel-100";

export default function Footer({
  links = HOME_FOOTER_LINKS,
  tone = "alt",
}: {
  links?: FooterLink[];
  /** "alt" is the darker band (#0b1222); "base" matches the page (#0f172a). */
  tone?: "alt" | "base";
}) {
  return (
    <footer
      className={`border-t border-steel-800 font-body text-sm ${tone === "alt" ? "bg-steel-950" : "bg-steel-900"}`}
    >
      <div className="wrap flex flex-col justify-between gap-8 pb-7 pt-12 md:flex-row md:gap-10">
        <div>
          <Logo sizeClassName="text-[26px]" />
          <div className="mt-2 font-display font-bold text-steel-100">
            The data layer of the startup ecosystem.
          </div>
        </div>
        <div className="flex flex-col items-start gap-2">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={linkClass}>
              {l.label}
            </Link>
          ))}
          <Link href="/privacy" className={linkClass}>
            Privacy Policy
          </Link>
          <a
            href={LINKEDIN_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={linkClass}
          >
            LinkedIn
          </a>
        </div>
        <div className="flex flex-col items-start gap-2">
          <a href="mailto:privacy@fndryx.io" className={linkClass}>
            privacy@fndryx.io
          </a>
        </div>
      </div>
      <div className="wrap pb-7 text-xs text-steel-400">
        FNDRYx is not a broker-dealer or investment adviser. © 2026 FNDRYx,
        Inc. 727 Madison Ave, Suite 45, Covington, KY 41011.
      </div>
    </footer>
  );
}
