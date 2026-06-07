"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { Menu, X, Zap, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { usePathname } from "next/navigation";

const navLinks = [
  { href: "/", label: "Speed Test" },
  { href: "/tools", label: "Tools" },
  { href: "/blog", label: "Blog" },
  { href: "/about", label: "About" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 transition-all duration-300">
      <div className={`transition-all duration-300 ${scrolled ? "glass-strong shadow-[0_1px_0_rgba(255,255,255,0.06)]" : "bg-transparent"}`}>
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex items-center justify-between h-16">

            {/* Logo */}
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="relative w-8 h-8 rounded-xl flex items-center justify-center"
                style={{ background: "linear-gradient(135deg, #6366f1, #22d3ee)" }}>
                <Zap size={15} className="text-white" fill="white" />
                <div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ background: "linear-gradient(135deg, #6366f1, #22d3ee)", filter: "blur(8px)", zIndex: -1 }} />
              </div>
              <span className="font-bold text-[15px] tracking-tight">
                Speed<span className="text-brand-indigo-light">Connect</span>
                <span className="text-[var(--text-muted)]">.ai</span>
              </span>
            </Link>

            {/* Desktop links */}
            <div className="hidden md:flex items-center gap-0.5">
              {navLinks.map(link => (
                <Link key={link.href} href={link.href}
                  className={`relative px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150
                    ${pathname === link.href
                      ? "text-white bg-white/[0.07]"
                      : "text-[var(--text-secondary)] hover:text-white hover:bg-white/[0.05]"
                    }`}
                >
                  {link.label}
                  {pathname === link.href && (
                    <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-brand-indigo" />
                  )}
                </Link>
              ))}
            </div>

            {/* CTA */}
            <div className="hidden md:flex items-center gap-3">
              <Link href="/" className="btn-primary px-5 py-2 rounded-xl text-sm inline-flex items-center gap-1.5">
                <Zap size={13} fill="white" />
                Run Test
              </Link>
            </div>

            {/* Mobile toggle */}
            <button onClick={() => setOpen(!open)}
              className="md:hidden p-2 rounded-lg text-[var(--text-secondary)] hover:text-white hover:bg-white/5 transition-colors">
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="md:hidden glass-strong border-b border-white/5"
          >
            <div className="px-5 py-3 space-y-0.5">
              {navLinks.map(link => (
                <Link key={link.href} href={link.href} onClick={() => setOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all
                    ${pathname === link.href ? "text-white bg-white/[0.07]" : "text-[var(--text-secondary)] hover:text-white hover:bg-white/[0.04]"}`}>
                  {link.label}
                </Link>
              ))}
              <div className="pt-2 pb-1">
                <Link href="/" onClick={() => setOpen(false)}
                  className="btn-primary w-full py-3 rounded-xl text-sm text-center inline-flex items-center justify-center gap-2">
                  <Zap size={14} fill="white" /> Run Speed Test
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
