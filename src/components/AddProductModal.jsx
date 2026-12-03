import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Image as ImageIcon,
  PackagePlus,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { COLOR_SWATCHES } from '../data/talakaCatalog';
import {
  PRODUCT_CATEGORIES,
  buildManualProduct,
  formatPriceRupiah,
  getDefaultSizesForCategory,
  suggestNextSku,
} from '../lib/manualProduct';

const SWATCH_NAMES = Object.keys(COLOR_SWATCHES);
const MAX_UPLOAD_BYTES = 12 * 1024 * 1024;

function buildDefaultStocks(sizeList, defaultQty = 5) {
  return Object.fromEntries(sizeList.map((sz) => [sz, defaultQty]));
}

/**
 * Mengompres foto produk di sisi browser agar ringan disimpan di localStorage & database.
 */
function compressImageFileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('File harus berupa gambar (JPG, PNG, atau WebP).'));
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      reject(new Error('Ukuran file gambar maksimal 12 MB.'));
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const maxSide = 720;
        const ratio = Math.min(1, maxSide / Math.max(img.width, img.height, 1));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * ratio));
        canvas.height = Math.max(1, Math.round(img.height * ratio));
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      } catch {
        reject(new Error('Gagal memproses file gambar.'));
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('File gambar tidak dapat dibaca browser.'));
    };
    img.src = objectUrl;
  });
}

