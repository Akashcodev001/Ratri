import { Link, useParams } from 'react-router-dom';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { SeoHead } from '../components/seo/SeoHead';
import { SiteFooter } from '../components/layout/SiteFooter';
import { GUIDE_PAGES, getGuideBySlug } from '../data/seoContent';
import { getCanonicalUrl } from '../config/site';
import { NotFound } from './NotFound';

export function GuidesIndexPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Ratri Guides — Watch Together, Listen Together & Virtual Hangouts',
    url: getCanonicalUrl('/guides'),
    description:
      'Practical guides on watching videos together online, listening to music across mixed devices, and hosting remote hangouts with friends.',
  };

  return (
    <div className="min-h-screen bg-[hsl(var(--bg))] text-[hsl(var(--text))] flex flex-col">
      <SeoHead
        title="Guides — Watch Together, Music Rooms & Hangouts | Ratri"
        description="Straightforward guides to watching videos together online, listening to music across different devices, and planning better remote hangouts with friends."
        canonicalPath="/guides"
        jsonLd={jsonLd}
      />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12 text-left">
        <div className="space-y-4 max-w-2xl">
          <p className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[#D81B48] dark:text-[#FF6B8B]">
            Guides
          </p>
          <h1
            className="font-display font-medium tracking-[-0.03em] leading-[1.06]"
            style={{ fontSize: 'clamp(2.1rem, 4vw, 3.2rem)' }}
          >
            Practical guides for hanging out online
          </h1>
          <p className="text-[16px] leading-[1.65] text-[hsl(var(--text-secondary))]">
            Honest comparisons and simple setups for remote movie nights, shared
            listening sessions, and long-distance friend groups.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {GUIDE_PAGES.map((guide) => (
            <Link
              key={guide.slug}
              to={guide.path}
              className="group p-6 rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))] hover:border-[hsl(var(--border-strong))] transition-colors flex flex-col justify-between gap-5"
            >
              <div className="space-y-2.5">
                <div className="text-[12px] font-medium text-[hsl(var(--text-secondary))]">
                  {guide.category} · {guide.readTime}
                </div>
                <h2 className="font-display text-[19px] font-medium tracking-[-0.015em] leading-snug group-hover:text-[#D81B48] dark:group-hover:text-[#FF6B8B] transition-colors">
                  {guide.h1}
                </h2>
                <p className="text-[14px] leading-[1.6] text-[hsl(var(--text-secondary))]">
                  {guide.summary}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-[14px] font-medium">
                <span>Read guide</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}

export function GuideDetailPage() {
  const { slug = '' } = useParams();
  const guide = getGuideBySlug(slug);

  if (!guide) return <NotFound />;

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: guide.h1,
      description: guide.metaDescription,
      dateModified: guide.updatedAt,
      datePublished: guide.updatedAt,
      mainEntityOfPage: getCanonicalUrl(guide.path),
      author: {
        '@type': 'Organization',
        name: 'Ratri',
        url: getCanonicalUrl('/'),
      },
      publisher: {
        '@type': 'Organization',
        name: 'Ratri',
        url: getCanonicalUrl('/'),
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: getCanonicalUrl('/') },
        { '@type': 'ListItem', position: 2, name: 'Guides', item: getCanonicalUrl('/guides') },
        { '@type': 'ListItem', position: 3, name: guide.category, item: getCanonicalUrl(guide.path) },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-[hsl(var(--bg))] text-[hsl(var(--text))] flex flex-col">
      <SeoHead
        title={guide.metaTitle}
        description={guide.metaDescription}
        canonicalPath={guide.path}
        ogType="article"
        jsonLd={jsonLd}
      />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12 text-left">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[13px] text-[hsl(var(--text-secondary))]">
          <Link to="/" className="hover:text-[hsl(var(--text))]">Home</Link>
          <ChevronRight className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
          <Link to="/guides" className="hover:text-[hsl(var(--text))]">Guides</Link>
          <ChevronRight className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
          <span className="text-[hsl(var(--text))] font-medium">{guide.category}</span>
        </nav>

        <article className="space-y-10">
          <header className="space-y-4">
            <div className="text-[13px] text-[hsl(var(--text-secondary))]">
              {guide.category} · {guide.readTime} · Updated {guide.updatedAt}
            </div>
            <h1
              className="font-display font-medium tracking-[-0.03em] leading-[1.08] text-balance"
              style={{ fontSize: 'clamp(2rem, 3.8vw, 3rem)' }}
            >
              {guide.h1}
            </h1>
            <p className="text-[17px] leading-[1.65] text-[hsl(var(--text-secondary))]">
              {guide.summary}
            </p>
          </header>

          {guide.sections.map((section) => (
            <section key={section.heading} className="space-y-4">
              <h2 className="font-display text-2xl font-medium tracking-[-0.02em]">
                {section.heading}
              </h2>
              {section.paragraphs.map((p, idx) => (
                <p key={idx} className="text-[15px] leading-[1.72] text-[hsl(var(--text-secondary))] max-w-[68ch]">
                  {p}
                </p>
              ))}
              {section.bullets && (
                <ul className="list-disc pl-5 space-y-2 text-[15px] leading-[1.65] text-[hsl(var(--text-secondary))]">
                  {section.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          {guide.comparison && (
            <section className="space-y-4">
              <h2 className="font-display text-2xl font-medium tracking-[-0.02em]">
                {guide.comparison.caption}
              </h2>
              <div className="overflow-x-auto rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))]">
                <table className="w-full text-left border-collapse text-[14px]">
                  <thead>
                    <tr className="border-b border-[hsl(var(--border))] text-[13px] text-[hsl(var(--text-secondary))]">
                      {guide.comparison.headers.map((h) => (
                        <th key={h} className="py-3.5 px-5 font-semibold">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[hsl(var(--border))]">
                    {guide.comparison.rows.map((row, idx) => (
                      <tr key={idx}>
                        {row.map((cell, ci) => (
                          <td
                            key={ci}
                            className={`py-3.5 px-5 ${ci === 0 ? 'font-medium text-[hsl(var(--text))]' : 'text-[hsl(var(--text-secondary))]'}`}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {guide.faqs.length > 0 && (
            <section className="space-y-4 border-t border-[hsl(var(--border))] pt-10">
              <h2 className="font-display text-2xl font-medium tracking-[-0.02em]">
                Quick answers
              </h2>
              <div className="divide-y divide-[hsl(var(--border))] rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))] px-6">
                {guide.faqs.map((faq) => (
                  <details key={faq.q} className="group py-4">
                    <summary className="list-none flex items-center justify-between gap-4 text-[15px] font-medium cursor-pointer">
                      <span>{faq.q}</span>
                      <span aria-hidden="true" className="text-lg leading-none transition-transform group-open:rotate-45">+</span>
                    </summary>
                    <p className="pt-2.5 text-[14px] leading-[1.65] text-[hsl(var(--text-secondary))]">
                      {faq.a}
                    </p>
                  </details>
                ))}
              </div>
            </section>
          )}

          <div className="p-6 rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-[17px] font-semibold">Try it in a private browser room</h2>
              <p className="text-[14px] text-[hsl(var(--text-secondary))]">
                Free, guest-first, and ready in one click — no signup required.
              </p>
            </div>
            <Link
              to="/"
              className="h-11 px-6 rounded-xl bg-[#D81B48] hover:bg-[#BE173F] text-white text-[14px] font-semibold inline-flex items-center gap-2 shrink-0"
            >
              <span>Create a room</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <section className="space-y-4 border-t border-[hsl(var(--border))] pt-10">
            <h2 className="font-display text-xl font-medium">Related pages</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {guide.relatedPaths.map((rel) => (
                <Link
                  key={rel.to}
                  to={rel.to}
                  className="p-5 rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))] hover:border-[hsl(var(--border-strong))] transition-colors space-y-1.5"
                >
                  <div className="text-[15px] font-semibold">{rel.label}</div>
                  <p className="text-[13px] text-[hsl(var(--text-secondary))] leading-relaxed">{rel.description}</p>
                </Link>
              ))}
            </div>
          </section>
        </article>
      </main>

      <SiteFooter />
    </div>
  );
}
