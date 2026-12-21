# SoloNova Design System

## 1. Visual Direction

SoloNova uses a **light theme by default** inspired by editorial corporate clarity and disciplined SaaS ergonomics:
- Generous whitespace and calm neutral surfaces
- Forest green primary actions and structural accents
- Champagne gold reserved selectively for refined highlights and tier accents
- Subtle borders and restrained elevation (no heavy drop shadows, neon glows, or cluttered gradients)
- Brand-led anonymous public identity — no founder names or photos

## 2. Official Colour Palette

All tokens are defined in `tailwind.config.ts` and `src/app/globals.css`.

| Token Name | CSS Variable | Tailwind Class | Hex | Usage |
|---|---|---|---|---|
| Primary forest green | `--sn-forest` | `forest` | `#145C45` | Primary buttons, active navigation, key icons |
| Deep forest green | `--sn-forest-deep` | `forest-deep` | `#103F32` | Display headings, hover state for primary actions, strong anchors |
| Champagne gold | `--sn-champagne` | `champagne` | `#C6A15B` | Selective accents, eyebrows, premium highlights |
| Soft champagne | `--sn-champagne-soft` | `champagne-soft` | `#F7F2E8` | Subtle accent pills and highlight surfaces |
| Pure white | `--sn-white` | `surface-white` | `#FFFFFF` | Primary page canvas, cards, modals |
| Secondary background | `--sn-secondary-bg` | `surface-secondary` | `#F7F9F8` | Alternating sections, subtle cards, footers |
| Sidebar background | `--sn-sidebar-bg` | `surface-sidebar` | `#F9FAF9` | Application dashboard sidebars |
| Primary text | `--sn-text-primary` | `ink-primary` | `#202B27` | Body copy and primary UI labels |
| Secondary text | `--sn-text-secondary` | `ink-secondary` | `#65736D` | Supporting copy and metadata |
| Muted text | `--sn-text-muted` | `ink-muted` | `#89958F` | Captions, placeholders, timestamps |
| Borders | `--sn-border` | `border` | `#E5EAE7` | Card edges, table dividers, inputs |
| Hover background | `--sn-hover-bg` | `surface-hover` / `forest-soft` | `#F0F6F3` | Row/item hover states |
| Success | `--sn-success` | `status-success` | `#23845B` | Verified states, approvals |
| Warning | `--sn-warning` | `status-warning` | `#D99A32` | Pending review, low-confidence notices |
| Error | `--sn-error` | `status-error` | `#C84D4D` | Failures, validation errors |

## 3. Typography

- **Sans-serif (UI & Body):** `Inter` via `next/font/google` (`--font-inter`)
- **Serif (Editorial Display Headings):** `Playfair Display` via `next/font/google` (`--font-playfair`)
- **Naming Rule:** Always write **SoloNova** as one word with capital `S` and capital `N`. Tagline: **Where Influence Meets Intelligence.**

## 4. Responsive Principles

- Mobile-first breakpoints (`sm`, `md`, `lg`, `xl`)
- No horizontal overflow on mobile (`overflow-x: hidden` guardrail on body plus fluid grids/containers)
- Forms, tables, cards, modals, and navigation designed for touch and narrow viewports from Phase 2 onward

## 5. Planned Component Library (Phase 2)

To be built in `src/components/ui/` and `src/components/layout/`:
- Brand mark / Logo
- Header & responsive mobile drawer
- Footer
- Button & LinkButton
- Card
- Input, Textarea, Select, Field wrapper
- Badge & Status pill
- Modal / Dialog
- Tabs
- Table wrapper (with responsive scroll)
- Alert / Callout
- Skeleton / Loading state
- Empty state
