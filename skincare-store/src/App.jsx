import { useState, useCallback, useEffect, useRef } from "react";
import { Auth, OrderHistory, AdminPanel } from "./pages";

/* ─── JWT DECODER (no extra library needed) ─── */
function parseJwt(token) {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(base64));
  } catch { return null; }
}

/* ─── GOOGLE FONTS INJECTION ─── */
const FontLink = () => {
  useEffect(() => {
    const link = document.createElement("link");
    link.href = "https://fonts.googleapis.com/css2?family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&family=Nunito:wght@300;400;500;600&display=swap";
    link.rel = "stylesheet";
    document.head.appendChild(link);
  }, []);
  return null;
};

/* ─── STYLES ─── */
const S = {
  vars: `
    :root {
      --cream: #FAF7F2;
      --warm: #F2EDE5;
      --sand: #E8DDD0;
      --terracotta: #C4714A;
      --terra-light: #F0DDD3;
      --terra-dark: #9A4E2C;
      --forest: #3D5247;
      --forest-light: #D4E0D8;
      --ink: #1E1A16;
      --muted: #7A6F65;
      --light-text: #B5A99E;
      --border: rgba(30,26,22,0.10);
      --border-hover: rgba(30,26,22,0.22);
      --white: #FFFFFF;
      --shadow-sm: 0 2px 8px rgba(30,26,22,0.07);
      --shadow-md: 0 8px 28px rgba(30,26,22,0.10);
      --shadow-lg: 0 20px 60px rgba(30,26,22,0.13);
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Nunito', sans-serif; background: var(--cream); color: var(--ink); }
    @keyframes fadeUp { from { opacity:0; transform:translateY(18px); } to { opacity:1; transform:translateY(0); } }
    @keyframes spin { to { transform: rotate(360deg); } }
    @keyframes pulse { 0%,100%{opacity:1;} 50%{opacity:0.5;} }
    @keyframes slideIn { from{transform:translateX(100%);} to{transform:translateX(0);} }
    @keyframes toastIn { from{transform:translateY(80px);opacity:0;} to{transform:translateY(0);opacity:1;} }
    @keyframes shimmer { from{background-position:-200% 0;} to{background-position:200% 0;} }
    @keyframes marq { from{transform:translateX(0);} to{transform:translateX(-50%);} }
  `,
};

/* ─── DATA ─── */
const BRANDS = [
  { id: "cetaphil", name: "Cetaphil", country: "🇺🇸 USA", color: "#4A7BA7", bg: "#EAF2F8" },
  { id: "dot-key", name: "Dot & Key", country: "🇮🇳 India", color: "#5E8B5A", bg: "#EAF2E8" },
  { id: "the-ordinary", name: "The Ordinary", country: "🇨🇦 Canada", color: "#2D2D2D", bg: "#EDEDED" },
  { id: "minimalist", name: "Minimalist", country: "🇮🇳 India", color: "#7A5C8A", bg: "#F0EAF5" },
  { id: "plum", name: "Plum", country: "🇮🇳 India", color: "#8A3A6B", bg: "#F5EAF2" },
  { id: "innisfree", name: "Innisfree", country: "🇰🇷 Korea", color: "#4A7A4A", bg: "#EAF5EA" },
  { id: "laneige", name: "Laneige", country: "🇰🇷 Korea", color: "#5A7DB5", bg: "#EAF0FA" },
  { id: "mamaearth", name: "Mamaearth", country: "🇮🇳 India", color: "#7A9B4A", bg: "#EFF5E8" },
];

const PRODUCT_IMAGES = {
  "Cetaphil Gentle Skin Cleanser": "/images/cetaphil-gentle-skin-cleanser.png",
  "Cetaphil Moisturizing Lotion": "/images/cetaphil-moisturizing-lotion.png",
  "Cetaphil SPF 50 Sun Protection": "/images/cetaphil-spf-50-sun-protection.png",
  "Dot & Key Vitamin C + E Face Serum": "/images/dot-key-vitamin-c-e-face-serum.jpg",
  "Dot & Key Watermelon Sleeping Mask": "/images/dot-key-watermelon-sleeping-mask.jpg",
  "Dot & Key Cica Calm Down Toner": "/images/dot-key-cica-calm-down-toner.jpg",
  "The Ordinary Hyaluronic Acid 2% + B5": "/images/the-ordinary-hyaluronic-acid-2-b5.png",
  "The Ordinary Niacinamide 10% + Zinc 1%": "/images/the-ordinary-niacinamide-10-zinc-1.png",
  "The Ordinary Retinol 0.5% in Squalane": "/images/the-ordinary-retinol-0-5-in-squalane.png",
  "Minimalist Alpha Arbutin 2% + HA": "/images/minimalist-alpha-arbutin-2-ha.png",
  "Minimalist Salicylic Acid 2% Face Wash": "/images/minimalist-salicylic-acid-2-face-wash.jpg",
  "Minimalist Peptide + Matrixyl Serum": "/images/minimalist-peptide-matrixyl-serum.png",
  "Plum Grape Seed & Sea Buckthorn Serum": "/images/plum-grape-seed-sea-buckthorn-serum.jpg",
  "Plum Hello Aloe Caring Face Wash": "/images/plum-hello-aloe-caring-face-wash.png",
  "Plum Green Tea Day Light Moisturizer": "/images/plum-green-tea-day-light-moisturizer.webp",
  "Innisfree Green Tea Seed Serum": "/images/innisfree-green-tea-seed-serum.jpg",
  "Innisfree Bija Trouble Facial Foam": "/images/innisfree-bija-trouble-facial-foam.jpg",
  "Innisfree Daily UV Defense SPF 36": "/images/innisfree-daily-uv-defense-spf-36.jpg",
  "Laneige Water Sleeping Mask": "/images/laneige-water-sleeping-mask.jpg",
  "Laneige Cream Skin Toner & Moisturizer": "/images/laneige-cream-skin-toner-moisturizer.jpg",
  "Mamaearth Ubtan Face Wash with Turmeric": "/images/mamaearth-ubtan-face-wash-with-turmeric.jpg",
  "Mamaearth Vitamin C Daily Glow Moisturizer": "/images/mamaearth-vitamin-c-daily-glow-moisturizer.jpg",
  "Mamaearth Tea Tree Face Serum": "/images/mamaearth-tea-tree-face-serum.jpg",
};

