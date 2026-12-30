const photo = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=85`;

export const images = {
  makeup: ['1596462502278-27bfdc403348', '1522335789203-aabd1fc54bc9', '1612817288484-6f916006741a'].map(photo),
  lipstick: ['1586495777744-4413f21062fa', '1512496015851-a90fb38ba796', '1567721913486-6585f069b332'].map(photo),
  skincare: ['1620916566398-39f1143ab7be', '1556228720-195a672e8a03', '1629198688000-71f23e745b6e'].map(photo),
  serum: ['1608248543803-ba4f8c70ae0b', '1611930022073-b7a4ba5fcccd', '1620916566398-39f1143ab7be'].map(photo),
  cream: ['1570172619644-dfd03ed5d881', '1596755389378-c31d21fd1273', '1556228720-195a672e8a03'].map(photo),
  perfume: ['1541643600914-78b084683601', '1594035910387-fea47794261f', '1585386959984-a4155224a1ad', '1601049541289-9b1b7bbbfe19'].map(photo),
  hair: ['1526947425960-945c6e72858f', '1571781926291-c477ebfd024b', '1516975080664-ed2fc6a32937'].map(photo),
  body: ['1556228578-0d85b1a4d571', '1608571423902-eed4a5ad8108', '1519869325930-281384150729'].map(photo),
  tools: ['1590439471364-192aa70c0b53', '1522335789203-aabd1fc54bc9', '1616394584738-fc6e612e71b9'].map(photo),
  sunscreen: ['1596755389378-c31d21fd1273', '1629198688000-71f23e745b6e', '1570172619644-dfd03ed5d881'].map(photo),
};

export const categoriesData = [
  { name: 'Makeup', description: 'Luxury colour, complexion and eye essentials', image: images.makeup[0], sortOrder: 1 },
  { name: 'Skincare', description: 'Clean, science-led formulas for radiant skin', image: images.skincare[0], sortOrder: 2 },
  { name: 'Haircare', description: 'Nourishing rituals for glossy, healthy hair', image: images.hair[0], sortOrder: 3 },
  { name: 'Fragrances', description: 'Signature scents that linger beautifully', image: images.perfume[0], sortOrder: 4 },
  { name: 'Bath & Body', description: 'Spa-worthy indulgence for everyday', image: images.body[0], sortOrder: 5 },
  { name: 'Beauty Tools', description: 'Professional brushes and applicators', image: images.tools[0], sortOrder: 6 },
  { name: 'Lipsticks', description: 'Velvety mattes and luminous satins', image: images.lipstick[0], sortOrder: 7 },
  { name: 'Face Creams', description: 'Rich moisturisers and targeted treatments', image: images.cream[0], sortOrder: 8 },
  { name: 'Sunscreens', description: 'Daily broad-spectrum sun protection', image: images.sunscreen[0], sortOrder: 9 },
  { name: 'Serums', description: 'Concentrated actives for visible results', image: images.serum[0], sortOrder: 10 },
];

const p = (name, brand, category, price, originalPrice, stock, imgs, extra = {}) => ({
  name,
  brand,
  category,
  price,
  originalPrice,
  stock,
  images: imgs,
  shortDescription: extra.shortDescription || `${brand} ${name} — crafted for a luminous, confident you.`,
  description: extra.description || `Indulge in ${name} by ${brand}. Thoughtfully formulated with premium ingredients to deliver visible results while feeling effortlessly luxurious on skin. Ideal for daily routines and special occasions alike.`,
  ingredients: extra.ingredients || 'Aqua, Glycerin, Niacinamide, Shea Butter, Vitamin E, Botanical Extracts',
  howToUse: extra.howToUse || 'Apply gently to clean, dry skin. Use morning and evening for best results.',
  tags: extra.tags || ['cruelty-free', 'paraben-free', 'luxury'],
  ...extra,
});

export const productsData = (cat) => [
  // Makeup
  p('Velvet Glow Foundation', 'Luminous Lab', cat.Makeup, 1299, 1899, 34, images.makeup, {
    shortDescription: 'Flawless, weightless medium-to-full coverage with a natural satin finish.',
    description: 'A breathable, buildable foundation that blurs imperfections and evens skin tone for up to 16 hours. Infused with hyaluronic acid and niacinamide for a comfortable, skin-like finish that never looks cakey.',
    tags: ['long-wear', 'hydrating', 'vegan'],
    isBestSeller: true, isFeatured: true, isTrending: true, soldCount: 412, rating: 4.8, numReviews: 3,
  }),
  p('Rose Quartz Blush Duo', 'Blush Bar', cat.Makeup, 749, 1099, 52, [images.makeup[1], images.makeup[0], images.makeup[2]], {
    shortDescription: 'Buildable powder blush in two universally flattering rose shades.',
    description: 'Silky, finely milled blush that melts into cheeks for a lit-from-within flush. Includes a soft matte rose and a subtle shimmering petal pink.',
    tags: ['blush', 'buildable', 'glow'],
    isNewArrival: true, isTrending: true, soldCount: 186, rating: 4.7, numReviews: 2,
  }),
  p('Moonlight Highlight Palette', 'Velvet Muse', cat.Makeup, 999, 1499, 28, [images.makeup[2], images.makeup[0]], {
    shortDescription: 'Four champagne and rose-gold highlighters for a lit complexion.',
    description: 'Buttery, finely pressed highlighters that deliver a smooth, glass-skin sheen without glitter fallout.',
    isFeatured: true, soldCount: 143, rating: 4.6, numReviews: 1,
  }),
  p('Soft Matte Concealer', 'Luminous Lab', cat.Makeup, 649, 899, 65, [images.makeup[0], images.makeup[2]], {
    shortDescription: 'Full-coverage crease-resistant concealer for under-eyes and blemishes.',
    description: 'A lightweight, high-pigment concealer that brightens dark circles and covers imperfections with a soft-focus matte finish.',
    isBestSeller: true, soldCount: 380, rating: 4.5, numReviews: 2,
  }),

  // Lipsticks
  p('Velvet Rose Matte Lipstick', 'Velvet Muse', cat.Lipsticks, 599, 899, 78, images.lipstick, {
    shortDescription: 'Transfer-proof rose-nude matte with a comfortable whipped feel.',
    description: 'One-swipe pigmentation in a universally flattering rose-nude shade. Enriched with jojoba oil and vitamin E so lips stay supple all day.',
    tags: ['matte', 'long-wear', 'rose-nude'],
    isBestSeller: true, isFeatured: true, isTrending: true, soldCount: 625, rating: 4.9, numReviews: 3,
  }),
  p('Barely Bliss Satin Lipstick', 'Blush Bar', cat.Lipsticks, 549, 799, 60, [images.lipstick[1], images.lipstick[0], images.lipstick[2]], {
    shortDescription: 'Creamy satin finish in a soft peach-nude for everyday elegance.',
    description: 'A cushioned, moisture-rich lipstick with a luminous satin finish and effortless glide.',
    isNewArrival: true, soldCount: 210, rating: 4.6, numReviews: 1,
  }),
  p('Crimson Muse Liquid Lip', 'Velvet Muse', cat.Lipsticks, 649, 949, 41, [images.lipstick[2], images.lipstick[0]], {
    shortDescription: 'Bold classic crimson with a feather-light matte finish.',
    description: 'A statement red liquid lipstick that sets comfortably without drying, staying vibrant through coffee and conversation.',
    soldCount: 175, rating: 4.7, numReviews: 1,
  }),
  p('Petal Tint Lip Oil', 'Pure Petal', cat.Lipsticks, 499, 699, 90, [images.lipstick[0], images.lipstick[1]], {
    shortDescription: 'Glossy, plumping lip oil with a sheer rose petal tint.',
    description: 'A non-sticky botanical lip oil that conditions and adds a delicate glossy wash of colour.',
    isNewArrival: true, isTrending: true, soldCount: 240, rating: 4.8, numReviews: 1,
  }),

  // Skincare
  p('Rose Dew Hydrating Cleanser', 'Botanicaé', cat.Skincare, 799, 1199, 70, images.skincare, {
    shortDescription: 'Gentle gel-to-milk cleanser with Damask rose and chamomile.',
    description: 'Effectively lifts makeup, SPF and daily grime without stripping the skin barrier. Leaves skin soft, calm and refreshed with a delicate rose aroma.',
    tags: ['gentle', 'hydrating', 'rose'],
    isBestSeller: true, isFeatured: true, soldCount: 520, rating: 4.8, numReviews: 3,
  }),
  p('Glow Ritual Exfoliating Toner', 'Aurelia Skin', cat.Skincare, 999, 1449, 45, [images.skincare[1], images.skincare[0], images.skincare[2]], {
    shortDescription: 'PHA and rose-water toner for smooth, luminous skin.',
    description: 'A mild daily exfoliating toner that refines texture, minimises the look of pores and preps skin for serums.',
    isTrending: true, soldCount: 295, rating: 4.6, numReviews: 2,
  }),
  p('Cloud Barrier Moisturiser', 'Botanicaé', cat.Skincare, 1199, 1699, 38, [images.skincare[2], images.skincare[0]], {
    shortDescription: 'Ceramide-rich cushion cream for calm, dewy skin.',
    description: 'A cloud-light moisturiser with triple ceramides, squalane and centella to lock in hydration and strengthen the moisture barrier.',
    isBestSeller: true, soldCount: 340, rating: 4.7, numReviews: 2,
  }),

  // Serums
  p('15% Vitamin C Radiance Serum', 'Glow Theory', cat.Serums, 1499, 2199, 42, images.serum, {
    shortDescription: 'Brightening antioxidant serum with ferulic acid and vitamin E.',
    description: 'A stabilised vitamin C serum that visibly brightens dullness, evens tone and protects against environmental stress for a glowing complexion.',
    tags: ['brightening', 'antioxidant', 'vitamin-c'],
    isBestSeller: true, isFeatured: true, isTrending: true, soldCount: 470, rating: 4.9, numReviews: 3,
  }),
  p('Hyaluronic Dew Serum', 'Aurelia Skin', cat.Serums, 1099, 1599, 55, [images.serum[1], images.serum[0], images.serum[2]], {
    shortDescription: 'Multi-molecular hyaluronic acid for deep, plumping hydration.',
    description: 'Five weights of hyaluronic acid draw moisture into every layer of skin for an instantly plump, dewy finish.',
    isNewArrival: true, soldCount: 265, rating: 4.7, numReviews: 2,
  }),
  p('Niacinamide Pore Refining Serum', 'Glow Theory', cat.Serums, 899, 1299, 62, [images.serum[2], images.serum[0]], {
    shortDescription: '10% niacinamide + zinc to balance oil and refine pores.',
    description: 'A lightweight, fast-absorbing serum that reduces the appearance of enlarged pores and blemish marks while supporting the skin barrier.',
    soldCount: 310, rating: 4.6, numReviews: 1,
  }),
  p('Rosehip Night Repair Elixir', 'Elixir Studio', cat.Serums, 1699, 2399, 26, [images.serum[0], images.serum[1]], {
    shortDescription: 'Restorative botanical face oil for overnight renewal.',
    description: 'Cold-pressed rosehip, sea buckthorn and squalane replenish skin overnight so you wake up soft, supple and radiant.',
    isNewArrival: true, isFeatured: true, soldCount: 128, rating: 4.8, numReviews: 1,
  }),

  // Face Creams
  p('Velvet Rose Night Cream', 'Aurelia Skin', cat['Face Creams'], 1599, 2299, 32, images.cream, {
    shortDescription: 'Rich overnight cream with rosehip, peptides and shea butter.',
    description: 'A luxurious, cushiony night cream that replenishes moisture and supports skin elasticity while you sleep.',
    tags: ['anti-ageing', 'night-care', 'rich'],
    isBestSeller: true, isFeatured: true, soldCount: 275, rating: 4.8, numReviews: 2,
  }),
  p('Peptide Lift Day Cream', 'Luminous Lab', cat['Face Creams'], 1399, 1999, 40, [images.cream[1], images.cream[0], images.cream[2]], {
    shortDescription: 'Firming daily moisturiser with peptides and niacinamide.',
    description: 'A silk-soft day cream that hydrates, firms and creates a smooth canvas for makeup.',
    isTrending: true, soldCount: 190, rating: 4.5, numReviews: 1,
  }),
  p('Calm & Clear Gel Cream', 'Pure Petal', cat['Face Creams'], 949, 1399, 74, [images.cream[2], images.cream[0]], {
    shortDescription: 'Oil-free, soothing gel cream for combination and sensitive skin.',
    description: 'A refreshing water-gel moisturiser with centella and panthenol that calms redness without heaviness.',
    isNewArrival: true, soldCount: 155, rating: 4.6, numReviews: 1,
  }),

  // Sunscreens
  p('Silk Veil SPF 50 Sunscreen', 'Soléil', cat.Sunscreens, 899, 1299, 88, images.sunscreen, {
    shortDescription: 'Invisible, no-white-cast broad-spectrum SPF 50 PA++++.',
    description: 'A feather-light, non-greasy sunscreen with niacinamide and vitamin E that protects against UVA/UVB while doubling as a makeup primer.',
    tags: ['spf-50', 'no-white-cast', 'daily'],
    isBestSeller: true, isFeatured: true, isTrending: true, soldCount: 690, rating: 4.9, numReviews: 3,
  }),
  p('Dewy Glow Tinted SPF 40', 'Soléil', cat.Sunscreens, 999, 1449, 47, [images.sunscreen[1], images.sunscreen[0]], {
    shortDescription: 'Sun protection with a sheer, skin-like tint.',
    description: 'A lightweight tinted mineral sunscreen that evens tone and delivers a natural sun-kissed glow.',
    isNewArrival: true, soldCount: 205, rating: 4.7, numReviews: 1,
  }),
  p('Aqua Shield Sport SPF 50', 'Glow Theory', cat.Sunscreens, 799, 1149, 60, [images.sunscreen[2], images.sunscreen[1]], {
    shortDescription: 'Water-resistant, sweat-proof protection for active days.',
    description: 'A fast-absorbing sunscreen gel that stays comfortable during workouts and outdoor adventures.',
    soldCount: 230, rating: 4.5, numReviews: 1,
  }),

  // Fragrances
  p('Rose & Oud Eau de Parfum', 'Maison Éclat', cat.Fragrances, 3499, 4999, 22, images.perfume, {
    shortDescription: 'An opulent blend of Damask rose, warm oud and soft amber.',
    description: 'A signature evening fragrance opening with lush rose petals, settling into creamy sandalwood and a whisper of vanilla amber. Lasts 8+ hours.',
    tags: ['long-lasting', 'rose', 'oud'],
    isBestSeller: true, isFeatured: true, isTrending: true, soldCount: 164, rating: 4.9, numReviews: 2,
  }),
  p('Blush Peony Eau de Parfum', 'Maison Éclat', cat.Fragrances, 2799, 3999, 30, [images.perfume[1], images.perfume[0], images.perfume[2]], {
    shortDescription: 'Airy peony, pink pepper and white musk.',
    description: 'A romantic, everyday floral that feels like fresh linen and blooming gardens in spring.',
    isNewArrival: true, soldCount: 118, rating: 4.7, numReviews: 1,
  }),
  p('Amber Muse Body Mist', 'Velvet Muse', cat.Fragrances, 999, 1499, 64, [images.perfume[2], images.perfume[3]], {
    shortDescription: 'Warm amber and vanilla mist for an everyday scent veil.',
    description: 'A lightweight, layerable fragrance mist that leaves a soft, comforting trail on skin and hair.',
    soldCount: 260, rating: 4.5, numReviews: 1,
  }),
  p('White Tea & Fig Cologne', 'Elixir Studio', cat.Fragrances, 2199, 3199, 25, [images.perfume[3], images.perfume[1]], {
    shortDescription: 'Crisp white tea, green fig and cedarwood.',
    description: 'A clean, understated fragrance with a fresh green opening and a softly woody base.',
    isTrending: true, soldCount: 132, rating: 4.6, numReviews: 1,
  }),

  // Haircare
  p('Rosehip Repair Hair Oil', 'Botanicaé', cat.Haircare, 899, 1299, 58, images.hair, {
    shortDescription: 'Lightweight shine oil that tames frizz and seals split ends.',
    description: 'A blend of rosehip, argan and camellia oils that nourishes strands without weighing hair down.',
    tags: ['frizz-control', 'shine', 'argan'],
    isBestSeller: true, isFeatured: true, soldCount: 410, rating: 4.8, numReviews: 2,
  }),
  p('Silky Keratin Shampoo', 'Elixir Studio', cat.Haircare, 749, 1099, 72, [images.hair[1], images.hair[0]], {
    shortDescription: 'Sulphate-free smoothing shampoo for soft, manageable hair.',
    description: 'Gently cleanses while hydrolysed keratin and panthenol restore smoothness and moisture balance.',
    soldCount: 295, rating: 4.6, numReviews: 1,
  }),
  p('Scalp Ritual Hair Mask', 'Pure Petal', cat.Haircare, 1099, 1599, 36, [images.hair[2], images.hair[1]], {
    shortDescription: 'Weekly deep-conditioning mask for dry, stressed hair.',
    description: 'A rich treatment with shea butter, biotin and oat protein to revive dull, brittle lengths.',
    isNewArrival: true, soldCount: 140, rating: 4.7, numReviews: 1,
  }),

  // Bath & Body
  p('Rose Petal Whipped Body Butter', 'Botanicaé', cat['Bath & Body'], 949, 1399, 66, images.body, {
    shortDescription: 'Velvety body butter for 24-hour softness.',
    description: 'Whipped shea and cocoa butter infused with rose extract melt into skin, leaving it deeply hydrated and delicately scented.',
    tags: ['deep-hydration', 'rose', 'vegan'],
    isBestSeller: true, isTrending: true, soldCount: 365, rating: 4.8, numReviews: 2,
  }),
  p('Pink Grapefruit Shower Gel', 'Pure Petal', cat['Bath & Body'], 599, 849, 84, [images.body[1], images.body[0]], {
    shortDescription: 'Refreshing, gently foaming everyday body wash.',
    description: 'A pH-balanced shower gel with uplifting grapefruit and aloe vera for a fresh, soft finish.',
    isNewArrival: true, soldCount: 220, rating: 4.5, numReviews: 1,
  }),
  p('Handmade Oat & Rose Soap Bar', 'Elixir Studio', cat['Bath & Body'], 399, 599, 110, [images.body[2], images.body[1]], {
    shortDescription: 'Cold-process botanical soap for sensitive skin.',
    description: 'Gently cleanses with colloidal oats, rose clay and plant oils for a creamy, moisturising lather.',
    soldCount: 310, rating: 4.7, numReviews: 1,
  }),

  // Beauty Tools
  p('Pro Soft-Brush Set (12 pcs)', 'Aurelia Tools', cat['Beauty Tools'], 1699, 2499, 30, images.tools, {
    shortDescription: 'Twelve ultra-soft, vegan bristle brushes with rose-gold handles.',
    description: 'A complete face and eye brush collection crafted with dense, cruelty-free synthetic bristles and ergonomic rose-gold ferrules for flawless blending.',
    tags: ['vegan-bristles', 'professional', 'gift-set'],
    isBestSeller: true, isFeatured: true, soldCount: 245, rating: 4.8, numReviews: 2,
  }),
  p('Rose Gold Beauty Sponge Duo', 'Aurelia Tools', cat['Beauty Tools'], 449, 699, 95, [images.tools[1], images.tools[0]], {
    shortDescription: 'Non-latex blending sponges for seamless base makeup.',
    description: 'Dual-shape sponges that expand when damp for streak-free foundation and concealer application.',
    isNewArrival: true, soldCount: 290, rating: 4.6, numReviews: 1,
  }),
  p('Eyelash Curler & Tweezer Kit', 'Aurelia Tools', cat['Beauty Tools'], 799, 1199, 44, [images.tools[2], images.tools[0]], {
    shortDescription: 'Precision stainless-steel tools for lifted lashes and groomed brows.',
    description: 'A salon-grade curler with gentle silicone pads paired with a slanted brow tweezer.',
    soldCount: 125, rating: 4.5, numReviews: 1,
  }),
];

export const couponsData = [
  { code: 'BLISS10', description: '10% off on your first Glowora order', discountType: 'percentage', discountValue: 10, minOrderAmount: 499, maxDiscount: 500, usageLimit: 500, expiresAt: new Date(Date.now() + 180 * 86400000), isActive: true },
  { code: 'GLOW20', description: '20% off orders above ₹1,499 (max ₹600)', discountType: 'percentage', discountValue: 20, minOrderAmount: 1499, maxDiscount: 600, usageLimit: 300, expiresAt: new Date(Date.now() + 90 * 86400000), isActive: true },
  { code: 'ROSE200', description: 'Flat ₹200 off on orders above ₹1,199', discountType: 'fixed', discountValue: 200, minOrderAmount: 1199, usageLimit: 400, expiresAt: new Date(Date.now() + 120 * 86400000), isActive: true },
  { code: 'WELCOME150', description: 'Flat ₹150 off for new customers', discountType: 'fixed', discountValue: 150, minOrderAmount: 799, usageLimit: 1000, expiresAt: new Date(Date.now() + 365 * 86400000), isActive: true },
];

export const bannersData = [
  {
    title: 'Radiance, Redefined',
    subtitle: 'THE LUXURY BEAUTY EDIT',
    description: 'Clean, conscious formulas and iconic colour — curated for the glow that is uniquely yours.',
    badge: 'NEW SEASON',
    image: photo('1596462502278-27bfdc403348'),
    ctaText: 'Shop Now',
    ctaLink: '/shop',
    position: 'hero',
    isActive: true,
    sortOrder: 1,
  },
  {
    title: 'Glow From Within',
    subtitle: 'SKINCARE THAT LOVES YOU BACK',
    description: 'Up to 30% off serums, moisturisers and daily rituals crafted with botanical actives.',
    badge: 'SKIN SPECIAL',
    image: photo('1620916566398-39f1143ab7be'),
    ctaText: 'Explore Skincare',
    ctaLink: '/shop?category=skincare',
    position: 'hero',
    isActive: true,
    sortOrder: 2,
  },
  {
    title: 'A Scent To Remember',
    subtitle: 'SIGNATURE FRAGRANCES',
    description: 'Discover rose, oud and warm amber blends made for unforgettable moments.',
    badge: 'LIMITED EDITION',
    image: photo('1541643600914-78b084683601'),
    ctaText: 'Shop Fragrances',
    ctaLink: '/shop?category=fragrances',
    position: 'promo',
    isActive: true,
    sortOrder: 1,
  },
];

export const sampleReviewsData = [
  { productIndex: 0, rating: 5, title: 'My new holy-grail foundation', comment: 'The finish is so natural and it genuinely lasts all day without creasing. Warm undertones matched perfectly!' },
  { productIndex: 0, rating: 5, title: 'Beautiful finish', comment: 'Feels weightless on the skin and gives such a lovely satin glow. Packaging is gorgeous too.' },
  { productIndex: 0, rating: 4, title: 'Great coverage', comment: 'Builds beautifully, just wish there were more shade options. Otherwise excellent quality.' },
  { productIndex: 4, rating: 5, title: 'The perfect rose nude', comment: 'I have been searching for this exact shade for years. Comfortable matte and does not dry out my lips.' },
  { productIndex: 4, rating: 5, title: 'Obsessed!', comment: 'One swipe and done. Stayed on through lunch and still looked fresh.' },
  { productIndex: 4, rating: 4, title: 'Lovely colour', comment: 'Very flattering everyday rose. Slightly more pink than pictured but beautiful.' },
  { productIndex: 9, rating: 5, title: 'Visible glow in 2 weeks', comment: 'My dullness improved noticeably and it layers so well under moisturiser. No irritation at all.' },
  { productIndex: 9, rating: 5, title: 'Worth every rupee', comment: 'Lightweight, absorbs quickly and gives a genuine radiant look. Already repurchased.' },
  { productIndex: 9, rating: 5, title: 'Staple in my routine', comment: 'Best vitamin C serum I have tried in this price range.' },
  { productIndex: 16, rating: 5, title: 'No white cast at all!', comment: 'Finally an SPF that disappears on Indian skin tones and sits beautifully under makeup.' },
  { productIndex: 16, rating: 5, title: 'Feels like nothing', comment: 'So light and non-greasy, I actually look forward to wearing sunscreen every morning.' },
  { productIndex: 16, rating: 4, title: 'Great everyday SPF', comment: 'No pilling, no eye sting, nice finish. Will reorder.' },
  { productIndex: 19, rating: 5, title: 'Smells divine', comment: 'Rose and oud in perfect balance — I get compliments every time I wear it.' },
  { productIndex: 19, rating: 5, title: 'Lasts all evening', comment: 'Beautifully packaged and the longevity is impressive for the price.' },
];
