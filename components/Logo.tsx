export function Logo({ size = 34 }: { size?: number }) {
  const radius = Math.max(9, Math.round(size * 0.27));
  return (
    <span
      aria-hidden="true"
      style={{
        display: "inline-flex",
        width: size,
        height: size,
        flex: "0 0 auto",
        borderRadius: radius,
        overflow: "hidden",
        background: "#0E0E10",
        boxShadow: "0 6px 18px rgba(0,0,0,.28)",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/logo.png"
        alt=""
        width={size}
        height={size}
        style={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }}
        draggable={false}
      />
    </span>
  );
}
