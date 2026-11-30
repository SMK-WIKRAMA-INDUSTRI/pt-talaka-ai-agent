const STORAGE_PREFIX = 'talaka_size_profile_v1_';

export const FIT_PREFERENCES = [
  { id: 'slim', label: 'Slim / Pas Badan', desc: 'Potongan rapi mengikuti siluet tubuh' },
  { id: 'regular', label: 'Regular / Nyaman', desc: 'Seimbang, tidak terlalu ketat atau longgar' },
  { id: 'oversize', label: 'Oversize / Santai', desc: 'Lega, jatuh santai ala streetwear' },
];

export const SHOE_SIZE_OPTIONS = ['37', '38', '39', '40', '41', '42', '43', '44', '45'];

function storageKeyFor(username) {
  return `${STORAGE_PREFIX}${(username || 'guest').toLowerCase()}`;
}

export function loadSizeProfile(username) {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(storageKeyFor(username));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || (!parsed.heightCm && !parsed.weightKg && !parsed.shoeSize)) {
      return null;
    }
    return {
      heightCm: parsed.heightCm ? Number(parsed.heightCm) : null,
      weightKg: parsed.weightKg ? Number(parsed.weightKg) : null,
      fitPreference: parsed.fitPreference || 'regular',
      shoeSize: parsed.shoeSize ? String(parsed.shoeSize) : '',
      updatedAt: parsed.updatedAt || null,
    };
  } catch {
    return null;
  }
}

export function saveSizeProfile(username, profile) {
  if (typeof window === 'undefined') return null;
  const clean = {
    heightCm: profile?.heightCm ? Number(profile.heightCm) : null,
    weightKg: profile?.weightKg ? Number(profile.weightKg) : null,
    fitPreference: profile?.fitPreference || 'regular',
    shoeSize: profile?.shoeSize ? String(profile.shoeSize) : '',
    updatedAt: new Date().toISOString(),
  };
  if (!clean.heightCm && !clean.weightKg && !clean.shoeSize) {
    clearSizeProfile(username);
    return null;
  }
  try {
    window.localStorage.setItem(storageKeyFor(username), JSON.stringify(clean));
  } catch {
    // Abaikan jika localStorage penuh
  }
  return clean;
}

export function clearSizeProfile(username) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(storageKeyFor(username));
  } catch {
    // Abaikan
  }
}

/**
 * Menghitung ukuran pakaian dasar (XS - XXL) dari TB (cm), BB (kg), dan preferensi fit.
 */
export function computeBaseApparelSize(profile) {
  if (!profile) return null;
  const h = Number(profile.heightCm) || 0;
  const w = Number(profile.weightKg) || 0;
  if (!h && !w) return null;

  const order = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
  let idx = 2; // default M

  if (w > 0 && h > 0) {
    const score = w * 0.72 + (h - 100) * 0.28;
    if (score < 48) idx = 0; // XS
    else if (score < 56) idx = 1; // S
    else if (score < 66) idx = 2; // M
    else if (score < 76) idx = 3; // L
    else if (score < 88) idx = 4; // XL
    else idx = 5; // XXL
  } else if (w > 0) {
    if (w < 46) idx = 0;
    else if (w < 54) idx = 1;
    else if (w < 64) idx = 2;
    else if (w < 75) idx = 3;
    else if (w < 87) idx = 4;
    else idx = 5;
  } else if (h > 0) {
    if (h < 155) idx = 1;
    else if (h < 168) idx = 2;
    else if (h < 178) idx = 3;
    else idx = 4;
  }

  if (profile.fitPreference === 'oversize' && idx < order.length - 1) {
    idx += 1;
  } else if (profile.fitPreference === 'slim' && idx > 0) {
    idx -= 1;
  }

  return order[idx];
}

/**
 * Memilih ukuran terbaik untuk produk tertentu berdasarkan Size Profile user
 * dan ketersediaan stok pada warna yang dipilih.
 */
