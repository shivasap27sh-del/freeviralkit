import type { Metadata } from 'next';
import Link from 'next/link';
import { Mail, ArrowRight } from 'lucide-react';
import { buildAbsoluteUrl } from '@/lib/site';
import { buildBreadcrumbJsonLd, safeJsonLd } from '@/lib/jsonLd';
import { ToolPageHeader } from '@/components/tools/ToolPageHeader';

export const metadata: Metadata = {
  title: 'Contact Us',
  description: 'Have questions, feedback, or partnership inquiries? Get in touch with the FreeViralKit team for prompt support and assistance.',
  twitter: {
    card: 'summary_large_image',
    title: 'Contact Us | FreeViralKit',
    description: 'Have questions, feedback, or partnership inquiries? Get in touch with the FreeViralKit team for prompt support and assistance.',
    images: [buildAbsoluteUrl('/banner.png')],
  },
  openGraph: {
    title: 'Contact Us | FreeViralKit',
    description: 'Have questions, feedback, or partnership inquiries? Get in touch with the FreeViralKit team for prompt support and assistance.',
    type: 'website',
    url: buildAbsoluteUrl('/contact'),
    images: [
      {
        url: buildAbsoluteUrl('/banner.png'),
        width: 1200,
        height: 630,
        alt: 'FreeViralKit',
      },
    ],
  },
  alternates: {
    canonical: buildAbsoluteUrl('/contact'),
  },
};

const faqs = [
  {
    q: 'Is FreeViralKit really free?',
    a: 'Yes. FreeViralKit is 100% free to use with no signup, no credit card, and no hidden fees.',
  },
  {
    q: 'How does the engine generate titles?',
    a: 'We route requests across high-speed language models prompted on proven YouTube CTR formulas and Studio formatting rules.',
  },
  {
    q: 'Can I use FreeViralKit for any YouTube niche?',
    a: 'Yes. The system adapts automatically across gaming, tech, cooking, vlogs, education, finance, and Shorts.',
  },
  {
    q: 'How do I report a bug or suggest a feature?',
    a: 'Use the contact form above and select the matching subject. Every message goes straight to the maintainer.',
  },
];

const pageJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((faq) => ({
    '@type': 'Question',
    name: faq.q,
    acceptedAnswer: {
      '@type': 'Answer',
      text: faq.a,
    },
  })),
};

