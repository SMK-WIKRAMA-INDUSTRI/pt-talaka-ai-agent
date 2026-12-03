import React, { useMemo, useRef, useState } from 'react';
import {
  Activity,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  MessageCircle,
  Minus,
  Package,
  PackagePlus,
  Plus,
  RefreshCw,
  Ruler,
  Shirt,
  Sliders,
  Sparkles,
} from 'lucide-react';
import AddProductModal from './AddProductModal';
import { formatAddProductFeedback } from '../lib/manualProduct';
import {
  COLOR_SWATCHES,
  formatStockStatus,
  getProductTotalStock,
} from '../data/talakaCatalog';
import { recommendSizeForProduct } from '../lib/sizeProfile';

const CATEGORY_ORDER = ['Semua', 'Sepatu', 'Atasan', 'Bawahan', 'Outer', 'Dress', 'Aksesoris'];

function ProductCard({
  product,
  showExactStock,
  isAdminSimMode,
  onUpdateStock,
  onAskProduct,
  sizeProfile,
  onOpenOutfitBuilder,
}) {
  const [selectedColor, setSelectedColor] = useState(product.colors?.[0] || '');
  const colorSizeMap = product.sizes?.[selectedColor] || {};
  const sizeKeys = Object.keys(colorSizeMap);

  const [selectedSize, setSelectedSize] = useState(sizeKeys[0] || '');
  const [showDetails, setShowDetails] = useState(false);

  const recommendedSize = sizeProfile
    ? recommendSizeForProduct(product, selectedColor, sizeProfile)
    : null;
  const activeSize = sizeKeys.includes(selectedSize) ? selectedSize : sizeKeys[0];
  const activeQty = colorSizeMap[activeSize] ?? 0;
  const totalProductStock = getProductTotalStock(product);
  const activeColorHex = COLOR_SWATCHES[selectedColor] || '#E2E8F0';

  const handleSelectColor = (color) => {
    setSelectedColor(color);
    const nextSizes = Object.keys(product.sizes[color] || {});
    if (!nextSizes.includes(selectedSize)) {
      setSelectedSize(nextSizes[0] || '');
    }
  };

  const stockBadge =
    totalProductStock === 0
      ? {
          label: 'STOK HABIS',
          cls: 'bg-rose-50 text-rose-700 border-rose-200',
        }
      : totalProductStock <= 8
        ? {
            label: 'STOK MENIPIS',
            cls: 'bg-amber-50 text-amber-700 border-amber-200',
          }
        : {
            label: 'READY STOCK',
            cls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
          };

  return (
    <article className="group flex flex-col rounded-3xl border border-slate-200/90 bg-white overflow-hidden shadow-xs hover:shadow-md hover:border-slate-300 transition-all">
      {/* Visual Stage */}
      <div className="relative h-56 w-full bg-white border-b border-slate-100 flex items-center justify-center overflow-hidden p-4">
        {/* Top Meta Pills */}
        <div className="absolute top-3.5 left-3.5 right-3.5 z-10 flex items-center justify-between gap-2">
          <span className="rounded-full bg-white/95 border border-slate-200 px-2.5 py-0.5 text-[10px] font-mono font-bold text-slate-700 shadow-2xs">
            {product.sku}
          </span>
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[10px] font-mono font-bold ${stockBadge.cls}`}
          >
            {stockBadge.label}
          </span>
        </div>

        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="relative flex flex-col items-center justify-center w-full h-full rounded-2xl bg-gradient-to-br from-white via-slate-50 to-slate-100/80 border border-slate-200/60">
            <div
              className="w-20 h-20 rounded-2xl border border-slate-200/90 shadow-sm flex items-center justify-center transition-colors duration-300"
              style={{ backgroundColor: activeColorHex }}
            >
              <Shirt
                className={`w-9 h-9 ${
                  ['Hitam', 'Charcoal', 'Navy', 'Espresso', 'Crimson Gold', 'Obsidian Red'].includes(
                    selectedColor
                  )
                    ? 'text-white/90'
                    : 'text-slate-800/80'
                }`}
              />
            </div>
            <div className="mt-3 flex items-center gap-1.5 rounded-full bg-white/90 border border-slate-200 px-3 py-0.5 text-[10px] font-mono font-semibold text-slate-600">
              <span>{product.category.toUpperCase()}</span>
              <span>·</span>
              <span>{product.fit}</span>
            </div>
          </div>
        )}

        {/* Bottom Subtle Badge */}
        {product.badge && (
          <span className="absolute bottom-3 left-3.5 rounded-full bg-slate-900/90 text-white px-2.5 py-0.5 text-[10px] font-semibold tracking-wide">
            {product.badge}
          </span>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 p-5 flex flex-col gap-4">
        {/* Title & Price */}
        <div className="space-y-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-base font-extrabold tracking-tight text-slate-950 leading-snug">
              {product.name}
            </h3>
            <span className="shrink-0 text-sm font-extrabold text-[#9E7B66]">
              {product.priceFormatted}
            </span>
          </div>
          <p className="text-xs text-slate-500 line-clamp-1">
            {product.material}
          </p>
        </div>

        {/* Color Selector */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-mono font-semibold text-slate-500">WARNA</span>
            <span className="font-semibold text-slate-800">{selectedColor}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {product.colors.map((color) => {
              const isSelected = color === selectedColor;
              const hex = COLOR_SWATCHES[color] || '#CBD5E1';
              return (
                <button
                  key={color}
                  type="button"
                  onClick={() => handleSelectColor(color)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                    isSelected
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-400'
                  }`}
                >
                  <span
                    className="h-3 w-3 rounded-full border border-black/15 shrink-0"
                    style={{ backgroundColor: hex }}
                  />
                  <span>{color}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Size & Live Stock Grid */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-mono font-semibold text-slate-500">
              UKURAN &amp; STOK LIVE
            </span>
            <span
              className={`font-semibold ${
                activeQty === 0
                  ? 'text-rose-600'
                  : activeQty <= 3
                    ? 'text-amber-600'
                    : 'text-emerald-700'
              }`}
            >
              {activeSize}: {formatStockStatus(activeQty, showExactStock)}
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {sizeKeys.map((sz) => {
              const qty = colorSizeMap[sz] ?? 0;
              const isSelected = sz === activeSize;
              const isOut = qty <= 0;
              const isLow = qty > 0 && qty <= 3;

              return (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setSelectedSize(sz)}
                  className={`relative rounded-xl border px-2.5 py-1.5 text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                    isSelected
                      ? 'border-slate-900 bg-slate-900 text-white shadow-2xs'
                      : isOut
                        ? 'border-slate-200 bg-slate-50 text-slate-400 line-through hover:border-slate-300'
                        : 'border-slate-200 bg-white text-slate-800 hover:border-slate-400'
                  }`}
                >
                  <span>{sz}</span>
                  <span
                    className={`text-[10px] font-mono font-semibold ${
                      isSelected
                        ? isOut
                          ? 'text-rose-300'
                          : isLow
                            ? 'text-amber-300'
                            : 'text-emerald-300'
                        : isOut
                          ? 'text-rose-400 no-underline'
                          : isLow
                            ? 'text-amber-600'
                            : 'text-emerald-600'
                    }`}
                  >
                    {isOut
                      ? '0'
                      : showExactStock
                        ? `${qty}`
                        : isLow
                          ? '≤3'
                          : '✓'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Admin Stock Simulator Controls */}
        {isAdminSimMode && (
          <div className="rounded-2xl border border-[#9E7B66]/30 bg-[#9E7B66]/5 px-3 py-2.5 flex items-center justify-between gap-2">
            <div className="text-[11px] leading-tight">
              <div className="font-mono font-bold text-slate-900">
                UBAH STOK ({selectedColor} · {activeSize})
              </div>
              <div className="text-[10px] text-slate-600">
                Saat ini: <strong>{activeQty} pcs</strong> (langsung terbaca AI)
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() =>
                  onUpdateStock(product.sku, selectedColor, activeSize, -1)
                }
                disabled={activeQty <= 0}
                aria-label="Kurangi stok"
                className="h-7 w-7 rounded-lg border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 disabled:opacity-40 flex items-center justify-center cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-7 text-center font-mono text-xs font-bold text-slate-900">
                {activeQty}
              </span>
              <button
                type="button"
                onClick={() =>
                  onUpdateStock(product.sku, selectedColor, activeSize, 1)
                }
                aria-label="Tambah stok"
                className="h-7 w-7 rounded-lg border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Expandable Specs & Honest Note */}
        <div>
          <button
            type="button"
            onClick={() => setShowDetails((prev) => !prev)}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-slate-900 cursor-pointer"
          >
            <span>Detail Ukuran, Gaya &amp; Catatan Jujur</span>
            {showDetails ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>

          {showDetails && (
            <div className="mt-2 rounded-2xl border border-slate-100 bg-slate-50/90 p-3 space-y-1.5 text-[11px] text-slate-600 leading-relaxed">
              <div>
                <strong className="text-slate-800">Ukuran Fisik:</strong>{' '}
                {product.measurements}
              </div>
              <div>
                <strong className="text-slate-800">Gaya &amp; Acara:</strong>{' '}
                {product.style} ({product.occasions})
              </div>
              <div>
                <strong className="text-slate-800">Padanan:</strong>{' '}
                {product.pairWith}
              </div>
              <div className="pt-1 border-t border-slate-200/80 text-slate-700">
                <strong className="text-[#9E7B66]">Catatan Jujur Talaka:</strong>{' '}
                {product.honestNote}
              </div>
            </div>
          )}
        </div>

        {/* Size Memory Recommendation Pill */}
        {recommendedSize && (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-[#E6DDD4] bg-[#FDF8F5] px-3 py-1.5 text-[11px]">
            <span className="inline-flex items-center gap-1 text-[#7F5E4A] font-semibold">
              <Ruler className="w-3 h-3 text-[#9E7B66]" />
              Rekomendasi TB/BB kamu:
            </span>
            <button
              type="button"
              onClick={() => setSelectedSize(recommendedSize)}
              className="rounded-lg bg-[#9E7B66] px-2 py-0.5 font-mono text-[10px] font-bold text-white hover:bg-[#7F5E4A] transition cursor-pointer"
            >
              Pakai {recommendedSize}
            </button>
          </div>
        )}

        {/* Action CTA */}
        <div className="mt-auto pt-1 flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              onAskProduct(product, selectedColor, recommendedSize || activeSize)
            }
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-2xl bg-slate-900 px-3.5 py-2.5 text-xs font-bold text-white hover:bg-black transition cursor-pointer shadow-xs"
          >
            <MessageCircle className="w-3.5 h-3.5 text-[#9E7B66]" />
            <span>Tanya Kak Tala</span>
          </button>
          {onOpenOutfitBuilder && (
            <button
              type="button"
              onClick={() => onOpenOutfitBuilder(product)}
              className="inline-flex items-center justify-center gap-1 rounded-2xl border border-[#E6DDD4] bg-[#FDF8F5] px-3 py-2.5 text-xs font-bold text-[#7F5E4A] hover:border-[#9E7B66] hover:bg-[#F5EFEB] transition cursor-pointer shrink-0"
              title="Padukan menjadi 1 set outfit lengkap (hemat 10%)"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#9E7B66]" />
              <span>Mix</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

function ProductRowCarousel({
  title,
  subtitle,
  items,
  showExactStock,
  isAdminSimMode,
  onUpdateStock,
  onAskProduct,
  sizeProfile,
  onOpenOutfitBuilder,
}) {
  const scrollRef = useRef(null);

  const scroll = (direction) => {
    if (scrollRef.current) {
      const scrollAmount = direction === 'left' ? -360 : 360;
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  if (!items || items.length === 0) return null;

  return (
    <div className="space-y-4">
      {/* Row Header with navigation buttons */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <span>{title}</span>
            <span className="text-xs font-mono font-bold text-slate-400 bg-slate-100 rounded-full px-2.5 py-0.5">
              {items.length} Produk
            </span>
          </h3>
          {subtitle && (
            <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
          )}
        </div>

        {/* Scroll Buttons */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => scroll('left')}
            className="w-8 h-8 rounded-full border border-slate-200 bg-white shadow-2xs hover:bg-slate-50 hover:border-slate-300 flex items-center justify-center text-slate-600 transition cursor-pointer"
            aria-label="Scroll left"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => scroll('right')}
            className="w-8 h-8 rounded-full border border-slate-200 bg-white shadow-2xs hover:bg-slate-50 hover:border-slate-300 flex items-center justify-center text-slate-600 transition cursor-pointer"
            aria-label="Scroll right"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Horizontal Scrollable Row */}
      <div
        ref={scrollRef}
        className="flex gap-4 sm:gap-6 overflow-x-auto pb-4 pt-1 scroll-smooth snap-x snap-mandatory no-scrollbar"
        style={{
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
        }}
      >
        {items.map((product) => (
          <div
            key={product.sku}
            className="w-[272px] sm:w-[350px] shrink-0 snap-start"
          >
            <ProductCard
              product={product}
              showExactStock={showExactStock}
              isAdminSimMode={isAdminSimMode}
              onUpdateStock={onUpdateStock}
              onAskProduct={onAskProduct}
              sizeProfile={sizeProfile}
              onOpenOutfitBuilder={onOpenOutfitBuilder}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ProductCatalogSection({
  products = [],
  showExactStock = false,
  isAdmin = false,
  onOpenLogin,
  onUpdateStock,
  onResetProducts,
  onAddProduct,
  onAskProduct,
  sizeProfile = null,
  onOpenSizeProfile,
  onOpenOutfitBuilder,
}) {
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [isAdminSimMode, setIsAdminSimMode] = useState(false);
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [catalogNotice, setCatalogNotice] = useState('');
  const canEditStock = isAdmin && isAdminSimMode;

  const categories = useMemo(() => {
    const present = new Set(products.map((p) => p.category).filter(Boolean));
    const ordered = CATEGORY_ORDER.filter((c) => c === 'Semua' || present.has(c));
    const extras = [...present].filter((c) => !CATEGORY_ORDER.includes(c));
    return [...ordered, ...extras];
  }, [products]);

  const filteredProducts = useMemo(() => {
    if (selectedCategory === 'Semua') return products;
    return products.filter((p) => p.category === selectedCategory);
  }, [products, selectedCategory]);

  const totalAvailableUnits = useMemo(
    () => products.reduce((sum, p) => sum + getProductTotalStock(p), 0),
    [products]
  );

  return (
    <section
      id="katalog-produk"
      className="relative py-24 bg-white"
    >
      {/* Soft diffused mist transition from Hero section */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-12 h-24 bg-gradient-to-b from-transparent via-white/85 to-white blur-md"
      />
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 space-y-10">
        {/* Header & Live Sync Banner */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1 text-xs font-mono font-semibold text-slate-700 shadow-2xs">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>LIVE_INVENTORY_SYNC</span>
              <span className="text-slate-300">|</span>
              <span className="text-[#9E7B66]">SINGLE SOURCE OF TRUTH</span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-950">
              Etalase Produk &amp; Stok Live Talaka
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Semua harga, warna, ukuran, dan ketersediaan stok di etalase ini
              dibaca langsung oleh <strong>Kak Tala AI</strong>. Tidak ada
              selisih data antara stok toko dan jawaban chatbot.
            </p>
          </div>

          {/* Live Summary & Admin Stock Sim Toggle */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs">
              <Package className="w-4 h-4 text-[#9E7B66]" />
              <span className="font-mono font-bold text-slate-900">
                {products.length} SKU
              </span>
              <span className="text-slate-300">·</span>
              <span className="text-slate-600 font-medium">
                {totalAvailableUnits} pcs tersedia
              </span>
            </div>

            {isAdmin ? (
              <>
                <button
                  type="button"
                  onClick={() => setIsAdminSimMode((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 rounded-2xl border px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                    canEditStock
                      ? 'border-slate-900 bg-slate-900 text-white shadow-xs'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                  }`}
                >
                  <Sliders className="w-3.5 h-3.5" />
                  <span>
                    {canEditStock ? 'Kelola Stok: AKTIF' : 'Kelola Stok Live'}
                  </span>
                </button>

                {canEditStock && (
                  <>
                    {onAddProduct && (
                      <button
                        type="button"
                        onClick={() => {
                          setCatalogNotice('');
                          setShowAddProductModal(true);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-2xl border border-[#7F5E4A] bg-[#7F5E4A] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#6B4E3D] focus-visible:ring-2 focus-visible:ring-[#7F5E4A]/40 focus-visible:outline-none transition cursor-pointer"
                      >
                        <PackagePlus className="w-3.5 h-3.5" />
                        <span>Tambah Produk</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={onResetProducts}
                      className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                      title="Kembalikan stok awal"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Reset</span>
                    </button>
                  </>
                )}
              </>
            ) : (
              onOpenLogin && (
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 hover:border-slate-400 hover:text-slate-900 transition cursor-pointer"
                >
                  <Sliders className="w-3.5 h-3.5" />
                  <span>Login Admin (Kelola Stok)</span>
                </button>
              )
            )}
          </div>
        </div>

        {catalogNotice && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 flex items-center justify-between gap-2 text-xs font-semibold text-emerald-900">
            <span>{catalogNotice}</span>
            <button
              type="button"
              onClick={() => setCatalogNotice('')}
              className="text-emerald-700 hover:text-emerald-950 font-bold cursor-pointer"
            >
              ×
            </button>
          </div>
        )}

        {/* Notice when Admin Sim Mode Active */}
        {canEditStock && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-900">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                <strong>Mode Simulasi Admin Toko aktif:</strong> Klik{' '}
                <code className="font-mono font-bold">−</code> /{' '}
                <code className="font-mono font-bold">+</code> pada kartu produk
                untuk mengubah stok, lalu klik <strong>Tanya Kak Tala</strong>{' '}
                untuk membuktikan bot langsung membaca stok terbaru!
              </span>
            </div>
            <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold text-emerald-700">
              <Sparkles className="w-3 h-3" />
              SYNCED_TO_AI
            </span>
          </div>
        )}

        {/* Category Filter Tabs + Size Memory Trigger */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => {
              const isActive = cat === selectedCategory;
              const count =
                cat === 'Semua'
                  ? products.length
                  : products.filter((p) => p.category === cat).length;

              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full px-4 py-1.5 text-xs font-bold transition cursor-pointer border ${
                    isActive
                      ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-white hover:border-slate-300'
                  }`}
                >
                  {cat}{' '}
                  <span
                    className={`ml-1 font-mono text-[10px] ${
                      isActive ? 'text-slate-300' : 'text-slate-400'
                    }`}
                  >
                    ({count})
                  </span>
                </button>
              );
            })}
          </div>

          {onOpenSizeProfile && (
            <button
              type="button"
              onClick={onOpenSizeProfile}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                sizeProfile
                  ? 'border-[#9E7B66] bg-[#FDF8F5] text-[#7F5E4A]'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-[#9E7B66]'
              }`}
            >
              <Ruler className="w-3.5 h-3.5 text-[#9E7B66]" />
              <span>
                {sizeProfile
                  ? `Ukuran Saya: ${sizeProfile.heightCm || '-'}cm / ${sizeProfile.weightKg || '-'}kg`
                  : 'Atur Ukuran TB/BB'}
              </span>
            </button>
          )}
        </div>

        {/* Product Grid -> 2 Horizontal Scroll Rows (Max 10 items each) */}
        {filteredProducts.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-500">
            Tidak ada produk untuk kategori ini.
          </div>
        ) : (
          <div className="space-y-10">
            {/* Row 1: Maksimal 6 produk pilihan */}
            <ProductRowCarousel
              title="Koleksi Pilihan &amp; Unggulan"
              subtitle="Geser ke samping untuk melihat produk lainnya"
              items={filteredProducts.slice(0, 6)}
              showExactStock={showExactStock}
              isAdminSimMode={canEditStock}
              onUpdateStock={onUpdateStock}
              onAskProduct={onAskProduct}
              sizeProfile={sizeProfile}
              onOpenOutfitBuilder={onOpenOutfitBuilder}
            />

            {/* Row 2: Maksimal 4 produk rekomendasi tambahan */}
            {filteredProducts.length > 6 && (
              <ProductRowCarousel
                title="Rekomendasi Lainnya"
                subtitle="Pilihan outfit tambahan untuk melengkapi gayamu"
                items={filteredProducts.slice(6, 10)}
                showExactStock={showExactStock}
                isAdminSimMode={canEditStock}
                onUpdateStock={onUpdateStock}
                onAskProduct={onAskProduct}
                sizeProfile={sizeProfile}
                onOpenOutfitBuilder={onOpenOutfitBuilder}
              />
            )}
          </div>
        )}
      </div>

      {showAddProductModal && onAddProduct && (
        <AddProductModal
          isOpen={showAddProductModal}
          onClose={() => setShowAddProductModal(false)}
          products={products}
          onSubmitProduct={async (newProduct) => {
            const res = await onAddProduct(newProduct);
            if (res?.ok !== false) {
              setSelectedCategory('Semua');
              setCatalogNotice(formatAddProductFeedback(newProduct, res));
            }
            return res;
          }}
        />
      )}
    </section>
  );
}
