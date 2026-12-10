
# Lynx Frontend

## Project Overview

Lynx is an educational platform focused on language proficiency exams and institutional management.
Lynx is repository name but for branding its call ploomi

The frontend is responsible for providing the user interface for students, teachers, headteachers, principals and administrators.

## Technology Stack

- Angular 21
- TypeScript
- Angular Material
- RxJS
- Angular Signals
- SCSS
- Angular SSR

The backend is a separate Spring Boot application.

## Project Structure

The current application structure is organized as follows:

- `core/`: application-wide infrastructure, guards, interceptors and validators.
- `features/`: application features and their respective pages and components.
- `shared/`: reusable components, utilities, enums and shared functionality.
- `services/`: application services, API integrations and external integrations.
- `models/`: application data models.
- `environments/`: environment-specific configuration.

Do not assume this structure must be refactored. Preserve the existing organization unless explicitly asked to change it.

## Development Guidelines

- Prefer Angular standalone components.
- Use Angular Signals for local and shared reactive state when appropriate.
- Use RxJS for asynchronous streams and HTTP operations.
- Prefer Angular's built-in control flow (`@if`, `@for`, `@switch`).
- Use Angular Material when it fits the existing interface.
- Keep components focused on presentation and interaction.
- Avoid unnecessary abstractions and premature generalization.
- Follow the existing patterns before introducing new ones.

## Code Conventions

- Use single quotes in TypeScript.
- Do not use semicolons in TypeScript.
- Use descriptive names for variables, methods and components.
- Keep naming consistent with the surrounding code.
- Prefer explicit types when they improve readability.
- Avoid `any` whenever possible.

## Working With the Project

Before implementing a change:

1. Inspect the relevant files.
2. Understand the existing implementation.
3. Identify the smallest change that solves the problem.
4. Preserve existing behavior unless the task requires changing it.
5. Explain architectural decisions when introducing new patterns.

Do not modify unrelated files.

Do not perform large refactors without explicit approval.

Do not change backend code unless explicitly requested.

Do not install new dependencies without discussing the reason first.

## Testing and Validation

- Inspect existing tests before changing a component or service.
- Add or update tests when appropriate.
- Prefer validating the smallest affected scope first.
- Check the available scripts in `package.json` before running commands.
- Do not claim that a build or test passed unless it was actually executed.

## Communication

- Explain technical decisions clearly and incrementally.
- Prefer practical solutions over unnecessary complexity.
- When requirements are unclear, ask before making assumptions.
- Do not implement additional features that were not requested.
