import FounderLinks from "@/components/FounderLinks";
import JoinForm from "@/components/JoinForm";

// The founder line goes once the new founder sign-up is on (next.config.ts):
// on the live site only when all four of its wordings are final, and always
// on previews. While it is off, the text reads as it does today.
const NEW_FOUNDER_SIGN_UP = process.env.FNDRYX_NEW_FOUNDER_SIGN_UP === "on";

// Get on the list (Dec 2026 launch design): the text and the two founder
// links, with the form beside them (below them on phones).
export default function Join() {
  return (
    <section id="join" aria-labelledby="join-heading" className="relative">
      {/* Old links point at #founder-forge; keep the anchor so they still land here. */}
      <span id="founder-forge" aria-hidden="true" className="absolute top-0" />
      <div className="wrap flex flex-col gap-10 py-16 md:py-[88px] lg:flex-row lg:gap-14">
        <div className="min-w-0 lg:flex-[1_1_360px]">
          <h2
            id="join-heading"
            className="font-display text-[clamp(1.75rem,7vw,2.125rem)] font-bold leading-[1.1] tracking-[-0.015em] text-steel-100"
          >
            Get on the list.
          </h2>
          <p className="mt-5 max-w-[420px]">
            FNDRYx opens through partner programs and events. Tell us who you
            are.{" "}
            {!NEW_FOUNDER_SIGN_UP &&
              "Founders hear from us when a partner program or event opens. "}
            Programs and investors hear from Patrick or Kevin.
          </p>
          <FounderLinks />
        </div>
        <div className="min-w-0 lg:flex-[1_1_440px]">
          <JoinForm source="home" />
        </div>
      </div>
    </section>
  );
}
