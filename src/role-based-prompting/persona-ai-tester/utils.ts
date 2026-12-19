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
): string {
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