export default function ContactPage() {
  return (
    <main id="main-content" className="container mx-auto px-4 sm:px-6 pt-8 pb-16 max-w-5xl relative z-10 min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(pageJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(buildBreadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Contact', path: '/contact' }])) }}
      />

      <ToolPageHeader
        title="Get in Touch"
        highlight="With Us"
        description="Have a question, bug report, or partnership inquiry? Send a message below and we will reply within one business day."
        kicker="Support & Feedback"
        backHref="/"
        backLabel="Back to Studio"
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16">
        {/* Contact Info Sidebar */}
        <div className="lg:col-span-1">
          <div className="glass-card rounded-2xl p-7 border border-slate-200 dark:border-white/[0.08] h-full space-y-7">
            <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
              Direct Contact
            </h2>

            <div className="space-y-6">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 shrink-0 rounded-xl bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20 flex items-center justify-center">
                  <Mail className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-white text-sm mb-0.5">Email</h3>
                  <a
                    href="mailto:shivasap27sh@gmail.com"
                    className="text-slate-600 dark:text-zinc-400 text-sm hover:text-red-600 dark:hover:text-red-400 transition-colors break-all"
                  >
                    shivasap27sh@gmail.com
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 shrink-0 rounded-xl bg-slate-100 dark:bg-zinc-900 text-slate-700 dark:text-zinc-300 border border-slate-200 dark:border-white/[0.08] flex items-center justify-center">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-white text-sm mb-0.5">Response Time</h3>
                  <p className="text-slate-600 dark:text-zinc-400 text-sm">Under 24 business hours</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 shrink-0 rounded-xl bg-slate-100 dark:bg-zinc-900 text-slate-700 dark:text-zinc-300 border border-slate-200 dark:border-white/[0.08] flex items-center justify-center">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-white text-sm mb-0.5">Support Hours</h3>
                  <p className="text-slate-600 dark:text-zinc-400 text-sm">Mon-Fri, 9am - 6pm IST (UTC+5:30)</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-2 glass-card rounded-2xl p-7 md:p-9 border border-slate-200 dark:border-white/[0.08]">
          <form
            action="https://api.web3forms.com/submit"
            method="POST"
            className="space-y-5"
          >
            <input type="hidden" name="access_key" value="be47cc94-ae28-4ca2-9af6-6716d3150d5a" />
            <input type="hidden" name="from_name" value="FreeViralKit Contact Form" />
            <input type="checkbox" name="botcheck" className="hidden" style={{ display: 'none' }} />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label htmlFor="name" className="block text-sm font-semibold text-slate-800 dark:text-zinc-200 mb-2">
                  Name
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  required
                  className="w-full bg-slate-50 dark:bg-[#09090b] border border-slate-200 dark:border-white/[0.08] rounded-xl px-4 py-3 text-slate-950 dark:text-white placeholder:text-slate-500 dark:placeholder:text-zinc-500 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/25 transition-all"
                  placeholder="Alex Rivera"
                />
              </div>
              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-slate-800 dark:text-zinc-200 mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  required
                  className="w-full bg-slate-50 dark:bg-[#09090b] border border-slate-200 dark:border-white/[0.08] rounded-xl px-4 py-3 text-slate-950 dark:text-white placeholder:text-slate-500 dark:placeholder:text-zinc-500 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/25 transition-all"
                  placeholder="alex@creatorchannel.com"
                />
              </div>
            </div>

            <div>
              <label htmlFor="subject" className="block text-sm font-semibold text-slate-800 dark:text-zinc-200 mb-2">
                Reason for Contact
              </label>
              <div className="relative">
                <select
                  id="subject"
                  name="subject"
                  required
                  defaultValue=""
                  className="w-full bg-slate-50 dark:bg-[#09090b] border border-slate-200 dark:border-white/[0.08] rounded-xl px-4 py-3 text-slate-950 dark:text-white focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/25 transition-all appearance-none cursor-pointer"
                >
                  <option value="" disabled>Select a topic...</option>
                  <option value="General Support">General Support</option>
                  <option value="Bug Report">Report a Bug / Technical Issue</option>
                  <option value="Feature Request">Suggest a New Feature</option>
                  <option value="Business Partnership">Business Partnership</option>
                  <option value="Advertising">Advertising Inquiry</option>
                </select>
                <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-slate-400">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="message" className="block text-sm font-semibold text-slate-800 dark:text-zinc-200 mb-2">
                Message
              </label>
              <textarea
                id="message"
                name="message"
                required
                rows={5}
                className="w-full bg-slate-50 dark:bg-[#09090b] border border-slate-200 dark:border-white/[0.08] rounded-xl px-4 py-3 text-slate-950 dark:text-white placeholder:text-slate-500 dark:placeholder:text-zinc-500 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/25 transition-all resize-none"
                placeholder="Tell us how we can help..."
              />
            </div>

            <div className="pt-1">
              <button
                type="submit"
                className="w-full btn-primary rounded-xl py-3.5 min-h-[44px] font-bold text-base flex items-center justify-center gap-2"
              >
                <Mail className="w-4 h-4" aria-hidden="true" /> Send Message
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* FAQ */}
      <section className="border-t border-slate-200 dark:border-white/[0.08] pt-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 space-y-1.5">
          <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
            Frequently Asked Questions
          </h2>
          <p className="text-slate-600 dark:text-zinc-400 text-sm">
            Quick answers before you send a note.
          </p>
        </div>
        <div className="lg:col-span-8 border-t border-slate-200 dark:border-white/[0.08] divide-y divide-slate-200 dark:divide-white/[0.08]">
          {faqs.map((faq, i) => (
            <details key={i} className="group py-4">
              <summary className="flex items-center justify-between gap-4 cursor-pointer list-none font-display text-base font-bold text-slate-950 dark:text-white hover:text-red-600 dark:hover:text-red-400 transition-colors min-h-[44px]">
                <span>{faq.q}</span>
                <span className="transition group-open:rotate-180 text-slate-400 shrink-0">
                  <svg fill="none" height="20" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" viewBox="0 0 24 24" width="20" aria-hidden="true"><path d="M6 9l6 6 6-6"></path></svg>
                </span>
              </summary>
              <div className="pt-2 pb-2">
                <p className="text-slate-600 dark:text-zinc-400 text-sm leading-relaxed max-w-[65ch]">{faq.a}</p>
              </div>
            </details>
          ))}
        </div>
      </section>

      {/* Retention CTA Banner */}
      <section
        className="mt-14 rounded-2xl py-8 px-6 md:px-10 border border-slate-800 bg-slate-950 dark:bg-[#121216] text-white flex flex-col md:flex-row md:items-center justify-between gap-6"
        aria-label="Creator tools navigation"
      >
        <p className="text-zinc-200 text-base font-medium">
          Looking to optimize a video while waiting for a reply?
        </p>
        <Link
          href="/tools"
          className="btn-primary inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[44px] rounded-xl font-bold text-sm shrink-0"
        >
          Explore Free Creator Tools <ArrowRight className="w-4 h-4" />
        </Link>
      </section>
    </main>
  );
}
