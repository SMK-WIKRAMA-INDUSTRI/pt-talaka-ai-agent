export const PRODUCT_CATEGORIES = [
  'Atasan',
  'Bawahan',
  'Outer',
  'Dress',
  'Sepatu',
  'Aksesoris',
];

const CATEGORY_SKU_PREFIX = {
  Sepatu: 'SNK',
  Atasan: 'ATN',
  Bawahan: 'BWH',
  Outer: 'OUT',
  Dress: 'DRS',
  Aksesoris: 'ACC',
};

/**
 * Mengembalikan daftar ukuran bawaan sesuai kategori produk.
 */
export function getDefaultSizesForCategory(category) {
  if (category === 'Sepatu') return ['39', '40', '41', '42', '43', '44'];
  if (category === 'Aksesoris') return ['All Size'];
  return ['S', 'M', 'L', 'XL'];
}

/**
 * Menyarankan kode SKU berikutnya yang belum terpakai di katalog.
 */
export function suggestNextSku(category, existingProducts = []) {
  const prefix = CATEGORY_SKU_PREFIX[category] || 'TLK';
  const usedSkus = new Set(
    (existingProducts || []).map((p) => String(p.sku || '').trim().toUpperCase())
  );

  let maxNum = 0;
  for (const prod of existingProducts || []) {
    const match = String(prod.sku || '')
      .trim()
      .toUpperCase()
      .match(/^[A-Z0-9]+-(\d+)$/);
    if (match) {
      const n = Number.parseInt(match[1], 10);
      if (Number.isFinite(n) && n > maxNum) maxNum = n;
    }
  }

  let candidateNum = maxNum + 1;
  let candidate = `${prefix}-${String(candidateNum).padStart(3, '0')}`;
  while (usedSkus.has(candidate)) {
    candidateNum += 1;
    candidate = `${prefix}-${String(candidateNum).padStart(3, '0')}`;
  }
  return candidate;
}

export function formatPriceRupiah(amount) {
  const numeric = Math.max(0, Math.round(Number(amount) || 0));
  return `Rp${numeric.toLocaleString('id-ID')}`;
}

export function sanitizeProductImageUrl(rawUrl) {
  const val = String(rawUrl || '').trim();
  if (!val) return '';
  if (
    val.startsWith('/') ||
    val.startsWith('https://') ||
    val.startsWith('http://') ||
    val.startsWith('data:image/')
  ) {
    return val;
  }
  return '';
}

/**
 * Memvalidasi input form produk manual dan menghasilkan objek produk lengkap sesuai format katalog & DB.
 */
export function buildManualProduct(form = {}, existingProducts = []) {
  const name = String(form.name || '').trim();
  if (!name) {
    return { ok: false, error: 'Nama produk wajib diisi.' };
  }

  const category = String(form.category || '').trim() || 'Atasan';
  const sku = String(form.sku || '')
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '-');

  if (!sku || !/^[A-Z0-9][A-Z0-9_-]{1,29}$/.test(sku)) {
    return {
      ok: false,
      error: 'Kode SKU wajib diisi (huruf/angka/strip, minimal 2 karakter, contoh: ATN-092).',
    };
  }

  const duplicateSku = (existingProducts || []).some(
    (p) => String(p.sku || '').trim().toUpperCase() === sku
  );
  if (duplicateSku) {
    return { ok: false, error: `SKU "${sku}" sudah terdaftar di katalog.` };
  }

  const price = Math.round(Number(String(form.price ?? '').replace(/[^\d]/g, '')) || 0);
  if (price <= 0) {
    return { ok: false, error: 'Harga produk harus lebih besar dari Rp0.' };
  }

  const rawImage = String(form.image || '').trim();
  const image = sanitizeProductImageUrl(rawImage);
  if (rawImage && !image) {
    return {
      ok: false,
      error: 'URL gambar tidak valid. Gunakan link https://, path /images/..., atau upload file gambar.',
    };
  }

  const sizeList = Array.isArray(form.sizeList) && form.sizeList.length > 0
    ? [...new Set(form.sizeList.map((s) => String(s || '').trim()).filter(Boolean))]
    : getDefaultSizesForCategory(category);

  if (sizeList.length === 0) {
    return { ok: false, error: 'Minimal harus ada 1 pilihan ukuran.' };
  }

  const variants = Array.isArray(form.variants) ? form.variants : [];
  const colors = [];
  const sizes = {};

  for (const variant of variants) {
    const colorName = String(variant?.color || '').trim();
    if (!colorName) continue;
    if (colors.some((c) => c.toLowerCase() === colorName.toLowerCase())) {
      return { ok: false, error: `Warna "${colorName}" tidak boleh duplikat.` };
    }
    colors.push(colorName);
    const qtyMap = {};
    for (const sz of sizeList) {
      const parsedQty = Math.max(0, Math.floor(Number(variant?.stocks?.[sz] ?? 0) || 0));
      qtyMap[sz] = parsedQty;
    }
    sizes[colorName] = qtyMap;
  }

  if (colors.length === 0) {
    return { ok: false, error: 'Minimal isi 1 varian warna produk.' };
  }

  const material = String(form.material || '').trim() || 'Katun pilihan Talaka';
  const fit = String(form.fit || '').trim() || 'Regular Fit';

  return {
    ok: true,
    product: {
      sku,
      name,
      category,
      badge: String(form.badge || '').trim(),
      image,
      price,
      priceFormatted: formatPriceRupiah(price),
      material,
      fit,
      colors,
      sizes,
      measurements: String(form.measurements || '').trim(),
      care: String(form.care || '').trim(),
      style: String(form.style || '').trim(),
      occasions: String(form.occasions || '').trim(),
      pairWith: String(form.pairWith || '').trim(),
      proportionTip: String(form.proportionTip || '').trim(),
      honestNote: String(form.honestNote || '').trim(),
      url: '#katalog-produk',
    },
  };
}

export function formatAddProductFeedback(product, res = {}) {
  const label = `Produk "${product.name}" (${product.sku})`;
  if (res.syncedToDb) {
    return `${label} berhasil ditambahkan & tersinkron ke Supabase + Kak Tala AI.`;
  }
  if (res.error) {
    return `${label} tersimpan di katalog lokal, tetapi sinkron Supabase gagal (${res.error}).`;
  }
  return `${label} berhasil ditambahkan ke katalog lokal & Kak Tala AI.`;
}
