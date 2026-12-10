// The two founders, as text links to LinkedIn. No photos. Used beside the
// form on both pages.
const FOUNDERS = [
  {
    text: "Kevin Harnist, CEO and co-founder",
    href: "https://www.linkedin.com/in/kevin-harnist-71765267",
  },
  {
    text: "Patrick Tiettmeyer, co-founder, business development",
    href: "https://www.linkedin.com/in/patrick42tiet/",
  },
];

export default function FounderLinks() {
  return (
    <div className="mt-7 flex flex-col items-start gap-2.5 text-[15px]">
      {FOUNDERS.map((f) => (
        <a
          key={f.href}
          href={f.href}
          target="_blank"
          rel="noopener noreferrer"
          className="lnk font-medium"
        >
          {f.text}
        </a>
      ))}
    </div>
  );
}