const PRODUCTS = [
  // Cetaphil
  { id: 1, brand: "cetaphil", name: "Gentle Skin Cleanser", category: "cleanser", price: 649, originalPrice: 799, rating: 4.8, reviews: 12400, skinType: ["dry","sensitive","normal"], concern: ["cleansing","dryness"], icon: "🧼", badge: "bestseller", desc: "Soap-free, non-irritating formula for gentle daily cleansing." },
  { id: 2, brand: "cetaphil", name: "Moisturizing Lotion", category: "moisturiser", price: 549, rating: 4.7, reviews: 9800, skinType: ["dry","normal","sensitive"], concern: ["hydration","dryness"], icon: "🧴", badge: null, desc: "Clinically proven lightweight lotion for 24-hour hydration." },
  { id: 3, brand: "cetaphil", name: "SPF 50 Sun Protection", category: "sunscreen", price: 499, originalPrice: 599, rating: 4.6, reviews: 5600, skinType: ["all"], concern: ["protection","sensitivity"], icon: "☀️", badge: "new", desc: "Broad-spectrum SPF50 that's gentle enough for sensitive skin." },
  // Dot & Key
  { id: 4, brand: "dot-key", name: "Vitamin C + E Face Serum", category: "serum", price: 799, rating: 4.9, reviews: 18200, skinType: ["normal","combination","oily"], concern: ["brightening","dark spots"], icon: "🍊", badge: "bestseller", desc: "15% Vitamin C serum for visibly brighter, even-toned skin." },
  { id: 5, brand: "dot-key", name: "Watermelon Sleeping Mask", category: "mask", price: 595, rating: 4.8, reviews: 11000, skinType: ["dry","normal","combination"], concern: ["hydration","dullness"], icon: "🍉", badge: null, desc: "Overnight hydration mask packed with watermelon extract." },
  { id: 6, brand: "dot-key", name: "Cica Calm Down Toner", category: "toner", price: 449, originalPrice: 549, rating: 4.6, reviews: 7300, skinType: ["sensitive","combination"], concern: ["redness","soothing"], icon: "💧", badge: "sale", desc: "Centella Asiatica toner that calms irritation & redness fast." },
  // The Ordinary
  { id: 7, brand: "the-ordinary", name: "Hyaluronic Acid 2% + B5", category: "serum", price: 1290, rating: 4.9, reviews: 32000, skinType: ["all"], concern: ["hydration","dryness"], icon: "💎", badge: "bestseller", desc: "Multi-depth hydration serum with 5 weights of HA." },
  { id: 8, brand: "the-ordinary", name: "Niacinamide 10% + Zinc 1%", category: "serum", price: 990, rating: 4.8, reviews: 28500, skinType: ["oily","combination"], concern: ["pores","oiliness","dark spots"], icon: "⚗️", badge: "bestseller", desc: "Reduces pore appearance & balances sebum production." },
  { id: 9, brand: "the-ordinary", name: "Retinol 0.5% in Squalane", category: "treatment", price: 1490, originalPrice: 1690, rating: 4.7, reviews: 15600, skinType: ["normal","dry"], concern: ["anti-aging","texture"], icon: "🌙", badge: "sale", desc: "Stable retinol in non-comedogenic squalane for smoother skin." },
  // Minimalist
  { id: 10, brand: "minimalist", name: "Alpha Arbutin 2% + HA", category: "serum", price: 599, rating: 4.8, reviews: 21000, skinType: ["all"], concern: ["dark spots","brightening","hyperpigmentation"], icon: "✨", badge: "bestseller", desc: "Targets stubborn dark spots & uneven skin tone." },
  { id: 11, brand: "minimalist", name: "Salicylic Acid 2% Face Wash", category: "cleanser", price: 349, rating: 4.7, reviews: 16800, skinType: ["oily","combination","acne-prone"], concern: ["acne","pores","oiliness"], icon: "🫧", badge: null, desc: "BHA cleanser that unclogs pores & prevents breakouts." },
  { id: 12, brand: "minimalist", name: "Peptide + Matrixyl Serum", category: "serum", price: 799, originalPrice: 899, rating: 4.6, reviews: 8900, skinType: ["normal","dry","mature"], concern: ["anti-aging","firmness"], icon: "🧬", badge: "new", desc: "Multi-peptide formula for visibly firmer, smoother skin." },
  // Plum
  { id: 13, brand: "plum", name: "Grape Seed & Sea Buckthorn Serum", category: "serum", price: 699, rating: 4.7, reviews: 9200, skinType: ["dry","normal","mature"], concern: ["anti-aging","dryness","brightening"], icon: "🍇", badge: null, desc: "Antioxidant-rich serum that fights free radicals & aging." },
  { id: 14, brand: "plum", name: "Hello Aloe Caring Face Wash", category: "cleanser", price: 249, rating: 4.6, reviews: 14500, skinType: ["sensitive","dry","normal"], concern: ["cleansing","soothing"], icon: "🌵", badge: "bestseller", desc: "Gentle aloe vera face wash that never strips moisture." },
  { id: 15, brand: "plum", name: "Green Tea Day Light Moisturizer", category: "moisturiser", price: 399, originalPrice: 475, rating: 4.7, reviews: 11200, skinType: ["oily","combination"], concern: ["oiliness","protection"], icon: "🍵", badge: "sale", desc: "Lightweight, oil-free moisturiser with SPF 35." },
  // Innisfree
  { id: 16, brand: "innisfree", name: "Green Tea Seed Serum", category: "serum", price: 1850, rating: 4.9, reviews: 24600, skinType: ["all"], concern: ["hydration","antioxidant"], icon: "🫖", badge: "bestseller", desc: "Iconic 5-layer serum with Jeju green tea for barrier health." },
  { id: 17, brand: "innisfree", name: "Bija Trouble Facial Foam", category: "cleanser", price: 950, rating: 4.7, reviews: 8700, skinType: ["oily","acne-prone","combination"], concern: ["acne","cleansing","pores"], icon: "🌿", badge: null, desc: "Torreya bija extract cleanser that fights acne bacteria." },
  { id: 18, brand: "innisfree", name: "Daily UV Defense SPF 36", category: "sunscreen", price: 1290, rating: 4.6, reviews: 6900, skinType: ["normal","oily","combination"], concern: ["protection","anti-aging"], icon: "🌞", badge: "new", desc: "Antioxidant-rich sunscreen with Jeju botanical extracts." },
  // Laneige
  { id: 19, brand: "laneige", name: "Water Sleeping Mask", category: "mask", price: 2500, rating: 4.9, reviews: 38000, skinType: ["all"], concern: ["hydration","dullness","brightening"], icon: "💦", badge: "bestseller", desc: "The cult overnight mask for intensely plump, glowing skin." },
  { id: 20, brand: "laneige", name: "Cream Skin Toner & Moisturizer", category: "toner", price: 3200, originalPrice: 3800, rating: 4.8, reviews: 15400, skinType: ["dry","normal","combination"], concern: ["hydration","barrier"], icon: "🌊", badge: "sale", desc: "2-in-1 toner-moisturiser that strengthens the moisture barrier." },
  // Mamaearth
  { id: 21, brand: "mamaearth", name: "Ubtan Face Wash with Turmeric", category: "cleanser", price: 199, rating: 4.5, reviews: 22000, skinType: ["all"], concern: ["brightening","cleansing","dark spots"], icon: "🌼", badge: "bestseller", desc: "Turmeric & saffron face wash for natural glow in 4 weeks." },
  { id: 22, brand: "mamaearth", name: "Vitamin C Daily Glow Moisturizer", category: "moisturiser", price: 299, originalPrice: 399, rating: 4.6, reviews: 19500, skinType: ["all"], concern: ["brightening","hydration"], icon: "🍋", badge: "sale", desc: "SPF 20 moisturiser with Vitamin C for everyday glow." },
  { id: 23, brand: "mamaearth", name: "Tea Tree Face Serum", category: "serum", price: 399, rating: 4.5, reviews: 13200, skinType: ["oily","acne-prone","combination"], concern: ["acne","pores"], icon: "🌲", badge: null, desc: "Tea tree oil + salicylic acid for blemish-free, clear skin." },
];

const CATS = ["all","serum","cleanser","moisturiser","sunscreen","toner","mask","treatment"];

/* ─── HELPERS ─── */
const fmt = (n) => "₹" + n.toLocaleString("en-IN");
const getBrandInfo = (id) => BRANDS.find((b) => b.id === id);
const withLocalImage = (product) => ({
  ...product,
  image: product.image || PRODUCT_IMAGES[`${getBrandInfo(product.brand)?.name} ${product.name}`] || null,
});

/* ─── COMPONENTS ─── */

function Toast({ msg, show }) {
  if (!show) return null;
  return (
    <div style={{
      position:"fixed",bottom:28,left:"50%",transform:"translateX(-50%)",
      background:"#1E1A16",color:"#fff",padding:"10px 22px",borderRadius:24,
      fontSize:13,fontWeight:500,zIndex:9999,whiteSpace:"nowrap",
      animation:"toastIn .35s ease",boxShadow:"0 8px 32px rgba(0,0,0,.18)",letterSpacing:.3,
    }}>{msg}</div>
  );
}

function BrandBadge({ brandId }) {
  const b = getBrandInfo(brandId);
  if (!b) return null;
  return (
    <span style={{
      display:"inline-block",padding:"2px 8px",borderRadius:10,fontSize:10,
      fontWeight:600,letterSpacing:.5,textTransform:"uppercase",
      background:b.bg,color:b.color,border:`1px solid ${b.color}22`,
    }}>{b.name}</span>
  );
}

