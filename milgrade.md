# WiFi Hotspot – Upgrade to Next.js 15.x, Tailwind CSS v4, and TypeScript

> **Goal**: Migrate the existing Next.js 14.2 app (JavaScript + Tailwind v3) to **Next.js 15.x**, **Tailwind CSS v4**, and **TypeScript** with minimal downtime. This document is the single source of truth (SoT) for tasks, rules, and commands. Follow it top‑to‑bottom.

> **Note on versions**: Use the **latest 15.x** release (`next@latest`). At the time of writing, 15.5.x is current. If “15.6” isn’t published, stick with the latest 15.x. Do not block the upgrade waiting for a specific patch number.

---

## 0) At‑a‑glance migration plan

* [ ] Create `feat/next15-tailwind4-ts` branch
* [ ] Ensure Node.js ≥ **20** (recommended 20.x/22.x LTS)
* [ ] Run **Tailwind v4 Upgrade Tool** (`npx @tailwindcss/upgrade`) on a throwaway copy to preview changes
* [ ] Upgrade core deps to Next 15.x + React 19 (App Router) or keep React 18 if Pages Router remains (we use App Router)
* [ ] Install **Tailwind v4** and update PostCSS to `@tailwindcss/postcss`
* [ ] Convert project to **TypeScript** (add `tsconfig.json`, rename files, fix types)
* [ ] Replace legacy Tailwind v3 patterns (e.g., `@tailwind` directives, `shadow-sm` scale changes) with v4
* [ ] Replace `tailwindcss-animate` with a v4‑compatible animation utility
* [ ] Validate SSR/Node runtime for `mongoose`, `sharp`, and `node-routeros`
* [ ] Update PWA config (next‑pwa) and re‑generate SW
* [ ] End‑to‑end QA checklist (light/dark theme, forms, charts, PWA offline, auth, routeros ops)

---

## 1) Environment

* **Node.js**: Use **≥ 20.0.0** (recommend 20.x LTS or 22.x).
* **Package manager**: npm ≥ 9 (or pnpm/yarn, adapt commands).
* **Browsers**: Tailwind v4 targets **Chrome 111+**, **Safari 16.4+**, **Firefox 128+**. If you must support older browsers, keep Tailwind v3.

---

## 2) Upgrade dependencies

Update `package.json` (only showing relevant fields). Keep versions “latest 15.x/4.x” rather than pinning minor/patch:

```jsonc
{
  "engines": {
    "node": ">=20.0.0"
  },
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint .",
    "lint:fix": "eslint . --fix"
  },
  "dependencies": {
    "next": "^15.0.0",           // installs the latest 15.x
    "react": "^19.0.0",          // App Router on React 19; if you keep Pages Router you may stay on 18.x temporarily
    "react-dom": "^19.0.0",

    // UI + styling
    "tailwindcss": "^4.0.0",
    "@tailwindcss/postcss": "^4.0.0",

    // keep your app deps
    "@ducanh2912/next-pwa": "^10",
    "@hookform/resolvers": "^3",
    "@radix-ui/react-dialog": "^1",
    "@radix-ui/react-dropdown-menu": "^2",
    "@radix-ui/react-label": "^2",
    "@radix-ui/react-progress": "^1",
    "@radix-ui/react-select": "^2",
    "@radix-ui/react-separator": "^1",
    "@radix-ui/react-slot": "^1",
    "@radix-ui/react-switch": "^1",
    "@radix-ui/react-tabs": "^1",
    "@radix-ui/react-tooltip": "^1",
    "@tabler/icons-react": "^3",
    "@tanstack/react-table": "^8",
    "axios": "^1",
    "bcryptjs": "^2",
    "browser-image-compression": "^2",
    "class-variance-authority": "^0.7",
    "cloudinary": "^2",
    "clsx": "^2",
    "cmdk": "^1",
    "framer-motion": "^11",
    "input-otp": "^1",
    "jose": "^5",
    "lucide-react": "^0.4",
    "moment": "^2",
    "mongoose": "^8",
    "next-themes": "^0.3.0",
    "node-routeros": "^1.6.9",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "react-dropzone": "^14",
    "react-hook-form": "^7",
    "recharts": "^2",
    "sharp": "^0.33",
    "sonner": "^1",
    "source-map-support": "^0.5",
    "tailwind-merge": "^2",
    "uuid": "^10",
    "zod": "^3"
  },
  "devDependencies": {
    "@types/bcryptjs": "^2",
    "@types/node": "^22",
    "@types/react": "^18",
    "@types/react-dom": "^18",
    "@types/uuid": "^10",
    "eslint": "^9",
    "eslint-config-next": "^15.0.0",
    "postcss": "^8"
  }
}
```

