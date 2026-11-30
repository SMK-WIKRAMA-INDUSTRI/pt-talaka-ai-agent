import React, { useState } from 'react';
import { Check, Ruler, Sparkles, Trash2, X } from 'lucide-react';
import {
  computeBaseApparelSize,
  FIT_PREFERENCES,
  SHOE_SIZE_OPTIONS,
} from '../lib/sizeProfile';

export default function SizeProfileModal({
  isOpen,
  onClose,
  initialProfile,
  onSave,
  onClear,
}) {
  const [heightCm, setHeightCm] = useState(
    initialProfile?.heightCm ? String(initialProfile.heightCm) : ''
  );
  const [weightKg, setWeightKg] = useState(
    initialProfile?.weightKg ? String(initialProfile.weightKg) : ''
  );
  const [fitPreference, setFitPreference] = useState(
    initialProfile?.fitPreference || 'regular'
  );
  const [shoeSize, setShoeSize] = useState(initialProfile?.shoeSize || '');

  if (!isOpen) return null;

  const previewProfile = {
    heightCm: heightCm ? Number(heightCm) : null,
    weightKg: weightKg ? Number(weightKg) : null,
    fitPreference,
    shoeSize,
  };
  const estimatedApparel = computeBaseApparelSize(previewProfile);
  const hasAnyValue = Boolean(
    previewProfile.heightCm || previewProfile.weightKg || previewProfile.shoeSize
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(previewProfile);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex items-end sm:items-center justify-center p-2.5 sm:p-4">
      <div className="w-full max-w-md max-h-[92dvh] overflow-y-auto rounded-3xl bg-white border border-slate-200 shadow-2xl">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-[#FDF8F5]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-[#9E7B66]/15 text-[#9E7B66] flex items-center justify-center">
              <Ruler className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-950">
                Profil Ukuran Saya (Size Memory)
              </h3>
              <p className="text-[11px] text-slate-500">
                Kak Tala otomatis ingat ukuranmu di Chat, Voice &amp; Outfit Builder
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-900 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* TB & BB */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="size-height"
                className="block text-[11px] font-bold text-slate-700 mb-1.5"
              >
                Tinggi Badan (cm)
              </label>
              <input
                id="size-height"
                type="number"
                min="120"
                max="220"
                placeholder="Contoh: 170"
                value={heightCm}
                onChange={(e) => setHeightCm(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base sm:text-sm font-semibold text-slate-900 focus:bg-white focus:border-[#9E7B66] focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="size-weight"
                className="block text-[11px] font-bold text-slate-700 mb-1.5"
              >
                Berat Badan (kg)
              </label>
              <input
                id="size-weight"
                type="number"
                min="30"
                max="180"
                placeholder="Contoh: 62"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base sm:text-sm font-semibold text-slate-900 focus:bg-white focus:border-[#9E7B66] focus:outline-none"
              />
            </div>
          </div>

          {/* Fit Preference */}
          <div>
            <span className="block text-[11px] font-bold text-slate-700 mb-1.5">
              Preferensi Potongan (Fit)
            </span>
            <div className="grid grid-cols-3 gap-2">
              {FIT_PREFERENCES.map((opt) => {
                const active = fitPreference === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFitPreference(opt.id)}
                    className={`rounded-2xl border px-2.5 py-2.5 text-left transition cursor-pointer ${
                      active
                        ? 'border-[#9E7B66] bg-[#FDF8F5] text-slate-950 shadow-2xs'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    <div className="text-xs font-bold leading-tight">
                      {opt.label.split(' / ')[0]}
                    </div>
                    <div className="text-[10px] text-slate-500 mt-0.5 leading-snug">
                      {opt.label.split(' / ')[1]}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Shoe Size */}
          <div>
            <span className="block text-[11px] font-bold text-slate-700 mb-1.5">
              Ukuran Sepatu (EU)
            </span>
            <div className="flex flex-wrap gap-1.5">
              {SHOE_SIZE_OPTIONS.map((sz) => {
                const active = shoeSize === sz;
                return (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setShoeSize(active ? '' : sz)}
                    className={`min-w-[40px] h-9 rounded-xl border text-xs font-mono font-bold transition cursor-pointer ${
                      active
                        ? 'bg-slate-900 border-slate-900 text-white'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-400'
                    }`}
                  >
                    {sz}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Estimation Banner */}
          {hasAnyValue && (
            <div className="rounded-2xl border border-[#9E7B66]/30 bg-[#FDF8F5] px-4 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-slate-700">
                <Sparkles className="w-4 h-4 text-[#9E7B66] shrink-0" />
                <span>Estimasi pas untuk kamu:</span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {estimatedApparel && (
                  <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-mono font-bold text-white">
                    Baju {estimatedApparel}
                  </span>
                )}
                {shoeSize && (
                  <span className="rounded-lg bg-[#9E7B66] px-2.5 py-1 text-xs font-mono font-bold text-white">
                    EU {shoeSize}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-2 pt-1">
            {initialProfile && (
              <button
                type="button"
                onClick={() => {
                  onClear?.();
                  onClose();
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-bold text-rose-600 hover:bg-rose-100 transition cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}
            <button
              type="submit"
              disabled={!hasAnyValue}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-2xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-black disabled:opacity-40 transition cursor-pointer shadow-xs"
            >
              <Check className="w-4 h-4 text-[#D6B7A5]" />
              <span>Simpan Profil Ukuran</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
