"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { blogPosts, blogCategories } from "@/lib/blog-data";
import { 
  LayoutDashboard, FileText, Settings, BarChart3, 
  TrendingUp, Users, Zap, Globe, Plus, Edit, Trash2, Eye, Search,
  ArrowUpRight, ArrowDownRight
} from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, BarChart, Bar } from "recharts";

const TRAFFIC_DATA = Array.from({ length: 30 }, (_, i) => ({
  day: `${i + 1}`,
  tests: Math.floor(Math.random() * 2000) + 500,
  visitors: Math.floor(Math.random() * 3000) + 1000,
}));

const SPEED_DATA = Array.from({ length: 24 }, (_, i) => ({
  hour: `${i}:00`,
  avgDownload: Math.floor(Math.random() * 100) + 50,
  avgUpload: Math.floor(Math.random() * 40) + 20,
  avgPing: Math.floor(Math.random() * 30) + 10,
}));

type Tab = "overview" | "posts" | "pages" | "seo";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredPosts = blogPosts.filter(p => 
    p.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const stats = [
    { label: "Speed Tests Today", value: "12,847", change: "+18%", up: true, icon: Zap },
    { label: "Daily Visitors", value: "24,391", change: "+12%", up: true, icon: Users },
    { label: "Avg Download Speed", value: "127 Mbps", change: "+5%", up: true, icon: TrendingUp },
    { label: "Avg Ping", value: "23ms", change: "-8%", up: true, icon: Globe },
  ];

  const seoPages = [
    { path: "/", title: "Speed Test Home", description: "Free Internet Speed Test — SpeedConnect.ai", indexed: true },
    { path: "/tools/my-ip", title: "What's My IP", description: "Find your public IP address instantly", indexed: true },
    { path: "/tools/ping-test", title: "Ping Test Tool", description: "Test network latency to servers", indexed: true },
    { path: "/tools/dns-lookup", title: "DNS Lookup", description: "Resolve DNS records for any domain", indexed: true },
    { path: "/blog", title: "Speed Blog", description: "Internet speed tips and networking guides", indexed: true },
  ];

  return (
    <div className="min-h-screen bg-bg-primary px-4 py-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display font-800 text-3xl">Admin Dashboard</h1>
            <p className="text-[var(--text-secondary)] text-sm mt-1">SpeedConnect.ai management panel</p>
          </div>
          <div className="px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-display">
            ⚠️ Demo Mode — Data is illustrative
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-8 p-1 glass rounded-2xl w-fit">
          {[
            { id: "overview" as Tab, icon: LayoutDashboard, label: "Overview" },
            { id: "posts" as Tab, icon: FileText, label: "Blog Posts" },
            { id: "pages" as Tab, icon: Globe, label: "Pages" },
            { id: "seo" as Tab, icon: Search, label: "SEO" },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-display transition-all ${
                activeTab === tab.id ? "bg-brand-blue text-white shadow-glow-blue" : "text-[var(--text-secondary)] hover:text-white"
              }`}
            >
              <tab.icon size={14} />
              {tab.label}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {/* Overview Tab */}
          {activeTab === "overview" && (
            <motion.div key="overview" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              {/* Stats cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {stats.map(({ label, value, change, up, icon: Icon }) => (
                  <div key={label} className="glass rounded-2xl p-5">
                    <div className="flex items-center justify-between mb-3">
                      <div className="p-2 rounded-xl bg-brand-blue/10 border border-brand-blue/20">
                        <Icon size={16} className="text-brand-blue" />
                      </div>
                      <span className={`flex items-center gap-1 text-xs font-display ${up ? "text-green-400" : "text-red-400"}`}>
                        {up ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}{change}
                      </span>
                    </div>
                    <div className="font-display font-700 text-2xl text-white">{value}</div>
                    <div className="text-xs text-[var(--text-muted)] mt-1">{label}</div>
                  </div>
                ))}
              </div>

              {/* Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                <div className="glass rounded-2xl p-6">
                  <h3 className="font-display font-600 mb-4 text-sm">Traffic (Last 30 Days)</h3>
                  <ResponsiveContainer width="100%" height={200}>
                    <AreaChart data={TRAFFIC_DATA}>
                      <defs>
                        <linearGradient id="blueGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                      <XAxis dataKey="day" tick={{ fill: "#4a5a7a", fontSize: 10 }} />
                      <YAxis tick={{ fill: "#4a5a7a", fontSize: 10 }} />
                      <Tooltip contentStyle={{ background: "#0d1120", border: "1px solid rgba(99,179,237,0.12)", borderRadius: 12, color: "#f0f4ff" }} />
                      <Area type="monotone" dataKey="visitors" stroke="#3b82f6" fill="url(#blueGrad)" strokeWidth={2} />
                      <Area type="monotone" dataKey="tests" stroke="#06b6d4" fill="none" strokeWidth={2} strokeDasharray="4 4" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                <div className="glass rounded-2xl p-6">
                  <h3 className="font-display font-600 mb-4 text-sm">Avg Speed by Hour (Today)</h3>
                  <ResponsiveContainer width="100%" height={200}>
                    <LineChart data={SPEED_DATA}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                      <XAxis dataKey="hour" tick={{ fill: "#4a5a7a", fontSize: 9 }} interval={3} />
                      <YAxis tick={{ fill: "#4a5a7a", fontSize: 10 }} />
                      <Tooltip contentStyle={{ background: "#0d1120", border: "1px solid rgba(99,179,237,0.12)", borderRadius: 12, color: "#f0f4ff" }} />
                      <Line type="monotone" dataKey="avgDownload" stroke="#3b82f6" dot={false} strokeWidth={2} name="Download (Mbps)" />
                      <Line type="monotone" dataKey="avgUpload" stroke="#06b6d4" dot={false} strokeWidth={2} name="Upload (Mbps)" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Recent activity */}
              <div className="glass rounded-2xl p-6">
                <h3 className="font-display font-600 mb-4">Recent Speed Tests</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left border-b border-white/5">
                        {["IP", "Location", "Download", "Upload", "Ping", "Time"].map(h => (
                          <th key={h} className="pb-3 pr-6 text-xs font-display tracking-widest uppercase text-[var(--text-muted)]">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {Array.from({ length: 8 }, (_, i) => ({
                        ip: `${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}.x.x`,
                        location: ["New York, US", "London, UK", "Tokyo, JP", "Sydney, AU", "Paris, FR"][i % 5],
                        download: Math.floor(Math.random() * 500) + 50,
                        upload: Math.floor(Math.random() * 200) + 20,
                        ping: Math.floor(Math.random() * 80) + 5,
                        time: `${Math.floor(Math.random() * 59) + 1}m ago`,
                      })).map((row, i) => (
                        <tr key={i} className="border-b border-white/3 hover:bg-white/2 transition-colors">
                          <td className="py-3 pr-6 font-mono text-xs text-[var(--text-secondary)]">{row.ip}</td>
                          <td className="py-3 pr-6 text-[var(--text-secondary)]">{row.location}</td>
                          <td className="py-3 pr-6 text-brand-blue font-display font-500">{row.download} Mbps</td>
                          <td className="py-3 pr-6 text-brand-cyan font-display font-500">{row.upload} Mbps</td>
                          <td className="py-3 pr-6 text-green-400 font-display font-500">{row.ping}ms</td>
                          <td className="py-3 text-[var(--text-muted)]">{row.time}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}

          {/* Blog Posts Tab */}
          {activeTab === "posts" && (
            <motion.div key="posts" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <div className="flex items-center justify-between mb-6">
                <div className="relative">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                  <input
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Search posts..."
                    className="bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white placeholder:text-[var(--text-muted)] focus:outline-none focus:border-brand-blue/50 w-72"
                  />
                </div>
                <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-display font-600 text-white"
                  style={{ background: "linear-gradient(135deg, #3b82f6, #06b6d4)" }}>
                  <Plus size={14} /> New Post
                </button>
              </div>

              <div className="glass rounded-2xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/5">
                      {["Title", "Category", "Author", "Published", "Status", "Actions"].map(h => (
                        <th key={h} className="px-6 py-4 text-left text-xs font-display tracking-widest uppercase text-[var(--text-muted)]">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPosts.map((post, i) => {
                      const cat = blogCategories.find(c => c.id === post.category);
                      return (
                        <tr key={post.id} className="border-b border-white/3 hover:bg-white/2 transition-colors">
                          <td className="px-6 py-4">
                            <div className="font-display font-500 text-white line-clamp-1 max-w-xs">{post.title}</div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="px-2 py-1 rounded-lg text-xs font-display" 
                              style={{ background: `${cat?.color}20`, color: cat?.color }}>
                              {cat?.label}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-[var(--text-secondary)]">{post.author}</td>
                          <td className="px-6 py-4 text-[var(--text-muted)] text-xs">{post.publishedAt}</td>
                          <td className="px-6 py-4">
                            <span className="px-2 py-1 rounded-lg text-xs font-display bg-green-500/10 border border-green-500/20 text-green-400">
                              Published
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <button className="p-1.5 rounded-lg hover:bg-white/5 text-[var(--text-muted)] hover:text-white transition-colors"><Eye size={13} /></button>
                              <button className="p-1.5 rounded-lg hover:bg-white/5 text-[var(--text-muted)] hover:text-white transition-colors"><Edit size={13} /></button>
                              <button className="p-1.5 rounded-lg hover:bg-red-500/10 text-[var(--text-muted)] hover:text-red-400 transition-colors"><Trash2 size={13} /></button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {/* Pages Tab */}
          {activeTab === "pages" && (
            <motion.div key="pages" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <div className="glass rounded-2xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/5">
                      {["Path", "Title", "Status", "Actions"].map(h => (
                        <th key={h} className="px-6 py-4 text-left text-xs font-display tracking-widest uppercase text-[var(--text-muted)]">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {seoPages.map(page => (
                      <tr key={page.path} className="border-b border-white/3 hover:bg-white/2 transition-colors">
                        <td className="px-6 py-4 font-mono text-sm text-brand-cyan">{page.path}</td>
                        <td className="px-6 py-4">
                          <div className="font-display font-500 text-white">{page.title}</div>
                          <div className="text-xs text-[var(--text-muted)] mt-0.5 line-clamp-1">{page.description}</div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="px-2 py-1 rounded-lg text-xs font-display bg-green-500/10 border border-green-500/20 text-green-400">Live</span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <button className="p-1.5 rounded-lg hover:bg-white/5 text-[var(--text-muted)] hover:text-white transition-colors"><Edit size={13} /></button>
                            <button className="p-1.5 rounded-lg hover:bg-white/5 text-[var(--text-muted)] hover:text-white transition-colors"><Eye size={13} /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {/* SEO Tab */}
          {activeTab === "seo" && (
            <motion.div key="seo" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <div className="grid grid-cols-1 gap-6">
                {seoPages.map(page => (
                  <div key={page.path} className="glass rounded-2xl p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <div className="font-display font-600 text-white">{page.title}</div>
                        <div className="text-xs text-brand-cyan font-mono mt-0.5">speedconnect.ai{page.path}</div>
                      </div>
                      <span className="px-2 py-1 rounded-lg text-xs font-display bg-green-500/10 border border-green-500/20 text-green-400">Indexed</span>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <label className="text-xs font-display tracking-widest uppercase text-[var(--text-muted)] mb-1 block">Meta Title</label>
                        <input defaultValue={`${page.title} | SpeedConnect.ai`} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-brand-blue/50" />
                      </div>
                      <div>
                        <label className="text-xs font-display tracking-widest uppercase text-[var(--text-muted)] mb-1 block">Meta Description</label>
                        <textarea defaultValue={page.description} rows={2} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-brand-blue/50 resize-none" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