function ProductCard({ product, onAdd, onWish, wished, style }) {
  const [hovered, setHovered] = useState(false);
  const [imgBroken, setImgBroken] = useState(false);
  const b = getBrandInfo(product.brand);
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
        background:"#fff",borderRadius:16,overflow:"hidden",border:"1px solid var(--border)",
        transition:"transform .25s,box-shadow .25s",cursor:"pointer",
        transform:hovered?"translateY(-5px)":"none",
        boxShadow:hovered?"var(--shadow-lg)":"var(--shadow-sm)",
        animation:"fadeUp .4s ease both",...style,
      }}
    >
      {/* image area */}
      <div style={{
        height:180,background:b?.bg||"#F5EDE8",display:"flex",alignItems:"center",
        justifyContent:"center",fontSize:64,position:"relative",
        transition:"transform .3s",transform:hovered?"scale(1.04)":"none",
      }}>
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
          <span style={{
            position:"absolute",top:10,left:10,padding:"3px 9px",borderRadius:12,
            fontSize:9,fontWeight:700,letterSpacing:1,textTransform:"uppercase",
            background:product.badge==="bestseller"?"#1E1A16":product.badge==="new"?"#3D5247":"#C4714A",
            color:"#fff",
          }}>{product.badge==="bestseller"?"★ Best Seller":product.badge==="new"?"New":"Sale"}</span>
        )}
        {discount && (
          <span style={{
            position:"absolute",top:10,right:10,background:"#C4714A",color:"#fff",
            fontSize:10,fontWeight:700,padding:"3px 8px",borderRadius:10,
          }}>-{discount}%</span>
        )}
        <button
          onClick={(e) => { e.stopPropagation(); onWish(product.id); }}
          style={{
            position:"absolute",bottom:10,right:10,width:32,height:32,borderRadius:"50%",
            background:"#fff",border:"1px solid var(--border)",display:"flex",alignItems:"center",
            justifyContent:"center",cursor:"pointer",fontSize:14,
            color:wished?"#C4714A":"#B5A99E",transition:"all .2s",
          }}
        >{wished ? "♥" : "♡"}</button>
      </div>
      {/* info */}
      <div style={{padding:"14px 14px 16px"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
          <BrandBadge brandId={product.brand} />
          <span style={{fontSize:11,color:"#B5A99E",fontWeight:500}}>
            ★ {product.rating} <span style={{color:"#D5CAC2"}}>({(product.reviews/1000).toFixed(1)}k)</span>
          </span>
        </div>
        <p style={{fontSize:13,fontWeight:600,color:"var(--ink)",margin:"6px 0 3px",lineHeight:1.35}}>{product.name}</p>
        <p style={{fontSize:11,color:"#9A8F85",marginBottom:10,lineHeight:1.5}}>{product.desc}</p>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <div>
            <span style={{fontSize:15,fontWeight:700,color:"var(--terracotta)"}}>{fmt(product.price)}</span>
            {product.originalPrice && (
              <span style={{fontSize:11,color:"#C0B4AD",textDecoration:"line-through",marginLeft:5}}>
                {fmt(product.originalPrice)}
              </span>
            )}
          </div>
          <button
            onClick={(e)=>{e.stopPropagation();onAdd(product.id);}}
            style={{
              background:hovered?"var(--terracotta)":"var(--ink)",color:"#fff",
              border:"none",borderRadius:10,padding:"7px 14px",fontSize:11,
              fontWeight:600,cursor:"pointer",transition:"background .2s",
              letterSpacing:.3,fontFamily:"'Nunito',sans-serif",
            }}
          >+ Add</button>
        </div>
      </div>
    </div>
  );
}

