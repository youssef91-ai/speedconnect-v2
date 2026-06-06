"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { blogPosts, blogCategories } from "@/lib/blog-data";
import Badge from "@/components/ui/Badge";
import { Clock, ArrowRight, BookOpen } from "lucide-react";

export default function BlogGrid() {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const filtered = activeCategory ? blogPosts.filter(p => p.category === activeCategory) : blogPosts;
  const featured = blogPosts.filter(p => p.featured).slice(0, 2);

  const getCategoryColor = (catId: string) => blogCategories.find(c => c.id === catId)?.color || "#3b82f6";
  const getCategoryLabel = (catId: string) => blogCategories.find(c => c.id === catId)?.label || catId;

  return (
    <div className="min-h-screen grid-bg px-4 py-16">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass border border-brand-blue/20 text-xs font-display text-brand-cyan tracking-wide mb-4">
            <BookOpen size={12} /> Expert Guides
          </div>
          <h1 className="font-display font-800 text-5xl mb-4">The Speed Blog</h1>
          <p className="text-[var(--text-secondary)] max-w-xl mx-auto text-lg">
            Expert guides on internet speed, WiFi optimization, and everything networking.
          </p>
        </motion.div>

        {/* Featured posts */}
        {!activeCategory && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
            {featured.map((post, i) => (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <Link href={`/blog/${post.slug}`}>
                  <div className="glass rounded-3xl p-8 h-full group cursor-pointer blog-card border border-white/5"
                    style={{ background: `linear-gradient(135deg, rgba(15,20,40,0.8) 0%, rgba(${getCategoryColor(post.category) === '#3b82f6' ? '59,130,246' : '6,182,212'},0.05) 100%)` }}>
                    <Badge color={getCategoryColor(post.category)} className="mb-4">
                      {getCategoryLabel(post.category)}
                    </Badge>
                    <h2 className="font-display font-700 text-xl mb-3 group-hover:text-brand-cyan transition-colors leading-snug">
                      {post.title}
                    </h2>
                    <p className="text-[var(--text-secondary)] text-sm leading-relaxed mb-6">{post.excerpt}</p>
                    <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                      <div className="flex items-center gap-3">
                        <span>{post.author}</span>
                        <span className="flex items-center gap-1"><Clock size={10} /> {post.readTime} min read</span>
                      </div>
                      <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform text-brand-blue" />
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}

        {/* Category filter */}
        <div className="flex flex-wrap gap-2 mb-8">
          <button
            onClick={() => setActiveCategory(null)}
            className={`px-4 py-2 rounded-xl text-sm font-display transition-all ${!activeCategory ? "bg-brand-blue text-white" : "glass text-[var(--text-secondary)] hover:text-white"}`}
          >
            All Posts
          </button>
          {blogCategories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(activeCategory === cat.id ? null : cat.id)}
              className={`px-4 py-2 rounded-xl text-sm font-display transition-all ${activeCategory === cat.id ? "text-white" : "glass text-[var(--text-secondary)] hover:text-white"}`}
              style={activeCategory === cat.id ? { background: cat.color } : {}}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Posts grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((post, i) => (
            <motion.div
              key={post.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Link href={`/blog/${post.slug}`}>
                <div className="glass rounded-2xl p-6 h-full group cursor-pointer blog-card border border-white/5">
                  <Badge color={getCategoryColor(post.category)} className="mb-3">
                    {getCategoryLabel(post.category)}
                  </Badge>
                  <h3 className="font-display font-600 text-base mb-2 group-hover:text-brand-cyan transition-colors leading-snug line-clamp-2">
                    {post.title}
                  </h3>
                  <p className="text-[var(--text-secondary)] text-sm leading-relaxed mb-4 line-clamp-2">{post.excerpt}</p>
                  <div className="flex items-center justify-between text-xs text-[var(--text-muted)] mt-auto">
                    <span className="flex items-center gap-1"><Clock size={10} /> {post.readTime} min</span>
                    <span>{new Date(post.publishedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