> **Animation plugin**: Tailwind v4 removed the JS config; many v3 plugins aren’t compatible. Replace `tailwindcss-animate` with a v4‑ready option (see §6.4).

**Commands**

```bash
# Upgrade core
npm i -S next@latest react@latest react-dom@latest

# Tailwind v4 + PostCSS plugin
npm i -D tailwindcss@latest @tailwindcss/postcss postcss@latest

# TypeScript toolchain
npm i -D typescript @types/node @types/react @types/react-dom

# Optional (switch animation utilities)
# one of these:
npm i -D tailwind-animate          # or
npm i -D tw-animate-css            # or
npm i -D tailwindcss-animated
```

---

## 3) Tailwind CSS v4 migration

### 3.1 Replace `@tailwind` with `@import`

Tailwind v4 is **CSS‑first**. Replace your old `globals.css` content:

**Before (v3)**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

**After (v4)**

```css
/* app/globals.css */
@import "tailwindcss";
```

### 3.2 Map shadcn‑style CSS variables using `@theme`

Tailwind v4 exposes theme tokens via `@theme`. Keep your existing `:root` / `.dark` variables, then map them to Tailwind’s `--color-*` tokens so classes like `bg-background` and `text-foreground` keep working.

```css
/* app/globals.css */
@import "tailwindcss";

/* 1) Your raw variables (from Tailwind v3 setup) */
:root {
  --background: 0 0% 100%;
  --foreground: 224 71.4% 4.1%;
  --card: 0 0% 100%;
  --card-foreground: 224 71.4% 4.1%;
  --popover: 0 0% 100%;
  --popover-foreground: 224 71.4% 4.1%;
  --primary: 220.9 39.3% 11%;
  --primary-foreground: 210 20% 98%;
  --secondary: 220 14.3% 95.9%;
  --secondary-foreground: 220.9 39.3% 11%;
  --muted: 220 14.3% 95.9%;
  --muted-foreground: 220 8.9% 46.1%;
  --accent: 220 14.3% 95.9%;
  --accent-foreground: 220.9 39.3% 11%;
  --destructive: 0 84.2% 60.2%;
  --destructive-foreground: 210 20% 98%;
  --border: 220 13% 91%;
  --input: 220 13% 91%;
  --ring: 224 71.4% 4.1%;
  --radius: 0.5rem;
  --chart-1: 12 76% 61%;
  --chart-2: 173 58% 39%;
  --chart-3: 197 37% 24%;
  --chart-4: 43 74% 66%;
  --chart-5: 27 87% 67%;
}

.dark {
  --background: 224 71.4% 4.1%;
  --foreground: 210 20% 98%;
  --card: 224 71.4% 4.1%;
  --card-foreground: 210 20% 98%;
  --popover: 224 71.4% 4.1%;
  --popover-foreground: 210 20% 98%;
  --primary: 210 20% 98%;
  --primary-foreground: 220.9 39.3% 11%;
  --secondary: 215 27.9% 16.9%;
  --secondary-foreground: 210 20% 98%;
  --muted: 215 27.9% 16.9%;
  --muted-foreground: 217.9 10.6% 64.9%;
  --accent: 215 27.9% 16.9%;
  --accent-foreground: 210 20% 98%;
  --destructive: 0 70.8% 45.6%;
  --destructive-foreground: 210 20% 98%;
  --border: 215 27.9% 16.9%;
  --input: 215 27.9% 16.9%;
  --ring: 216 12.2% 83.9%;
  --chart-1: 220 70% 50%;
  --chart-2: 160 60% 45%;
  --chart-3: 30 80% 55%;
  --chart-4: 280 65% 60%;
  --chart-5: 340 75% 55%;
}

/* 2) Map to Tailwind v4 tokens using @theme */
@theme inline {
  /* Colors */
  --color-background: hsl(var(--background));
  --color-foreground: hsl(var(--foreground));
  --color-card: hsl(var(--card));
  --color-card-foreground: hsl(var(--card-foreground));
  --color-popover: hsl(var(--popover));
  --color-popover-foreground: hsl(var(--popover-foreground));
  --color-primary: hsl(var(--primary));
  --color-primary-foreground: hsl(var(--primary-foreground));
  --color-secondary: hsl(var(--secondary));
  --color-secondary-foreground: hsl(var(--secondary-foreground));
  --color-muted: hsl(var(--muted));
  --color-muted-foreground: hsl(var(--muted-foreground));
  --color-accent: hsl(var(--accent));
  --color-accent-foreground: hsl(var(--accent-foreground));
  --color-destructive: hsl(var(--destructive));
  --color-destructive-foreground: hsl(var(--destructive-foreground));
  --color-border: hsl(var(--border));
  --color-input: hsl(var(--input));
  --color-ring: hsl(var(--ring));

  /* Radii (v4 uses named radius scale) */
  --radius-xs: calc(var(--radius) - 4px);
  --radius-sm: calc(var(--radius) - 2px);
  --radius-md: var(--radius);
  --radius-lg: calc(var(--radius) + 4px);
  --radius-xl: calc(var(--radius) + 8px);

  /* Custom chart colors (optional mapping) */
  --color-chart-1: hsl(var(--chart-1));
  --color-chart-2: hsl(var(--chart-2));
  --color-chart-3: hsl(var(--chart-3));
  --color-chart-4: hsl(var(--chart-4));
  --color-chart-5: hsl(var(--chart-5));
}

/* 3) Base resets that rely on tokens */
* { border-color: var(--color-border); }
body { background: var(--color-background); color: var(--color-foreground); }
```

