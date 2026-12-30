// Armor C mark (C3), extracted from Jim's chosen logo.
export function LogoMark({ size = 36 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 192 192" fill="none" aria-hidden="true" style={{ flexShrink: 0, filter: "drop-shadow(0 0 5px rgba(0, 210, 255, .35))" }}>
      <image href="/cipher-armor-mark.webp" width="192" height="192" />
    </svg>
  );
}

export default function Logo({ size = 36, className = "" }) {
  return (
    <span className={className} style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
      <LogoMark size={size} />
      <span style={{ fontWeight: 700, fontSize: size * 0.5, letterSpacing: "-0.01em", whiteSpace: "nowrap" }}>
        <span style={{ color: "#fff" }}>Cipher </span>
        <span className="grad-text">CTS</span>
      </span>
    </span>
  );
}
