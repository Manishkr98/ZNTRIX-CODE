import {
  useState,
  useEffect,
  useRef,
  useCallback,
  type ReactNode,
  type SubmitEvent,
  type ChangeEvent,
  type CSSProperties,
} from "react";

import {
  submitContactForm,
  subscribeNewsletter,
  fetchBlogPosts,
  fetchPortfolioItems,
  fetchStats,
} from "./api";

import type {
  ContactFormData,
  Testimonial,
  BlogPost,
  PortfolioItem,
  JobListing,
  Stat,
} from "./types";

/* ═══════════════════════════════════════════════════════════
   § 1 – DESIGN TOKENS
═══════════════════════════════════════════════════════════ */
const BRAND = {
  blue: "#2563EB",
  dark: "#0F172A",
  cyan: "#06B6D4",
} as const;

const DEFAULT_WHATSAPP_NUMBER = "917033742212";
const DEFAULT_WHATSAPP_MESSAGE =
  "Hi ZNTRIX team, I'd like to connect regarding a business query (AI, SaaS, healthcare, education, or enterprise software).";
const CONTACT_EMAIL = "info@zntrix.com";
const RAW_PHONE = "917033742212";
const FORMATTED_PHONE = "+91 70337 42212";
const HQ_LABEL = "New Delhi, IN / Remote";

/* ═══════════════════════════════════════════════════════════
   § 2 – PRIMITIVES
═══════════════════════════════════════════════════════════ */

type IconProps = { d: string | string[]; size?: number; strokeWidth?: number };
function Icon({ d, size = 20, strokeWidth = 1.8 }: IconProps) {
  const paths = Array.isArray(d) ? d : [d];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths.map((p, i) => (
        <path key={i} d={p} />
      ))}
    </svg>
  );
}

const ICONS = {
  arrowR: "M5 12h14M12 5l7 7-7 7",
  chevronR: "M9 18l6-6-6-6",
  check: "M20 6L9 17l-5-5",
  menu: "M3 6h18M3 12h18M3 18h18",
  close: "M18 6L6 18M6 6l12 12",
  spark: "M13 2L3 14h9l-1 8 10-12h-9l1-8z",
  shield: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",
  cpu: [
    "M9 1v3M15 1v3M9 20v3M15 20v3M1 9h3M1 15h3M20 9h3M20 15h3",
    "M4 4h16a2 2 0 012 2v12a2 2 0 01-2 2H4a2 2 0 01-2-2V6a2 2 0 012-2z",
    "M9 9h6v6H9z",
  ],
  cloud: "M18 10h-1.26A8 8 0 109 20h9a5 5 0 000-10z",
  layers: "M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5",
  rocket: [
    "M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 00-2.91-.09z",
    "M12 15l-3-3a22 22 0 012-3.95A12.88 12.88 0 0122 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 01-4 2z",
  ],
  code: "M16 18l6-6-6-6M8 6l-6 6 6 6",
  users: [
    "M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2",
    "M23 21v-2a4 4 0 00-3-3.87",
    "M16 3.13a4 4 0 010 7.75",
  ],
  globe: [
    "M2 12h20",
    "M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z",
  ],
  headset: [
    "M3 18v-6a9 9 0 0118 0v6",
    "M21 19a2 2 0 01-2 2h-1a2 2 0 01-2-2v-3a2 2 0 012-2h3z",
    "M3 19a2 2 0 002 2h1a2 2 0 002-2v-3a2 2 0 00-2-2H3z",
  ],
  mail: [
    "M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z",
    "M22 6l-10 7L2 6",
  ],
  phone:
    "M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 014.69 12 19.79 19.79 0 011.61 3.38 2 2 0 013.6 1.17h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L7.91 8.77a16 16 0 006.29 6.29l.96-.96a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z",
  map: [
    "M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z",
    "M12 10m-3 0a3 3 0 106 0 3 3 0 00-6 0",
  ],
  star: "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z",
  linkedin: [
    "M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6z",
    "M2 9h4v12H2z",
  ],
  github:
    "M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 00-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0020 4.77 5.07 5.07 0 0019.91 1S18.73.65 16 2.48a13.38 13.38 0 00-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 005 4.77a5.44 5.44 0 00-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 009 18.13V22",
  calendar: [
    "M3 9h18",
    "M8 2v4M16 2v4",
    "M3 4h18a1 1 0 011 1v16a1 1 0 01-1 1H3a1 1 0 01-1-1V5a1 1 0 011-1z",
  ],
  external: [
    "M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6",
    "M15 3h6v6",
    "M10 14L21 3",
  ],
  loader:
    "M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83",
  building: [
    "M6 22V4a2 2 0 012-2h8a2 2 0 012 2v18z",
    "M6 12H4a2 2 0 00-2 2v8h4",
    "M18 9h2a2 2 0 012 2v11h-4",
    "M10 6h4M10 10h4M10 14h4M10 18h4",
  ],
  briefcase: [
    "M20 7H4a2 2 0 00-2 2v10a2 2 0 002 2h16a2 2 0 002-2V9a2 2 0 00-2-2z",
    "M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2",
  ],
  mobile: [
    "M12 18h.01",
    "M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z",
  ],
  whatsapp:
    "M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z",
};

function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [vis, setVis] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setVis(true);
          obs.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: vis ? 1 : 0,
        transform: vis ? "translateY(0)" : "translateY(32px)",
        transition: `opacity .72s cubic-bezier(.22,1,.36,1) ${delay}ms, transform .72s cubic-bezier(.22,1,.36,1) ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

interface ToastProps {
  message: string;
  type: "success" | "error";
  onClose: () => void;
}
function Toast({ message, type, onClose }: ToastProps) {
  useEffect(() => {
    const t = setTimeout(onClose, 4500);
    return () => clearTimeout(t);
  }, [onClose]);
  return (
    <div
      className="toast-enter fixed bottom-24 right-6 z-[999] flex items-center gap-3 px-5 py-4 rounded-2xl shadow-2xl max-w-sm"
      style={{
        background: type === "success" ? "#0F172A" : "#7F1D1D",
        border: "1px solid rgba(255,255,255,0.1)",
        color: "#fff",
      }}
    >
      <div
        className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0"
        style={{ background: type === "success" ? "#10B981" : "#EF4444" }}
      >
        <Icon
          d={type === "success" ? ICONS.check : ICONS.close}
          size={13}
          strokeWidth={2.5}
        />
      </div>
      <span className="font-body text-sm leading-snug">{message}</span>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close notification"
        className="ml-2 opacity-50 hover:opacity-100 transition-opacity"
      >
        <Icon d={ICONS.close} size={16} />
      </button>
    </div>
  );
}

function WhatsAppBusinessWidget({
  phoneNumber = DEFAULT_WHATSAPP_NUMBER,
  defaultMessage = DEFAULT_WHATSAPP_MESSAGE,
}: {
  phoneNumber?: string;
  defaultMessage?: string;
}) {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  const cleanPhone = String(phoneNumber).replace(/\D/g, "");
  const href = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(defaultMessage)}`;

  return (
    <div
      role="region"
      aria-label="Connect on WhatsApp for business queries"
      className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-40 w-[300px] sm:w-[312px] max-w-[calc(100vw-2rem)] rounded-xl border border-slate-200 bg-white/95 p-3 shadow-xl backdrop-blur"
      style={{ boxShadow: "0 16px 40px rgba(15,23,42,.14)" }}
    >
      <div className="flex items-start justify-between gap-2">
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex flex-1 items-center gap-3 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          style={{ textDecoration: "none" }}
        >
          <span
            className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg"
            style={{ background: "rgba(37,211,102,0.14)", color: "#16A34A" }}
          >
            <Icon d={ICONS.whatsapp} size={20} strokeWidth={2} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1">
              <span className="truncate font-display text-sm font-semibold text-[#0F172A] group-hover:text-[#2563EB] transition-colors">
                Connect on WhatsApp
              </span>
              <span className="text-xs text-slate-400 group-hover:text-[#2563EB]">
                ↗
              </span>
            </div>
            <p className="truncate font-body text-xs text-[#64748B]">
              Chat for business &amp; SaaS queries
            </p>
          </div>
        </a>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss WhatsApp widget"
          className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
        >
          <Icon d={ICONS.close} size={14} />
        </button>
      </div>
    </div>
  );
}

function SectionHeader({
  tag,
  title,
  sub,
  center = true,
  dark = false,
}: {
  tag: string;
  title: ReactNode;
  sub?: string;
  center?: boolean;
  dark?: boolean;
}) {
  return (
    <div className={`mb-16 ${center ? "text-center" : ""}`}>
      <Reveal>
        <div className={`eyebrow mb-5 ${dark ? "eyebrow-dark" : ""}`}>{tag}</div>
        <h2
          className="font-display font-bold mb-5"
          style={{
            fontSize: "clamp(30px,3.8vw,50px)",
            letterSpacing: "-0.032em",
            lineHeight: 1.1,
            color: dark ? "#F1F5F9" : BRAND.dark,
          }}
        >
          {title}
        </h2>
        {sub && (
          <p
            className="font-body text-base leading-relaxed max-w-xl mx-auto"
            style={{ color: dark ? "#94A3B8" : "#64748B" }}
          >
            {sub}
          </p>
        )}
      </Reveal>
    </div>
  );
}

function Spinner() {
  return <Icon d={ICONS.loader} size={18} strokeWidth={2} />;
}

/* ═══════════════════════════════════════════════════════════
   § 3 – NAVBAR
═══════════════════════════════════════════════════════════ */
const NAV_LINKS = [
  "Home",
  "About",
  "Services",
  "Products",
  "Portfolio",
  "Industries",
  "Blog",
  "Contact",
];

