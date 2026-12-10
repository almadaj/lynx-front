
# Architecture Guidelines

## General Principles

- Follow the existing project architecture.
- Prefer feature-oriented organization.
- Keep responsibilities clearly separated.
- Avoid unnecessary coupling between features.
- Do not introduce abstractions without a concrete need.

## Core

The `core/` directory contains application-wide infrastructure.

Examples:
- Authentication infrastructure.
- Route guards.
- HTTP interceptors.
- Global validators.

Only place functionality here when it is genuinely shared across the application.

## Features

The `features/` directory contains the application's functional modules.

Examples:
- Authentication and registration.
- Classes.
- Questions.
- Notifications.
- Institution management.
- Members and access codes.

Keep feature-specific logic close to the feature that owns it.

## Shared

The `shared/` directory contains reusable elements that can be used by multiple features.

Examples:
- Reusable UI components.
- Shared utilities.
- Common models.
- Shared enums.

Do not use `shared/` as a place for functionality that belongs to a specific feature.

## Services

- Keep services focused on their responsibilities.
- Separate API communication from presentation logic.
- Avoid duplicating HTTP operations.
- Reuse existing services when appropriate.
- Do not move services between directories without explicit approval.

## Models

- Use interfaces and types to represent application data.
- Keep feature-specific models close to their respective features when creating new functionality.
- Reuse shared models when they represent genuinely common concepts.
- Avoid duplicating equivalent data structures.
