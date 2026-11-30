/**
 * ZNTRIX – API Service Layer
 * ============================================================
 *
 * HOW TO INTEGRATE YOUR BACK-END
 * ─────────────────────────────────────────────────────────────
 * 1. Set VITE_API_BASE_URL in your .env file:
 *      VITE_API_BASE_URL=https://api.yourdomain.com/v1
 *
 * 2. Each function below is a drop-in integration point.
 *    Replace the mock return value with the real fetch call
 *    shown in the JSDoc comment for that function.
 *
 * 3. If you use axios, install it and swap `fetch` → `axios`.
 *    The TypeScript types in `src/types.ts` remain unchanged.
 *
 * 4. For authentication, add your token to REQUEST_HEADERS below.
 *
 * ─────────────────────────────────────────────────────────────
 * ENDPOINT MAP (fill in your actual routes)
 * ─────────────────────────────────────────────────────────────
 *  POST  /contact              → submitContactForm()
 *  POST  /newsletter/subscribe → subscribeNewsletter()
 *  GET   /testimonials         → fetchTestimonials()
 *  GET   /blog                 → fetchBlogPosts()
 *  GET   /portfolio            → fetchPortfolioItems()
 *  GET   /careers              → fetchJobListings()
 *  GET   /stats                → fetchStats()
 *  POST  /products/inquiry     → submitProductInquiry()
 * ─────────────────────────────────────────────────────────────
 */

import type {
  ApiResponse,
  ContactFormData,
  ContactFormResponse,
  NewsletterSubscribePayload,
  NewsletterSubscribeResponse,
  Testimonial,
  BlogPost,
  PortfolioItem,
  JobListing,
  Stat,
  ProductInquiryPayload,
} from "./types";

/* ──────────────────────────────────────────────
   BASE CONFIG
   ────────────────────────────────────────────
   Set VITE_API_BASE_URL in your .env file.
   Leave it empty to use mock data during dev.
────────────────────────────────────────────── */
const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "";

/**
 * Default request headers.
 *
 * ► To add authentication:
 *     const token = localStorage.getItem("zntrix_token");
 *     if (token) REQUEST_HEADERS["Authorization"] = `Bearer ${token}`;
 */
const REQUEST_HEADERS: Record<string, string> = {
  "Content-Type": "application/json",
  Accept: "application/json",
  // "Authorization": `Bearer ${localStorage.getItem("zntrix_token") ?? ""}`,
};

