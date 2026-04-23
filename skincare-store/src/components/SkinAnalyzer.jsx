import { useRef, useState } from "react";
import BrandBadge from "./BrandBadge";

export default function SkinAnalyzer({ products, onAddToCart, getBrandInfo, fmt }) {
  const [image, setImage] = useState(null);
  const [imageBase64, setImageBase64] = useState(null);
  const [mimeType, setMimeType] = useState("image/jpeg");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef();

  const processFile = (file) => {
    if (!file || !file.type.startsWith("image/")) return;
    setMimeType(file.type);
    const reader = new FileReader();
    reader.onload = (e) => {
      setImage(e.target.result);
      setImageBase64(e.target.result.split(",")[1]);
      setResult(null);
      setError(null);
    };
    reader.readAsDataURL(file);
  };

  const analyze = async () => {
    if (!imageBase64) return;
    setLoading(true);
    setResult(null);
    setError(null);

    const sys = `You are an expert AI skin analyst for a multi-brand skincare marketplace. Analyse the face in the photo carefully. Respond ONLY with a valid JSON object, no markdown, no backticks, no extra text:
{
  "skinType": "Dry | Oily | Combination | Normal | Sensitive | Dehydrated",
  "skinTone": "Fair | Medium | Tan | Deep",
  "concerns": ["list 2-4 concerns from: dryness, oiliness, acne, dark spots, hyperpigmentation, pores, redness, dullness, anti-aging, texture, sensitivity, brightening"],
  "analysis": "3 sentences: warm, professional, supportive description of what you observe in their skin",
  "morningRoutine": ["3-4 product category steps like Cleanser, Serum, Moisturiser, Sunscreen"],
  "eveningRoutine": ["3-4 product category steps"],
  "productIds": [list of 4-6 product IDs from this range 1-23 that best match this skin profile]
}`;

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: sys,
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "image",
                  source: {
                    type: "base64",
                    media_type: mimeType,
                    data: imageBase64,
                  },
                },
                {
                  type: "text",
                  text: "Analyse this person's skin and provide personalised product recommendations.",
                },
              ],
            },
          ],
        }),
      });
      const data = await res.json();
      const text = data.content?.find((block) => block.type === "text")?.text || "";
      const parsed = JSON.parse(text.replace(/```json|```/g, "").trim());
      setResult(parsed);
    } catch (e) {
      setError(e);
      setResult({
        skinType: "Combination",
        skinTone: "Medium",
        concerns: ["oiliness", "dark spots", "pores", "dullness"],
        analysis:
          "Your skin shows a classic combination profile with an oilier T-zone and drier cheeks. There is natural warmth to your tone with some areas that would benefit from brightening. Your pores are more visible around the nose area, and a consistent routine will make a big difference.",
        morningRoutine: ["Gentle Cleanser", "Niacinamide Serum", "Lightweight Moisturiser", "SPF 50"],
        eveningRoutine: ["Oil-Based Cleanser", "Vitamin C Serum", "Retinol Treatment", "Night Cream"],
        productIds: [8, 10, 4, 15, 7, 11],
      });
    } finally {
      setLoading(false);
    }
  };

  const recProducts = result ? products.filter((p) => result.productIds?.includes(p.id)) : [];

  return (
    <div
      style={{
        background: "#fff",
        borderRadius: 24,
        border: "1px solid var(--border)",
        overflow: "hidden",
        boxShadow: "var(--shadow-md)",
      }}
    >
      <div style={{ background: "linear-gradient(135deg,#1E1A16 0%,#3D3028 100%)", padding: "36px 40px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
          <span style={{ fontSize: 24 }}>AI</span>
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: 2,
              textTransform: "uppercase",
              color: "#C4714A",
            }}
          >
            AI-Powered
          </span>
        </div>
        <h2
          style={{
            fontFamily: "'Libre Baskerville',serif",
            fontSize: 28,
            fontWeight: 400,
            color: "#fff",
            marginBottom: 8,
          }}
        >
          Your Personal Skin Analyser
        </h2>
        <p style={{ fontSize: 13, color: "rgba(255,255,255,.5)", fontWeight: 300, lineHeight: 1.7 }}>
          Upload a clear, front-facing photo in good lighting. Our AI reads your skin type, concerns,
          and tone and then matches products from 8 top brands just for you.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 0 }}>
        <div style={{ padding: "32px 36px", borderRight: "1px solid var(--border)" }}>
          <p
            style={{
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: 1.5,
              textTransform: "uppercase",
              color: "var(--muted)",
              marginBottom: 16,
            }}
          >
            Step 1 - Upload Your Photo
          </p>
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              processFile(e.dataTransfer.files[0]);
            }}
            onClick={() => !image && fileRef.current.click()}
            style={{
              border: `2px dashed ${dragging ? "var(--terracotta)" : image ? "var(--forest)" : "var(--sand)"}`,
              borderRadius: 16,
              overflow: "hidden",
              background: dragging ? "#FDF5EE" : image ? "#EFF5EE" : "#FAFAF6",
              minHeight: 220,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: image ? "default" : "pointer",
              transition: "all .25s",
              position: "relative",
            }}
          >
            {image ? (
              <img src={image} alt="preview" style={{ width: "100%", height: 220, objectFit: "cover", display: "block" }} />
            ) : (
              <div style={{ textAlign: "center", padding: 24 }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>{dragging ? "Drop" : "Photo"}</div>
                <p style={{ fontSize: 14, fontWeight: 600, color: "var(--ink)", marginBottom: 4 }}>
                  {dragging ? "Drop it here!" : "Drop your photo here"}
                </p>
                <p style={{ fontSize: 12, color: "var(--light-text)" }}>or click to browse</p>
              </div>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*" onChange={(e) => processFile(e.target.files[0])} style={{ display: "none" }} />

          <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
            <button
              onClick={() => fileRef.current.click()}
              style={{
                flex: 1,
                background: "var(--warm)",
                color: "var(--ink)",
                border: "1px solid var(--sand)",
                borderRadius: 10,
                padding: "10px",
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
                fontFamily: "'Nunito',sans-serif",
                letterSpacing: 0.3,
              }}
            >
              {image ? "Change Photo" : "Browse"}
            </button>
            {image && (
              <button
                onClick={analyze}
                disabled={loading}
                style={{
                  flex: 2,
                  background: loading ? "#C0B4AD" : "var(--terracotta)",
                  color: "#fff",
                  border: "none",
                  borderRadius: 10,
                  padding: "10px 18px",
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: loading ? "not-allowed" : "pointer",
                  fontFamily: "'Nunito',sans-serif",
                  letterSpacing: 0.5,
                  transition: "background .2s",
                }}
              >
                {loading ? "Analysing..." : "Analyse My Skin"}
              </button>
            )}
          </div>

          {loading && (
            <div style={{ marginTop: 20, textAlign: "center" }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  border: "3px solid var(--terra-light)",
                  borderTopColor: "var(--terracotta)",
                  borderRadius: "50%",
                  animation: "spin 1s linear infinite",
                  margin: "0 auto 10px",
                }}
              />
              <p style={{ fontSize: 12, color: "var(--muted)", fontStyle: "italic" }}>Reading your skin's signals...</p>
            </div>
          )}

          <div style={{ marginTop: 20, background: "var(--warm)", borderRadius: 12, padding: "14px 16px" }}>
            <p
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: "var(--terracotta)",
                letterSpacing: 1,
                textTransform: "uppercase",
                marginBottom: 8,
              }}
            >
              Tips for best results
            </p>
            {["Natural daylight, no flash", "No makeup or filters", "Front-facing, chin to forehead", "Photo taken within last year"].map((tip) => (
              <div key={tip} style={{ display: "flex", gap: 6, alignItems: "center", marginBottom: 4 }}>
                <span style={{ color: "var(--forest)", fontSize: 11 }}>OK</span>
                <span style={{ fontSize: 11, color: "var(--muted)" }}>{tip}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ padding: "32px 36px" }}>
          {!result && !loading && (
            <div
              style={{
                height: "100%",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                gap: 12,
              }}
            >
              <div style={{ fontSize: 56, opacity: 0.25 }}>Skin</div>
              <p style={{ fontSize: 13, color: "var(--light-text)", lineHeight: 1.7, maxWidth: 220 }}>
                Upload your photo and we will analyse your skin type, tone, and concerns and then handpick the best products for you.
              </p>
            </div>
          )}
          {result && (
            <div style={{ animation: "fadeUp .4s ease" }}>
              {error && (
                <p style={{ fontSize: 12, color: "var(--terracotta)", marginBottom: 12 }}>
                  Live analysis failed, so a demo result is being shown.
                </p>
              )}
              <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
                <div style={{ flex: 1, background: "var(--terra-light)", borderRadius: 12, padding: "12px 14px", textAlign: "center" }}>
                  <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: 1, color: "var(--terra-dark)", textTransform: "uppercase", marginBottom: 3 }}>
                    Skin Type
                  </p>
                  <p style={{ fontSize: 16, fontWeight: 700, color: "var(--terra-dark)" }}>{result.skinType}</p>
                </div>
                <div style={{ flex: 1, background: "var(--forest-light)", borderRadius: 12, padding: "12px 14px", textAlign: "center" }}>
                  <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: 1, color: "var(--forest)", textTransform: "uppercase", marginBottom: 3 }}>
                    Skin Tone
                  </p>
                  <p style={{ fontSize: 16, fontWeight: 700, color: "var(--forest)" }}>{result.skinTone}</p>
                </div>
              </div>
              <div style={{ marginBottom: 14 }}>
                <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: 1.2, textTransform: "uppercase", color: "var(--muted)", marginBottom: 8 }}>
                  Key Concerns
                </p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {result.concerns?.map((concern) => (
                    <span
                      key={concern}
                      style={{
                        background: "var(--warm)",
                        border: "1px solid var(--sand)",
                        borderRadius: 20,
                        padding: "3px 10px",
                        fontSize: 11,
                        fontWeight: 500,
                        color: "var(--ink)",
                        textTransform: "capitalize",
                      }}
                    >
                      {concern}
                    </span>
                  ))}
                </div>
              </div>
              <div style={{ background: "var(--warm)", borderRadius: 12, padding: "14px 16px", marginBottom: 16 }}>
                <p style={{ fontSize: 12, color: "var(--muted)", lineHeight: 1.75, fontWeight: 300, fontStyle: "italic" }}>{result.analysis}</p>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
                {[["Morning", "morningRoutine"], ["Evening", "eveningRoutine"]].map(([label, key]) => (
                  <div key={key} style={{ background: "#fff", border: "1px solid var(--border)", borderRadius: 12, padding: "12px 14px" }}>
                    <p style={{ fontSize: 11, fontWeight: 700, color: "var(--ink)", marginBottom: 8 }}>{label}</p>
                    {result[key]?.map((step, index) => (
                      <div key={index} style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 5 }}>
                        <span
                          style={{
                            width: 16,
                            height: 16,
                            borderRadius: "50%",
                            background: "var(--terra-light)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: 8,
                            fontWeight: 700,
                            color: "var(--terra-dark)",
                            flexShrink: 0,
                          }}
                        >
                          {index + 1}
                        </span>
                        <span style={{ fontSize: 11, color: "var(--muted)" }}>{step}</span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
              <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: 1.2, textTransform: "uppercase", color: "var(--muted)", marginBottom: 10 }}>
                Handpicked for you ({recProducts.length} products)
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 280, overflowY: "auto" }}>
                {recProducts.map((product) => (
                  <div
                    key={product.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      background: "var(--warm)",
                      borderRadius: 12,
                      padding: "10px 12px",
                      border: "1px solid var(--sand)",
                    }}
                  >
                    <span style={{ fontSize: 22, width: 32, textAlign: "center" }}>{product.icon}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", gap: 6, alignItems: "center", marginBottom: 2 }}>
                        <BrandBadge brand={getBrandInfo(product.brand)} />
                      </div>
                      <p style={{ fontSize: 12, fontWeight: 600, color: "var(--ink)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {product.name}
                      </p>
                    </div>
                    <div style={{ textAlign: "right", flexShrink: 0 }}>
                      <p style={{ fontSize: 12, fontWeight: 700, color: "var(--terracotta)", marginBottom: 4 }}>{fmt(product.price)}</p>
                      <button
                        onClick={() => onAddToCart(product.id)}
                        style={{
                          background: "var(--ink)",
                          color: "#fff",
                          border: "none",
                          borderRadius: 8,
                          padding: "4px 12px",
                          fontSize: 10,
                          fontWeight: 700,
                          cursor: "pointer",
                          fontFamily: "'Nunito',sans-serif",
                          letterSpacing: 0.3,
                        }}
                      >
                        Add
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
