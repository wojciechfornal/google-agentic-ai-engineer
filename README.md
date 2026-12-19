# google-agentic-ai-engineer

TypeScript implementation of Google Agentic AI Engineer exercises using `@google/genai`, `@google/adk`, and Node.js native TypeScript execution.

## Prerequisites

- **Node.js** `v22.18+` (I've tested on `v26.5.0`)
- **pnpm** `11.23.0`
- **Google Cloud CLI (`gcloud`)** — for local Application Default Credentials authentication (unless using a service account key).
- **Google Cloud / AI account** - a Google Cloud project with billing enabled
- **Project packages** (installed via `pnpm install`): `@google/genai`, `@google/adk`, `dotenv`, plus dev tooling (`@google/adk-devtools`, `typescript`, `oxlint`).

## Quick Start

### 1. Authenticate with Google Cloud:

   ```bash
   gcloud auth application-default login
   ```

### 2. Install dependencies:

   ```bash
   pnpm install
   ```

### 3. Configure environment variables:

   Copy [.env-example](.env-example) to `.env` at the repository root and set your project/model values (`GOOGLE_CLOUD_PROJECT`, `GOOGLE_CLOUD_LOCATION`, `GOOGLE_GENAI_USE_ENTERPRISE`, `GOOGLE_GENAI_MODEL`, and optionally `GOOGLE_API_KEY`):

   ```bash
   cp .env-example .env
   ```

### 4. Run an exercise: 

See [Available exercises](#available-exercises) below.

   ```bash
   pnpm exercise:<exercise-name>
   ```

For examole:

```shell
pnpm exercise:personas-with-ai
```


   Outputs are written to `output/<exercise-name>/`.

## Available exercises:

### `role-based-prompting`

Demonstrates how structured expert personas shape LLM response on the same business problem. In this exercise the model is prompted with three distinct roles — each with its own domain expertise, communication style, and analytical frameworks — against a shared scenario.

Another exercises are being worked on...

## Development Commands

```bash
pnpm run test
pnpm run test:watch
pnpm run typecheck
pnpm run lint
pnpm run compile
```

`pnpm run compile` builds `src/` to `dist/`.