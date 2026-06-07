import { MetadataRoute } from "next";
import { blogPosts } from "@/lib/blog-data";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://speedconnect.ai";
  const now  = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: base,                          lastModified: now, changeFrequency: "daily",  priority: 1.0 },
    { url: `${base}/tools`,               lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/tools/my-ip`,         lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/tools/ping-test`,     lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/tools/dns-lookup`,    lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/tools/ip-lookup`,     lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/blog`,                lastModified: now, changeFrequency: "daily",  priority: 0.8 },
    { url: `${base}/about`,               lastModified: now, changeFrequency: "monthly",priority: 0.6 },
    { url: `${base}/infrastructure`,      lastModified: now, changeFrequency: "monthly",priority: 0.7 },
    { url: `${base}/privacy`,             lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/terms`,               lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];

  const blogRoutes: MetadataRoute.Sitemap = blogPosts.map(post => ({
    url: `${base}/blog/${post.slug}`,
    lastModified: new Date(post.publishedAt),
    changeFrequency: "monthly" as const,
    priority: post.featured ? 0.9 : 0.7,
  }));

  return [...staticRoutes, ...blogRoutes];
}
