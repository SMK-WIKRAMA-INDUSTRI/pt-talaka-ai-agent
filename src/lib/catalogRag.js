import {
  formatStockStatus,
  TALAKA_FAQ_TEXT,
  TALAKA_PRODUCTS,
  TALAKA_SHOE_SIZE_CHART,
  TALAKA_SIZE_CHART,
} from '../data/talakaCatalog';

const SYNONYM_GROUPS = [
  ['hijab', 'kerudung', 'jilbab', 'khimar', 'syari', 'muslimah', 'gamis', 'pengajian', 'kajian'],
  ['kaos kaki', 'kaus kaki', 'sock', 'socks'],
  ['tas', 'tote', 'ransel', 'bag', 'selempang', 'sling'],
  ['sepatu', 'sneaker', 'sneakers', 'runner', 'chunky', 'trail', 'alas kaki'],
  ['kemeja', 'shirt', 'oxford', 'linen', 'atasan', 'blus'],
  ['celana', 'kulot', 'chino', 'jogger', 'bawahan', 'rok', 'skirt'],
  ['jaket', 'outer', 'cardigan', 'blazer', 'hoodie', 'sweater'],
  ['dress', 'gaun', 'midi', 'gamis', 'kondangan', 'pesta', 'party'],
  ['kaos', 't-shirt', 'tshirt', 'tee', 'oversize'],
  ['kampus', 'kuliah', 'ngampus', 'kerja', 'kantor', 'formal', 'interview'],
  ['aksesoris', 'bros', 'topi', 'sabuk', 'belt', 'termos', 'tumbler', 'dompet'],
];

function expandQueryTokens(rawText) {
  const lower = String(rawText || '').toLowerCase();
  const baseTokens = lower
    .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 2);

  const expanded = new Set(baseTokens);
  for (const group of SYNONYM_GROUPS) {
    if (group.some((kw) => lower.includes(kw))) {
      for (const kw of group) expanded.add(kw);
    }
  }
  return Array.from(expanded);
}

export function extractSearchConstraints(queryText = '', fallbackBudget = null) {
  const lower = String(queryText || '').toLowerCase();
  const skuMatches = String(queryText || '').toUpperCase().match(/\b[A-Z]{2,4}-\d{2,4}\b/g) || [];

  let maxPrice = fallbackBudget ? Number(fallbackBudget) : null;
  const budgetMatch = lower.match(
    /(?:di\s*bawah|under|max|maksimal|budget|kurang\s*dari)\s*(?:rp\.?\s*)?(\d+(?:[.,]\d+)?)\s*(rb|ribu|k|jt|juta)?/
  );
  if (budgetMatch) {
    let val = Number(budgetMatch[1].replace(',', '.'));
    const unit = budgetMatch[2];
    if (unit === 'rb' || unit === 'ribu' || unit === 'k') val *= 1000;
    else if (unit === 'jt' || unit === 'juta') val *= 1000000;
    else if (val < 1000) val *= 1000;
    if (Number.isFinite(val) && val > 0) maxPrice = val;
  }

  const wantsAllInCategory = /\b(semua|daftar|list|seluruh|lengkap)\b/.test(lower);

  return {
    skus: Array.from(new Set(skuMatches)),
    maxPrice,
    wantsAllInCategory,
    tokens: expandQueryTokens(queryText),
  };
}

