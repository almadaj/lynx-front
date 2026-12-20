
# Styling Guidelines

## General

- Use SCSS.
- Follow the existing visual identity of Lynx.
- Prefer consistency with existing components over introducing new visual patterns.
- Avoid unnecessary global styles.
- Keep styles scoped to their components whenever possible.

## Angular Material

- Prefer Angular Material components when appropriate.
- The Material theme in `src/styles.scss` uses the brand palette, with `primary` overridden to `#6663d9`. Material buttons and form controls are already on-brand, so do not recolor them per component.
- Do not wrap custom cards in `mat-card`; its own background and shadow conflict with the `card` mixin.
- Customize Material components carefully.
- Avoid unnecessary overrides of internal Material classes.
- Reuse existing design patterns before creating new ones.

## Visual Identity

The visual reference for the app is `features/home/dashboard/student-dashboard`.

Core colors:

- Lavender backgrounds: `#f0efff`
- Dark navy: `#20234a`
- Primary purple: `#6663d9`

## Design Tokens and Mixins

Global SCSS partials live in `src/app/shared/styles/` and are resolved through
`stylePreprocessorOptions.includePaths` in `angular.json`, so import them by name:

```scss
@use 'tokens' as *;
@use 'mixins' as *;
```

- `_tokens.scss`: colors (`$primary`, `$navy`, `$lavender`, `$text-*`, `$border`, `$danger`, `$success`), the pastel `$tones` map (`blue`, `green`, `yellow`, `pink`, `purple`, `red`), radii, shadow, focus ring and transition.
- `_mixins.scss`: `card`, `hover-lift`, `eyebrow`, `page-heading`, `icon-blob`, `pill-button`, `badge` and `tone`.
- `_theme-colors.scss`: Material M3 palette generated from `#6663d9` with `ng generate @angular/material:theme-color`. Do not edit by hand; regenerate it instead.

Rules:

- Use tokens instead of hardcoded hex values in new or changed styles.
- Add a new token only when the value is genuinely reused; do not create near-duplicate shades.
- For several badge variants, apply `badge` once on the base selector and `tone` per variant, to keep component CSS under the 4kB budget.
- `icon-blob` expects a wrapper around `mat-icon`. When the `mat-icon` itself is the blob, set its `font-size` directly.

## Page Patterns

Follow the student-dashboard structure for new pages:

- Page container with `$lavender` background and `$radius-xl`, holding white cards (`card` mixin).
- Header with eyebrow + `h1` + subtitle (`page-heading` mixin).
- Icons inside soft blobs (`icon-blob`), not bare.
- Pill-shaped badges and buttons.
- Subtle hover elevation on clickable cards (`hover-lift`).
- Purple-tinted grays (`$text-secondary`, `$text-tertiary`) instead of neutral grays.

## Breakpoints

Breakpoints are tokens in `_tokens.scss`. The approach is desktop-first, so use `max-width`:

| Token            | Value  | Target              |
| ---------------- | ------ | ------------------- |
| `$breakpoint-xs` | 480px  | Small phones        |
| `$breakpoint-sm` | 600px  | Phones              |
| `$breakpoint-md` | 900px  | Tablets             |
| `$breakpoint-lg` | 1100px | Small laptops       |

```scss
@media (max-width: $breakpoint-sm) {
    .card {
        padding: 16px;
    }
}
```

- Use the tokens instead of hardcoded pixel values in new or changed media queries.
- Do not create one-off breakpoints. If a layout breaks between tokens, adjust the layout (`flex-wrap`, `minmax`, `auto-fit`) before adding a value.
- Multi-column grids should collapse to one column at `$breakpoint-md`.
- At `$breakpoint-sm`, reduce page padding and gaps, card padding (16px) and the `h1` size (about 24px), and stack horizontal groups (header + actions, identity rows) when they do not fit.
- Prefer intrinsic layouts (`repeat(auto-fit, minmax(...))`) for lists of info items, so wide screens use horizontal space instead of growing vertically.
- Keep closed modals (`app-common-modal`) out of flex/grid containers that use `gap`: even when empty they count as items and add blank space.

## Layout

- Prefer responsive layouts.
- Avoid unnecessary page scrolling.
- Keep spacing and alignment consistent.
- Consider the existing dashboard layout when creating new pages.

## Components

- Keep styles readable and organized.
- Avoid excessive nesting in SCSS.
- Avoid duplicating styles across components when a genuinely shared style is appropriate.
