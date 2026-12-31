# 🔬 Skin Lesion Detection — AI-Powered Skin Health App

A mobile-first web app for **AI-assisted skin lesion analysis** — scan a skin lesion, track your history, learn from educational content, and find dermatologists.


---

## ✨ Features Overview

### 🤖 1. AI Lesion Analysis

- Guided analysis flow (`AppFlow`) for scanning skin lesions.
- Dedicated "About AI" page explaining how the AI works.

### 🕐 2. Scan History

- Full history of past scans with detail views (`/history`, `/history/[id]`).
- Track changes over time.

### 📄 3. PDF Report Export

- Export analysis reports as PDF with **jsPDF** and **html2canvas**.

### 👩‍⚕️ 4. Dermatologist Directory

- Browse dermatologist profiles (`/dermatologists`, `/dermatologists/[id]`).

### 📚 5. Learn

- Educational blog with article pages (`/blog`, `/blog/[id]`).
- Categories for browsing conditions and topics (`/categories`, `/categories/[id]`).

### 🔍 6. Search & Notifications

- Search across content, dermatologists, and history.
- Notifications feed for updates.

### 👤 7. Profile & Settings

- User profile with edit screen, settings, and theme preferences.
- Sign-in and sign-up flows.

### 📱 8. Mobile-First Experience

- Bottom navigation bar and app-like flows, designed mobile-first.

---

## 🛠️ Technology Stack

| Layer | Technology |
| --- | --- |
| **Framework** | Next.js 16 (App Router, Turbopack) |
| **Language** | TypeScript |
| **Styling** | Tailwind CSS v4 |
| **Animations** | Framer Motion |
| **PDF Export** | jsPDF, html2canvas |
| **Theming** | next-themes (dark/light mode) |
| **Icons** | Lucide React |

---

## 📂 Project Structure

```
skin-lesion-detection-webapp/
├── src/
│   ├── app/
│   │   ├── page.tsx            # Home / analysis entry
│   │   ├── about-ai/           # How the AI works
│   │   ├── history/            # Scan history & details
│   │   ├── dermatologists/     # Dermatologist directory
│   │   ├── blog/               # Educational articles
│   │   ├── categories/         # Condition categories
│   │   ├── search/             # Search
│   │   ├── notifications/      # Notifications feed
│   │   ├── profile/            # Profile & edit
│   │   ├── settings/           # Settings
│   │   ├── sign-in/ & sign-up/ # Authentication
│   │   └── layout.tsx          # Root layout
│   ├── components/             # AppFlow, BottomNavigation
│   ├── context/                # Auth & UI context
│   ├── providers/              # App providers
│   └── lib/                    # Data & utilities
└── public/                     # Static assets
```

---

## 🚦 Getting Started

### 1. Prerequisites

- **Node.js**: `v18.17+` or `v20+` recommended
- **Package Manager**: `npm`, `yarn`, `pnpm`, or `bun`

### 2. Clone the Repository

```bash
git clone https://github.com/pronoy656/skin-lesion-detection-webapp.git
cd skin-lesion-detection-webapp
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Build for Production

```bash
npm run build
npm run start
```

---

## ⚠️ Medical Disclaimer

This app is for educational purposes only and does not provide medical advice, diagnosis, or treatment. Always consult a qualified dermatologist for medical concerns.

---

## 🔮 Roadmap

- [ ] Connect a live AI analysis API for real lesion detection
- [ ] Replace local data (`src/lib/data.ts`) with a backend API
- [ ] Appointment booking with dermatologists
