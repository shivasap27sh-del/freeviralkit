'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Sparkles } from 'lucide-react';

interface ToolConfig {
  href: string;
  label: string;
  cta: string;
  description: string;
  placeholder: string;
  skipTopicInput?: boolean;
}

const TOOLS = {
  title: {
    href: '/youtube-title-generator',
    label: 'Title Generator',
    cta: 'Generate Titles',
    description: 'Draft high-CTR YouTube titles calibrated for mobile truncation and browse traffic.',
    placeholder: 'e.g. faceless finance channel for beginners',
  },
  shorts: {
    href: '/youtube-shorts-idea-generator',
    label: 'Shorts Idea Generator',
    cta: 'Generate Shorts Ideas',
    description: 'Turn your niche into scroll-stopping 60-second Shorts hooks, visuals, and audio cues.',
    placeholder: 'e.g. quick cooking tips under 30 seconds',
  },
  tags: {
    href: '/youtube-tags-generator',
    label: 'Tags Generator',
    cta: 'Generate Tags',
    description: 'Build copy-ready YouTube Studio tags packed tightly inside the 500-character budget.',
    placeholder: 'e.g. minecraft survival starter base',
  },
  hashtags: {
    href: '/youtube-hashtag-generator',
    label: 'Hashtag Generator',
    cta: 'Generate Hashtags',
    description: 'Pick clean, advertiser-safe YouTube hashtags matched to your upload and Shorts feed.',
    placeholder: 'e.g. morning desk setup tour',
  },
  description: {
    href: '/youtube-description-generator',
    label: 'Description Generator',
    cta: 'Generate Description',
    description: 'Create structured SEO descriptions with strong opening hooks and keyword flow.',
    placeholder: 'e.g. Next.js 16 tutorial for beginners',
  },
  chapters: {
    href: '/youtube-chapter-generator',
    label: 'Chapter Generator',
    cta: 'Generate Chapters',
    description: 'Format valid YouTube timestamps starting at 00:00 so chapters render on the timeline.',
    placeholder: 'e.g. 12-minute iPhone camera review',
  },
  money: {
    href: '/youtube-money-calculator',
    label: 'Money Calculator',
    cta: 'Open Money Calculator',
    description: 'Estimate realistic AdSense RPM, monthly revenue, and Shorts earnings by niche.',
    placeholder: '',
    skipTopicInput: true,
  },
  hook: {
    href: '/youtube-hook-generator',
    label: 'Hook Generator',
    cta: 'Generate Hooks',
    description: 'Script tighter first-15-second openings that hold retention past the intro drop.',
    placeholder: 'e.g. why 90% of small channels stall',
  },
  script: {
    href: '/youtube-script-generator',
    label: 'Script Generator',
    cta: 'Generate Script',
    description: 'Outline a retention-paced video script with pattern interrupts and clean transitions.',
    placeholder: 'e.g. building a budget home studio',
  },
  abTest: {
    href: '/youtube-ab-test-generator',
    label: '3-Way A/B Test Pack',
    cta: 'Build A/B Test Pack',
    description: 'Generate three distinct title and thumbnail angles ready for YouTube Test & Compare.',
    placeholder: 'e.g. I tried coding with AI for 30 days',
  },
  thumbnail: {
    href: '/youtube-thumbnail-generator',
    label: 'Thumbnail Generator',
    cta: 'Design Thumbnail',
    description: 'Plan high-contrast thumbnail concepts and visual hooks tailored to your video title.',
    placeholder: 'e.g. solo travel Tokyo on $50/day',
  },
  gamingTags: {
    href: '/tools/youtube-tags-generator-for-gaming',
    label: 'Gaming Tags Generator',
    cta: 'Generate Gaming Tags',
    description: 'Build copy-ready gaming tags packed under YouTube Studio’s 500-character budget.',
    placeholder: 'e.g. valorant ranked ascendant guide',
  },
  gamingTitle: {
    href: '/tools/youtube-title-generator-for-gaming',
    label: 'Gaming Title Generator',
    cta: 'Generate Gaming Titles',
    description: 'Draft high-CTR gaming titles for challenges, ranked clips, guides, and walkthroughs.',
    placeholder: 'e.g. surviving 100 days in hardcore minecraft',
  },
  grader: {
    href: '/youtube-seo-grader',
    label: 'SEO Score Grader',
    cta: 'Grade My Upload',
    description: 'Audit your title, description, and tags against YouTube Studio best practices.',
    placeholder: 'e.g. how to edit reels fast',
  },
} satisfies Record<string, ToolConfig>;

