import { NextResponse } from "next/server";
import { blogPosts, blogCategories } from "@/lib/blog-data";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const slug = searchParams.get("slug");
  const limit = parseInt(searchParams.get("limit") || "10");
  const offset = parseInt(searchParams.get("offset") || "0");

  if (slug) {
    const post = blogPosts.find((p) => p.slug === slug);
    if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 });
    return NextResponse.json({ post });
  }

  let posts = [...blogPosts];
  if (category) posts = posts.filter((p) => p.category === category);

  const total = posts.length;
  const paginated = posts.slice(offset, offset + limit);

  return NextResponse.json({
    posts: paginated,
    categories: blogCategories,
    total,
    limit,
    offset,
  });
}
