/** Lencana status. tone: success | warning | info | danger | neutral */
export default function Pill({ tone = "neutral", children }) {
  return <span className={`fg-pill fg-pill-${tone}`}>{children}</span>;
}