### 3.3 PostCSS config (if using PostCSS)

Create/update `postcss.config.mjs`:

```js
export default {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};
```

> Remove `postcss-import` and `autoprefixer` — v4 handles imports and prefixing.

### 3.4 Class name changes you **must** sweep

Search & replace across the repo:

* `shadow-sm` → `shadow-xs`, `shadow` (bare) → `shadow-sm`
* `rounded-sm` → `rounded-xs`, `rounded` (bare) → `rounded-sm`
* `blur-sm` → `blur-xs`, `blur` (bare) → `blur-sm`
* `outline-none` → `outline-hidden` (and use `outline-none` only when you truly want no outline)
* `ring` (bare) → `ring-3` and re‑add explicit color where relied on implicit blue
* Prefer `gap-*` over complex `space-x/y-*` usages

### 3.5 Animations (v4‑compatible)

Pick one strategy:

* **CSS‑first** (recommended): add keyframes/tokens in `@theme` and use `--animate-*` tokens. Example:

  ```css
  @theme {
    --animate-accordion-down: accordion-down 0.2s ease-out;
    --animate-accordion-up: accordion-up 0.2s ease-out;

    @keyframes accordion-down { from { height: 0 } to { height: var(--radix-accordion-content-height) } }
    @keyframes accordion-up { from { height: var(--radix-accordion-content-height) } to { height: 0 } }
  }
  ```
* **Drop‑in utility**: install **one** of: `tailwind-animate`, `tw-animate-css`, or `tailwindcss-animated`, then import it in `globals.css` after Tailwind:

  ```css
  @import "tailwindcss";
  @import "tw-animate-css"; /* or: tailwind-animate / tailwindcss-animated */
  ```

---

## 4) Convert the codebase to **TypeScript**

### 4.1 Add `tsconfig.json`

Create `tsconfig.json` with strict, app‑router‑friendly defaults:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2023", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "jsx": "react-jsx",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitOverride": true,
    "exactOptionalPropertyTypes": true,
    "skipLibCheck": true,
    "allowJs": false,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "baseUrl": ".",
    "paths": { "@/*": ["./src/*"] }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx"],
  "exclude": ["node_modules"]
}
```

Create `next-env.d.ts` (auto‑generated by Next typically):

```ts
/// <reference types="next" />
/// <reference types="next/image-types/global" />
```

### 4.2 File renames & rules

* Rename all React files to `.tsx`; utilities to `.ts`.
* Add explicit component prop types:

  ```tsx
  type Props = { children?: React.ReactNode; className?: string }
  export default function Card({ children, className }: Props) { /*...*/ }
  ```
* Server code (DB, `node-routeros`, `sharp`) must live in server files only (`app/(server)/...`, route handlers, or server actions). Mark client components with `'use client'` at top.
* Type your forms and schemas:

  * Use **Zod** schemas → `z.infer<typeof schema>` for form types.
  * `react-hook-form` generics: `useForm<FormValues>()`.
* Mongoose models:

  ```ts
  import { Model, Schema, model, models } from "mongoose";
  export interface UserDoc { email: string; name?: string }
  const UserSchema = new Schema<UserDoc>({ email: String, name: String });
  export default (models.User as Model<UserDoc>) || model<UserDoc>("User", UserSchema);
  ```
* API route handlers (App Router):

  ```ts
  // app/api/foo/route.ts
  import { NextRequest } from "next/server";
  ```
