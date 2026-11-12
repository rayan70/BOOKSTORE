# Librairie Arij — Design System (MASTER)

Source of truth for every page. A file in `pages/<page>.md` overrides these rules for that page only.

Built with the ui-ux-pro-max skill. The skill's generated palette (indigo + Comic Neue) was **rejected** because it
contradicts the brief (orange + navy, trustworthy for all ages). Kept from the skill: Minimalism / Swiss style,
the "Corporate Trust" font pairing (Lexend + Source Sans 3, chosen for readability), subtle motion, and its checklist.

## Principles
1. **Simplicity first** — a parent reaches the right book in ≤ 4 taps (Niveau → Année → [Section] → Matière).
2. **Curriculum is the navigation** — levels, years and sections organise everything.
3. **Honest data** — never invent editions, curriculum references or endorsements. Product data comes from the bookstore.
4. **Mobile first** — design at 375px, enhance at `sm` 640 / `md` 768 / `lg` 1024 / `xl` 1280.

## Colors (tokens live in `app/globals.css`)
| Token | Hex | Use | Contrast |
|---|---|---|---|
| `--color-brand` | `#C2410C` | Primary buttons, links, active chips | white text 5.2:1 ✅ |
| `--color-brand-strong` | `#9A3412` | Hover / pressed | white text 7.3:1 ✅ |
| `--color-brand-soft` | `#FFEDD5` | Tinted backgrounds, badges | navy text ✅ |
| `--color-accent` | `#F97316` | Decorative only (illustration, dots). Never text on white. | — |
| `--color-ink` | `#14213D` | Headings, body text (dark navy) | 15:1 on paper ✅ |
| `--color-ink-muted` | `#4A5568` | Secondary text | 7:1 on paper ✅ |
| `--color-paper` | `#FFFBF5` | Page background (warm white) | — |
| `--color-card` | `#FFFFFF` | Cards, panels | — |
| `--color-line` | `#EADFD2` | Borders, dividers | — |
| `--color-success` | `#15803D` | In stock | ✅ |
| `--color-danger` | `#B91C1C` | Errors, out of stock | ✅ |

Level colours (cards and badges): Primaire `#0E7490` (teal), Collège `#6D28D9` (violet), Lycée `#1D4ED8` (blue). They are always paired with a text label, never used alone.

## Typography
- Headings: **Lexend** 600/700. Body: **Source Sans 3** 400/600. Both loaded through `next/font/google`.
- Body 16px, line-height 1.6. Never under 14px for content text, 12px only for badges.
- Prices use tabular numbers, formatted `12,500 DT` (3 decimals, Tunisian dinar).

## Shape & depth
- Radius: cards `rounded-2xl`, buttons and chips `rounded-full` or `rounded-xl`, inputs `rounded-xl`.
- Shadows: `shadow-sm` at rest, `shadow-md` on hover. No heavy or coloured shadows.

## Components
- **Chip / choice button**: min height 44px, `aria-pressed`, selected state = brand fill + check icon (not colour only).
- **Primary button**: brand fill, white text, 48px tall on mobile.
- **Book card**: cover (3:4, reserved space), level/year badge, title (2 lines max), subject, price, add-to-cart.
- **Book cover**: real image when `coverImage` is provided; otherwise a generated typographic cover (no stock imagery).

## Motion
- 150–250ms colour/shadow transitions only. No scroll-jacking, no parallax.
- Everything respects `prefers-reduced-motion`.

## Accessibility checklist
- [ ] Lucide SVG icons only, no emoji icons; icon-only buttons have `aria-label`
- [ ] Visible focus ring (`focus-visible:outline`) on every interactive element
- [ ] Text contrast ≥ 4.5:1
- [ ] Touch targets ≥ 44×44px
- [ ] Form fields have visible labels, errors next to the field
- [ ] Cart count and finder results announced via `aria-live`
- [ ] Works at 375 / 768 / 1024 / 1440 with no horizontal scroll