function selectToolsForPost(category: string, slug: string): { primary: ToolConfig; secondary: ToolConfig } {
  const key = `${category} ${slug}`.toLowerCase();

  if (/(monetiz|rpm|cpm|money|pays|earnings|revenue)/.test(key)) {
    return { primary: TOOLS.money, secondary: TOOLS.grader };
  }
  if (/short/.test(key)) {
    return { primary: TOOLS.shorts, secondary: TOOLS.hashtags };
  }
  if (/hashtag/.test(key)) {
    return { primary: TOOLS.hashtags, secondary: TOOLS.tags };
  }
  if (/gaming/.test(key) && /tag/.test(key)) {
    return { primary: TOOLS.gamingTags, secondary: TOOLS.gamingTitle };
  }
  if (/gaming/.test(key)) {
    return { primary: TOOLS.gamingTitle, secondary: TOOLS.gamingTags };
  }
  if (/tag/.test(key)) {
    return { primary: TOOLS.tags, secondary: TOOLS.title };
  }
  if (/chapter/.test(key)) {
    return { primary: TOOLS.chapters, secondary: TOOLS.description };
  }
  if (/description/.test(key)) {
    return { primary: TOOLS.description, secondary: TOOLS.tags };
  }
  if (/hook/.test(key)) {
    return { primary: TOOLS.hook, secondary: TOOLS.script };
  }
  if (/script/.test(key)) {
    return { primary: TOOLS.script, secondary: TOOLS.hook };
  }
  if (/(thumbnail|ab-test|a-b-test|\bctr\b)/.test(key)) {
    return { primary: TOOLS.abTest, secondary: TOOLS.thumbnail };
  }

  return { primary: TOOLS.title, secondary: TOOLS.grader };
}

interface BlogToolLauncherProps {
  category: string;
  title: string;
  slug: string;
  variant?: 'banner' | 'inline';
}

export default function BlogToolLauncher({
  category,
  title,
  slug,
  variant = 'banner',
}: BlogToolLauncherProps) {
  const router = useRouter();
  const [topic, setTopic] = useState('');
  const { primary, secondary } = selectToolsForPost(category, slug);

  if (variant === 'inline') {
    return (
      <div className="pt-2 flex flex-wrap items-center gap-3">
        <Link
          href={primary.href}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-bold transition-colors shadow-xs"
        >
          <span>Try Free: {primary.label}</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
        <Link
          href={secondary.href}
          className="text-xs font-mono font-semibold text-slate-600 dark:text-zinc-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
        >
          or {secondary.label}
        </Link>
      </div>
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = topic.trim();
    const destination =
      !primary.skipTopicInput && trimmed
        ? `${primary.href}?topic=${encodeURIComponent(trimmed)}`
        : primary.href;
    router.push(destination);
  }

  return (
    <section
      aria-label={`Launch ${primary.label} for ${title}`}
      className="mt-12 rounded-2xl border border-slate-800 dark:border-white/[0.1] bg-[#09090b] text-white overflow-hidden"
    >
      <div className="h-1 w-full bg-red-600" />
      <div className="p-6 sm:p-8 md:p-10 space-y-5">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono font-semibold bg-red-600/15 text-red-400 border border-red-500/30">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            Matched Tool: {primary.label}
          </span>
        </div>

        <div className="space-y-2 max-w-2xl">
          <h3 className="font-display text-2xl sm:text-3xl font-black text-white tracking-tight">
            Apply This Guide to Your Next Video
          </h3>
          <p className="text-zinc-300 text-sm sm:text-base leading-relaxed">
            {primary.description}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 pt-1">
          {!primary.skipTopicInput && (
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              maxLength={200}
              placeholder={primary.placeholder}
              aria-label="Enter your video topic"
              className="flex-1 min-h-[44px] px-4 rounded-xl bg-zinc-900 border border-white/[0.12] text-white placeholder:text-zinc-500 text-sm focus-visible:outline-2 focus-visible:outline-red-500 focus-visible:outline-offset-2 focus:border-red-500"
            />
          )}

          <button
            type="submit"
            className="btn-primary inline-flex items-center justify-center gap-2 px-6 min-h-[44px] rounded-xl font-bold text-sm shrink-0 cursor-pointer"
          >
            {primary.cta} <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>

          <Link
            href={secondary.href}
            className="inline-flex items-center justify-center gap-2 px-5 min-h-[44px] rounded-xl border border-white/[0.16] text-zinc-200 hover:text-white hover:border-white/[0.32] font-semibold text-sm transition-colors shrink-0"
          >
            {secondary.label}
          </Link>
        </form>
      </div>
    </section>
  );
}
