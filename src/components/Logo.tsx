// The FNDRYx wordmark as text: FNDRY in Syne 800, the x in Playfair italic,
// orange (#c2410c). Size comes from the caller's font-size class.
export default function Logo({
  sizeClassName = "text-2xl",
}: {
  /** Font-size classes, e.g. "text-2xl". */
  sizeClassName?: string;
}) {
  return (
    <span
      className={`inline-flex items-baseline font-display font-extrabold leading-none tracking-[0.04em] text-steel-100 ${sizeClassName}`}
    >
      FNDRY
      <span className="font-serif font-normal italic text-fire-600">x</span>
    </span>
  );
}
