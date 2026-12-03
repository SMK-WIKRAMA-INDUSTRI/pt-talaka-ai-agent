import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  FileCode2,
  Info,
  Layers,
  Lightbulb,
  Menu,
  MessageSquare,
  Moon,
  Presentation,
  Rocket,
  Search,
  ShieldAlert,
  Sparkles,
  Store,
  Sun,
  ThumbsDown,
  ThumbsUp,
  X,
} from 'lucide-react';
import talakaLogo from '../assets/talaka-logo.svg';
import {
  DOC_GROUPS,
  DOC_PAGES,
  DOC_VERSIONS,
  getOrderedDocPages,
  resolveDocPageIdFromPath,
  searchTalakaDocs,
} from '../data/talakaDocs';

const THEME_STORAGE_KEY = 'talaka_docs_theme_v1';

function getInitialTheme() {
  if (typeof window === 'undefined') return 'dark';
  try {
    const val = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (val === 'light' || val === 'dark') return val;
  } catch {
    // Abaikan jika localStorage diblokir
  }
  return 'dark';
}

function serializePageToMarkdown(page) {
  if (!page) return '';
  const lines = [`# ${page.title}`, '', page.subtitle, ''];
  for (const sec of page.sections || []) {
    lines.push(`## ${sec.title}`, '');
    for (const blk of sec.blocks || []) {
      if (blk.type === 'p') lines.push(blk.text, '');
      else if (blk.type === 'callout') lines.push(`> **${blk.title || 'Catatan'}**: ${blk.text}`, '');
      else if (blk.type === 'code') lines.push(`\`\`\`${blk.language || ''}`, blk.code, '```', '');
      else if (blk.type === 'codeTabs') {
        for (const tb of blk.tabs || []) {
          lines.push(`### ${tb.label}`, `\`\`\`${tb.language || ''}`, tb.code, '```', '');
        }
      } else if (blk.type === 'table') {
        lines.push(`| ${blk.headers.join(' | ')} |`);
        lines.push(`| ${blk.headers.map(() => '---').join(' | ')} |`);
        for (const row of blk.rows || []) {
          lines.push(`| ${row.join(' | ')} |`);
        }
        lines.push('');
      } else if (blk.type === 'steps') {
        (blk.items || []).forEach((it, idx) => {
          lines.push(`${idx + 1}. **${it.title}** — ${it.desc}`);
        });
        lines.push('');
      } else if (blk.type === 'cards') {
        for (const c of blk.items || []) {
          lines.push(`- **${c.title}**: ${c.desc}`);
        }
        lines.push('');
      }
    }
  }
  return lines.join('\n').trim();
}

/**
 * Render inline markdown (`code`, **bold**, *italic*) safely as React elements.
 */
