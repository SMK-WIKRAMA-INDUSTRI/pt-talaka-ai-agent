import React, { useMemo, useState } from 'react';
import {
  Check,
  MessageCircle,
  Ruler,
  ShoppingBag,
  Shuffle,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';
import { recommendSizeForProduct } from '../lib/sizeProfile';

const BUNDLE_DISCOUNT_RATE = 0.1;

function formatRp(num) {
  return `Rp${Math.round(Number(num) || 0).toLocaleString('id-ID')}`;
}

function getDefaultColor(product) {
  return (
    product?.colors?.find((c) => {
      const sm = product.sizes?.[c] || {};
      return Object.values(sm).some((v) => Number(v) > 0);
    }) ||
    product?.colors?.[0] ||
    ''
  );
}

function getComplementaryCategories(baseCategory) {
  const cat = (baseCategory || '').toLowerCase();
  if (cat === 'sepatu') return ['Atasan', 'Bawahan'];
  if (cat === 'atasan') return ['Bawahan', 'Sepatu'];
  if (cat === 'bawahan') return ['Atasan', 'Sepatu'];
  if (cat === 'outer' || cat === 'outerwear') return ['Atasan', 'Bawahan', 'Sepatu'];
  if (cat === 'dress' || cat === 'muslim') return ['Sepatu', 'Aksesoris'];
  return ['Atasan', 'Bawahan', 'Sepatu'];
}

function pickInitialBundleProducts(baseProduct, allProducts) {
  if (!baseProduct || !Array.isArray(allProducts)) return [];
  const chosen = [baseProduct];
  const usedSkus = new Set([baseProduct.sku]);
  const targetCats = getComplementaryCategories(baseProduct.category);
  const maxItems = 1 + targetCats.length;

  // 1. Prioritaskan SKU yang disebut di pairWith selama kategorinya sesuai & belum terisi
  const pairText = String(baseProduct.pairWith || '');
  const skuMatches = pairText.match(/[A-Z]{2,4}-\d{3}/g) || [];
  for (const sku of skuMatches) {
    if (chosen.length >= maxItems) break;
    if (usedSkus.has(sku)) continue;
    const found = allProducts.find((p) => p.sku === sku);
    if (!found) continue;
    const foundCat = (found.category || '').toLowerCase();
    const isTargetCat = targetCats.some((c) => c.toLowerCase() === foundCat);
    const alreadyHasCat = chosen.some(
      (p) => (p.category || '').toLowerCase() === foundCat
    );
    if (isTargetCat && !alreadyHasCat) {
      chosen.push(found);
      usedSkus.add(found.sku);
    }
  }

  // 2. Lengkapi semua kategori komplementer (termasuk Bawahan/Celana) agar full atas-bawah
  for (const cat of targetCats) {
    if (chosen.some((p) => (p.category || '').toLowerCase() === cat.toLowerCase())) {
      continue;
    }
    const candidate = allProducts.find(
      (p) =>
        !usedSkus.has(p.sku) &&
        (p.category || '').toLowerCase() === cat.toLowerCase()
    );
    if (candidate) {
      chosen.push(candidate);
      usedSkus.add(candidate.sku);
    }
  }

  return chosen;
}

function buildInitialSlots(baseProduct, products, sizeProfile) {
  const picked = pickInitialBundleProducts(baseProduct, products);
  return picked.map((product, index) => {
    const color = getDefaultColor(product);
    const size = recommendSizeForProduct(product, color, sizeProfile) || '';
    return {
      slotId: index,
      isBase: index === 0,
      included: true,
      product,
      color,
      size,
    };
  });
}

function OutfitBuilderSession({
  baseProduct,
  products,
  sizeProfile,
  onClose,
  onOpenSizeProfile,
  onCheckoutBundle,
  onAskBundleInChat,
}) {
  const [slots, setSlots] = useState(() =>
    buildInitialSlots(baseProduct, products, sizeProfile)
  );

  const selectedSlots = useMemo(
    () => slots.filter((s) => s.included),
    [slots]
  );

  const subtotal = useMemo(
    () => selectedSlots.reduce((sum, s) => sum + (Number(s.product.price) || 0), 0),
    [selectedSlots]
  );

  const hasBundleDiscount = selectedSlots.length >= 2;
  const discountAmount = hasBundleDiscount
    ? Math.round(subtotal * BUNDLE_DISCOUNT_RATE)
    : 0;
  const finalTotal = subtotal - discountAmount;

  const toggleSlot = (slotId) => {
    setSlots((prev) =>
      prev.map((s) => (s.slotId === slotId ? { ...s, included: !s.included } : s))
    );
  };

  const handleChangeColor = (slotId, nextColor) => {
    setSlots((prev) =>
      prev.map((s) => {
        if (s.slotId !== slotId) return s;
        const nextSize =
          recommendSizeForProduct(s.product, nextColor, sizeProfile) || '';
        return { ...s, color: nextColor, size: nextSize };
      })
    );
  };

  const handleChangeSize = (slotId, nextSize) => {
    setSlots((prev) =>
      prev.map((s) => (s.slotId === slotId ? { ...s, size: nextSize } : s))
    );
  };

  const handleSwapProduct = (slotId) => {
    setSlots((prev) => {
      const current = prev.find((s) => s.slotId === slotId);
      if (!current) return prev;
      const usedOtherSkus = new Set(
        prev.filter((s) => s.slotId !== slotId).map((s) => s.product.sku)
      );
      const sameCategoryPool = products.filter(
        (p) =>
          p.category === current.product.category && !usedOtherSkus.has(p.sku)
      );
      const pool =
        sameCategoryPool.length > 1
          ? sameCategoryPool
          : products.filter((p) => !usedOtherSkus.has(p.sku));

      if (pool.length <= 1) return prev;
      const curIdx = pool.findIndex((p) => p.sku === current.product.sku);
      const nextProduct = pool[(curIdx + 1) % pool.length];
      const nextColor = getDefaultColor(nextProduct);
      const nextSize =
        recommendSizeForProduct(nextProduct, nextColor, sizeProfile) || '';

      return prev.map((s) =>
        s.slotId === slotId
          ? {
              ...s,
              product: nextProduct,
              color: nextColor,
              size: nextSize,
              included: true,
            }
          : s
      );
    });
  };

  const handleCheckout = () => {
    if (selectedSlots.length === 0) return;
    const bundleItems = selectedSlots.map((s) => ({
      sku: s.product.sku,
      name: s.product.name,
      image: s.product.image,
      color: s.color,
      size: s.size,
      qty: 1,
      price: s.product.price,
    }));
    onCheckoutBundle?.({
      items: bundleItems,
      subtotal,
      discountAmount,
      finalTotal,
      hasBundleDiscount,
    });
    onClose();
  };

  const handleAskInChat = () => {
    if (selectedSlots.length === 0) return;
    const summary = selectedSlots
      .map(
        (s) =>
          `${s.product.name} (${s.product.sku}, warna ${s.color}, ukuran ${s.size})`
      )
      .join(' + ');
    onAskBundleInChat?.(
      `Kak Tala, tolong review kecocokan set Outfit Builder ini buat aku dong: ${summary}. Apakah perpaduan warna, proporsi, dan ukurannya sudah pas?`
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-2 sm:p-4">
      <div className="w-full max-w-2xl max-h-[92dvh] rounded-3xl bg-white border border-slate-200 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-4 sm:px-6 py-4 border-b border-slate-100 bg-[#FDF8F5] flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#9E7B66] px-2.5 py-0.5 text-[10px] font-mono font-bold text-white">
                <Sparkles className="w-3 h-3" />
                OUTFIT BUILDER
              </span>
              {hasBundleDiscount && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                  <Tag className="w-2.5 h-2.5" />
                  Hemat 10%
                </span>
              )}
            </div>
            <h3 className="text-sm sm:text-base font-bold text-slate-950 mt-1 truncate">
              Mix &amp; Match 1 Set Lengkap
            </h3>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenSizeProfile}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E6DDD4] bg-white px-3 py-1.5 text-[11px] font-bold text-slate-800 hover:border-[#9E7B66] transition cursor-pointer"
            >
              <Ruler className="w-3.5 h-3.5 text-[#9E7B66]" />
              <span className="hidden sm:inline">
                {sizeProfile
                  ? `${sizeProfile.heightCm || '-'}cm / ${sizeProfile.weightKg || '-'}kg`
                  : 'Atur TB/BB'}
              </span>
              <span className="sm:hidden">
                {sizeProfile ? 'Ukuran ✓' : 'TB/BB'}
              </span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup Outfit Builder"
              className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Slots */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3">
          {slots.map((slot) => {
            const { product, color, size, included, isBase } = slot;
            const sizeMap = product.sizes?.[color] || {};
            const sizeKeys = Object.keys(sizeMap);

            return (
              <div
                key={slot.slotId}
                className={`rounded-2xl border p-3.5 transition ${
                  included
                    ? 'border-slate-200 bg-white shadow-2xs'
                    : 'border-slate-100 bg-slate-50/70 opacity-60'
                }`}
              >
                <div className="flex items-start gap-3">
                  {/* Checkbox + Thumbnail */}
                  <button
                    type="button"
                    onClick={() => toggleSlot(slot.slotId)}
                    aria-label={included ? 'Hapus dari set' : 'Masukkan ke set'}
                    className={`mt-1 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 cursor-pointer transition ${
                      included
                        ? 'bg-slate-900 border-slate-900 text-white'
                        : 'bg-white border-slate-300 text-transparent'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>

                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover border border-slate-100 shrink-0 bg-slate-50"
                  />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[10px] font-mono font-bold text-[#9E7B66] uppercase">
                            {isBase ? 'ITEM UTAMA' : product.category}
                          </span>
                          <span className="text-[10px] font-mono text-slate-400">
                            {product.sku}
                          </span>
                        </div>
                        <h4 className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                          {product.name}
                        </h4>
                        <div className="text-xs font-extrabold text-slate-950 mt-0.5">
                          {formatRp(product.price)}
                        </div>
                      </div>

                      {!isBase && (
                        <button
                          type="button"
                          onClick={() => handleSwapProduct(slot.slotId)}
                          className="shrink-0 inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                          title="Ganti dengan item lain di kategori ini"
                        >
                          <Shuffle className="w-3 h-3 text-[#9E7B66]" />
                          <span>Ganti</span>
                        </button>
                      )}
                    </div>

                    {/* Color & Size Pickers */}
                    {included && (
                      <div className="mt-2.5 flex flex-wrap items-center gap-2">
                        <select
                          aria-label={`Pilih warna ${product.name}`}
                          value={color}
                          onChange={(e) =>
                            handleChangeColor(slot.slotId, e.target.value)
                          }
                          className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:border-[#9E7B66] focus:outline-none"
                        >
                          {(product.colors || []).map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>

                        <select
                          aria-label={`Pilih ukuran ${product.name}`}
                          value={size}
                          onChange={(e) =>
                            handleChangeSize(slot.slotId, e.target.value)
                          }
                          className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-mono font-bold text-slate-800 focus:border-[#9E7B66] focus:outline-none"
                        >
                          {sizeKeys.map((sz) => {
                            const qty = Number(sizeMap[sz]) || 0;
                            return (
                              <option key={sz} value={sz} disabled={qty <= 0}>
                                {sz} {qty <= 0 ? '(Habis)' : ''}
                              </option>
                            );
                          })}
                        </select>

                        {sizeProfile && size && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#FDF8F5] border border-[#E6DDD4] px-2 py-0.5 text-[10px] font-semibold text-[#9E7B66]">
                            <Sparkles className="w-2.5 h-2.5" />
                            Pas TB/BB kamu
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer Summary & CTAs */}
        <div className="px-4 sm:px-6 py-4 border-t border-slate-200 bg-slate-50/90 space-y-3 shrink-0">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-600 font-medium">
              {selectedSlots.length} item dipilih
              {hasBundleDiscount && (
                <span className="ml-1.5 text-emerald-700 font-bold">
                  (Hemat {formatRp(discountAmount)})
                </span>
              )}
            </span>
            <div className="text-right">
              {hasBundleDiscount && (
                <span className="text-[11px] text-slate-400 line-through mr-2">
                  {formatRp(subtotal)}
                </span>
              )}
              <span className="text-base font-black text-slate-950">
                {formatRp(finalTotal)}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <button
              type="button"
              onClick={handleAskInChat}
              disabled={selectedSlots.length === 0}
              className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-100 disabled:opacity-40 transition cursor-pointer"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#9E7B66]" />
              <span>Review Kak Tala</span>
            </button>
            <button
              type="button"
              onClick={handleCheckout}
              disabled={selectedSlots.length === 0}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-2xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-black disabled:opacity-40 transition cursor-pointer shadow-xs"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-[#D6B7A5]" />
              <span>
                Checkout {selectedSlots.length > 1 ? 'Bundle 1 Set' : 'Sekarang'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function OutfitBuilderModal({
  isOpen,
  onClose,
  baseProduct,
  products,
  sizeProfile,
  onOpenSizeProfile,
  onCheckoutBundle,
  onAskBundleInChat,
}) {
  if (!isOpen || !baseProduct) return null;
  return (
    <OutfitBuilderSession
      key={`${baseProduct.sku}-${sizeProfile?.updatedAt || 'none'}`}
      baseProduct={baseProduct}
      products={products}
      sizeProfile={sizeProfile}
      onClose={onClose}
      onOpenSizeProfile={onOpenSizeProfile}
      onCheckoutBundle={onCheckoutBundle}
      onAskBundleInChat={onAskBundleInChat}
    />
  );
}
