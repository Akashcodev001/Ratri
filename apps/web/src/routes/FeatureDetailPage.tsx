import { Link, useParams } from 'react-router-dom';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { SeoHead } from '../components/seo/SeoHead';
import { SiteFooter } from '../components/layout/SiteFooter';
import { getFeatureBySlug } from '../data/seoContent';
import { getCanonicalUrl } from '../config/site';
import { NotFound } from './NotFound';

export function FeatureDetailPage() {
  const { slug = '' } = useParams();
  const data = getFeatureBySlug(slug);

  if (!data) return <NotFound />;

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: data.metaTitle,
      url: getCanonicalUrl(data.path),
      description: data.metaDescription,
      isPartOf: {
        '@type': 'WebSite',
        name: 'Ratri',
        url: getCanonicalUrl('/'),
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: getCanonicalUrl('/') },
        { '@type': 'ListItem', position: 2, name: 'Features', item: getCanonicalUrl('/features') },
        { '@type': 'ListItem', position: 3, name: data.navLabel, item: getCanonicalUrl(data.path) },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-[hsl(var(--bg))] text-[hsl(var(--text))] flex flex-col">
      <SeoHead
        title={data.metaTitle}
        description={data.metaDescription}
        canonicalPath={data.path}
        jsonLd={jsonLd}
      />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16 text-left">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[13px] text-[hsl(var(--text-secondary))]">
          <Link to="/" className="hover:text-[hsl(var(--text))]">Home</Link>
          <ChevronRight className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
          <Link to="/features" className="hover:text-[hsl(var(--text))]">Features</Link>
          <ChevronRight className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
          <span className="text-[hsl(var(--text))] font-medium">{data.navLabel}</span>
        </nav>

        {/* Direct Answer Hero (GEO/AEO front-loaded) */}
        <section className="space-y-6 max-w-3xl">
          <p className="text-[14px] font-medium text-[#BE173F] dark:text-[#FF6B8B]">
            {data.kicker}
          </p>
          <h1
            className="font-display font-medium tracking-[-0.03em] leading-[1.06] text-balance"
            style={{ fontSize: 'clamp(2.1rem, 4vw, 3.35rem)' }}
          >
            {data.h1}
          </h1>
          <p className="max-w-[65ch] text-pretty text-[17px] leading-[1.65] text-[hsl(var(--text-secondary))]">
            {data.directAnswer}
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              to="/"
              className="h-11 px-6 rounded-xl bg-[#D81B48] hover:bg-[#BE173F] text-white text-[14px] font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <span>Create a free room</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              to="/how-it-works"
              className="h-11 px-5 rounded-xl border border-[hsl(var(--border-strong))] text-[hsl(var(--text))] hover:bg-[hsl(var(--surface-elevated))] text-[14px] font-medium inline-flex items-center transition-colors"
            >
              How it works
            </Link>
          </div>
        </section>

        {/* Key Capabilities */}
        <section aria-labelledby="highlights-heading" className="space-y-6">
          <h2 id="highlights-heading" className="font-display text-2xl font-medium tracking-[-0.02em]">
            What’s included
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {data.highlights.map((item) => (
              <article
                key={item.title}
                className="p-6 rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))] space-y-2"
              >
                <h3 className="text-[16px] font-semibold">{item.title}</h3>
                <p className="text-[14px] leading-[1.65] text-[hsl(var(--text-secondary))]">
                  {item.body}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Step-by-Step */}
        <section aria-labelledby="steps-heading" className="space-y-6 border-t border-[hsl(var(--border))] pt-12">
          <h2 id="steps-heading" className="font-display text-2xl font-medium tracking-[-0.02em]">
            How to use {data.navLabel} on Ratri
          </h2>
          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {data.steps.map((step, i) => (
              <li key={step.title} className="space-y-2">
                <span className="inline-flex w-7 h-7 rounded-full border border-[hsl(var(--border-strong))] items-center justify-center font-mono text-[12px] font-semibold text-[#D81B48] dark:text-[#FF6B8B]">
                  {i + 1}
                </span>
                <h3 className="text-[15px] font-semibold">{step.title}</h3>
                <p className="text-[14px] leading-[1.6] text-[hsl(var(--text-secondary))]">
                  {step.detail}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* Comparison Table */}
        <section aria-labelledby="compare-heading" className="space-y-5 border-t border-[hsl(var(--border))] pt-12">
          <h2 id="compare-heading" className="font-display text-2xl font-medium tracking-[-0.02em]">
            How Ratri compares
          </h2>
          <div className="overflow-x-auto rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))]">
            <table className="w-full text-left border-collapse text-[14px]">
              <thead>
                <tr className="border-b border-[hsl(var(--border))] text-[13px] text-[hsl(var(--text-secondary))]">
                  <th className="py-3.5 px-5 font-semibold">Aspect</th>
                  <th className="py-3.5 px-5 font-semibold text-[hsl(var(--text))]">Ratri</th>
                  <th className="py-3.5 px-5 font-semibold">Typical alternative</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[hsl(var(--border))]">
                {data.comparisonRows.map((row) => (
                  <tr key={row.aspect}>
                    <td className="py-3.5 px-5 font-medium">{row.aspect}</td>
                    <td className="py-3.5 px-5 text-[hsl(var(--text))]">{row.ratri}</td>
                    <td className="py-3.5 px-5 text-[hsl(var(--text-secondary))]">{row.typicalAlternative}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* FAQs */}
        <section aria-labelledby="feature-faq-heading" className="space-y-5 border-t border-[hsl(var(--border))] pt-12">
          <h2 id="feature-faq-heading" className="font-display text-2xl font-medium tracking-[-0.02em]">
            Frequently asked questions
          </h2>
          <div className="divide-y divide-[hsl(var(--border))] rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))] px-6">
            {data.faqs.map((item) => (
              <details key={item.q} className="group py-4">
                <summary className="list-none flex items-center justify-between gap-4 text-[15px] font-medium cursor-pointer">
                  <span>{item.q}</span>
                  <span aria-hidden="true" className="text-lg leading-none transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="pt-2.5 text-[14px] leading-[1.65] text-[hsl(var(--text-secondary))] max-w-[68ch]">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </section>

        {/* Related Links */}
        <section aria-labelledby="related-heading" className="space-y-5 border-t border-[hsl(var(--border))] pt-12">
          <h2 id="related-heading" className="font-display text-xl font-medium tracking-[-0.02em]">
            Keep exploring
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {data.relatedPaths.map((rel) => (
              <Link
                key={rel.to}
                to={rel.to}
                className="p-5 rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))] hover:border-[hsl(var(--border-strong))] transition-colors space-y-1.5"
              >
                <div className="text-[15px] font-semibold flex items-center justify-between gap-2">
                  <span>{rel.label}</span>
                  <ArrowRight className="w-4 h-4 shrink-0 opacity-70" aria-hidden="true" />
                </div>
                <p className="text-[13px] text-[hsl(var(--text-secondary))] leading-relaxed">
                  {rel.description}
                </p>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
