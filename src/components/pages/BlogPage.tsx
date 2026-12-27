import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, ArrowLeft, BookOpen, Calendar, ChevronDown, Clock, ListTree, Search, Share2, CheckCircle2 } from '../common/Icons';
import { BlogPost, getBlogPosts, INITIAL_BLOG_POSTS } from '../../services/blogService';
import { BLOG_SECTIONS } from '../../data/pillarArticles';
import { MarkdownBlock, extractHeadings } from '../blog/MarkdownBlock';
import { articleLd, blogPath, breadcrumbLd, faqLd, itemListLd, setSeo, ORG_ID, SITE_URL } from '../../utils/seo';

const JOURNAL_SEO = {
  title: 'The DeCorea Journal — Interior Styling, Lighting & Dining Notes',
  description:
    'Read curated interior styling notes, warm lighting guides, dining table inspiration, and care advice from DeCorea — Maison & Atelier.',
};

const sectionOf = (p: BlogPost) =>
  p.section || Object.keys(BLOG_SECTIONS).find((k) => BLOG_SECTIONS[k] === p.category) || '';

const Link: React.FC<{ to: string; navigate: (p: string) => void; className?: string; children: React.ReactNode; ariaLabel?: string }> = ({
  to,
  navigate,
  className,
  children,
  ariaLabel,
}) => (
  <a
    href={to}
    aria-label={ariaLabel}
    className={className}
    onClick={(e) => {
      if (e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      navigate(to);
      window.scrollTo({ top: 0 });
    }}
  >
    {children}
  </a>
);

/* ------------------------------------------------------------------ */
/* Card                                                                */
/* ------------------------------------------------------------------ */

const PostCard: React.FC<{ post: BlogPost; navigate: (p: string) => void; index: number }> = ({ post, navigate, index }) => (
  <motion.article
    initial={{ opacity: 0, y: 24 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-40px' }}
    transition={{ duration: 0.5, delay: (index % 3) * 0.06 }}
    className="group bg-[#FDF7EE] rounded-[24px] ring-1 ring-[#DFD1BC] shadow-[0_8px_24px_-12px_rgba(13,27,42,0.16)] overflow-hidden flex flex-col hover:shadow-[0_22px_44px_-16px_rgba(13,27,42,0.24)] hover:-translate-y-1.5 transition-all duration-300"
  >
    <Link to={blogPath({ slug: post.slug, section: sectionOf(post) })} navigate={navigate} className="flex flex-col h-full">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-white border-b border-[#E6DAC7]">
        <img
          src={post.image}
          alt={post.imageAlt || post.title}
          loading="lazy"
          className="w-full h-full object-contain p-4 group-hover:scale-105 transition-transform duration-700 ease-out"
        />
        <span className="absolute top-3.5 left-3.5 bg-[#0D1B2A] text-[#FAF0E2] text-[9px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-xs">
          {post.category}
        </span>
      </div>
      <div className="p-5 sm:p-6 space-y-3 flex-1 flex flex-col">
        <div className="flex items-center gap-3 text-[11px] text-[#6C6052]">
          <span className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-[#9C6823]" />
            {post.publishDate}
          </span>
          <span className="text-[#B5ACA0]">•</span>
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-[#9C6823]" />
            {post.readTime}
          </span>
        </div>
        <h2 className="font-editorial font-bold text-lg sm:text-xl text-[#0D1B2A] leading-snug group-hover:text-[#9C6823] transition-colors">
          {post.title}
        </h2>
        <p className="text-xs sm:text-sm text-[#5C5145] leading-relaxed line-clamp-3">{post.excerpt}</p>
        <span className="mt-auto pt-3 text-xs font-bold text-[#0D1B2A] inline-flex items-center gap-1.5 group-hover:gap-2.5 group-hover:text-[#9C6823] transition-all">
          Read article <ArrowRight className="w-3.5 h-3.5" />
        </span>
      </div>
    </Link>
  </motion.article>
);

/* ------------------------------------------------------------------ */
/* Article page                                                        */
/* ------------------------------------------------------------------ */

const ArticleView: React.FC<{ post: BlogPost; posts: BlogPost[]; navigate: (p: string) => void }> = ({ post, posts, navigate }) => {
  const section = sectionOf(post);
  const headings = useMemo(() => extractHeadings(post.content || []), [post]);
  const related = (post.related || [])
    .map((s) => posts.find((p) => p.slug === s))
    .filter(Boolean) as BlogPost[];
  const fallbackRelated = related.length ? related : posts.filter((p) => p.id !== post.id && sectionOf(p) === section).slice(0, 3);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const path = blogPath({ slug: post.slug, section });
    const crumbs = [
      { name: 'Home', path: '/' },
      { name: 'Journal', path: '/blog' },
      ...(section ? [{ name: BLOG_SECTIONS[section] || post.category, path: `/blog/${section}` }] : []),
      { name: post.title, path },
    ];
    setSeo({
      title: post.seoTitle || post.title,
      description: post.metaDescription || post.excerpt,
      path,
      image: post.image,
      type: 'article',
      jsonLd: [articleLd(post), breadcrumbLd(crumbs), ...(post.faqs?.length ? [faqLd(post.faqs)] : [])],
    });
  }, [post, section]);

  const share = async () => {
    const url = `${SITE_URL}${blogPath({ slug: post.slug, section })}`;
    try {
      if ((navigator as any).share) await (navigator as any).share({ title: post.title, url });
      else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      /* share cancelled */
    }
  };

  return (
    <article className="max-w-6xl mx-auto" itemScope itemType="https://schema.org/BlogPosting">
      <div className="flex flex-wrap items-center gap-2.5 mb-6">
        <button
          onClick={() => (window.history.length > 1 ? window.history.back() : navigate('/blog'))}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FDF7EE] border border-[#DFD1BC] text-xs font-semibold text-[#0D1B2A] hover:bg-[#F2E5D2] hover:border-[#9C6823] transition-all shadow-xs cursor-pointer"
          aria-label="Go back"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-[#9C6823]" />
          <span>Back</span>
        </button>

        <nav aria-label="Breadcrumb" className="inline-flex items-center gap-2 text-xs text-[#6C6052] font-sans px-3.5 py-1.5 rounded-full bg-[#FDF7EE] border border-[#DFD1BC] shadow-xs">
          <Link to="/" navigate={navigate} className="hover:text-[#0D1B2A] font-medium transition-colors">Home</Link>
          <span className="text-[#B5ACA0] font-light">/</span>
          <Link to="/blog" navigate={navigate} className="hover:text-[#0D1B2A] font-medium transition-colors">Journal</Link>
          {section && (
            <>
              <span className="text-[#B5ACA0] font-light">/</span>
              <Link to={`/blog/${section}`} navigate={navigate} className="text-[#0D1B2A] font-semibold hover:text-[#9C6823]">{BLOG_SECTIONS[section]}</Link>
            </>
          )}
        </nav>
      </div>

      <header className="max-w-3xl space-y-4">
        <span className="inline-block bg-[#0D1B2A] text-[#FAF0E2] text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">{post.category}</span>
        <h1 itemProp="headline" className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0D1B2A] leading-tight">
          {post.title}
        </h1>
        <p className="text-sm sm:text-base text-[#5C5145] leading-relaxed">{post.excerpt}</p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#6C6052] pt-1">
          <Link to="/about" navigate={navigate} className="flex items-center gap-2 font-bold text-[#0D1B2A] hover:text-[#9C6823]">
            <img src={post.author?.avatar && post.author.avatar !== '/logo.svg' ? post.author.avatar : '/decorea-logo.png'} alt="" className="w-7 h-7 rounded-full bg-[#FAF0E2] ring-1 ring-[#DFD1BC] object-contain" />
            <span itemProp="author">{post.author?.name}</span>
          </Link>
          <span className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-[#9C6823]" />
            <time dateTime={post.isoDate}>{post.publishDate}</time>
          </span>
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-[#9C6823]" /> {post.readTime}
          </span>
          <button onClick={share} className="flex items-center gap-1 font-semibold text-[#9C6823] hover:underline cursor-pointer">
            <Share2 className="w-3.5 h-3.5" /> {copied ? 'Link copied' : 'Share'}
          </button>
        </div>
      </header>

      <div className="mt-8 rounded-[24px] overflow-hidden aspect-[16/8] bg-white border border-[#E6DAC7] p-4 sm:p-6">
        <img src={post.image} alt={post.imageAlt || post.title} className="w-full h-full object-contain" itemProp="image" />
      </div>

      <div className="mt-10 grid lg:grid-cols-12 gap-10">
        {/* Table of contents */}
        {headings.length > 2 && (
          <aside className="lg:col-span-3 lg:order-2">
            <div className="lg:sticky lg:top-28 bg-[#FDF7EE] border border-[#DFD1BC] rounded-2xl p-5">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0D1B2A] mb-3 flex items-center gap-1.5">
                <ListTree className="w-3.5 h-3.5 text-[#9C6823]" /> In this article
              </p>
              <ol className="space-y-2 text-xs">
                {headings.map((h) => (
                  <li key={h.id}>
                    <a
                      href={`#${h.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        document.getElementById(h.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }}
                      className="text-[#5C5145] hover:text-[#9C6823] leading-snug block"
                    >
                      {h.text}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </aside>
        )}

        <div className={`${headings.length > 2 ? 'lg:col-span-9 lg:order-1' : 'lg:col-span-12'} max-w-3xl`}>
          <div itemProp="articleBody" className="space-y-5 text-sm sm:text-[15px] text-[#3F372E] leading-relaxed">
            {(post.content || []).map((b, i) => (
              <MarkdownBlock key={i} block={b} navigate={navigate} />
            ))}
          </div>

          {/* FAQ */}
          {post.faqs && post.faqs.length > 0 && (
            <section className="mt-12">
              <h2 className="font-editorial text-xl sm:text-2xl font-extrabold text-[#0D1B2A] mb-4">Frequently asked questions</h2>
              <div className="space-y-3">
                {post.faqs.map((f, i) => {
                  const open = openFaq === i;
                  return (
                    <div key={f.q} className={`rounded-2xl border bg-[#FDF7EE] ${open ? 'border-[#9C6823]/60 shadow-xs' : 'border-[#DFD1BC]'}`}>
                      <button onClick={() => setOpenFaq(open ? null : i)} aria-expanded={open} className="w-full flex items-center justify-between gap-4 p-4 text-left cursor-pointer">
                        <h3 className="text-sm font-bold text-[#0D1B2A]">{f.q}</h3>
                        <ChevronDown className={`w-4 h-4 shrink-0 text-[#9C6823] transition-transform ${open ? 'rotate-180' : ''}`} />
                      </button>
                      <div className={open ? 'block' : 'hidden'}>
                        <p className="px-4 pb-4 text-sm text-[#5C5145] leading-relaxed">{f.a}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* CTA */}
          <div className="mt-12 bg-[#0D1B2A] text-[#FAF0E2] rounded-[24px] p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 shadow-md">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E5CAA0]">DeCorea — Maison &amp; Atelier</p>
              <h2 className="font-editorial text-xl sm:text-2xl font-bold mt-1 text-white">Bring these ideas into your home</h2>
              <p className="text-xs text-[#E5DAC8] mt-1.5 max-w-md leading-relaxed">
                Explore our curated Home Decor accents, sculptural Lighting, and Dining &amp; Tableware pieces — dispatched pan-India.
              </p>
            </div>
            <Link
              to={post.cta?.path || '/collections'}
              navigate={navigate}
              className="shrink-0 px-6 py-3 rounded-full bg-[#E5CAA0] text-[#0D1B2A] text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2 shadow-sm hover:bg-[#FAF0E2] transition-colors"
            >
              {post.cta?.label || 'Explore collection'} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Entity / author box */}
          <div className="mt-8 flex gap-4 items-start bg-[#FDF7EE] border border-[#DFD1BC] rounded-[24px] p-6 shadow-sm">
            <img src="/decorea-logo.png" alt="DeCorea logo" className="w-12 h-12 rounded-full bg-[#FAF0E2] object-contain shrink-0 p-1 border border-[#DFD1BC]" />
            <div className="text-xs text-[#5C5145] leading-relaxed">
              <p className="font-bold text-sm text-[#0D1B2A]">About {post.author?.name || 'DeCorea Editorial'}</p>
              <p className="mt-1">
                DeCorea — Maison &amp; Atelier is an Indian home decor, lighting, and dining brand curating thoughtful everyday pieces and
                statement accents for modern interiors. Our journal shares practical styling, layering, and care notes tailored to Indian homes.
              </p>
              <div className="flex flex-wrap gap-4 mt-2.5 font-semibold">
                <Link to="/about" navigate={navigate} className="text-[#9C6823] hover:text-[#0D1B2A] hover:underline">About DeCorea</Link>
                <Link to="/projects" navigate={navigate} className="text-[#9C6823] hover:text-[#0D1B2A] hover:underline">Interior Inspiration</Link>
                <Link to="/collections" navigate={navigate} className="text-[#9C6823] hover:text-[#0D1B2A] hover:underline">Shop All</Link>
              </div>
            </div>
          </div>

          {/* Tags */}
          <div className="mt-6 flex flex-wrap items-center gap-2">
            {post.tags.map((t) => (
              <span key={t} className="px-3 py-1 bg-[#FDF7EE] border border-[#DFD1BC] text-[10px] font-semibold text-[#5C5145] rounded-full shadow-xs">
                #{t.replace(/\s+/g, '')}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Related */}
      {fallbackRelated.length > 0 && (
        <section className="mt-16">
          <h2 className="font-editorial text-2xl font-extrabold text-[#0D1B2A] mb-6">Related articles</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {fallbackRelated.map((p, i) => (
              <PostCard key={p.id} post={p} navigate={navigate} index={i} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
};

/* ------------------------------------------------------------------ */
/* Page (list, section and article routes)                             */
/* ------------------------------------------------------------------ */

export const BlogPage: React.FC<{ navigate: (path: string) => void }> = ({ navigate }) => {
  const [posts, setPosts] = useState<BlogPost[]>(INITIAL_BLOG_POSTS);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const load = () => getBlogPosts().then(setPosts);
    load();
    window.addEventListener('b4p_store_data_changed', load);
    return () => window.removeEventListener('b4p_store_data_changed', load);
  }, []);

  const parts = window.location.pathname.replace(/\/+$/, '').split('/').filter(Boolean); // ['blog', ...]
  const a = parts[1];
  const b = parts[2];
  const isSection = !!a && !!BLOG_SECTIONS[a] && !b;
  const section = isSection ? a : 'all';
  const article = b
    ? posts.find((p) => p.slug === b)
    : a && !BLOG_SECTIONS[a]
    ? posts.find((p) => p.slug === a)
    : undefined;

  const filtered = posts.filter((p) => {
    const q = searchQuery.toLowerCase();
    const inSection = section === 'all' || sectionOf(p) === section;
    const match = !q || p.title.toLowerCase().includes(q) || p.excerpt.toLowerCase().includes(q) || p.tags.some((t) => t.toLowerCase().includes(q));
    return inSection && match;
  });

  useEffect(() => {
    if (article) return;
    const path = section === 'all' ? '/blog' : `/blog/${section}`;
    const name = section === 'all' ? 'The DeCorea Journal' : `${BLOG_SECTIONS[section]} Journal`;
    setSeo({
      title: section === 'all' ? JOURNAL_SEO.title : `${BLOG_SECTIONS[section]} — The DeCorea Journal`,
      description:
        section === 'all'
          ? JOURNAL_SEO.description
          : `DeCorea styling notes and guides on ${BLOG_SECTIONS[section].toLowerCase()} for modern Indian homes.`,
      path,
      jsonLd: [
        { '@context': 'https://schema.org', '@type': 'Blog', name: `DeCorea ${name}`, url: `${SITE_URL}${path}`, publisher: { '@id': ORG_ID } },
        breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Journal', path: '/blog' }, ...(section === 'all' ? [] : [{ name: BLOG_SECTIONS[section], path }])]),
        itemListLd(name, filtered.map((p) => ({ name: p.title, path: blogPath({ slug: p.slug, section: sectionOf(p) }) }))),
      ],
    });
  }, [article, section, filtered.length]);

  return (
    <div className="min-h-screen bg-[#FAF0E2] py-10 sm:py-14 font-sans text-[#0D1B2A]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {article ? (
          <ArticleView post={article} posts={posts} navigate={navigate} />
        ) : (
          <>
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#6C6052]">
              <Link to="/" navigate={navigate} className="hover:text-[#0D1B2A]">Home</Link>
              <span className="text-[#B5ACA0]">/</span>
              <Link to="/blog" navigate={navigate} className={section === 'all' ? 'text-[#0D1B2A] font-semibold' : 'hover:text-[#0D1B2A]'}>Journal</Link>
              {section !== 'all' && (
                <>
                  <span className="text-[#B5ACA0]">/</span>
                  <span className="text-[#0D1B2A] font-semibold">{BLOG_SECTIONS[section]}</span>
                </>
              )}
            </nav>

            <header className="text-center max-w-3xl mx-auto space-y-3">
              <span className="text-[11px] font-bold text-[#9C6823] uppercase tracking-[0.26em] inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#FDF7EE] border border-[#DFD1BC]">
                <BookOpen className="w-3.5 h-3.5 text-[#9C6823]" /> Interior styling, lighting &amp; dining notes
              </span>
              <h1 className="font-editorial text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0D1B2A]">
                {section === 'all' ? 'The DeCorea Journal' : BLOG_SECTIONS[section]}
              </h1>
              <p className="text-xs sm:text-[15px] text-[#5C5145] leading-relaxed max-w-2xl mx-auto">
                Thoughtful guides on layering warm lighting, styling dining tables, and pairing timeless home decor accents for calm, lived-in
                Indian interiors.
              </p>
            </header>

            <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-[#FDF7EE] p-3.5 sm:p-4 rounded-2xl border border-[#DFD1BC] shadow-xs">
              <nav aria-label="Journal sections" className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
                {[['all', 'All articles'], ...Object.entries(BLOG_SECTIONS)].map(([id, label]) => (
                  <Link
                    key={id}
                    to={id === 'all' ? '/blog' : `/blog/${id}`}
                    navigate={navigate}
                    className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all shadow-xs ${
                      section === id ? 'bg-[#0D1B2A] text-[#FAF0E2]' : 'bg-white text-[#5C5145] hover:text-[#0D1B2A] border border-[#DFD1BC]'
                    }`}
                  >
                    {label}
                  </Link>
                ))}
              </nav>
              <div className="relative w-full md:w-72 shrink-0">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search articles..."
                  aria-label="Search articles"
                  className="w-full pl-9 pr-4 py-2.5 bg-white border border-[#DFD1BC] rounded-full text-xs text-[#0D1B2A] placeholder-[#9A8E7F] focus:outline-none focus:border-[#9C6823]"
                />
                <Search className="w-3.5 h-3.5 text-[#9C6823] absolute left-3.5 top-3" />
              </div>
            </div>

            {filtered.length === 0 ? (
              <div className="text-center py-20 bg-[#FDF7EE] rounded-[24px] border border-[#DFD1BC] shadow-sm">
                <BookOpen className="w-10 h-10 text-[#9C6823] mx-auto mb-3 opacity-60" />
                <h2 className="font-editorial text-lg font-bold text-[#0D1B2A]">No articles found</h2>
                <p className="text-xs text-[#6C6052] mt-1">Try another keyword or view all journal articles.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                {filtered.map((post, i) => (
                  <PostCard key={post.id} post={post} navigate={navigate} index={i} />
                ))}
              </div>
            )}

            <div className="bg-[#FDF7EE] border border-[#DFD1BC] rounded-[24px] p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
              <div className="flex gap-3.5">
                <CheckCircle2 className="w-5 h-5 text-[#9C6823] shrink-0 mt-0.5" />
                <div>
                  <h2 className="font-editorial font-bold text-base text-[#0D1B2A]">Need styling or gifting help?</h2>
                  <p className="text-xs text-[#5C5145] mt-0.5">
                    Reach out to DeCorea concierge for product pairing, bulk gifting, or order support across India.
                  </p>
                </div>
              </div>
              <Link to="/contact" navigate={navigate} className="pill-btn-dark px-7 py-3 text-xs font-bold uppercase tracking-wider whitespace-nowrap shadow-sm">
                Contact concierge &rarr;
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
