# ClassScan Landing Page - Integration Guide

This document provides step-by-step instructions for integrating the landing page into your existing project.

## 📁 Files Created

### Pages
| File | Purpose |
|------|---------|
| `src/pages/LandingPage.tsx` | Main landing page component that assembles all sections |

### Landing Components (`src/components/landing/`)
| File | Purpose |
|------|---------|
| `Navbar.tsx` | Sticky navigation bar with logo, links, and auth buttons |
| `Hero.tsx` | Hero section with headline, CTA, and stats counters |
| `RotatingSphere.tsx` | Animated 3D sphere visual (canvas-based) |
| `GridBackground.tsx` | Animated scanning grid background effect |
| `ParticleOverlay.tsx` | Floating particle network animation |
| `DecryptedText.tsx` | "Hacker-style" text reveal animation |
| `StatsCounter.tsx` | Animated number counter with easing |
| `ProfileCard.tsx` | Glass-style student profile card |
| `FeaturesGrid.tsx` | Feature cards grid with hover effects |
| `DemoGrid.tsx` | Interactive demo section with class selection |
| `Footer.tsx` | Page footer with links and social icons |

## 🛠️ Installation Steps

### 1. Install Dependencies

```bash
npm install framer-motion
```

### 2. Routing Configuration

The landing page is already integrated at the `/` route. The routing in `src/App.tsx` is configured as:

```tsx
import LandingPage from "./pages/LandingPage";

// Routes
<Route path="/" element={<LandingPage />} />
<Route path="/login" element={<Login />} />
<Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
```

### 3. Navigation Links

All navigation links are configured as follows:
- **Logo** → `/` (landing page)
- **Login button** → `/login`
- **Sign Up button** → `/login`
- **Get Started CTA** → `/login`
- **Section links** → Anchor scrolls (`#features`, `#demo`, `#stats`)

## 🎨 Tailwind Configuration

The following animations are added to `tailwind.config.ts`:

```ts
extend: {
  animation: {
    "gradient-x": "gradient-x 3s ease infinite",
    "border-glow": "border-glow 2s ease-in-out infinite",
    "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
  },
  keyframes: {
    "gradient-x": {
      "0%, 100%": { backgroundPosition: "0% 50%" },
      "50%": { backgroundPosition: "100% 50%" },
    },
    "border-glow": {
      "0%, 100%": { opacity: "0.5" },
      "50%": { opacity: "1" },
    },
  },
}
```

## ♿ Accessibility

### Reduced Motion Support
All animations respect `prefers-reduced-motion`:
- Canvas animations become static
- CSS animations are disabled or simplified
- Decorative elements show static fallbacks

### ARIA Attributes
- All decorative visuals have `aria-hidden="true"`
- Navigation is keyboard accessible
- Proper heading hierarchy maintained

## 🔧 Customization

### Changing Colors
Edit the CSS variables in `src/index.css`:
```css
:root {
  --primary: 187 85% 53%;      /* Cyan-400 */
  --background: 222 47% 6%;    /* Dark blue-gray */
}
```

### Modifying Features
Edit the `features` array in `src/components/landing/FeaturesGrid.tsx`

### Updating Stats
Modify the `StatsCounter` components in `src/pages/LandingPage.tsx` and `src/components/landing/Hero.tsx`

### Demo Data
Edit `demoClasses` and `demoStudents` arrays in `src/components/landing/DemoGrid.tsx`

## 🚀 Running Locally

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## 📝 Notes

- The landing page is fully responsive (mobile-first design)
- All components use Tailwind CSS semantic tokens from the design system
- No existing components in `src/components/ui/` were modified
- The landing page works alongside the existing React + Firebase setup

## 🔗 Component Imports

If you need to use individual components elsewhere:

```tsx
import Hero from "@/components/landing/Hero";
import FeaturesGrid from "@/components/landing/FeaturesGrid";
import StatsCounter from "@/components/landing/StatsCounter";
import ProfileCard from "@/components/landing/ProfileCard";
```
