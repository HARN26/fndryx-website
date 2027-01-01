import Link from "next/link";
import { readSummitSettings } from "@/lib/summit";

// One line above the hero that leads to the Summit page. Approved copy, word
// for word. Switch: SUMMIT_HOME_LINE (docs/summit-page.md).
export default function SummitLine() {
  if (!readSummitSettings(process.env).homeLine) return null;
  return (
    <div className="border-b border-steel-800 bg-steel-950">
      <p className="wrap py-3 text-[15px] leading-normal text-steel-200">
        The Founders Summit in Cincinnati, February 24: bring your biggest
        challenge, leave with your next move and a 90-day plan.{" "}
        <Link href="/summit" className="lnk whitespace-nowrap">
          See the afternoon
        </Link>
      </p>
    </div>
  );
}