/* ──────────────────────────────────────────────
   INTERNAL HELPER
────────────────────────────────────────────── */
async function apiFetch<T>(
  path: string,
  options?: RequestInit
): Promise<ApiResponse<T>> {
  const url = `${BASE_URL}${path}`;

  const response = await fetch(url, {
    ...options,
    headers: { ...REQUEST_HEADERS, ...options?.headers },
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    return {
      data: null as unknown as T,
      success: false,
      message: (errorBody as { message?: string }).message ?? `HTTP ${response.status}`,
      errors: (errorBody as { errors?: Record<string, string[]> }).errors,
    };
  }

  const json = await response.json();
  return { data: json.data ?? json, success: true, message: json.message };
}

/* ══════════════════════════════════════════════
   1. CONTACT FORM
   ══════════════════════════════════════════════

   REAL INTEGRATION EXAMPLE
   ─────────────────────────────────────────────
   Replace the mock block with:

     return apiFetch<ContactFormResponse>("/contact", {
       method: "POST",
       body: JSON.stringify(payload),
     });
*/
export async function submitContactForm(
  payload: ContactFormData
): Promise<ApiResponse<ContactFormResponse>> {
  // ── MOCK (delete when connecting real API) ──────────────────
  await delay(900);
  console.log("[API] submitContactForm →", payload);
  return {
    success: true,
    data: { ticketId: `TKT-${Date.now()}`, estimatedResponseTime: "within 24 hours" },
    message: "Thank you! We'll be in touch soon.",
  };
  // ── END MOCK ────────────────────────────────────────────────

  // return apiFetch<ContactFormResponse>("/contact", {
  //   method: "POST",
  //   body: JSON.stringify(payload),
  // });
}

/* ══════════════════════════════════════════════
   2. NEWSLETTER SUBSCRIPTION
   ══════════════════════════════════════════════

   REAL INTEGRATION EXAMPLE:
     return apiFetch<NewsletterSubscribeResponse>("/newsletter/subscribe", {
       method: "POST",
       body: JSON.stringify(payload),
     });
*/
export async function subscribeNewsletter(
  payload: NewsletterSubscribePayload
): Promise<ApiResponse<NewsletterSubscribeResponse>> {
  // ── MOCK ────────────────────────────────────────────────────
  await delay(700);
  console.log("[API] subscribeNewsletter →", payload);
  return {
    success: true,
    data: { subscribed: true, message: "You're on the list!" },
  };
  // ── END MOCK ────────────────────────────────────────────────

  // return apiFetch<NewsletterSubscribeResponse>("/newsletter/subscribe", {
  //   method: "POST",
  //   body: JSON.stringify(payload),
  // });
}

/* ══════════════════════════════════════════════
   3. TESTIMONIALS
   ══════════════════════════════════════════════

   REAL INTEGRATION EXAMPLE:
     return apiFetch<Testimonial[]>("/testimonials?featured=true");
*/
export async function fetchTestimonials(): Promise<ApiResponse<Testimonial[]>> {
  // ── MOCK ────────────────────────────────────────────────────
  await delay(400);
  return {
    success: true,
    data: MOCK_TESTIMONIALS,
  };
  // ── END MOCK ────────────────────────────────────────────────

  // return apiFetch<Testimonial[]>("/testimonials?featured=true");
}

/* ══════════════════════════════════════════════
   4. BLOG POSTS
   ══════════════════════════════════════════════

   REAL INTEGRATION EXAMPLE:
     return apiFetch<BlogPost[]>(`/blog?page=${page}&pageSize=${pageSize}`);
*/
export async function fetchBlogPosts(
  page = 1,
  pageSize = 6
): Promise<ApiResponse<BlogPost[]>> {
  // ── MOCK ────────────────────────────────────────────────────
  await delay(500);
  console.log("[API] fetchBlogPosts → page:", page, "size:", pageSize);
  return { success: true, data: MOCK_BLOG_POSTS };
  // ── END MOCK ────────────────────────────────────────────────

  // return apiFetch<BlogPost[]>(`/blog?page=${page}&pageSize=${pageSize}`);
}

/* ══════════════════════════════════════════════
   5. PORTFOLIO / CASE STUDIES
   ══════════════════════════════════════════════

   REAL INTEGRATION EXAMPLE:
     return apiFetch<PortfolioItem[]>("/portfolio");
*/
export async function fetchPortfolioItems(): Promise<ApiResponse<PortfolioItem[]>> {
  // ── MOCK ────────────────────────────────────────────────────
  await delay(450);
  return { success: true, data: MOCK_PORTFOLIO };
  // ── END MOCK ────────────────────────────────────────────────

  // return apiFetch<PortfolioItem[]>("/portfolio");
}

/* ══════════════════════════════════════════════
   6. JOB LISTINGS
   ══════════════════════════════════════════════

   REAL INTEGRATION EXAMPLE:
     return apiFetch<JobListing[]>("/careers");
*/
export async function fetchJobListings(): Promise<ApiResponse<JobListing[]>> {
  // ── MOCK ────────────────────────────────────────────────────
  await delay(400);
  return { success: true, data: MOCK_JOBS };
  // ── END MOCK ────────────────────────────────────────────────

  // return apiFetch<JobListing[]>("/careers");
}

/* ══════════════════════════════════════════════
   7. LIVE STATISTICS
   ══════════════════════════════════════════════

   REAL INTEGRATION EXAMPLE:
     return apiFetch<Stat[]>("/stats");
*/
export async function fetchStats(): Promise<ApiResponse<Stat[]>> {
  // ── MOCK ────────────────────────────────────────────────────
  await delay(300);
  return {
    success: true,
    data: [
      { label: "Projects Delivered", value: "50+", sub: "Across 14 countries" },
      { label: "SaaS Products", value: "10+", sub: "In active production" },
      { label: "Uptime SLA", value: "99.9%", sub: "Guaranteed reliability" },
      { label: "Global Clients", value: "40+", sub: "Enterprise & SMB" },
    ],
  };
  // ── END MOCK ────────────────────────────────────────────────

  // return apiFetch<Stat[]>("/stats");
}

/* ══════════════════════════════════════════════
   8. PRODUCT INQUIRY
   ══════════════════════════════════════════════

   REAL INTEGRATION EXAMPLE:
     return apiFetch<{ success: boolean }>("/products/inquiry", {
       method: "POST",
       body: JSON.stringify(payload),
     });
*/
export async function submitProductInquiry(
  payload: ProductInquiryPayload
): Promise<ApiResponse<{ success: boolean }>> {
  // ── MOCK ────────────────────────────────────────────────────
  await delay(800);
  console.log("[API] submitProductInquiry →", payload);
  return { success: true, data: { success: true }, message: "Inquiry received!" };
  // ── END MOCK ────────────────────────────────────────────────

  // return apiFetch<{ success: boolean }>("/products/inquiry", {
  //   method: "POST",
  //   body: JSON.stringify(payload),
  // });
}

/* ──────────────────────────────────────────────
   UTILITY
────────────────────────────────────────────── */
const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

/* ══════════════════════════════════════════════
   MOCK DATA
   Remove this section once APIs are live.
══════════════════════════════════════════════ */

const MOCK_TESTIMONIALS: Testimonial[] = [
  {
    id: "t1",
    quote:
      "ZNTRIX delivered our entire SaaS platform in 3 months — from zero to production. The AI features they built drove a 40% increase in user engagement and saved us 6 months of internal development.",
    authorName: "Sarah Mitchell",
    authorRole: "CTO",
    authorCompany: "HealthBridge Technologies",
    avatarUrl:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&h=80&fit=crop&auto=format",
    rating: 5,
    featured: false,
  },
  {
    id: "t2",
    quote:
      "We replaced a 12-year-old legacy ERP in just 4 months. The migration was seamless, the system is 10× faster, and ZNTRIX's expertise saved us months of engineering effort.",
    authorName: "James Okonkwo",
    authorRole: "VP Engineering",
    authorCompany: "Meridian Logistics",
    avatarUrl:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&h=80&fit=crop&auto=format",
    rating: 5,
    featured: true,
  },
  {
    id: "t3",
    quote:
      "The ZNTRIX AI Assistant handles 70% of our customer queries autonomously. Support costs dropped $200K annually. ROI was visible within the first quarter.",
    authorName: "Priya Sharma",
    authorRole: "Director of Operations",
    authorCompany: "Fincore Global",
    avatarUrl:
      "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=80&h=80&fit=crop&auto=format",
    rating: 5,
    featured: false,
  },
];

const MOCK_BLOG_POSTS: BlogPost[] = [
  {
    id: "b1",
    slug: "ai-first-product-development",
    title: "Why AI-First Product Development Is the New Default",
    excerpt:
      "Embedding intelligence from day one is no longer optional — here's how ZNTRIX approaches AI architecture for enterprise clients.",
    coverImageUrl:
      "https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=600&h=360&fit=crop&auto=format",
    author: { name: "Alex Chen", avatarUrl: "", role: "CTO, ZNTRIX" },
    category: "AI",
    tags: ["AI", "LLMs", "Architecture"],
    publishedAt: "2025-07-10T10:00:00Z",
    readTimeMinutes: 7,
  },
  {
    id: "b2",
    slug: "saas-multitenancy-at-scale",
    title: "Multi-Tenancy Patterns for SaaS at Enterprise Scale",
    excerpt:
      "A deep dive into database-per-tenant, schema-per-tenant, and row-level security — with real benchmarks.",
    coverImageUrl:
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&h=360&fit=crop&auto=format",
    author: { name: "Priya Nair", avatarUrl: "", role: "Lead Architect" },
    category: "SaaS",
    tags: ["SaaS", "PostgreSQL", "Architecture"],
    publishedAt: "2025-06-28T09:00:00Z",
    readTimeMinutes: 9,
  },
  {
    id: "b3",
    slug: "cloud-cost-optimisation-2025",
    title: "Cloud Cost Optimisation: 8 Tactics That Saved Clients $2M",
    excerpt:
      "From right-sizing to Spot instances and FinOps tooling — proven strategies our DevOps team uses on every engagement.",
    coverImageUrl:
      "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&h=360&fit=crop&auto=format",
    author: { name: "Daniel Park", avatarUrl: "", role: "DevOps Lead" },
    category: "Cloud",
    tags: ["AWS", "Azure", "FinOps"],
    publishedAt: "2025-06-15T08:30:00Z",
    readTimeMinutes: 6,
  },
];

const MOCK_PORTFOLIO: PortfolioItem[] = [
  {
    id: "p1",
    slug: "healthbridge-saas",
    clientName: "HealthBridge Technologies",
    industry: "Healthcare",
    title: "AI-Powered Patient Management SaaS",
    shortDescription:
      "Built a HIPAA-compliant SaaS platform serving 120 clinics across 8 states, with ML-driven diagnosis assistance.",
    coverImageUrl:
      "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=600&h=400&fit=crop&auto=format",
    technologies: ["React", "Node.js", "PostgreSQL", "AWS", "LLMs"],
    outcomes: ["40% faster patient intake", "99.97% uptime", "120 clinics onboarded"],
    featured: true,
  },
  {
    id: "p2",
    slug: "meridian-erp",
    clientName: "Meridian Logistics",
    industry: "Logistics",
    title: "Legacy ERP Replacement & Cloud Migration",
    shortDescription:
      "Replaced a 12-year-old on-premises ERP with a cloud-native system, 10× faster and 40% cheaper to operate.",
    coverImageUrl:
      "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=600&h=400&fit=crop&auto=format",
    technologies: [".NET", "Azure", "Kubernetes", "PostgreSQL"],
    outcomes: ["10× performance", "40% cost reduction", "4-month delivery"],
    featured: false,
  },
];

const MOCK_JOBS: JobListing[] = [
  {
    id: "j1",
    title: "Senior Full-Stack Engineer",
    department: "Engineering",
    location: "Remote",
    type: "Full-time",
    experience: "4–6 years",
    postedAt: "2025-07-20T00:00:00Z",
    applyUrl: "#careers",
  },
  {
    id: "j2",
    title: "AI/ML Engineer",
    department: "AI Research",
    location: "San Francisco, CA / Remote",
    type: "Full-time",
    experience: "3–5 years",
    postedAt: "2025-07-18T00:00:00Z",
    applyUrl: "#careers",
  },
  {
    id: "j3",
    title: "Product Designer (UI/UX)",
    department: "Design",
    location: "Remote",
    type: "Full-time",
    experience: "2–4 years",
    postedAt: "2025-07-15T00:00:00Z",
    applyUrl: "#careers",
  },
  {
    id: "j4",
    title: "DevOps / Cloud Engineer",
    department: "Infrastructure",
    location: "Remote",
    type: "Full-time",
    experience: "3–5 years",
    postedAt: "2025-07-10T00:00:00Z",
    applyUrl: "#careers",
  },
];
