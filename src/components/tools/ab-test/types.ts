import { type ABTestVariant } from '@/app/actions/abTest';

export type { ABTestVariant };

export interface VariantConfig {
  badge: string;
  color: string;
  bgGradient: string;
  accentBorder: string;
  pill: string;
}

export const VARIANT_CONFIGS: Record<'A' | 'B' | 'C', VariantConfig> = {
  A: {
    badge: 'Variant A • Curiosity Gap',
    color: 'border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400',
    bgGradient: 'from-zinc-900 via-red-950/60 to-zinc-950',
    accentBorder: 'border-red-500/30',
    pill: 'bg-red-600',
  },
  B: {
    badge: 'Variant B • Contrarian & Direct',
    color: 'border-slate-300 dark:border-zinc-700 bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-200',
    bgGradient: 'from-zinc-900 via-slate-900 to-zinc-950',
    accentBorder: 'border-slate-500/30',
    pill: 'bg-slate-700',
  },
  C: {
    badge: 'Variant C • Proof & Numbers',
    color: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
    bgGradient: 'from-zinc-900 via-emerald-950/50 to-zinc-950',
    accentBorder: 'border-emerald-500/30',
    pill: 'bg-emerald-600',
  },
};

export const QUICK_TOPICS = [
  { label: 'Tech Review', topic: 'M4 MacBook Pro vs M3 Max: Real World Truth' },
  { label: 'Gaming Challenge', topic: 'I Survived 100 Days in Hardcore Minecraft (No Armor)' },
  { label: 'Faceless Business', topic: 'How Rolex Tricked the World into Buying Status' },
  { label: 'YouTube Growth', topic: 'How to Get Your First 1,000 Subscribers Fast in 2026' },
  { label: 'ASMR Sleep', topic: 'ASMR 1 Hour of Rain and Whispers for Insomnia Relief' },
];
