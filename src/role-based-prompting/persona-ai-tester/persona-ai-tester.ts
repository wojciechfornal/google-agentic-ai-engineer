import { resolve } from "node:path";

import { GoogleGenAI, ThinkingLevel } from "@google/genai";

import { isPersona, type PersonaKey, type PersonaObject } from "../personas/index.ts";
import {
  BUSINESS_ANALYST_PERSONA,
  MARKET_RESEARCHER_PERSONA,
  STRATEGIC_CONSULTANT_PERSONA,
} from "../personas/index.ts";
import type { Scenario } from "../scenarios/index.ts";
import { formatDuration, saveJsonToFile, saveTextToFile, slugify } from "../../utils/index.ts";
import { formatResultAsMarkdown } from "./utils.ts";

const DEFAULT_RESULTS_DIR = resolve(import.meta.dirname, '../../../output/role-based-prompting');

/**
 * PersonaAITester constructor parameters.
 */
type PersonaAITesterParams = {
  enterprise: boolean;
  projectId: string;
  location: string;
  model: string;
};

/**
 * PersonaAITester successful response payload.
 */
export type TestPersonaWithScenarioSuccess = {
  persona: PersonaKey;
  scenario: string;
  response: string;
  generationTimeMs: number,
  generationTimeFormatted: string;
  tokenCount: number;
  qualityAnalysis: any;
};

/**
 * PersonaAITester response.
 */
export type TestPersonaWithScenarioResponse =
  | { result: TestPersonaWithScenarioSuccess }
  | { error: string };

// TODO: Response types for #analyzeResponseQuality

/**
 * Utility class to test persona effectiveness using Google Gemini API.
 * Uses Google GenAI client.
 * Defaults to gemini-3.8-flash.
 */
export class PersonaAITester {

  #client: GoogleGenAI;
  #model: string = "";
  #personas: Map<PersonaKey, PersonaObject> = new Map();

  constructor(parameters: PersonaAITesterParams) {

    this.#model = parameters?.model ?? 'gemini-3.8-flash';

    this.#personas.set('business_analyst', { name: 'Business Analyst', definition: BUSINESS_ANALYST_PERSONA });
    this.#personas.set('market_researcher', { name: 'Market Researcher', definition: MARKET_RESEARCHER_PERSONA });
    this.#personas.set('strategic_consultant', { name: 'Strategic Consultant', definition: STRATEGIC_CONSULTANT_PERSONA });

    this.#client = new GoogleGenAI({
      enterprise: parameters.enterprise,
      project: parameters.projectId,
      location: parameters.location,
    });

  }

  createFullPrompt(personaObject: PersonaObject, scenario: Scenario): string {

    let fullPrompt = '';
    
    fullPrompt += `${personaObject.definition}\n`;
    fullPrompt += 'Business Scenario:\n';
    fullPrompt += `Company: ${scenario.company_name}\n`;
    fullPrompt += `Industry: ${scenario.industry}\n`;
    fullPrompt += `Market Focus: ${scenario.market_focus}\n`;
    fullPrompt += `Strategic Question: ${scenario.strategic_question}\n`;
    fullPrompt += `Context: ${scenario.additional_context}\n`;
    fullPrompt += '\n';
    fullPrompt += 'Based on your expertise as described above, provide your analysis of this business scenario. Focus on your specialized area and use the frameworks and communication style defined in your role.';

    return fullPrompt;

  }

  /**
   * Test persona by combining it with business scenario and using real AI.
   * TODO: Return type
   * @param personaKey
   * @returns
   */
  async testPersonaWithScenario(personaKey: PersonaKey, scenario: Scenario): Promise<TestPersonaWithScenarioResponse> {

    if (!this.#personas.has(personaKey)) {
      return { error: `Unknown persona: ${personaKey}` };
    }

    const persona = this.#personas.get(personaKey);

    if (!isPersona(persona)) {
      return { "error": "Not a persona object" };
    }

    const fullPrompt = this.createFullPrompt(persona, scenario);

    const startTime = performance.now();
    const interaction = await this.#client.interactions.create({
      model: this.#model,
      input: fullPrompt,
      generation_config: {
        thinking_level: ThinkingLevel.LOW.toLocaleLowerCase(),
        max_output_tokens: 800,
      },
    });
    const generationTimeMs = performance.now() - startTime;
    const generationTimeFormatted = formatDuration(generationTimeMs);
    const response = interaction.output_text ?? '';
    const qualityAnalysis = 'TODO';

    return {
      result: {
        persona: personaKey,
        scenario: scenario.name,
        response,
        generationTimeMs,
        generationTimeFormatted,
        tokenCount: interaction.usage?.total_output_tokens ?? Math.ceil(response.length / 4),
        qualityAnalysis,
      }
    };
  }

  /**
   * Tests all registered personas against provided scenario
   * @param scenario
   */
  async comparePersonas(scenario: Scenario, outputDir: string = DEFAULT_RESULTS_DIR): Promise<any> {

    const results: Partial<Record<PersonaKey, TestPersonaWithScenarioResponse>> = {};

    console.log(`Persona comparison`);
    console.log(`Scenario: ${scenario.name}`);
    console.log(`Strategic question: ${scenario.strategic_question}`);

    for (const [personaKey, personaObj] of this.#personas) {

      console.log(`Testing persona: ${personaObj.name}\n`);

      const result = await this.testPersonaWithScenario(personaKey, scenario);
      results[personaKey] = result;

      const fileSlug = [slugify(personaKey), slugify(scenario.name)].filter(Boolean).join('-');
      const mdFileName = `${fileSlug}.md`;
      const fullPrompt = this.createFullPrompt(personaObj, scenario);
      const markdownContent = formatResultAsMarkdown(personaKey, personaObj.name, scenario, fullPrompt, result);
      const savedMarkdownPath = await saveTextToFile({
        content: markdownContent,
        location: outputDir,
        fileName: mdFileName,
      });

      const jsonFileName = `${fileSlug}.json`;
      const savedJsonPath = await saveJsonToFile({
        data: result,
        location: outputDir,
        fileName: jsonFileName,
      });

      console.log(`Saved markdown result to: ${savedMarkdownPath}`);
      console.log(`Saved JSON result to: ${savedJsonPath}`);
      console.log('');

    }

    return results;

  }

  analyzeResponseQuality(response: String, personaKey: PersonaKey): any {

    // TODO Implement response quality analysis
    throw new Error('Not implemented yet');

  }

}
