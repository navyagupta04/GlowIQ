import { useEffect, useState } from "react";
import BrandBadge from "./BrandBadge";

export default function ProductCard({
  product,
  onAdd,
  onWish,
  wished,
  style,
  brand,
  fmt,
}) {
  const [hovered, setHovered] = useState(false);
  const [imgBroken, setImgBroken] = useState(false);
  const discount = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : null;

  useEffect(() => {
    setImgBroken(false);
  }, [product.image]);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: "#fff",
        borderRadius: 16,
        overflow: "hidden",
        border: "1px solid var(--border)",
        transition: "transform .25s,box-shadow .25s",
        cursor: "pointer",
        transform: hovered ? "translateY(-5px)" : "none",
        boxShadow: hovered ? "var(--shadow-lg)" : "var(--shadow-sm)",
        animation: "fadeUp .4s ease both",
        ...style,
      }}
    >
      <div
        style={{
          height: 180,
          background: brand?.bg || "#F5EDE8",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 64,
          position: "relative",
          transition: "transform .3s",
          transform: hovered ? "scale(1.04)" : "none",
        }}
      >
        {product.image && !imgBroken ? (
          <img
            src={product.image}
            alt={product.name}
            onError={() => setImgBroken(true)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
              padding: 14,
            }}
          />
        ) : (
          product.icon
        )}
        {product.badge && (
          <span
            style={{
              position: "absolute",
              top: 10,
              left: 10,
              padding: "3px 9px",
              borderRadius: 12,
              fontSize: 9,
              fontWeight: 700,
              letterSpacing: 1,
              textTransform: "uppercase",
              background:
                product.badge === "bestseller"
                  ? "#1E1A16"
                  : product.badge === "new"
                    ? "#3D5247"
                    : "#C4714A",
              color: "#fff",
            }}
          >
            {product.badge === "bestseller"
              ? "Best Seller"
              : product.badge === "new"
                ? "New"
                : "Sale"}
          </span>
        )}
        {discount && (
          <span
            style={{
              position: "absolute",
              top: 10,
              right: 10,
              background: "#C4714A",
              color: "#fff",
              fontSize: 10,
              fontWeight: 700,
              padding: "3px 8px",
              borderRadius: 10,
            }}
          >
            -{discount}%
          </span>
        )}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onWish(product.id);
          }}
          style={{
            position: "absolute",
            bottom: 10,
            right: 10,
            width: 32,
            height: 32,
            borderRadius: "50%",
            background: "#fff",
            border: "1px solid var(--border)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            fontSize: 14,
            color: wished ? "#C4714A" : "#B5A99E",
            transition: "all .2s",
          }}
        >
          {wished ? "♥" : "♡"}
        </button>
      </div>
      <div style={{ padding: "14px 14px 16px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 6,
          }}
        >
          <BrandBadge brand={brand} />
          <span style={{ fontSize: 11, color: "#B5A99E", fontWeight: 500 }}>
            {product.rating}{" "}
            <span style={{ color: "#D5CAC2" }}>
              ({(product.reviews / 1000).toFixed(1)}k)
            </span>
          </span>
        </div>
        <p
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: "var(--ink)",
            margin: "6px 0 3px",
            lineHeight: 1.35,
          }}
        >
          {product.name}
        </p>
        <p
          style={{
            fontSize: 11,
            color: "#9A8F85",
            marginBottom: 10,
            lineHeight: 1.5,
          }}
        >
          {product.desc}
        </p>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div>
            <span
              style={{
                fontSize: 15,
                fontWeight: 700,
                color: "var(--terracotta)",
              }}
            >
              {fmt(product.price)}
            </span>
            {product.originalPrice && (
              <span
                style={{
                  fontSize: 11,
                  color: "#C0B4AD",
                  textDecoration: "line-through",
                  marginLeft: 5,
                }}
              >
                {fmt(product.originalPrice)}
              </span>
            )}
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onAdd(product.id);
            }}
            style={{
              background: hovered ? "var(--terracotta)" : "var(--ink)",
              color: "#fff",
              border: "none",
              borderRadius: 10,
              padding: "7px 14px",
              fontSize: 11,
              fontWeight: 600,
              cursor: "pointer",
              transition: "background .2s",
              letterSpacing: 0.3,
              fontFamily: "'Nunito',sans-serif",
            }}
          >
            + Add
          </button>
        </div>
      </div>
    </div>
  );
}
