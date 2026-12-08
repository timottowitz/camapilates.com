import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft } from 'lucide-react';
import BlogList from '@/components/blog/BlogList';
import { slugify } from '@/utils/slug';
import LuxuryLayout from '@/components/layout/LuxuryLayout';
import { getContentPost, getPostsByTag } from '@/lib/content';
import { useQuery } from 'convex/react';
import { api } from '../../convex/_generated/api';

interface BlogPostMeta {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  readTime: string;
  category: string;
  author: string;
  featured?: boolean;
  tags?: string[];
  heroImage?: string;
}

const BlogTag: React.FC = () => {
  const navigate = useNavigate();
  const { tag } = useParams<{ tag: string }>();
  const normalized = slugify(tag || '');
  const [posts, setPosts] = useState<BlogPostMeta[]>(() => {
    return (tag ? getPostsByTag(tag) : []) as BlogPostMeta[];
  });
  const [loading, setLoading] = useState(false);

  const blogs = useQuery(api.blogs.list, { status: 'published' });

  useEffect(() => {
    if (blogs) {
      const merged = blogs
        .map(p => {
          const staticP = getContentPost(p.slug);
          return {
            ...p,
            title: staticP?.title || p.title,
            excerpt: staticP?.excerpt || p.excerpt,
            category: staticP?.category || p.category,
            featured: staticP?.featured ?? p.featured,
            tags: staticP?.tags?.length ? staticP.tags : p.tags,
            date: staticP?.date || (p as any).publishDate || (p as any).date,
            readTime: staticP?.readTime || (p as any).readTime || '5 min de lectura',
            heroImage: staticP?.heroImage || (p as any).heroImage,
          };
        })
        .filter(p => !tag || (p.tags || []).some(t => slugify(t) === normalized));
      const convexSlugs = new Set(merged.map(p => p.slug));
      const staticOnly = (tag ? getPostsByTag(tag) : [])
        .filter(sp => !convexSlugs.has(sp.slug));
      const combined = [...merged, ...staticOnly].sort(
        (a, b) => (Date.parse(b.date || '') || 0) - (Date.parse(a.date || '') || 0)
      );
      setPosts(combined as any);
      setLoading(false);
    }
  }, [blogs, normalized, tag]);

  // Normalize URL to ASCII slug
  useEffect(() => {
    if (!tag) return;
    if (tag !== normalized) {
      navigate(`/blog/tag/${normalized}`, { replace: true });
    }
  }, [tag, normalized]);

  const displayTag = posts[0]?.tags?.find(t => slugify(t) === normalized) || (tag || '').replace(/-/g, ' ');
  const title = `Etiqueta: ${displayTag}`;

  if (loading) {
    return (
      <LuxuryLayout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-pulse space-y-6 text-center">
            <div className="h-4 bg-gray-200 rounded w-64 mx-auto"></div>
            <div className="h-10 bg-gray-300 rounded w-96 mx-auto"></div>
          </div>
        </div>
      </LuxuryLayout>
    );
  }

  return (
    <LuxuryLayout>
      <Helmet>
        <title>{title} | Edelweiss Pilates</title>
        <meta name="description" content={`Artículos con la etiqueta ${displayTag}`} />
        <meta name="robots" content="noindex, follow" />
        <link rel="canonical" href={`${window.location.origin}/blog/tag/${normalized}`} />
        <meta property="og:site_name" content="Edelweiss Pilates" />
        <meta property="og:locale" content="es_MX" />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={`Artículos con la etiqueta ${displayTag}`} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`${window.location.origin}/blog/tag/${normalized}`} />
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            "name": title,
            "description": `Artículos con la etiqueta ${displayTag}`,
            "url": `${window.location.origin}/blog/tag/${normalized}`,
            "mainEntity": {
              "@type": "ItemList",
              "itemListElement": (posts || []).slice(0, 20).map((p, idx) => ({
                "@type": "ListItem",
                "position": idx + 1,
                "url": `${window.location.origin}/blog/${p.slug}`,
                "name": p.title
              }))
            }
          })}
        </script>
      </Helmet>

      <section className="relative pt-32 pb-20 px-8 md:px-24 max-w-[1800px] mx-auto">
        <Link to="/blog" className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#5D5550] hover:text-[#2A2624] mb-8 transition-colors">
          <ArrowLeft className="w-3 h-3" /> Back to Journal
        </Link>

        <div className="mb-16">
          <span className="block text-xs font-sans tracking-[0.3em] uppercase text-[#3E2723] mb-6">
            Tag
          </span>
          <h1 className="text-4xl md:text-6xl font-serif italic text-[#2A2624] leading-[0.9]">
            {displayTag}
          </h1>
        </div>

        {posts.length > 0 ? (
          <BlogList posts={posts} />
        ) : (
          <div className="text-center py-24 border border-dashed border-[#2A2624]/20 rounded-sm bg-[#2A2624]/5">
            <p className="text-[#5D5550] font-light">Aún no hay artículos con esta etiqueta.</p>
          </div>
        )}
      </section>
    </LuxuryLayout>
  );
};

export default BlogTag;
