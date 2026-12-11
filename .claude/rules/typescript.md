
# TypeScript Guidelines

## Type Safety

- Avoid `any`.
- Prefer explicit and meaningful types.
- Use interfaces for object contracts when appropriate.
- Use union types when they represent a finite set of possible values.
- Avoid unnecessary type assertions.

## Naming

- Use descriptive names.
- Use PascalCase for classes, interfaces, types and enums.
- Use camelCase for variables, methods and properties.
- Use kebab-case for filenames.

## Code Organization

- Keep functions small and focused.
- Avoid duplicated logic.
- Prefer early returns when they improve readability.
- Avoid deeply nested conditionals.
- Keep imports organized.
- For success paths you can also use toasts.

## Error Handling

- Handle errors explicitly.
- Do not silently swallow exceptions.
- Avoid exposing internal implementation details to users.
- Reuse existing error-handling patterns and interceptors.
- You can show errors to user using toasts or with error messages.

## Immutability

- Prefer immutable updates when working with arrays and objects.
- Avoid mutating shared state unexpectedly.
- Use readonly properties when they improve safety.