export function searchCatalogProducts(products = TALAKA_PRODUCTS, queryText = '', options = {}) {
  const { limit = 8, maxBudget = null, activePageContext = '', history = [] } = options;
  const { skus, maxPrice, wantsAllInCategory, tokens } = extractSearchConstraints(
    queryText,
    maxBudget
  );

  // Kumpulkan SKU dari halaman aktif & riwayat chat terbaru agar konteks tetap nyambung
  const contextText = [
    activePageContext,
    ...(history || []).slice(-4).map((m) => m?.content || ''),
  ].join(' ');
  const contextSkus = new Set(
    (contextText.toUpperCase().match(/\b[A-Z]{2,4}-\d{2,4}\b/g) || [])
  );

  const scored = products.map((p) => {
    let score = 0;
    const skuUpper = String(p.sku || '').toUpperCase();
    const haystack = [
      p.sku,
      p.name,
      p.category,
      p.material,
      p.style,
      p.occasions,
      p.fit,
      p.pairWith,
      Object.keys(p.sizes || {}).join(' '),
    ]
      .join(' ')
      .toLowerCase();

    if (skus.includes(skuUpper)) score += 100;
    if (contextSkus.has(skuUpper)) score += 30;

    for (const tok of tokens) {
      if (skuUpper.toLowerCase() === tok) score += 80;
      else if (p.name.toLowerCase().includes(tok)) score += 14;
      else if (p.category.toLowerCase().includes(tok)) score += 10;
      else if (haystack.includes(tok)) score += 4;
    }

    if (maxPrice && Number(p.price) > maxPrice) {
      score -= 40;
    } else if (maxPrice && Number(p.price) <= maxPrice) {
      score += 6;
    }

    return { product: p, score };
  });

  scored.sort((a, b) => b.score - a.score);

  const positive = scored.filter((item) => item.score > 0).map((item) => item.product);
  const cap = wantsAllInCategory ? Math.min(products.length, 24) : limit;

  if (positive.length > 0) {
    return positive.slice(0, cap);
  }

  // Fallback jika query masih umum (misal sapaan): ambil 6 item representatif lintas kategori
  const byCategory = [];
  const seenCats = new Set();
  for (const p of products) {
    if (!seenCats.has(p.category)) {
      seenCats.add(p.category);
      byCategory.push(p);
    }
    if (byCategory.length >= Math.min(limit, 6)) break;
  }
  return byCategory;
}

export function checkProductStock(
  products = TALAKA_PRODUCTS,
  { sku = '', query = '', color = '', size = '', showExactStock = false } = {}
) {
  const cleanSku = String(sku || '').trim().toUpperCase();
  const cleanQuery = String(query || '').trim().toLowerCase();

  let matched = cleanSku
    ? products.find((p) => String(p.sku || '').toUpperCase() === cleanSku)
    : null;

  if (!matched && cleanQuery) {
    matched =
      products.find((p) => p.name.toLowerCase().includes(cleanQuery)) ||
      searchCatalogProducts(products, cleanQuery, { limit: 1 })[0] ||
      null;
  }

  if (!matched) {
    return {
      found: false,
      message: 'Produk tidak ditemukan di katalog Talaka.',
      suggestions: products.slice(0, 5).map((p) => `${p.name} (${p.sku})`),
    };
  }

  const variants = [];
  for (const [col, sizeMap] of Object.entries(matched.sizes || {})) {
    if (color && !col.toLowerCase().includes(String(color).toLowerCase())) continue;
    const sizeStatuses = {};
    for (const [sz, qty] of Object.entries(sizeMap || {})) {
      if (size && sz.toLowerCase() !== String(size).toLowerCase()) continue;
      sizeStatuses[sz] = formatStockStatus(qty, showExactStock);
    }
    if (Object.keys(sizeStatuses).length > 0) {
      variants.push({ color: col, sizes: sizeStatuses });
    }
  }

  return {
    found: true,
    sku: matched.sku,
    name: matched.name,
    category: matched.category,
    price: matched.price,
    priceFormatted: matched.priceFormatted,
    variants,
  };
}

function formatProductCompact(p, showExactStock) {
  const stockSummary = Object.entries(p.sizes || {})
    .map(([color, sizeMap]) => {
      const items = Object.entries(sizeMap)
        .map(([sz, qty]) => `${sz}: ${formatStockStatus(qty, showExactStock)}`)
        .join(', ');
      return `    * Warna ${color} -> ${items}`;
    })
    .join('\n');

  return [
    `- [${p.sku}] ${p.name} (Kategori: ${p.category}) — ${p.priceFormatted}`,
    `  Bahan: ${p.material} | Fit: ${p.fit} | Ukuran: ${p.measurements}`,
    `  Gaya & Acara: ${p.style} (${p.occasions}) | Padanan: ${p.pairWith}`,
    `  Tips proporsi: ${p.proportionTip} | Catatan jujur: ${p.honestNote}`,
    `  Stok live:`,
    stockSummary,
  ].join('\n');
}

