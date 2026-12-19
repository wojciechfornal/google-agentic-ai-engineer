import { resolve } from "node:path";

import { GoogleGenAI, ThinkingLevel } from "@google/genai";

import { BUSINESS_FRAMEWORKS, EXPECTED_PERSONA_KEYWORDS, STRUCTURE_INDICATORS, isPersona, type PersonaKey, type PersonaObject } from "../personas/index.ts";
import {
  BUSINESS_ANALYST_PERSONA,
  MARKET_RESEARCHER_PERSONA,
  STRATEGIC_CONSULTANT_PERSONA,
} from "../personas/index.ts";
import type { Scenario } from "../scenarios/index.ts";
import { formatDuration, saveJsonToFile, saveTextToFile, slugify } from "../../utils/index.ts";
import { countSubstringMatches, formatResultAsMarkdown } from "./utils.ts";

const DEFAULT_RESULTS_DIR = resolve(import.meta.dirname, '../../../output/role-based-prompting');

// ================================================================================
// Types
// ================================================================================

/**
 * Response quality metrics.
 */
export type ResponseQualityAnalysis = {
  keywordCoverage: number;
  frameworkMentions: number;
  structureScore: number;
  responseLength: number;
  qualityScore: number;
  personaAlignment: PersonaAlignment;
}

/**
 * PersonaAITester constructor parameters.
 */
export type PersonaAITesterParams = {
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
  generationTimeMs: number;
  generationTimeFormatted: string;
  tokenCount: number;
  qualityAnalysis: ResponseQualityAnalysis;
};

/**
 * PersonaAITester response.
 */
export type TestPersonaWithScenarioResponse =
  | { result: TestPersonaWithScenarioSuccess }
  | { error: string };


export type PersonaAlignment = "High" | "Medium" | "Low";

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
   * Tests a persona by combining it with a business scenario and calling the Gemini API.
   * @param personaKey - Registered persona key to evaluate.
   * @param scenario - Business scenario to pass to the persona.
   * @returns The generated response with quality metrics, or an error payload if the persona is unknown.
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
    const qualityAnalysis = this.analyzeResponseQuality(response, personaKey);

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
   * @param scenario - Business scenario to pass to all personas being tested.
   * @param outputDir - Directory where results will be stored.
   * @returns Dictionary with per-persona responses.
   */
  async comparePersonas(scenario: Scenario, outputDir: string = DEFAULT_RESULTS_DIR): Promise<Partial<Record<PersonaKey, TestPersonaWithScenarioResponse>>> {

    const results: Partial<Record<PersonaKey, TestPersonaWithScenarioResponse>> = {};

    console.log(`Persona comparison`);
    console.log(`Scenario: ${scenario.name}`);
    console.log(`Strategic question: ${scenario.strategic_question}`);

    for (const [personaKey, personaObj] of this.#personas) {

      console.log(`Testing persona: ${personaObj.name}\n`);

      const result = await this.testPersonaWithScenario(personaKey, scenario);
      results[personaKey] = result;
      const generatedAt = new Date();

      const fileSlug = [slugify(personaKey), slugify(scenario.name)].filter(Boolean).join('-');
      const mdFileName = `${fileSlug}.md`;
      const fullPrompt = this.createFullPrompt(personaObj, scenario);
      const markdownContent = formatResultAsMarkdown(personaKey, personaObj.name, scenario, fullPrompt, result, generatedAt);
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

  /**
   * Evaluates various response quality metrics.
   * 
   * - **keyword coverage** 40% weight
   * 
   *   Percentage of expected keywords found in response.
   *   
   * - **framework mentions** 30% weight
   * 
   *   How many of the business frameworks were mentioned in the response.
   *   Mentioning more than 3 frameworks does not give extra points.
   *   
   * - **structured score** 20% weight
   * 
   *   Score based on the number of words indicating a complex structure of the response.
   *   More than 3 structure words do not give extra points. 
   * 
   * - **response length** 10% weight
   * 
   *    Number of words as split whitespace characters
   * 
   * @param response - Raw string response from the model.
   * @param personaKey - Registered persona key to evaluate.
   * @returns Response quality analysis objects.
   */
  analyzeResponseQuality(response: string, personaKey: PersonaKey): ResponseQualityAnalysis {

    const responseLower = response.toLowerCase().trim();

    const expectedKeywords = EXPECTED_PERSONA_KEYWORDS[personaKey];
    const keywordMatches = countSubstringMatches(responseLower, expectedKeywords);
    const keywordCoverage = expectedKeywords.length > 0 ? keywordMatches / expectedKeywords.length : 0;

    const frameworkMentions = countSubstringMatches(responseLower, BUSINESS_FRAMEWORKS, true);
    const structureScore = countSubstringMatches(responseLower, STRUCTURE_INDICATORS);

    const responseLength = responseLower === '' ? 0 : responseLower.split(/\s+/).length;
    const lengthFactor = responseLength > 100 ? 1.0 : 0.5;

    const qualityScore = Math.min(
      1.0,
      keywordCoverage * 0.4,
      Math.min(frameworkMentions / 3, 1.0) * 0.3 +
      Math.min(structureScore / 3, 1.0) * 0.2 +
      lengthFactor * 0.1,
    )

    const personaAlignment: PersonaAlignment =
      qualityScore > 0.7 ? 'High' : qualityScore > 0.5 ? 'Medium' : 'Low';

    const result = {
      keywordCoverage,
      frameworkMentions,
      structureScore,
      responseLength,
      qualityScore,
      personaAlignment,
    };

    return result;

  }

}
