import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  FileText,
  Globe,
  ImagePlus,
  Megaphone,
  RefreshCw,
  Save,
  Send,
  Sparkles,
  Target,
  TrendingUp,
  Users,
  Wand2,
  X,
} from 'lucide-react';
import {
  formatReportDigestForMessenger,
  generateThreeDayAiReport,
  simulateProductPrediction,
} from '../services/analyticsAi';
import {
  APIFY_ACTOR_CATALOG,
  loadApifyConfig,
  saveApifyConfig,
  syncSocialTrendsFromApify,
} from '../services/apifyTrends';
import { dispatchOmnichannelMessage } from '../services/omnichannel';
import {
  fetchAiReportsFromDb,
  fetchRecentChatMessagesFromDb,
  fetchSocialTrendsFromDb,
  saveAiReportToDb,
} from '../services/supabase';
import {
  AnimatedPromoDeck,
  ForecastDonutChart,
  StrategyFanDeck,
  TrendCoverflowCarousel,
  TrendGlassFolder,
} from './AnalyticsVisuals';

function MoccaSelect({ value, options, onChange, ariaLabel }) {
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  const activeOpt = options.find((o) => o.value === value) || options[0];

  return (
    <div ref={boxRef} className="relative">
      <button
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`w-full flex items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 text-xs font-bold transition cursor-pointer ${
          open
            ? 'bg-white border-[#9E7B66] text-[#181615] shadow-xs'
            : 'bg-[#FAF7F4] border-[#E6DDD4] text-[#181615] hover:border-[#9E7B66]'
        }`}
      >
        <span className="truncate">{activeOpt?.label}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[#9E7B66] shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 mt-1.5 rounded-2xl bg-white border border-[#E6DDD4] shadow-[0_16px_40px_rgba(24,22,21,0.12)] p-1.5 space-y-0.5 z-50">
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={String(opt.value)}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs transition cursor-pointer ${
                  isSelected
                    ? 'bg-[#F5EDE7] text-[#181615] font-bold'
                    : 'text-[#4A413B] hover:bg-[#FAF7F4]'
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {isSelected && <Check className="w-3.5 h-3.5 text-[#9E7B66] shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

const PLATFORM_BADGES = {
  tiktok: 'bg-slate-900 text-white',
  instagram: 'bg-pink-600 text-white',
  threads: 'bg-neutral-800 text-white',
  x: 'bg-sky-600 text-white',
  shopee: 'bg-orange-600 text-white',
};

function formatDateTime(iso) {
  try {
    return new Date(iso).toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '-';
  }
}

export default function AdminAnalyticsTab({ products, orders }) {
  const [subView, setSubView] = useState('output');
  const [reports, setReports] = useState([]);
  const [selectedReportId, setSelectedReportId] = useState('');
  const [socialTrends, setSocialTrends] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSendingDigest, setIsSendingDigest] = useState(false);
  const [feedbackBanner, setFeedbackBanner] = useState('');
  const [detailModal, setDetailModal] = useState(null);
  const [copiedModalText, setCopiedModalText] = useState(false);

  // Simulator Prediksi Produk State
  const [simName, setSimName] = useState('');
  const [simCategory, setSimCategory] = useState('Outer');
  const [simPrice, setSimPrice] = useState('329000');
  const [simNotes, setSimNotes] = useState('');
  const [simImage, setSimImage] = useState(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simResult, setSimResult] = useState(null);
  const simFileInputRef = useRef(null);

  // Apify Social Radar State (Tahap D)
  const [apifyCfg, setApifyCfg] = useState(() => loadApifyConfig());
  const [isSyncingApify, setIsSyncingApify] = useState(false);
  const [selectedTrend, setSelectedTrend] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.all([fetchAiReportsFromDb(), fetchSocialTrendsFromDb()]).then(
      ([repList, trendList]) => {
        if (!active) return;
        setReports(repList);
        if (repList[0]) setSelectedReportId(repList[0].id);
        setSocialTrends(trendList);
      }
    );
    return () => {
      active = false;
    };
  }, []);

  const activeReport =
    reports.find((r) => r.id === selectedReportId) || reports[0] || null;

  async function handleGenerateReportNow() {
    if (isGenerating) return;
    setSubView('output');
    setIsGenerating(true);
    setFeedbackBanner('');
    try {
      const [recentChats, trends] = await Promise.all([
        fetchRecentChatMessagesFromDb(40),
        fetchSocialTrendsFromDb(),
      ]);
      setSocialTrends(trends);

      // Prioritaskan percakapan pelanggan asli (non-admin) untuk analisis kebutuhan pasar
      const customerChats = recentChats.filter(
        (c) => String(c.username || '').toLowerCase() !== 'admin'
      );
      const chatsForAi = customerChats.length > 0 ? customerChats : recentChats;

      const generated = await generateThreeDayAiReport({
        products,
        orders,
        chatMessages: chatsForAi,
        socialTrends: trends,
        triggeredBy: 'manual',
      });

      const { report } = await saveAiReportToDb(generated);
      setReports((prev) => [report, ...prev]);
      setSelectedReportId(report.id);
      setFeedbackBanner(
        `Laporan "${report.reportTitle}" siap di halaman Output Analisis!`
      );
    } catch (err) {
      setFeedbackBanner(err.message || 'Gagal menjalankan analisis AI.');
    } finally {
      setIsGenerating(false);
    }
  }

  async function handleSendDigestToAdmin() {
    if (!activeReport || isSendingDigest) return;
    setIsSendingDigest(true);
    setFeedbackBanner('');
    try {
      const digestText = formatReportDigestForMessenger(activeReport);
      const res = await dispatchOmnichannelMessage({
        message: digestText,
        sendToAdmin: true,
      });
      if (res.telegramSent || res.whatsappSent) {
        setFeedbackBanner(
          `Ringkasan laporan terkirim ke Admin (${[
            res.telegramSent ? 'Telegram' : null,
            res.whatsappSent ? 'WhatsApp' : null,
          ]
            .filter(Boolean)
            .join(' & ')})!`
        );
      } else {
        setFeedbackBanner(
          res.notes.join(' · ') ||
            'Isi token Bot Telegram / Fonnte WA di tab "Bot Telegram & WA" dulu untuk kirim ringkasan.'
        );
      }
    } finally {
      setIsSendingDigest(false);
    }
  }

  function handleSelectSimImage(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setFeedbackBanner('File harus berupa gambar (JPG, PNG, atau WebP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setSimImage({
        name: file.name,
        dataUrl: String(reader.result || ''),
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  }

  async function handleRunSimulation(e) {
    e.preventDefault();
    if ((!simName.trim() && !simImage?.dataUrl) || isSimulating) return;
    setIsSimulating(true);
    try {
      const result = await simulateProductPrediction({
        productName: simName.trim() || `Desain ${simCategory} Baru`,
        category: simCategory,
        price: Number(simPrice) || 250000,
        targetNotes: simNotes.trim(),
        productImageDataUrl: simImage?.dataUrl || '',
        products,
        socialTrends,
      });
      setSimResult({
        ...result,
        previewImageUrl: simImage?.dataUrl || '',
      });
    } finally {
      setIsSimulating(false);
    }
  }

  function handleTogglePlatform(platformId) {
    setApifyCfg((prev) => {
      const exists = prev.platforms.includes(platformId);
      const nextPlatforms = exists
        ? prev.platforms.filter((p) => p !== platformId)
        : [...prev.platforms, platformId];
      return {
        ...prev,
        platforms: nextPlatforms.length > 0 ? nextPlatforms : [platformId],
      };
    });
  }

  async function handleSyncApifyNow(e) {
    e?.preventDefault?.();
    if (isSyncingApify) return;
    setIsSyncingApify(true);
    setFeedbackBanner('');
    saveApifyConfig(apifyCfg);

    try {
      const result = await syncSocialTrendsFromApify(apifyCfg);
      const refreshed = await fetchSocialTrendsFromDb();
      setSocialTrends(refreshed);
      const warnText =
        result.errors?.length > 0
          ? ` (Catatan: ${result.errors.join('; ')})`
          : '';
      setFeedbackBanner(
        `Berhasil menarik ${result.rawCount} konten sosmed via Apify → diringkas menjadi ${result.trends.length} tren baru & tersimpan!${warnText}`
      );
    } catch (err) {
      setFeedbackBanner(err.message || 'Gagal sinkronisasi data Apify.');
    } finally {
      setIsSyncingApify(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Top Schedule & Mode Switcher (1 Baris Rapi di Desktop) */}
      <div className="rounded-3xl bg-white border border-[#E6DDD4] p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-3 shadow-2xs">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-2xl bg-slate-900 text-white flex items-center justify-center shrink-0">
            <CalendarClock className="w-4 h-4 text-[#D6B7A5]" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-extrabold text-slate-950 flex flex-wrap items-center gap-1.5">
              <span className="truncate">Jadwal Laporan Otomatis: Setiap 3 Hari</span>
              <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[9px] font-mono font-bold text-emerald-700 shrink-0">
                CRON 0 2 */3 * *
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5 truncate">
              {socialTrends.length} sinyal tren sosmed + {orders.length} order + data stok &amp; chat live.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
          <div className="inline-flex flex-wrap rounded-2xl bg-[#FAF7F4] border border-[#E6DDD4] p-1 gap-0.5">
            <button
              type="button"
              onClick={() => setSubView('output')}
              className={`rounded-xl px-2.5 py-1.5 text-[11px] font-bold transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                subView === 'output'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Output Analisis</span>
            </button>
            <button
              type="button"
              onClick={() => setSubView('reports')}
              className={`rounded-xl px-2.5 py-1.5 text-[11px] font-bold transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                subView === 'reports'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Riwayat ({reports.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setSubView('simulator')}
              className={`rounded-xl px-2.5 py-1.5 text-[11px] font-bold transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                subView === 'simulator'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              <Wand2 className="w-3.5 h-3.5" />
              <span>Prediksi Produk</span>
            </button>
            <button
              type="button"
              onClick={() => setSubView('apify')}
              className={`rounded-xl px-2.5 py-1.5 text-[11px] font-bold transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                subView === 'apify'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Radar Sosmed</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleGenerateReportNow}
            disabled={isGenerating}
            className="rounded-2xl bg-[#9E7B66] hover:bg-[#8a6854] text-white px-3.5 py-2 text-[11px] font-bold transition cursor-pointer flex items-center gap-1.5 disabled:opacity-50 shadow-xs whitespace-nowrap"
          >
            {isGenerating ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            <span>
              {isGenerating
                ? 'Menganalisis...'
                : 'Jalankan Analisis Sekarang'}
            </span>
          </button>
        </div>
      </div>

      {feedbackBanner && (
        <div className="rounded-2xl border border-[#9E7B66]/30 bg-[#9E7B66]/10 px-4 py-3 text-xs font-semibold text-slate-900 flex items-center justify-between gap-2">
          <span>{feedbackBanner}</span>
          <button
            type="button"
            onClick={() => setFeedbackBanner('')}
            className="font-bold text-slate-600 hover:text-slate-950 cursor-pointer"
          >
            ×
          </button>
        </div>
      )}

      {/* ═══════════════════ SUB-VIEW 1: OUTPUT ANALISIS (VISUAL-FIRST + MODAL) ═══════════════════ */}
      {subView === 'output' && (
        <div className="space-y-4">
          {isGenerating ? (
            <div className="rounded-3xl bg-white border border-[#E6DDD4] p-10 text-center space-y-3 shadow-xs">
              <RefreshCw className="w-8 h-8 text-[#9E7B66] mx-auto animate-spin" />
              <div className="text-sm font-extrabold text-slate-950">
                Sedang Menganalisis Data Toko &amp; Chat Pelanggan...
              </div>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Menggabungkan chat non-admin, order aktif, stok kritis, dan tren media sosial.
              </p>
            </div>
          ) : activeReport ? (
            <div className="rounded-3xl bg-white border border-[#E6DDD4] p-5 sm:p-6 shadow-xs space-y-5">
              {/* Compact Header */}
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-block rounded-full bg-[#9E7B66]/10 border border-[#9E7B66]/25 px-2.5 py-0.5 text-[10px] font-mono font-bold text-[#9E7B66]">
                      {activeReport.periodLabel || 'LAPORAN ANALISIS AI'}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      {formatDateTime(activeReport.createdAt)}
                    </span>
                  </div>
                  <h2 className="text-lg sm:text-xl font-black text-slate-950 truncate">
                    {activeReport.reportTitle}
                  </h2>
                  {activeReport.summary && (
                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      <p className="text-xs text-[#4A413B] line-clamp-1 max-w-2xl">
                        {activeReport.summary}
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          setDetailModal({
                            badge: activeReport.periodLabel || 'RINGKASAN EKSEKUTIF',
                            title: activeReport.reportTitle,
                            body: activeReport.summary,
                            copyText: activeReport.summary,
                          })
                        }
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-[#9E7B66] hover:underline cursor-pointer shrink-0"
                      >
                        <FileText className="w-3 h-3" />
                        <span>Baca Lengkap</span>
                      </button>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleSendDigestToAdmin}
                  disabled={isSendingDigest}
                  className="rounded-xl bg-slate-900 text-white px-3.5 py-2 text-xs font-bold hover:bg-black transition cursor-pointer flex items-center gap-1.5 disabled:opacity-40 shrink-0"
                >
                  <Send className="w-3.5 h-3.5 text-[#D6B7A5]" />
                  <span>{isSendingDigest ? 'Mengirim...' : 'Kirim ke Telegram / WA'}</span>
                </button>
              </div>

              {/* 4 Compact KPI Strip Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="rounded-2xl bg-[#FAF7F4] border border-[#E6DDD4] p-3.5 space-y-1">
                  <div className="text-[10px] font-mono font-bold text-[#9E7B66] flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    <span>SEGMEN UTAMA</span>
                  </div>
                  <div className="text-xs font-extrabold text-slate-950 line-clamp-1">
                    {activeReport.targetAudience?.primarySegment || '-'}
                  </div>
                  <div className="text-[10px] text-slate-500">
                    Usia {activeReport.targetAudience?.ageRange || '-'}
                  </div>
                </div>

                <div className="rounded-2xl bg-[#FAF7F4] border border-[#E6DDD4] p-3.5 space-y-1">
                  <div className="text-[10px] font-mono font-bold text-[#9E7B66] flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>JAM RAMAI</span>
                  </div>
                  <div className="text-xs font-extrabold text-slate-950 line-clamp-1">
                    {activeReport.targetAudience?.peakHours || '-'}
                  </div>
                  <div className="text-[10px] text-slate-500">Waktu posting &amp; promo</div>
                </div>

                <div className="rounded-2xl bg-[#FAF7F4] border border-[#E6DDD4] p-3.5 space-y-1">
                  <div className="text-[10px] font-mono font-bold text-emerald-700 flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" />
                    <span>TREN TERKUAT</span>
                  </div>
                  <div className="text-xs font-extrabold text-slate-950 line-clamp-1">
                    {activeReport.trendingHighlights?.[0]?.topic || '-'}
                  </div>
                  <div className="text-[10px] font-mono font-bold text-emerald-700">
                    {activeReport.trendingHighlights?.[0]?.platform?.toUpperCase() || 'SOSMED'}{' '}
                    {activeReport.trendingHighlights?.[0]?.growth || ''}
                  </div>
                </div>

                <div className="rounded-2xl bg-[#FAF7F4] border border-[#E6DDD4] p-3.5 space-y-1">
                  <div className="text-[10px] font-mono font-bold text-[#9E7B66] flex items-center gap-1">
                    <Target className="w-3 h-3" />
                    <span>AKSI PRIORITAS</span>
                  </div>
                  <div className="text-xs font-extrabold text-slate-950 line-clamp-1">
                    {activeReport.storeInsights?.[0]?.title || '-'}
                  </div>
                  <div className="text-[10px] text-slate-500 line-clamp-1">
                    {activeReport.storeInsights?.[0]?.action || '-'}
                  </div>
                </div>
              </div>

              {/* Sorotan Tren Media Sosial (Visual Carousel + Click-to-Modal Pills) */}
              {activeReport.trendingHighlights?.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-extrabold text-[#181615] flex items-center gap-1.5">
                      <TrendingUp className="w-4 h-4 text-[#9E7B66]" />
                      <span>Sorotan Tren Sosmed (Klik kartu untuk detail)</span>
                    </div>
                  </div>
                  <TrendCoverflowCarousel items={activeReport.trendingHighlights} />
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                    {activeReport.trendingHighlights.map((tr, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() =>
                          setDetailModal({
                            badge: `${String(tr.platform || 'TREN').toUpperCase()} · ${tr.growth || ''}`,
                            title: tr.topic,
                            body: tr.keyFinding || '-',
                            copyText: `${tr.topic} (${tr.growth}): ${tr.keyFinding}`,
                          })
                        }
                        className="rounded-2xl border border-[#E6DDD4] bg-[#FAF7F4] hover:border-[#9E7B66] p-3 text-left transition cursor-pointer space-y-1"
                      >
                        <div className="flex items-center justify-between text-[10px] font-mono font-bold">
                          <span className="uppercase text-[#9E7B66]">{tr.platform}</span>
                          <span className="text-emerald-700">{tr.growth}</span>
                        </div>
                        <div className="text-xs font-bold text-slate-900 line-clamp-1">
                          {tr.topic}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Compact Insight Toko & Pain Points (Click -> Modal) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-3xl bg-[#FAF7F4] border border-[#E6DDD4] p-4 space-y-2.5">
                  <div className="text-xs font-extrabold text-[#181615] flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Insight Toko &amp; Stok (Klik untuk detail)</span>
                  </div>
                  <div className="space-y-2">
                    {(activeReport.storeInsights || []).map((ins, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() =>
                          setDetailModal({
                            badge: `INSIGHT · ${String(ins.type || 'TOKO').toUpperCase()}`,
                            title: ins.title,
                            body: ins.detail || ins.action,
                            meta: ins.action ? `Rekomendasi Aksi: ${ins.action}` : '',
                            copyText: `${ins.title}\n${ins.detail || ''}\nAksi: ${ins.action || ''}`,
                          })
                        }
                        className="w-full text-left rounded-2xl bg-white border border-[#E6DDD4] hover:border-[#9E7B66] p-3 text-[11px] space-y-0.5 transition cursor-pointer"
                      >
                        <div className="font-extrabold text-[#181615] line-clamp-1">
                          {ins.title}
                        </div>
                        <div className="font-semibold text-[#9E7B66] line-clamp-1">
                          → {ins.action}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-3xl bg-[#FAF7F4] border border-[#E6DDD4] p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="text-xs font-extrabold text-[#181615] flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-amber-600" />
                      <span>Kebutuhan &amp; Keluhan User</span>
                    </div>
                    {(activeReport.targetAudience?.keyPainPoints || []).length > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          setDetailModal({
                            badge: 'KEBUTUHAN PELANGGAN',
                            title: activeReport.targetAudience?.primarySegment || 'Keluhan & Kebutuhan User',
                            body: (activeReport.targetAudience?.keyPainPoints || [])
                              .map((p, idx) => `${idx + 1}. ${p}`)
                              .join('\n'),
                            copyText: (activeReport.targetAudience?.keyPainPoints || []).join('\n'),
                          })
                        }
                        className="text-[11px] font-bold text-[#9E7B66] hover:underline cursor-pointer"
                      >
                        Lihat Semua
                      </button>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    {(activeReport.targetAudience?.keyPainPoints || []).slice(0, 3).map((pt, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() =>
                          setDetailModal({
                            badge: 'PAIN POINT PELANGGAN',
                            title: `Kebutuhan User #${i + 1}`,
                            body: pt,
                            copyText: pt,
                          })
                        }
                        className="w-full text-left rounded-2xl bg-white border border-[#EDE5DC] hover:border-[#9E7B66] px-3 py-2 text-[11px] font-medium text-slate-800 line-clamp-1 transition cursor-pointer"
                      >
                        • {pt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Strategi Promo (Compact Fan Deck + Modal Detail Buttons) */}
              {activeReport.promoRecommendations?.length > 0 && (
                <div className="space-y-3">
                  <div className="text-xs font-extrabold text-[#181615] flex items-center gap-1.5">
                    <Megaphone className="w-4 h-4 text-[#9E7B66]" />
                    <span>Strategi Promosi &amp; Bundling</span>
                  </div>
                  <StrategyFanDeck
                    cards={activeReport.promoRecommendations.map((promo, i) => ({
                      id: `promo-${i}`,
                      meta: `${promo.channel || 'OMNICHANNEL'} · ${promo.offer || 'Promo'}`,
                      title: promo.campaignName,
                      blurb: promo.hookContent || promo.bundleItems,
                      action: promo.bundleItems ? `Produk: ${promo.bundleItems}` : '',
                    }))}
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {activeReport.promoRecommendations.map((promo, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() =>
                          setDetailModal({
                            badge: promo.channel || 'PROMO BUNDLING',
                            title: promo.campaignName,
                            body: promo.hookContent || promo.offer || '-',
                            meta: `Penawaran: ${promo.offer || '-'} · Produk: ${promo.bundleItems || '-'}`,
                            copyText: `${promo.campaignName}\n${promo.hookContent || ''}\nOffer: ${promo.offer || ''} (${promo.bundleItems || ''})`,
                          })
                        }
                        className="rounded-2xl border border-[#E6DDD4] bg-[#FAF7F4] hover:border-[#9E7B66] p-3 text-left transition cursor-pointer flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-[10px] font-mono font-bold text-[#9E7B66] truncate">
                            {promo.channel || 'OMNICHANNEL'}
                          </div>
                          <div className="text-xs font-bold text-slate-900 truncate">
                            {promo.campaignName}
                          </div>
                        </div>
                        <span className="shrink-0 rounded-xl bg-white border border-[#E6DDD4] px-2.5 py-1 text-[10px] font-bold text-slate-700">
                          Detail →
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-3xl bg-white border border-[#E6DDD4] p-10 text-center space-y-3">
              <Sparkles className="w-9 h-9 text-[#9E7B66] mx-auto" />
              <div className="text-sm font-extrabold text-slate-900">
                Belum Ada Output Analisis
              </div>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Klik <strong>Jalankan Analisis Sekarang</strong> di kanan atas untuk langsung membaca chat pelanggan, order, stok, dan tren sosmed.
              </p>
            </div>
          )}
        </div>
      )}

      {/* ═══════════════════ SUB-VIEW 2: RIWAYAT LAPORAN ═══════════════════ */}
      {subView === 'reports' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          <div className="xl:col-span-7 space-y-2.5">
            <div className="text-[11px] font-mono font-bold text-slate-500 px-1">
              ARSIP LAPORAN ({reports.length}) · KLIK UNTUK BUKA DI OUTPUT ANALISIS
            </div>
            {reports.length === 0 ? (
              <div className="rounded-3xl bg-white border border-[#E6DDD4] p-8 text-center space-y-2">
                <BarChart3 className="w-7 h-7 text-[#9E7B66] mx-auto" />
                <div className="text-xs font-bold text-slate-900">
                  Belum ada laporan tersimpan
                </div>
                <p className="text-[11px] text-slate-500">
                  Klik <strong>Jalankan Analisis Sekarang</strong> untuk membuat laporan pertama.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {reports.map((rep) => (
                  <button
                    key={rep.id}
                    type="button"
                    onClick={() => {
                      setSelectedReportId(rep.id);
                      setSubView('output');
                    }}
                    className={`w-full text-left rounded-3xl border p-4 transition cursor-pointer space-y-1.5 ${
                      activeReport?.id === rep.id
                        ? 'bg-white border-slate-900 ring-2 ring-slate-900/10 shadow-sm'
                        : 'bg-white border-[#E6DDD4] hover:border-slate-400'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[9px] font-mono font-bold text-slate-700">
                        {rep.triggeredBy === 'cron_3d' ? 'AUTO 3 HARI' : 'MANUAL'}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">
                        {formatDateTime(rep.createdAt)}
                      </span>
                    </div>
                    <div className="text-xs font-extrabold text-slate-950 line-clamp-1">
                      {rep.reportTitle}
                    </div>
                    <p className="text-[11px] text-slate-500 line-clamp-2">
                      {rep.summary}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Social Trend Feed Box */}
          <div className="xl:col-span-5 rounded-3xl bg-white border border-[#E6DDD4] p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold text-[#9E7B66]">
                SINYAL TREN SOSMED AKTIF
              </span>
              <button
                type="button"
                onClick={() => setSubView('apify')}
                className="text-[10px] font-mono font-bold text-slate-700 underline hover:text-slate-950 cursor-pointer"
              >
                Sync Apify →
              </button>
            </div>
            <div className="space-y-2">
              {socialTrends.slice(0, 5).map((t) => (
                <div
                  key={t.id}
                  className="rounded-2xl bg-[#FAF7F4] border border-[#E6DDD4]/80 p-2.5 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-md px-1.5 py-0.5 text-[9px] font-mono font-bold uppercase ${
                        PLATFORM_BADGES[t.platform] || 'bg-slate-800 text-white'
                      }`}
                    >
                      {t.platform}
                    </span>
                    <span className="text-[10px] font-mono font-bold text-emerald-700">
                      Score {t.engagementScore}
                    </span>
                  </div>
                  <div className="text-[11px] font-bold text-slate-900">
                    {t.topic}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════ SUB-VIEW 2: SIMULATOR PREDIKSI PRODUK ═══════════════════ */}
      {subView === 'simulator' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Input Form */}
          <form
            onSubmit={handleRunSimulation}
            className="xl:col-span-5 rounded-3xl bg-white border border-[#E6DDD4] p-5 space-y-4 shadow-xs"
          >
            <div>
              <span className="inline-block rounded-full bg-[#9E7B66]/10 border border-[#9E7B66]/25 px-2.5 py-0.5 text-[10px] font-mono font-bold text-[#9E7B66]">
                WHAT-IF PRODUCT FORECAST
              </span>
              <h3 className="text-base font-black text-slate-950 mt-1">
                Simulasi Prediksi Penjualan Produk Baru
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Uji rencana produk sebelum produksi — AI memprediksi skor laku,
                estimasi omset, risiko retur, dan strategi promosinya.
              </p>
            </div>

            <div className="space-y-3">
              {/* Upload Foto Baju / Desain Produk */}
              <div>
                <label className="block text-[10px] font-mono font-bold text-slate-500 mb-1">
                  FOTO BAJU / DESAIN PRODUK (OPSIONAL · DIBACA GEMINI VISION)
                </label>
                <input
                  ref={simFileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleSelectSimImage}
                  className="hidden"
                />
                {simImage ? (
                  <div className="relative rounded-2xl border border-[#E6DDD4] bg-[#FDF8F5] p-2.5 flex items-center gap-3">
                    <img
                      src={simImage.dataUrl}
                      alt={simImage.name}
                      className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0 bg-white"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-bold text-slate-900 truncate">
                        {simImage.name}
                      </div>
                      <div className="text-[11px] text-[#9E7B66] font-medium mt-0.5">
                        Siap dinilai AI (desain, warna &amp; kelayakan jual)
                      </div>
                      <button
                        type="button"
                        onClick={() => simFileInputRef.current?.click()}
                        className="mt-1 text-[11px] font-bold text-slate-700 underline hover:text-slate-950 cursor-pointer"
                      >
                        Ganti foto
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSimImage(null)}
                      aria-label="Hapus foto produk"
                      className="w-7 h-7 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-rose-600 cursor-pointer shrink-0"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => simFileInputRef.current?.click()}
                    className="w-full rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/70 hover:border-[#9E7B66] hover:bg-[#FDF8F5] px-4 py-4 flex flex-col items-center justify-center gap-1.5 text-center transition cursor-pointer"
                  >
                    <ImagePlus className="w-5 h-5 text-[#9E7B66]" />
                    <span className="text-xs font-bold text-slate-800">
                      Upload Foto Baju / Sampel Desain
                    </span>
                    <span className="text-[11px] text-slate-500">
                      AI akan menilai apakah model &amp; warnanya bagus dan layak dijual
                    </span>
                  </button>
                )}
              </div>

              <div>
                <label className="block text-[10px] font-mono font-bold text-slate-500 mb-1">
                  NAMA PRODUK YANG INGIN DIJUAL
                </label>
                <input
                  type="text"
                  required={!simImage}
                  value={simName}
                  onChange={(e) => setSimName(e.target.value)}
                  placeholder="Contoh: Jaket Denim Oversize Vintage Wash"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900 focus:border-slate-900 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[10px] font-mono font-bold text-slate-500 mb-1">
                    KATEGORI
                  </label>
                  <MoccaSelect
                    ariaLabel="Kategori produk simulasi"
                    value={simCategory}
                    onChange={setSimCategory}
                    options={[
                      { value: 'Atasan', label: 'Atasan' },
                      { value: 'Bawahan', label: 'Bawahan' },
                      { value: 'Outer', label: 'Outer / Jaket' },
                      { value: 'Dress', label: 'Dress' },
                      { value: 'Sepatu', label: 'Sepatu / Sneaker' },
                    ]}
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono font-bold text-slate-500 mb-1">
                    RENCANA HARGA (RP)
                  </label>
                  <input
                    type="number"
                    min={50000}
                    step={1000}
                    value={simPrice}
                    onChange={(e) => setSimPrice(e.target.value)}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-bold text-slate-900 focus:border-slate-900 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono font-bold text-slate-500 mb-1">
                  DETAIL BAHAN / TARGET / KEUNGGULAN (OPSIONAL)
                </label>
                <textarea
                  rows={3}
                  value={simNotes}
                  onChange={(e) => setSimNotes(e.target.value)}
                  placeholder="Contoh: Bahan denim 12oz adem, unisex, warna earth-tone mocca & charcoal, target mahasiswa..."
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900 focus:border-slate-900 focus:bg-white focus:outline-none resize-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSimulating || (!simName.trim() && !simImage?.dataUrl)}
              className="w-full rounded-2xl bg-slate-900 hover:bg-black text-white py-3 text-xs font-bold transition cursor-pointer flex items-center justify-center gap-2 disabled:opacity-40"
            >
              {isSimulating ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Wand2 className="w-4 h-4 text-[#D6B7A5]" />
              )}
              <span>
                {isSimulating
                  ? 'AI Sedang Menghitung Prediksi...'
                  : 'Prediksi Hasil Penjualan'}
              </span>
            </button>
          </form>

          {/* Forecast Output */}
          <div className="xl:col-span-7">
            {simResult ? (
              <div className="rounded-3xl bg-white border border-[#E6DDD4] p-5 sm:p-6 shadow-xs space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <div className="text-[10px] font-mono font-bold text-[#9E7B66]">
                      HASIL SIMULASI AI FORECAST
                    </div>
                    <h3 className="text-lg font-black text-slate-950">
                      {simResult.productName}
                    </h3>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-black text-emerald-600">
                      {simResult.demandScore}
                      <span className="text-xs text-slate-400 font-mono">
                        /100
                      </span>
                    </div>
                    <span className="inline-block rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                      {simResult.verdict}
                    </span>
                  </div>
                </div>

                {/* Donut Chart Skor & Risiko */}
                <ForecastDonutChart
                  demandScore={simResult.demandScore}
                  returnRiskLevel={simResult.returnRiskLevel}
                  verdict={simResult.verdict}
                />

                {/* Penilaian Visual AI dari Foto Produk */}
                {simResult.visualReview && (
                  <div className="rounded-2xl border border-[#E6DDD4] bg-[#FDF8F5] p-4 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        {simResult.previewImageUrl && (
                          <img
                            src={simResult.previewImageUrl}
                            alt={simResult.productName}
                            className="w-14 h-14 rounded-xl object-cover border border-[#E6DDD4] shrink-0 bg-white"
                          />
                        )}
                        <div className="min-w-0">
                          <div className="text-[10px] font-mono font-bold text-[#9E7B66] flex items-center gap-1">
                            <Sparkles className="w-3 h-3" />
                            <span>PENILAIAN VISUAL GEMINI VISION</span>
                          </div>
                          <div className="text-sm font-black text-slate-950 mt-0.5">
                            {simResult.visualReview.visualVerdict}
                          </div>
                          {simResult.visualReview.detectedStyle && (
                            <div className="text-[11px] text-slate-500 truncate">
                              {simResult.visualReview.detectedStyle}
                            </div>
                          )}
                        </div>
                      </div>
                      {typeof simResult.visualReview.visualScore === 'number' && (
                        <div className="text-right shrink-0">
                          <div className="text-lg font-black text-[#9E7B66]">
                            {simResult.visualReview.visualScore}
                            <span className="text-[11px] text-slate-400 font-mono">
                              /100
                            </span>
                          </div>
                          <div className="text-[10px] font-mono text-slate-500">
                            VISUAL SCORE
                          </div>
                        </div>
                      )}
                    </div>

                    <p className="text-xs text-slate-700 leading-relaxed">
                      {simResult.visualReview.visualSummary}
                    </p>

                    {(simResult.visualReview.visualPros?.length > 0 ||
                      simResult.visualReview.visualImprovements?.length > 0) && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11px]">
                        {simResult.visualReview.visualPros?.length > 0 && (
                          <div className="rounded-xl bg-white border border-emerald-200/80 p-3 space-y-1">
                            <div className="font-bold text-emerald-700">
                              Nilai Plus Desain
                            </div>
                            <ul className="list-disc pl-4 text-slate-600 space-y-0.5">
                              {simResult.visualReview.visualPros.map((pro, idx) => (
                                <li key={idx}>{pro}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {simResult.visualReview.visualImprovements?.length > 0 && (
                          <div className="rounded-xl bg-white border border-amber-200/80 p-3 space-y-1">
                            <div className="font-bold text-amber-800">
                              Saran Peningkatan
                            </div>
                            <ul className="list-disc pl-4 text-slate-600 space-y-0.5">
                              {simResult.visualReview.visualImprovements.map(
                                (imp, idx) => (
                                  <li key={idx}>{imp}</li>
                                )
                              )}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Key Metrics */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="rounded-2xl bg-[#FAF7F4] border border-[#E6DDD4] p-3.5">
                    <div className="text-[10px] font-mono font-bold text-slate-500">
                      ESTIMASI TERJUAL
                    </div>
                    <div className="text-sm font-black text-slate-950 mt-1">
                      {simResult.estimatedMonthlyUnits}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-[#FAF7F4] border border-[#E6DDD4] p-3.5">
                    <div className="text-[10px] font-mono font-bold text-slate-500">
                      ESTIMASI OMSET / BLN
                    </div>
                    <div className="text-sm font-black text-[#9E7B66] mt-1">
                      {simResult.estimatedMonthlyRevenue}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-[#FAF7F4] border border-[#E6DDD4] p-3.5">
                    <div className="text-[10px] font-mono font-bold text-slate-500">
                      HARGA IDEAL AI
                    </div>
                    <div className="text-sm font-black text-slate-950 mt-1">
                      {simResult.recommendedPriceRange}
                    </div>
                  </div>
                </div>

                {/* Target & Return Risk (Compact Visuals) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="rounded-2xl bg-[#FAF7F4] border border-[#E6DDD4] p-4 space-y-1.5">
                    <div className="font-extrabold text-[#181615] flex items-center gap-1.5">
                      <Target className="w-4 h-4 text-[#9E7B66]" />
                      <span>Target Pembeli</span>
                    </div>
                    <p className="text-[11px] text-slate-600 leading-relaxed line-clamp-3">
                      {simResult.targetBuyerPersona}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4 space-y-1.5">
                    <div className="font-extrabold text-amber-900 flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-amber-600" />
                      <span>Risiko Retur: {simResult.returnRiskLevel}</span>
                    </div>
                    <p className="text-[11px] text-amber-900/80 leading-relaxed line-clamp-3">
                      {simResult.returnRiskReason}
                    </p>
                  </div>
                </div>

                {/* Promo Angles (Stacked 3D Tilt Deck like AnimatedJobCardDemo) */}
                <div className="space-y-2.5">
                  <div className="text-xs font-extrabold text-[#181615] flex items-center gap-1.5">
                    <Megaphone className="w-4 h-4 text-[#9E7B66]" />
                    <span>3 Ide Strategi Promosi (Klik Kartu Samping)</span>
                  </div>
                  <AnimatedPromoDeck angles={simResult.promoAngles || []} />
                </div>
              </div>
            ) : (
              <div className="rounded-3xl bg-white border border-[#E6DDD4] p-10 text-center space-y-3">
                <Wand2 className="w-10 h-10 text-slate-300 mx-auto" />
                <div className="text-sm font-extrabold text-slate-900">
                  Masukkan Rencana Produk di Sebelah Kiri
                </div>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Contoh: ketik <strong>Jaket Denim Oversize</strong> harga{' '}
                  <strong>Rp329.000</strong> lalu klik{' '}
                  <strong>Prediksi Hasil Penjualan</strong> untuk melihat
                  simulasi AI secara instan.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ═══════════════════ SUB-VIEW 3: RADAR SOSMED APIFY (TAHAP D) ═══════════════════ */}
      {subView === 'apify' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Apify Config & Trigger Form */}
          <form
            onSubmit={handleSyncApifyNow}
            className="xl:col-span-5 rounded-3xl bg-white border border-[#E6DDD4] p-5 space-y-4 shadow-xs"
          >
            <div>
              <span className="inline-block rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-mono font-bold text-emerald-700">
                BACKEND APIFY SCRAPER · TOKEN AMAN DI SERVER
              </span>
              <h3 className="text-base font-black text-slate-950 mt-1">
                Tarik Tren TikTok, IG, Threads &amp; X
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Menjalankan Actor Apify lewat backend{' '}
                <code className="rounded bg-slate-100 px-1 font-mono">
                  /api/sync-trends
                </code>{' '}
                (token disimpan aman di{' '}
                <code className="rounded bg-slate-100 px-1 font-mono">
                  .env
                </code>{' '}
                server), lalu diringkas otomatis oleh AI ke{' '}
                <code className="rounded bg-slate-100 px-1 font-mono">
                  social_trends
                </code>
                .
              </p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-[10px] font-mono font-bold text-slate-500 mb-1.5">
                  PILIH PLATFORM SOSMED
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'tiktok', label: 'TikTok' },
                    { id: 'instagram', label: 'Instagram' },
                    { id: 'threads', label: 'Threads' },
                    { id: 'x', label: 'X (Twitter)' },
                    { id: 'shopee', label: 'Shopee (Produk)' },
                  ].map((plat) => {
                    const active = apifyCfg.platforms.includes(plat.id);
                    return (
                      <button
                        key={plat.id}
                        type="button"
                        onClick={() => handleTogglePlatform(plat.id)}
                        className={`rounded-xl px-3 py-2 text-xs font-bold border transition cursor-pointer text-left flex items-center justify-between ${
                          active
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <span>{plat.label}</span>
                        <span className="text-[10px] font-mono">
                          {active ? 'ON' : 'OFF'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono font-bold text-slate-500 mb-1">
                  HASHTAG FASHION TARGET (PISAHKAN KOMA, MAKS 3)
                </label>
                <input
                  type="text"
                  value={apifyCfg.hashtagsText}
                  onChange={(e) =>
                    setApifyCfg((prev) => ({
                      ...prev,
                      hashtagsText: e.target.value,
                    }))
                  }
                  placeholder="ootdindonesia, fashionlokal, kemejalinen"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-900 focus:border-slate-900 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[10px] font-mono font-bold text-slate-500 mb-1">
                    LIMIT ITEM / PLATFORM
                  </label>
                  <MoccaSelect
                    ariaLabel="Limit item per platform"
                    value={apifyCfg.limitPerPlatform}
                    onChange={(val) =>
                      setApifyCfg((prev) => ({
                        ...prev,
                        limitPerPlatform: Number(val),
                      }))
                    }
                    options={[
                      { value: 5, label: '5 item (Super Hemat)' },
                      { value: 10, label: '10 item (Disarankan)' },
                      { value: 15, label: '15 item (Detail)' },
                    ]}
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono font-bold text-slate-500 mb-1">
                    IG REELS USERNAME (OPSIONAL)
                  </label>
                  <input
                    type="text"
                    value={apifyCfg.instagramUsername}
                    onChange={(e) =>
                      setApifyCfg((prev) => ({
                        ...prev,
                        instagramUsername: e.target.value,
                      }))
                    }
                    placeholder="Kosongkan = Hashtag"
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-slate-900 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 rounded-2xl bg-[#FAF7F4] border border-[#E6DDD4] px-3 py-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(apifyCfg.includeTikTokComments)}
                  onChange={(e) =>
                    setApifyCfg((prev) => ({
                      ...prev,
                      includeTikTokComments: e.target.checked,
                    }))
                  }
                  className="rounded border-slate-300"
                />
                <span>
                  Ikut tarik 15 komentar video TikTok teratas (sentimen sizing)
                </span>
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="submit"
                disabled={isSyncingApify}
                className="flex-1 rounded-2xl bg-slate-900 hover:bg-black text-white py-2.5 px-4 text-xs font-bold transition cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-40"
              >
                {isSyncingApify ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Globe className="w-3.5 h-3.5 text-[#D6B7A5]" />
                )}
                <span>
                  {isSyncingApify
                    ? 'Menarik Data dari Apify...'
                    : 'Tarik Tren Sekarang (Apify)'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  saveApifyConfig(apifyCfg);
                  setFeedbackBanner('Pengaturan Apify tersimpan di browser.');
                }}
                className="rounded-2xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 px-3.5 py-2.5 text-xs font-bold cursor-pointer flex items-center gap-1"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Simpan</span>
              </button>
            </div>
          </form>

          {/* Right Side: Live Trend Cards + Actor Directory */}
          <div className="xl:col-span-7 space-y-4">
            <div className="rounded-3xl bg-white border border-[#E6DDD4] p-5 space-y-3 shadow-xs">
              <div className="flex items-center justify-between">
                <div className="text-xs font-extrabold text-slate-950 flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-[#9E7B66]" />
                  <span>
                    Dataset Tren Sosmed Aktif ({socialTrends.length} Item)
                  </span>
                </div>
                <span className="text-[10px] font-mono text-slate-400">
                  ENDPOINT: /api/sync-trends
                </span>
              </div>

              <div className="space-y-4">
                {Array.from(
                  { length: Math.ceil(Math.min(socialTrends.length, 6) / 2) },
                  (_, rowIdx) => {
                    const rowItems = socialTrends.slice(rowIdx * 2, rowIdx * 2 + 2);
                    const openInRow = rowItems.find(
                      (item) => item.id === selectedTrend?.id
                    );
                    return (
                      <div key={rowIdx} className="space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                          {rowItems.map((t) => (
                            <TrendGlassFolder
                              key={t.id}
                              trend={t}
                              isSelected={selectedTrend?.id === t.id}
                              onSelect={(clicked) =>
                                setSelectedTrend((prev) =>
                                  prev?.id === clicked.id ? null : clicked
                                )
                              }
                            />
                          ))}
                        </div>

                        {openInRow && (
                          <div className="w-full rounded-3xl bg-[#FAF7F4] border border-[#9E7B66]/45 p-4 sm:p-5 space-y-2.5 shadow-sm">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className={`rounded-md px-2 py-0.5 text-[10px] font-mono font-bold uppercase ${
                                    PLATFORM_BADGES[openInRow.platform] ||
                                    'bg-slate-800 text-white'
                                  }`}
                                >
                                  {openInRow.platform}
                                </span>
                                <span className="text-[11px] font-mono font-bold text-emerald-700">
                                  Score {openInRow.engagementScore} · Sentimen{' '}
                                  {openInRow.sentiment}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => setSelectedTrend(null)}
                                className="rounded-full bg-white border border-[#E6DDD4] px-2.5 py-0.5 text-[10px] font-bold text-slate-600 hover:text-slate-950 cursor-pointer"
                              >
                                Tutup ✕
                              </button>
                            </div>

                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <h4 className="text-sm font-black text-[#181615]">
                                {openInRow.topic}
                              </h4>
                              {openInRow.hashtag && (
                                <span className="text-[11px] font-mono text-[#9E7B66]">
                                  {openInRow.hashtag}
                                </span>
                              )}
                            </div>

                            <p className="text-xs text-slate-700 leading-relaxed">
                              {openInRow.insight || openInRow.sampleCaption}
                            </p>

                            {openInRow.sampleCaption &&
                              openInRow.insight &&
                              openInRow.sampleCaption !== openInRow.insight && (
                                <div className="rounded-2xl bg-white border border-[#EDE5DC] p-3 text-[11px] text-slate-600 italic">
                                  “{openInRow.sampleCaption}”
                                </div>
                              )}
                          </div>
                        )}
                      </div>
                    );
                  }
                )}
              </div>
            </div>

            {/* Connected Apify Actors & MCP Reference */}
            <div className="rounded-3xl bg-white border border-[#E6DDD4] p-5 space-y-3 shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-extrabold text-slate-950">
                  Arsitektur Apify Actors &amp; MCP Ready
                </div>
                <span className="rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-[10px] font-mono font-bold text-slate-700">
                  MCP: https://mcp.apify.com
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {APIFY_ACTOR_CATALOG.map((actor) => (
                  <div
                    key={actor.actorId}
                    className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3 space-y-0.5"
                  >
                    <div className="text-[11px] font-bold text-slate-950">
                      {actor.label}
                    </div>
                    <div className="text-[10px] font-mono text-[#9E7B66]">
                      {actor.actorId}
                    </div>
                    <p className="text-[10px] text-slate-500">{actor.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Modal Detail untuk Teks Panjang Output Analisis */}
      {detailModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-2.5 sm:p-4"
          onClick={() => {
            setDetailModal(null);
            setCopiedModalText(false);
          }}
        >
          <div
            className="w-full max-w-lg max-h-[85dvh] overflow-y-auto rounded-3xl bg-white border border-[#E6DDD4] p-5 sm:p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1 min-w-0">
                {detailModal.badge && (
                  <span className="inline-block rounded-full bg-[#9E7B66]/10 border border-[#9E7B66]/25 px-2.5 py-0.5 text-[10px] font-mono font-bold text-[#9E7B66]">
                    {detailModal.badge}
                  </span>
                )}
                <h3 className="text-base font-black text-slate-950">
                  {detailModal.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDetailModal(null);
                  setCopiedModalText(false);
                }}
                aria-label="Tutup detail"
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:text-slate-950 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl bg-[#FAF7F4] border border-[#E6DDD4] p-4 text-xs sm:text-sm text-slate-800 leading-relaxed whitespace-pre-line">
              {detailModal.body}
            </div>

            {detailModal.meta && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-semibold text-emerald-900">
                {detailModal.meta}
              </div>
            )}

            <div className="flex items-center justify-end gap-2">
              {detailModal.copyText && (
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(detailModal.copyText).catch(() => {});
                    setCopiedModalText(true);
                    setTimeout(() => setCopiedModalText(false), 1800);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50 cursor-pointer"
                >
                  {copiedModalText ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-[#9E7B66]" />
                  )}
                  <span>{copiedModalText ? 'Tersalin' : 'Salin Teks'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setDetailModal(null);
                  setCopiedModalText(false);
                }}
                className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-black cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
