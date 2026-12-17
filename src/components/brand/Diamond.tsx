export function Diamond() {
  return (
    <span
      aria-hidden
      style={{
        display: "inline-block",
        width: 9,
        height: 9,
        transform: "rotate(45deg)",
        background: "linear-gradient(135deg, #E8941A, #C9A227)",
        borderRadius: 1.5,
      }}
    />
  );
}
