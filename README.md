# 🌍 GlobeTrotter — Smart Multi-City Travel Planning & Experience Platform

[![Next.js](https://img.shields.io/badge/Next.js-16.3.2-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2.8-blue?style=for-the-badge&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-3178C6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4.0-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-Database%20%26%20Auth-3ECF8E?style=for-the-badge&logo=supabase)](https://supabase.com/)
[![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)

> **GlobeTrotter** is a modern, responsive travel planning and itinerary management platform. It transforms complex multi-destination journey planning into an intuitive, visual experience featuring interactive day-by-day itineraries, chronological route timelines, dynamic budget tracking, global destination discovery, social community sharing, and immersive WebGL fluid aesthetics.

---

## 📑 Table of Contents

- [Key Features](#-key-features)
- [Application Screens & Wireframes](#-application-screens--wireframes)
- [System Architecture](#-system-architecture)
- [Technology Stack](#-technology-stack)
- [Directory Structure](#-directory-structure)
- [Database Schema & Models](#-database-schema--models)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Configuration](#environment-configuration)
  - [Supabase Setup](#supabase-setup)
  - [Running the Development Server](#running-the-development-server)
  - [Building for Production](#building-for-production)
- [Demo Credentials](#-demo-credentials)
- [Team & Contributors](#-team--contributors)
- [License](#-license)

---

## ✨ Key Features

### 🗺️ 1. Multi-City Trip Planning Wizard
- Effortlessly plan complex, multi-stop trips across multiple countries and cities.
- Pick start and end dates, set overall travel budgets, and auto-populate trip stops with curated destination templates and suggestions.
- Automatically calculate trip durations, active milestones, and progress.

### 📅 2. Interactive Day-by-Day Itinerary Planner
- Schedule individual days with morning, afternoon, and evening activity slots.
- Add, edit, remove, and reorder activities with associated costs, categories, locations, and time estimates.
- Seamless status synchronization across devices.

### 📍 3. Chronological Route Timeline
- Visual vertical journey timeline tracing every milestone from departure to return.
- Filter by date, view route transit segments, and track completed vs. upcoming itinerary stops in real time.

### 💰 4. Real-Time Budget & Expense Analytics
- Set target budgets and track expenses across custom categories (*Accommodation, Flights/Transport, Food & Dining, Sightseeing, Activities, Shopping, Miscellaneous*).
- Interactive category breakdown donut charts and progress meters powered by **Recharts**.
- Live computation of remaining budget and average daily expenditure.

### 🌐 5. Global Destination & Activity Discovery
- Curated city catalogs complete with cost index indicators (`$ - $$$$$`), popularity ratings, regional tags, and high-resolution imagery.
- Filter cities by continent (*Europe, Asia, North America, Africa, Oceania*), budget range, and trending status.
- City deep-dive pages displaying best spots, top-rated activities, and travel tips.

### 👥 6. Community Travel Feed & Social Hub
- Share travel experiences, tips, and photos with fellow globetrotters.
- Like posts, join discussions, leave comments, and discover trending community travel destinations.
- User achievement badges (*GlobeTrotter Master, Culture Buff, Foodie Adventurer, Trailblazer*).

### 🔗 7. Public Itinerary Sharing
- Generate unique, secure shareable slugs (e.g. `/share/summer-tokyo-adventure-a1b2c3d4`) for any trip.
- Read-only public itinerary view with one-click copyable share link for friends, family, or travel companions.

### 🎨 8. Dynamic Visual Design & WebGL Fluid Canvas
- Premium glassmorphism design system built on **Tailwind CSS v4** design tokens and custom `@theme` variables.
- Interactive **WebGL fluid simulation** and **Three.js Vanta Clouds** reactive backgrounds.
- High-contrast accessible color palette with responsive layouts across mobile, tablet, and desktop viewports.

### 🛡️ 9. Resilient Offline-First Architecture
- Full **Supabase PostgreSQL & Auth** integration with automatic fallback to an in-memory / local storage **Mock DB layer**.
- The entire application runs seamlessly with or without live Supabase credentials for testing, evaluation, and offline demonstrations.

---

## 📱 Application Screens & Wireframes

| Screen / Route | Description |
| :--- | :--- |
| **`/`** | **Landing Page** — Hero banner with dynamic WebGL canvas, feature cards, live platform stats, and call-to-action buttons. |
| **`/login` & `/signup`** | **Authentication** — Secure login & registration forms with instant demo autofill buttons and redirect guards. |
| **`/dashboard`** | **User Dashboard** — Central command center displaying active journeys, quick action launcher, upcoming timeline items, and budget summaries. |
| **`/explore`** | **Explore Destinations** — Searchable catalog of world cities with continent pills, cost filters, and bookmark actions. |
| **`/explore/[cityId]`** | **City Detail** — Full destination guide with climate info, top activities, cost breakdowns, and direct *"Add to Trip"* action. |
| **`/trips`** | **Trip Management Hub** — List view of all trips categorized into *Ongoing*, *Upcoming*, *Completed*, and *Draft* status tags. |
| **`/trips/new`** | **Trip Creator Wizard** — Step-by-step trip creation with location search, date pickers, and pre-packaged adventure templates. |
| **`/trips/[tripId]`** | **Trip Overview** — Central hub for an individual trip with quick navigation to Itinerary, Timeline, Budget, and Documents. |
| **`/trips/[tripId]/itinerary`** | **Day-by-Day Planner** — Interactive day selector, activity management modal, time slots, and category tags. |
| **`/trips/[tripId]/timeline`** | **Route Timeline** — Visual milestone tracker with color-coded destination markers and route connections. |
| **`/trips/[tripId]/budget`** | **Budget Tracker** — Expense logging table, category distribution charts, and budget ceiling alerts. |
| **`/community`** | **Community Hub** — Travel social feed with post creation, engagement metrics, and discussion threads. |
| **`/calendar`** | **Trip Calendar** — Month-view schedule highlighting trip dates, day plans, and scheduled activities. |
| **`/profile`** | **User Profile** — User bio, statistics (trips taken, countries visited, days traveled), and achievement badges. |
| **`/admin`** | **Admin Analytics** — System management panel with platform usage metrics, user rosters, and activity counts. |
| **`/share/[slug]`** | **Public Itinerary Share** — Lightweight, high-performance public view of itineraries for external sharing. |

---

## 🏗️ System Architecture

```mermaid
graph TD
    subgraph Frontend["Frontend Layer (Next.js 16 App Router)"]
        UI["React 19 Server & Client Components"]
        Zustand["Zustand Global State Stores\n(Auth, Trips, UI, Theme)"]
        Canvas["WebGL Fluid & Three.js Canvas"]
        Styling["Tailwind CSS v4 + Glassmorphism Tokens"]
    end

    subgraph Middleware["Routing & Protection Layer"]
        Proxy["Next.js Middleware / Route Guards"]
    end

    subgraph DataLayer["Hybrid Data Adapter"]
        ClientAdapter["Supabase Client Adapter\n(lib/supabase/client.ts)"]
        MockDB["In-Memory Mock Database Fallback\n(lib/data/mock-db.ts)"]
    end

    subgraph Backend["Backend & Persistence"]
        SupabaseAuth["Supabase Authentication"]
        SupabaseDB["Supabase PostgreSQL Database\n(with Row-Level Security)"]
        SeedAPI["Database Seed API\n(/api/seed)"]
    end

    UI --> Zustand
    UI --> Canvas
    UI --> Styling
    Proxy --> Frontend
    Frontend --> ClientAdapter
    ClientAdapter -->|If Configured| SupabaseAuth
    ClientAdapter -->|If Configured| SupabaseDB
    ClientAdapter -->|Offline / Demo Fallback| MockDB
    SeedAPI --> SupabaseDB
    SeedAPI --> MockDB
```

---

## 💻 Technology Stack

| Category | Technology / Library | Purpose |
| :--- | :--- | :--- |
| **Core Framework** | [Next.js 16.3](https://nextjs.org/) (App Router, Turbopack) | Server-side rendering, static generation, API routes |
| **UI Library** | [React 19.2](https://react.dev/) | Declarative component-based user interface |
| **Language** | [TypeScript 5.0+](https://www.typescriptlang.org/) | End-to-end static type safety & data contracts |
| **Styling** | [Tailwind CSS v4](https://tailwindcss.com/) + Custom CSS | Design system tokens, glassmorphism, responsive utilities |
| **State Management** | [Zustand 5.0](https://github.com/pmndrs/zustand) | Client-side reactive global state (Auth, Trips, UI) |
| **Charts** | [Recharts 3.10](https://recharts.org/) | Interactive expense breakdown and budget donut charts |
| **Icons** | [Lucide React](https://lucide.dev/) | Clean, consistent vector icon set |
| **3D & Graphics** | [Three.js](https://threejs.org/) & `webgl-fluid` | Interactive fluid simulation & procedural visual canvas |
| **Database & Auth** | [Supabase](https://supabase.com/) | PostgreSQL database, Row Level Security, session auth |
| **Date Helpers** | [date-fns 4.4](https://date-fns.org/) | Comprehensive date manipulation and formatting |
| **Utilities** | `clsx`, `tailwind-merge`, `cva` | Dynamic class construction and variant management |

---

## 📁 Directory Structure

```text
globetrotter/
├── .vscode/                   # IDE configuration & Tailwind v4 lint rules
├── public/                    # Static assets, SVG icons, brand logo
│   ├── logo.png
│   ├── globe.svg
│   └── ...
├── src/
│   ├── app/                   # Next.js App Router routes & layouts
│   │   ├── (auth)/            # Authentication route group
│   │   │   ├── login/         # Sign-in page
│   │   │   └── signup/        # Sign-up page
│   │   ├── (main)/            # Authenticated application route group
│   │   │   ├── admin/         # Admin analytics dashboard
│   │   │   ├── calendar/      # Synchronized calendar schedule
│   │   │   ├── community/     # Social feed & discussions
│   │   │   ├── dashboard/     # Main command center
│   │   │   ├── explore/       # Global cities & city detail (/explore/[cityId])
│   │   │   ├── profile/       # User profile & achievement badges
│   │   │   └── trips/         # Trip hub, trip creation (/new), trip submodules:
│   │   │       ├── [tripId]/budget/     # Budget tracker & chart
│   │   │       ├── [tripId]/itinerary/  # Day-by-day planner
│   │   │       └── [tripId]/timeline/   # Chronological route timeline
│   │   ├── api/
│   │   │   └── seed/          # Database seeding endpoint
│   │   ├── share/
│   │   │   └── [slug]/        # Public itinerary shareable view
│   │   ├── globals.css        # Tailwind v4 @theme design tokens & custom styles
│   │   ├── layout.tsx         # Root layout with font imports & global providers
│   │   └── page.tsx           # Landing page with interactive hero
│   ├── components/
│   │   ├── navigation/        # Header, Sidebar, and Mobile navigation
│   │   └── ui/                # ThemeToggle, FluidBackground, VantaClouds
│   ├── lib/
│   │   ├── data/              # Curated datasets (cities, activities, mock DB)
│   │   ├── supabase/          # Supabase client, server, and middleware helpers
│   │   └── utils.ts           # Formatting, currency, date, and class utilities
│   ├── stores/                # Zustand state slices (auth, trips, ui, theme)
│   └── types/                 # Complete TypeScript data model definitions
├── supabase/
│   └── schema.sql             # Full PostgreSQL schema with tables, RLS & triggers
├── eslint.config.mjs          # ESLint configuration
├── next.config.ts             # Next.js build configuration
├── package.json               # Dependencies and build scripts
├── postcss.config.mjs         # PostCSS configuration for Tailwind v4
└── tsconfig.json              # TypeScript compiler configuration
```

---

## 🗄️ Database Schema & Models

GlobeTrotter comes with a complete PostgreSQL database schema ready for **Supabase**:

```text
 ┌──────────────┐       1:N      ┌──────────────┐       1:N      ┌──────────────────┐
 │   profiles   │───────────────<│    trips     │───────────────<│    trip_stops    │
 └──────────────┘                └──────────────┘                └──────────────────┘
        │                               │                                  │
        │ 1:N                           │ 1:N                              │ 1:N
        ▼                               ▼                                  ▼
 ┌──────────────┐                ┌──────────────┐                ┌──────────────────┐
 │community_posts│               │   expenses   │                │ stop_activities  │
 └──────────────┘                └──────────────┘                └──────────────────┘
                                                                           │
                                 ┌──────────────┐                          │ N:1
                                 │  activities  │>─────────────────────────┘
                                 └──────────────┘
                                        │
                                        │ N:1
                                        ▼
                                 ┌──────────────┐
                                 │    cities    │
                                 └──────────────┘
```

### Core Entities:
1. **`profiles`** — Extends Supabase `auth.users` with names, bio, avatar, country, and admin privileges.
2. **`cities`** — World destination catalog with coordinates, cost indices, popularity ratings, and imagery.
3. **`activities`** — Curated experiences per city categorized into *Sightseeing, Food, Adventure, Culture, Nightlife, etc.*
4. **`trips`** — User travel plans with start/end dates, cover image, status (*draft, upcoming, ongoing, completed*), total budget, and public share slug.
5. **`trip_stops`** — Ordered sequence of cities visited during a specific trip.
6. **`stop_activities`** — Planned activities scheduled for each trip stop with assigned time slots, notes, and estimated costs.
7. **`community_posts`** — User-published travel stories, tips, and photo updates with like counters.

---

## 🚀 Getting Started

### Prerequisites
- **Node.js**: `v18.18.0` or higher (Node.js 20+ recommended)
- **npm**, **pnpm**, or **yarn**
- **Git**

---

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/prathameshmowade/GlobeTrotter_Pragati2.0.git
   cd GlobeTrotter_Pragati2.0/globetrotter
   ```

2. **Install project dependencies:**
   ```bash
   npm install
   ```

---

### Environment Configuration

Create a `.env.local` file in the root of the `globetrotter` directory:

```env
# Supabase Configuration (Optional - falls back to Mock DB if omitted)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here

# Optional Service Role Key for administrative tasks
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
```

> **Note:** If Supabase credentials are not provided, the application will automatically activate its built-in **In-Memory Mock Database**, allowing full feature exploration and demonstration out of the box!

---

### Supabase Setup (Optional)

To connect your own Supabase instance:
1. Create a new project on [Supabase.com](https://supabase.com).
2. Open the **SQL Editor** in the Supabase Dashboard.
3. Paste and execute the contents of [`supabase/schema.sql`](supabase/schema.sql).
4. Run the seed endpoint by navigating to `http://localhost:3000/api/seed` in your browser to populate default cities and activities.

---

### Running the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to view the application.

---

### Building for Production

To create an optimized production build:

```bash
npm run build
npm run start
```

---

## 🔑 Demo Credentials

For quick testing and evaluation without registering a new account, use the following pre-configured credentials:

| Role | Email | Password | Access Level |
| :--- | :--- | :--- | :--- |
| **Demo Traveler** | `demo@globetrotter.app` | `demo12345` | Standard user with pre-loaded trips, itineraries & budget |
| **Admin User** | `admin@globetrotter.app` | `admin12345` | Full access including Admin Analytics Portal (`/admin`) |

*(You can also use the one-click **"Auto-Fill Demo Credentials"** button on the `/login` page).*

---

## 👥 Team & Contributors

Developed with ❤️ by:

- **[Prathamesh Mowade](https://github.com/prathameshmowade)** — *Full-Stack Architecture, Auth, Database Integration & APIs*
- **[Dhanshree Bhorkar](https://github.com/Dhanshree010)** — *Trip Hub, Itinerary Builder, Timeline & Component Architecture*
- **[Neha Ashok Musale](https://github.com/NehaMusale11)** — *Design System, Glassmorphism UI, Explore Module & Community Feed*
- **[Yash](https://github.com/Yash-k10)** — *Budget Analytics, Recharts Integration, State Management & Mock DB*

---

## 📄 License

This project is open-source and licensed under the [MIT License](LICENSE).