function renderInlineMarkup(text) {
  const input = String(text || '');
  const tokenRegex = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*\n]+\*)/g;
  const parts = [];
  let lastIdx = 0;
  let match;

  while ((match = tokenRegex.exec(input)) !== null) {
    if (match.index > lastIdx) {
      parts.push(input.slice(lastIdx, match.index));
    }
    const token = match[0];
    if (token.startsWith('`') && token.endsWith('`')) {
      parts.push(
        <code
          key={`${match.index}-code`}
          className="rounded-[0.3rem] bg-[var(--docs-code-bg)] px-[0.35em] py-[0.15em] font-medium text-[0.86em] text-[var(--docs-fg)]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(
        <strong key={`${match.index}-bold`} className="font-semibold text-[var(--docs-fg)]">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      parts.push(
        <em key={`${match.index}-em`} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    }
    lastIdx = match.index + token.length;
  }

  if (lastIdx < input.length) {
    parts.push(input.slice(lastIdx));
  }
  return parts;
}

function CodeBlock({ filename, language, code }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Abaikan
    }
  };

  return (
    <div className="group relative my-5 overflow-hidden rounded-[var(--docs-radius)] border border-[var(--docs-border)] bg-[var(--docs-code-bg)]">
      <div className="flex h-11 items-center justify-between gap-3 border-b border-[var(--docs-border)] px-4">
        <div className="flex items-center gap-2 min-w-0 text-xs font-medium text-[var(--docs-muted-fg)]">
          <FileCode2 className="h-3.5 w-3.5 shrink-0 opacity-80" />
          <span className="truncate">{filename || language || 'code'}</span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          aria-label="Salin kode"
          title={copied ? 'Tersalin' : 'Salin kode'}
          className="inline-flex h-[1.875rem] w-[1.875rem] items-center justify-center rounded-md bg-[var(--docs-bg)] text-[var(--docs-muted-fg)] hover:bg-[var(--docs-muted)] hover:text-[var(--docs-fg)] transition-colors cursor-pointer"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
        </button>
      </div>
      <pre className="docs-scroll-thin overflow-x-auto p-4 text-[0.8125rem] leading-[1.55] text-[var(--docs-fg)]">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function CodeTabsBlock({ tabs = [] }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const current = tabs[activeIdx] || tabs[0];
  if (!current) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(current.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Abaikan
    }
  };

  return (
    <div className="my-5 overflow-hidden rounded-[var(--docs-radius)] border border-[var(--docs-border)] bg-[var(--docs-code-bg)]">
      <div className="flex h-11 items-center justify-between gap-2 border-b border-[var(--docs-border)] px-3">
        <div className="flex items-center gap-1" role="tablist">
          {tabs.map((tab, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={tab.label}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveIdx(idx)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--docs-muted)] text-[var(--docs-fg)]'
                    : 'text-[var(--docs-muted-fg)] hover:text-[var(--docs-fg)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={handleCopy}
          aria-label="Salin kode"
          title={copied ? 'Tersalin' : 'Salin kode'}
          className="inline-flex h-[1.875rem] w-[1.875rem] items-center justify-center rounded-md bg-[var(--docs-bg)] text-[var(--docs-muted-fg)] hover:bg-[var(--docs-muted)] hover:text-[var(--docs-fg)] transition-colors cursor-pointer"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
        </button>
      </div>
      <pre className="docs-scroll-thin overflow-x-auto p-4 text-[0.8125rem] leading-[1.55] text-[var(--docs-fg)]">
        <code>{current.code}</code>
      </pre>
    </div>
  );
}

function CalloutBlock({ variant = 'note', title, text }) {
  const map = {
    note: {
      icon: Info,
      box: 'border-[var(--docs-border)] bg-[var(--docs-muted)]/50',
      iconCls: 'text-[var(--docs-fg)]',
    },
    tip: {
      icon: Lightbulb,
      box: 'border-[var(--docs-accent)]/30 bg-[var(--docs-accent)]/8',
      iconCls: 'text-[var(--docs-accent)]',
    },
    warning: {
      icon: AlertTriangle,
      box: 'border-amber-500/30 bg-amber-500/8',
      iconCls: 'text-amber-500',
    },
    security: {
      icon: ShieldAlert,
      box: 'border-rose-500/30 bg-rose-500/8',
      iconCls: 'text-rose-500',
    },
  };

  const cfg = map[variant] || map.note;
  const Icon = cfg.icon;

  return (
    <aside
      role="note"
      className={`my-5 flex flex-row items-start gap-2.5 rounded-[var(--docs-radius)] border px-4 py-3 text-sm leading-6 text-[var(--docs-muted-fg)] ${cfg.box}`}
    >
      <Icon className={`mt-1 h-4 w-4 shrink-0 ${cfg.iconCls}`} />
      <div className="min-w-0">
        {title && (
          <span className="mr-1.5 font-semibold text-[var(--docs-fg)]">{title}:</span>
        )}
        <span>{renderInlineMarkup(text)}</span>
      </div>
    </aside>
  );
}

const CARD_ICONS = [Rocket, Layers, Sparkles, Store];

export default function DocsPage({
  pathname = '/docs',
  onNavigate,
  onGoHome,
  onOpenChat,
  onOpenPresentation,
  onOpenAdmin,
  currentUser,
}) {
  const [fallbackPageId, setFallbackPageId] = useState(() =>
    resolveDocPageIdFromPath(pathname)
  );
  const [version, setVersion] = useState(DOC_VERSIONS[0].id);
  const [theme, setTheme] = useState(() => getInitialTheme());
  const [activeSectionId, setActiveSectionId] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSearchIdx, setSelectedSearchIdx] = useState(0);
  const [copiedMarkdown, setCopiedMarkdown] = useState(false);
  const [helpfulVote, setHelpfulVote] = useState(null);

  const searchDialogRef = useRef(null);
  const searchInputRef = useRef(null);
  const mobileDrawerRef = useRef(null);

  const activePageId = onNavigate ? resolveDocPageIdFromPath(pathname) : fallbackPageId;
  const isDark = theme === 'dark';
  const orderedPages = useMemo(() => getOrderedDocPages(), []);
  const activePage = DOC_PAGES[activePageId] || DOC_PAGES.pengenalan;
  const activeGroup = DOC_GROUPS.find((g) => g.id === activePage.groupId);
  const resolvedActiveSectionId = activePage.sections.some(
    (s) => s.id === activeSectionId
  )
    ? activeSectionId
    : activePage.sections[0]?.id || '';

  const currentIdx = orderedPages.findIndex((p) => p.id === activePage.id);
  const prevPage = currentIdx > 0 ? orderedPages[currentIdx - 1] : null;
  const nextPage =
    currentIdx >= 0 && currentIdx < orderedPages.length - 1
      ? orderedPages[currentIdx + 1]
      : null;

  const searchResults = useMemo(() => searchTalakaDocs(searchQuery), [searchQuery]);

  // Sinkronkan tema antar tab via storage event
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === THEME_STORAGE_KEY && (e.newValue === 'light' || e.newValue === 'dark')) {
        setTheme(e.newValue);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // Abaikan
      }
      return next;
    });
  }, []);

  // Scrollspy via IntersectionObserver
  useEffect(() => {
    const sectionIds = activePage.sections.map((s) => s.id);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    if (elements.length === 0) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target?.id) {
          setActiveSectionId(visible[0].target.id);
        }
      },
      { rootMargin: '-96px 0px -60% 0px', threshold: 0 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [activePage]);

  const selectDocPage = useCallback(
    (pageId, sectionId = '') => {
      const targetId = DOC_PAGES[pageId] ? pageId : 'pengenalan';
      if (!onNavigate) {
        setFallbackPageId(targetId);
      }
      setActiveSectionId(DOC_PAGES[targetId]?.sections?.[0]?.id || '');
      setHelpfulVote(null);

      const targetPath = targetId === 'pengenalan' ? '/docs' : `/docs/${targetId}`;
      if (onNavigate) {
        onNavigate(targetPath);
      } else if (typeof window !== 'undefined' && window.location.pathname !== targetPath) {
        window.history.pushState({}, '', targetPath);
      }

      if (mobileDrawerRef.current?.open) {
        mobileDrawerRef.current.close();
      }

      if (sectionId) {
        requestAnimationFrame(() => {
          const el = document.getElementById(sectionId);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            el.focus({ preventScroll: true });
          }
        });
      } else {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      }
    },
    [onNavigate]
  );

  const openSearchModal = useCallback(() => {
    setSearchQuery('');
    setSelectedSearchIdx(0);
    const dlg = searchDialogRef.current;
    if (dlg && !dlg.open) {
      dlg.showModal();
      requestAnimationFrame(() => searchInputRef.current?.focus());
    }
  }, []);

  const closeSearchModal = useCallback(() => {
    const dlg = searchDialogRef.current;
    if (dlg?.open) dlg.close();
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openSearchModal();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [openSearchModal]);

  useEffect(() => {
    const dialogs = [searchDialogRef.current, mobileDrawerRef.current].filter(Boolean);
    if (dialogs.length === 0 || 'closedBy' in HTMLDialogElement.prototype) {
      return undefined;
    }

    const cleanups = dialogs.map((dlg) => {
      let pressedOutside = false;
      const isOutside = (e) => {
        const r = dlg.getBoundingClientRect();
        return (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        );
      };
      const onDown = (e) => {
        pressedOutside = isOutside(e);
      };
      const onUp = (e) => {
        if (pressedOutside && isOutside(e)) dlg.close();
      };
      dlg.addEventListener('pointerdown', onDown);
      dlg.addEventListener('pointerup', onUp);
      return () => {
        dlg.removeEventListener('pointerdown', onDown);
        dlg.removeEventListener('pointerup', onUp);
      };
    });

    return () => cleanups.forEach((fn) => fn());
  }, []);

  const handleSearchKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedSearchIdx((i) =>
        searchResults.length > 0 ? (i + 1) % searchResults.length : 0
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedSearchIdx((i) =>
        searchResults.length > 0
          ? (i - 1 + searchResults.length) % searchResults.length
          : 0
      );
    } else if (e.key === 'Enter' && searchResults[selectedSearchIdx]) {
      e.preventDefault();
      const hit = searchResults[selectedSearchIdx];
      closeSearchModal();
      selectDocPage(hit.pageId, hit.sectionId);
    }
  };

  const handleCopyAsMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(serializePageToMarkdown(activePage));
      setCopiedMarkdown(true);
      setTimeout(() => setCopiedMarkdown(false), 1800);
    } catch {
      // Abaikan
    }
  };

  // Top navigation items ala Blume (ringkas, pill hover, tanpa clutter)
  const topNavItems = [
    { label: 'Docs', pageId: 'pengenalan', activeGroups: ['prologue', 'getting-started'] },
    { label: 'Storefront', pageId: 'katalog-stok', activeGroups: ['storefront'] },
    { label: 'AI Engine', pageId: 'system-prompt-rag', activeGroups: ['ai-engine'] },
    { label: 'Commerce', pageId: 'chat-checkout', activeGroups: ['commerce'] },
    { label: 'Omnichannel', pageId: 'telegram-bot', activeGroups: ['omnichannel'] },
    { label: 'API', pageId: 'skema-supabase', activeGroups: ['database-api'] },
  ];

  // Blume-style Sidebar: flat top links (Prologue) + kategori di bawahnya
  const prologueGroup = DOC_GROUPS[0];
  const categorizedGroups = DOC_GROUPS.slice(1);

  const renderSidebarNav = () => (
    <nav aria-label="Primary" className="pt-2 pb-10">
      <ul className="space-y-0.5">
        {prologueGroup.pages.map((item) => {
          const isActive = activePage.id === item.id;
          return (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => selectDocPage(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`block w-full rounded-[0.65rem] px-2.5 py-1.5 text-left text-sm transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[var(--docs-muted)] font-medium text-[var(--docs-fg)]'
                    : 'text-[var(--docs-muted-fg)] hover:bg-[var(--docs-muted)] hover:text-[var(--docs-fg)]'
                }`}
              >
                {item.title}
              </button>
            </li>
          );
        })}
      </ul>

      {categorizedGroups.map((group) => (
        <div key={group.id} className="mt-6">
          <div className="px-2.5 py-1.5 text-sm font-medium text-[var(--docs-fg)]">
            {group.title}
          </div>
          <ul className="mt-0.5 space-y-0.5">
            {group.pages.map((item) => {
              const isActive = activePage.id === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => selectDocPage(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`block w-full rounded-[0.65rem] px-2.5 py-1.5 text-left text-sm transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[var(--docs-muted)] font-medium text-[var(--docs-fg)]'
                        : 'text-[var(--docs-muted-fg)] hover:bg-[var(--docs-muted)] hover:text-[var(--docs-fg)]'
                    }`}
                  >
                    {item.title}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  return (
    <div
      data-docs-theme={isDark ? 'dark' : 'light'}
      className="talaka-docs-root min-h-screen flex flex-col transition-colors duration-150"
    >
      {/* ═══════════════════ BLUME-STYLE STICKY HEADER (64px, No Border) ═══════════════════ */}
      <header
        className="sticky top-0 z-40 h-16 px-4 md:px-6 backdrop-blur"
        style={{ backgroundColor: 'var(--docs-header-bg)' }}
      >
        <div className="flex h-full items-center justify-between gap-4 lg:grid lg:grid-cols-[minmax(0,1fr)_auto_minmax(max-content,1fr)]">
          {/* Left: Mobile Drawer Trigger + Brand */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => mobileDrawerRef.current?.showModal()}
              aria-label="Buka menu navigasi"
              className="inline-flex lg:hidden size-9 items-center justify-center rounded-full text-[var(--docs-muted-fg)] hover:bg-[var(--docs-muted)] hover:text-[var(--docs-fg)] transition-colors cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => selectDocPage('pengenalan')}
              className="flex items-center gap-2.5 text-left cursor-pointer"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-white p-0.5">
                <img
                  src={talakaLogo}
                  alt="Talaka"
                  className="h-5 w-5 object-contain"
                />
              </span>
              <span className="text-base font-semibold tracking-tight text-[var(--docs-fg)]">
                Talaka
              </span>
            </button>
          </div>

          {/* Center: Clean Horizontal Section Links */}
          <nav
            aria-label="Sections"
            className="hidden lg:flex items-center gap-0.5"
          >
            {topNavItems.map((nav) => {
              const isSectionActive = nav.activeGroups.includes(activePage.groupId);
              return (
                <button
                  key={nav.label}
                  type="button"
                  onClick={() => selectDocPage(nav.pageId)}
                  aria-current={isSectionActive ? 'page' : undefined}
                  className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
                    isSectionActive
                      ? 'text-[var(--docs-fg)]'
                      : 'text-[var(--docs-muted-fg)] hover:bg-[var(--docs-muted)] hover:text-[var(--docs-fg)]'
                  }`}
                >
                  {nav.label}
                </button>
              );
            })}
            {onOpenPresentation && (
              <button
                type="button"
                onClick={onOpenPresentation}
                className="rounded-full px-3 py-1.5 text-sm font-medium text-[var(--docs-muted-fg)] hover:bg-[var(--docs-muted)] hover:text-[var(--docs-fg)] transition-colors cursor-pointer"
              >
                Presentasi
              </button>
            )}
          </nav>

          {/* Right: Version Dropdown + Circular Icon Controls */}
          <div className="flex items-center justify-end gap-1">
            <div className="relative hidden sm:flex items-center">
              <label className="sr-only" htmlFor="talaka-docs-version">
                Versi Dokumentasi
              </label>
              <select
                id="talaka-docs-version"
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                className="h-9 appearance-none rounded-full bg-transparent pl-3 pr-7 text-sm font-medium text-[var(--docs-muted-fg)] hover:bg-[var(--docs-muted)] hover:text-[var(--docs-fg)] focus:outline-none transition-colors cursor-pointer"
              >
                {DOC_VERSIONS.map((v) => (
                  <option
                    key={v.id}
                    value={v.id}
                    style={{
                      backgroundColor: isDark ? '#111111' : '#ffffff',
                      color: isDark ? '#f2f2f2' : '#0b0b0b',
                    }}
                  >
                    {v.id}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-[var(--docs-muted-fg)]" />
            </div>

            <button
              type="button"
              onClick={openSearchModal}
              aria-label="Cari dokumentasi (Ctrl K)"
              aria-keyshortcuts="Meta+K Control+K"
              title="Cari (Ctrl K)"
              className="inline-flex size-9 items-center justify-center rounded-full text-[var(--docs-muted-fg)] hover:bg-[var(--docs-muted)] hover:text-[var(--docs-fg)] transition-colors cursor-pointer"
            >
              <Search className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
              title={isDark ? 'Mode Terang' : 'Mode Gelap'}
              className="inline-flex size-9 items-center justify-center rounded-full text-[var(--docs-muted-fg)] hover:bg-[var(--docs-muted)] hover:text-[var(--docs-fg)] transition-colors cursor-pointer"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={onGoHome}
              aria-label="Buka Live Store & Chat Kak Tala"
              title="Buka Live Store"
              className="inline-flex size-9 items-center justify-center rounded-full text-[var(--docs-muted-fg)] hover:bg-[var(--docs-muted)] hover:text-[var(--docs-fg)] transition-colors cursor-pointer"
            >
              <Store className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* ═══════════════════ BLUME 3-COLUMN GRID (17.5rem | 1fr | 17.5rem) ═══════════════════ */}
      <div className="mx-auto w-full flex-1 grid grid-cols-1 items-start lg:grid-cols-[17.5rem_minmax(0,1fr)] xl:grid-cols-[17.5rem_minmax(0,1fr)_17.5rem]">
        {/* LEFT SIDEBAR */}
        <aside
          aria-label="Primary"
          className="docs-scroll-thin hidden lg:block lg:sticky lg:top-16 lg:h-[calc(100dvh-4rem)] lg:overflow-y-auto lg:px-4"
        >
          {renderSidebarNav()}
        </aside>

        {/* CENTER CONTENT (max-w-content = 42rem / 672px) */}
        <main className="min-w-0 px-6 pt-6 pb-10 lg:px-8 xl:px-10">
          <article className="mx-auto max-w-[42rem]">
            {/* Subpages show muted breadcrumb; intro page renders clean h1 */}
            {activePage.id !== 'pengenalan' && (
              <div className="mb-2 flex items-center gap-1.5 text-sm text-[var(--docs-muted-fg)]">
                <span>{activeGroup?.title || 'Dokumentasi'}</span>
              </div>
            )}

            <h1 className="mb-4 text-[2.25rem] sm:text-[3rem] font-medium leading-[1.1] text-[var(--docs-fg)]">
              {activePage.title}
            </h1>

            <p className="mb-6 text-lg leading-[1.556] text-[var(--docs-muted-fg)]">
              {renderInlineMarkup(activePage.subtitle)}
            </p>

            {version === 'v1.1' && (
              <CalloutBlock
                variant="note"
                title="Referensi v1.1 (Core Storefront)"
                text="Anda sedang meninjau mode referensi v1.1. Fitur Omnichannel Webhook (Telegram/WhatsApp) dan Apify Trend Radar tersedia pada rilis v2.x."
              />
            )}

            {/* Sections */}
            <div>
              {activePage.sections.map((section) => (
                <section
                  key={section.id}
                  id={section.id}
                  tabIndex={-1}
                  className="scroll-mt-24 focus:outline-none"
                >
                  <h2 className="group mt-12 mb-4 text-[1.625rem] sm:text-[1.875rem] font-medium leading-[1.2] text-[var(--docs-fg)]">
                    <a
                      href={`#${section.id}`}
                      className="inline-flex items-center gap-2 no-underline hover:underline underline-offset-4"
                    >
                      <span>{section.title}</span>
                    </a>
                  </h2>

                  <div className="space-y-4">
                    {section.blocks.map((block, bIdx) => {
                      if (block.type === 'p') {
                        return (
                          <p
                            key={bIdx}
                            className="text-sm leading-[1.7] text-[var(--docs-muted-fg)]"
                          >
                            {renderInlineMarkup(block.text)}
                          </p>
                        );
                      }

                      if (block.type === 'callout') {
                        return (
                          <CalloutBlock
                            key={bIdx}
                            variant={block.variant}
                            title={block.title}
                            text={block.text}
                          />
                        );
                      }

                      if (block.type === 'code') {
                        return (
                          <CodeBlock
                            key={bIdx}
                            filename={block.filename}
                            language={block.language}
                            code={block.code}
                          />
                        );
                      }

                      if (block.type === 'codeTabs') {
                        return <CodeTabsBlock key={bIdx} tabs={block.tabs} />;
                      }

                      if (block.type === 'table') {
                        return (
                          <div
                            key={bIdx}
                            className="my-5 overflow-x-auto rounded-[var(--docs-radius)] border border-[var(--docs-border)]"
                          >
                            <table className="w-full border-collapse text-left text-sm">
                              <thead className="border-b border-[var(--docs-border)] bg-[var(--docs-muted)]/60">
                                <tr>
                                  {block.headers.map((head, hIdx) => (
                                    <th
                                      key={hIdx}
                                      scope="col"
                                      className="px-4 py-2.5 text-xs font-medium text-[var(--docs-fg)] whitespace-nowrap"
                                    >
                                      {renderInlineMarkup(head)}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-[var(--docs-border)]">
                                {block.rows.map((row, rIdx) => (
                                  <tr key={rIdx}>
                                    {row.map((cell, cIdx) => (
                                      <td
                                        key={cIdx}
                                        className="px-4 py-2.5 align-top text-sm leading-relaxed text-[var(--docs-muted-fg)]"
                                      >
                                        {renderInlineMarkup(cell)}
                                      </td>
                                    ))}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        );
                      }

                      if (block.type === 'steps') {
                        return (
                          <ol key={bIdx} className="my-5 space-y-3">
                            {block.items.map((step, sIdx) => (
                              <li
                                key={sIdx}
                                className="flex items-start gap-3 rounded-[var(--docs-radius)] border border-[var(--docs-border)] bg-[var(--docs-bg)] p-4"
                              >
                                <span className="docs-mono flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--docs-muted)] text-xs font-medium text-[var(--docs-fg)]">
                                  {sIdx + 1}
                                </span>
                                <div className="space-y-1 min-w-0">
                                  <div className="text-sm font-medium text-[var(--docs-fg)]">
                                    {renderInlineMarkup(step.title)}
                                  </div>
                                  <p className="text-sm leading-relaxed text-[var(--docs-muted-fg)]">
                                    {renderInlineMarkup(step.desc)}
                                  </p>
                                </div>
                              </li>
                            ))}
                          </ol>
                        );
                      }

                      if (block.type === 'cards') {
                        return (
                          <div
                            key={bIdx}
                            className="my-5 grid grid-cols-1 sm:grid-cols-2 gap-4"
                          >
                            {block.items.map((card, cIdx) => {
                              const CardIcon = CARD_ICONS[cIdx % CARD_ICONS.length];
                              return (
                                <button
                                  key={cIdx}
                                  type="button"
                                  onClick={() =>
                                    card.targetPage && selectDocPage(card.targetPage)
                                  }
                                  className="rounded-[var(--docs-radius)] border border-[var(--docs-border)] bg-[var(--docs-bg)] p-5 text-left transition-colors hover:border-[var(--docs-accent)] cursor-pointer"
                                >
                                  <CardIcon className="mb-2.5 h-5 w-5 text-[var(--docs-accent)]" />
                                  <div className="text-sm font-medium text-[var(--docs-fg)]">
                                    {card.title}
                                  </div>
                                  <p className="mt-1 text-sm leading-relaxed text-[var(--docs-muted-fg)]">
                                    {renderInlineMarkup(card.desc)}
                                  </p>
                                </button>
                              );
                            })}
                          </div>
                        );
                      }

                      if (block.type === 'diagram') {
                        return (
                          <div
                            key={bIdx}
                            className="my-5 rounded-[var(--docs-radius)] border border-[var(--docs-border)] bg-[var(--docs-code-bg)] p-4"
                          >
                            {block.title && (
                              <div className="mb-3 text-xs font-medium text-[var(--docs-muted-fg)]">
                                {block.title}
                              </div>
                            )}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              {block.nodes.map((node, nIdx) => (
                                <div
                                  key={nIdx}
                                  className="rounded-[var(--docs-radius)] border border-[var(--docs-border)] bg-[var(--docs-bg)] p-3.5"
                                >
                                  <div className="docs-mono text-[11px] text-[var(--docs-accent)]">
                                    0{nIdx + 1}
                                  </div>
                                  <div className="mt-0.5 text-sm font-medium text-[var(--docs-fg)]">
                                    {node.label}
                                  </div>
                                  <div className="mt-0.5 text-xs text-[var(--docs-muted-fg)]">
                                    {node.sub}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      }

                      return null;
                    })}
                  </div>
                </section>
              ))}
            </div>

            {/* BLUME-STYLE FEEDBACK BAR */}
            <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--docs-border)] pt-6">
              <span className="text-sm text-[var(--docs-muted-fg)]">
                Apakah halaman ini membantu?
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setHelpfulVote('yes')}
                  className={`inline-flex items-center gap-1.5 rounded-[var(--docs-radius)] border px-4 py-2 text-sm transition-colors cursor-pointer ${
                    helpfulVote === 'yes'
                      ? 'border-[var(--docs-fg)] bg-[var(--docs-muted)] text-[var(--docs-fg)]'
                      : 'border-[var(--docs-border)] text-[var(--docs-muted-fg)] hover:border-[var(--docs-fg)] hover:text-[var(--docs-fg)]'
                  }`}
                >
                  <ThumbsUp className="h-3.5 w-3.5" />
                  <span>Ya</span>
                </button>
                <button
                  type="button"
                  onClick={() => setHelpfulVote('no')}
                  className={`inline-flex items-center gap-1.5 rounded-[var(--docs-radius)] border px-4 py-2 text-sm transition-colors cursor-pointer ${
                    helpfulVote === 'no'
                      ? 'border-[var(--docs-fg)] bg-[var(--docs-muted)] text-[var(--docs-fg)]'
                      : 'border-[var(--docs-border)] text-[var(--docs-muted-fg)] hover:border-[var(--docs-fg)] hover:text-[var(--docs-fg)]'
                  }`}
                >
                  <ThumbsDown className="h-3.5 w-3.5" />
                  <span>Tidak</span>
                </button>
              </div>
            </div>

            {/* BLUME-STYLE PREVIOUS / NEXT PAGINATION */}
            <nav
              aria-label="Pagination"
              className="mt-8 flex justify-between gap-4 border-t border-[var(--docs-border)] pt-6"
            >
              {prevPage ? (
                <button
                  type="button"
                  onClick={() => selectDocPage(prevPage.id)}
                  className="flex max-w-[48%] flex-1 items-center gap-2.5 rounded-[var(--docs-radius)] border border-[var(--docs-border)] px-4 py-3 text-left text-[var(--docs-fg)] transition-colors hover:border-[var(--docs-fg)] cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4 shrink-0 text-[var(--docs-muted-fg)]" />
                  <div className="min-w-0">
                    <div className="text-xs text-[var(--docs-muted-fg)]">Sebelumnya</div>
                    <div className="truncate text-sm font-medium">{prevPage.title}</div>
                  </div>
                </button>
              ) : (
                <div />
              )}

              {nextPage && (
                <button
                  type="button"
                  onClick={() => selectDocPage(nextPage.id)}
                  className="flex max-w-[48%] flex-1 items-center justify-end gap-2.5 rounded-[var(--docs-radius)] border border-[var(--docs-border)] px-4 py-3 text-right text-[var(--docs-fg)] transition-colors hover:border-[var(--docs-fg)] cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-xs text-[var(--docs-muted-fg)]">Berikutnya</div>
                    <div className="truncate text-sm font-medium">{nextPage.title}</div>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[var(--docs-muted-fg)]" />
                </button>
              )}
            </nav>
          </article>
        </main>

        {/* RIGHT RAIL: ON THIS PAGE + PAGE ACTIONS (17.5rem) */}
        <aside className="docs-scroll-thin hidden xl:block sticky top-16 h-[calc(100dvh-4rem)] overflow-y-auto px-4 pt-6 pb-10 text-sm">
          <p className="mb-3 text-sm font-semibold text-[var(--docs-fg)]">
            Di halaman ini
          </p>
          <nav aria-label="On this page" className="docs-toc-nav space-y-0.5">
            {activePage.sections.map((sec) => {
              const isCurrent = resolvedActiveSectionId === sec.id;
              return (
                <a
                  key={sec.id}
                  href={`#${sec.id}`}
                  aria-current={isCurrent ? 'true' : 'false'}
                  className={`docs-toc-link block py-1.5 text-sm transition-colors ${
                    isCurrent
                      ? 'target-current font-medium text-[var(--docs-fg)]'
                      : 'text-[var(--docs-muted-fg)] hover:text-[var(--docs-fg)]'
                  }`}
                >
                  {sec.title}
                </a>
              );
            })}
          </nav>

          {/* Page Actions (matching Blume's right rail footer actions) */}
          <div className="mt-8 border-t border-[var(--docs-border)] pt-4 space-y-1.5">
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="flex w-full items-center gap-2 py-1 text-sm text-[var(--docs-muted-fg)] hover:text-[var(--docs-fg)] transition-colors cursor-pointer"
            >
              <ArrowUp className="h-3.5 w-3.5" />
              <span>Kembali ke atas</span>
            </button>

            <button
              type="button"
              onClick={handleCopyAsMarkdown}
              className="flex w-full items-center gap-2 py-1 text-sm text-[var(--docs-muted-fg)] hover:text-[var(--docs-fg)] transition-colors cursor-pointer"
            >
              {copiedMarkdown ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                  <span className="text-emerald-500">Markdown tersalin</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Salin sebagai Markdown</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenChat || onGoHome}
              className="flex w-full items-center gap-2 py-1 text-sm text-[var(--docs-muted-fg)] hover:text-[var(--docs-fg)] transition-colors cursor-pointer"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              <span>Buka di Live Chat</span>
            </button>

            {onOpenPresentation && (
              <button
                type="button"
                onClick={onOpenPresentation}
                className="flex w-full items-center gap-2 py-1 text-sm text-[var(--docs-muted-fg)] hover:text-[var(--docs-fg)] transition-colors cursor-pointer"
              >
                <Presentation className="h-3.5 w-3.5" />
                <span>Deck Presentasi</span>
              </button>
            )}
          </div>
        </aside>
      </div>

      {/* ═══════════════════ BLUME-STYLE 3-COLUMN FOOTER ═══════════════════ */}
      <footer className="border-t border-[var(--docs-border)] px-4 md:px-6">
        <div className="flex min-h-16 flex-col items-center justify-between gap-3 py-3 md:grid md:grid-cols-[1fr_auto_1fr]">
          <div className="flex items-center gap-4 text-sm text-[var(--docs-muted-fg)]">
            <button
              type="button"
              onClick={onGoHome}
              className="hover:text-[var(--docs-fg)] transition-colors cursor-pointer"
            >
              Live Store
            </button>
            {onOpenPresentation && (
              <button
                type="button"
                onClick={onOpenPresentation}
                className="hover:text-[var(--docs-fg)] transition-colors cursor-pointer"
              >
                Presentasi
              </button>
            )}
            {currentUser?.role === 'admin' && onOpenAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="hover:text-[var(--docs-fg)] transition-colors cursor-pointer"
              >
                Admin
              </button>
            )}
          </div>

          <div className="text-xs text-[var(--docs-muted-fg)]">
            © 2026 PT Talaka Sinar Rekayasa.
          </div>

          <div className="flex items-center justify-end gap-1">
            <button
              type="button"
              onClick={openSearchModal}
              aria-label="Cari dokumentasi"
              className="inline-flex size-9 items-center justify-center rounded-full text-[var(--docs-muted-fg)] hover:bg-[var(--docs-muted)] hover:text-[var(--docs-fg)] transition-colors cursor-pointer"
            >
              <Search className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Ganti tema"
              className="inline-flex size-9 items-center justify-center rounded-full text-[var(--docs-muted-fg)] hover:bg-[var(--docs-muted)] hover:text-[var(--docs-fg)] transition-colors cursor-pointer"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </footer>

      {/* ═══════════════════ SEARCH COMMAND DIALOG (NATIVE <dialog>) ═══════════════════ */}
      <dialog
        ref={searchDialogRef}
        aria-labelledby="docs-search-title"
        closedby="any"
        className="docs-modal m-auto mt-16 sm:mt-24 w-[calc(100%-2rem)] max-w-2xl rounded-[var(--docs-radius)] border border-[var(--docs-border)] bg-[var(--docs-bg)] p-0 text-[var(--docs-fg)] shadow-2xl"
      >
        <h2 id="docs-search-title" className="sr-only">
          Cari Dokumentasi Talaka
        </h2>
        <div className="flex items-center gap-3 border-b border-[var(--docs-border)] px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-[var(--docs-muted-fg)]" />
          <input
            ref={searchInputRef}
            type="search"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSelectedSearchIdx(0);
            }}
            onKeyDown={handleSearchKeyDown}
            placeholder="Cari panduan, SKU, variabel .env, atau /api/..."
            aria-label="Kata kunci pencarian dokumentasi"
            className="w-full bg-transparent text-sm text-[var(--docs-fg)] placeholder:text-[var(--docs-muted-fg)] focus:outline-none"
          />
          <button
            type="button"
            onClick={closeSearchModal}
            aria-label="Tutup pencarian"
            className="docs-mono rounded border border-[var(--docs-border)] px-2 py-0.5 text-[10px] font-medium text-[var(--docs-muted-fg)] hover:text-[var(--docs-fg)] cursor-pointer"
          >
            ESC
          </button>
        </div>

        <div className="docs-scroll-thin max-h-[60vh] overflow-y-auto p-2 space-y-0.5">
          {searchResults.length === 0 ? (
            <div className="py-10 text-center text-sm text-[var(--docs-muted-fg)]">
              Tidak ditemukan hasil untuk &ldquo;{searchQuery}&rdquo;.
            </div>
          ) : (
            searchResults.map((item, idx) => {
              const selected = idx === selectedSearchIdx;
              return (
                <button
                  key={`${item.pageId}-${item.sectionId}`}
                  type="button"
                  onMouseEnter={() => setSelectedSearchIdx(idx)}
                  onClick={() => {
                    closeSearchModal();
                    selectDocPage(item.pageId, item.sectionId);
                  }}
                  className={`flex w-full items-start justify-between gap-3 rounded-[0.4rem] px-3 py-2.5 text-left transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[var(--docs-muted)] text-[var(--docs-fg)]'
                      : 'hover:bg-[var(--docs-muted)]/60 text-[var(--docs-muted-fg)]'
                  }`}
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-1.5 text-sm font-medium text-[var(--docs-fg)]">
                      <span className="text-[var(--docs-muted-fg)]">
                        {item.groupTitle}
                      </span>
                      <ChevronRight className="h-3 w-3 opacity-50" />
                      <span>{item.pageTitle}</span>
                      {item.sectionTitle && item.sectionTitle !== item.pageTitle && (
                        <>
                          <ChevronRight className="h-3 w-3 opacity-50" />
                          <span className="text-[var(--docs-muted-fg)]">
                            {item.sectionTitle}
                          </span>
                        </>
                      )}
                    </div>
                    <p className="line-clamp-1 text-xs text-[var(--docs-muted-fg)]">
                      {item.snippet}
                    </p>
                  </div>
                  <ArrowRight className="mt-1 h-3.5 w-3.5 shrink-0 text-[var(--docs-muted-fg)]" />
                </button>
              );
            })
          )}
        </div>
      </dialog>

      {/* ═══════════════════ MOBILE NAVIGATION DRAWER (NATIVE <dialog>) ═══════════════════ */}
      <dialog
        ref={mobileDrawerRef}
        aria-label="Navigasi Dokumentasi Mobile"
        closedby="any"
        className="docs-modal m-0 h-full max-h-none w-64 max-w-[80vw] border-r border-[var(--docs-border)] bg-[var(--docs-bg)] p-0 text-[var(--docs-fg)] shadow-2xl"
      >
        <div className="flex h-full flex-col">
          <div className="flex h-16 items-center justify-between border-b border-[var(--docs-border)] px-4">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-white p-0.5">
                <img src={talakaLogo} alt="Talaka" className="h-5 w-5 object-contain" />
              </span>
              <span className="text-sm font-semibold">Talaka Docs</span>
            </div>
            <button
              type="button"
              autoFocus
              onClick={() => mobileDrawerRef.current?.close()}
              aria-label="Tutup menu"
              className="inline-flex size-8 items-center justify-center rounded-full text-[var(--docs-muted-fg)] hover:bg-[var(--docs-muted)] hover:text-[var(--docs-fg)] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="docs-scroll-thin flex-1 overflow-y-auto px-4 py-4">
            {renderSidebarNav()}
          </div>
        </div>
      </dialog>
    </div>
  );
}
