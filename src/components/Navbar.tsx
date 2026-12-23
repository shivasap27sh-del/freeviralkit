'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Menu,
  X,
  Sun,
  Moon,
  ArrowRight,
  Sparkles,
  Zap,
  Compass,
  Wand2,
  Tag,
  Hash,
  AlignLeft,
  DollarSign,
  Image as ImageIcon,
  Clapperboard,
  Gamepad2,
  Cpu,
  User,
  Activity,
  Layers,
  ChevronDown,
  type LucideIcon,
} from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Logo from '@/components/Logo';

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/tools', label: 'Tools' },
  { href: '/about', label: 'About' },
  { href: '/blog', label: 'Blog' },
  { href: '/contact', label: 'Contact' },
];

interface MegaMenuItem {
  href: string;
  label: string;
  desc?: string;
  icon: LucideIcon;
  badge?: string;
}

interface MegaMenuGroup {
  category: string;
  icon: LucideIcon;
  tools: MegaMenuItem[];
}

const toolsMegaMenu: Record<string, MegaMenuGroup> = {
  flagship: {
    category: 'Flagship & Metadata',
    icon: Sparkles,
    tools: [
      { href: '/youtube-thumbnail-downloader', label: 'Thumbnail Downloader', desc: '4K Ultra HD & hidden tag extractor', icon: ImageIcon },
      { href: '/youtube-thumbnail-generator', label: 'Thumbnail Text & Vision AI', desc: 'Overlay text + live CTR critique', icon: ImageIcon, badge: 'AI' },
      { href: '/youtube-money-calculator', label: 'Money / RPM Calculator', desc: 'Live niche revenue simulator', icon: DollarSign },
      { href: '/youtube-ab-test-generator', label: '3-Way A/B Test Pack', desc: 'YouTube Studio test & compare variants', icon: Wand2, badge: '3-WAY' },
      { href: '/youtube-realtime-title-generator', label: 'Real-Time Movie & Live AI', desc: 'Verified live facts & cast data', icon: Clapperboard, badge: 'LIVE' },
      { href: '/youtube-title-generator', label: 'Title Generator', desc: '10 high-CTR title formulas', icon: Wand2 },
      { href: '/youtube-tags-generator', label: 'Tags Generator', desc: 'Under 500 characters limit', icon: Tag },
      { href: '/youtube-description-generator', label: 'Description Generator', desc: 'SEO templates with timestamps', icon: AlignLeft },
      { href: '/youtube-hashtag-generator', label: 'Hashtag Generator', desc: 'Trending search hashtags', icon: Hash },
    ],
  },
  retention: {
    category: 'Retention & Scripts',
    icon: Zap,
    tools: [
      { href: '/youtube-hook-generator', label: 'Retention Hook Cockpit', desc: '4-beat 30s retention script hooks', icon: Zap },
      { href: '/youtube-shorts-idea-generator', label: 'Shorts Idea Generator', desc: '9:16 vertical video outlines', icon: Sparkles },
      { href: '/youtube-script-generator', label: 'Script Outline Writer', desc: 'Full spoken copy & B-roll cues', icon: AlignLeft },
      { href: '/youtube-chapter-generator', label: 'Chapter Timestamps', desc: 'Searchable video chapters', icon: Layers },
      { href: '/youtube-seo-grader', label: 'SEO Score Grader', desc: '100-point optimization audit', icon: Activity },
      { href: '/youtube-topic-researcher', label: 'Niche Topic Researcher', desc: 'Search volume & competition', icon: Compass },
      { href: '/youtube-channel-name-generator', label: 'Channel Name Generator', desc: 'Brandable niche creator names', icon: User },
      { href: '/creator-gear', label: 'Creator Gear Setup', desc: 'Tested cameras, mics & studio gear', icon: Cpu },
    ],
  },
  niches: {
    category: 'Niche Category Studios',
    icon: Compass,
    tools: [
      { href: '/tools/youtube-title-generator-for-finance', label: 'Finance & Wealth', desc: 'Investing & crypto titles', icon: DollarSign },
      { href: '/tools/youtube-title-generator-for-ai-and-tech', label: 'AI & Tech Tools', desc: 'Software & gadget titles', icon: Cpu },
      { href: '/tools/youtube-title-generator-for-gaming', label: 'Gaming Titles', desc: 'Gameplay & esports hooks', icon: Gamepad2 },
      { href: '/tools/youtube-title-generator-for-faceless-channels', label: 'Faceless Channels', desc: 'Automation niche ideas', icon: User },
      { href: '/tools/youtube-title-generator-for-anime', label: 'Anime Titles', desc: 'Episodes & theory breakdowns', icon: Sparkles },
      { href: '/tools/youtube-title-generator-for-asmr', label: 'ASMR Titles', desc: 'Triggers & sensory titles', icon: Activity },
      { href: '/tools/youtube-title-generator-for-fitness', label: 'Fitness Titles', desc: 'Workouts & diet routines', icon: Activity },
      { href: '/tools/youtube-title-generator-for-vlogs', label: 'Vlog Titles', desc: 'Lifestyle & daily vlogging', icon: User },
    ],
  },
};

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMobileCategory, setOpenMobileCategory] = useState<string | null>('flagship');
  const [toolsOpen, setToolsOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [mounted, setMounted] = useState(false);
  const hoverTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setMounted(true);
    try {
      const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null;
      if (savedTheme) {
        setTheme(savedTheme);
        document.documentElement.classList.toggle('dark', savedTheme === 'dark');
      } else {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        setTheme(prefersDark ? 'dark' : 'light');
        document.documentElement.classList.toggle('dark', prefersDark);
      }
    } catch { /* ignore restricted storage */ }
  }, []);

  useEffect(() => {
    if (!toolsOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
        setToolsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [toolsOpen]);

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    document.documentElement.classList.toggle('dark', next === 'dark');
    localStorage.setItem('theme', next);
  };

  return (
    <header className="sticky top-0 z-50 h-16 flex items-center backdrop-blur-xl bg-white/92 dark:bg-[#09090b]/92 border-b border-slate-200 dark:border-white/[0.08]">
      <div className="container mx-auto px-6 max-w-6xl flex justify-between items-center relative">
        <Link
          href="/"
          className="flex items-center gap-3 group active:scale-[0.97] transition-transform duration-100"
        >
          <Logo size="md" />
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => {
            const isActive =
              pathname === link.href ||
              (link.label === 'Tools' && (pathname.startsWith('/youtube-') || pathname.startsWith('/tools')));

            return (
              <div
                key={link.href}
                className="relative h-16 flex items-center"
                onMouseEnter={() => {
                  if (link.label === 'Tools') {
                    hoverTimeoutRef.current = setTimeout(() => setToolsOpen(true), 120);
                  }
                }}
                onMouseLeave={() => {
                  if (link.label === 'Tools') {
                    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
                    setToolsOpen(false);
                  }
                }}
                onFocus={() => {
                  if (link.label === 'Tools') setToolsOpen(true);
                }}
                onBlur={(e) => {
                  if (link.label === 'Tools' && !e.currentTarget.contains(e.relatedTarget)) {
                    setToolsOpen(false);
                  }
                }}
                onKeyDown={(e) => {
                  if (link.label === 'Tools' && e.key === 'Escape') setToolsOpen(false);
                }}
              >
                <Link
                  href={link.href}
                  aria-current={isActive ? 'page' : undefined}
                  aria-expanded={link.label === 'Tools' ? toolsOpen : undefined}
                  aria-haspopup={link.label === 'Tools' ? 'true' : undefined}
                  className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors inline-flex items-center gap-1 active:scale-[0.97] ${
                    isActive
                      ? 'text-slate-950 dark:text-white bg-slate-100 dark:bg-white/[0.08]'
                      : 'text-slate-600 dark:text-zinc-400 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-white/[0.05]'
                  }`}
                >
                  <span>{link.label}</span>
                  {link.label === 'Tools' && (
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-150 ${toolsOpen ? 'rotate-180' : ''}`}
                    />
                  )}
                </Link>

                {link.label === 'Tools' && (
                  <AnimatePresence>
                    {toolsOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.99 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.99 }}
                        transition={{ type: 'spring', bounce: 0, duration: 0.22 }}
                        className="fixed top-16 left-1/2 -translate-x-1/2 pt-1.5 w-[min(840px,calc(100vw-2rem))] z-50 pointer-events-auto"
                      >
                        <div className="bg-white dark:bg-[#121216] border border-slate-200 dark:border-white/[0.08] rounded-2xl shadow-2xl dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08),0_24px_48px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col max-h-[82vh]">
                          <div className="p-6 grid grid-cols-3 gap-6 overflow-y-auto">
                            {Object.entries(toolsMegaMenu).map(([key, group]) => {
                              const GroupIcon = group.icon;
                              return (
                                <div key={key} className="space-y-3">
                                  <div className="px-2 pb-2 text-xs font-mono font-semibold text-slate-600 dark:text-zinc-400 flex items-center gap-2 border-b border-slate-100 dark:border-white/[0.06]">
                                    <GroupIcon className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
                                    <span>{group.category}</span>
                                  </div>

                                  <div className="space-y-1">
                                    {group.tools.map((t) => {
                                      const ToolIcon = t.icon;
                                      return (
                                        <Link
                                          key={t.href}
                                          href={t.href}
                                          onClick={() => setToolsOpen(false)}
                                          className="p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-white/[0.04] active:scale-[0.98] transition-[color,background-color,border-color,transform] flex items-start gap-3 group/item border border-transparent hover:border-slate-200 dark:hover:border-white/[0.08]"
                                        >
                                          <div className="p-2 rounded-lg bg-slate-100 dark:bg-zinc-900 text-slate-600 dark:text-zinc-400 group-hover/item:text-red-600 dark:group-hover/item:text-red-400 group-hover/item:bg-red-500/10 transition-colors shrink-0 mt-0.5 border border-slate-200/70 dark:border-white/[0.06]">
                                            <ToolIcon className="w-3.5 h-3.5" />
                                          </div>
                                          <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between gap-1.5">
                                              <span className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-zinc-100 group-hover/item:text-red-600 dark:group-hover/item:text-red-400 transition-colors truncate">
                                                {t.label}
                                              </span>
                                              {t.badge && (
                                                <span className="text-xs font-mono font-bold px-1.5 py-0.5 rounded bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20 shrink-0">
                                                  {t.badge}
                                                </span>
                                              )}
                                            </div>
                                            {t.desc && (
                                              <p className="text-xs text-slate-600 dark:text-zinc-400 line-clamp-1 mt-0.5">
                                                {t.desc}
                                              </p>
                                            )}
                                          </div>
                                        </Link>
                                      );
                                    })}
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          <div className="py-3.5 px-6 bg-slate-50 dark:bg-zinc-950 border-t border-slate-200 dark:border-white/[0.08] flex items-center justify-between text-xs">
                            <span className="text-slate-600 dark:text-zinc-400 font-medium">
                              Free YouTube Metadata &amp; Creator Suite
                            </span>
                            <Link
                              href="/tools"
                              onClick={() => setToolsOpen(false)}
                              className="font-semibold text-red-600 dark:text-red-400 hover:underline flex items-center gap-1.5"
                            >
                              Explore All 30+ Tools <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                )}
              </div>
            );
          })}

          <a
            href="https://www.producthunt.com/products/freeviralkit?utm_source=badge-follow&utm_medium=badge&utm_campaign=badge-freeviralkit"
            target="_blank"
            rel="noopener noreferrer"
            className="ml-3 hover:opacity-90 active:scale-[0.97] transition-[opacity,transform] inline-flex items-center shrink-0"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`https://api.producthunt.com/widgets/embed-image/v1/follow.svg?product_id=1223625&theme=${theme === 'dark' ? 'dark' : 'light'}&size=small`}
              alt="FreeViralKit on Product Hunt"
              width="86"
              height="32"
              loading="lazy"
              className="h-8 w-auto"
            />
          </a>

          <button
            onClick={toggleTheme}
            className="ml-2 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/[0.08] active:scale-[0.94] transition-[background-color,color,transform] text-slate-600 hover:text-slate-950 dark:text-zinc-300 dark:hover:text-white flex items-center justify-center cursor-pointer"
            aria-label="Toggle Theme"
          >
            {!mounted ? (
              <div className="w-4 h-4" />
            ) : theme === 'dark' ? (
              <Sun className="w-4 h-4" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>
        </nav>

        {/* Mobile Controls */}
        <div className="flex items-center gap-1.5 md:hidden">
          <button
            onClick={toggleTheme}
            className="p-2.5 min-h-[44px] min-w-[44px] rounded-lg hover:bg-slate-100 dark:hover:bg-white/[0.08] active:scale-[0.94] transition-[background-color,color,transform] text-slate-600 dark:text-zinc-300 flex items-center justify-center cursor-pointer"
            aria-label="Toggle Theme"
          >
            {!mounted ? (
              <div className="w-5 h-5" />
            ) : theme === 'dark' ? (
              <Sun className="w-5 h-5" />
            ) : (
              <Moon className="w-5 h-5" />
            )}
          </button>
          <button
            className="p-2.5 min-h-[44px] min-w-[44px] rounded-lg hover:bg-slate-100 dark:hover:bg-white/[0.08] active:scale-[0.94] transition-[background-color,color,transform] text-slate-700 dark:text-zinc-200 flex items-center justify-center cursor-pointer"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ type: 'spring', bounce: 0, duration: 0.25 }}
            className="md:hidden absolute top-16 inset-x-0 overflow-hidden border-t border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0c10] shadow-xl"
          >
            <nav aria-label="Mobile navigation" className="container mx-auto px-6 py-4 flex flex-col gap-1 max-h-[80vh] overflow-y-auto">
              {navLinks.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <div key={link.href} className="flex flex-col">
                    <Link
                      href={link.href}
                      onClick={() => link.label !== 'Tools' && setMobileOpen(false)}
                      className={`px-4 py-3 min-h-[44px] flex items-center rounded-xl text-sm font-semibold transition-colors ${
                        isActive
                          ? 'text-slate-950 dark:text-white bg-slate-100 dark:bg-white/[0.08]'
                          : 'text-slate-700 dark:text-zinc-300 hover:text-slate-950 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-white/[0.05]'
                      }`}
                    >
                      {link.label}
                    </Link>
                    {link.label === 'Tools' && (
                      <div className="flex flex-col ml-2 mt-2 space-y-2 mb-2">
                        {Object.entries(toolsMegaMenu).map(([catKey, group]) => {
                          const isCatOpen = openMobileCategory === catKey;
                          const GroupIcon = group.icon;
                          return (
                            <div
                              key={catKey}
                              className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#121216] overflow-hidden"
                            >
                              <button
                                type="button"
                                onClick={() => setOpenMobileCategory(isCatOpen ? null : catKey)}
                                className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-semibold text-slate-800 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-white/[0.04] transition-colors cursor-pointer min-h-[44px]"
                              >
                                <div className="flex items-center gap-2">
                                  <GroupIcon className="w-4 h-4 text-red-600 dark:text-red-400" />
                                  <span>{group.category}</span>
                                </div>
                                <ChevronDown
                                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                                    isCatOpen ? 'rotate-180 text-red-600 dark:text-red-400' : 'text-slate-400'
                                  }`}
                                />
                              </button>

                              {isCatOpen && (
                                <div className="px-2 pb-2.5 pt-1 grid grid-cols-1 gap-1 border-t border-slate-200/80 dark:border-white/[0.06]">
                                  {group.tools.map((tool) => {
                                    const ToolIcon = tool.icon;
                                    return (
                                      <Link
                                        key={tool.href}
                                        href={tool.href}
                                        onClick={() => setMobileOpen(false)}
                                        className="px-3 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-zinc-300 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/10 transition-colors flex items-center justify-between min-h-[44px]"
                                      >
                                        <div className="flex items-center gap-2.5">
                                          <ToolIcon className="w-4 h-4 text-slate-500 dark:text-zinc-400 shrink-0" />
                                          <span>{tool.label}</span>
                                        </div>
                                        {tool.badge && (
                                          <span className="text-xs font-mono font-bold px-1.5 py-0.5 rounded bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20">
                                            {tool.badge}
                                          </span>
                                        )}
                                      </Link>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
