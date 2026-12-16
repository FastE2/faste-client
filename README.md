<div align="center">

<img src="public/images/logo.svg" alt="FastE Logo" width="120" />

# 🚀 FastE — Next Generation E-Commerce Platform

### High-Performance • SEO / AEO First • Multi-language • Web3 Ready • Marketplace

[![Next.js](https://img.shields.io/badge/Next.js-15.5-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-v4-38B2AC?logo=tailwind-css)](https://tailwindcss.com/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?logo=docker)](https://www.docker.com/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

**FastE** is a modern e-commerce marketplace platform built with **Next.js 15 App Router**, designed for exceptional performance, SEO/AEO, and user experience. It delivers a fast, scalable shopping experience with internationalization, E-Wallet & Web3 integration, Seller Center, and Admin Dashboard.

</div>

---

## 📸 Preview

| Home                        | Lighthouse                             |
| --------------------------- | -------------------------------------- |
| ![](public/images/app.webp) | ![](public/images/pagespeed-test.webp) |

---

## ✨ Features

### 🛍 Marketplace & Buyer Experience

* ⚡ Ultra-fast page rendering with Next.js App Router & Turbopack
* 🔍 Product discovery with advanced filtering, sorting, and search
* 🛒 Shopping cart & multi-step checkout flow
* 💳 Integrated E-Wallet (`add-funds`, `transfer`, `history`) & Payment flows
* 🌐 Web3 wallet support via **Reown AppKit** (EVM via Wagmi/Viem & Solana)
* 🤖 AI-assisted shopping & chatbot support
* 📱 Fully responsive design with Dark / Light mode (`next-themes`)
* 🔥 Skeleton loading, optimistic UI, and smooth animations

### 🌍 Internationalization (i18n)

Supports multiple languages out of the box (default: `vi`):

* 🇻🇳 Vietnamese (`vi`)
* 🇺🇸 English (`en`)
* 🇨🇳 Chinese (`cn`)
* 🇰🇷 Korean (`kr`)

Built with `i18next`, `react-i18next`, `next-i18n-router`, locale-aware routing (`src/app/[locale]`), `hreflang`, and canonical URLs.

### 🏪 Seller Center

Complete seller management portal (`/sellercenter`):

* **Dashboard & Analytics**: Revenue, orders, and store performance
* **Products & Store**: Product management, variants/SKUs, media upload, and shop customization
* **Orders & Chat**: Order fulfillment, shipping status, and real-time customer chat
* **Marketing**: Flash sales, vouchers, and promotional campaigns
* **Finance**: Seller wallet and service center

### 🛡 Admin Dashboard

Platform-wide management system (`/admin`):

* **Overview & AI Monitoring**: Platform dashboard and AI monitoring (`/admin/ai`)
* **Catalog & Moderation**: Products, categories, brands, and media management
* **Operations**: Users, orders, shipping, marketing, notifications, and system settings

---

## 🔍 Performance, SEO & AEO

* **Next.js App Router & Standalone Output**: Optimized server/client split, `optimizePackageImports`, dynamic imports, and edge/Docker-ready standalone build
* **SEO**: Metadata API, dynamic Open Graph & Twitter cards, `robots.ts`, `sitemap.ts`, canonical URLs
* **AEO / GEO (`aeo.js`)**: Automated Answer Engine Optimization via `withAeo` in `next.config.ts` and `aeo.config.ts`, generating AI-friendly structured content and product FAQs during `postbuild`
* **Observability**: `@vercel/analytics` and `@vercel/speed-insights`

---

## 🛠 Tech Stack

| Category | Technologies |
| --- | --- |
| **Framework & Language** | Next.js 15.5 (App Router, Turbopack), React 19, TypeScript 5 |
| **Styling & UI** | Tailwind CSS v4, Radix UI, Lucide Icons, Iconify, Sonner, Vaul, dnd-kit |
| **Animation** | GSAP, Motion (`motion`), Swiper |
| **State & Data Fetching** | Zustand v5, TanStack Query v5, Axios |
| **Forms & Validation** | React Hook Form, Zod v4, Yup |
| **Charts & Rich Text** | Recharts, Quill / React QuillJS |
| **Web3 & Wallets** | Reown AppKit, Wagmi, Viem, `@solana/web3.js` |
| **i18n & Security** | `i18next`, `next-i18n-router`, `jwt-decode`, `react-google-recaptcha-v3` |
| **DX & Testing** | ESLint 9, Prettier, Husky, lint-staged, Commitlint, Storybook 9, Vitest, Playwright |

---

## 📂 Project Structure

```text
src/
├── app/                # Next.js App Router ([locale], api, robots, sitemap)
├── components/         # Reusable UI & feature components
├── configs/            # App configurations
├── constants/          # Application constants
├── contexts/           # React Context providers
├── enums/              # Shared TypeScript enums
├── guards/             # Route & auth guards
├── helpers/            # Helper functions
├── hocs/               # Higher-Order Components
├── hooks/              # Custom React hooks
├── lib/                # Third-party library wrappers & utilities
├── providers/          # Global app providers (Query, Theme, Web3, i18n)
├── services/           # API service modules
├── stores/             # Zustand state stores
├── stories/            # Storybook stories
├── types/              # TypeScript type definitions
├── utils/              # Utility functions
├── views/              # Page-level view components
├── i18n-config.ts      # Supported locales & default locale config
└── middleware.ts       # i18n & request middleware
```

---

## 🚀 Getting Started

### Requirements

* **Node.js** >= 20 (CI runs on Node 26; Docker uses `node:24-alpine`)
* **npm** (or pnpm / yarn)

### Installation

```bash
git clone https://github.com/ahkiet22/faste-client.git
cd faste-client
npm install
```

### Environment Variables

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

```env
NEXT_PUBLIC_API_URL=http://localhost:8080/api/v1
NEXT_PUBLIC_RECAPTCHA_SITE_KEY=
NEXT_PUBLIC_REOWN_PROJECT_ID=
```

### Available Scripts

```bash
# Run development server (Turbopack)
npm run dev

# Build for production (runs AEO postbuild automatically)
npm run build

# Start production server
npm run start

# Lint & typecheck
npm run lint
npm run typecheck

# Run Storybook
npm run storybook
npm run build-storybook
```

---

## 🐳 Docker

Run with Docker Compose (development):

```bash
docker compose up --build
```

Or build the production standalone image directly:

```bash
docker build -t faste-client .
docker run -p 3000:3000 faste-client
```

### CI/CD

GitHub Actions (`.github/workflows/ci.yml`) automatically runs on `main`:
1. **Lint & Type Check** (`npm run lint` & `npm run typecheck`)
2. **Docker Build & Push** to GitHub Container Registry (`ghcr.io`)
3. **Production Build & Deploy**

---

## 🤝 Contributing

Contributions are welcome! Please follow conventional commits (enforced by Commitlint & Husky).

1. Fork the repository
2. Create a feature branch (`git checkout -b feat/your-feature`)
3. Commit your changes (`git commit -m "feat: add your feature"`)
4. Push your branch (`git push origin feat/your-feature`)
5. Open a Pull Request

---

## 📄 License

Licensed under the **MIT License**. See [LICENSE](LICENSE) for details.

---

<div align="center">

Made with ❤️ by **Lê Anh Kiệt**

⭐ If you like this project, don't forget to give it a star!

</div>
