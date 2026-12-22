import { resolve } from 'node:path';
import dotenv from 'dotenv';

import {
    PersonaAITester,
    type TestPersonaWithScenarioSuccess,
} from './persona-ai-tester/persona-ai-tester.ts';
import { scenarios } from './scenarios/index.ts';

const rootEnvPath = resolve(import.meta.dirname, '../../.env');
const { error } = dotenv.config({ path: rootEnvPath });
if (error && (!('code' in error) || error.code !== 'ENOENT')) {
    throw error;
}

/**
 * Demonstrace persona testing with Google Gemini API
 */
const runPersonaAIDemonstration = async () => {

    const projectId = process.env.GOOGLE_CLOUD_PROJECT;

    if (!projectId) {
        throw new Error(`Missing required GOOGLE_CLOUD_PROJECT environment variable (checked ${rootEnvPath}).`);
    }

    const location = process.env.GOOGLE_CLOUD_LOCATION ?? 'global';
    const enterprise = (process.env.GOOGLE_GENAI_USE_ENTERPRISE ?? 'true').trim().toLowerCase() === 'true';
    const model = process.env.GOOGLE_GENAI_MODEL ?? 'gemini-3.8-flash';

    console.log(`Google Cloud Project: ${projectId}`);
    console.log(`Google Cloud Location: ${location}`);
    console.log(`Use Enterprise: ${enterprise ? 'yes' : 'no'}`);

    const personaAITester = new PersonaAITester({ enterprise, projectId, location, model });
    const testScenario = scenarios[0];
    if (!testScenario) {
        throw new Error('No test scenarios available.');
    }
    const comparisonResults = await personaAITester.comparePersonas(testScenario);

    let bestPersona: TestPersonaWithScenarioSuccess | undefined;
    let worstPersona: TestPersonaWithScenarioSuccess | undefined;

    console.log('Comparison Summary:');
    for (const [personaKey, outcome] of Object.entries(comparisonResults)) {
        if (!outcome) {
            continue;
        }

        if ('error' in outcome) {
            console.log(`- ${personaKey}: Error — ${outcome.error}`);
            continue;
        }

        const { result } = outcome;
        const {
            qualityScore,
            personaAlignment,
            keywordCoverage,
            frameworkMentions,
            structureScore,
            responseLength,
        } = result.qualityAnalysis;

        console.log(
            `- ${personaKey}: score=${qualityScore.toFixed(2)} (${personaAlignment}), ` +
            `keywords=${(keywordCoverage * 100).toFixed(0)}%, ` +
            `frameworks=${frameworkMentions}, ` +
            `structure=${structureScore}, ` +
            `words=${responseLength}, ` +
            `time=${result.generationTimeFormatted}`,
        );

        if (!bestPersona || qualityScore > bestPersona.qualityAnalysis.qualityScore) {
            bestPersona = result;
        }

        if (!worstPersona || qualityScore < worstPersona.qualityAnalysis.qualityScore) {
            worstPersona = result;
        }
    }

    if (bestPersona && worstPersona) {
        console.log(
            `Best performing persona: ${bestPersona.persona} ` +
            `(score: ${bestPersona.qualityAnalysis.qualityScore.toFixed(2)}, ` +
            `alignment: ${bestPersona.qualityAnalysis.personaAlignment})`,
        );
        console.log(
            `Worst performing persona: ${worstPersona.persona} ` +
            `(score: ${worstPersona.qualityAnalysis.qualityScore.toFixed(2)}, ` +
            `alignment: ${worstPersona.qualityAnalysis.personaAlignment})`,
        );
    } else {
        console.log('No successful persona results to compare.');
    }

}

const main = async () => {

    console.log('Role Based Prompting');

    await runPersonaAIDemonstration();
    
};

await main();