export default function AddProductModal({
  isOpen,
  onClose,
  products = [],
  onSubmitProduct,
}) {
  const defaultCategory = PRODUCT_CATEGORIES[0];
  const initialSizes = getDefaultSizesForCategory(defaultCategory);

  const [name, setName] = useState('');
  const [category, setCategory] = useState(defaultCategory);
  const [customCategory, setCustomCategory] = useState('');
  const [sku, setSku] = useState(() => suggestNextSku(defaultCategory, products));
  const [skuEdited, setSkuEdited] = useState(false);
  const [price, setPrice] = useState('');
  const [badge, setBadge] = useState('New Arrival');
  const [material, setMaterial] = useState('');
  const [fit, setFit] = useState('Regular Fit');
  const [image, setImage] = useState('');

  const [sizeList, setSizeList] = useState(initialSizes);
  const [newSizeInput, setNewSizeInput] = useState('');
  const [variants, setVariants] = useState([
    { color: 'Hitam', stocks: buildDefaultStocks(initialSizes, 5) },
  ]);

  const [showExtraDetails, setShowExtraDetails] = useState(false);
  const [measurements, setMeasurements] = useState('');
  const [care, setCare] = useState('');
  const [style, setStyle] = useState('');
  const [occasions, setOccasions] = useState('');
  const [pairWith, setPairWith] = useState('');
  const [honestNote, setHonestNote] = useState('');

  const [formError, setFormError] = useState('');
  const [isProcessingImg, setIsProcessingImg] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !isSaving) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSaving, onClose]);

  if (!isOpen) return null;

  const effectiveCategory =
    category === '__custom__' ? customCategory.trim() || 'Lainnya' : category;

  const handleCategoryChange = (nextCat) => {
    setCategory(nextCat);
    if (nextCat === '__custom__') return;
    if (!skuEdited) {
      setSku(suggestNextSku(nextCat, products));
    }
    const presetSizes = getDefaultSizesForCategory(nextCat);
    setSizeList(presetSizes);
    setVariants((prev) =>
      prev.map((v) => ({
        ...v,
        stocks: Object.fromEntries(
          presetSizes.map((sz) => [sz, v.stocks?.[sz] ?? 5])
        ),
      }))
    );
  };

  const handleAddSizeTag = () => {
    const clean = newSizeInput.trim();
    if (!clean) return;
    if (sizeList.includes(clean)) {
      setNewSizeInput('');
      return;
    }
    const nextSizes = [...sizeList, clean];
    setSizeList(nextSizes);
    setVariants((prev) =>
      prev.map((v) => ({
        ...v,
        stocks: { ...v.stocks, [clean]: 5 },
      }))
    );
    setNewSizeInput('');
  };

  const handleRemoveSizeTag = (targetSize) => {
    if (sizeList.length <= 1) return;
    setSizeList((prev) => prev.filter((s) => s !== targetSize));
  };

  const handleAddVariant = () => {
    const used = new Set(variants.map((v) => v.color.trim().toLowerCase()));
    const fallbackColor =
      SWATCH_NAMES.find((c) => !used.has(c.toLowerCase())) || `Warna ${variants.length + 1}`;
    setVariants((prev) => [
      ...prev,
      { color: fallbackColor, stocks: buildDefaultStocks(sizeList, 5) },
    ]);
  };

  const handleRemoveVariant = (idx) => {
    if (variants.length <= 1) return;
    setVariants((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleVariantColorChange = (idx, nextColor) => {
    setVariants((prev) =>
      prev.map((v, i) => (i === idx ? { ...v, color: nextColor } : v))
    );
  };

  const handleVariantStockChange = (idx, sizeKey, rawVal) => {
    const qty = rawVal === '' ? 0 : Math.max(0, Math.floor(Number(rawVal) || 0));
    setVariants((prev) =>
      prev.map((v, i) =>
        i === idx
          ? { ...v, stocks: { ...v.stocks, [sizeKey]: qty } }
          : v
      )
    );
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setFormError('');
    setIsProcessingImg(true);
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      setImage(dataUrl);
    } catch (err) {
      setFormError(err.message || 'Gagal mengunggah gambar.');
    } finally {
      setIsProcessingImg(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSaving) return;
    setFormError('');

    const built = buildManualProduct(
      {
        name,
        category: effectiveCategory,
        sku,
        price,
        badge,
        material,
        fit,
        image,
        sizeList,
        variants,
        measurements,
        care,
        style,
        occasions,
        pairWith,
        honestNote,
      },
      products
    );

    if (!built.ok) {
      setFormError(built.error);
      return;
    }

    setIsSaving(true);
    try {
      const res = await onSubmitProduct(built.product);
      if (res?.ok === false) {
        setFormError(res.error || 'Gagal menyimpan produk.');
        return;
      }
      onClose();
    } catch (err) {
      setFormError(err?.message || 'Terjadi kesalahan saat menyimpan produk.');
    } finally {
      setIsSaving(false);
    }
  };

  const numericPrice = Math.max(
    0,
    Math.round(Number(String(price || '').replace(/[^\d]/g, '')) || 0)
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-2.5 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-product-modal-title"
    >
      <div className="w-full max-w-2xl max-h-[92dvh] overflow-y-auto rounded-3xl bg-white border border-[#E6DDD4] shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 px-5 py-4 border-b border-[#EDE5DC] flex items-center justify-between bg-[#FDF8F5]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-[#9E7B66]/15 text-[#9E7B66] flex items-center justify-center shrink-0">
              <PackagePlus className="w-4 h-4" />
            </div>
            <div>
              <h3
                id="add-product-modal-title"
                className="text-sm font-extrabold text-[#181615]"
              >
                Tambah Produk Manual
              </h3>
              <p className="text-[11px] text-slate-500">
                Produk baru langsung masuk ke etalase toko dan dibaca Kak Tala AI
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            aria-label="Tutup form tambah produk"
            className="w-8 h-8 rounded-full bg-white border border-[#E6DDD4] flex items-center justify-center text-slate-500 hover:text-[#181615] cursor-pointer disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {formError && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          {/* Nama Produk */}
          <div>
            <label
              htmlFor="manual-prod-name"
              className="block text-[11px] font-bold text-slate-700 mb-1"
            >
              Nama Produk <span className="text-rose-500">*</span>
            </label>
            <input
              id="manual-prod-name"
              type="text"
              required
              placeholder="Contoh: Kemeja Flanel Tartan Talaka"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-2xl border border-[#E6DDD4] bg-[#FAF7F4] px-3.5 py-2.5 text-base sm:text-sm font-semibold text-[#181615] placeholder:text-slate-400 focus:border-[#9E7B66] focus:bg-white focus:outline-none"
            />
          </div>

          {/* Kategori, SKU, Harga */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="manual-prod-category"
                className="block text-[11px] font-bold text-slate-700 mb-1"
              >
                Kategori <span className="text-rose-500">*</span>
              </label>
              <select
                id="manual-prod-category"
                value={category}
                onChange={(e) => handleCategoryChange(e.target.value)}
                className="w-full rounded-2xl border border-[#E6DDD4] bg-[#FAF7F4] px-3.5 py-2.5 text-base sm:text-sm font-semibold text-[#181615] focus:border-[#9E7B66] focus:bg-white focus:outline-none"
              >
                {PRODUCT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
                <option value="__custom__">Kategori Lain...</option>
              </select>
              {category === '__custom__' && (
                <input
                  type="text"
                  placeholder="Nama kategori baru"
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  className="mt-2 w-full rounded-2xl border border-[#E6DDD4] bg-[#FAF7F4] px-3 py-2 text-xs font-semibold text-[#181615] focus:border-[#9E7B66] focus:bg-white focus:outline-none"
                />
              )}
            </div>

            <div>
              <label
                htmlFor="manual-prod-sku"
                className="block text-[11px] font-bold text-slate-700 mb-1"
              >
                Kode SKU <span className="text-rose-500">*</span>
              </label>
              <input
                id="manual-prod-sku"
                type="text"
                required
                placeholder="ATN-092"
                value={sku}
                onChange={(e) => {
                  setSku(e.target.value.toUpperCase());
                  setSkuEdited(true);
                }}
                className="w-full rounded-2xl border border-[#E6DDD4] bg-[#FAF7F4] px-3.5 py-2.5 text-base sm:text-sm font-mono font-bold text-[#181615] focus:border-[#9E7B66] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="manual-prod-price"
                className="flex items-center justify-between text-[11px] font-bold text-slate-700 mb-1"
              >
                <span>
                  Harga (IDR) <span className="text-rose-500">*</span>
                </span>
                {numericPrice > 0 && (
                  <span className="text-[#9E7B66] font-mono">
                    {formatPriceRupiah(numericPrice)}
                  </span>
                )}
              </label>
              <input
                id="manual-prod-price"
                type="number"
                required
                min="1"
                placeholder="249000"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full rounded-2xl border border-[#E6DDD4] bg-[#FAF7F4] px-3.5 py-2.5 text-base sm:text-sm font-mono font-bold text-[#181615] focus:border-[#9E7B66] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Bahan, Fit, Badge */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="manual-prod-material"
                className="block text-[11px] font-bold text-slate-700 mb-1"
              >
                Bahan / Material
              </label>
              <input
                id="manual-prod-material"
                type="text"
                placeholder="Contoh: Katun flanel lembut"
                value={material}
                onChange={(e) => setMaterial(e.target.value)}
                className="w-full rounded-2xl border border-[#E6DDD4] bg-[#FAF7F4] px-3.5 py-2 text-xs text-[#181615] placeholder:text-slate-400 focus:border-[#9E7B66] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="manual-prod-fit"
                className="block text-[11px] font-bold text-slate-700 mb-1"
              >
                Potongan / Fit
              </label>
              <input
                id="manual-prod-fit"
                type="text"
                placeholder="Regular Fit / Oversize"
                value={fit}
                onChange={(e) => setFit(e.target.value)}
                className="w-full rounded-2xl border border-[#E6DDD4] bg-[#FAF7F4] px-3.5 py-2 text-xs text-[#181615] placeholder:text-slate-400 focus:border-[#9E7B66] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="manual-prod-badge"
                className="block text-[11px] font-bold text-slate-700 mb-1"
              >
                Label Badge (Opsional)
              </label>
              <input
                id="manual-prod-badge"
                type="text"
                placeholder="New Arrival / Best Seller"
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                className="w-full rounded-2xl border border-[#E6DDD4] bg-[#FAF7F4] px-3.5 py-2 text-xs text-[#181615] placeholder:text-slate-400 focus:border-[#9E7B66] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Foto Produk */}
          <div className="rounded-2xl border border-[#E6DDD4] bg-[#FAF7F4] p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5 text-[#9E7B66]" />
                Foto Produk (Opsional)
              </span>
              <div className="flex items-center gap-2">
                <label className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6DDD4] bg-white px-2.5 py-1 text-[11px] font-bold text-[#181615] hover:border-[#7F5E4A] focus-within:ring-2 focus-within:ring-[#7F5E4A]/40 cursor-pointer">
                  <Upload className="w-3 h-3 text-[#7F5E4A]" />
                  <span>{isProcessingImg ? 'Memproses...' : 'Upload Foto'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    aria-label="Upload foto produk dari perangkat"
                    onChange={handleFileChange}
                    disabled={isProcessingImg}
                    className="sr-only"
                  />
                </label>
                {image && (
                  <button
                    type="button"
                    onClick={() => setImage('')}
                    className="rounded-xl border border-rose-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-50 focus-visible:ring-2 focus-visible:ring-rose-500/40 focus-visible:outline-none cursor-pointer"
                  >
                    Hapus Foto
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3">
              {image && (
                <img
                  src={image}
                  alt="Preview produk"
                  width={56}
                  height={56}
                  className="w-14 h-14 rounded-xl object-contain bg-white border border-[#E6DDD4] p-1 shrink-0"
                />
              )}
              <input
                id="manual-prod-image-url"
                type="text"
                aria-label="URL gambar produk"
                placeholder="Atau tempel URL gambar (https://... atau /images/...)"
                value={image.startsWith('data:image/') ? '[Foto diunggah dari perangkat]' : image}
                onChange={(e) => setImage(e.target.value)}
                readOnly={image.startsWith('data:image/')}
                className="flex-1 rounded-xl border border-[#E6DDD4] bg-white px-3 py-2 text-xs text-[#181615] placeholder:text-slate-400 focus:border-[#7F5E4A] focus-visible:ring-2 focus-visible:ring-[#7F5E4A]/30 focus:outline-none"
              />
            </div>
          </div>

          {/* Ukuran & Varian Warna */}
          <div className="rounded-2xl border border-[#E6DDD4] bg-[#FAF7F4] p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-slate-700">
                Ukuran Tersedia
              </span>
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  aria-label="Tambah ukuran baru"
                  placeholder="Tambah size (misal XXL)"
                  value={newSizeInput}
                  onChange={(e) => setNewSizeInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddSizeTag();
                    }
                  }}
                  className="w-36 rounded-xl border border-[#E6DDD4] bg-white px-2.5 py-1 text-[11px] text-[#181615] placeholder:text-slate-400 focus:border-[#7F5E4A] focus-visible:ring-2 focus-visible:ring-[#7F5E4A]/30 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddSizeTag}
                  className="rounded-xl border border-[#E6DDD4] bg-white px-2.5 py-1 text-[11px] font-bold text-[#7F5E4A] hover:border-[#7F5E4A] focus-visible:ring-2 focus-visible:ring-[#7F5E4A]/40 focus-visible:outline-none cursor-pointer"
                >
                  + Size
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {sizeList.map((sz) => (
                <span
                  key={sz}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#E6DDD4] bg-white px-2.5 py-1 text-[11px] font-bold text-[#181615]"
                >
                  <span>{sz}</span>
                  {sizeList.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveSizeTag(sz)}
                      aria-label={`Hapus ukuran ${sz}`}
                      className="text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </span>
              ))}
            </div>

            <div className="pt-1 border-t border-[#E6DDD4] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-700">
                  Varian Warna &amp; Stok Awal
                </span>
                <button
                  type="button"
                  onClick={handleAddVariant}
                  className="inline-flex items-center gap-1 rounded-xl bg-[#7F5E4A] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#6B4E3D] focus-visible:ring-2 focus-visible:ring-[#7F5E4A]/40 focus-visible:outline-none cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  <span>Tambah Warna</span>
                </button>
              </div>

              <datalist id="talaka-color-suggestions">
                {SWATCH_NAMES.map((colorName) => (
                  <option key={colorName} value={colorName} />
                ))}
              </datalist>

              <div className="space-y-2">
                {variants.map((variant, idx) => {
                  const swatchHex = COLOR_SWATCHES[variant.color.trim()] || '#CBD5E1';
                  return (
                    <div
                      key={idx}
                      className="rounded-2xl border border-[#E6DDD4] bg-white p-2.5 space-y-2"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="w-4 h-4 rounded-full border border-slate-300 shrink-0"
                          style={{ backgroundColor: swatchHex }}
                        />
                        <input
                          type="text"
                          list="talaka-color-suggestions"
                          aria-label={`Nama warna varian ${idx + 1}`}
                          placeholder="Nama warna (misal Hitam, Beige)"
                          value={variant.color}
                          onChange={(e) => handleVariantColorChange(idx, e.target.value)}
                          className="flex-1 rounded-xl border border-[#E6DDD4] bg-[#FAF7F4] px-2.5 py-1.5 text-xs font-bold text-[#181615] focus:border-[#7F5E4A] focus:bg-white focus-visible:ring-2 focus-visible:ring-[#7F5E4A]/30 focus:outline-none"
                        />
                        {variants.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveVariant(idx)}
                            aria-label="Hapus varian warna"
                            className="w-7 h-7 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 flex items-center justify-center cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {sizeList.map((sz) => (
                          <label
                            key={sz}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6DDD4] bg-[#FAF7F4] px-2 py-1 text-[11px]"
                          >
                            <span className="font-bold text-slate-700">{sz}:</span>
                            <input
                              type="number"
                              min="0"
                              value={variant.stocks?.[sz] ?? 0}
                              onChange={(e) =>
                                handleVariantStockChange(idx, sz, e.target.value)
                              }
                              className="w-12 rounded-lg border border-[#E6DDD4] bg-white px-1.5 py-0.5 text-center font-mono font-bold text-[#181615] focus:border-[#9E7B66] focus:outline-none"
                            />
                          </label>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Detail Opsional untuk Kak Tala AI */}
          <div className="rounded-2xl border border-[#E6DDD4] bg-white overflow-hidden">
            <button
              type="button"
              onClick={() => setShowExtraDetails((prev) => !prev)}
              className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-bold text-slate-700 hover:bg-[#FAF7F4] cursor-pointer"
            >
              <span>Detail Tambahan untuk Kak Tala AI (Opsional)</span>
              {showExtraDetails ? (
                <ChevronUp className="w-4 h-4 text-[#9E7B66]" />
              ) : (
                <ChevronDown className="w-4 h-4 text-[#9E7B66]" />
              )}
            </button>

            {showExtraDetails && (
              <div className="px-3.5 pb-3.5 pt-1 grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-[#EDE5DC]">
                <div>
                  <label htmlFor="manual-prod-measurements" className="block text-[11px] font-bold text-slate-600 mb-1">
                    Detail Ukuran Fisik
                  </label>
                  <input
                    id="manual-prod-measurements"
                    type="text"
                    placeholder="S (LD 96 / P 64), M (LD 102 / P 66)"
                    value={measurements}
                    onChange={(e) => setMeasurements(e.target.value)}
                    className="w-full rounded-xl border border-[#E6DDD4] bg-[#FAF7F4] px-3 py-1.5 text-xs focus:border-[#7F5E4A] focus:bg-white focus-visible:ring-2 focus-visible:ring-[#7F5E4A]/30 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="manual-prod-style" className="block text-[11px] font-bold text-slate-600 mb-1">
                    Gaya &amp; Occasion
                  </label>
                  <input
                    id="manual-prod-style"
                    type="text"
                    placeholder="Smart casual, ngantor, hangout"
                    value={style}
                    onChange={(e) => {
                      setStyle(e.target.value);
                      setOccasions(e.target.value);
                    }}
                    className="w-full rounded-xl border border-[#E6DDD4] bg-[#FAF7F4] px-3 py-1.5 text-xs focus:border-[#7F5E4A] focus:bg-white focus-visible:ring-2 focus-visible:ring-[#7F5E4A]/30 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="manual-prod-pair" className="block text-[11px] font-bold text-slate-600 mb-1">
                    Padanan Outfit (Pair With)
                  </label>
                  <input
                    id="manual-prod-pair"
                    type="text"
                    placeholder="Celana Kulot High-Waist (CLN-002)"
                    value={pairWith}
                    onChange={(e) => setPairWith(e.target.value)}
                    className="w-full rounded-xl border border-[#E6DDD4] bg-[#FAF7F4] px-3 py-1.5 text-xs focus:border-[#7F5E4A] focus:bg-white focus-visible:ring-2 focus-visible:ring-[#7F5E4A]/30 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="manual-prod-care" className="block text-[11px] font-bold text-slate-600 mb-1">
                    Perawatan Produk
                  </label>
                  <input
                    id="manual-prod-care"
                    type="text"
                    placeholder="Cuci lembut, jemur di tempat teduh"
                    value={care}
                    onChange={(e) => setCare(e.target.value)}
                    className="w-full rounded-xl border border-[#E6DDD4] bg-[#FAF7F4] px-3 py-1.5 text-xs focus:border-[#7F5E4A] focus:bg-white focus-visible:ring-2 focus-visible:ring-[#7F5E4A]/30 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="manual-prod-honest-note" className="block text-[11px] font-bold text-slate-600 mb-1">
                    Honest Note (Catatan Fit/Bahan ke Pembeli)
                  </label>
                  <input
                    id="manual-prod-honest-note"
                    type="text"
                    placeholder="Contoh: Bahan tidak stretch, pilih 1 size lebih besar bila suka longgar."
                    value={honestNote}
                    onChange={(e) => setHonestNote(e.target.value)}
                    className="w-full rounded-xl border border-[#E6DDD4] bg-[#FAF7F4] px-3 py-1.5 text-xs focus:border-[#7F5E4A] focus:bg-white focus-visible:ring-2 focus-visible:ring-[#7F5E4A]/30 focus:outline-none"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#EDE5DC]">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="rounded-2xl border border-[#E6DDD4] bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-[#FAF7F4] cursor-pointer disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSaving || isProcessingImg}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-[#181615] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#7F5E4A] focus-visible:ring-2 focus-visible:ring-[#7F5E4A]/50 focus-visible:outline-none transition cursor-pointer disabled:opacity-50"
            >
              <PackagePlus className="w-3.5 h-3.5" />
              <span>{isSaving ? 'Menyimpan...' : 'Simpan Produk'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
