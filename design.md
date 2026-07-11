# Circl Design System - Elegant Dark Theme

This document outlines the design language and styling rules used in the application. Apply these patterns consistently across new pages and components to maintain the refined, elegant dark theme.

## Colors & Surfaces

We use a layered, deep charcoal palette rather than pure black, accented by a single "warm" cream color.

- **Base Background**: `#0F0F10` 
  - Use for the main app background or page canvas.
- **Card Surfaces & Modals**: `#18181B`
  - Use for elevated elements like post cards, comment sections, and dialogs.
- **Nested Surfaces**: `#1C1C1F`
  - Use for inputs, textareas, and deeply nested blocks sitting inside card surfaces.
- **Dropdowns / Tooltips**: `#181818`

## Elevation & Shadows

Instead of harsh borders, we use soft, layered shadows to lift elements off the dark background.

- **Primary Surface Shadow**: `shadow-[0_1px_3px_rgba(0,0,0,0.4),_0_8px_24px_rgba(0,0,0,0.25)]`
  - Apply to `Card`, `DialogContent`, and main wrapper containers.

## Borders & Radii

Borders should be nearly invisible, acting as delicate hairlines rather than hard separations.

- **Border Radius**: 
  - `rounded-2xl` (16px) for major surfaces (Cards, Modals, main Input containers).
  - `rounded-xl` (12px) for inner elements (Buttons, nested textareas).
  - `rounded-full` for avatars and pill-shaped action buttons.
- **Hairline Borders (Dividers)**: `border-[rgba(255,255,255,0.06)]`
  - Use for separating list items, comments, or modal headers/footers.
- **Avatar Rings**: `border-[rgba(255,255,255,0.08)]`

## Typography & Text Colors

- **Primary Text**: `#F2F1ED`
  - Use for headings, body copy, and active states.
- **Secondary / Meta Text**: `#8B8B8F`
  - Use for timestamps, view counts, placeholder text, and inactive icons.
- **Headings**: Use `font-bold` or `font-semibold` with tighter tracking (`tracking-tight`) for an editorial feel.
- **Meta / Labels**: Often formatted as small text (`text-xs` or `text-[13px]`), sometimes with `uppercase` and bold weights for contrast against the muted color.

## Buttons & Interactive Elements

### 1. Primary Action Button (The "Warm" Accent)
Use sparingly for the primary action on a screen (e.g., "Post", "Create").
- **Background**: `#F9F3E9` (Hover: `#EDE5D5`)
- **Text Color**: `#18181B` (Dark text for contrast)
- **Glow Effect**: `shadow-[0_0_0_1px_rgba(249,243,233,0.15),_0_4px_12px_rgba(249,243,233,0.15)]`
- **Typography**: `font-bold text-[13px]` or `text-sm`.

### 2. Secondary Action Buttons
Used for standard actions (e.g., "Cancel", "Save").
- **Background**: `bg-white/5` (Hover: `bg-white/10`)
- **Text Color**: `text-white` or `text-[#F2F1ED]`
- **Styling**: `rounded-xl font-bold transition-all`

### 3. Ghost Buttons & Load More
Used for pagination or subtle actions.
- **Background**: `bg-transparent` (Hover: `bg-[rgba(255,255,255,0.02)]`)
- **Border**: `border border-[rgba(255,255,255,0.06)]`
- **Text Color**: `text-[#8B8B8F]` (Hover: `text-[#F9F3E9]`)
- **Shadow**: `shadow-[0_1px_3px_rgba(0,0,0,0.4)]`

## Icons

We use Lucide React icons with a delicate stroke weight to match the typography.
- **Stroke Width**: Always set `strokeWidth={1.5}`.
- **Default State**: `text-[#8B8B8F]` (Secondary Text).
- **Hover/Active State**: Transitions to `text-[#F9F3E9]` (The warm cream color) for a subtle glow effect.

## Layout & Spacing

- **Breaks over Dividers**: When possible, use generous whitespace (e.g., `mt-6`) to separate distinct sections rather than drawing a horizontal line.
- **Alignment**: Keep avatars aligned strictly with the top of text boxes or usernames for a clean, modern grid (like Twitter/X or modern chat UIs).
