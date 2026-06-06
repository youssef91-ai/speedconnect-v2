import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { blogPosts, blogCategories } from "@/lib/blog-data";
import Badge from "@/components/ui/Badge";
import { Clock, ArrowLeft, Calendar, User } from "lucide-react";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return blogPosts.map(post => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = blogPosts.find(p => p.slug === slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: { title: post.title, description: post.excerpt, type: "article", publishedTime: post.publishedAt, authors: [post.author] },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = blogPosts.find(p => p.slug === slug);
  if (!post) notFound();

  const category = blogCategories.find(c => c.id === post.category);
  const related = blogPosts.filter(p => p.slug !== slug && p.category === post.category).slice(0, 2);

  return (
    <div className="min-h-screen grid-bg px-4 py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Article",
            "headline": post.title,
            "description": post.excerpt,
            "author": { "@type": "Person", "name": post.author },
            "datePublished": post.publishedAt,
            "publisher": { "@type": "Organization", "name": "SpeedConnect.ai" },
          })
        }}
      />
      
      <div className="max-w-3xl mx-auto">
        <Link href="/blog" className="inline-flex items-center gap-2 text-[var(--text-muted)] hover:text-white text-sm mb-8 transition-colors">
          <ArrowLeft size={14} /> Back to Blog
        </Link>

        <div className="glass rounded-3xl p-8 lg:p-12 mb-8">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-blue/40 to-transparent rounded-t-3xl" />
          
          {category && <Badge color={category.color} className="mb-4">{category.label}</Badge>}
          
          <h1 className="font-display font-800 text-3xl lg:text-4xl leading-tight mb-6">{post.title}</h1>
          
          <div className="flex items-center gap-6 text-sm text-[var(--text-muted)] mb-8 pb-8 border-b border-white/5">
            <span className="flex items-center gap-1.5"><User size={13} /> {post.author}</span>
            <span className="flex items-center gap-1.5">
              <Calendar size={13} />
              {new Date(post.publishedAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
            </span>
            <span className="flex items-center gap-1.5"><Clock size={13} /> {post.readTime} min read</span>
          </div>

          <div className="prose-dark" dangerouslySetInnerHTML={{ __html: post.content.replace(/\n\n/g, "</p><p>").replace(/\n/g, "<br/>").replace(/^## (.+)$/gm, "<h2>$1</h2>").replace(/^### (.+)$/gm, "<h3>$1</h3>").replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>") }} />
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-2 mb-12">
          {post.tags.map(tag => (
            <span key={tag} className="px-3 py-1 rounded-lg glass text-xs font-display text-[var(--text-secondary)]">#{tag}</span>
          ))}
        </div>

        {/* Related posts */}
        {related.length > 0 && (
          <div>
            <h2 className="font-display font-700 text-xl mb-4">Related Articles</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {related.map(p => (
                <Link key={p.id} href={`/blog/${p.slug}`}>
                  <div className="glass rounded-2xl p-5 blog-card cursor-pointer">
                    <h3 className="font-display font-600 text-sm mb-2 hover:text-brand-cyan transition-colors line-clamp-2">{p.title}</h3>
                    <div className="flex items-center gap-1 text-xs text-[var(--text-muted)]">
                      <Clock size={10} /> {p.readTime} min read
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
