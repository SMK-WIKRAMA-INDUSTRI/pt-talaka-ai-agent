import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';

/**
 * Kartu 3D Tilt Interaktif (Terinspirasi AnimatedJobCard, palet Warm Mocca Talaka).
 */
export function TiltedStrategyCard({
  badge,
  title,
  subtitle,
  tags = [],
  footer,
  accent = 'mocca',
  onClick,
}) {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const cardRef = useRef(null);

  const rotateX = useTransform(mouseY, [-140, 140], [8, -8]);
  const rotateY = useTransform(mouseX, [-140, 140], [-8, 8]);
  const springConfig = { stiffness: 300, damping: 22, mass: 0.5 };
  const springRotateX = useSpring(rotateX, springConfig);
  const springRotateY = useSpring(rotateY, springConfig);

  const topBorders = {
    mocca: 'border-t-[#9E7B66]',
    espresso: 'border-t-[#3D2C22]',
    emerald: 'border-t-emerald-600',
    amber: 'border-t-amber-500',
  };

  return (
    <motion.div
      ref={cardRef}
      onClick={onClick}
      onMouseMove={(e) => {
        if (!cardRef.current) return;
        const rect = cardRef.current.getBoundingClientRect();
        mouseX.set(e.clientX - rect.left - rect.width / 2);
        mouseY.set(e.clientY - rect.top - rect.height / 2);
      }}
      onMouseLeave={() => {
        mouseX.set(0);
        mouseY.set(0);
      }}
      style={{
        rotateX: springRotateX,
        rotateY: springRotateY,
        transformStyle: 'preserve-3d',
      }}
      className={`relative rounded-2xl bg-white border border-[#E6DDD4] border-t-4 ${
        topBorders[accent] || topBorders.mocca
      } p-4 shadow-xs hover:shadow-xl transition-shadow duration-300 cursor-pointer`}
    >
      <div style={{ transform: 'translateZ(14px)' }} className="space-y-2.5">
        {badge && (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#FAF7F4] border border-[#E6DDD4] px-2.5 py-0.5 text-[10px] font-mono font-bold text-[#9E7B66]">
            <Sparkles className="w-2.5 h-2.5" />
            {badge}
          </span>
        )}
        <h4 className="text-xs sm:text-sm font-extrabold text-[#181615] leading-snug">
          {title}
        </h4>
        {subtitle && (
          <p className="text-[11px] text-slate-600 leading-relaxed line-clamp-3">
            {subtitle}
          </p>
        )}
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {tags.map((tag, idx) => (
              <span
                key={idx}
                className="rounded-full bg-[#FAF7F4] border border-[#EDE5DC] px-2 py-0.5 text-[10px] font-semibold text-[#5C4E44]"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
        {footer && (
          <div className="pt-1 text-[10px] font-mono font-bold text-[#9E7B66]">
            {footer}
          </div>
        )}
      </div>
    </motion.div>
  );
}

/**
 * Tumpukan Kartu Kipas Interaktif (Terinspirasi FanDeckCard).
 * Hover untuk membuka kipas, klik kartu atau panah untuk mengangkat ke atas.
 */
export function StrategyFanDeck({ cards = [] }) {
  const [order, setOrder] = useState(() => cards.map((c) => c.id));
  const [isOpen, setIsOpen] = useState(false);

  // Sinkronkan order jika daftar kartu berubah
  const activeOrder =
    order.length === cards.length && cards.every((c) => order.includes(c.id))
      ? order
      : cards.map((c) => c.id);

  const byId = new Map(cards.map((c) => [c.id, c]));
  const n = cards.length;

  if (n === 0) return null;

  const bringToTop = (id) => {
    setOrder((prev) => {
      const base =
        prev.length === cards.length && cards.every((c) => prev.includes(c.id))
          ? prev
          : cards.map((c) => c.id);
      if (base[0] === id) return base;
      return [id, ...base.filter((x) => x !== id)];
    });
  };

  const deal = (dir) => {
    const targetId = dir === 1 ? activeOrder[1] || activeOrder[0] : activeOrder[n - 1];
    bringToTop(targetId);
  };

  const topCard = byId.get(activeOrder[0]);

  return (
    <div
      className="rounded-3xl bg-gradient-to-b from-[#FDF8F5] to-[#F5EDE7] border border-[#E6DDD4] p-4 sm:p-5 space-y-4 overflow-hidden"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
    >
      <div className="relative h-[248px] flex items-center justify-center">
        {cards.map((card) => {
          const idx = activeOrder.indexOf(card.id);
          const isTop = idx === 0;
          const fanOffset = isOpen ? (idx - (n - 1) / 2) * 34 : (idx - (n - 1) / 2) * 10;
          const fanRotate = isOpen ? (idx - (n - 1) / 2) * 5.5 : (idx % 2 === 0 ? -1 : 1) * idx * 2;
          const scale = 1 - idx * 0.045;

          return (
            <button
              key={card.id}
              type="button"
              onClick={() => bringToTop(card.id)}
              style={{
                zIndex: n - idx,
                transform: `translateX(${fanOffset}px) translateY(${idx * 4}px) rotate(${fanRotate}deg) scale(${scale})`,
              }}
              className={`absolute w-[88%] max-w-[340px] rounded-3xl border p-4 sm:p-5 text-left transition-all duration-300 ease-out cursor-pointer ${
                isTop
                  ? 'bg-white border-[#9E7B66]/45 shadow-[0_18px_40px_rgba(61,44,34,0.14)]'
                  : 'bg-[#FAF7F4]/95 border-[#E6DDD4] shadow-md hover:border-[#9E7B66]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="rounded-full bg-[#9E7B66]/12 border border-[#9E7B66]/25 px-2.5 py-0.5 text-[10px] font-mono font-bold text-[#9E7B66]">
                  {card.meta}
                </span>
                <span className="text-[10px] font-mono font-bold text-slate-400">
                  #{idx + 1}
                </span>
              </div>
              <div className="text-sm font-black text-[#181615] leading-snug mb-1.5">
                {card.title}
              </div>
              <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                {card.blurb}
              </p>
              {card.action && (
                <div className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-bold text-[#9E7B66]">
                  <span>{card.action}</span>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between gap-2 pt-1">
        <button
          type="button"
          onClick={() => deal(-1)}
          aria-label="Kartu sebelumnya"
          className="w-8 h-8 rounded-full bg-white border border-[#E6DDD4] flex items-center justify-center text-[#181615] hover:border-[#9E7B66] transition cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
        </button>
        <div className="text-[11px] font-bold text-[#5C4E44] truncate text-center">
          {topCard?.title} ·{' '}
          <span className="font-mono text-[#9E7B66]">
            {cards.findIndex((c) => c.id === activeOrder[0]) + 1}/{n}
          </span>
        </div>
        <button
          type="button"
          onClick={() => deal(1)}
          aria-label="Kartu berikutnya"
          className="w-8 h-8 rounded-full bg-white border border-[#E6DDD4] flex items-center justify-center text-[#181615] hover:border-[#9E7B66] transition cursor-pointer"
        >
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

/**
 * 3D Coverflow Carousel untuk Sorotan Tren Media Sosial (Terinspirasi CoverflowCarousel):
 * Mendukung drag pointer, tombol kiri/kanan, keyboard arrow, dan pagination dots.
 */
export function TrendCoverflowCarousel({ items = [] }) {
  const count = items.length;
  const frameRef = useRef(null);
  const cardRefs = useRef([]);
  const posRef = useRef(0);
  const targetRef = useRef(0);
  const widthRef = useRef(0);
  const rafRef = useRef(null);
  const dragRef = useRef(null);
  const [selected, setSelected] = useState(0);

  const indexAt = useCallback(
    (pos) => (count > 0 ? ((Math.round(pos) % count) + count) % count : 0),
    [count]
  );

  const paint = useCallback(() => {
    const width = widthRef.current;
    if (!width || count === 0) return;
    const pitch = width * 1.06;
    const pos = posRef.current;

    cardRefs.current.forEach((card, index) => {
      if (!card) return;
      let offset = index - pos;
      if (count > 2) {
        offset = ((offset % count) + count) % count;
        if (offset > count / 2) offset -= count;
      }
      const distance = Math.abs(offset);
      const ramp = Math.pow(distance, 0.56);
      const tilt = Math.min(40 * ramp, 78) * Math.sign(offset);

      card.style.transform =
        `translateX(calc(-50% + ${offset * pitch}px)) ` +
        `translateZ(${-0.55 * width * ramp}px) rotateY(${-tilt}deg)`;

      const edge = count > 2 ? Math.min(1, Math.max(0, count / 2 - distance)) : 1;
      card.style.opacity = String(Math.max(0, 1 - 0.14 * distance) * edge);
      card.style.zIndex = String(100 - Math.round(distance));
    });
  }, [count]);

  const settle = useCallback(
    (target) => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      targetRef.current = target;
      setSelected(indexAt(target));

      const step = () => {
        const remaining = target - posRef.current;
        if (Math.abs(remaining) < 0.0005) {
          posRef.current = target;
          paint();
          rafRef.current = null;
          return;
        }
        posRef.current += remaining * 0.16;
        paint();
        rafRef.current = requestAnimationFrame(step);
      };
      rafRef.current = requestAnimationFrame(step);
    },
    [indexAt, paint]
  );

  const clampPos = useCallback(
    (pos) => (count > 2 ? pos : Math.max(0, Math.min(count - 1, pos))),
    [count]
  );

  const goTo = useCallback(
    (index) => {
      const target =
        count > 2
          ? index + Math.round((targetRef.current - index) / count) * count
          : index;
      settle(clampPos(target));
    },
    [clampPos, count, settle]
  );

  const nudge = useCallback(
    (by) => settle(clampPos(Math.round(targetRef.current) + by)),
    [clampPos, settle]
  );

  useLayoutEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const measure = () => {
      const card = cardRefs.current[0];
      if (!card) return;
      widthRef.current = card.offsetWidth;
      paint();
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(frame);
    return () => observer.disconnect();
  }, [paint]);

  useEffect(
    () => () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    },
    []
  );

  if (count === 0) return null;

  const active = items[selected] || items[0];
  const cardThemes = [
    'from-[#FDF8F5] via-[#F5EDE7] to-[#EDD9CC] border-[#9E7B66]/35',
    'from-[#3D2C22] via-[#5C4033] to-[#7C5F4D] border-[#9E7B66]/40 text-white',
    'from-[#FFFFFF] via-[#FAF7F4] to-[#F3E9E0] border-[#E6DDD4]',
    'from-[#9E7B66] via-[#8C6A56] to-[#6E5140] border-[#9E7B66] text-white',
  ];

  return (
    <div className="rounded-3xl bg-[#FAF7F4] border border-[#E6DDD4] p-4 sm:p-5 space-y-3 overflow-hidden">
      <div className="relative">
        <div
          ref={frameRef}
          tabIndex={0}
          onPointerDown={(e) => {
            if (rafRef.current !== null) {
              cancelAnimationFrame(rafRef.current);
              rafRef.current = null;
            }
            e.currentTarget.setPointerCapture(e.pointerId);
            targetRef.current = posRef.current;
            dragRef.current = {
              id: e.pointerId,
              x: e.clientX,
              pos: posRef.current,
              v: 0,
              t: performance.now(),
            };
          }}
          onPointerMove={(e) => {
            const drag = dragRef.current;
            if (!drag || drag.id !== e.pointerId) return;
            const pitch = widthRef.current * 1.06;
            if (!pitch) return;
            const now = performance.now();
            const prev = posRef.current;
            posRef.current = clampPos(drag.pos - (e.clientX - drag.x) / pitch);
            drag.v = ((posRef.current - prev) / Math.max(now - drag.t, 1)) * 1000;
            drag.t = now;
            const idx = indexAt(posRef.current);
            if (idx !== selected) setSelected(idx);
            paint();
          }}
          onPointerUp={(e) => {
            const drag = dragRef.current;
            if (!drag || drag.id !== e.pointerId) return;
            dragRef.current = null;
            const carried = Math.max(-2, Math.min(2, drag.v * 0.18));
            settle(clampPos(Math.round(posRef.current + carried)));
          }}
          onPointerCancel={(e) => {
            const drag = dragRef.current;
            if (!drag || drag.id !== e.pointerId) return;
            dragRef.current = null;
            settle(clampPos(Math.round(posRef.current)));
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') {
              e.preventDefault();
              nudge(-1);
            } else if (e.key === 'ArrowRight') {
              e.preventDefault();
              nudge(1);
            }
          }}
          className="cursor-grab overflow-hidden py-5 outline-none active:cursor-grabbing"
          style={{
            perspective: '780px',
            touchAction: 'pan-y',
          }}
        >
          <div
            className="relative h-[200px] sm:h-[215px] select-none"
            style={{ transformStyle: 'preserve-3d' }}
          >
            {items.map((item, idx) => {
              const isDarkCard = idx % 2 === 1;
              return (
                <div
                  key={idx}
                  ref={(node) => {
                    cardRefs.current[idx] = node;
                  }}
                  onClick={() => goTo(idx)}
                  className={`absolute left-1/2 top-0 w-[230px] sm:w-[260px] h-[196px] sm:h-[210px] rounded-3xl border bg-gradient-to-br p-4 sm:p-5 shadow-lg will-change-transform flex flex-col justify-between cursor-pointer ${
                    cardThemes[idx % cardThemes.length]
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase ${
                        isDarkCard
                          ? 'bg-white/15 text-white border border-white/20'
                          : 'bg-white text-[#9E7B66] border border-[#E6DDD4]'
                      }`}
                    >
                      {item.platform}
                    </span>
                    <span
                      className={`text-[11px] font-mono font-black ${
                        isDarkCard ? 'text-emerald-300' : 'text-emerald-700'
                      }`}
                    >
                      {item.growth}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <h4
                      className={`text-sm font-black leading-snug line-clamp-2 ${
                        isDarkCard ? 'text-white' : 'text-[#181615]'
                      }`}
                    >
                      {item.topic}
                    </h4>
                    <p
                      className={`text-[11px] leading-relaxed line-clamp-3 ${
                        isDarkCard ? 'text-white/80' : 'text-slate-600'
                      }`}
                    >
                      {item.keyFinding}
                    </p>
                  </div>

                  <div
                    className={`text-[10px] font-mono font-bold ${
                      isDarkCard ? 'text-[#E5C9B6]' : 'text-[#9E7B66]'
                    }`}
                  >
                    TREN #{idx + 1} · GESER / KLIK
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          aria-label="Tren sebelumnya"
          onClick={() => nudge(-1)}
          className="absolute left-1 sm:left-2 top-1/2 -translate-y-1/2 z-[150] w-8 h-8 rounded-full bg-white/90 border border-[#E6DDD4] text-[#181615] flex items-center justify-center shadow-md hover:border-[#9E7B66] transition cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button
          type="button"
          aria-label="Tren berikutnya"
          onClick={() => nudge(1)}
          className="absolute right-1 sm:right-2 top-1/2 -translate-y-1/2 z-[150] w-8 h-8 rounded-full bg-white/90 border border-[#E6DDD4] text-[#181615] flex items-center justify-center shadow-md hover:border-[#9E7B66] transition cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Caption & Pagination */}
      <div className="flex flex-col items-center text-center gap-2 pt-1">
        <div className="text-xs font-extrabold text-[#181615]">
          {active?.topic}{' '}
          <span className="font-mono text-[#9E7B66]">({active?.growth})</span>
        </div>
        <div className="flex items-center justify-center gap-1.5">
          {items.map((_, idx) => (
            <button
              key={idx}
              type="button"
              aria-label={`Pilih tren ${idx + 1}`}
              onClick={() => goTo(idx)}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === selected
                  ? 'w-5 bg-[#9E7B66]'
                  : 'w-2 bg-[#D6C8BC] hover:bg-[#9E7B66]/60'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Diagram Alur Analisis (Terinspirasi InkOrbitFeatures) untuk Laporan 3 Hari.
 */
export function AnalyticsFlowDiagram({
  chatCount = 0,
  trendCount = 0,
  promoCount = 0,
  highlightLabel = 'Siap Dieksekusi',
}) {
  const shortStatus =
    highlightLabel.length > 18
      ? `${highlightLabel.slice(0, 17).trim()}…`
      : highlightLabel;

  return (
    <div className="rounded-3xl bg-[#FAF7F4] border border-[#E6DDD4] p-4 overflow-hidden">
      <svg
        viewBox="0 0 600 124"
        className="w-full h-auto"
        role="img"
        aria-label="Diagram alur analisis 3 hari Talaka AI"
      >
        <defs>
          <linearGradient id="talakaFlowLine" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#C4A997" />
            <stop offset="50%" stopColor="#9E7B66" />
            <stop offset="100%" stopColor="#3D2C22" />
          </linearGradient>
        </defs>

        {/* Connector Curves (Symmetrical 66px left & right gaps) */}
        <path
          d="M 164 40 C 198 40, 200 62, 230 62"
          fill="none"
          stroke="url(#talakaFlowLine)"
          strokeWidth="2"
          strokeDasharray="4 4"
        />
        <path
          d="M 164 84 C 198 84, 200 62, 230 62"
          fill="none"
          stroke="url(#talakaFlowLine)"
          strokeWidth="2"
          strokeDasharray="4 4"
        />
        <path
          d="M 370 62 L 436 62"
          fill="none"
          stroke="url(#talakaFlowLine)"
          strokeWidth="2"
        />

        {/* Animated Pulse Dots (Hanya di sisi kiri input -> engine; kanan statis bersih) */}
        <circle r="3" fill="#9E7B66">
          <animateMotion
            dur="2.2s"
            repeatCount="indefinite"
            path="M 164 40 C 198 40, 200 62, 230 62"
          />
        </circle>
        <circle r="3" fill="#9E7B66">
          <animateMotion
            dur="2.2s"
            begin="0.7s"
            repeatCount="indefinite"
            path="M 164 84 C 198 84, 200 62, 230 62"
          />
        </circle>

        {/* Left Inputs (x=16, w=148) */}
        <g transform="translate(16, 22)">
          <rect width="148" height="36" rx="12" fill="#FFFFFF" stroke="#E6DDD4" />
          <text x="14" y="15" fontSize="8" fontWeight="700" fill="#9E7B66" fontFamily="monospace">
            CHAT PELANGGAN
          </text>
          <text x="14" y="29" fontSize="11" fontWeight="800" fill="#181615">
            {chatCount} Sinyal Chat
          </text>
        </g>
        <g transform="translate(16, 66)">
          <rect width="148" height="36" rx="12" fill="#FFFFFF" stroke="#E6DDD4" />
          <text x="14" y="15" fontSize="8" fontWeight="700" fill="#9E7B66" fontFamily="monospace">
            RADAR SOSMED
          </text>
          <text x="14" y="29" fontSize="11" fontWeight="800" fill="#181615">
            {trendCount} Tren Aktif
          </text>
        </g>

        {/* Center AI Core (x=230, w=140, centered at 300) */}
        <g transform="translate(230, 36)">
          <rect width="140" height="52" rx="16" fill="#3D2C22" />
          <text x="70" y="22" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#D6B7A5" fontFamily="monospace">
            TALAKA ENGINE
          </text>
          <text x="70" y="39" textAnchor="middle" fontSize="12" fontWeight="800" fill="#FFFFFF">
            AI Strategi
          </text>
        </g>

        {/* Right Output (x=436, w=148, symmetrical 16px right margin) */}
        <g transform="translate(436, 30)">
          <rect width="148" height="64" rx="16" fill="#FFFFFF" stroke="#9E7B66" strokeWidth="1.5" />
          <text x="14" y="19" fontSize="8" fontWeight="700" fill="#9E7B66" fontFamily="monospace">
            OUTPUT AKSI
          </text>
          <text x="14" y="36" fontSize="12" fontWeight="900" fill="#181615">
            {promoCount} Strategi
          </text>
          <text x="14" y="52" fontSize="9.5" fontWeight="600" fill="#059669">
            ● {shortStatus}
          </text>
        </g>
      </svg>
    </div>
  );
}

/**
 * Dek 3 Kartu Promosi Bertumpuk Interaktif (Persis pola AnimatedJobCardDemo:
 * kartu kiri -8deg, tengah 0deg di depan, kanan +8deg; klik kartu samping untuk maju ke tengah).
 */
export function AnimatedPromoDeck({ angles = [] }) {
  const initialCards = angles.slice(0, 3).map((raw, idx) => {
    const text = String(raw || '').trim();
    const colonIdx = text.indexOf(':');
    const defaultTitles = ['Strategi Bundling', 'Promo Konversi', 'Konten & UGC'];
    const defaultTags = [
      ['Bundling', 'Upsell'],
      ['Flash Sale', 'Promo'],
      ['TikTok / IG', 'UGC'],
    ];
    const accents = ['mocca', 'espresso', 'emerald'];
    const title =
      colonIdx > 0 && colonIdx < 42
        ? text.slice(0, colonIdx).trim()
        : defaultTitles[idx] || `Strategi ${idx + 1}`;
    const body =
      colonIdx > 0 && colonIdx < 42
        ? text.slice(colonIdx + 1).trim()
        : text;
    return {
      id: `ang-${idx}`,
      badge: `STRATEGI #${idx + 1}`,
      title,
      subtitle: body,
      tags: defaultTags[idx] || ['Strategi'],
      accent: accents[idx] || 'mocca',
    };
  });

  const [order, setOrder] = useState([0, 1, 2]);
  if (initialCards.length === 0) return null;

  const visibleCards = order
    .filter((i) => i < initialCards.length)
    .map((i) => initialCards[i]);

  const cardTransforms = [
    'md:rotate-[-7deg] md:-translate-x-[34%] md:translate-y-[8%] z-0 opacity-90 hover:opacity-100',
    'md:rotate-0 md:-translate-y-[4%] z-20 shadow-xl',
    'md:rotate-[7deg] md:translate-x-[34%] md:translate-y-[8%] z-10 opacity-90 hover:opacity-100',
  ];

  const handleCardClick = (slotIdx) => {
    if (slotIdx === 1 || visibleCards.length < 2) return;
    setOrder((prev) => {
      const next = [...prev];
      const temp = next[1];
      next[1] = next[slotIdx];
      next[slotIdx] = temp;
      return next;
    });
  };

  return (
    <div
      className="relative flex flex-col md:block md:h-[290px] w-full items-center justify-center gap-3 py-2 overflow-visible"
      style={{ perspective: '1000px' }}
    >
      {visibleCards.map((card, slotIdx) => (
        <div
          key={card.id}
          className={`w-full md:w-[300px] md:absolute md:left-0 md:right-0 md:top-3 md:mx-auto transition-all duration-500 ease-out ${
            cardTransforms[slotIdx] || ''
          }`}
        >
          <TiltedStrategyCard
            badge={card.badge}
            title={card.title}
            subtitle={card.subtitle}
            tags={card.tags}
            footer={slotIdx === 1 ? 'Aktif di Depan' : 'Klik untuk fokus'}
            accent={card.accent}
            onClick={() => handleCardClick(slotIdx)}
          />
        </div>
      ))}
    </div>
  );
}

/**
 * Donut Chart Interaktif (Terinspirasi RoundedPieChart) untuk Analisis Produk.
 */
export function ForecastDonutChart({
  demandScore = 62,
  returnRiskLevel = 'Sedang',
  verdict = 'Potensial',
}) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const riskPenalty =
    returnRiskLevel === 'Rendah' ? 12 : returnRiskLevel === 'Tinggi' ? 34 : 22;
  const demandPart = Math.max(15, Math.min(80, Math.round(demandScore * 0.72)));
  const marginPart = Math.max(10, 100 - demandPart - riskPenalty);

  const segments = [
    { label: 'Daya Tarik Pasar', value: demandPart, color: '#9E7B66' },
    { label: 'Peluang Konversi', value: marginPart, color: '#3D2C22' },
    { label: `Risiko Retur (${returnRiskLevel})`, value: riskPenalty, color: '#E0B99E' },
  ];

  const r = 52;
  const circ = 2 * Math.PI * r;
  const gap = 6;
  const segLayout = segments.reduce(
    (acc, seg) => {
      const len = Math.max(0, (seg.value / 100) * circ - gap);
      const item = { ...seg, len, offset: acc.used };
      return { used: acc.used + (seg.value / 100) * circ, items: [...acc.items, item] };
    },
    { used: 0, items: [] }
  ).items;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-5 rounded-3xl bg-[#FAF7F4] border border-[#E6DDD4] p-4 sm:p-5">
      <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
        <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
          <circle
            cx="70"
            cy="70"
            r={r}
            fill="none"
            stroke="#EDE5DC"
            strokeWidth="14"
          />
          {segLayout.map((seg, idx) => (
            <circle
              key={seg.label}
              cx="70"
              cy="70"
              r={r}
              fill="none"
              stroke={seg.color}
              strokeWidth={hoveredIdx === idx ? '17' : '14'}
              strokeLinecap="round"
              strokeDasharray={`${seg.len} ${circ}`}
              strokeDashoffset={-seg.offset}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="transition-all duration-300 cursor-pointer"
            />
          ))}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
          <span className="text-2xl font-black text-[#181615] leading-none">
            {demandScore}
          </span>
          <span className="text-[10px] font-mono font-bold text-[#9E7B66] mt-1">
            / 100
          </span>
        </div>
      </div>

      <div className="flex-1 w-full space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-mono font-bold text-[#9E7B66]">
            KOMPOSISI SKOR &amp; RISIKO
          </span>
          <span className="rounded-full bg-white border border-[#E6DDD4] px-2.5 py-0.5 text-[10px] font-bold text-[#181615]">
            {verdict}
          </span>
        </div>
        {segments.map((seg, idx) => (
          <div
            key={seg.label}
            onMouseEnter={() => setHoveredIdx(idx)}
            onMouseLeave={() => setHoveredIdx(null)}
            className={`flex items-center justify-between gap-2 rounded-xl px-3 py-1.5 text-xs transition cursor-pointer ${
              hoveredIdx === idx ? 'bg-white shadow-2xs' : 'bg-white/60'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: seg.color }}
              />
              <span className="font-semibold text-[#181615] truncate">
                {seg.label}
              </span>
            </div>
            <span className="font-mono font-black text-[#5C4E44]">
              {seg.value}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Glass Folder Card untuk Radar Tren Sosmed (Terinspirasi GlassFolder):
 * 3 lapis (panel belakang berpola, lembar info di dalam saku, kaca depan frosted
 * yang miring saat hover dan terbuka saat diklik + menampilkan info lengkap).
 */
export function TrendGlassFolder({
  trend,
  isSelected = false,
  onSelect,
}) {
  const [isHovered, setIsHovered] = useState(false);
  const isOpen = isSelected;

  const platformUpper = String(trend?.platform || 'SOSMED').toUpperCase();
  const score = trend?.engagementScore ?? 0;
  const sentiment = trend?.sentiment || 'netral';

  const backGradients = {
    tiktok: 'linear-gradient(135deg, #3D2C22 0%, #6E5140 55%, #9E7B66 100%)',
    instagram: 'linear-gradient(135deg, #9E7B66 0%, #BFA08B 50%, #D9B69E 100%)',
    threads: 'linear-gradient(135deg, #2A1E17 0%, #5C4033 55%, #8C6A56 100%)',
    x: 'linear-gradient(135deg, #7C5F4D 0%, #9E7B66 55%, #C4A997 100%)',
  };
  const backBg =
    backGradients[String(trend?.platform || '').toLowerCase()] ||
    backGradients.tiktok;

  const sheets = [
    {
      name: `Skor ${score} · ${sentiment}`,
      meta: platformUpper,
      line1: trend?.hashtag || '#fashionlokal',
    },
    {
      name: trend?.topic || 'Tren Fashion',
      meta: 'INSIGHT',
      line1: trend?.insight || trend?.sampleCaption || 'Klik untuk lihat detail tren',
    },
  ];

  return (
    <button
      type="button"
      onClick={() => onSelect?.(trend)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      aria-expanded={isOpen}
      className="group relative w-full h-[210px] pt-7 text-left cursor-pointer focus:outline-none select-none"
      style={{ perspective: '1000px' }}
    >
      {/* Shadow */}
      <div
        className={`absolute left-5 right-5 bottom-1 h-8 rounded-full bg-[#3D2C22]/25 blur-xl transition-opacity duration-500 ${
          isOpen || isHovered ? 'opacity-90' : 'opacity-50'
        }`}
      />

      {/* Back Folder Panel (with tab cutout) */}
      <div
        className="relative w-full h-full rounded-3xl overflow-hidden shadow-md border border-white/30 transition-transform duration-500"
        style={{ background: backBg }}
      >
        {/* Organic Marble / Streak SVG Texture */}
        <svg
          aria-hidden="true"
          viewBox="0 0 320 190"
          className="absolute inset-0 w-full h-full opacity-35 pointer-events-none"
          preserveAspectRatio="none"
        >
          <path
            d="M-20 120 Q 80 40, 180 110 T 340 70 L 340 190 L -20 190 Z"
            fill="#FFFFFF"
            fillOpacity="0.16"
          />
          <path
            d="M-20 150 Q 110 85, 210 140 T 340 110 L 340 190 L -20 190 Z"
            fill="#FDF8F5"
            fillOpacity="0.12"
          />
        </svg>

        {/* Top-left Folder Tab Badge */}
        <div className="relative z-10 flex items-center justify-between px-4 pt-3">
          <span className="rounded-full bg-white/20 backdrop-blur-md border border-white/25 px-2.5 py-0.5 text-[10px] font-mono font-bold text-white tracking-wider">
            {platformUpper}
          </span>
          <span className="rounded-full bg-black/25 backdrop-blur-sm px-2 py-0.5 text-[10px] font-mono font-bold text-[#F5EDE7]">
            Score {score}
          </span>
        </div>
      </div>

      {/* Inner Rising Sheets (File Cards inside pocket) */}
      <div className="pointer-events-none absolute inset-x-4 top-5 bottom-6 z-10 overflow-visible">
        {sheets.map((sheet, idx) => {
          const liftY = isOpen ? -38 - idx * 14 : isHovered ? -14 - idx * 7 : 6 - idx * 4;
          const rot = isOpen
            ? idx === 0
              ? -3.5
              : 2.5
            : isHovered
              ? idx === 0
                ? -1.5
                : 1.5
              : 0;
          return (
            <div
              key={idx}
              style={{
                zIndex: idx + 1,
                transform: `translateY(${liftY}px) rotate(${rot}deg)`,
              }}
              className="absolute inset-x-0 top-6 h-[110px] rounded-2xl bg-white border border-[#E6DDD4] p-3 shadow-md transition-transform duration-500 ease-out"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-extrabold text-[#181615] truncate">
                  {sheet.name}
                </span>
                <span className="text-[9px] font-mono font-bold text-[#9E7B66] shrink-0">
                  {sheet.meta}
                </span>
              </div>
              <p className="mt-1.5 text-[10px] text-slate-500 line-clamp-2 leading-relaxed">
                {sheet.line1}
              </p>
            </div>
          );
        })}
      </div>

      {/* Frosted Glass Front Panel (Hinges forward on hover / open) */}
      <div
        style={{
          transformOrigin: '50% 100%',
          transform: isOpen
            ? 'rotateX(-22deg)'
            : isHovered
              ? 'rotateX(-10deg)'
              : 'rotateX(0deg)',
        }}
        className={`absolute inset-x-0 bottom-0 h-[126px] z-20 rounded-3xl border backdrop-blur-xl transition-all duration-500 ease-out p-4 flex flex-col justify-between ${
          isOpen
            ? 'bg-white/85 border-[#9E7B66] shadow-[0_18px_36px_rgba(61,44,34,0.18)]'
            : 'bg-white/72 border-white/80 shadow-[0_10px_28px_rgba(61,44,34,0.12)]'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-mono font-bold text-[#9E7B66] uppercase tracking-wider">
            {sentiment} · {trend?.hashtag ? trend.hashtag.split(' ')[0] : '#tren'}
          </span>
          <span
            className={`rounded-full px-2 py-0.5 text-[9px] font-bold transition ${
              isOpen
                ? 'bg-[#9E7B66] text-white'
                : 'bg-[#FAF7F4] border border-[#E6DDD4] text-[#5C4E44]'
            }`}
          >
            {isOpen ? 'Terbuka' : 'Klik Info'}
          </span>
        </div>

        <div>
          <div className="text-xs sm:text-sm font-black text-[#181615] leading-snug line-clamp-2">
            {trend?.topic}
          </div>
        </div>
      </div>
    </button>
  );
}
