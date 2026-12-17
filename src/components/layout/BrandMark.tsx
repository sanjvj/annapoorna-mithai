export function BrandMark({ size = 42 }: { size?: number }) {
  return (
    <img
      src="/1.png"
      alt="Annapoorna Mithai Logo"
      className="am-brand-mark"
      style={{
        height: size,
        width: "auto",
        objectFit: "contain",
        flexShrink: 0,
        display: "inline-block",
      }}
    />
  );
}
