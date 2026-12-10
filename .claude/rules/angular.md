
# Angular Guidelines

## Components

- Prefer standalone components.
- Keep components focused on a single responsibility.
- Use separate HTML and SCSS files when that is consistent with the surrounding feature.
- Avoid putting complex business logic directly inside templates.
- Prefer typed inputs and outputs.
- Use Angular lifecycle hooks only when necessary.

## Reactivity

- Prefer Signals for component state.
- Use `computed()` for derived state.
- Use `effect()` only for synchronizing side effects.
- Avoid using effects when a computed signal or direct state update is sufficient.
- Use RxJS for asynchronous operations, HTTP requests and event streams.
- Avoid unnecessary conversions between Signals and Observables.

## Templates

- Prefer Angular built-in control flow:
  - `@if`
  - `@else`
  - `@for`
  - `@switch`

- Always provide a meaningful tracking expression in `@for`.
- Avoid complex expressions in templates.
- Use `async` pipe or Signals appropriately for reactive data.

## Dependency Injection

- Prefer the `inject()` function when consistent with the existing code.
- Use `providedIn: 'root'` for application-wide services when appropriate.
- Avoid duplicating services with overlapping responsibilities.

## Routing

- Preserve lazy loading where it already exists.
- Use route guards for access control.
- Do not duplicate authorization logic unnecessarily between components and guards.

## SSR

- Keep server-side rendering compatibility in mind.
- Avoid direct access to browser-only APIs during server rendering.
- Use Angular-supported mechanisms when browser-specific behavior is required.
