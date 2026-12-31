/**
 * ZNTRIX – Global TypeScript Types
 *
 * All data shapes used across the application live here.
 * When you connect a real back-end, these interfaces map 1-to-1
 * to your API response bodies – simply replace the mock data in
 * `src/api.ts` with real fetch / axios calls and the rest of the
 * app continues to work without changes.
 */

/* ──────────────────────────────────────────────
   GENERIC API WRAPPER
────────────────────────────────────────────── */

export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
  errors?: Record<string, string[]>;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  total: number;
  page: number;
  pageSize: number;
}

/* ──────────────────────────────────────────────
   CONTACT / CONSULTATION FORM
────────────────────────────────────────────── */

/** Submitted by the main CTA / footer contact form */
export interface ContactFormData {
  fullName: string;
  email: string;
  phone?: string;
  company?: string;
  subject: string;
  message: string;
  formType?: "contact" | "consultation";
  inquiryType?: "Send a message" | "Book a free consultation";
}

export interface ContactFormResponse {
  ticketId: string;
  estimatedResponseTime: string; // e.g. "within 24 hours"
}

/* ──────────────────────────────────────────────
   NEWSLETTER
────────────────────────────────────────────── */

export interface NewsletterSubscribePayload {
  email: string;
  firstName?: string;
}

export interface NewsletterSubscribeResponse {
  subscribed: boolean;
  message: string;
}

/* ──────────────────────────────────────────────
   TESTIMONIALS
────────────────────────────────────────────── */

export interface Testimonial {
  id: string;
  quote: string;
  authorName: string;
  authorRole: string;
  authorCompany: string;
  /** Absolute URL or relative path to avatar image */
  avatarUrl: string;
  rating: number; // 1–5
  featured?: boolean;
}

/* ──────────────────────────────────────────────
   BLOG / NEWS
────────────────────────────────────────────── */

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  coverImageUrl: string;
  author: {
    name: string;
    avatarUrl: string;
    role: string;
  };
  category: string;
  tags: string[];
  publishedAt: string; // ISO 8601
  readTimeMinutes: number;
}

/* ──────────────────────────────────────────────
   PORTFOLIO / CASE STUDIES
────────────────────────────────────────────── */

export interface PortfolioItem {
  id: string;
  slug: string;
  clientName: string;
  industry: string;
  title: string;
  shortDescription: string;
  coverImageUrl: string;
  technologies: string[];
  outcomes: string[];
  featured?: boolean;
}

/* ──────────────────────────────────────────────
   CAREERS / JOBS
────────────────────────────────────────────── */

export interface JobListing {
  id: string;
  title: string;
  department: string;
  location: string; // e.g. "Remote" | "San Francisco, CA"
  type: "Full-time" | "Part-time" | "Contract" | "Internship";
  experience: string; // e.g. "3–5 years"
  postedAt: string; // ISO 8601
  applyUrl: string;
}

/* ──────────────────────────────────────────────
   SERVICES (CMS-driven)
────────────────────────────────────────────── */

export interface Service {
  id: string;
  title: string;
  shortDescription: string;
  iconName: string; // maps to an icon registry
  accentColor: string; // hex
  learnMoreUrl?: string;
}

/* ──────────────────────────────────────────────
   PRODUCTS
────────────────────────────────────────────── */

export interface Product {
  id: string;
  name: string;
  tagline: string;
  shortDescription: string;
  iconName: string;
  accentColor: string;
  features: string[];
  demoUrl?: string;
  learnMoreUrl?: string;
}

/* ──────────────────────────────────────────────
   STATISTICS
────────────────────────────────────────────── */

export interface Stat {
  label: string;
  value: string;
  sub: string;
}

/* ──────────────────────────────────────────────
   PRODUCT INQUIRY (from Product "Learn More" click)
────────────────────────────────────────────── */

export interface ProductInquiryPayload {
  productId: string;
  productName: string;
  fullName: string;
  email: string;
  company?: string;
  message?: string;
}
