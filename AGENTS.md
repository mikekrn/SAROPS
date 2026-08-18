# AGENTS.md

## Project overview

This repository contains a REST API for Search and Rescue SAR patterns.

The application is implemented with:

- Node.js 20
- NestJS 11
- TypeScript
- yarn
- Docker

## Language

- Source code identifiers must be written in English.
- Documentation and explanatory comments may be written in Spanish.
- API properties must use camelCase.
- File names must use kebab-case.

## Architecture

Use the standard NestJS modular architecture.

The SAR domain should be isolated in:

src/sar/

Expected components:

- controllers
- services
- repositories
- DTOs
- interfaces or domain models
- enums
- exception handling

Controllers must not contain business logic.

Services contain application logic.

Repositories abstract data access.

Initially, use an in-memory repository, but design the interfaces so that
it can later be replaced by MongoDB or PostgreSQL.

## API conventions

Base prefix:

/sar/v1

Endpoints:

GET /sar/v1/all
GET /sar/v1/:id

Do not implement POST, PUT, PATCH or DELETE unless explicitly requested.

Return JSON responses.

Dates must use ISO 8601 UTC format.

Coordinates must be represented as decimal degrees.

## TypeScript rules

- Enable strict TypeScript checks.
- Avoid any.
- Prefer readonly properties when possible.
- Use explicit return types for public methods.
- Use enums or string union types for SAR pattern types.
- Do not use undefined fields in API responses unless intentional.

## Validation

Use class-validator and class-transformer when request DTO validation is needed.

Validate:

- UUID identifiers
- latitude between -90 and 90
- longitude between -180 and 180
- positive distances and speeds
- valid ISO 8601 dates

## Error handling

Use NestJS HTTP exceptions.

A missing pattern must return HTTP 404 with a clear error message.

Unexpected internal errors must not expose implementation details.

## Testing



Add or update tests for every behavioral change.

## Docker

The final application must:

- Use Node.js 20
- Use a multi-stage Dockerfile
- Run as a non-root user
- Expose port 3000
- Use NODE_ENV=production
- Contain only production dependencies in the final image

## Change discipline

Before editing:

1. Inspect the relevant files.
2. Explain the proposed changes.
3. Keep changes focused.
4. Do not refactor unrelated code.
5. Run the relevant validation commands.
6. Summarize modified files and test results.