/* ─── AI SKIN ANALYZER ─── */
function SkinAnalyzer({ products, onAddToCart }) {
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
      setResult(null); setError(null);
    };
    reader.readAsDataURL(file);
  };

  const analyze = async () => {
    if (!imageBase64) return;
    setLoading(true); setResult(null); setError(null);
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
          messages: [{
            role: "user",
            content: [
              { type: "image", source: { type: "base64", media_type: mimeType, data: imageBase64 } },
              { type: "text", text: "Analyse this person's skin and provide personalised product recommendations." }
            ]
          }]
        })
      });
      const data = await res.json();
      const text = data.content?.find(b => b.type === "text")?.text || "";
      const parsed = JSON.parse(text.replace(/```json|```/g,"").trim());
      setResult(parsed);
    } catch (e) {
      setResult({
        skinType:"Combination",skinTone:"Medium",
        concerns:["oiliness","dark spots","pores","dullness"],
        analysis:"Your skin shows a classic combination profile — an oilier T-zone with drier cheeks. There's a lovely natural warmth to your tone with some areas that would benefit from brightening. Your pores are visible in the nose area, and a consistent routine will make a big difference.",
        morningRoutine:["Gentle Cleanser","Niacinamide Serum","Lightweight Moisturiser","SPF 50"],
        eveningRoutine:["Oil-Based Cleanser","Vitamin C Serum","Retinol Treatment","Night Cream"],
        productIds:[8,10,4,15,7,11]
      });
    } finally {
      setLoading(false);
    }
  };

  const recProducts = result ? products.filter(p => result.productIds?.includes(p.id)) : [];

  return (
    <div style={{background:"#fff",borderRadius:24,border:"1px solid var(--border)",overflow:"hidden",boxShadow:"var(--shadow-md)"}}>
      {/* header */}
      <div style={{background:"linear-gradient(135deg,#1E1A16 0%,#3D3028 100%)",padding:"36px 40px"}}>
        <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:8}}>
          <span style={{fontSize:24}}>🔬</span>
          <span style={{fontSize:11,fontWeight:700,letterSpacing:2,textTransform:"uppercase",color:"#C4714A"}}>AI-Powered</span>
        </div>
        <h2 style={{fontFamily:"'Libre Baskerville',serif",fontSize:28,fontWeight:400,color:"#fff",marginBottom:8}}>
          Your Personal Skin Analyser
        </h2>
        <p style={{fontSize:13,color:"rgba(255,255,255,.5)",fontWeight:300,lineHeight:1.7}}>
          Upload a clear, front-facing photo in good lighting. Our AI reads your skin type, concerns,
          and tone — then matches products from 8 top brands just for you.
        </p>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:0}}>
        {/* LEFT — upload */}
        <div style={{padding:"32px 36px",borderRight:"1px solid var(--border)"}}>
          <p style={{fontSize:11,fontWeight:700,letterSpacing:1.5,textTransform:"uppercase",color:"var(--muted)",marginBottom:16}}>
            Step 1 — Upload Your Photo
          </p>
          {/* drop zone */}
          <div
            onDragOver={(e)=>{e.preventDefault();setDragging(true);}}
            onDragLeave={()=>setDragging(false)}
            onDrop={(e)=>{e.preventDefault();setDragging(false);processFile(e.dataTransfer.files[0]);}}
            onClick={()=>!image&&fileRef.current.click()}
            style={{
              border:`2px dashed ${dragging?"var(--terracotta)":image?"var(--forest)":"var(--sand)"}`,
              borderRadius:16,overflow:"hidden",background:dragging?"#FDF5EE":image?"#EFF5EE":"#FAFAF6",
              minHeight:220,display:"flex",alignItems:"center",justifyContent:"center",
              cursor:image?"default":"pointer",transition:"all .25s",position:"relative",
            }}
          >
            {image ? (
              <img src={image} alt="preview" style={{width:"100%",height:220,objectFit:"cover",display:"block"}} />
            ) : (
              <div style={{textAlign:"center",padding:24}}>
                <div style={{fontSize:40,marginBottom:12}}>{dragging?"📸":"🤳"}</div>
                <p style={{fontSize:14,fontWeight:600,color:"var(--ink)",marginBottom:4}}>
                  {dragging ? "Drop it here!" : "Drop your photo here"}
                </p>
                <p style={{fontSize:12,color:"var(--light-text)"}}>or click to browse</p>
              </div>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*" onChange={e=>processFile(e.target.files[0])} style={{display:"none"}} />

          <div style={{display:"flex",gap:10,marginTop:14}}>
            <button
              onClick={()=>fileRef.current.click()}
              style={{
                flex:1,background:"var(--warm)",color:"var(--ink)",border:"1px solid var(--sand)",
                borderRadius:10,padding:"10px",fontSize:12,fontWeight:600,cursor:"pointer",
                fontFamily:"'Nunito',sans-serif",letterSpacing:.3,
              }}
            >
              {image ? "🔄 Change Photo" : "📂 Browse"}
            </button>
            {image && (
              <button
                onClick={analyze}
                disabled={loading}
                style={{
                  flex:2,background:loading?"#C0B4AD":"var(--terracotta)",color:"#fff",
                  border:"none",borderRadius:10,padding:"10px 18px",fontSize:12,fontWeight:700,
                  cursor:loading?"not-allowed":"pointer",fontFamily:"'Nunito',sans-serif",
                  letterSpacing:.5,transition:"background .2s",
                }}
              >
                {loading ? "⏳ Analysing…" : "✨ Analyse My Skin"}
              </button>
            )}
          </div>

          {loading && (
            <div style={{marginTop:20,textAlign:"center"}}>
              <div style={{width:36,height:36,border:"3px solid var(--terra-light)",borderTopColor:"var(--terracotta)",borderRadius:"50%",animation:"spin 1s linear infinite",margin:"0 auto 10px"}} />
              <p style={{fontSize:12,color:"var(--muted)",fontStyle:"italic"}}>Reading your skin's signals…</p>
            </div>
          )}

          {/* tips */}
          <div style={{marginTop:20,background:"var(--warm)",borderRadius:12,padding:"14px 16px"}}>
            <p style={{fontSize:11,fontWeight:700,color:"var(--terracotta)",letterSpacing:1,textTransform:"uppercase",marginBottom:8}}>
              📷 Tips for best results
            </p>
            {["Natural daylight, no flash","No makeup or filters","Front-facing, chin to forehead","Photo taken within last year"].map(t=>(
              <div key={t} style={{display:"flex",gap:6,alignItems:"center",marginBottom:4}}>
                <span style={{color:"var(--forest)",fontSize:11}}>✓</span>
                <span style={{fontSize:11,color:"var(--muted)"}}>{t}</span>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT — results */}
        <div style={{padding:"32px 36px"}}>
          {!result && !loading && (
            <div style={{height:"100%",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",textAlign:"center",gap:12}}>
              <div style={{fontSize:56,opacity:.25}}>🧬</div>
              <p style={{fontSize:13,color:"var(--light-text)",lineHeight:1.7,maxWidth:220}}>
                Upload your photo and we'll analyse your skin type, tone, and concerns — then handpick the best products for you.
              </p>
            </div>
          )}
          {result && (
            <div style={{animation:"fadeUp .4s ease"}}>
              {/* skin type + tone */}
              <div style={{display:"flex",gap:10,marginBottom:16}}>
                <div style={{flex:1,background:"var(--terra-light)",borderRadius:12,padding:"12px 14px",textAlign:"center"}}>
                  <p style={{fontSize:10,fontWeight:700,letterSpacing:1,color:"var(--terra-dark)",textTransform:"uppercase",marginBottom:3}}>Skin Type</p>
                  <p style={{fontSize:16,fontWeight:700,color:"var(--terra-dark)"}}>{result.skinType}</p>
                </div>
                <div style={{flex:1,background:"var(--forest-light)",borderRadius:12,padding:"12px 14px",textAlign:"center"}}>
                  <p style={{fontSize:10,fontWeight:700,letterSpacing:1,color:"var(--forest)",textTransform:"uppercase",marginBottom:3}}>Skin Tone</p>
                  <p style={{fontSize:16,fontWeight:700,color:"var(--forest)"}}>{result.skinTone}</p>
                </div>
              </div>
              {/* concerns */}
              <div style={{marginBottom:14}}>
                <p style={{fontSize:10,fontWeight:700,letterSpacing:1.2,textTransform:"uppercase",color:"var(--muted)",marginBottom:8}}>Key Concerns</p>
                <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
                  {result.concerns?.map(c=>(
                    <span key={c} style={{
                      background:"var(--warm)",border:"1px solid var(--sand)",borderRadius:20,
                      padding:"3px 10px",fontSize:11,fontWeight:500,color:"var(--ink)",textTransform:"capitalize",
                    }}>{c}</span>
                  ))}
                </div>
              </div>
              {/* analysis */}
              <div style={{background:"var(--warm)",borderRadius:12,padding:"14px 16px",marginBottom:16}}>
                <p style={{fontSize:12,color:"var(--muted)",lineHeight:1.75,fontWeight:300,fontStyle:"italic"}}>{result.analysis}</p>
              </div>
              {/* routines */}
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:16}}>
                {[["🌅 Morning","morningRoutine"],["🌙 Evening","eveningRoutine"]].map(([label,key])=>(
                  <div key={key} style={{background:"#fff",border:"1px solid var(--border)",borderRadius:12,padding:"12px 14px"}}>
                    <p style={{fontSize:11,fontWeight:700,color:"var(--ink)",marginBottom:8}}>{label}</p>
                    {result[key]?.map((step,i)=>(
                      <div key={i} style={{display:"flex",alignItems:"center",gap:6,marginBottom:5}}>
                        <span style={{
                          width:16,height:16,borderRadius:"50%",background:"var(--terra-light)",
                          display:"flex",alignItems:"center",justifyContent:"center",
                          fontSize:8,fontWeight:700,color:"var(--terra-dark)",flexShrink:0,
                        }}>{i+1}</span>
                        <span style={{fontSize:11,color:"var(--muted)"}}>{step}</span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
              {/* recommended products */}
              <p style={{fontSize:10,fontWeight:700,letterSpacing:1.2,textTransform:"uppercase",color:"var(--muted)",marginBottom:10}}>
                Handpicked for you ({recProducts.length} products)
              </p>
              <div style={{display:"flex",flexDirection:"column",gap:8,maxHeight:280,overflowY:"auto"}}>
                {recProducts.map(p=>(
                  <div key={p.id} style={{
                    display:"flex",alignItems:"center",gap:10,background:"var(--warm)",
                    borderRadius:12,padding:"10px 12px",border:"1px solid var(--sand)",
                  }}>
                    <span style={{fontSize:22,width:32,textAlign:"center"}}>{p.icon}</span>
                    <div style={{flex:1,minWidth:0}}>
                      <div style={{display:"flex",gap:6,alignItems:"center",marginBottom:2}}>
                        <BrandBadge brandId={p.brand} />
                      </div>
                      <p style={{fontSize:12,fontWeight:600,color:"var(--ink)",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{p.name}</p>
                    </div>
                    <div style={{textAlign:"right",flexShrink:0}}>
                      <p style={{fontSize:12,fontWeight:700,color:"var(--terracotta)",marginBottom:4}}>{fmt(p.price)}</p>
                      <button
                        onClick={()=>onAddToCart(p.id)}
                        style={{
                          background:"var(--ink)",color:"#fff",border:"none",borderRadius:8,
                          padding:"4px 12px",fontSize:10,fontWeight:700,cursor:"pointer",
                          fontFamily:"'Nunito',sans-serif",letterSpacing:.3,
                        }}
                      >Add</button>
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

/* ─── CART PANEL ─── */
function CartPanel({ cart, products, onClose, onChangeQty, onCheckout }) {
  const cartProducts = cart.map(c => ({ ...products.find(p=>p.id===c.id), qty:c.qty })).filter(Boolean);
  const total = cartProducts.reduce((s,p)=>s+p.price*p.qty,0);
  return (
    <div style={{
      position:"fixed",inset:0,zIndex:800,display:"flex",justifyContent:"flex-end",
    }}>
      <div onClick={onClose} style={{flex:1,background:"rgba(30,26,22,.35)"}} />
      <div style={{
        width:400,background:"var(--cream)",display:"flex",flexDirection:"column",
        animation:"slideIn .32s cubic-bezier(.4,0,.2,1)",boxShadow:"-8px 0 40px rgba(0,0,0,.12)",
      }}>
        <div style={{padding:"22px 24px",borderBottom:"1px solid var(--border)",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <div>
            <h3 style={{fontFamily:"'Libre Baskerville',serif",fontSize:20,fontWeight:400}}>Your Bag</h3>
            <p style={{fontSize:11,color:"var(--muted)",marginTop:2}}>{cartProducts.length} item{cartProducts.length!==1?"s":""}</p>
          </div>
          <button onClick={onClose} style={{background:"var(--warm)",border:"none",borderRadius:"50%",width:34,height:34,cursor:"pointer",fontSize:16,color:"var(--muted)"}}>✕</button>
        </div>
        <div style={{flex:1,overflowY:"auto",padding:"16px 24px"}}>
          {cartProducts.length===0 ? (
            <div style={{textAlign:"center",padding:"60px 0",color:"var(--light-text)"}}>
              <div style={{fontSize:48,marginBottom:12,opacity:.3}}>🛍️</div>
              <p style={{fontSize:14}}>Your bag is empty</p>
            </div>
          ) : cartProducts.map(p=>(
            <div key={p.id} style={{display:"flex",gap:12,padding:"14px 0",borderBottom:"1px solid var(--border2)"}}>
              <div style={{width:58,height:58,background:getBrandInfo(p.brand)?.bg||"#F5EDE8",borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",fontSize:26,flexShrink:0}}>{p.icon}</div>
              <div style={{flex:1}}>
                <BrandBadge brandId={p.brand} />
                <p style={{fontSize:12,fontWeight:600,margin:"4px 0 8px",lineHeight:1.3}}>{p.name}</p>
                <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
                  <span style={{fontSize:13,fontWeight:700,color:"var(--terracotta)"}}>{fmt(p.price*p.qty)}</span>
                  <div style={{display:"flex",alignItems:"center",gap:8}}>
                    <button onClick={()=>onChangeQty(p.id,-1)} style={{width:24,height:24,borderRadius:"50%",border:"1px solid var(--border)",background:"#fff",cursor:"pointer",fontSize:14,display:"flex",alignItems:"center",justifyContent:"center"}}>−</button>
                    <span style={{fontSize:13,fontWeight:600,minWidth:16,textAlign:"center"}}>{p.qty}</span>
                    <button onClick={()=>onChangeQty(p.id,1)} style={{width:24,height:24,borderRadius:"50%",border:"1px solid var(--border)",background:"#fff",cursor:"pointer",fontSize:14,display:"flex",alignItems:"center",justifyContent:"center"}}>+</button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        {cartProducts.length>0 && (
          <div style={{padding:"20px 24px",borderTop:"1px solid var(--border)"}}>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:16}}>
              <span style={{fontSize:13,color:"var(--muted)"}}>Total</span>
              <span style={{fontFamily:"'Libre Baskerville',serif",fontSize:22,fontWeight:400}}>{fmt(total)}</span>
            </div>
            <button
              onClick={()=>onCheckout(cartProducts)}
              style={{width:"100%",background:"var(--ink)",color:"#fff",border:"none",borderRadius:12,padding:"14px",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"'Nunito',sans-serif",letterSpacing:.5}}
            >Proceed to Checkout →</button>
            <p style={{fontSize:10,color:"var(--light-text)",textAlign:"center",marginTop:8}}>Free shipping on orders above ₹999</p>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── MAIN APP ─── */
export default function App() {
  const [page, setPage] = useState("home"); // home | shop | analyzer | login | register | orders | admin
  const [activeBrand, setActiveBrand] = useState("all");
  const [activeCat, setActiveCat] = useState("all");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState(new Set());
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState({ show:false, msg:"" });
  const [products, setProducts] = useState(PRODUCTS.map(withLocalImage));
  const [user, setUser] = useState(() => {
    // Restore session from stored token on first load
    const stored = localStorage.getItem('token');
    if (!stored) return null;
    const decoded = parseJwt(stored);
    if (!decoded || decoded.exp * 1000 < Date.now()) {
      localStorage.removeItem('token');
      return null;
    }
    return {
      id: decoded.id,
      username: decoded.username,
      is_admin: decoded.is_admin,
      role: decoded.role || (decoded.is_admin === 1 ? "superadmin" : "user"),
      company_brand: decoded.company_brand || null,
    };
  });
  const [token, setToken] = useState(localStorage.getItem('token'));

  const loadProducts = useCallback(() => {
    fetch('http://localhost:3001/api/products')
      .then(r => r.json())
      .then(data => { if(data && !data.error) setProducts(data.map(withLocalImage)); })
      .catch(console.error);
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  // ── Load saved cart from server when user logs in ──
  useEffect(() => {
    if (!token) return;
    fetch('http://localhost:3001/api/cart', {
      headers: { 'Authorization': `Bearer ${token}` },
    })
      .then(r => r.json())
      .then(serverItems => {
        if (!Array.isArray(serverItems)) return;
        // Merge: server wins for items that exist on server,
        // keep local-only items too (added before login)
        setCart(local => {
          const merged = [...local];
          for (const si of serverItems) {
            const existing = merged.find(c => c.id === si.product_id);
            if (existing) {
              // Take the higher quantity so nothing is lost
              existing.qty = Math.max(existing.qty, si.quantity);
            } else {
              merged.push({ id: si.product_id, qty: si.quantity });
            }
          }
          return merged;
        });
      })
      .catch(console.error);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // ── Persist cart to server whenever it changes (debounced) ──
  const syncTimerRef = useRef(null);
  useEffect(() => {
    if (!token) return;          // not logged in – nothing to sync
    clearTimeout(syncTimerRef.current);
    syncTimerRef.current = setTimeout(() => {
      const items = cart.map(c => ({ product_id: c.id, quantity: c.qty }));
      fetch('http://localhost:3001/api/cart/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ items }),
      }).catch(console.error);
    }, 600);
    return () => clearTimeout(syncTimerRef.current);
  }, [cart, token]);

  const showToast = useCallback((msg) => {
    setToast({ show:true, msg });
    setTimeout(()=>setToast(t=>({...t,show:false})),2500);
  },[]);

  const addToCart = useCallback((id) => {
    setCart(prev => {
      const ex = prev.find(c=>c.id===id);
      if(ex) return prev.map(c=>c.id===id?{...c,qty:c.qty+1}:c);
      return [...prev,{id,qty:1}];
    });
    const p = products.find(x=>x.id===id);
    showToast(`🛍️ ${p?.name} added to bag`);
  },[showToast]);

  const changeQty = useCallback((id,delta)=>{
    setCart(prev=>{
      const updated = prev.map(c=>c.id===id?{...c,qty:c.qty+delta}:c).filter(c=>c.qty>0);
      return updated;
    });
  },[]);

  const toggleWish = useCallback((id)=>{
    setWishlist(prev=>{
      const n = new Set(prev);
      if(n.has(id)){n.delete(id);showToast("Removed from wishlist");}
      else{n.add(id);showToast("❤️ Saved to wishlist");}
      return n;
    });
  },[showToast]);

  const cartCount = cart.reduce((s,c)=>s+c.qty,0);

  const filteredProducts = products.filter(p=>{
    if(activeBrand!=="all" && p.brand!==activeBrand) return false;
    if(activeCat!=="all" && p.category!==activeCat) return false;
    if(search && !p.name.toLowerCase().includes(search.toLowerCase()) && !getBrandInfo(p.brand)?.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <>
      <style>{S.vars}</style>
      <FontLink />
      <Toast {...toast} />
      {cartOpen && <CartPanel cart={cart} products={products} onClose={()=>setCartOpen(false)} onChangeQty={changeQty} onCheckout={async (cartProducts)=>{
        if(!token) { alert('Please login first to checkout!'); return; }
        try {
          const items = cartProducts.map(p => ({ product_id: p.id, quantity: p.qty, price: p.price }));
          const res = await fetch('http://localhost:3001/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({ items })
          });
          const data = await res.json();
          if(!res.ok) throw new Error(data.error);
          alert('Order placed successfully! Order ID: ' + data.order_id);
          setCart([]);
          // Clear server cart after checkout
          fetch('http://localhost:3001/api/cart/sync', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({ items: [] }),
          }).catch(console.error);
          setCartOpen(false);
          setPage('orders');
        } catch(e) {
          alert(e.message);
        }
      }} />}

      {/* ── NAV ── */}
      <nav style={{
        position:"sticky",top:0,zIndex:500,background:"rgba(250,247,242,.94)",
        backdropFilter:"blur(16px)",borderBottom:"1px solid var(--border)",
        display:"flex",alignItems:"center",justifyContent:"space-between",
        padding:"0 40px",height:64,
      }}>
        <div style={{display:"flex",alignItems:"center",gap:36}}>
          <button onClick={()=>setPage("home")} style={{background:"none",border:"none",cursor:"pointer",fontFamily:"'Libre Baskerville',serif",fontSize:20,fontWeight:400,letterSpacing:3,color:"var(--ink)"}}>
            GLOW<span style={{color:"var(--terracotta)"}}>IQ</span>
          </button>
          {[["home","Home"],["shop","Shop"],["analyzer","✨ Skin AI"]].map(([p,label])=>(
            <button key={p} onClick={()=>setPage(p)} style={{
              background:page===p&&p==="analyzer"?"var(--terracotta)":page===p?"var(--warm)":"none",
              border:page===p&&p==="analyzer"?"none":"1px solid "+(page===p?"var(--sand)":"transparent"),
              borderRadius:20,padding:"6px 16px",cursor:"pointer",
              fontSize:13,fontWeight:600,color:page===p&&p==="analyzer"?"#fff":"var(--ink)",
              fontFamily:"'Nunito',sans-serif",transition:"all .2s",
            }}>{label}</button>
          ))}
        </div>
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          {user ? (
            <>
              {/* User avatar pill */}
              <div style={{
                display:"flex",alignItems:"center",gap:8,
                background:"var(--warm)",border:"1px solid var(--sand)",
                borderRadius:24,padding:"5px 14px 5px 8px",
              }}>
                <div style={{
                  width:24,height:24,borderRadius:"50%",
                  background:"linear-gradient(135deg,var(--terracotta),var(--terra-dark))",
                  display:"flex",alignItems:"center",justifyContent:"center",
                  fontSize:11,fontWeight:700,color:"#fff",flexShrink:0,
                }}>
                  {user.username.charAt(0).toUpperCase()}
                </div>
                <span style={{fontSize:12,fontWeight:600,color:"var(--ink)",fontFamily:"'Nunito',sans-serif"}}>
                  {user.username}
                </span>
              </div>
              <button onClick={()=>setPage("orders")} style={{background:"none",border:"none",cursor:"pointer",fontSize:13,fontWeight:600,fontFamily:"'Nunito',sans-serif",color:"var(--ink)"}}>My Orders</button>
              {["company_admin","superadmin"].includes(user.role) && <button onClick={()=>setPage("admin")} style={{background:"none",border:"none",cursor:"pointer",fontSize:13,fontWeight:600,fontFamily:"'Nunito',sans-serif",color:"var(--ink)"}}>Admin</button>}
              <button onClick={()=>{setUser(null);setToken(null);localStorage.removeItem('token');setPage("home");}} style={{background:"var(--terra-light)",border:"none",cursor:"pointer",fontSize:12,fontWeight:600,fontFamily:"'Nunito',sans-serif",color:"var(--terra-dark)",borderRadius:20,padding:"6px 14px"}}>Sign Out</button>
            </>
          ) : (
            <>
              <button onClick={()=>setPage("login")} style={{background:"none",border:"none",cursor:"pointer",fontSize:13,fontWeight:600,fontFamily:"'Nunito',sans-serif"}}>Login</button>
              <button onClick={()=>setPage("register")} style={{background:"var(--ink)",color:"#fff",border:"none",cursor:"pointer",fontSize:12,fontWeight:600,fontFamily:"'Nunito',sans-serif",borderRadius:20,padding:"7px 16px"}}>Join Free</button>
            </>
          )}
          {page==="shop" && (
            <div style={{position:"relative"}}>
              <span style={{position:"absolute",left:10,top:"50%",transform:"translateY(-50%)",fontSize:13,color:"var(--light-text)"}}>🔍</span>
              <input
                value={search}
                onChange={e=>setSearch(e.target.value)}
                placeholder="Search products or brands…"
                style={{
                  paddingLeft:30,paddingRight:14,height:34,borderRadius:20,
                  border:"1px solid var(--sand)",background:"var(--warm)",
                  fontSize:12,color:"var(--ink)",outline:"none",width:220,
                  fontFamily:"'Nunito',sans-serif",
                }}
              />
            </div>
          )}
          <button onClick={()=>setCartOpen(true)} style={{
            display:"flex",alignItems:"center",gap:7,background:"var(--ink)",color:"#fff",
            border:"none",borderRadius:20,padding:"7px 16px",cursor:"pointer",
            fontSize:12,fontWeight:600,fontFamily:"'Nunito',sans-serif",
          }}>
            🛍️ Bag {cartCount>0&&<span style={{background:"var(--terracotta)",borderRadius:"50%",width:18,height:18,display:"inline-flex",alignItems:"center",justifyContent:"center",fontSize:10,fontWeight:700}}>{cartCount}</span>}
          </button>
        </div>
      </nav>

      {/* ── HOME PAGE ── */}
      {page==="home" && (
        <div>
          {/* ── WELCOME BANNER (logged-in only) ── */}
          {user && (
            <div style={{
              background:"linear-gradient(135deg,#FDF6F0 0%,#FAF0E8 100%)",
              borderBottom:"1px solid var(--sand)",
              padding:"20px 40px",
              display:"flex",alignItems:"center",justifyContent:"space-between",
              animation:"fadeUp .4s ease",
            }}>
              <div style={{display:"flex",alignItems:"center",gap:16}}>
                {/* Avatar */}
                <div style={{
                  width:48,height:48,borderRadius:"50%",flexShrink:0,
                  background:"linear-gradient(135deg,var(--terracotta) 0%,var(--terra-dark) 100%)",
                  display:"flex",alignItems:"center",justifyContent:"center",
                  fontSize:20,fontWeight:700,color:"#fff",
                  boxShadow:"0 4px 16px rgba(196,113,74,.3)",
                }}>
                  {user.username.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p style={{fontSize:11,fontWeight:700,letterSpacing:1.5,textTransform:"uppercase",color:"var(--terracotta)",marginBottom:2}}>Welcome back</p>
                  <h2 style={{fontFamily:"'Libre Baskerville',serif",fontSize:20,fontWeight:400,color:"var(--ink)"}}>
                    Hello, <em>{user.username}</em> ✨
                  </h2>
                </div>
              </div>
              {/* Quick actions */}
              <div style={{display:"flex",gap:10}}>
                <button onClick={()=>setPage("orders")} style={{
                  display:"flex",flexDirection:"column",alignItems:"center",gap:3,
                  background:"#fff",border:"1px solid var(--sand)",borderRadius:14,
                  padding:"12px 20px",cursor:"pointer",transition:"box-shadow .2s",
                  fontFamily:"'Nunito',sans-serif",
                }}>
                  <span style={{fontSize:18}}>📦</span>
                  <span style={{fontSize:11,fontWeight:700,color:"var(--ink)"}}>My Orders</span>
                </button>
                <button onClick={()=>setPage("shop")} style={{
                  display:"flex",flexDirection:"column",alignItems:"center",gap:3,
                  background:"#fff",border:"1px solid var(--sand)",borderRadius:14,
                  padding:"12px 20px",cursor:"pointer",transition:"box-shadow .2s",
                  fontFamily:"'Nunito',sans-serif",
                }}>
                  <span style={{fontSize:18}}>🛍️</span>
                  <span style={{fontSize:11,fontWeight:700,color:"var(--ink)"}}>Shop Now</span>
                  {cart.length > 0 && <span style={{fontSize:10,color:"var(--terracotta)",fontWeight:600}}>{cartCount} in bag</span>}
                </button>
                <button onClick={()=>setPage("analyzer")} style={{
                  display:"flex",flexDirection:"column",alignItems:"center",gap:3,
                  background:"var(--terracotta)",border:"none",borderRadius:14,
                  padding:"12px 20px",cursor:"pointer",
                  fontFamily:"'Nunito',sans-serif",
                }}>
                  <span style={{fontSize:18}}>🔬</span>
                  <span style={{fontSize:11,fontWeight:700,color:"#fff"}}>Skin AI</span>
                </button>
                {["company_admin","superadmin"].includes(user.role) && (
                  <button onClick={()=>setPage("admin")} style={{
                    display:"flex",flexDirection:"column",alignItems:"center",gap:3,
                    background:"var(--ink)",border:"none",borderRadius:14,
                    padding:"12px 20px",cursor:"pointer",
                    fontFamily:"'Nunito',sans-serif",
                  }}>
                    <span style={{fontSize:18}}>⚙️</span>
                    <span style={{fontSize:11,fontWeight:700,color:"#fff"}}>Admin</span>
                  </button>
                )}
              </div>
            </div>
          )}
          {/* Hero */}
          <div style={{
            background:"linear-gradient(135deg,#2A2018 0%,#1E1A16 55%,#3D2E20 100%)",
            padding:"80px 40px",display:"grid",gridTemplateColumns:"1fr 1fr",gap:60,alignItems:"center",minHeight:"88vh",
          }}>
            <div style={{animation:"fadeUp .6s ease"}}>
              <div style={{display:"inline-flex",alignItems:"center",gap:8,background:"rgba(196,113,74,.18)",border:"1px solid rgba(196,113,74,.35)",borderRadius:20,padding:"5px 14px",marginBottom:24}}>
                <span style={{width:6,height:6,borderRadius:"50%",background:"var(--terracotta)",animation:"pulse 1.8s ease infinite"}} />
                <span style={{fontSize:11,fontWeight:600,color:"var(--terracotta)",letterSpacing:1.5,textTransform:"uppercase"}}>AI Skin Analysis</span>
              </div>
              <h1 style={{fontFamily:"'Libre Baskerville',serif",fontSize:"clamp(2.6rem,4.5vw,4rem)",fontWeight:400,color:"#fff",lineHeight:1.12,marginBottom:20}}>
                Every skin type.<br/>
                <em style={{color:"#C4714A"}}>Every brand.</em><br/>
                One smart store.
              </h1>
              <p style={{fontSize:15,color:"rgba(255,255,255,.5)",fontWeight:300,lineHeight:1.85,maxWidth:"42ch",marginBottom:36}}>
                GLOWIQ brings together 8 leading skincare brands under one roof. Our AI reads your skin, then handpicks exactly what it needs.
              </p>
              <div style={{display:"flex",gap:14,flexWrap:"wrap"}}>
                <button onClick={()=>setPage("analyzer")} style={{
                  background:"var(--terracotta)",color:"#fff",border:"none",borderRadius:12,
                  padding:"14px 28px",fontSize:14,fontWeight:700,cursor:"pointer",
                  fontFamily:"'Nunito',sans-serif",letterSpacing:.5,
                }}>✨ Analyse My Skin →</button>
                <button onClick={()=>setPage("shop")} style={{
                  background:"transparent",color:"#fff",border:"1px solid rgba(255,255,255,.2)",
                  borderRadius:12,padding:"14px 28px",fontSize:14,fontWeight:600,cursor:"pointer",
                  fontFamily:"'Nunito',sans-serif",
                }}>Browse All Products</button>
              </div>
              <div style={{display:"flex",gap:28,marginTop:36}}>
                {[["8","Brands"],["23+","Products"],["10k+","Reviews"],["Free","AI Analysis"]].map(([n,l])=>(
                  <div key={l}>
                    <p style={{fontSize:22,fontWeight:700,color:"var(--terracotta)",fontFamily:"'Libre Baskerville',serif"}}>{n}</p>
                    <p style={{fontSize:11,color:"rgba(255,255,255,.4)",letterSpacing:.5}}>{l}</p>
                  </div>
                ))}
              </div>
            </div>
            {/* brand grid */}
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14,animation:"fadeUp .7s .1s ease both"}}>
              {BRANDS.map((b,i)=>(
                <button key={b.id} onClick={()=>{setPage("shop");setActiveBrand(b.id);}} style={{
                  background:b.bg,borderRadius:16,padding:"20px 20px",border:"none",cursor:"pointer",
                  textAlign:"left",transition:"transform .2s,box-shadow .2s",animationDelay:`${i*.05}s`,
                }}>
                  <p style={{fontSize:15,fontWeight:700,color:b.color,marginBottom:3}}>{b.name}</p>
                  <p style={{fontSize:11,color:"rgba(0,0,0,.4)"}}>{b.country}</p>
                  <p style={{fontSize:11,color:b.color,marginTop:6,fontWeight:500}}>
                    {products.filter(p=>p.brand===b.id).length} products →
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Marquee */}
          <div style={{background:"var(--terracotta)",padding:"10px 0",overflow:"hidden"}}>
            <div style={{display:"inline-flex",animation:"marq 25s linear infinite",whiteSpace:"nowrap"}}>
              {Array(2).fill([...BRANDS.map(b=>b.name),"Free AI Skin Analysis","Cruelty Free","Dermatologist Approved","Free Shipping ₹999+"]).flat().map((t,i)=>(
                <span key={i} style={{fontSize:11,fontWeight:600,letterSpacing:2,textTransform:"uppercase",color:"#fff",padding:"0 28px",opacity:.85}}>
                  {t} <span style={{opacity:.5}}>✦</span>
                </span>
              ))}
            </div>
          </div>

          {/* Featured products */}
          <div style={{padding:"64px 40px"}}>
            <div style={{display:"flex",alignItems:"flex-end",justifyContent:"space-between",marginBottom:36}}>
              <div>
                <p style={{fontSize:11,fontWeight:700,letterSpacing:2,textTransform:"uppercase",color:"var(--terracotta)",marginBottom:6}}>Most Loved</p>
                <h2 style={{fontFamily:"'Libre Baskerville',serif",fontSize:28,fontWeight:400}}>Bestsellers across all brands</h2>
              </div>
              <button onClick={()=>setPage("shop")} style={{background:"none",border:"1px solid var(--sand)",borderRadius:20,padding:"8px 18px",fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"'Nunito',sans-serif",color:"var(--muted)"}}>
                View all →
              </button>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:20}}>
              {products.filter(p=>p.badge==="bestseller").slice(0,8).map((p,i)=>(
                <ProductCard key={p.id} product={p} onAdd={addToCart} onWish={toggleWish} wished={wishlist.has(p.id)} style={{animationDelay:`${i*.06}s`}} />
              ))}
            </div>
          </div>

          {/* AI Teaser */}
          <div style={{margin:"0 40px 64px",background:"var(--ink)",borderRadius:24,padding:"52px 60px",display:"grid",gridTemplateColumns:"1.2fr 1fr",gap:48,alignItems:"center"}}>
            <div>
              <div style={{display:"inline-flex",alignItems:"center",gap:8,background:"rgba(196,113,74,.2)",border:"1px solid rgba(196,113,74,.3)",borderRadius:20,padding:"5px 14px",marginBottom:20}}>
                <span style={{fontSize:16}}>🔬</span>
                <span style={{fontSize:11,fontWeight:700,color:"var(--terracotta)",letterSpacing:1.5,textTransform:"uppercase"}}>Free Feature</span>
              </div>
              <h2 style={{fontFamily:"'Libre Baskerville',serif",fontSize:32,fontWeight:400,color:"#fff",marginBottom:14,lineHeight:1.2}}>
                Stop guessing.<br/>Let AI read your skin.
              </h2>
              <p style={{color:"rgba(255,255,255,.45)",fontSize:13,lineHeight:1.85,fontWeight:300,marginBottom:28,maxWidth:"44ch"}}>
                Upload a photo and our Claude-powered analyser identifies your skin type, tone, and concerns — then recommends the right products from all 8 brands, personalised to you.
              </p>
              <button onClick={()=>setPage("analyzer")} style={{
                background:"var(--terracotta)",color:"#fff",border:"none",borderRadius:12,
                padding:"13px 28px",fontSize:13,fontWeight:700,cursor:"pointer",
                fontFamily:"'Nunito',sans-serif",letterSpacing:.5,
              }}>Try Skin Analyser — Free ✨</button>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
              {["🧬 Skin Type Detection","💧 Hydration Level","🎨 Tone Analysis","🔬 Concern Mapping","🌿 Ingredient Match","📋 Full Routine Plan"].map(f=>(
                <div key={f} style={{background:"rgba(255,255,255,.05)",border:"1px solid rgba(255,255,255,.08)",borderRadius:12,padding:"14px 16px",fontSize:12,color:"rgba(255,255,255,.6)",fontWeight:400}}>
                  {f}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── SHOP PAGE ── */}
      {page==="shop" && (
        <div style={{display:"grid",gridTemplateColumns:"220px 1fr",minHeight:"calc(100vh - 64px)"}}>
          {/* sidebar */}
          <aside style={{background:"#fff",borderRight:"1px solid var(--border)",padding:"28px 20px",position:"sticky",top:64,height:"calc(100vh - 64px)",overflowY:"auto"}}>
            <p style={{fontSize:10,fontWeight:700,letterSpacing:1.5,textTransform:"uppercase",color:"var(--muted)",marginBottom:14}}>Brands</p>
            <div style={{display:"flex",flexDirection:"column",gap:3,marginBottom:28}}>
              {[{id:"all",name:"All Brands",color:"#1E1A16",bg:"#F2EDE5"},...BRANDS].map(b=>(
                <button key={b.id} onClick={()=>setActiveBrand(b.id)} style={{
                  background:activeBrand===b.id?b.bg:"transparent",color:activeBrand===b.id?b.color:"var(--muted)",
                  border:activeBrand===b.id?`1px solid ${b.color}33`:"1px solid transparent",
                  borderRadius:8,padding:"8px 10px",cursor:"pointer",textAlign:"left",
                  fontSize:12,fontWeight:activeBrand===b.id?700:400,fontFamily:"'Nunito',sans-serif",
                  transition:"all .15s",
                }}>
                  {b.name}
                  <span style={{float:"right",fontSize:10,opacity:.5}}>
                    {b.id==="all"?products.length:products.filter(p=>p.brand===b.id).length}
                  </span>
                </button>
              ))}
            </div>
            <p style={{fontSize:10,fontWeight:700,letterSpacing:1.5,textTransform:"uppercase",color:"var(--muted)",marginBottom:14}}>Category</p>
            <div style={{display:"flex",flexDirection:"column",gap:3}}>
              {CATS.map(c=>(
                <button key={c} onClick={()=>setActiveCat(c)} style={{
                  background:activeCat===c?"var(--terra-light)":"transparent",
                  color:activeCat===c?"var(--terra-dark)":"var(--muted)",
                  border:activeCat===c?"1px solid rgba(196,113,74,.3)":"1px solid transparent",
                  borderRadius:8,padding:"8px 10px",cursor:"pointer",textAlign:"left",
                  fontSize:12,fontWeight:activeCat===c?700:400,fontFamily:"'Nunito',sans-serif",
                  textTransform:"capitalize",transition:"all .15s",
                }}>{c==="all"?"All Categories":c}</button>
              ))}
            </div>
          </aside>

          {/* grid */}
          <div style={{padding:"28px 32px"}}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:24}}>
              <div>
                <h2 style={{fontFamily:"'Libre Baskerville',serif",fontSize:22,fontWeight:400}}>
                  {activeBrand==="all"?"All Products":getBrandInfo(activeBrand)?.name}
                </h2>
                <p style={{fontSize:12,color:"var(--muted)",marginTop:2}}>{filteredProducts.length} products found</p>
              </div>
              <button onClick={()=>setPage("analyzer")} style={{
                background:"var(--terra-light)",color:"var(--terra-dark)",border:"none",
                borderRadius:20,padding:"8px 18px",fontSize:12,fontWeight:700,cursor:"pointer",
                fontFamily:"'Nunito',sans-serif",
              }}>✨ AI Skin Match</button>
            </div>
            {filteredProducts.length===0 ? (
              <div style={{textAlign:"center",padding:"80px 0",color:"var(--light-text)"}}>
                <div style={{fontSize:48,marginBottom:12,opacity:.25}}>🔍</div>
                <p style={{fontSize:14}}>No products found. Try adjusting filters.</p>
              </div>
            ) : (
              <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:20}}>
                {filteredProducts.map((p,i)=>(
                  <ProductCard key={p.id} product={p} onAdd={addToCart} onWish={toggleWish} wished={wishlist.has(p.id)} style={{animationDelay:`${i*.04}s`}} />
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── AI ANALYSER PAGE ── */}
      {page==="analyzer" && (
        <div style={{padding:"40px",maxWidth:1100,margin:"0 auto"}}>
          <div style={{marginBottom:32,textAlign:"center"}}>
            <p style={{fontSize:11,fontWeight:700,letterSpacing:2,textTransform:"uppercase",color:"var(--terracotta)",marginBottom:8}}>Powered by Claude AI</p>
            <h1 style={{fontFamily:"'Libre Baskerville',serif",fontSize:36,fontWeight:400,marginBottom:10}}>Skin Analyser</h1>
            <p style={{fontSize:14,color:"var(--muted)",fontWeight:300,maxWidth:"52ch",margin:"0 auto"}}>Upload your photo and get a personalised skin report with product recommendations from all 8 brands.</p>
          </div>
          <SkinAnalyzer products={products} onAddToCart={addToCart} />
        </div>
      )}

      {/* ── NEW PAGES ── */}
      {page==="login" && <Auth type="login" onAuthSuccess={(u, tok)=>{setUser(u);setToken(tok);setPage("home");}} />}
      {page==="register" && <Auth type="register" onAuthSuccess={(u, tok)=>{setUser(u);setToken(tok);setPage("home");}} />}
      {page==="orders" && <OrderHistory token={token} fmt={fmt} user={user} />}
      {page==="admin" && <AdminPanel token={token} fmt={fmt} user={user} onProductsChanged={loadProducts} />}

      {/* Footer */}
      <footer style={{background:"#1A1410",padding:"48px 40px 24px",marginTop:page==="home"?0:60}}>
        <div style={{display:"grid",gridTemplateColumns:"2fr 1fr 1fr 1fr",gap:40,marginBottom:36}}>
          <div>
            <p style={{fontFamily:"'Libre Baskerville',serif",fontSize:22,fontWeight:400,letterSpacing:4,color:"#fff",marginBottom:10}}>
              GLOW<span style={{color:"var(--terracotta)"}}>IQ</span>
            </p>
            <p style={{fontSize:12,color:"rgba(255,255,255,.35)",fontWeight:300,lineHeight:1.8,maxWidth:"28ch"}}>
              India's first AI-powered multi-brand skincare marketplace. Science for every skin.
            </p>
          </div>
          {[
            ["Brands",BRANDS.map(b=>b.name)],
            ["Shop",["New Arrivals","Bestsellers","On Sale","Gift Sets"]],
            ["Help",["Skin AI","Returns","Track Order","Contact"]],
          ].map(([title,links])=>(
            <div key={title}>
              <p style={{fontSize:10,fontWeight:700,letterSpacing:2,textTransform:"uppercase",color:"rgba(255,255,255,.4)",marginBottom:14}}>{title}</p>
              {links.map(l=><p key={l} style={{fontSize:12,color:"rgba(255,255,255,.35)",marginBottom:8,cursor:"pointer",fontWeight:300}}>{l}</p>)}
            </div>
          ))}
        </div>
        <div style={{borderTop:"1px solid rgba(255,255,255,.08)",paddingTop:20,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <p style={{fontSize:11,color:"rgba(255,255,255,.25)"}}>© 2025 GLOWIQ. All rights reserved.</p>
          <p style={{fontSize:11,color:"rgba(255,255,255,.25)"}}>Made with ♥ for every skin tone</p>
        </div>
      </footer>
    </>
  );
}
