import Link from "next/link";
import Logo from "./Logo";
import NavMenu from "./NavMenu";

// Header (Dec 2026 launch design). Each page passes its own links and button;
// pages that pass nothing (Privacy Policy, not found) get the home page's.
// From 1024px the links sit in a row. Below that, the logo, the button and a
// menu button that opens the links.
export type NavLink = { href: string; label: string };
/** The header button. `newTab` is for a link that leaves the site. */
export type NavCta = NavLink & { newTab?: boolean };

export const HOME_NAV: { links: NavLink[]; cta: NavCta } = {
  links: [
    { href: "/#how", label: "How it works" },
    { href: "/#who", label: "Who it’s for" },
    { href: "/programs", label: "For programs" },
  ],
  cta: { href: "/#join", label: "Join the founder list" },
};

const linkClass =
  "font-body text-sm font-medium text-steel-300 transition-colors hover:text-steel-100 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-steel-100";

// The button, or a short line in its place (Summit page, once sales close).
function Cta({
  cta,
  closed,
  className,
}: {
  cta: NavCta;
  closed?: string;
  className: string;
}) {
  if (closed)
    return (
      <span className="text-right text-[13px] font-bold leading-tight text-steel-100 sm:text-sm">
        {closed}
      </span>
    );
  return (
    <Link
      href={cta.href}
      className={className}
      {...(cta.newTab && { target: "_blank", rel: "noopener noreferrer" })}
    >
      {cta.label}
    </Link>
  );
}

function MenuIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 22 22"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M3 6h16M3 11h16M3 16h16"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function Nav({
  links = HOME_NAV.links,
  cta = HOME_NAV.cta,
  ctaClosed,
}: {
  links?: NavLink[];
  cta?: NavCta;
  /** Shown in place of the button. */
  ctaClosed?: string;
}) {
  return (
    <header className="border-b border-steel-800 bg-steel-900">
      <div className="wrap flex items-center justify-between gap-2 py-4">
        <Link
          href="/"
          aria-label="FNDRYx home"
          className="inline-flex items-center rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-steel-100"
        >
          <Logo sizeClassName="text-[16px] min-[380px]:text-[19px] sm:text-2xl" />
        </Link>

        {/* Desktop */}
        <nav
          aria-label="Main"
          className="hidden items-center gap-[26px] lg:flex"
        >
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={linkClass}>
              {l.label}
            </Link>
          ))}
          <Cta
            cta={cta}
            closed={ctaClosed}
            className="btn-primary px-4 py-[9px] text-sm"
          />
        </nav>

        {/* Phones and tablets: the button plus a menu (works without JavaScript; closes on tap with it) */}
        <div className="flex items-center gap-1.5 lg:hidden">
          <Cta
            cta={cta}
            closed={ctaClosed}
            className="btn-primary whitespace-nowrap px-2.5 py-[9px] text-[12px] min-[380px]:px-3 min-[380px]:text-[13px] sm:px-4 sm:text-sm"
          />
          <NavMenu>
            <summary
              aria-label="Menu"
              className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-md text-steel-200 hover:text-steel-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-steel-100 [&::-webkit-details-marker]:hidden"
            >
              <MenuIcon />
            </summary>
            <nav
              aria-label="Main"
              className="absolute right-0 top-full z-50 mt-3 w-60 rounded-md border border-steel-700 bg-steel-900 py-2 shadow-lg shadow-black/40"
            >
              <ul>
                {links.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="block px-4 py-3 font-body text-base text-steel-200 hover:bg-steel-800 hover:text-steel-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-steel-100"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </NavMenu>
        </div>
      </div>
    </header>
  );
}
