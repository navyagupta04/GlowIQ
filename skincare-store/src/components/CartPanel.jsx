import BrandBadge from "./BrandBadge";

export default function CartPanel({
  cart,
  products,
  onClose,
  onChangeQty,
  onCheckout,
  getBrandInfo,
  fmt,
}) {
  const cartProducts = cart
    .map((item) => ({ ...products.find((product) => product.id === item.id), qty: item.qty }))
    .filter(Boolean);
  const total = cartProducts.reduce((sum, product) => sum + product.price * product.qty, 0);

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 800, display: "flex", justifyContent: "flex-end" }}>
      <div onClick={onClose} style={{ flex: 1, background: "rgba(30,26,22,.35)" }} />
      <div
        style={{
          width: 400,
          background: "var(--cream)",
          display: "flex",
          flexDirection: "column",
          animation: "slideIn .32s cubic-bezier(.4,0,.2,1)",
          boxShadow: "-8px 0 40px rgba(0,0,0,.12)",
        }}
      >
        <div
          style={{
            padding: "22px 24px",
            borderBottom: "1px solid var(--border)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <h3 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 20, fontWeight: 400 }}>Your Bag</h3>
            <p style={{ fontSize: 11, color: "var(--muted)", marginTop: 2 }}>
              {cartProducts.length} item{cartProducts.length !== 1 ? "s" : ""}
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              background: "var(--warm)",
              border: "none",
              borderRadius: "50%",
              width: 34,
              height: 34,
              cursor: "pointer",
              fontSize: 16,
              color: "var(--muted)",
            }}
          >
            X
          </button>
        </div>
        <div style={{ flex: 1, overflowY: "auto", padding: "16px 24px" }}>
          {cartProducts.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px 0", color: "var(--light-text)" }}>
              <div style={{ fontSize: 48, marginBottom: 12, opacity: 0.3 }}>Bag</div>
              <p style={{ fontSize: 14 }}>Your bag is empty</p>
            </div>
          ) : (
            cartProducts.map((product) => (
              <div key={product.id} style={{ display: "flex", gap: 12, padding: "14px 0", borderBottom: "1px solid var(--border)" }}>
                <div
                  style={{
                    width: 58,
                    height: 58,
                    background: getBrandInfo(product.brand)?.bg || "#F5EDE8",
                    borderRadius: 10,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 26,
                    flexShrink: 0,
                  }}
                >
                  {product.icon}
                </div>
                <div style={{ flex: 1 }}>
                  <BrandBadge brand={getBrandInfo(product.brand)} />
                  <p style={{ fontSize: 12, fontWeight: 600, margin: "4px 0 8px", lineHeight: 1.3 }}>{product.name}</p>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: "var(--terracotta)" }}>{fmt(product.price * product.qty)}</span>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <button
                        onClick={() => onChangeQty(product.id, -1)}
                        style={{
                          width: 24,
                          height: 24,
                          borderRadius: "50%",
                          border: "1px solid var(--border)",
                          background: "#fff",
                          cursor: "pointer",
                          fontSize: 14,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        -
                      </button>
                      <span style={{ fontSize: 13, fontWeight: 600, minWidth: 16, textAlign: "center" }}>{product.qty}</span>
                      <button
                        onClick={() => onChangeQty(product.id, 1)}
                        style={{
                          width: 24,
                          height: 24,
                          borderRadius: "50%",
                          border: "1px solid var(--border)",
                          background: "#fff",
                          cursor: "pointer",
                          fontSize: 14,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
        {cartProducts.length > 0 && (
          <div style={{ padding: "20px 24px", borderTop: "1px solid var(--border)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
              <span style={{ fontSize: 13, color: "var(--muted)" }}>Total</span>
              <span style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 22, fontWeight: 400 }}>{fmt(total)}</span>
            </div>
            <button
              onClick={() => onCheckout(cartProducts)}
              style={{
                width: "100%",
                background: "var(--ink)",
                color: "#fff",
                border: "none",
                borderRadius: 12,
                padding: "14px",
                fontSize: 13,
                fontWeight: 700,
                cursor: "pointer",
                fontFamily: "'Nunito',sans-serif",
                letterSpacing: 0.5,
              }}
            >
              Proceed to Checkout ->
            </button>
            <p style={{ fontSize: 10, color: "var(--light-text)", textAlign: "center", marginTop: 8 }}>
              Free shipping on orders above {fmt(999)}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
