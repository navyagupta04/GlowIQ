export default function BrandBadge({ brand }) {
  if (!brand) return null;

  return (
    <span
      style={{
        display: "inline-block",
        padding: "2px 8px",
        borderRadius: 10,
        fontSize: 10,
        fontWeight: 600,
        letterSpacing: 0.5,
        textTransform: "uppercase",
        background: brand.bg,
        color: brand.color,
        border: `1px solid ${brand.color}22`,
      }}
    >
      {brand.name}
    </span>
  );
}
