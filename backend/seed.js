const db = require('./database');

const PRODUCTS = [
  { brand: "cetaphil", name: "Gentle Skin Cleanser", category: "cleanser", price: 649, originalPrice: 799, rating: 4.8, reviews: 12400, skinType: ["dry","sensitive","normal"], concern: ["cleansing","dryness"], icon: "ðŸ§¼", badge: "bestseller", desc: "Soap-free, non-irritating formula for gentle daily cleansing." },
  { brand: "cetaphil", name: "Moisturizing Lotion", category: "moisturiser", price: 549, rating: 4.7, reviews: 9800, skinType: ["dry","normal","sensitive"], concern: ["hydration","dryness"], icon: "ðŸ§´", badge: null, desc: "Clinically proven lightweight lotion for 24-hour hydration." },
  { brand: "cetaphil", name: "SPF 50 Sun Protection", category: "sunscreen", price: 499, originalPrice: 599, rating: 4.6, reviews: 5600, skinType: ["all"], concern: ["protection","sensitivity"], icon: "â˜€ï¸", badge: "new", desc: "Broad-spectrum SPF50 that's gentle enough for sensitive skin." },
  { brand: "dot-key", name: "Vitamin C + E Face Serum", category: "serum", price: 799, rating: 4.9, reviews: 18200, skinType: ["normal","combination","oily"], concern: ["brightening","dark spots"], icon: "ðŸŠ", badge: "bestseller", desc: "15% Vitamin C serum for visibly brighter, even-toned skin." },
  { brand: "dot-key", name: "Watermelon Sleeping Mask", category: "mask", price: 595, rating: 4.8, reviews: 11000, skinType: ["dry","normal","combination"], concern: ["hydration","dullness"], icon: "ðŸ‰", badge: null, desc: "Overnight hydration mask packed with watermelon extract." },
  { brand: "dot-key", name: "Cica Calm Down Toner", category: "toner", price: 449, originalPrice: 549, rating: 4.6, reviews: 7300, skinType: ["sensitive","combination"], concern: ["redness","soothing"], icon: "ðŸ’§", badge: "sale", desc: "Centella Asiatica toner that calms irritation & redness fast." },
  { brand: "the-ordinary", name: "Hyaluronic Acid 2% + B5", category: "serum", price: 1290, rating: 4.9, reviews: 32000, skinType: ["all"], concern: ["hydration","dryness"], icon: "ðŸ’Ž", badge: "bestseller", desc: "Multi-depth hydration serum with 5 weights of HA." },
  { brand: "the-ordinary", name: "Niacinamide 10% + Zinc 1%", category: "serum", price: 990, rating: 4.8, reviews: 28500, skinType: ["oily","combination"], concern: ["pores","oiliness","dark spots"], icon: "âš—ï¸", badge: "bestseller", desc: "Reduces pore appearance & balances sebum production." },
  { brand: "the-ordinary", name: "Retinol 0.5% in Squalane", category: "treatment", price: 1490, originalPrice: 1690, rating: 4.7, reviews: 15600, skinType: ["normal","dry"], concern: ["anti-aging","texture"], icon: "ðŸŒ™", badge: "sale", desc: "Stable retinol in non-comedogenic squalane for smoother skin." },
  { brand: "minimalist", name: "Alpha Arbutin 2% + HA", category: "serum", price: 599, rating: 4.8, reviews: 21000, skinType: ["all"], concern: ["dark spots","brightening","hyperpigmentation"], icon: "âœ¨", badge: "bestseller", desc: "Targets stubborn dark spots & uneven skin tone." },
  { brand: "minimalist", name: "Salicylic Acid 2% Face Wash", category: "cleanser", price: 349, rating: 4.7, reviews: 16800, skinType: ["oily","combination","acne-prone"], concern: ["acne","pores","oiliness"], icon: "ðŸ«§", badge: null, desc: "BHA cleanser that unclogs pores & prevents breakouts." },
  { brand: "minimalist", name: "Peptide + Matrixyl Serum", category: "serum", price: 799, originalPrice: 899, rating: 4.6, reviews: 8900, skinType: ["normal","dry","mature"], concern: ["anti-aging","firmness"], icon: "ðŸ§¬", badge: "new", desc: "Multi-peptide formula for visibly firmer, smoother skin." },
  { brand: "plum", name: "Grape Seed & Sea Buckthorn Serum", category: "serum", price: 699, rating: 4.7, reviews: 9200, skinType: ["dry","normal","mature"], concern: ["anti-aging","dryness","brightening"], icon: "ðŸ‡", badge: null, desc: "Antioxidant-rich serum that fights free radicals & aging." },
  { brand: "plum", name: "Hello Aloe Caring Face Wash", category: "cleanser", price: 249, rating: 4.6, reviews: 14500, skinType: ["sensitive","dry","normal"], concern: ["cleansing","soothing"], icon: "ðŸŒµ", badge: "bestseller", desc: "Gentle aloe vera face wash that never strips moisture." },
  { brand: "plum", name: "Green Tea Day Light Moisturizer", category: "moisturiser", price: 399, originalPrice: 475, rating: 4.7, reviews: 11200, skinType: ["oily","combination"], concern: ["oiliness","protection"], icon: "ðŸµ", badge: "sale", desc: "Lightweight, oil-free moisturiser with SPF 35." },
  { brand: "innisfree", name: "Green Tea Seed Serum", category: "serum", price: 1850, rating: 4.9, reviews: 24600, skinType: ["all"], concern: ["hydration","antioxidant"], icon: "ðŸ«–", badge: "bestseller", desc: "Iconic 5-layer serum with Jeju green tea for barrier health." },
  { brand: "innisfree", name: "Bija Trouble Facial Foam", category: "cleanser", price: 950, rating: 4.7, reviews: 8700, skinType: ["oily","acne-prone","combination"], concern: ["acne","cleansing","pores"], icon: "ðŸŒ¿", badge: null, desc: "Torreya bija extract cleanser that fights acne bacteria." },
  { brand: "innisfree", name: "Daily UV Defense SPF 36", category: "sunscreen", price: 1290, rating: 4.6, reviews: 6900, skinType: ["normal","oily","combination"], concern: ["protection","anti-aging"], icon: "ðŸŒž", badge: "new", desc: "Antioxidant-rich sunscreen with Jeju botanical extracts." },
  { brand: "laneige", name: "Water Sleeping Mask", category: "mask", price: 2500, rating: 4.9, reviews: 38000, skinType: ["all"], concern: ["hydration","dullness","brightening"], icon: "ðŸ’¦", badge: "bestseller", desc: "The cult overnight mask for intensely plump, glowing skin." },
  { brand: "laneige", name: "Cream Skin Toner & Moisturizer", category: "toner", price: 3200, originalPrice: 3800, rating: 4.8, reviews: 15400, skinType: ["dry","normal","combination"], concern: ["hydration","barrier"], icon: "ðŸŒŠ", badge: "sale", desc: "2-in-1 toner-moisturiser that strengthens the moisture barrier." },
  { brand: "mamaearth", name: "Ubtan Face Wash with Turmeric", category: "cleanser", price: 199, rating: 4.5, reviews: 22000, skinType: ["all"], concern: ["brightening","cleansing","dark spots"], icon: "ðŸŒ¼", badge: "bestseller", desc: "Turmeric & saffron face wash for natural glow in 4 weeks." },
  { brand: "mamaearth", name: "Vitamin C Daily Glow Moisturizer", category: "moisturiser", price: 299, originalPrice: 399, rating: 4.6, reviews: 19500, skinType: ["all"], concern: ["brightening","hydration"], icon: "ðŸ‹", badge: "sale", desc: "SPF 20 moisturiser with Vitamin C for everyday glow." },
  { brand: "mamaearth", name: "Tea Tree Face Serum", category: "serum", price: 399, rating: 4.5, reviews: 13200, skinType: ["oily","acne-prone","combination"], concern: ["acne","pores"], icon: "ðŸŒ²", badge: null, desc: "Tea tree oil + salicylic acid for blemish-free, clear skin." },
];

async function seed() {
  try {
    await db.initDb();

    const countResult = await db.query('SELECT COUNT(*) AS count FROM products');
    if (Number(countResult.rows[0].count) > 0) {
      console.log('Products already seeded.');
      return;
    }

    console.log('Seeding products...');

    for (const product of PRODUCTS) {
      await db.query(
        `INSERT INTO products
         (brand, name, category, price, "originalPrice", rating, reviews, "skinType", concern, icon, badge, "desc")
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9::jsonb, $10, $11, $12)`,
        [
          product.brand,
          product.name,
          product.category,
          product.price,
          product.originalPrice || null,
          product.rating,
          product.reviews,
          JSON.stringify(product.skinType),
          JSON.stringify(product.concern),
          product.icon,
          product.badge || null,
          product.desc,
        ]
      );
    }

    console.log('Done seeding.');
  } catch (err) {
    console.error('Seeding failed:', err.message);
    process.exitCode = 1;
  } finally {
    await db.pool.end();
  }
}

seed();
