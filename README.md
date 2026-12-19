# google-agentic-ai-engineer

TypeScript implementation of Google Agentic AI Engineer exercises using `@google/genai`, `@google/adk`, and Node.js native TypeScript execution.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
  - [1. Authenticate with Google Cloud](#1-authenticate-with-google-cloud)
  - [2. Install dependencies](#2-install-dependencies)
  - [3. Configure environment variables](#3-configure-environment-variables)
  - [4. Run an exercise](#4-run-an-exercise)
- [Available exercises](#available-exercises)
  - [⏳ `role-based-prompting`](#-role-based-prompting)
  - [⏳ `cot-react-prompting`](#-cot-react-prompting)
  - [☐ `prompt-optimization`](#-prompt-optimization)
  - [☐ `prompt-chaining`](#-prompt-chaining)
  - [☐ `feedback-loops`](#-feedback-loops)
- [Development Commands](#development-commands)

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

### ⏳ `role-based-prompting`

Demonstrates how structured expert personas shape LLM response on the same business problem. In this exercise the model is prompted with three distinct roles — each with its own domain expertise, communication style, and analytical frameworks — against a shared scenario.

**Status**: Cleanup and tests development

### ⏳ `cot-react-prompting`

Contrasts direct prompting with Chain-of-Thought (CoT) step-by-step reasoning and implements an iterative ReACT (Reason, Act, Observe) agent loop. The exercise evaluates reasoning clarity across approaches and integrates function-calling tools so the model can gather observations and refine its answer across multiple turns.

**Status**: Planning

### ☐ `prompt-optimization`

Evaluates existing prompts against baseline quality, latency, consistency, and token-efficiency metrics to uncover weaknesses such as ambiguity or verbosity. It then runs iterative, model-assisted prompt refinement and benchmarks original versus optimized versions side by side.

**Status**: TBA

### ☐ `prompt-chaining`

Breaks complex analysis into sequential and conditional multi-step prompt workflows that pass distilled context from stage to stage. Each step enforces quality thresholds with retry and branching logic to assemble a coherent business intelligence report from specialized reasoning stages.

**Status**: TBA

### ☐ `feedback-loops`

Combines automated self-validation, confidence scoring, and quality gates to catch weak outputs and trigger feedback-driven retries with adjusted prompts or parameters. It also tracks quality, latency, and cost metrics over time to surface regressions and guide continuous agent improvement.

**Status**: TBA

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