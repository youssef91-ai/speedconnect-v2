import type { Metadata } from "next";
import Link from "next/link";
import { motion } from "framer-motion";
import { blogPosts, blogCategories } from "@/lib/blog-data";
import BlogGrid from "@/components/blog/BlogGrid";

export const metadata: Metadata = {
  title: "Blog — Internet Speed & Networking Tips",
  description: "Expert guides on internet speed, WiFi optimization, fiber internet, networking, and ISP reviews.",
};

export default function BlogPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  return <BlogGrid />;
}
