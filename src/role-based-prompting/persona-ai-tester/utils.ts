import type { PersonaKey } from '../personas/index.ts';
import type { Scenario } from '../scenarios/index.ts';
import type { TestPersonaWithScenarioResponse } from './persona-ai-tester.ts';

/**
 * Formats a persona scenario test result (success or error) as a Markdown document.
 */
export function formatResultAsMarkdown(
  personaKey: PersonaKey,
  personaName: string,
  scenario: Scenario,
  fullPrompt: string,
  response: TestPersonaWithScenarioResponse,
  generatedAt: Date = new Date(),
): string {
  const generatedAtIso = generatedAt.toISOString();

  if ('result' in response) {
    return [
      `# ${personaName} — ${scenario.name}`,
      '',
      `- **Persona:** ${personaName} (\`${personaKey}\`)`,
      `- **Scenario:** ${scenario.name}`,
      `- **Company:** ${scenario.company_name}`,
      `- **Strategic Question:** ${scenario.strategic_question}`,
      `- **Generation Time:** ${response.result.generationTimeFormatted} (${response.result.generationTimeMs})`,
      `- **Token Count:** ${response.result.tokenCount}`,
      `- **Generated At:** ${generatedAtIso}`,
      '',
      '## Full Prompt',
      `${fullPrompt}`,
      '',
      '## Response',
      '',
      response.result.response,
      '',
    ].join('\n');
  }

  return [
    `# ${personaName} — ${scenario.name}`,
    '',
    `- **Persona:** ${personaName} (\`${personaKey}\`)`,
    `- **Scenario:** ${scenario.name}`,
    '- **Status:** Error',
    `- **Generated At:** ${generatedAtIso}`,
    '',
    '## Full Prompt',
    '',
    `${fullPrompt}`,
    '',
    '## Error',
    '',
    response.error,
    '',
  ].join('\n');
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Counts how many terms from `terms` appear at least once in `text` (case-sensitive).
 *
 * - Default (`useWordBoundary = false`): raw substring check via `String.prototype.includes`
 *   (e.g. `"roi"` matches `"android"`).
 * - Word-boundary mode (`useWordBoundary = true`): matches standalone terms via `\b<escapedTerm>\b`
 *   (e.g. `"roi"` matches `"high roi."` but not `"android"`). Empty terms are skipped.
 */
export function countSubstringMatches(
  text: string,
  terms: readonly string[],
  useWordBoundary = false,
): number {
  let matches = 0;
  for (const term of terms) {
    if (useWordBoundary) {
      if (term.length === 0) {
        continue;
      }
      const pattern = new RegExp(`\\b${escapeRegExp(term)}\\b`);
      if (pattern.test(text)) {
        matches += 1;
      }
    } else if (text.includes(term)) {
      matches += 1;
    }
  }
  return matches;
}