export function buildRelevantCatalogKnowledge({
  products = TALAKA_PRODUCTS,
  queryText = '',
  history = [],
  activePageContext = '',
  showExactStock = false,
  maxBudget = null,
  limit = 8,
} = {}) {
  const sizeLines = TALAKA_SIZE_CHART.map(
    (row) => `- ${row.size}: TB ${row.tb} | BB ${row.bb} (${row.note})`
  ).join('\n');

  const shoeSizeLines = TALAKA_SHOE_SIZE_CHART.map(
    (row) => `- EU ${row.size}: Panjang kaki/insole ${row.insole} (${row.note})`
  ).join('\n');

  // Ringkasan indeks kategori dari seluruh katalog (90+ SKU) agar AI tahu cakupan penuh toko
  const catStats = {};
  for (const p of products) {
    if (!catStats[p.category]) {
      catStats[p.category] = { count: 0, min: p.price, max: p.price };
    }
    catStats[p.category].count += 1;
    catStats[p.category].min = Math.min(catStats[p.category].min, p.price);
    catStats[p.category].max = Math.max(catStats[p.category].max, p.price);
  }
  const categorySummary = Object.entries(catStats)
    .map(
      ([cat, info]) =>
        `- ${cat}: ${info.count} produk (Rp${info.min.toLocaleString('id-ID')} - Rp${info.max.toLocaleString('id-ID')})`
    )
    .join('\n');

  const relevantProducts = searchCatalogProducts(products, queryText, {
    limit,
    maxBudget,
    activePageContext,
    history,
  });

  const productLines = relevantProducts
    .map((p) => formatProductCompact(p, showExactStock))
    .join('\n\n');

  return [
    TALAKA_FAQ_TEXT,
    '',
    `RINGKASAN INDEKS KATALOG TALAKA (Total ${products.length} SKU aktif):`,
    categorySummary,
    '',
    'PANDUAN UKURAN PAKAIAN TALAKA (ATASAN REGULAR FIT — ACUAN):',
    sizeLines,
    '',
    'PANDUAN UKURAN SEPATU TALAKA (EU — UNISEX):',
    shoeSizeLines,
    '',
    `PRODUK PALING RELEVAN (${relevantProducts.length} dari ${products.length} SKU):`,
    productLines,
  ].join('\n');
}

export const TALAKA_CATALOG_TOOLS = [
  {
    type: 'function',
    function: {
      name: 'search_catalog',
      description:
        'Cari produk di seluruh katalog Talaka berdasarkan kata kunci, kategori, acara, atau budget maksimal.',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Kata kunci produk, kategori, atau kebutuhan acara' },
          max_price: { type: 'number', description: 'Batas harga maksimal dalam Rupiah (opsional)' },
          limit: { type: 'number', description: 'Jumlah maksimal hasil (default 8)' },
        },
        required: ['query'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'check_product_stock',
      description: 'Cek status stok live varian warna dan ukuran untuk satu produk/SKU Talaka.',
      parameters: {
        type: 'object',
        properties: {
          sku: { type: 'string', description: 'Kode SKU produk (misal KMJ-001, ACC-090)' },
          query: { type: 'string', description: 'Nama produk jika SKU tidak diketahui' },
          color: { type: 'string', description: 'Filter warna (opsional)' },
          size: { type: 'string', description: 'Filter ukuran (opsional)' },
        },
      },
    },
  },
];

export function executeCatalogTool(
  toolName,
  args = {},
  { products = TALAKA_PRODUCTS, showExactStock = false } = {}
) {
  if (toolName === 'search_catalog') {
    const matches = searchCatalogProducts(products, args.query || '', {
      limit: Number(args.limit) || 8,
      maxBudget: args.max_price || null,
    });
    return {
      totalCatalogCount: products.length,
      matchedCount: matches.length,
      products: matches.map((p) => ({
        sku: p.sku,
        name: p.name,
        category: p.category,
        priceFormatted: p.priceFormatted,
        material: p.material,
        fit: p.fit,
        variants: Object.entries(p.sizes || {}).map(([col, szMap]) => ({
          color: col,
          sizes: Object.fromEntries(
            Object.entries(szMap).map(([sz, qty]) => [
              sz,
              formatStockStatus(qty, showExactStock),
            ])
          ),
        })),
      })),
    };
  }

  if (toolName === 'check_product_stock') {
    return checkProductStock(products, {
      sku: args.sku,
      query: args.query,
      color: args.color,
      size: args.size,
      showExactStock,
    });
  }

  return { error: `Unknown tool: ${toolName}` };
}
