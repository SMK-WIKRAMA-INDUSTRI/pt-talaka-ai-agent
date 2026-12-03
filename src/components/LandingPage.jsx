import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import {
  Package,
  Cpu,
  Menu,
  X,
  ChevronDown,
  LayoutDashboard,
  Presentation,
  BookOpen,
  LogOut,
  LogIn,
  User,
} from 'lucide-react';
import ShoeShowcase from './ShoeShowcase';
import ProductCatalogSection from './ProductCatalogSection';
import FeaturePhoneShowcase from './FeaturePhoneShowcase';
import ArcBenefitsCarousel from './ArcBenefitsCarousel';
import OmnichannelSection from './OmnichannelSection';
import WorkflowComparisonCanvas from './WorkflowComparisonCanvas';
import talakaLogo from '../assets/talaka-logo.svg';
import { GlyphBackground } from './ui/backgrounds-glyph';

export default function LandingPage({
  onScrollToChat,
  onSelectSamplePrompt,
  onOpenPresentation,
  onOpenDocs,
  onOpenAdmin,
  onOpenMyOrders,
  unreadNotifCount = 0,
  currentUser,
  onOpenLogin,
  onLogout,
  products,
  showExactStock,
  onUpdateStock,
  onResetProducts,
  onAskProduct,
  sizeProfile,
  onOpenSizeProfile,
  onOpenOutfitBuilder,
}) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const rootRef          = useRef(null);
  const navRef           = useRef(null);
  const navLogoRef       = useRef(null);
  const accountMenuRef   = useRef(null);
  const hasMountedNavRef = useRef(false);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target)) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  /* ── GSAP Morph Animation: Snug Flush Top Bar → Compact Floating Glass Pill on Scroll ── */
  useEffect(() => {
    const navEl = navRef.current;
    if (!navEl) return;

    const targetVars = isScrolled
      ? {
          y: 14,
          columnGap: 14,
          borderTopLeftRadius: 40,
          borderTopRightRadius: 40,
          borderBottomLeftRadius: 40,
          borderBottomRightRadius: 40,
          paddingTop: 7,
          paddingBottom: 7,
          paddingLeft: 14,
          paddingRight: 14,
          backgroundColor: 'rgba(255, 255, 255, 0.60)',
          borderColor: 'rgba(255, 255, 255, 0.78)',
          boxShadow:
            '0 14px 36px rgba(15, 23, 42, 0.10), inset 0 1px 0 rgba(255, 255, 255, 0.85)',
        }
      : {
          y: -1,
          columnGap: 24,
          borderTopLeftRadius: 0,
          borderTopRightRadius: 0,
          borderBottomLeftRadius: 22,
          borderBottomRightRadius: 22,
          paddingTop: 10,
          paddingBottom: 10,
          paddingLeft: 18,
          paddingRight: 18,
          backgroundColor: 'rgba(255, 255, 255, 0.96)',
          borderColor: 'rgba(226, 232, 240, 0.88)',
          boxShadow: '0 4px 20px rgba(15, 23, 42, 0.04)',
        };

    if (!hasMountedNavRef.current) {
      hasMountedNavRef.current = true;
      gsap.set(navEl, targetVars);
      if (navLogoRef.current) {
        gsap.set(navLogoRef.current, { scale: isScrolled ? 0.9 : 1 });
      }
      return;
    }

    gsap.to(navEl, {
      ...targetVars,
      duration: 0.5,
      ease: 'power3.out',
      overwrite: 'auto',
    });

    if (navLogoRef.current) {
      gsap.to(navLogoRef.current, {
        scale: isScrolled ? 0.9 : 1,
        duration: 0.45,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    }
  }, [isScrolled]);

  return (
    <div ref={rootRef} className="relative w-full bg-white text-slate-900 selection:bg-slate-900 selection:text-white overflow-x-clip">
      
      {/* Subtle High-Tech Background Grid & Radial Glows */}
      <div className="absolute inset-0 bg-tech-grid opacity-70 pointer-events-none -z-10" />
      <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[900px] h-[450px] bg-gradient-to-b from-blue-50/50 via-slate-50/30 to-transparent blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-[800px] right-0 w-[500px] h-[500px] bg-[#9E7B66]/5 blur-3xl rounded-full pointer-events-none -z-10" />

      {/* ═══════════════════════════ 1. NAVBAR (GSAP Morph: Snug Flush Top → Compact Floating Glass Pill) ═══════════════════════════ */}
      <header className="fixed top-0 left-0 right-0 z-50 flex flex-col items-center px-3 pointer-events-none">
        <nav
          ref={navRef}
          className="pointer-events-auto inline-flex w-full sm:w-fit max-w-full items-center justify-between sm:justify-start gap-2 sm:gap-6 border backdrop-blur-2xl backdrop-saturate-150 will-change-transform"
        >
          {/* Brand Logo (Khusus Logo Saja) */}
          <a
            href="#koleksi-3d"
            aria-label="Talaka Home"
            className="flex items-center shrink-0 group"
          >
            <img
              ref={navLogoRef}
              src={talakaLogo}
              alt="Talaka Logo"
              className="h-8 sm:h-9 w-auto object-contain transition-transform duration-200 group-hover:scale-105"
            />
          </a>

          {/* Concise Links (Desktop) */}
          <div className="hidden md:flex items-center gap-4 text-xs font-semibold text-slate-600">
            <a href="#katalog-produk" className="whitespace-nowrap hover:text-slate-950 transition-colors">
              Katalog
            </a>
            <a href="#fitur-utama" className="whitespace-nowrap hover:text-slate-950 transition-colors">
              Fitur AI
            </a>
            <a href="#manfaat-toko" className="whitespace-nowrap hover:text-slate-950 transition-colors">
              Keunggulan
            </a>
            {onOpenDocs && (
              <button
                type="button"
                onClick={onOpenDocs}
                className="whitespace-nowrap hover:text-slate-950 transition-colors cursor-pointer"
              >
                Docs
              </button>
            )}
          </div>

          {/* CTA Actions (Ringkas: 1 Dropdown Akun/Menu + 1 CTA Chatbot) */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Desktop Account / More Dropdown */}
            <div ref={accountMenuRef} className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setAccountMenuOpen((prev) => !prev)}
                aria-expanded={accountMenuOpen}
                className="relative inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white/85 px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-slate-900 hover:text-slate-950 transition-all cursor-pointer whitespace-nowrap"
              >
                <User className="h-3.5 w-3.5 text-[#9E7B66]" />
                <span className="max-w-[96px] truncate">
                  {currentUser ? currentUser.username : 'Menu'}
                </span>
                {unreadNotifCount > 0 && (
                  <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse" />
                )}
                <ChevronDown
                  className={`h-3.5 w-3.5 text-slate-400 transition-transform duration-200 ${
                    accountMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {accountMenuOpen && (
                <div className="absolute right-0 mt-2.5 w-56 rounded-2xl border border-slate-200/90 bg-white/95 backdrop-blur-2xl p-1.5 shadow-xl space-y-0.5 z-50">
                  {currentUser && (
                    <div className="px-3 py-2 border-b border-slate-100 mb-1 flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900 truncate">
                        {currentUser.username}
                      </span>
                      {currentUser.role === 'admin' && (
                        <span className="rounded-full bg-[#9E7B66]/15 text-[#9E7B66] px-2 py-0.5 text-[9px] font-mono font-bold">
                          ADMIN
                        </span>
                      )}
                    </div>
                  )}

                  {onOpenMyOrders && (
                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        onOpenMyOrders();
                      }}
                      className="w-full flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-950 transition cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <Package className="h-3.5 w-3.5 text-[#9E7B66]" />
                        Pesanan Saya
                      </span>
                      {unreadNotifCount > 0 && (
                        <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse" />
                      )}
                    </button>
                  )}

                  {currentUser?.role === 'admin' && onOpenAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        onOpenAdmin();
                      }}
                      className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[#7F5E4A] hover:bg-[#FDF8F5] transition cursor-pointer"
                    >
                      <LayoutDashboard className="h-3.5 w-3.5 text-[#9E7B66]" />
                      <span>Dashboard Admin</span>
                    </button>
                  )}

                  {onOpenPresentation && (
                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        onOpenPresentation();
                      }}
                      className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-950 transition cursor-pointer"
                    >
                      <Presentation className="h-3.5 w-3.5 text-slate-500" />
                      <span>Presentasi</span>
                    </button>
                  )}

                  {onOpenDocs && (
                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        onOpenDocs();
                      }}
                      className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-950 transition cursor-pointer"
                    >
                      <BookOpen className="h-3.5 w-3.5 text-[#9E7B66]" />
                      <span>Dokumentasi</span>
                    </button>
                  )}

                  <div className="pt-1 mt-1 border-t border-slate-100">
                    {currentUser ? (
                      <button
                        type="button"
                        onClick={() => {
                          setAccountMenuOpen(false);
                          onLogout();
                        }}
                        className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        <span>Keluar</span>
                      </button>
                    ) : (
                      onOpenLogin && (
                        <button
                          type="button"
                          onClick={() => {
                            setAccountMenuOpen(false);
                            onOpenLogin();
                          }}
                          className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 transition cursor-pointer"
                        >
                          <LogIn className="h-3.5 w-3.5 text-[#9E7B66]" />
                          <span>Masuk Akun</span>
                        </button>
                      )
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setAccountMenuOpen(false);
                onScrollToChat();
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3 sm:px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-black transition-all cursor-pointer whitespace-nowrap"
            >
              <Cpu className="h-3.5 w-3.5 text-[#9E7B66]" />
              <span className="sm:hidden">Chat AI</span>
              <span className="hidden sm:inline">Chatbot</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Tutup menu' : 'Buka menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden relative inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200/90 bg-white/90 text-slate-700 hover:text-slate-950 transition cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              {unreadNotifCount > 0 && !mobileMenuOpen && (
                <span className="absolute top-0.5 right-0.5 h-2 w-2 rounded-full bg-rose-500 animate-pulse" />
              )}
            </button>
          </div>
        </nav>

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="pointer-events-auto md:hidden mt-4 w-full max-w-md rounded-3xl border border-slate-200/90 bg-white/95 backdrop-blur-2xl p-4 shadow-xl space-y-3">
            <div className="grid grid-cols-3 gap-2">
              <a
                href="#katalog-produk"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-2xl bg-slate-50 border border-slate-200/80 px-3 py-2.5 text-center text-xs font-semibold text-slate-700 hover:text-slate-950"
              >
                Katalog
              </a>
              <a
                href="#fitur-utama"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-2xl bg-slate-50 border border-slate-200/80 px-3 py-2.5 text-center text-xs font-semibold text-slate-700 hover:text-slate-950"
              >
                Fitur AI
              </a>
              <a
                href="#manfaat-toko"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-2xl bg-slate-50 border border-slate-200/80 px-3 py-2.5 text-center text-xs font-semibold text-slate-700 hover:text-slate-950"
              >
                Keunggulan
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100">
              {onOpenMyOrders && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenMyOrders();
                  }}
                  className="relative flex-1 min-w-[120px] inline-flex items-center justify-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-800 cursor-pointer"
                >
                  <Package className="h-3.5 w-3.5 text-[#9E7B66]" />
                  <span>Pesanan</span>
                  {unreadNotifCount > 0 && (
                    <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse" />
                  )}
                </button>
              )}

              {onOpenPresentation && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenPresentation();
                  }}
                  className="flex-1 min-w-[120px] inline-flex items-center justify-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-800 cursor-pointer"
                >
                  <span>Presentasi</span>
                </button>
              )}

              {onOpenDocs && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenDocs();
                  }}
                  className="flex-1 min-w-[120px] inline-flex items-center justify-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-800 cursor-pointer"
                >
                  <BookOpen className="h-3.5 w-3.5 text-[#9E7B66]" />
                  <span>Docs</span>
                </button>
              )}

              {currentUser?.role === 'admin' && onOpenAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAdmin();
                  }}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-2xl bg-[#9E7B66] px-3 py-2.5 text-xs font-bold text-white cursor-pointer"
                >
                  <span>Dashboard Admin</span>
                </button>
              )}

              {currentUser ? (
                <div className="w-full flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-bold text-slate-900 truncate">
                      {currentUser.username}
                    </span>
                    {currentUser.role === 'admin' && (
                      <span className="rounded-full bg-[#9E7B66]/15 text-[#9E7B66] px-1.5 py-0.5 text-[9px] font-mono font-bold">
                        ADMIN
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onLogout();
                    }}
                    className="rounded-full bg-white border border-slate-200 px-3 py-1 text-[11px] font-bold text-rose-600 cursor-pointer"
                  >
                    Keluar
                  </button>
                </div>
              ) : (
                onOpenLogin && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenLogin();
                    }}
                    className="w-full inline-flex items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-bold text-slate-800 cursor-pointer"
                  >
                    Masuk Akun
                  </button>
                )
              )}
            </div>
          </div>
        )}
      </header>

      {/* Spacer for fixed top navbar so hero content starts cleanly below it */}
      <div className="h-16" aria-hidden="true" />

      {/* ═══════════════════════════ 2. HERO SECTION (100% RESTORED ROTATING HUB + CABLES + GLYPH BG) ═══════════════════════════ */}
      <section id="koleksi-3d" className="relative overflow-hidden">
        <GlyphBackground
          className="relative pt-12 pb-24 md:pt-16 md:pb-32 w-full"
          glowColor="#94a3b8"
          shapeColor="#9E7B66"
          fontSize={10}
          interactive={true}
        >
          {/* 3D Rotating Shoe Showcase (Persis Foto 2) */}
          <div className="relative mx-auto max-w-5xl px-4 sm:px-6 flex flex-col items-center text-center">
            <ShoeShowcase
              onSelectSamplePrompt={onSelectSamplePrompt}
              onScrollToChat={onScrollToChat}
            />
          </div>

          {/* Soft feathered blur transition at bottom of Hero section (no harsh cutoff line!) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent via-white/75 to-white backdrop-blur-[2px] z-20"
          />
        </GlyphBackground>
      </section>

      {/* ═══════════════════════════ 2.5 LIVE PRODUCT CATALOG (SYNCED WITH AI) ═══════════════════════════ */}
      <ProductCatalogSection
        products={products}
        showExactStock={showExactStock}
        isAdmin={currentUser?.role === 'admin'}
        onOpenLogin={onOpenLogin}
        onUpdateStock={onUpdateStock}
        onResetProducts={onResetProducts}
        onAskProduct={onAskProduct}
        sizeProfile={sizeProfile}
        onOpenSizeProfile={onOpenSizeProfile}
        onOpenOutfitBuilder={onOpenOutfitBuilder}
      />

      {/* ═══════════════════════════ 3. INTERACTIVE PHONE FEATURE SHOWCASE ═══════════════════════════ */}
      <FeaturePhoneShowcase
        onSelectSamplePrompt={onSelectSamplePrompt}
        onScrollToChat={onScrollToChat}
      />

      {/* ═══════════════════════════ 4. CURVED ARC CAROUSEL (Photo 2 Inspired) ═══════════════════════════ */}
      <ArcBenefitsCarousel
        onSelectSamplePrompt={onSelectSamplePrompt}
        onScrollToChat={onScrollToChat}
      />

      {/* ═══════════════════════════ 4.5 INTERACTIVE FOLDER & FLOATING TILES (Photo 3 Inspired) ═══════════════════════════ */}
      <OmnichannelSection onScrollToChat={onScrollToChat} />

      {/* ═══════════════════════════ 5. DOTTED WORKFLOW NODE CANVAS (Photo 1 Inspired) ═══════════════════════════ */}
      <WorkflowComparisonCanvas onScrollToChat={onScrollToChat} />

    </div>
  );
}