function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 28);
    window.addEventListener("scroll", fn, { passive: true });
    fn();
    return () => window.removeEventListener("scroll", fn);
  }, []);

  const navStyle: CSSProperties = {
    background: scrolled ? "rgba(255,255,255,0.94)" : "transparent",
    backdropFilter: scrolled ? "blur(28px)" : "none",
    WebkitBackdropFilter: scrolled ? "blur(28px)" : "none",
    borderBottom: scrolled
      ? "1px solid rgba(15,23,42,0.08)"
      : "1px solid transparent",
    boxShadow: scrolled ? "0 1px 28px rgba(15,23,42,0.06)" : "none",
    transition: "all .3s ease",
  };

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50" style={navStyle}>
        <div className="max-w-[1320px] mx-auto px-5 lg:px-8 h-[66px] flex items-center justify-between gap-4">
          <a
            href="#home"
            className="flex items-center gap-2.5 flex-shrink-0"
            style={{ textDecoration: "none" }}
          >
            <div
              className="w-9 h-9 rounded-[10px] flex items-center justify-center"
              style={{ background: "linear-gradient(135deg,#2563EB,#06B6D4)" }}
            >
              <span className="font-display font-bold text-white text-[13px]">
                ZX
              </span>
            </div>
            <span
              className="font-display font-bold text-[#0F172A] text-xl"
              style={{ letterSpacing: "-0.03em" }}
            >
              ZNTRIX
            </span>
          </a>

          {/* Aligned to lg: so 1011px–1039px stays single-row */}
          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-0.5 xl:gap-1"
          >
            {NAV_LINKS.map((l) => (
              <a
                key={l}
                href={`#${l.toLowerCase()}`}
                className="font-body whitespace-nowrap px-2.5 xl:px-3.5 py-2 rounded-xl text-[13px] xl:text-[13.5px] font-medium text-[#334155] hover:text-[#2563EB] hover:bg-blue-50 transition-all"
                style={{ textDecoration: "none" }}
              >
                {l}
              </a>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-2.5 flex-shrink-0">
            <a
              href="#contact"
              className="btn btn-outline whitespace-nowrap px-4 xl:px-5 py-2.5 text-[13px] xl:text-[13.5px]"
            >
              Book a Call
            </a>
            <a
              href="#contact"
              className="btn btn-primary whitespace-nowrap px-4 xl:px-5 py-2.5 text-[13px] xl:text-[13.5px]"
            >
              Get Started <Icon d={ICONS.arrowR} size={15} />
            </a>
          </div>

          <button
            type="button"
            aria-expanded={open}
            aria-label="Toggle navigation menu"
            className="lg:hidden p-2 text-[#0F172A] hover:text-[#2563EB] transition-colors"
            onClick={() => setOpen(!open)}
          >
            <Icon d={open ? ICONS.close : ICONS.menu} size={22} />
          </button>
        </div>
      </header>

      {open && (
        <div
          className="fixed inset-0 z-40 pt-[66px]"
          style={{
            background: "rgba(255,255,255,0.98)",
            backdropFilter: "blur(32px)",
          }}
        >
          <div className="max-w-[1320px] mx-auto px-6 pt-6 flex flex-col gap-1">
            {NAV_LINKS.map((l) => (
              <a
                key={l}
                href={`#${l.toLowerCase()}`}
                onClick={() => setOpen(false)}
                className="font-body px-4 py-3.5 rounded-xl text-base font-medium text-[#334155] hover:bg-blue-50 hover:text-[#2563EB] transition-all"
                style={{ textDecoration: "none" }}
              >
                {l}
              </a>
            ))}
            <div className="flex gap-3 pt-4 mt-3 border-t border-gray-100">
              <a
                href="#contact"
                onClick={() => setOpen(false)}
                className="btn btn-outline flex-1 justify-center py-3 text-sm"
              >
                Book a Call
              </a>
              <a
                href="#contact"
                onClick={() => setOpen(false)}
                className="btn btn-primary flex-1 justify-center py-3 text-sm"
              >
                Get Started
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}


/* ═══════════════════════════════════════════════════════════
   § 4 – HERO
═══════════════════════════════════════════════════════════ */
function Hero() {
  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center overflow-hidden bg-hero"
      style={{ paddingTop: 96, paddingBottom: 104 }}
    >
      <div className="absolute inset-0 grid-overlay" />
      <div
        className="absolute anim-orb"
        style={{
          width: 560,
          height: 560,
          borderRadius: "50%",
          top: "0%",
          right: "-8%",
          background:
            "radial-gradient(circle,rgba(37,99,235,.1) 0%,transparent 70%)",
          filter: "blur(56px)",
        }}
      />
      <div
        className="absolute"
        style={{
          width: 420,
          height: 420,
          borderRadius: "50%",
          bottom: "5%",
          left: "-6%",
          background:
            "radial-gradient(circle,rgba(6,182,212,.08) 0%,transparent 70%)",
          filter: "blur(64px)",
          animation: "orbPulse 15s ease-in-out infinite 5s",
        }}
      />

      <div className="relative z-10 max-w-[1320px] mx-auto px-6 lg:px-10 w-full">
        <div className="grid lg:grid-cols-[1fr_1.1fr] gap-10 xl:gap-20 items-center">
          <div className="anim-fade-up min-w-0">
            <div className="eyebrow mb-8">
              <div
                className="w-1.5 h-1.5 rounded-full anim-dot"
                style={{ background: BRAND.blue }}
              />
              AI &amp; SaaS Studio · Accepting New Projects
            </div>
            <h1
              className="font-display font-bold text-[#0F172A] mb-6"
              style={{
                fontSize: "clamp(36px,4.8vw,70px)",
                lineHeight: 1.06,
                letterSpacing: "-0.04em",
              }}
            >
              Building the Future
              <br />
              with <span className="text-grad-anim">AI, SaaS &amp;</span>
              <br />
              Digital Innovation
            </h1>
            <p
              className="font-body text-[#475569] mb-10 max-w-[520px]"
              style={{ fontSize: "clamp(15px,1.4vw,18px)", lineHeight: 1.78 }}
            >
              We build intelligent software, scalable SaaS platforms, healthcare
              and education software, enterprise applications, cloud solutions,
              and AI-powered products tailored for growing businesses.
            </p>
            <div className="flex flex-wrap gap-4 mb-14">
              <a href="#contact" className="btn btn-primary px-8 py-4 text-[15px]">
                Get Started <Icon d={ICONS.arrowR} size={16} />
              </a>
              <a href="#contact" className="btn btn-outline px-8 py-4 text-[15px]">
                Book a Free Consultation
              </a>
            </div>
            <div
              className="flex flex-wrap gap-8 pt-7"
              style={{ borderTop: "1px solid rgba(15,23,42,.08)" }}
            >
              {[
                ["AI-First", "Approach"],
                ["Full-Stack", "Engineering"],
                ["Rapid MVP", "Delivery"],
                ["100%", "Custom Built"],
              ].map(([v, l]) => (
                <div key={l}>
                  <div
                    className="font-display font-bold text-[#0F172A] text-2xl tabular-nums"
                    style={{ letterSpacing: "-0.04em" }}
                  >
                    {v}
                  </div>
                  <div className="font-body text-[#64748B] text-xs mt-0.5">
                    {l}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="hidden lg:block anim-fade-up d-3 min-w-0">
            <HeroDashboard />
            
          </div>

          <div className="lg:hidden mt-10 space-y-3">
  <div className="grid grid-cols-2 gap-3">
    <div className="rounded-2xl border border-slate-200 bg-white/90 p-3.5 shadow-sm">
      <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
        Performance
      </div>
      <div className="mt-1.5 h-1.5 rounded-full bg-blue-600/80 w-4/5" />
      <p className="mt-2 text-xs text-slate-600 leading-snug">
        Fast, responsive builds
      </p>
    </div>
    <div className="rounded-2xl border border-slate-200 bg-white/90 p-3.5 shadow-sm">
      <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
        Architecture
      </div>
      <div className="mt-1.5 h-1.5 rounded-full bg-cyan-500/80 w-3/4" />
      <p className="mt-2 text-xs text-slate-600 leading-snug">
        Modular API &amp; SaaS core
      </p>
    </div>
  </div>

  <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
    <div className="font-display font-bold text-slate-900 text-lg leading-tight">
      Build. Launch. Improve.
    </div>
    <p className="text-xs text-slate-600 mt-1">
      Connected workflow for web apps, AI tools, and enterprise systems.
    </p>
    <div className="mt-3 grid grid-cols-3 gap-2 text-left">
      {[
        ["Web", "UI & systems"],
        ["AI & SaaS", "Workflows"],
        ["Cloud", "CI/CD ready"],
      ].map(([title, sub]) => (
        <div key={title} className="rounded-xl bg-slate-50 p-2.5 border border-slate-100">
          <div className="font-display font-semibold text-xs text-slate-900">{title}</div>
          <div className="text-[10px] text-slate-500 mt-0.5">{sub}</div>
        </div>
      ))}
    </div>
  </div>
</div>
          
        </div>
      </div>
      <div
        className="absolute bottom-0 inset-x-0 h-20 pointer-events-none"
        style={{ background: "linear-gradient(to bottom,transparent,#fff)" }}
      />
    </section>
  );
}

function HeroDashboard() {
  const [tab, setTab] = useState(0);
  const tabs = ["Architecture", "AI Pipeline", "Tech Stack"];
  const bars = [32, 50, 40, 65, 50, 78, 60, 88, 72, 94, 80, 100];

  const metricsByTab = [
    [
      ["Stack", "React + Node", "TypeScript"],
      ["Database", "SQL / NoSQL", "Indexed"],
      ["Deploy", "Cloud-Ready", "CI/CD"],
    ],
    [
      ["Models", "LLM + RAG", "API-First"],
      ["Latency", "Streaming", "Target"],
      ["Security", "RBAC + Auth", "Encrypted"],
    ],
    [
      ["Frontend", "Vite / Next", "Tailwind"],
      ["Backend", "REST / .NET", "Python"],
      ["Infra", "Docker / K8s", "AWS / Azure"],
    ],
  ];

  const activityByTab = [
    [
      { c: BRAND.blue, t: "Modular API gateway & auth blueprint ready", ts: "Demo" },
      { c: BRAND.cyan, t: "Multi-tenant SaaS schema configured", ts: "Demo" },
      { c: "#8B5CF6", t: "Automated testing & CI workflow attached", ts: "Demo" },
    ],
    [
      { c: BRAND.blue, t: "RAG document ingestion pipeline designed", ts: "Demo" },
      { c: BRAND.cyan, t: "Prompt guardrails & fallback routing", ts: "Demo" },
      { c: "#8B5CF6", t: "Evaluation harness & logging enabled", ts: "Demo" },
    ],
    [
      { c: BRAND.blue, t: "Containerized microservices layout", ts: "Demo" },
      { c: BRAND.cyan, t: "Health checks & structured telemetry", ts: "Demo" },
      { c: "#8B5CF6", t: "Zero-downtime deployment strategy", ts: "Demo" },
    ],
  ];

  return (
    <div className="relative">
      <div className="anim-float absolute -top-8 -left-10 z-20">
        <div
          className="glass rounded-2xl px-4 py-3 flex items-center gap-3"
          style={{ boxShadow: "0 8px 32px rgba(37,99,235,.15)" }}
        >
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center"
            style={{
              background: "linear-gradient(135deg,#2563EB,#06B6D4)",
              color: "#fff",
            }}
          >
            <Icon d={ICONS.spark} size={14} strokeWidth={2} />
          </div>
          <div>
            <div className="font-mono text-[9px] text-[#94A3B8] uppercase tracking-wider">
              Build Mode
            </div>
            <div className="font-display font-bold text-[#0F172A] text-sm">
              MVP to Scale
            </div>
          </div>
        </div>
      </div>

      <div
        className="anim-float-2 absolute -bottom-6 -right-8 z-20"
        style={{ animationDelay: "2s" }}
      >
        <div
          className="glass rounded-2xl px-4 py-3 flex items-center gap-2.5"
          style={{ boxShadow: "0 8px 32px rgba(6,182,212,.14)" }}
        >
          <div className="w-2 h-2 rounded-full" style={{ background: "#10B981" }} />
          <span className="font-body text-[#0F172A] text-sm font-semibold">
            Open for Q1–Q2 builds
          </span>
        </div>
      </div>

      <div
        className="glass rounded-[24px] overflow-hidden"
        style={{
          boxShadow:
            "0 32px 80px rgba(37,99,235,.14), 0 8px 32px rgba(15,23,42,.08)",
        }}
      >
        <div
          className="flex items-center justify-between px-6 py-4"
          style={{ borderBottom: "1px solid rgba(15,23,42,.06)" }}
        >
          <div className="flex gap-1.5">
            {["#FF5F57", "#FFBD2E", "#28C840"].map((c) => (
              <div
                key={c}
                className="w-3 h-3 rounded-full"
                style={{ background: c }}
              />
            ))}
          </div>
          <div
            className="flex gap-1 p-1 rounded-xl"
            style={{ background: "rgba(15,23,42,.04)" }}
          >
            {tabs.map((t, i) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(i)}
                className="font-mono text-[11px] px-3 py-1 rounded-lg transition-all"
                style={{
                  background: tab === i ? BRAND.blue : "transparent",
                  color: tab === i ? "#fff" : "#64748B",
                  fontWeight: tab === i ? 600 : 400,
                }}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            <div
              className="w-1.5 h-1.5 rounded-full anim-dot"
              style={{ background: BRAND.cyan }}
            />
            <span className="font-mono text-[10px] text-[#64748B]">DEMO</span>
          </div>
        </div>

        <div
          className="grid grid-cols-3 gap-3 px-6 py-4"
          style={{ borderBottom: "1px solid rgba(15,23,42,.06)" }}
        >
          {metricsByTab[tab].map(([l, v, d]) => (
            <div
              key={l}
              className="px-3 py-2.5 rounded-xl"
              style={{ background: "rgba(37,99,235,.035)" }}
            >
              <div className="font-mono text-[9px] uppercase tracking-widest text-[#94A3B8] mb-1">
                {l}
              </div>
              <div
                className="font-display font-bold text-[#0F172A] text-sm leading-snug"
                style={{ letterSpacing: "-0.02em" }}
              >
                {v}
              </div>
              <div className="font-mono text-[10px] mt-1 text-blue-600">
                {d}
              </div>
            </div>
          ))}
        </div>

        <div className="px-6 pt-4 pb-2">
          <div className="flex items-center justify-between mb-2">
            <span className="font-mono text-[9px] uppercase tracking-widest text-[#94A3B8]">
              Sample Delivery Velocity (Sprint Preview)
            </span>
          </div>
          <div className="flex items-end gap-1.5" style={{ height: 68 }}>
            {bars.map((h, i) => (
              <div
                key={i}
                className="flex-1 rounded-t-sm anim-bar-grow"
                style={{
                  height: `${h}%`,
                  background:
                    i === bars.length - 1
                      ? `linear-gradient(180deg,${BRAND.blue},${BRAND.cyan})`
                      : `rgba(37,99,235,${0.12 + i * 0.05})`,
                  borderRadius: "4px 4px 0 0",
                  animationDelay: `${i * 50}ms`,
                }}
              />
            ))}
          </div>
          <div className="flex justify-between mt-2">
            {["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8", "W9", "W10", "W11", "W12"].map(
              (m, i) => (
                <span
                  key={`${m}-${i}`}
                  className="font-mono text-[8px] text-[#CBD5E1]"
                >
                  {m}
                </span>
              )
            )}
          </div>
        </div>

        <div className="px-6 pb-5 pt-3 space-y-2">
          {activityByTab[tab].map((a) => (
            <div
              key={a.t}
              className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl"
              style={{ background: "rgba(15,23,42,.02)" }}
            >
              <div
                className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                style={{ background: a.c }}
              />
              <span className="font-body text-[11px] text-[#374151] flex-1 truncate">
                {a.t}
              </span>
              <span className="font-mono text-[10px] text-[#94A3B8]">
                {a.ts}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}





/* ═══════════════════════════════════════════════════════════
   § 5 – SERVICES
═══════════════════════════════════════════════════════════ */
const SERVICES = [
  { icon: ICONS.spark, title: "AI Solutions", accent: "#2563EB", desc: "Custom LLM integrations, ML pipelines, and intelligent automation built for enterprise scale." },
  { icon: ICONS.layers, title: "SaaS Development", accent: "#7C3AED", desc: "Multi-tenant SaaS platforms with subscription billing, analytics, and API-first design." },
  { icon: ICONS.globe, title: "Custom Web Apps", accent: "#0284C7", desc: "High-performance apps built with React, Next.js, and modern frameworks." },
  { icon: ICONS.mobile, title: "Mobile Development", accent: "#059669", desc: "Native iOS & Android and cross-platform apps with React Native and Flutter." },
  { icon: ICONS.cloud, title: "Cloud & DevOps", accent: "#DC2626", desc: "AWS and Azure infrastructure, Kubernetes orchestration, CI/CD pipelines." },
  { icon: ICONS.building, title: "Enterprise Software", accent: "#D97706", desc: "ERP, CRM, and HRMS solutions integrating seamlessly with existing ecosystems." },
  { icon: ICONS.code, title: "API Development", accent: "#06B6D4", desc: "REST and GraphQL APIs with versioning, auth, rate limiting, and full docs." },
  { icon: ICONS.cpu, title: "UI/UX Design", accent: "#EC4899", desc: "User research, wireframing, and pixel-perfect interfaces that convert." },
  { icon: ICONS.headset, title: "Software Consulting", accent: "#8B5CF6", desc: "Architecture review, tech selection, team augmentation, and roadmap planning." },
  { icon: ICONS.briefcase, title: "Maintenance & Support", accent: "#16A34A", desc: "24/7 monitoring, security patches, performance tuning, and SLA-backed support." },
];

function Services() {
  return (
    <section id="services" className="py-28 bg-subtle relative">
      <div className="absolute inset-0 dots-overlay opacity-50" />
      <div className="max-w-[1320px] mx-auto px-6 lg:px-10 relative">
        <SectionHeader
          tag="Services"
          title={
            <>
              Everything you need to
              <br />
              <span className="text-grad">build &amp; scale</span>
            </>
          }
          sub="From strategy to execution — we cover the full spectrum of modern software development."
        />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {SERVICES.map((s, i) => (
            <Reveal key={s.title} delay={i * 45}>
              <ServiceCard s={s} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function ServiceCard({ s }: { s: (typeof SERVICES)[0] }) {
  const [hov, setHov] = useState(false);
  return (
    <div
      className="glass card-lift rounded-[20px] p-5 flex flex-col gap-4 cursor-pointer h-full"
      style={{ borderColor: hov ? `${s.accent}28` : undefined }}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
    >
      <div
        className="w-10 h-10 rounded-[12px] flex items-center justify-center transition-all duration-200"
        style={{
          color: s.accent,
          background: hov ? `${s.accent}18` : `${s.accent}10`,
          border: `1px solid ${s.accent}22`,
        }}
      >
        <Icon d={s.icon} size={20} />
      </div>
      <div className="flex-1">
        <h3 className="font-display font-semibold text-[#0F172A] text-[13.5px] mb-1.5 leading-snug">
          {s.title}
        </h3>
        <p className="font-body text-[#64748B] text-[12px] leading-relaxed">
          {s.desc}
        </p>
      </div>
      <div
        className="flex items-center gap-1 text-[12px] font-medium transition-colors duration-200"
        style={{ color: hov ? s.accent : "#94A3B8" }}
      >
        Learn more <Icon d={ICONS.chevronR} size={13} />
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   § 6 – PRODUCTS
═══════════════════════════════════════════════════════════ */
const PRODUCTS = [
  { icon: ICONS.users, name: "ZNTRIX CRM", tag: "Customer Relations", accent: "#2563EB", desc: "AI-driven lead scoring, pipeline management, and automated follow-ups." },
  { icon: ICONS.briefcase, name: "ZNTRIX HRMS", tag: "Human Resources", accent: "#7C3AED", desc: "End-to-end HR — recruitment, onboarding, payroll, leave, and reviews." },
  { icon: ICONS.layers, name: "ZNTRIX ERP", tag: "Enterprise Resource", accent: "#059669", desc: "Unified ERP covering finance, inventory, procurement, and operations." },
  { icon: ICONS.headset, name: "ZNTRIX Helpdesk", tag: "Customer Support", accent: "#DC2626", desc: "Omni-channel support with AI-suggested resolutions and SLA tracking." },
  { icon: ICONS.globe, name: "ZNTRIX POS", tag: "Point of Sale", accent: "#D97706", desc: "Fast, offline-capable POS with inventory sync and loyalty programs." },
  { icon: ICONS.cpu, name: "ZNTRIX AI Assistant", tag: "AI / LLMs", accent: "#06B6D4", desc: "Enterprise LLM assistant for queries, knowledge base, and task automation." },
  { icon: ICONS.code, name: "ZNTRIX Analytics", tag: "Business Intelligence", accent: "#8B5CF6", desc: "Custom dashboards, predictive insights, and export to any format." },
];

function Products() {
  const [active, setActive] = useState(0);
  const p = PRODUCTS[active];

  return (
    <section id="products" className="py-28 bg-white relative overflow-hidden">
      <div className="absolute top-0 inset-x-0 divider-glow" />
      <div className="max-w-[1320px] mx-auto px-6 lg:px-10">
        <SectionHeader
          tag="Products"
          title={
            <>
              Our enterprise
              <br />
              <span className="text-grad">SaaS suite</span>
            </>
          }
          sub="Integrated products built in-house — each solving a real business problem at scale."
        />

        <Reveal>
          <div className="flex flex-wrap justify-center gap-2 mb-12">
            {PRODUCTS.map((prod, i) => (
              <button
                key={prod.name}
                type="button"
                onClick={() => setActive(i)}
                className="font-body text-[13px] font-medium px-4 py-2 rounded-xl transition-all duration-200"
                style={{
                  background:
                    active === i ? `${prod.accent}10` : "rgba(15,23,42,.04)",
                  color: active === i ? prod.accent : "#64748B",
                  border:
                    active === i
                      ? `1px solid ${prod.accent}25`
                      : "1px solid transparent",
                }}
              >
                {prod.name.replace("ZNTRIX ", "")}
              </button>
            ))}
          </div>
        </Reveal>

        <div className="grid lg:grid-cols-2 gap-6">
          <Reveal>
            <div
              className="rounded-[24px] p-8 flex flex-col justify-between min-h-[320px] relative overflow-hidden"
              style={{
                background: `linear-gradient(135deg,${p.accent}12 0%,${p.accent}06 100%)`,
                border: `1px solid ${p.accent}22`,
                boxShadow: `0 16px 64px ${p.accent}14`,
              }}
            >
              <div
                className="absolute top-0 right-0 w-48 h-48 rounded-full"
                style={{
                  background: `radial-gradient(circle,${p.accent}18 0%,transparent 70%)`,
                  filter: "blur(24px)",
                  transform: "translate(24px,-24px)",
                }}
              />
              <div>
                <span
                  className="font-mono text-[10px] uppercase tracking-widest font-semibold"
                  style={{ color: p.accent }}
                >
                  {p.tag}
                </span>
                <h3
                  className="font-display font-bold text-[#0F172A] text-2xl mt-2 mb-3"
                  style={{ letterSpacing: "-0.03em" }}
                >
                  {p.name}
                </h3>
                <p className="font-body text-[#475569] text-sm leading-relaxed max-w-sm">
                  {p.desc}
                </p>
              </div>
              <div className="mt-8 flex items-center gap-4">
                <a href="#contact" className="btn btn-primary text-sm px-6 py-2.5">
                  Learn More <Icon d={ICONS.arrowR} size={15} />
                </a>
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center"
                  style={{
                    background: `${p.accent}14`,
                    border: `1px solid ${p.accent}22`,
                    color: p.accent,
                  }}
                >
                  <Icon d={p.icon} size={22} />
                </div>
              </div>
            </div>
          </Reveal>

          <div className="grid sm:grid-cols-2 gap-4">
            {PRODUCTS.filter((_, i) => i !== active)
              .slice(0, 4)
              .map((prod, i) => (
                <Reveal key={prod.name} delay={i * 60}>
                  <div
                    onClick={() => setActive(PRODUCTS.indexOf(prod))}
                    className="rounded-[18px] p-5 cursor-pointer transition-all duration-200 group"
                    style={{
                      background: "rgba(248,250,255,.8)",
                      border: "1px solid rgba(15,23,42,.07)",
                    }}
                    onMouseEnter={(e) => {
                      const t = e.currentTarget as HTMLDivElement;
                      t.style.background = `${prod.accent}07`;
                      t.style.borderColor = `${prod.accent}25`;
                      t.style.transform = "translateY(-2px)";
                    }}
                    onMouseLeave={(e) => {
                      const t = e.currentTarget as HTMLDivElement;
                      t.style.background = "rgba(248,250,255,.8)";
                      t.style.borderColor = "rgba(15,23,42,.07)";
                      t.style.transform = "none";
                    }}
                  >
                    <div
                      className="w-9 h-9 rounded-[10px] flex items-center justify-center mb-3"
                      style={{
                        color: prod.accent,
                        background: `${prod.accent}12`,
                        border: `1px solid ${prod.accent}18`,
                      }}
                    >
                      <Icon d={prod.icon} size={18} />
                    </div>
                    <div
                      className="font-mono text-[9px] uppercase tracking-widest font-medium mb-0.5"
                      style={{ color: prod.accent }}
                    >
                      {prod.tag}
                    </div>
                    <div className="font-display font-semibold text-[#0F172A] text-sm">
                      {prod.name}
                    </div>
                    <div className="font-body text-[#64748B] text-[11px] leading-relaxed mt-1.5">
                      {prod.desc}
                    </div>
                  </div>
                </Reveal>
              ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════
   § 7 – INDUSTRIES
═══════════════════════════════════════════════════════════ */
const INDUSTRIES = [
  { e: "🏥", name: "Healthcare", desc: "HIPAA-compliant EMR integrations, AI diagnostics, and telehealth platforms." },
  { e: "🎓", name: "Education", desc: "LMS, student analytics, virtual classrooms, and AI tutoring." },
  { e: "🏦", name: "Finance", desc: "Fintech apps, trading dashboards, risk modeling, and fraud detection AI." },
  { e: "🏭", name: "Manufacturing", desc: "IoT integration, supply chain optimization, MES, and quality control AI." },
  { e: "🛍️", name: "Retail & E-commerce", desc: "Omnichannel platforms, POS, recommendation engines, and inventory AI." },
  { e: "🚚", name: "Logistics", desc: "Fleet management, route optimization, and last-mile delivery tracking." },
  { e: "📡", name: "Telecom", desc: "BSS/OSS systems, billing platforms, and predictive network analytics." },
  { e: "🏢", name: "Real Estate", desc: "Property management, virtual tours, CRM integrations, and valuation AI." },
];

function Industries() {
  return (
    <section id="industries" className="py-28 bg-subtle">
      <div className="max-w-[1320px] mx-auto px-6 lg:px-10">
        <SectionHeader
          tag="Industries"
          title={
            <>
              Serving across
              <br />
              <span className="text-grad">every major vertical</span>
            </>
          }
          sub="Deep domain expertise across 8+ industries — we speak your language."
        />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {INDUSTRIES.map((ind, i) => (
            <Reveal key={ind.name} delay={i * 50}>
              <div className="glass card-lift rounded-[20px] p-6 cursor-default">
                <div className="text-3xl mb-4 select-none">{ind.e}</div>
                <h3 className="font-display font-semibold text-[#0F172A] text-[15px] mb-2">
                  {ind.name}
                </h3>
                <p className="font-body text-[#64748B] text-[12.5px] leading-relaxed">
                  {ind.desc}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════
   § 8 – WHY ZNTRIX
═══════════════════════════════════════════════════════════ */
const REASONS = [
  { icon: ICONS.cpu, title: "AI-first approach", desc: "Intelligence baked into every product — not added afterward." },
  { icon: ICONS.layers, title: "Scalable architecture", desc: "Designed to handle 10×, 100×, 1000× your current load from day one." },
  { icon: ICONS.shield, title: "Secure applications", desc: "OWASP compliance, penetration testing, and SOC2-ready practices." },
  { icon: ICONS.cloud, title: "Cloud-native solutions", desc: "Containerized and optimized for AWS, Azure, or GCP." },
  { icon: ICONS.rocket, title: "Fast delivery", desc: "Agile sprints, clear milestones, and transparent communication." },
  { icon: ICONS.code, title: "Modern technology stack", desc: "React, Node.js, .NET, Python, Kubernetes, LLMs — best tool for the job." },
  { icon: ICONS.headset, title: "Dedicated support", desc: "24/7 monitoring, dedicated Slack channel, SLA-backed incident response." },
  { icon: ICONS.globe, title: "Enterprise-grade quality", desc: "Code review, automated testing, and rigorous QA before every release." },
];

function WhyZntrix() {
  return (
    <section id="about" className="py-28 bg-white">
      <div className="max-w-[1320px] mx-auto px-6 lg:px-10">
        <div className="grid lg:grid-cols-[1fr_1.1fr] gap-20 items-start">
          <div>
            <SectionHeader
              tag="Why ZNTRIX"
              title={
                <>
                  The ZNTRIX
                  <br />
                  <span className="text-grad">advantage</span>
                </>
              }
              sub="We're not just a vendor — we're your long-term technology partner."
              center={false}
            />
            <div className="space-y-1.5">
              {REASONS.map((r, i) => (
                <Reveal key={r.title} delay={i * 40}>
                  <ReasonRow r={r} />
                </Reveal>
              ))}
            </div>
          </div>
          <Reveal delay={150}>
            <div className="sticky top-28 hidden lg:block">
              <div
                className="relative rounded-[28px] overflow-hidden"
                style={{
                  boxShadow:
                    "0 40px 100px rgba(37,99,235,.13), 0 12px 40px rgba(15,23,42,.08)",
                }}
              >
                <img
                  src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=680&h=760&fit=crop&auto=format"
                  alt="ZNTRIX engineering team"
                  width={680}
                  height={540}
                  className="w-full object-cover"
                  style={{ height: 540, background: "#DBEAFE", display: "block" }}
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(160deg,transparent 40%,rgba(15,23,42,.7) 100%)",
                  }}
                />
               <div className="absolute top-6 right-6">
                  <div className="glass rounded-2xl px-5 py-3.5">
                    <div className="font-mono text-[9px] uppercase tracking-widest text-[#64748B] mb-1">
                      Engineering Focus
                    </div>
                    <div className="flex items-end gap-2">
                      <span
                        className="font-display font-bold text-[#0F172A] text-2xl"
                        style={{ letterSpacing: "-0.04em" }}
                      >
                        Clean Code
                      </span>
                      <span className="font-mono text-[10px] text-emerald-600 mb-1">
                        ✓ Modular
                      </span>
                    </div>
                  </div>
                </div>
                <div className="absolute bottom-6 left-6 right-6">
                  <div className="glass rounded-2xl p-4">
                    <div className="font-display font-semibold text-[#0F172A] text-sm mb-2">
                      AI-powered development
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {["GPT-4o", "Claude 3.5", "Gemini", "LLaMA 3", "Mistral"].map(
                        (m) => (
                          <span
                            key={m}
                            className="font-mono text-[10px] px-2.5 py-1 rounded-full"
                            style={{
                              background: "rgba(37,99,235,.08)",
                              color: BRAND.blue,
                              border: "1px solid rgba(37,99,235,.14)",
                            }}
                          >
                            {m}
                          </span>
                        )
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function ReasonRow({ r }: { r: (typeof REASONS)[0] }) {
  const [hov, setHov] = useState(false);
  return (
    <div
      className="flex gap-4 p-4 rounded-[14px] cursor-default transition-all duration-200"
      style={{ background: hov ? "rgba(37,99,235,.04)" : "transparent" }}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
    >
      <div
        className="w-9 h-9 rounded-[10px] flex items-center justify-center flex-shrink-0 transition-all duration-200"
        style={{
          color: BRAND.blue,
          background: hov ? "rgba(37,99,235,.12)" : "rgba(37,99,235,.07)",
        }}
      >
        <Icon d={r.icon} size={18} />
      </div>
      <div>
        <div className="font-display font-semibold text-[#0F172A] text-sm mb-0.5">
          {r.title}
        </div>
        <div className="font-body text-[#64748B] text-[12.5px] leading-relaxed">
          {r.desc}
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   § 9 – TECH STACK  (marquee)
═══════════════════════════════════════════════════════════ */
const TECH = [
  "React", "Next.js", "TypeScript", "Node.js", ".NET", "Java", "Python", "Go",
  "MongoDB", "PostgreSQL", "MySQL", "Redis", "Elasticsearch", "Docker",
  "Kubernetes", "Terraform", "AWS", "Azure", "GCP", "REST APIs", "GraphQL",
  "AI / LLMs", "Kafka", "RabbitMQ",
];

function TechStack() {
  const row1 = [...TECH, ...TECH];
  const row2 = [
    ...TECH.slice(12),
    ...TECH.slice(0, 12),
    ...TECH.slice(12),
    ...TECH.slice(0, 12),
  ];
  return (
    <section className="py-24 bg-dark-section relative overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 60% 60% at 30% 50%,rgba(37,99,235,.1) 0%,transparent 60%),radial-gradient(ellipse 40% 50% at 80% 30%,rgba(6,182,212,.07) 0%,transparent 60%)",
        }}
      />
      <div className="max-w-[1320px] mx-auto px-6 lg:px-10 relative">
        <SectionHeader
          tag="Technology Stack"
          title={
            <>
              Built with the
              <br />
              <span className="text-grad">best tools</span>
            </>
          }
          sub="We select the right technology for every problem — battle-tested and production-ready."
          dark
        />
      </div>
      <div className="marquee-wrap mb-3">
        <div className="marquee-track anim-marquee-l">
          {row1.map((t, i) => (
            <TechBadge key={`a${i}`} t={t} variant="light" />
          ))}
        </div>
      </div>
      <div className="marquee-wrap">
        <div className="marquee-track anim-marquee-r">
          {row2.map((t, i) => (
            <TechBadge key={`b${i}`} t={t} variant="blue" />
          ))}
        </div>
      </div>
      <div
        className="absolute inset-y-0 left-0 w-28 pointer-events-none z-10"
        style={{ background: "linear-gradient(to right,#060D1F,transparent)" }}
      />
      <div
        className="absolute inset-y-0 right-0 w-28 pointer-events-none z-10"
        style={{ background: "linear-gradient(to left,#060D1F,transparent)" }}
      />
    </section>
  );
}
function TechBadge({ t, variant }: { t: string; variant: "light" | "blue" }) {
  return (
    <div
      className="flex-shrink-0 mx-2 px-5 py-2.5 rounded-xl font-mono text-sm"
      style={
        variant === "light"
          ? {
              background: "rgba(255,255,255,.05)",
              border: "1px solid rgba(255,255,255,.08)",
              color: "#CBD5E1",
              whiteSpace: "nowrap",
            }
          : {
              background: "rgba(37,99,235,.1)",
              border: "1px solid rgba(37,99,235,.18)",
              color: "#93C5FD",
              whiteSpace: "nowrap",
            }
      }
    >
      {t}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   § 10 – STATISTICS
═══════════════════════════════════════════════════════════ */
function Statistics() {
  const [stats, setStats] = useState<Stat[]>([]);

  useEffect(() => {
    fetchStats().then((res) => {
      if (res.success) setStats(res.data);
    });
  }, []);

const fallback: Stat[] = [
    { label: "Engineering First", value: "AI-First", sub: "Built into every workflow" },
    { label: "Modern Stack", value: "100%", sub: "React, Node, Python & Cloud" },
    { label: "Delivery Model", value: "Agile", sub: "Weekly sprint demos" },
    { label: "Direct Access", value: "24h", sub: "Founder-led communication" },
  ];

  const display = stats.length ? stats : fallback;

  return (
    <section className="py-24 bg-blue-section relative overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 50% 80% at 50% 50%,rgba(255,255,255,.04) 0%,transparent 70%)",
        }}
      />
      <div className="max-w-[1320px] mx-auto px-6 lg:px-10 relative">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {display.map((s, i) => (
            <Reveal key={s.label} delay={i * 80}>
              <div
                className="text-center p-8 rounded-[20px]"
                style={{
                  background: "rgba(255,255,255,.07)",
                  border: "1px solid rgba(255,255,255,.12)",
                  backdropFilter: "blur(8px)",
                }}
              >
                <div
                  className="font-display font-bold text-white mb-2"
                  style={{
                    fontSize: "clamp(38px,5vw,64px)",
                    letterSpacing: "-0.05em",
                    lineHeight: 1,
                  }}
                >
                  {s.value}
                </div>
                <div className="font-display font-semibold text-blue-100 text-base mb-1">
                  {s.label}
                </div>
                <div className="font-body text-blue-200 text-sm">{s.sub}</div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function TestimonialCard({ t }: { t: Testimonial }) {
  const feat = !!t.featured;
  return (
    <div
      className="rounded-[24px] p-8 flex flex-col gap-6 h-full"
      style={{
        background: feat
          ? "linear-gradient(145deg,#2563EB 0%,#1D4ED8 60%,#0284c7 100%)"
          : "rgba(248,250,255,.9)",
        border: feat ? "none" : "1px solid rgba(15,23,42,.07)",
        boxShadow: feat
          ? "0 32px 72px rgba(37,99,235,.32),0 8px 24px rgba(15,23,42,.08)"
          : "0 2px 16px rgba(15,23,42,.04)",
      }}
    >
      <div className="flex gap-1">
        {Array.from({ length: t.rating }).map((_, i) => (
          <span key={i} style={{ color: feat ? "#FCD34D" : "#F59E0B" }}>
            <Icon d={ICONS.star} size={13} strokeWidth={0} />
          </span>
        ))}
      </div>
      <div
        className="font-display text-5xl leading-none font-bold"
        style={{
          color: feat ? "rgba(255,255,255,.18)" : "rgba(37,99,235,.1)",
          lineHeight: 1,
          marginBottom: -12,
        }}
      >
        "
      </div>
      <blockquote
        className="font-body text-[14px] leading-[1.8] flex-1"
        style={{ color: feat ? "rgba(255,255,255,.88)" : "#374151" }}
      >
        {t.quote}
      </blockquote>
      <div
        className="flex items-center gap-3 pt-4"
        style={{
          borderTop: feat
            ? "1px solid rgba(255,255,255,.16)"
            : "1px solid rgba(15,23,42,.07)",
        }}
      >
        <img
          src={t.avatarUrl}
          alt={t.authorName}
          width={40}
          height={40}
          className="w-10 h-10 rounded-full object-cover flex-shrink-0"
          style={{ background: "#DBEAFE" }}
        />
        <div>
          <div
            className="font-display font-bold text-sm"
            style={{ color: feat ? "#fff" : "#0F172A" }}
          >
            {t.authorName}
          </div>
          <div
            className="font-body text-[11.5px]"
            style={{ color: feat ? "rgba(255,255,255,.6)" : "#94A3B8" }}
          >
            {t.authorRole} · {t.authorCompany}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   § 12 – PORTFOLIO
═══════════════════════════════════════════════════════════ */
function Portfolio() {
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPortfolioItems().then((res) => {
      if (res.success) setItems(res.data);
      setLoading(false);
    });
  }, []);

  return (
    <section id="portfolio" className="py-28 bg-subtle">
      <div className="max-w-[1320px] mx-auto px-6 lg:px-10">
        <SectionHeader
          tag="Portfolio"
          title={
            <>
              Work we're
              <br />
              <span className="text-grad">proud of</span>
            </>
          }
          sub="Real results for real clients — case studies from our recent engagements."
        />
        {loading ? (
          <div className="flex justify-center py-20 text-[#94A3B8]">
            <Spinner />
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {items.map((item, i) => (
              <Reveal key={item.id} delay={i * 80}>
                <PortfolioCard item={item} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function PortfolioCard({ item }: { item: PortfolioItem }) {
  const [hov, setHov] = useState(false);
  return (
    <div
      className="rounded-[22px] overflow-hidden glass card-lift cursor-pointer"
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
    >
      <div className="relative overflow-hidden" style={{ height: 220 }}>
        <img
          src={item.coverImageUrl}
          alt={item.title}
          width={640}
          height={220}
          className="w-full h-full object-cover transition-transform duration-500"
          style={{
            transform: hov ? "scale(1.04)" : "scale(1)",
            background: "#DBEAFE",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg,transparent 40%,rgba(15,23,42,.7) 100%)",
          }}
        />
        <span
          className="absolute top-4 left-4 font-mono text-[10px] px-3 py-1.5 rounded-full"
          style={{
            background: "rgba(37,99,235,.85)",
            color: "#fff",
            backdropFilter: "blur(8px)",
          }}
        >
          {item.industry}
        </span>
      </div>
      <div className="p-6">
        <div className="font-body text-[#64748B] text-xs mb-1">
          {item.clientName}
        </div>
        <h3
          className="font-display font-bold text-[#0F172A] text-lg mb-2"
          style={{ letterSpacing: "-0.025em" }}
        >
          {item.title}
        </h3>
        <p className="font-body text-[#64748B] text-sm leading-relaxed mb-4">
          {item.shortDescription}
        </p>
        <div className="flex flex-wrap gap-1.5 mb-4">
          {item.technologies.map((tech) => (
            <span
              key={tech}
              className="font-mono text-[10px] px-2.5 py-1 rounded-full"
              style={{
                background: "rgba(37,99,235,.07)",
                color: BRAND.blue,
                border: "1px solid rgba(37,99,235,.12)",
              }}
            >
              {tech}
            </span>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {item.outcomes.map((o) => (
            <div
              key={o}
              className="flex items-center gap-1 text-[11px] font-medium text-emerald-600"
            >
              <Icon d={ICONS.check} size={12} strokeWidth={2.5} /> {o}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   § 13 – BLOG
═══════════════════════════════════════════════════════════ */
function Blog() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBlogPosts(1, 3).then((res) => {
      if (res.success) setPosts(res.data.slice(0, 3));
      setLoading(false);
    });
  }, []);

  return (
    <section id="blog" className="py-28 bg-white">
      <div className="max-w-[1320px] mx-auto px-6 lg:px-10">
        <SectionHeader
          tag="Blog"
          title={
            <>
              Insights &amp;
              <br />
              <span className="text-grad">engineering deep dives</span>
            </>
          }
          sub="From our team to yours — articles on AI, SaaS, cloud, and software craft."
        />
        {loading ? (
          <div className="flex justify-center py-20 text-[#94A3B8]">
            <Spinner />
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            {posts.map((p, i) => (
              <Reveal key={p.id} delay={i * 70}>
                <BlogCard p={p} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function BlogCard({ p }: { p: BlogPost }) {
  const [hov, setHov] = useState(false);
  const date = new Date(p.publishedAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  return (
    <article
      className="rounded-[20px] overflow-hidden glass card-lift cursor-pointer"
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
    >
      <div className="relative overflow-hidden" style={{ height: 180 }}>
        <img
          src={p.coverImageUrl}
          alt={p.title}
          width={480}
          height={180}
          className="w-full h-full object-cover transition-transform duration-500"
          style={{
            transform: hov ? "scale(1.05)" : "scale(1)",
            background: "#DBEAFE",
          }}
        />
        <span
          className="absolute top-4 left-4 font-mono text-[10px] px-3 py-1 rounded-full"
          style={{
            background: "rgba(37,99,235,.85)",
            color: "#fff",
            backdropFilter: "blur(8px)",
          }}
        >
          {p.category}
        </span>
      </div>
      <div className="p-6">
        <div className="flex items-center gap-3 mb-3">
          <div className="font-body text-[#94A3B8] text-[11px] flex items-center gap-1">
            <Icon d={ICONS.calendar} size={11} /> {date}
          </div>
          <div className="font-mono text-[#94A3B8] text-[10px]">
            {p.readTimeMinutes} min read
          </div>
        </div>
        <h3
          className="font-display font-bold text-[#0F172A] text-base mb-2 leading-snug"
          style={{ letterSpacing: "-0.02em" }}
        >
          {p.title}
        </h3>
        <p className="font-body text-[#64748B] text-[12.5px] leading-relaxed mb-4">
          {p.excerpt}
        </p>
        <div
          className="flex items-center gap-1 text-[12px] font-semibold transition-colors duration-200"
          style={{
            color: hov ? BRAND.blue : "#94A3B8",
            fontFamily: "'Plus Jakarta Sans', sans-serif",
          }}
        >
          Read article <Icon d={ICONS.arrowR} size={13} />
        </div>
      </div>
    </article>
  );
}



function JobCard({ job }: { job: JobListing }) {
  const date = new Date(job.postedAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
  return (
    <div className="glass card-lift rounded-[18px] p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span
              className="font-mono text-[10px] px-2.5 py-1 rounded-full"
              style={{
                background: "rgba(37,99,235,.08)",
                color: BRAND.blue,
                border: "1px solid rgba(37,99,235,.14)",
              }}
            >
              {job.department}
            </span>
            <span
              className="font-mono text-[10px] px-2.5 py-1 rounded-full"
              style={{
                background: "rgba(16,185,129,.08)",
                color: "#059669",
                border: "1px solid rgba(16,185,129,.18)",
              }}
            >
              {job.type}
            </span>
          </div>
          <h3 className="font-display font-bold text-[#0F172A] text-base mb-1">
            {job.title}
          </h3>
          <div className="flex flex-wrap gap-4 mt-2">
            <span className="font-body text-[#64748B] text-[12px] flex items-center gap-1">
              <Icon d={ICONS.map} size={11} />
              {job.location}
            </span>
            <span className="font-body text-[#64748B] text-[12px] flex items-center gap-1">
              <Icon d={ICONS.briefcase} size={11} />
              {job.experience}
            </span>
            <span className="font-body text-[#94A3B8] text-[11px] flex items-center gap-1">
              <Icon d={ICONS.calendar} size={11} />
              Posted {date}
            </span>
          </div>
        </div>
        <a
          href={job.applyUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-primary px-5 py-2.5 text-sm flex-shrink-0"
        >
          Apply <Icon d={ICONS.external} size={13} />
        </a>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   § 15 – CONTACT FORM
═══════════════════════════════════════════════════════════ */
type FormState = ContactFormData & { inquiryType?: string };
type FormErrors = Partial<Record<keyof FormState, string>>;

const INITIAL_FORM: FormState = {
  fullName: "",
  email: "",
  phone: "",
  company: "",
  subject: "",
  message: "",
  formType: "contact",
  inquiryType: "Send a message",
};

function ContactForm({ onSuccess }: { onSuccess?: () => void }) {
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const validate = (): boolean => {
    const e: FormErrors = {};
    if (!form.fullName.trim()) e.fullName = "Full name is required.";
    if (!form.email.trim()) e.email = "Email address is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      e.email = "Please enter a valid email.";
    if (!form.subject.trim()) e.subject = "Subject is required.";
    if (!form.message.trim()) e.message = "Message is required.";
    else if (form.message.trim().length < 20)
      e.message = "Message must be at least 20 characters.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleChange = useCallback(
    (
      e: ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >
    ) => {
      const { name, value } = e.target;
      if (name === "formType") {
        const nextType = value as "contact" | "consultation";
        setForm((prev) => ({
          ...prev,
          formType: nextType,
          inquiryType:
            nextType === "consultation"
              ? "Book a free consultation"
              : "Send a message",
        }));
        return;
      }
      setForm((prev) => ({ ...prev, [name]: value }));
      setErrors((prev) =>
        prev[name as keyof FormErrors] ? { ...prev, [name]: undefined } : prev
      );
    },
    []
  );

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const payload: ContactFormData & { inquiryType?: string } = {
        ...form,
        inquiryType:
          form.formType === "consultation"
            ? "Book a free consultation"
            : "Send a message",
      };
      const res = await submitContactForm(payload as ContactFormData);
      if (res.success) {
        setSubmitted(true);
        setForm(INITIAL_FORM);
        onSuccess?.();
      } else {
        setErrors({
          message: res.message ?? "Something went wrong. Please try again.",
        });
      }
    } catch {
      setErrors({
        message: "Network error — please check your connection.",
      });
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="text-center py-12">
        <div
          className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4"
          style={{ background: "rgba(16,185,129,.12)", color: "#059669" }}
        >
          <Icon d={ICONS.check} size={26} strokeWidth={2.5} />
        </div>
        <h3 className="font-display font-bold text-[#0F172A] text-xl mb-2">
          Message sent!
        </h3>
        <p className="font-body text-[#64748B] text-sm">
          We'll get back to you within 24 hours.
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="btn btn-outline mt-6 px-6 py-2.5 text-sm"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <div className="grid sm:grid-cols-2 gap-5">
        <div>
          <label className="field-label">
            Full Name <span style={{ color: "#EF4444" }}>*</span>
          </label>
          <input
            name="fullName"
            value={form.fullName}
            onChange={handleChange}
            placeholder="Jane Smith"
            className={`field ${errors.fullName ? "error" : ""}`}
          />
          {errors.fullName && <p className="field-error">{errors.fullName}</p>}
        </div>
        <div>
          <label className="field-label">
            Work Email <span style={{ color: "#EF4444" }}>*</span>
          </label>
          <input
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="jane@company.com"
            className={`field ${errors.email ? "error" : ""}`}
          />
          {errors.email && <p className="field-error">{errors.email}</p>}
        </div>
      </div>
      <div className="grid sm:grid-cols-2 gap-5">
        <div>
          <label className="field-label">
            Phone <span className="font-body text-[#94A3B8] font-normal">(optional)</span>
          </label>
          <input
            name="phone"
            type="tel"
            value={form.phone}
            onChange={handleChange}
            placeholder="+91 70337 42212"
            className="field"
          />
        </div>
        <div>
          <label className="field-label">
            Company <span className="font-body text-[#94A3B8] font-normal">(optional)</span>
          </label>
          <input
            name="company"
            value={form.company}
            onChange={handleChange}
            placeholder="Acme Corp"
            className="field"
          />
        </div>
      </div>
      <div>
        <label className="field-label">
          Subject <span style={{ color: "#EF4444" }}>*</span>
        </label>
        <select
          name="subject"
          value={form.subject}
          onChange={handleChange}
          className={`field ${errors.subject ? "error" : ""}`}
        >
          <option value="">Select a topic…</option>
          <option value="AI Solutions">AI Solutions</option>
          <option value="SaaS Development">SaaS Development</option>
          <option value="Healthcare Software">Healthcare Software</option>
          <option value="Education Software">Education Software</option>
          <option value="Custom Web / Mobile App">Custom Web / Mobile App</option>
          <option value="Cloud & DevOps">Cloud &amp; DevOps</option>
          <option value="Enterprise Software">Enterprise Software</option>
          <option value="Product Demo">Product Demo</option>
          <option value="General Enquiry">General Enquiry</option>
        </select>
        {errors.subject && <p className="field-error">{errors.subject}</p>}
      </div>
      <div>
        <label className="field-label">
          Message <span style={{ color: "#EF4444" }}>*</span>
        </label>
        <textarea
          name="message"
          rows={5}
          value={form.message}
          onChange={handleChange}
          placeholder="Tell us about your project — goals, timeline, and any technical requirements…"
          className={`field resize-none ${errors.message ? "error" : ""}`}
        />
        {errors.message && <p className="field-error">{errors.message}</p>}
      </div>
      <div className="flex flex-wrap gap-4">
        {(["contact", "consultation"] as const).map((t) => (
          <label key={t} className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="formType"
              value={t}
              checked={form.formType === t}
              onChange={handleChange}
              className="accent-blue-600"
            />
            <span className="font-body text-[#374151] text-sm capitalize">
              {t === "contact" ? "Send a message" : "Book a free consultation"}
            </span>
          </label>
        ))}
      </div>
      <button
        type="submit"
        disabled={loading}
        className="btn btn-primary w-full justify-center py-4 text-base"
      >
        {loading ? (
          <>
            <div className="anim-spin">
              <Spinner />
            </div>{" "}
            Sending…
          </>
        ) : (
          <>
            {form.formType === "consultation"
              ? "Book a free consultation"
              : "Send a message"}{" "}
            <Icon d={ICONS.arrowR} size={16} />
          </>
        )}
      </button>
      <p className="font-body text-[#94A3B8] text-[11px] text-center">
        We respect your privacy. No spam, ever.
      </p>
    </form>
  );
}

/* ═══════════════════════════════════════════════════════════
   § 16 – CONTACT SECTION
═══════════════════════════════════════════════════════════ */
function ContactSection() {
  const [copiedPhone, setCopiedPhone] = useState(false);

  const whatsappHref = `https://wa.me/${String(
    import.meta.env.VITE_WHATSAPP_NUMBER ?? DEFAULT_WHATSAPP_NUMBER
  ).replace(/\D/g, "")}?text=${encodeURIComponent(DEFAULT_WHATSAPP_MESSAGE)}`;

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(FORMATTED_PHONE);
      setCopiedPhone(true);
      window.setTimeout(() => setCopiedPhone(false), 1800);
    } catch {
      setCopiedPhone(false);
    }
  };

  return (
    <section id="contact" className="py-28 bg-white">
      <div className="max-w-[1320px] mx-auto px-6 lg:px-10">
        <div className="grid lg:grid-cols-2 gap-16 items-start">
          <Reveal>
            <div>
              <div className="eyebrow mb-6">Contact Us</div>
              <h2
                className="font-display font-bold text-[#0F172A] mb-5"
                style={{
                  fontSize: "clamp(28px,3.5vw,46px)",
                  letterSpacing: "-0.032em",
                  lineHeight: 1.1,
                }}
              >
                Let's build something
                <br />
                <span className="text-grad">great together</span>
              </h2>
              <p className="font-body text-[#64748B] text-[16px] leading-relaxed mb-10">
                Whether you have a detailed spec or just an idea — we're happy
                to talk. Fill in the form and we'll respond within 24 hours.
              </p>

              <div className="space-y-3">
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="flex items-center justify-between gap-4 rounded-xl border border-slate-200/90 bg-slate-50/70 px-4 py-3.5 transition-all hover:border-blue-500/40 hover:bg-blue-50/50"
                  style={{ textDecoration: "none" }}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg"
                      style={{
                        background: "rgba(37,99,235,.08)",
                        color: BRAND.blue,
                        border: "1px solid rgba(37,99,235,.16)",
                      }}
                    >
                      <Icon d={ICONS.mail} size={18} />
                    </div>
                    <div className="min-w-0">
                      <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-400">
                        Direct Email
                      </div>
                      <div className="truncate font-display text-sm font-semibold text-[#0F172A]">
                        {CONTACT_EMAIL}
                      </div>
                    </div>
                  </div>
                  <span className="font-mono text-[11px] text-slate-400">↗</span>
                </a>

                <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/90 px-4 py-3.5 transition-colors hover:border-slate-300">
                  <a
                    href={`tel:+${RAW_PHONE}`}
                    className="flex items-center gap-3.5 min-w-0 flex-1"
                    style={{ textDecoration: "none" }}
                  >
                    <div
                      className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg"
                      style={{
                        background: "rgba(15,23,42,.06)",
                        color: BRAND.dark,
                        border: "1px solid rgba(15,23,42,.14)",
                      }}
                    >
                      <Icon d={ICONS.phone} size={18} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-400">
                          Voice Line
                        </span>
                        <span className="rounded bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[9px] font-medium text-emerald-700">
                          IN · +91
                        </span>
                      </div>
                      <div className="mt-0.5 font-mono text-[15px] font-semibold tracking-[0.06em] text-[#0F172A] tabular-nums">
                        {FORMATTED_PHONE}
                      </div>
                    </div>
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyPhone}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-600 transition-colors hover:border-blue-500/40 hover:text-[#2563EB]"
                    aria-label="Copy phone number"
                  >
                    {copiedPhone ? "Copied" : "Copy"}
                  </button>
                </div>

                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-4 rounded-xl border border-slate-200/90 bg-slate-50/70 px-4 py-3.5 transition-all hover:border-emerald-500/40 hover:bg-emerald-50/40"
                  style={{ textDecoration: "none" }}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg"
                      style={{
                        background: "rgba(37,211,102,.12)",
                        color: "#16A34A",
                        border: "1px solid rgba(37,211,102,.24)",
                      }}
                    >
                      <Icon d={ICONS.whatsapp} size={18} />
                    </div>
                    <div className="min-w-0">
                      <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-400">
                        WhatsApp Business
                      </div>
                      <div className="truncate font-display text-sm font-semibold text-[#0F172A]">
                        Connect on WhatsApp
                      </div>
                    </div>
                  </div>
                  <span className="font-mono text-[11px] text-emerald-700">↗</span>
                </a>

                <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200/90 bg-slate-50/70 px-4 py-3.5">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg"
                      style={{
                        background: "rgba(37,99,235,.08)",
                        color: BRAND.blue,
                        border: "1px solid rgba(37,99,235,.16)",
                      }}
                    >
                      <Icon d={ICONS.map} size={18} />
                    </div>
                    <div className="min-w-0">
                      <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-400">
                        Headquarters
                      </div>
                      <div className="truncate font-display text-sm font-semibold text-[#0F172A]">
                        {HQ_LABEL}
                      </div>
                    </div>
                  </div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                    IST
                  </span>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={120}>
            <div
              className="glass rounded-[24px] p-8 lg:p-10"
              style={{
                boxShadow:
                  "0 16px 64px rgba(37,99,235,.09), 0 4px 16px rgba(15,23,42,.06)",
              }}
            >
              <h3
                className="font-display font-bold text-[#0F172A] text-xl mb-1"
                style={{ letterSpacing: "-0.025em" }}
              >
                Send us a message
              </h3>
              <p className="font-body text-[#94A3B8] text-sm mb-6">
                Fields marked <span style={{ color: "#EF4444" }}>*</span> are
                required.
              </p>
              <ContactForm />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════
   § 17 – CTA BANNER
═══════════════════════════════════════════════════════════ */
function CTABanner() {
  return (
    <section className="py-28 bg-dark-section relative overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 70% 60% at 50% 50%,rgba(37,99,235,.18) 0%,transparent 65%)",
        }}
      />
      <div className="absolute top-0 inset-x-0 divider-glow" />
      <div className="absolute bottom-0 inset-x-0 divider-glow" />
      <div className="absolute inset-0 grid-overlay opacity-[0.06]" />
      <div className="max-w-3xl mx-auto px-6 text-center relative z-10">
        <Reveal>
          <div className="eyebrow eyebrow-dark mb-8">
            <Icon d={ICONS.spark} size={13} /> Ready to get started?
          </div>
          <h2
            className="font-display font-bold text-white mb-6"
            style={{
              fontSize: "clamp(34px,5vw,66px)",
              letterSpacing: "-0.04em",
              lineHeight: 1.06,
            }}
          >
            Ready to Transform
            <br />
            <span className="text-grad">Your Business?</span>
          </h2>
          <p
            className="font-body text-[#94A3B8] text-lg mb-12 max-w-xl mx-auto"
            style={{ lineHeight: 1.76 }}
          >
            Let's build your next digital product with AI and modern technology.
            Schedule a free consultation — we'll have a plan ready in 48 hours.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <a href="#contact" className="btn btn-primary px-10 py-4 text-base">
              Contact Us <Icon d={ICONS.arrowR} size={16} />
            </a>
            <a href="#services" className="btn btn-ghost px-10 py-4 text-base">
              Explore Services
            </a>
          </div>
          <div
            className="flex flex-wrap justify-center items-center gap-8 mt-14 pt-8"
            style={{ borderTop: "1px solid rgba(255,255,255,.07)" }}
          >
            {[
              ["48hr", "Response time"],
              ["Free", "Initial consultation"],
              ["NDA", "Signed on request"],
            ].map(([v, l]) => (
              <div key={l} className="flex items-center gap-2">
                <div
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ background: BRAND.cyan }}
                />
                <span className="font-display font-bold text-white text-sm">
                  {v}
                </span>
                <span className="font-body text-[#64748B] text-sm">{l}</span>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════
   § 18 – FOOTER
═══════════════════════════════════════════════════════════ */
const FOOTER_COLS: Record<string, { label: string; href: string }[]> = {
  Company: [
    { label: "About Us", href: "#about" },
    { label: "Leadership", href: "#about" },
    { label: "Careers", href: "#careers" },
    { label: "Industries", href: "#industries" },
    { label: "Blog", href: "#blog" },
  ],
  Services: [
    { label: "AI Solutions", href: "#services" },
    { label: "SaaS Development", href: "#services" },
    { label: "Cloud & DevOps", href: "#services" },
    { label: "Mobile Apps", href: "#services" },
    { label: "UI/UX Design", href: "#services" },
  ],
  Products: [
    { label: "ZNTRIX CRM", href: "#products" },
    { label: "ZNTRIX HRMS", href: "#products" },
    { label: "ZNTRIX ERP", href: "#products" },
    { label: "ZNTRIX Helpdesk", href: "#products" },
    { label: "ZNTRIX Analytics", href: "#products" },
  ],
  Legal: [
    { label: "Privacy Policy", href: "#contact" },
    { label: "Terms of Service", href: "#contact" },
    { label: "Cookie Policy", href: "#contact" },
    { label: "Security", href: "#contact" },
    { label: "GDPR", href: "#contact" },
  ],
};

function Footer({
  onToast,
}: {
  onToast: (msg: string, type: "success" | "error") => void;
}) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    try {
      const res = await subscribeNewsletter({ email });
      onToast(
        res.success
          ? "You're subscribed!"
          : (res.message ?? "Subscription failed."),
        res.success ? "success" : "error"
      );
      if (res.success) setEmail("");
    } catch {
      onToast("Network error. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <footer
      style={{
        background: "#040B18",
        borderTop: "1px solid rgba(37,99,235,.12)",
      }}
    >
      <div className="max-w-[1320px] mx-auto px-6 lg:px-10">
        <div
          className="py-10 flex flex-col md:flex-row items-center gap-6 justify-between"
          style={{ borderBottom: "1px solid rgba(255,255,255,.05)" }}
        >
          <div>
            <div
              className="font-display font-bold text-white text-lg"
              style={{ letterSpacing: "-0.025em" }}
            >
              Stay in the loop
            </div>
            <div className="font-body text-[#475569] text-sm mt-0.5">
              Weekly insights on AI, SaaS, and enterprise software.
            </div>
          </div>
          <form onSubmit={handleSubscribe} className="flex gap-2 w-full md:w-auto">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              className="field flex-1 md:w-64"
              style={{
                background: "rgba(255,255,255,.06)",
                borderColor: "rgba(255,255,255,.1)",
                color: "#E2E8F0",
              }}
              required
            />
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary px-5 py-2.5 text-sm flex-shrink-0"
            >
              {loading ? (
                <div className="anim-spin">
                  <Spinner />
                </div>
              ) : (
                "Subscribe"
              )}
            </button>
          </form>
        </div>

        <div className="py-16 grid grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr_1fr] gap-10">
          <div className="col-span-2 lg:col-span-1">
            <div className="flex items-center gap-2.5 mb-5">
              <div
                className="w-9 h-9 rounded-[10px] flex items-center justify-center"
                style={{
                  background: "linear-gradient(135deg,#2563EB,#06B6D4)",
                }}
              >
                <span className="font-display font-bold text-white text-[13px]">
                  ZX
                </span>
              </div>
              <span
                className="font-display font-bold text-white text-xl"
                style={{ letterSpacing: "-0.03em" }}
              >
                ZNTRIX
              </span>
            </div>
            <p className="font-body text-[#475569] text-sm leading-relaxed mb-7 max-w-[260px]">
              Building intelligent software, scalable SaaS platforms, healthcare
              &amp; education systems, and AI-powered products for global
              enterprises.
            </p>
            <div className="space-y-3 mb-7">
              {[
                {
                  icon: ICONS.mail,
                  href: `mailto:${CONTACT_EMAIL}`,
                  text: CONTACT_EMAIL,
                },
                {
                  icon: ICONS.phone,
                  href: `tel:+${RAW_PHONE}`,
                  text: FORMATTED_PHONE,
                },
                {
                  icon: ICONS.map,
                  href: "#contact",
                  text: HQ_LABEL,
                },
              ].map((c) => (
                <a
                  key={c.text}
                  href={c.href}
                  className="flex items-center gap-2.5 font-body text-[#475569] text-sm hover:text-[#60A5FA] transition-colors"
                  style={{ textDecoration: "none" }}
                >
                  <span style={{ color: BRAND.blue }}>
                    <Icon d={c.icon} size={15} />
                  </span>{" "}
                  {c.text}
                </a>
              ))}
            </div>
            <div className="flex gap-2.5">
              {[
                { icon: ICONS.linkedin, label: "LinkedIn", href: "#contact" },
                { icon: ICONS.github, label: "GitHub", href: "#contact" },
              ].map(({ icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="w-9 h-9 rounded-[10px] flex items-center justify-center transition-all duration-200"
                  style={{
                    background: "rgba(255,255,255,.04)",
                    border: "1px solid rgba(255,255,255,.07)",
                    color: "#475569",
                  }}
                  onMouseEnter={(e) => {
                    const el = e.currentTarget as HTMLAnchorElement;
                    el.style.background = "rgba(37,99,235,.16)";
                    el.style.color = "#60A5FA";
                    el.style.borderColor = "rgba(37,99,235,.32)";
                  }}
                  onMouseLeave={(e) => {
                    const el = e.currentTarget as HTMLAnchorElement;
                    el.style.background = "rgba(255,255,255,.04)";
                    el.style.color = "#475569";
                    el.style.borderColor = "rgba(255,255,255,.07)";
                  }}
                >
                  <Icon d={icon} size={17} />
                </a>
              ))}
            </div>
          </div>

          {Object.entries(FOOTER_COLS).map(([section, links]) => (
            <div key={section}>
              <h4 className="font-mono text-[10px] uppercase tracking-[.12em] text-[#475569] mb-5">
                {section}
              </h4>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="font-body text-[#334155] text-sm hover:text-[#60A5FA] transition-colors"
                      style={{ textDecoration: "none" }}
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div
          className="py-5 flex flex-col sm:flex-row items-center justify-between gap-4"
          style={{ borderTop: "1px solid rgba(255,255,255,.04)" }}
        >
          <span className="font-body text-[#334155] text-xs">
            © {new Date().getFullYear()} ZNTRIX Inc. Founded by Manish Kumar. All
            rights reserved.
          </span>
          <div className="flex items-center gap-2">
            <div
              className="w-1.5 h-1.5 rounded-full anim-dot"
              style={{ background: "#10B981" }}
            />
            <span className="font-mono text-[10px] text-[#334155]">
              All systems operational
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

/* ═══════════════════════════════════════════════════════════
   § 19 – ROOT APP
═══════════════════════════════════════════════════════════ */
export default function App() {
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);
  const showToast = useCallback(
    (message: string, type: "success" | "error") =>
      setToast({ message, type }),
    []
  );

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <Hero />
      <Services />
      <Products />
      <Industries />
      <WhyZntrix />
      <TechStack />
      <Statistics />
      <Portfolio />
      <Blog />
      <CTABanner />
      <ContactSection />
      <Footer onToast={showToast} />

      <WhatsAppBusinessWidget
        phoneNumber={
          import.meta.env.VITE_WHATSAPP_NUMBER ?? DEFAULT_WHATSAPP_NUMBER
        }
      />

      {toast && (
        <div role="status" aria-live="polite">
          <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast(null)}
          />
        </div>
      )}
    </div>
  );
}