export function recommendSizeForProduct(product, color, profile) {
  if (!product) return null;
  const targetColor = color || product.colors?.[0] || '';
  const sizeMap = product.sizes?.[targetColor] || {};
  const availableSizes = Object.keys(sizeMap);
  if (availableSizes.length === 0) return null;

  const isShoe =
    (product.category || '').toLowerCase() === 'sepatu' ||
    availableSizes.every((s) => /^\d{2}$/.test(String(s)));

  if (!profile) {
    return (
      availableSizes.find((sz) => Number(sizeMap[sz]) > 0) || availableSizes[0]
    );
  }

  if (isShoe) {
    let targetShoe = profile.shoeSize ? Number(profile.shoeSize) : null;
    if (!targetShoe && profile.heightCm) {
      if (profile.heightCm < 158) targetShoe = 39;
      else if (profile.heightCm < 166) targetShoe = 40;
      else if (profile.heightCm < 173) targetShoe = 41;
      else if (profile.heightCm < 180) targetShoe = 42;
      else targetShoe = 43;
    }
    if (!targetShoe) {
      return (
        availableSizes.find((sz) => Number(sizeMap[sz]) > 0) || availableSizes[0]
      );
    }
    const exact = String(targetShoe);
    if (availableSizes.includes(exact) && Number(sizeMap[exact]) > 0) {
      return exact;
    }
    // Cari ukuran terdekat yang ready stok
    const readyNumeric = availableSizes
      .filter((sz) => Number(sizeMap[sz]) > 0)
      .sort((a, b) => Math.abs(Number(a) - targetShoe) - Math.abs(Number(b) - targetShoe));
    return readyNumeric[0] || (availableSizes.includes(exact) ? exact : availableSizes[0]);
  }

  // Aksesoris / All Size
  const allSizeKey = availableSizes.find((sz) =>
    /all\s*size|one\s*size|free/i.test(sz)
  );
  if (allSizeKey) return allSizeKey;

  const targetApparel = computeBaseApparelSize(profile);
  if (!targetApparel) {
    return (
      availableSizes.find((sz) => Number(sizeMap[sz]) > 0) || availableSizes[0]
    );
  }

  // Exact match ready
  if (availableSizes.includes(targetApparel) && Number(sizeMap[targetApparel]) > 0) {
    return targetApparel;
  }

  // Cek jarak terdekat di skala standar
  const scale = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
  const targetIdx = scale.indexOf(targetApparel);
  if (targetIdx !== -1) {
    const ready = availableSizes
      .filter((sz) => Number(sizeMap[sz]) > 0 && scale.includes(sz))
      .sort((a, b) => Math.abs(scale.indexOf(a) - targetIdx) - Math.abs(scale.indexOf(b) - targetIdx));
    if (ready[0]) return ready[0];
  }

  return availableSizes.find((sz) => Number(sizeMap[sz]) > 0) || availableSizes[0];
}

/**
 * Membangun string konteks untuk disisipkan ke prompt Chat AI & Voice Call AI.
 */
export function buildSizeProfileContext(profile) {
  if (!profile) return '';
  const parts = [];
  if (profile.heightCm) parts.push(`TB ${profile.heightCm} cm`);
  if (profile.weightKg) parts.push(`BB ${profile.weightKg} kg`);
  if (profile.fitPreference) {
    const label =
      FIT_PREFERENCES.find((f) => f.id === profile.fitPreference)?.label ||
      profile.fitPreference;
    parts.push(`Preferensi Fit: ${label}`);
  }
  if (profile.shoeSize) parts.push(`Ukuran Sepatu: EU ${profile.shoeSize}`);

  const baseApparel = computeBaseApparelSize(profile);
  if (baseApparel) parts.push(`Estimasi Ukuran Pakaian: ${baseApparel}`);

  if (parts.length === 0) return '';
  return `[PROFIL UKURAN TERSIMPAN PELANGGAN (SIZE MEMORY): ${parts.join(', ')}. Gunakan data ini secara otomatis saat merekomendasikan ukuran produk tanpa perlu menanyakan ulang TB/BB kecuali pelanggan ingin mengubahnya.]`;
}
